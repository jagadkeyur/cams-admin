<?php
header('Access-Control-Allow-Origin: *');

header('Access-Control-Allow-Methods: GET, POST');

header("Access-Control-Allow-Headers: X-Requested-With");

date_default_timezone_set("Asia/Kolkata");
include_once 'connection.php';
include 'database.php';
include_once 'functions.php';

require('php_spreadsheet/vendor/autoload.php');
require('Psr/autoload.php');
use PhpOffice\PhpSpreadsheet\Spreadsheet;
use PhpOffice\PhpSpreadsheet\IOFactory;
use PhpOffice\PhpSpreadsheet\Writer\Xls;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;

$db = new DB($conn);
function generateToken($userid)
{
    $secret = "abC123!";
    // Create token header as a JSON string
    $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);

    // Create token payload as a JSON string
    $payload = json_encode(['user_id' => $userid]);

    // Encode Header to Base64Url String
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));

    // Encode Payload to Base64Url String
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));

    // Create Signature Hash
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);

    // Encode Signature to Base64Url String
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

    // Create JWT
    $jwt = $base64UrlHeader . "." . $base64UrlPayload . "." . $base64UrlSignature;

    return $jwt;
}
function decodeToken($jwt)
{
    $secret = "abC123!";
    $tokenParts = explode('.', $jwt);
    $header = base64_decode($tokenParts[0]);
    $payload = base64_decode($tokenParts[1]);
    $signatureProvided = $tokenParts[2];

    // build a signature based on the header and payload using the secret
    $base64UrlHeader = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($header));

    // Encode Payload to Base64Url String
    $base64UrlPayload = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($payload));
    $signature = hash_hmac('sha256', $base64UrlHeader . "." . $base64UrlPayload, $secret, true);
    $base64UrlSignature = str_replace(['+', '/', '='], ['-', '_', ''], base64_encode($signature));

    // verify it matches the signature provided in the token
    $signatureValid = ($base64UrlSignature === $signatureProvided);

    return array('valid' => $signatureValid, 'userid' => json_decode($payload)->user_id);

}
/** 
 * Get header Authorization
 * */
function getAuthorizationHeader()
{
    $headers = null;
    if (isset($_SERVER['Authorization'])) {
        $headers = trim($_SERVER["Authorization"]);
    } else if (isset($_SERVER['HTTP_AUTHORIZATION'])) { //Nginx or fast CGI
        $headers = trim($_SERVER["HTTP_AUTHORIZATION"]);
    } elseif (function_exists('apache_request_headers')) {
        $requestHeaders = apache_request_headers();
        // Server-side fix for bug in old Android versions (a nice side-effect of this fix means we don't care about capitalization for Authorization)
        $requestHeaders = array_combine(array_map('ucwords', array_keys($requestHeaders)), array_values($requestHeaders));
        //print_r($requestHeaders);
        if (isset($requestHeaders['Authorization'])) {
            $headers = trim($requestHeaders['Authorization']);
        }
    }
    return $headers;
}

/**
 * get access token from header
 * */
function getBearerToken()
{
    $headers = getAuthorizationHeader();
    // HEADER: Get the access token from the header
    if (!empty($headers)) {
        if (preg_match('/Bearer\s(\S+)/', $headers, $matches)) {
            return $matches[1];
        }
    }
    return null;
}
extract($_REQUEST);

if ($action == 'login') {
    $password = md5($password);
    $query = $conn->query("select * from admin where username='$username' and password='$password'");
    if ($query->num_rows > 0) {
        $admin = $query->fetch_object();
        $token = generateToken($admin->id);
        $data = array("status" => 200, "message" => "Login success", "token" => $token, "data" => $admin);
    } else {
        $data = array("status" => 500, "message" => "Username or password incorrect", "token" => null, "data" => null);
    }
    echo json_encode($data);
}

if ($action == 'login_association') {
    $query = $conn->query(
        "select u.*,r.role as role_name,r.side_menu_access,r.profile_menu_access,r.crud,s.current_year,a.status,a.auto_receipt_number,a.short_code,a.name as association_name from users u LEFT OUTER JOIN associations a ON u.assoc_id=a.assoc_id LEFT OUTER JOIN role_master r ON u.role=r.id LEFT OUTER JOIN setting_master s ON u.assoc_id=s.assoc_id where u.assoc_id='$assoc_id' AND (u.role IS NULL OR u.role='')"
    );
    if ($query->num_rows > 0) {
        $data = [
            'status' => 200,
            'message' => 'Login success',
            'assoc_id' => base64_encode(urlencode($assoc_id)),
        ];

    } else {
        $data = [
            'status' => 500,
            'message' => 'Username or password incorrect',
            'assoc_id' => null,
        ];
    }
    echo json_encode($data);
}

