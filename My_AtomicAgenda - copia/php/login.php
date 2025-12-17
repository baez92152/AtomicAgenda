<?php
// C:\xampp\htdocs\my-atomic-agenda\php\login.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Preflight CORS check
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include 'connect.php'; // Incluye la conexión a la BD y las funciones de Token

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $json = file_get_contents("php://input");
    $data = json_decode($json, true);
    
    $email = $conn->real_escape_string($data['email'] ?? '');
    $password = $data['password'] ?? '';
    
    if (empty($email) || empty($password)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Email y/o contraseña requeridos."]);
        exit;
    }
    
    // 1. Buscar usuario por email
    $sql = "SELECT id, nombre, email, carrera, password FROM users WHERE email = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $email);
    $stmt->execute();
    $result = $stmt->get_result();
    $user = $result->fetch_assoc();
    
    if ($user && password_verify($password, $user['password'])) {
        // 2. Credenciales correctas. Generar Token.
        $token = generateToken($user['id']);
        
        // 3. Preparar respuesta del perfil (sin la contraseña)
        $usuario = [
            'id' => $user['id'],
            'nombre' => $user['nombre'],
            'email' => $user['email'],
            'carrera' => $user['carrera']
        ];
        
        echo json_encode(["success" => true, "message" => "Login exitoso", "token" => $token, "usuario" => $usuario]);
    } else {
        // 4. Error de credenciales
        http_response_code(401);
        echo json_encode(["success" => false, "message" => "Credenciales inválidas. Verifique Email y/o Contraseña."]);
    }
} else {
    http_response_code(405); // Method Not Allowed
    echo json_encode(["success" => false, "message" => "Método no permitido."]);
}
?>