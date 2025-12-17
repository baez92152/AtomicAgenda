<?php
// C:\xampp\htdocs\my-atomic-agenda\php\data.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include 'connect.php'; // Incluye la conexión a la BD y las funciones de Token

// 1. Autenticación: Obtener y verificar el token
$headers = getallheaders();
$authHeader = $headers['Authorization'] ?? $headers['authorization'] ?? '';

if (preg_match('/Bearer\s(\S+)/', $authHeader, $matches)) {
    $token = $matches[1];
} else {
    $token = '';
}

$user_id = getUserIdFromToken($token);

if (!$user_id) {
    http_response_code(401);
    echo json_encode(["success" => false, "message" => "Token inválido o expirado. No autorizado."]);
    exit;
}

$all_data = [];

// Función auxiliar para obtener datos y devolverlos como array
function fetchData($conn, $table, $user_id) {
    $sql = "SELECT * FROM {$table} WHERE user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("i", $user_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $data = $result->fetch_all(MYSQLI_ASSOC);
    
    // Deserializar el campo 'dias' si existe (asumiendo que es para habitos)
    if ($table === 'habitos') {
        foreach ($data as &$row) {
            if (isset($row['dias_semana'])) {
                // Guarda el JSON como array para el frontend
                $row['dias'] = json_decode($row['dias_semana'], true); 
                unset($row['dias_semana']);
            }
        }
    }
    
    return $data;
}

// 2. Cargar todos los datos del usuario
$all_data['habitos'] = fetchData($conn, 'habitos', $user_id);
$all_data['rutinas'] = fetchData($conn, 'rutinas', $user_id);
$all_data['metas'] = fetchData($conn, 'metas', $user_id);
$all_data['libros'] = fetchData($conn, 'libros', $user_id);
$all_data['alimentos'] = fetchData($conn, 'alimentos', $user_id);
$all_data['eventosCalendario'] = fetchData($conn, 'eventos_calendario', $user_id);

// 3. Devolver respuesta
http_response_code(200);
echo json_encode($all_data);
?>