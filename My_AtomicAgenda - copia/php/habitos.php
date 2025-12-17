<?php
// C:\xampp\htdocs\my-atomic-agenda\php\habitos.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

include 'connect.php'; 

// Preflight CORS check
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

// Obtener y verificar el token de autorización
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';
$token = '';

if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $token = $matches[1];
}

$user_id = getUserIdFromToken($token);

if (!$user_id) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "No autorizado. Token inválido."]);
    exit;
}

// Para POST, PUT, DELETE, leer el JSON del cuerpo
if ($method === 'POST' || $method === 'PUT' || $method === 'DELETE') {
    $json = file_get_contents("php://input");
    $data = json_decode($json, true);
}


// ----------------------------------------------------
// MANEJO DE POST (Creación de un nuevo hábito)
// ----------------------------------------------------
if ($method === 'POST') {
    $nombre = $data['nombre'] ?? '';
    $hora = $data['hora'] ?? null;
    $categoria = $data['categoria'] ?? 'General';
    // Aseguramos que 'dias' es un array y lo codificamos
    $dias = json_encode($data['dias'] ?? []); 

    if (empty($nombre)) {
        http_response_code(400); 
        echo json_encode(["success" => false, "message" => "El nombre del hábito es obligatorio."]);
        exit;
    }

    $sql = "INSERT INTO habitos (user_id, nombre, hora, categoria, dias_semana, racha) VALUES (?, ?, ?, ?, ?, 0)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("issss", $user_id, $nombre, $hora, $categoria, $dias);

    if ($stmt->execute()) {
        http_response_code(201); // Created
        echo json_encode(["success" => true, "message" => "Hábito creado con éxito.", "id" => $conn->insert_id]);
    } else {
        http_response_code(500); 
        echo json_encode(["success" => false, "message" => "Error al insertar en la base de datos."]);
    }
}

// ----------------------------------------------------
// MANEJO DE PUT (Actualización o Toggle de estado)
// ----------------------------------------------------
if ($method === 'PUT') {
    $id = $data['id'] ?? null;
    $action = $data['action'] ?? 'update'; 

    if (!$id) {
        http_response_code(400); 
        echo json_encode(["success" => false, "message" => "ID de hábito no proporcionado."]);
        exit;
    }

    if ($action === 'toggle') {
        // Lógica de alternar estado y racha
        $today = $data['today_date'];
        
        // El servidor debe calcular la nueva racha, y si el hábito fue completado hoy
        // Por simplicidad, esta consulta solo alterna el estado de 'last_completed'
        // NOTA: La lógica completa de racha requiere un procedimiento almacenado o varias consultas.
        // Aquí solo actualizamos la fecha de completado si el frontend lo pide.
        $sql = "UPDATE habitos SET last_completed = ? WHERE id = ? AND user_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("sii", $today, $id, $user_id); // Asumiendo que el frontend marca completado.
        
        if ($stmt->execute()) {
             // El frontend recarga los datos para actualizar la UI
             echo json_encode(["success" => true, "message" => "Estado de hábito alternado (Actualizar racha en BD).", "action" => "toggle"]);
        } else {
             http_response_code(500);
             echo json_encode(["success" => false, "message" => "Error al alternar estado."]);
        }
        
    } else {
        // Lógica de edición general 
        $nombre = $data['nombre'] ?? null;
        $hora = $data['hora'] ?? null;
        $categoria = $data['categoria'] ?? null;
        $dias = isset($data['dias']) ? json_encode($data['dias']) : null;
        
        $sql = "UPDATE habitos SET nombre=?, hora=?, categoria=?, dias_semana=? WHERE id = ? AND user_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ssssii", $nombre, $hora, $categoria, $dias, $id, $user_id);

        if ($stmt->execute()) {
            echo json_encode(["success" => true, "message" => "Hábito actualizado."]);
        } else {
            http_response_code(500);
            echo json_encode(["success" => false, "message" => "Error al actualizar."]);
        }
    }
}

// ----------------------------------------------------
// MANEJO DE DELETE (Eliminación de un hábito)
// ----------------------------------------------------
if ($method === 'DELETE') {
    $id = $data['id'] ?? null;
    
    if (!$id) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "ID de hábito no proporcionado para eliminar."]);
        exit;
    }

    // Aseguramos que solo borre el hábito del usuario logueado
    $sql = "DELETE FROM habitos WHERE id = ? AND user_id = ?"; 
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $id, $user_id);

    if ($stmt->execute()) {
        if ($stmt->affected_rows > 0) {
            echo json_encode(["success" => true, "message" => "Hábito eliminado con éxito."]);
        } else {
            http_response_code(404);
            echo json_encode(["success" => false, "message" => "Hábito no encontrado o no pertenece al usuario."]);
        }
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error al eliminar de la base de datos."]);
    }
}
?>