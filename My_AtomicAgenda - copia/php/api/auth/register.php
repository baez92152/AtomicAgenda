<?php
// php/api/auth/register.php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Incluir la conexión a la base de datos
include_once '../../config/database.php';

// Crear una instancia de la clase Database para obtener la conexión
$database = new Database();
$db = $database->getConnection();

// Función de respuesta JSON
function send_json_response($success, $message, $http_code = 200) {
    http_response_code($http_code);
    die(json_encode(["success" => $success, "message" => $message]));
}

// Asegurarse de que el método de la solicitud sea POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    send_json_response(false, "Método no permitido.", 405);
}

// Obtener los datos enviados (JSON)
$data = json_decode(file_get_contents("php://input"));

// 1. Validar datos
if (
    empty($data->nombre) ||
    empty($data->matricula) ||
    empty($data->email) ||
    empty($data->password)
) {
    send_json_response(false, "Todos los campos son obligatorios.", 400);
}

// 2. Verificar si el usuario ya existe (por Matrícula o Email)
try {
    $query = "SELECT id FROM users WHERE matricula = :matricula OR email = :email LIMIT 1";
    $stmt = $db->prepare($query);

    $stmt->bindParam(':matricula', $data->matricula);
    $stmt->bindParam(':email', $data->email);

    $stmt->execute();
    
    if ($stmt->rowCount() > 0) {
        send_json_response(false, "El email o la matrícula ya están registrados.", 409);
    }

} catch (PDOException $e) {
    send_json_response(false, "Error al verificar existencia de usuario.", 500);
}


// 3. Crear el usuario
try {
    // Hashear la contraseña por seguridad
    $password_hash = password_hash($data->password, PASSWORD_BCRYPT);

    $query = "INSERT INTO users 
              (nombre, matricula, email, password_hash) 
              VALUES (:nombre, :matricula, :email, :password_hash)";

    $stmt = $db->prepare($query);

    // Limpieza y sanitización de datos (si fuera necesario, aquí se haría)
    $stmt->bindParam(':nombre', $data->nombre);
    $stmt->bindParam(':matricula', $data->matricula);
    $stmt->bindParam(':email', $data->email);
    $stmt->bindParam(':password_hash', $password_hash);

    if ($stmt->execute()) {
        send_json_response(true, "¡Registro ITSX exitoso! Ya puedes iniciar sesión.", 201);
    } else {
        send_json_response(false, "No se pudo registrar al usuario.", 500);
    }

} catch (PDOException $e) {
    // Error en la base de datos
    send_json_response(false, "Error interno del servidor. " . $e->getMessage(), 500);
}

// Si la ejecución llega aquí sin un 'die()', algo salió mal
send_json_response(false, "Solicitud inválida.", 400);