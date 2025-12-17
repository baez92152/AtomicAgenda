<?php
header('Content-Type: application/json');
session_start();
require_once '../../config/database.php';

if (!isset($_SESSION['user_id'])) {
    echo json_encode(['success' => false, 'message' => 'No autorizado']);
    exit;
}

$user_id = $_SESSION['user_id'];
$conn = getConnection();

$stmt = $conn->prepare("SELECT * FROM habitos WHERE user_id = ? ORDER BY created_at DESC");
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$habitos = [];
while ($row = $result->fetch_assoc()) {
    $habitos[] = $row;
}

echo json_encode(['success' => true, 'data' => $habitos]);

$stmt->close();
$conn->close();
?>