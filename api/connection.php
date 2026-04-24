<?php
$enviorment="live";
// MySQL host
$mysqlHost = 'localhost';
// MySQL username
$mysqlUser = $enviorment=='local'?'root':'CAMS-Web22';
// MySQL password
$mysqlPassword = $enviorment=='local'?'':'Nl3qp01_';
// Database name
$mysqlDatabase = $enviorment=='local'?'cams':'CAMS-Web';
$conn = new mysqli($mysqlHost,$mysqlUser,$mysqlPassword,$mysqlDatabase);

// Check connection
if ($conn -> connect_errno) {
  echo "Failed to connect to MySQL: " . $conn -> connect_error;
  exit();
}
?>