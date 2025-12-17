<?php
// ==============================================
// ELIMINAR EVENTO - CALENDAR
// ==============================================

header('Content-Type: application/json');
session_start();

// Incluir configuración de base de datos
require_once '../../config/database.php';

// Verificar autenticación
if (!isset($_SESSION['user_id']) || !isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    http_response_code(401);
    echo json_encode(['success' => false, 'message' => 'No autorizado. Inicie sesión.']);
    exit;
}

$user_id = $_SESSION['user_id'];

// Solo permitir método DELETE/POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido. Use POST o DELETE.']);
    exit;
}

// Obtener ID del evento
if ($_SERVER['REQUEST_METHOD'] === 'DELETE') {
    // Por parámetro en URL
    $evento_id = (int)($_GET['id'] ?? 0);
} else {
    // Por POST o JSON
    if (isset($_POST['id'])) {
        $evento_id = (int)$_POST['id'];
    } else {
        $input = json_decode(file_get_contents('php://input'), true);
        $evento_id = (int)($input['id'] ?? 0);
    }
}

// Validaciones
if ($evento_id <= 0) {
    echo json_encode(['success' => false, 'message' => 'ID de evento inválido.']);
    exit;
}

// Conectar a la base de datos
$conn = getConnection();

// Primero verificar que el evento exista y pertenezca al usuario
$check_stmt = $conn->prepare("SELECT id FROM eventos WHERE id = ? AND user_id = ? AND deleted_at IS NULL");
$check_stmt->bind_param("ii", $evento_id, $user_id);
$check_stmt->execute();
$check_stmt->store_result();

if ($check_stmt->num_rows === 0) {
    echo json_encode(['success' => false, 'message' => 'Evento no encontrado o no autorizado.']);
    $check_stmt->close();
    $conn->close();
    exit;
}
$check_stmt->close();

// Eliminar evento (soft delete)
$stmt = $conn->prepare("
    UPDATE eventos SET 
    deleted_at = CURRENT_TIMESTAMP,
    updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND user_id = ?
");

if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Error en la consulta: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param("ii", $evento_id, $user_id);

if ($stmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Evento eliminado exitosamente.'
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al eliminar evento: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>