if ($action == 'get_name') {
    $token = getBearerToken();
    $auth = decodeToken($token);
    if ($auth['valid']) {
        $userid = $auth['userid'];
        $query = $conn->query("select * from admin where id=$userid");
        if ($query->num_rows > 0) {
            $admin = $query->fetch_object();
            $data = array("status" => 200, "name" => $admin->username);
        } else {
            $data = array("status" => 201, "name" => "", "message" => "user not found");
        }
    } else {
        $data = array("status" => 501, "name" => "", "message" => "authorization failed");
    }
    echo json_encode($data);
}

function create_default_accounts($assoc_id, $db)
{
    $acc_data = array(
        array(
            "account_name" => "Cash",
            "account_group" => "Cash-in-hand",
            "assoc_id" => $assoc_id
        ),
        array(
            "account_name" => "Membership Fee",
            "account_group" => "Income",
            "assoc_id" => $assoc_id
        ),
        array(
            "account_name" => "Donation",
            "account_group" => "Income",
            "assoc_id" => $assoc_id
        ),
        array(
            "account_name" => "Sundry Debtors",
            "account_group" => "Sundry Debitors",
            "assoc_id" => $assoc_id
        ),
        array(
            "account_name" => "Bank",
            "account_group" => "Bank Accounts(BANKS)",
            "assoc_id" => $assoc_id
        )
    );

    foreach ($acc_data as $account) {
        $acc = $db->get_row("accounts", "WHERE account_name='" . $account['account_name'] . "' AND account_group='" . $account['account_group'] . "' AND assoc_id='$assoc_id'");
        if (!$acc) {
            $db->insert($account, "accounts");
        }
    }
}

if ($action == 'get_association_details') {
    $table = "associations a LEFT OUTER JOIN setting_master s ON a.assoc_id=s.assoc_id";
    $dataAssoc = $db->get_row($table, "WHERE a.id='$id'", "a.*,s.current_year");
    if ($dataAssoc) {
        $data = array("status" => 200, "message" => "success", "data" => $dataAssoc);
    } else {
        $data = array("status" => 501, "message" => "failed", "data" => null);
    }
    echo json_encode($data);
}

if ($action == 'update_status') {
    $updData = array(
        "$column" => $value,
    );
    $table = "associations";
    if ($db->update($updData, $table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "Status Updated");
    } else {
        $data = array("status" => 501, "message" => $conn->error);
    }
    echo json_encode($data);
}


if ($action == 'update_menu_status') {
    $updData = array(
        "status" => $status,
    );
    $table = "menu_master";
    if ($db->update($updData, $table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "Status Updated");
    } else {
        $data = array("status" => 501, "message" => $conn->error);
    }
    echo json_encode($data);
}
function getFyYear()
{
    $month = date("m");
    $year = date("Y");

    if ($month >= 4) { // On or after April
        $financial_year = $year . '-' . ($year + 1);
    } else { // Before April (Jan, Feb, Mar)
        $financial_year = ($year - 1) . '-' . $year;
    }

    return $financial_year;
}



