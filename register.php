<?php
header('Content-Type: application/json');

// Update these details with your hosting info
$host = "localhost";  // From MySQL hostname
$user = "root";           // From MySQL username
$pass = "";                      // Your actual MySQL password (set it in your panel)
$dbname = "b9_39655264_student_registration"; // Usually your db name is prefixed with your username

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Database connection failed']);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $regno = $_POST['regno'] ?? '';
    $name = $_POST['name'] ?? '';
    $email = $_POST['email'] ?? '';
    $phone = $_POST['phone'] ?? '';
    $branch = $_POST['branch'] ?? '';
    $minor_course = $_POST['minor_course'] ?? '';

    if (!$regno || !$name || !$email || !$phone || !$branch || !$minor_course) {
        echo json_encode(['success' => false, 'message' => 'Please fill all required fields']);
        exit();
    }

    // Check for duplicate regno
    $stmt_check = $conn->prepare("SELECT id FROM studentss WHERE regno = ?");
    $stmt_check->bind_param("s", $regno);
    $stmt_check->execute();
    $stmt_check->store_result();
    if ($stmt_check->num_rows > 0) {
        echo json_encode(['success' => false, 'message' => 'This registration number already exists']);
        exit();
    }
    $stmt_check->close();

    $stmt = $conn->prepare("INSERT INTO studentss (regno, name, email, phone, branch, minor_course) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->bind_param("ssssss", $regno, $name, $email, $phone, $branch, $minor_course);

    if ($stmt->execute()) {
        echo json_encode(['success' => true, 'message' => 'Registration Successful!']);
    } else {
        echo json_encode(['success' => false, 'message' => 'Registration failed. Please try again.']);
    }

    $stmt->close();
    $conn->close();
    exit();
}

echo json_encode(['success' => false, 'message' => 'Invalid request']);
exit();
?>
