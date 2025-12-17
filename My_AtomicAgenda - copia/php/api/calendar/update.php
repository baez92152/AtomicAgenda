<?php
// ==============================================
// ACTUALIZAR EVENTO - CALENDAR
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

// Solo permitir método PUT/POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST' && $_SERVER['REQUEST_METHOD'] !== 'PUT') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido. Use POST o PUT.']);
    exit;
}

// Obtener datos
if (isset($_POST['id'])) {
    // Datos por formulario
    $evento_id = (int)$_POST['id'];
    $titulo = trim($_POST['titulo'] ?? '');
    $descripcion = trim($_POST['descripcion'] ?? '');
    $fecha = $_POST['fecha'] ?? date('Y-m-d');
    $hora = $_POST['hora'] ?? '00:00';
    $color = $_POST['color'] ?? '#4f46e5';
    $todo_el_dia = isset($_POST['todo_el_dia']) ? 1 : 0;
} else {
    // Datos por JSON
    $input = json_decode(file_get_contents('php://input'), true);
    $evento_id = (int)($input['id'] ?? 0);
    $titulo = trim($input['titulo'] ?? '');
    $descripcion = trim($input['descripcion'] ?? '');
    $fecha = $input['fecha'] ?? date('Y-m-d');
    $hora = $input['hora'] ?? '00:00';
    $color = $input['color'] ?? '#4f46e5';
    $todo_el_dia = isset($input['todo_el_dia']) ? 1 : 0;
}

// Validaciones
if ($evento_id <= 0) {
    echo json_encode(['success' => false, 'message' => 'ID de evento inválido.']);
    exit;
}

if (empty($titulo)) {
    echo json_encode(['success' => false, 'message' => 'El título es requerido.']);
    exit;
}

// Formatear fecha y hora
$fecha_inicio = $fecha . ' ' . ($todo_el_dia ? '00:00:00' : $hora . ':00');
$fecha_fin = $todo_el_dia ? $fecha . ' 23:59:59' : $fecha_inicio;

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

// Actualizar evento
$stmt = $conn->prepare("
    UPDATE eventos SET 
    titulo = ?,
    descripcion = ?,
    fecha_inicio = ?,
    fecha_fin = ?,
    color = ?,
    todo_el_dia = ?,
    updated_at = CURRENT_TIMESTAMP
    WHERE id = ? AND user_id = ?
");

if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Error en la consulta: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param(
    "sssssiii",
    $titulo,
    $descripcion,
    $fecha_inicio,
    $fecha_fin,
    $color,
    $todo_el_dia,
    $evento_id,
    $user_id
);

if ($stmt->execute()) {
    echo json_encode([
        'success' => true,
        'message' => 'Evento actualizado exitosamente.'
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al actualizar evento: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>