if ($action == 'test_mail') {
    $mail = sendMail("kdjagad29@gmail.com", "Congratulation! Your Association Created", "Hello");
    echo json_encode($mail);
}
if ($action == 'insert_association_web') {
    try{

        $key = substr(str_shuffle("0123456789abcdefghijklmnopqrstvwxyz"), 0, 6);
        $data = array(
            "assoc_id" => $key,
            "name" => $name,
            "location" => $location,
            "city" => $city,
            "state" => $state,
            "email" => $email,
            "short_code" => $short_code,
            // "designation"=>$designation,
            "bank_name" => $bank_name,
            "mobile_number" => $mobile_number,
            "office_number" => $office_number,
            "residence_number" => $residence_number,
            "sender_id" => 'MSCAMS',
            "sign_for" => $sign_for,
            "status" => 0,
            "sms_limit" => 10,
            "mail_limit" => 10,
            "gstin" => "",
            // "admin_id"=>$user['userid']
        );
        $table = "associations";
    
        if ($db->insert($data, $table)) {
            $assoc_id = $conn->insert_id;
            $user_data = array(
                "username" => $short_code . "-" . $key,
                "password" => md5('admin'),
                "email" => $email,
                "assoc_id" => $key
            );
            $db->insert($user_data, "users");
			
			$user_id = $conn->insert_id;
            $setting_data = array(
               "current_year" => getFyYear(),
                "assoc_id" => $key,
                "user_id" => $user_id,
            );
			//echo $settings_data;
            $db->insert($setting_data, "setting_master");
			
            
            // create_default_accounts($key,$db);
            $dataReturn=array("status"=>200,"message"=>"success");
            //$content = "<p>Dear $name,</p><br/><br />";
            //$content .= "<p>Your Association $name is crated successfully below is your username and password <a href='https://app.camsmedisoft.com/'>Click here to login</a></p>";
            //$content .= "<p><strong>Username : </strong>$short_code-$key</p>";
            //$content .= "<p><strong>Password : </strong>admin</p>";
            //$mail = sendMail($email, "Congratulation! Your Association Created", $content);
            //$dataReturn = $mail;
        } else {
            $dataReturn = array("status" => 501, "message" => $conn->error);
        }
    
        // $dataReturn=array("status"=>200,"message"=>"success");
    
        echo json_encode($dataReturn);
    }
    catch(Exception $e) {
        echo 'Message: ' .$e->getMessage();
    }
}

if ($action == 'insert_association') {
    $token = getBearerToken();
    // echo $token;
    if ($token) {
        $user = decodeToken($token);
        $key = substr(str_shuffle("0123456789abcdefghijklmnopqrstvwxyz"), 0, 6);
        $data = array(
            "assoc_id" => $key,
            "name" => $name,
            "location" => $location,
            "city" => $city,
            "state" => $state,
            "email" => $email,
            "short_code" => $short_code,
            "designation" => $designation,
            "bank_name" => $bank_name,
            "mobile_number" => $mobile_number,
            "office_number" => $office_number,
            "residence_number" => $residence_number,
            "sender_id" => $sender_id,
            "sign_for" => $sign_for,
            "sms_limit" => $sms_limit,
            "mail_limit" => $mail_limit,
            "gstin" => $gstin,
            // "admin_id"=>$user['userid']
        );
        $table = "associations";
        if (isset($id) && $id > 0) {
            unset($data['assoc_id']);
            $assoc = $db->get_row($table, "WHERE id='$id'");
            $asc_id = $assoc->assoc_id;
            $setting = $db->get_row("setting_master", "WHERE assoc_id='$asc_id'");
            $setting_id = $setting->id;
            $setting_data = array(
                "current_year" => $current_year,
            );
            $db->update($setting_data, "setting_master", "WHERE id='$setting_id'");
            if ($db->update($data, $table, "WHERE id='$id'")) {
                $data = array("status" => 200, "message" => "Updated success");
            } else {
                $data = array("status" => 501, "message" => $conn->error);
            }
        } else {
            if ($db->insert($data, $table)) {
                $assoc_id = $conn->insert_id;
                $user_data = array(
                    "username" => $short_code . "-" . $key,
                    "password" => md5('admin'),
                    "email" => $email,
                    "assoc_id" => $key
                );
				
                $db->insert($user_data, "users");
                $user_id = $conn->insert_id;
                $setting_data = array(
                    "current_year" => $current_year,
                    "assoc_id" => $key,
                    "user_id" => $user_id,
                );
                $db->insert($setting_data, "setting_master");
				
                // create_default_accounts($key,$db);
                $data = array("status" => 200, "message" => "success");
            } else {
                $data = array("status" => 501, "message" => $conn->error);
            }
        }
    } else {
        $data = array("status" => 501, "message" => "authorization failed");
    }
    echo json_encode($data);
}

if ($action == 'reset_password') {
    $updateData = array(
        "password" => md5('admin')
    );
    if ($db->update($updateData, "users", "WHERE assoc_id='$assoc_id'")) {
        $data = array("status" => 200, "message" => "Password Reset Successfully");
    } else {
        $data = array("status" => 500, "list" => "Password Reset Error");
    }
    echo json_encode($data);
}

