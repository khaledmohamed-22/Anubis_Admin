<?php
include("../config/db.php");
$data = json_decode(file_get_contents("php://input"), true);
$email = $data["email"];
$password = $data["password"];

$sql = "SELECT users.*, roles.name AS role
        FROM users
        JOIN roles ON users.role_id = roles.id
        WHERE email = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $email);
$stmt->execute();
$result = $stmt->get_result();
$user = $result->fetch_assoc();

if ($user && password_verify($password, $user["password_hash"])) {
    echo json_encode(["status"=>"success","user"=>$user]);
} else {
    echo json_encode(["status"=>"error"]);
}
?>