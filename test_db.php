<?php
// HARDCODE YOUR CREDENTIALS HERE FOR TESTING
// (Replace these with the values from your .env file)
$host = "localhost";
$username = "u109567155_uclu";
$password = "Shri9424518471@#$";
$database = "u109567155_ulcdb";

header('Content-Type: text/plain');

echo "--- DATABASE CONNECTION TEST ---\n";
echo "Host: " . $host . "\n";
echo "User: " . $username . "\n";
echo "DB:   " . $database . "\n\n";

// 1. Test raw connection
$conn = new mysqli($host, $username, $password);

if ($conn->connect_error) {
    echo "[CRITICAL FAIL] Connection failed: " . $conn->connect_error . "\n";
    echo "\nDIAGNOSIS:\n";
    echo "The username or password is definitely incorrect.\n";
    echo "Action: Go to Hostinger -> Databases -> Management and CHANGE the password for this user.";
    die();
}
echo "[SUCCESS] Connected to MySQL Server!\n";

// 2. Test fetching database
if (!$conn->select_db($database)) {
    echo "[FAIL] Could not select database '$database': " . $conn->error . "\n";
    echo "\nDIAGNOSIS:\n";
    echo "The user '$username' might not have permission for '$database'.\n";
} else {
    echo "[SUCCESS] Selected database '$database'!\n";
}

// 3. Test Table Check
$result = $conn->query("SHOW TABLES");
if ($result->num_rows > 0) {
    echo "[SUCCESS] Found " . $result->num_rows . " tables.\n";
} else {
    echo "[WARNING] Database is empty (0 tables).\n";
}

$conn->close();
?>
