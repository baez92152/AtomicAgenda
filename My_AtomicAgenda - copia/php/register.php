<?php
// C:\xampp\htdocs\my-atomic-agenda\php\register.php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

include 'connect.php'; // Incluye la conexión a la BD y las funciones de Token

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $json = file_get_contents("php://input");
    $data = json_decode($json, true);
    
    $name = $conn->real_escape_string($data['name'] ?? '');
    $email = $conn->real_escape_string($data['email'] ?? '');
    $password = $data['password'] ?? '';
    $carrera = $conn->real_escape_string($data['carrera'] ?? 'Sin especificar');

    if (empty($name) || empty($email) || empty($password)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Datos incompletos para el registro."]);
        exit;
    }

    // 1. Verificar si el email ya existe
    $check_sql = "SELECT id FROM users WHERE email = ?";
    $check_stmt = $conn->prepare($check_sql);
    $check_stmt->bind_param("s", $email);
    $check_stmt->execute();
    $check_stmt->store_result();
    
    if ($check_stmt->num_rows > 0) {
        http_response_code(409); // Conflict
        echo json_encode(["success" => false, "message" => "El email ya está registrado."]);
        exit;
    }

    // 2. Hashear la contraseña
    $hashed_password = password_hash($password, PASSWORD_DEFAULT);

    // 3. Insertar nuevo usuario
    $sql = "INSERT INTO users (nombre, email, carrera, password) VALUES (?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssss", $name, $email, $carrera, $hashed_password);

    if ($stmt->execute()) {
        $new_user_id = $conn->insert_id;
        
        // 4. Registro exitoso. Generar Token.
        $token = generateToken($new_user_id);
        
        $usuario = [
            'id' => $new_user_id,
            'nombre' => $name,
            'email' => $email,
            'carrera' => $carrera
        ];
        
        http_response_code(201); // Created
        echo json_encode(["success" => true, "message" => "Registro exitoso", "token" => $token, "usuario" => $usuario]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Error al registrar el usuario."]);
    }
} else {
    http_response_code(405);
    echo json_encode(["success" => false, "message" => "Método no permitido."]);
}
?>