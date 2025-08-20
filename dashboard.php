<?php
header('Content-Type: application/json');

// DB Configuration
$host = "localhost";
$user = "root";
$pass = "";  // Replace with actual password
$dbname = "b9_39655264_student_registration"; // Replace with your actual DB name if different

$conn = new mysqli($host, $user, $pass, $dbname);
if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(["error" => "Failed to connect to the database."]);
    exit();
}

$action = isset($_GET['action']) ? $_GET['action'] : "";

if ($action === "summary") {
    $sql = "SELECT branch, COUNT(*) AS count 
            FROM studentss 
            WHERE minor_course IS NOT NULL 
            GROUP BY branch 
            ORDER BY branch";
    
    $result = $conn->query($sql);
    $rows = [];

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $rows[] = $row;
        }
        echo json_encode($rows);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to fetch branch summary."]);
    }

    $conn->close();
    exit();
}

if ($action === "students") {
    if (!isset($_GET['branch']) || trim($_GET['branch']) === "") {
        http_response_code(400);
        echo json_encode(["error" => "Branch is required."]);
        exit();
    }

    $branch = trim($_GET['branch']);
    $minor = isset($_GET['minor_course']) ? trim($_GET['minor_course']) : "";

    if ($minor !== "") {
        $stmt = $conn->prepare("SELECT name, regno, email, phone, minor_course 
                                FROM studentss 
                                WHERE branch = ? AND minor_course = ? 
                                ORDER BY name");
        $stmt->bind_param("ss", $branch, $minor);
    } else {
        $stmt = $conn->prepare("SELECT name, regno, email, phone, minor_course 
                                FROM studentss 
                                WHERE branch = ? AND minor_course IS NOT NULL 
                                ORDER BY name");
        $stmt->bind_param("s", $branch);
    }

    if (!$stmt) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to prepare SQL query."]);
        exit();
    }

    $stmt->execute();
    $result = $stmt->get_result();
    $rows = [];

    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }

    echo json_encode($rows);
    $stmt->close();
    $conn->close();
    exit();
}

if ($action === "minor_summary") {
    $sql = "SELECT minor_course, COUNT(*) AS count 
            FROM studentss 
            WHERE minor_course IS NOT NULL 
            GROUP BY minor_course 
            ORDER BY minor_course";

    $result = $conn->query($sql);
    $rows = [];

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $rows[] = $row;
        }
        echo json_encode($rows);
    } else {
        http_response_code(500);
        echo json_encode(["error" => "Failed to fetch minor course summary."]);
    }

    $conn->close();
    exit();
}

if ($action === "students_by_minor") {
    if (!isset($_GET['course']) || trim($_GET['course']) === "") {
        http_response_code(400);
        echo json_encode(["error" => "Minor course is required."]);
        exit();
    }

    $course = trim($_GET['course']);

    $stmt = $conn->prepare("SELECT name, regno, email, phone, branch 
                            FROM studentss 
                            WHERE minor_course = ? 
                            ORDER BY name");
    $stmt->bind_param("s", $course);

    if (!$stmt) {
        http_response_code(500);
        echo json_encode(["error" => "Failed to prepare SQL query."]);
        exit();
    }

    $stmt->execute();
    $result = $stmt->get_result();
    $rows = [];

    while ($row = $result->fetch_assoc()) {
        $rows[] = $row;
    }

    echo json_encode($rows);
    $stmt->close();
    $conn->close();
    exit();
}

// Default error
http_response_code(400);
echo json_encode(["error" => "Invalid or missing action."]);
$conn->close();
?>
