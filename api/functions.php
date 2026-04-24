<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\SMTP;
use PHPMailer\PHPMailer\Exception;

require 'vendor/autoload.php';
include 'dumper.php';


function sendMail($to = '', $subject = '', $content = '', $file = null, $mail_data = array())
{
    // echo $file."fileeee";

    $mail = new PHPMailer(true);
    try {
        // $mail->SMTPDebug = 3;                           
        //Set PHPMailer to use SMTP.
        $mail->isSMTP();
        //Set SMTP host name                      
        $mail->Host = "smtp-relay.sendinblue.com";
        //Set this to true if SMTP host requires authentication to send email
        $mail->SMTPAuth = true;
        //Provide username and password
        $mail->Username = "camsmedisoft@gmail.com";
        $mail->Password = "B5LXEMZFOVTkD3bz";
        //If SMTP requires TLS encryption then set it
        $mail->SMTPSecure = "tls";
        //Set TCP port to connect to
        $mail->Port = 587;
        $mail->From = "camsmedisoft@gmail.com";
        $mail->FromName = "CAMS";
        // $toArr=$to?explode(",",$to):array();

        // foreach ($toArr as $toval) {
        $mail->addAddress($to);               //Name is optional
        // }
        // if($file!=null)
        // $mail->addAttachment($file);
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $content;
        // $mail->AltBody = "This is the plain text version of the email content";

        $mail->send();
        return array("status" => 200, "message" => "Successfully sent mail");
    } catch (Exception $e) {
        return array("status" => 504, "message" => $mail->ErrorInfo);
    }
    return array("status" => 504, "message" => $mail->ErrorInfo);
}

function sendsmsPOST($mobileNumber, $senderId, $routeId, $message, $authKey)
{
    $url = "http://msg.msgclub.net/rest/services/sendSMS/sendGroupSms?AUTH_KEY=" . $authKey;
    //Prepare you post parameters
    $postData = array(
        'mobileNumbers' => $mobileNumber,
        'smsContent' => $message,
        'senderId' => $senderId,
        'routeId' => $routeId,
        "smsContentType" => 'english'
    );
    $ch = curl_init();
    curl_setopt_array(
        $ch,
        array(
            CURLOPT_URL => $url,
            CURLOPT_HTTPHEADER => array('Content-Type: application/json', 'Content-Length: ' . strlen(json_encode($postData))),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST => true,
            CURLOPT_POSTFIELDS => json_encode($postData),
            CURLOPT_SSL_VERIFYHOST => 0,
            CURLOPT_SSL_VERIFYPEER => 0
        )
    );

    //get response
    $output = curl_exec($ch);

    //Print error if any
    if (curl_errno($ch)) {
        echo 'error:' . curl_error($ch);
    }
    curl_close($ch);
    return json_decode($output);
}



function backup_tables($tables = '*')
{
    $db = mysqli_connect('localhost', 'CAMS-Web22', 'Nl3qp01_', 'CAMS-Web');

    // Check connection
    if (mysqli_connect_errno()) {
        echo "Failed to connect to MySQL: " . mysqli_connect_error();
        exit;
    }

    //get all of the tables
    if ($tables == '*') {
        $tables = array();
        $result = mysqli_query($db, 'SHOW TABLES');
        while ($row = mysqli_fetch_row($result)) {
            $tables[] = $row[0];
        }
    } else {
        $tables = is_array($tables) ? $tables : explode(',', $tables);
    }

    $return = '';
    //cycle through
    foreach ($tables as $table) {
        $result = mysqli_query($db, 'SELECT * FROM ' . $table);
        $num_fields = mysqli_num_fields($result);
        $num_rows = mysqli_num_rows($result);

        $return .= 'DROP TABLE IF EXISTS ' . $table . ';';
        $row2 = mysqli_fetch_row(mysqli_query($db, 'SHOW CREATE TABLE ' . $table));
        $return .= "\n\n" . $row2[1] . ";\n\n";
        $counter = 1;

        //Over tables
        for ($i = 0; $i < $num_fields; $i++) {   //Over rows
            while ($row = mysqli_fetch_row($result)) {
                if ($counter == 1) {
                    $return .= 'INSERT INTO ' . $table . ' VALUES(';
                } else {
                    $return .= '(';
                }

                //Over fields
                for ($j = 0; $j < $num_fields; $j++) {
                    $row[$j] = addslashes($row[$j]);
                    $row[$j] = str_replace("\n", "\\n", $row[$j]);
                    if (isset($row[$j])) {
                        $return .= '"' . $row[$j] . '"';
                    } else {
                        $return .= '""';
                    }
                    if ($j < ($num_fields - 1)) {
                        $return .= ',';
                    }
                }

                if ($num_rows == $counter) {
                    $return .= ");\n";
                } else {
                    $return .= "),\n";
                }
                ++$counter;
            }
        }
		
		
		
        $return .= "\n\n\n";
    }
	
	$triggers = $db->query("SHOW TRIGGERS");
	while($triggers && ($row = $triggers->fetch_row())){
		$res = $db->query("SHOW CREATE TRIGGER ".$row[0]);
		$TableMLine = $res->fetch_row();
		$return .= "\n\n".$TableMLine[2].";\n\n";
	}

    if (!empty($return)) {
        // Save the SQL script to a backup file
        $backup_file_name = "cams_web" . '_backup_' . time() . '.sql';
        $fileHandler = fopen($backup_file_name, 'w+');
        $number_of_lines = fwrite($fileHandler, $return);
        fclose($fileHandler);

        // Download the SQL backup file to the browser
        header('Content-Description: File Transfer');
        header('Content-Type: application/octet-stream');
        header('Content-Disposition: attachment; filename=' . basename($backup_file_name));
        header('Content-Transfer-Encoding: binary');
        header('Expires: 0');
        header('Cache-Control: must-revalidate');
        header('Pragma: public');
        header('Content-Length: ' . filesize($backup_file_name));
        ob_clean();
        flush();
        readfile($backup_file_name);
        // exec('rm ' . $backup_file_name);
    } else {
        echo "noooo";
    }
}

