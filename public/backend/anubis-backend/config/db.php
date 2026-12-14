<?php
$conn = new mysqli("localhost", "root", "", "anubis_gym");
if ($conn->connect_error) {
    die("DB Connection Failed");
}
?>