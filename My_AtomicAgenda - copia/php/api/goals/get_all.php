<?php
// php/api/goals/update.php - Endpoint para actualizar el progreso de una meta
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: PUT"); // Usamos PUT para actualizar
session_start();

require_once '../../config/database.php';

// 1. Verificar Sesión
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Acceso no autorizado. Inicie sesión."]);
    exit;
}

$userId = $_SESSION['user_id'];
$database = new Database();
$db = $database->getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'PUT') {
    $data = json_decode(file_get_contents("php://input"));

    if (empty($data->id) || !isset($data->progreso)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Faltan datos obligatorios (ID o progreso)."]);
        $database->closeConnection();
        exit;
    }

    $goalId = $data->id;
    $progreso = (int) $data->progreso;
    
    // Validar que el progreso sea un porcentaje válido
    if ($progreso < 0 || $progreso > 100) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "El progreso debe estar entre 0 y 100."]);
        $database->closeConnection();
        exit;
    }

    try {
        // 2. Preparar consulta: Actualiza solo si la meta pertenece al usuario logueado
        $stmt = $db->prepare("UPDATE metas SET progreso = ? WHERE id = ? AND usuario_id = ?");
        $stmt->bind_param("iii", $progreso, $goalId, $userId);
        $stmt->execute();
        
        if ($stmt->affected_rows > 0) {
            http_response_code(200);
            echo json_encode(["success" => true, "message" => "Progreso de meta actualizado con éxito."]);
        } else if ($stmt->affected_rows === 0) {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Meta no encontrada o no pertenece a este usuario."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Error al actualizar el progreso."]);
        }

        $stmt->close();

    } catch (Exception $e) {
        http_response_code(500);
        error_log("Error al actualizar meta: " . $e->getMessage());
        echo json_encode(["success" => false, "message" => "Error interno del servidor."]);
    }
} else {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Método no permitido"]);
}

$database->closeConnection();
?>