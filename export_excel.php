<?php
// ✅ Show errors for debugging
ini_set('display_errors', 1);
error_reporting(E_ALL);

// DB Config
$host = "localhost";
$user = "root";
$pass = "";
$dbname = "b9_39655264_student_registration";

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    die("Database connection failed.");
}

// CSV header
header('Content-Type: text/csv');

// ✅ Case 1: Export by branch (with optional minor_course filter)
if (isset($_GET['branch']) && trim($_GET['branch']) !== "") {
    $branch = trim($_GET['branch']);
    $minor = isset($_GET['minor_course']) ? trim($_GET['minor_course']) : "";

    if ($minor !== "") {
        $stmt = $conn->prepare("SELECT name, regno, email, phone, minor_course 
                                FROM studentss 
                                WHERE branch = ? AND minor_course = ? 
                                ORDER BY name");
        $stmt->bind_param("ss", $branch, $minor);
        $filename = "students_branch_{$branch}_{$minor}.csv";
    } else {
        $stmt = $conn->prepare("SELECT name, regno, email, phone, minor_course 
                                FROM studentss 
                                WHERE branch = ? AND minor_course IS NOT NULL 
                                ORDER BY name");
        $stmt->bind_param("s", $branch);
        $filename = "students_branch_{$branch}.csv";
    }
}
// ✅ Case 2: Export by minor course only
elseif (isset($_GET['course']) && trim($_GET['course']) !== "") {
    $course = trim($_GET['course']);
    $stmt = $conn->prepare("SELECT name, regno, email, phone, branch 
                            FROM studentss 
                            WHERE minor_course = ? 
                            ORDER BY name");
    $stmt->bind_param("s", $course);
    $filename = "students_minor_{$course}.csv";
}
// ❌ Invalid request
else {
    die("Missing required parameters.");
}

// Run query
$stmt->execute();
$res = $stmt->get_result();

// CSV headers
header("Content-Disposition: attachment; filename=\"$filename\"");
header("Pragma: no-cache");
header("Expires: 0");

$output = fopen('php://output', 'w');

// Header row
if (isset($_GET['course'])) {
    fputcsv($output, ['Name', 'Reg No', 'Email', 'Phone', 'Branch']);
} else {
    fputcsv($output, ['Name', 'Reg No', 'Email', 'Phone', 'Minor Course']);
}

// Data rows
while ($row = $res->fetch_assoc()) {
    fputcsv($output, $row);
}

fclose($output);
exit();