if ($action == 'get_associations') {
    $associations = $db->get_rows("SELECT a.id,a.name,a.assoc_id,u.username,a.location as address,a.city,a.state,a.status,a.auto_receipt_number,a.gstin,a.createdAt FROM associations a LEFT OUTER JOIN users u ON a.assoc_id=u.assoc_id AND (u.role=0 OR u.role IS NULL) group by a.assoc_id");
    $data = array("status" => 200, "list" => $associations);
    echo json_encode($data);
}
if ($action == 'get_web_entries') {
    $web_data = $db->get("web_data", "*");
    $data = array("status" => 200, "list" => $web_data);
    echo json_encode($data);
}
if ($action == 'delete_association') {
    $table = "associations";
    $assoc = $db->get_row($table, "WHERE id='$assoc_id'");
    if ($assoc) {
        $id = $assoc->assoc_id;
        if ($db->delete($table, "WHERE assoc_id='$id'")) {
            $db->delete("accounts", "WHERE assoc_id='$id'");
            $db->delete("area_master", "WHERE assoc_id='$id'");
            $db->delete("bank_receipt", "WHERE assoc_id='$id'");
            $db->delete("cash_receipt", "WHERE assoc_id='$id'");
            $db->delete("companies", "WHERE assoc_id='$id'");
            $db->delete("designation_master", "WHERE assoc_id='$id'");
            $db->delete("donation", "WHERE assoc_id='$id'");
            $db->delete("group_master", "WHERE assoc_id='$id'");
            $db->delete("group_members", "WHERE assoc_id='$id'");
            $db->delete("journal_receipt", "WHERE assoc_id='$id'");
            $db->delete("mail_master", "WHERE assoc_id='$id'");
            $db->delete("members", "WHERE assoc_id='$id'");
            $db->delete("membership", "WHERE assoc_id='$id'");
            $db->delete("pis_card", "WHERE assoc_id='$id'");
            $db->delete("role_master", "WHERE assoc_id='$id'");
            $db->delete("setting_master", "WHERE assoc_id='$id'");
            $db->delete("sms_master", "WHERE assoc_id='$id'");
            $db->delete("sub_zone_master", "WHERE assoc_id='$id'");
            $db->delete("users", "WHERE assoc_id='$id'");
            $db->delete("zone_master", "WHERE assoc_id='$id'");
            $data = array("status" => 200, "message" => "success");
        } else {
            $data = array("status" => 501, "message" => "failed");
        }
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}
if ($action == 'get_account_groups') {
    $account_groups = $db->get('account_group_master', 'id, account_group');
    $data = array("status" => 200, "list" => $account_groups);
    echo json_encode($data);
}


if ($action == 'insert_account_group') {
    $data = array(
        "account_group" => $account_group,
    );
    $table = "account_group_master";
    if ($db->insert($data, $table)) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => $conn->error);
    }
    echo json_encode($data);
}

