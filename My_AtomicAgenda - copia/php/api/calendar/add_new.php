<?php
// ==============================================
// CREAR NUEVO EVENTO - CALENDAR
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

// Solo permitir método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Método no permitido. Use POST.']);
    exit;
}

// Obtener datos del formulario (POST normal o JSON)
if (isset($_POST['titulo'])) {
    // Datos enviados por formulario
    $titulo = trim($_POST['titulo'] ?? '');
    $descripcion = trim($_POST['descripcion'] ?? '');
    $fecha = $_POST['fecha'] ?? date('Y-m-d');
    $hora = $_POST['hora'] ?? '00:00';
    $color = $_POST['color'] ?? '#4f46e5';
    $todo_el_dia = isset($_POST['todo_el_dia']) ? 1 : 0;
} else {
    // Datos enviados como JSON
    $input = json_decode(file_get_contents('php://input'), true);
    $titulo = trim($input['titulo'] ?? '');
    $descripcion = trim($input['descripcion'] ?? '');
    $fecha = $input['fecha'] ?? date('Y-m-d');
    $hora = $input['hora'] ?? '00:00';
    $color = $input['color'] ?? '#4f46e5';
    $todo_el_dia = isset($input['todo_el_dia']) ? 1 : 0;
}

// Validaciones
if (empty($titulo)) {
    echo json_encode(['success' => false, 'message' => 'El título es requerido.']);
    exit;
}

if (!preg_match('/^\d{4}-\d{2}-\d{2}$/', $fecha)) {
    echo json_encode(['success' => false, 'message' => 'Formato de fecha inválido. Use YYYY-MM-DD.']);
    exit;
}

// Formatear fecha y hora
$fecha_inicio = $fecha . ' ' . ($todo_el_dia ? '00:00:00' : $hora . ':00');
$fecha_fin = $todo_el_dia ? $fecha . ' 23:59:59' : $fecha_inicio;

// Conectar a la base de datos
$conn = getConnection();

// Insertar nuevo evento
$stmt = $conn->prepare("
    INSERT INTO eventos 
    (user_id, titulo, descripcion, fecha_inicio, fecha_fin, color, todo_el_dia) 
    VALUES (?, ?, ?, ?, ?, ?, ?)
");

if (!$stmt) {
    echo json_encode(['success' => false, 'message' => 'Error en la consulta: ' . $conn->error]);
    $conn->close();
    exit;
}

$stmt->bind_param(
    "isssssi",
    $user_id,
    $titulo,
    $descripcion,
    $fecha_inicio,
    $fecha_fin,
    $color,
    $todo_el_dia
);

if ($stmt->execute()) {
    $evento_id = $stmt->insert_id;
    
    // Obtener el evento creado
    $select_stmt = $conn->prepare("
        SELECT 
            id,
            titulo,
            descripcion,
            DATE(fecha_inicio) as fecha,
            TIME(fecha_inicio) as hora,
            color,
            todo_el_dia
        FROM eventos 
        WHERE id = ?
    ");
    
    $select_stmt->bind_param("i", $evento_id);
    $select_stmt->execute();
    $result = $select_stmt->get_result();
    $evento = $result->fetch_assoc();
    $select_stmt->close();
    
    echo json_encode([
        'success' => true,
        'message' => 'Evento creado exitosamente.',
        'data' => $evento
    ]);
} else {
    echo json_encode(['success' => false, 'message' => 'Error al crear evento: ' . $conn->error]);
}

$stmt->close();
$conn->close();
?>