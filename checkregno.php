<?php
header('Content-Type: application/json');

// Database connection details
$servername = "localhost";
$username = "root";
$password = "";
$dbname = "b9_39655264_student_registration"; // <-- Put your DB name here

// Create DB connection
$conn = new mysqli($servername, $username, $password, $dbname);

// Connection error check
if ($conn->connect_error) {
    echo json_encode(['exists' => false, 'message' => 'Database connection failed: ' . $conn->connect_error]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $regno = $_POST['regno'] ?? '';
    if (!$regno) {
        echo json_encode(['exists' => false, 'message' => 'Registration number required']);
        $conn->close();
        exit;
    }

    $tables = ['aids', 'aiml', 'civil', 'cse', 'ece', 'eee', 'it', 'mech'];
    $found = false;

    foreach ($tables as $table) {
        $stmt = $conn->prepare("SELECT COUNT(*) FROM `$table` WHERE regno = ?");
        if (!$stmt) {
            echo json_encode(['exists' => false, 'message' => 'Database error on prepare']);
            $conn->close();
            exit;
        }

        $stmt->bind_param("s", $regno);
        $stmt->execute();
        $stmt->bind_result($count);
        $stmt->fetch();
        if ($count > 0) {
            $found = true;
            $stmt->close();
            break;
        }
        $stmt->close();
    }

    $conn->close();

    if ($found) {
        echo json_encode(['exists' => true, 'message' => 'Regno found, you may proceed']);
    } else {
        echo json_encode(['exists' => false, 'message' => 'Registration number not recognized']);
    }
} else {
    echo json_encode(['exists' => false, 'message' => 'Invalid request']);
    exit;
}
?>