if ($action == 'update_account_group') {
    $data = array(
        "account_group" => $account_group,
    );
    $table = "account_group_master";
    if ($db->update($data, $table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}

if ($action == 'delete_account_group') {
    $table = "account_group_master";
    if ($db->delete($table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}
if ($action == 'get_year_masters') {
    $years = $db->get('year_master', 'id,CONCAT(start_year,"-",end_year) as val,CONCAT("April ",start_year," - ","March ",end_year) as "Financial Year"', ' ORDER BY start_year');
    $data = array("status" => 200, "list" => $years);
    echo json_encode($data);
}


if ($action == 'insert_year_master') {
    $data = array(
        "start_year" => $start_year,
        "end_year" => (isset($end_year)) ? $end_year : $start_year + 1,
    );
    $table = "year_master";
    if ($db->insert($data, $table)) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}

if ($action == 'update_year_master') {
    $data = array(
        "start_year" => $start_year,
        "end_year" => (isset($end_year)) ? $end_year : $start_year + 1,
    );
    $table = "year_master";
    if ($db->update($data, $table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}

if ($action == 'delete_year_master') {
    $table = "year_master";
    if ($db->delete($table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}

if ($action == 'get_menus') {
    $menus = $db->get('menu_master', '*');
    $data = array("status" => 200, "list" => $menus);
    echo json_encode($data);
}

if ($action == 'insert_menu') {
    $data = array(
        "label" => $label,
        "path" => $path,
        "parent" => $parent ? $parent : 0,
        "type" => $type,
        "icon_class" => $icon_class
    );
    $table = "menu_master";
    if ($db->insert($data, $table)) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}

if ($action == 'update_menu') {
    $data = array(
        "label" => $label,
        "path" => $path,
        "parent" => $parent ? $parent : 0,
        "type" => $type,
        "icon_class" => $icon_class
    );
    $table = "menu_master";
    if ($db->update($data, $table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => $conn->error);
    }
    echo json_encode($data);
}

if ($action == 'delete_menu') {
    $table = "menu_master";
    if ($db->delete($table, "WHERE id='$id'")) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => "failed");
    }
    echo json_encode($data);
}

function getMenuByParent($parent = 0, $db = null)
{
    $data_return = array();
    $menus = $db->get("menu_master", "*,label as text", "WHERE parent='$parent'");
    foreach ($menus as $menu) {
        $newMenu = (array) $menu;
        $sub_menus = getMenuByParent($menu->id, $db);
        $newMenu['children'] = $sub_menus;
        array_push($data_return, $newMenu);
    }
    return $data_return;
}

if ($action == 'save_web') {
    $data = array(
        "firm_name" => $firm_name,
        "email" => $email,
        "phone" => $phone,
        "city" => $city,
        "payment_mode" => $payment_mode
    );
    $table = "web_data";
    if ($db->insert($data, $table)) {
        $data = array("status" => 200, "message" => "success");
    } else {
        $data = array("status" => 501, "message" => $conn->error);
    }
    echo json_encode($data);
}
if ($action == 'download_backup') {
    backup_tables();
}
if ($action == 'download_excel') {

    $spreadsheet = new Spreadsheet();

    //Specify the properties for this document
    $spreadsheet->getProperties()
        ->setTitle('Member Sample File')
        ->setSubject('Member Sample File')
        ->setDescription('Member Data samble to upload bunch of data')
        ->setCreator('php-download.com')
        ->setLastModifiedBy('php-download.com');

    //Adding data to the excel sheet
    $spreadsheet->setActiveSheetIndex(0)
        ->setCellValue('A1', 'Firm name')
        ->setCellValue('B1', 'GSTIN')
        ->setCellValue('C1', 'DL number comma-separated (multiple)')
        ->setCellValue('D1', 'Status')
        ->setCellValue('E1', 'City')
        ->setCellValue('F1', 'Mobile')
        ->setCellValue('G1', 'Email')
        ->setCellValue('H1', 'Address')
        ->setCellValue('I1', 'Association ID');

    $writer = new Xls($spreadsheet);
    header('Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    header('Content-Disposition: attachment; filename="' . urlencode('cams_member_sample_file.xls') . '"');
    $writer->save('php://output');

}

function check_member($firm_name = '', $assc_unique_id = '', $assoc_id = '', $db = null)
{
    $firm_name = str_replace("'", "", $firm_name);
    $row = $db->get_row("members", "WHERE (assc_unique_id<>'' AND assc_unique_id='$assc_unique_id') AND assoc_id='$assoc_id'");
    return $row;
}

if ($action == 'get_excel_rows') {
    $file = $_FILES['file']['tmp_name'];
    $reader = new \PhpOffice\PhpSpreadsheet\Reader\Xls();
    $spreadsheet = $reader->load($file);
    $d = $spreadsheet->getSheet(0)->toArray();
    $sheetData = $spreadsheet->getActiveSheet()->toArray();
    unset($sheetData[0]);
    $data = array("status" => 200, "message" => "Records found", "data" => $sheetData);
    echo json_encode($data);
}
if ($action == 'upload_excel') {
    $json = file_get_contents('php://input');
    $jsonData = json_decode($json);
    $sheetData = $jsonData->data;
    // $file=$_FILES['file']['tmp_name'];
    // $reader = new \PhpOffice\PhpSpreadsheet\Reader\Xls();
    // $spreadsheet = $reader->load($file);
    // $d=$spreadsheet->getSheet(0)->toArray();
    // $sheetData = $spreadsheet->getActiveSheet()->toArray();
    // unset($sheetData[0]);
    if ($sheetData) {
        foreach ($sheetData as $row) {
            if ($row[0]) {
                $isExist = check_member(trim($row[0]), trim($row[8]), $assoc_id, $db);
                $insertData = array(
                    "firm_name" => trim($row[0]),
                    "gstin" => trim($row[1]),
                    "dl_no" => trim($row[2]),
                    "dl_status" => trim($row[3]),
                    "city" => trim($row[4]),
                    "mobile_number" => trim($row[5]),
                    "email" => trim($row[6]),
                    "address_office" => trim($row[7]),
                    "assc_unique_id" => trim($row[8]),
                    "assoc_id" => $assoc_id,
                );
                if ($isExist) {
                    $db->update($insertData, "members", "WHERE id='" . $isExist->id . "'");
                } else {
                    $db->insert($insertData, "members");
                }
            }
        }
        $data = array("status" => 200, "message" => "Successfully imported");
    } else {
        $data = array("status" => 500, "message" => "File is empty");
    }
    echo json_encode($data);
}

if ($action == "get_menu_tree") {
    $tree = getMenuByParent(0, $db);
    echo json_encode($tree);
}

if ($action == 'auto_expired') {
    $associations = $db->get('associations', '*', "WHERE status='1'");
    foreach ($associations as $association) {
        $assoc_id = $association->assoc_id;
        $setting = $db->get_row('setting_master', "WHERE assoc_id='$assoc_id'");
        $drug_array = $setting->durg_lic_days_before
            ? explode(',', $setting->durg_lic_days_before)
            : null;
        $drug_filter_array = [];
        foreach ($drug_array as $val) {
            // echo $val;
            array_push(
                $drug_filter_array,
                "(DATE(NOW())=DATE_SUB(dl_end_date, INTERVAL $val DAY))"
            );
        }
        $drug_filter_str = count($drug_filter_array)
            ? ' AND (' . implode(' OR ', $drug_filter_array) . ')'
            : ' AND (DATE(NOW())=DATE_SUB(dl_end_date, INTERVAL 1 DAY))';
        $drug_members = $db->get_rows(
            "SELECT * FROM members WHERE assoc_id='$assoc_id' AND dl_end_date<>'' $drug_filter_str group by id"
        );
        $pharma_array = $setting->pharmacist_days_before
            ? explode(',', $setting->pharmacist_days_before)
            : null;
        $pharma_filter_array = [];
        foreach ($pharma_array as $val) {
            // echo $val;
            array_push(
                $pharma_filter_array,
                "(DATE(NOW())=DATE_SUB(pharma_renewal_date, INTERVAL $val DAY))"
            );
        }
        $pharma_filter_str = count($pharma_filter_array)
            ? ' AND (' . implode(' OR ', $pharma_filter_array) . ')'
            : ' AND (DATE(NOW())=DATE_SUB(pharma_renewal_date, INTERVAL 1 DAY))';
        // print_r($pharma_filter_array);
        $pharma_members = $db->get_rows(
            "SELECT * FROM members WHERE assoc_id='$assoc_id' AND pharma_renewal_date<>'' $pharma_filter_str group by id"
        );
        // // echo implode(" OR ",$drug_filter_array);
        // // print_r($drug_members);
        // print_r($pharma_members);
        foreach ($drug_members as $member) {
            echo '<br />' .
                ($message =
                    'Dear ' .
                    $member->firm_name .
                    ', Your Drug Licences number is expiring on ' .
                    date('d-m-Y', strtotime($member->dl_end_date)) .
                    '. Please Process and Renew the same. Team CAMS. MEDISOFT SERVICES');
            $sms = sendsmsPOST(
                $member->mobile_number,
                'MSCAMS',
                1,
                $message,
                'a63242d3e74df64cda8175a51331f49'
            );
        }
        foreach ($pharma_members as $member) {
            echo '<br />' .
                ($message =
                    'Dear ' .
                    $member->firm_name .
                    ', Your Pharma Licences is expiring on ' .
                    date('d-m-Y', strtotime($member->dl_end_date)) .
                    '. Please Process and Renew the same. Team CAMS. MEDISOFT SERVICES');
            $sms = sendsmsPOST(
                $member->mobile_number,
                'MSCAMS',
                1,
                $message,
                'a63242d3e74df64cda8175a51331f49'
            );
        }

        // echo "success";
    }
}