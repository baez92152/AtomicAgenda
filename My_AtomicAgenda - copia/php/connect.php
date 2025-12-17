<?php
// C:\xampp\htdocs\my-atomic-agenda\php\connect.php

// 1. Configuración de la base de datos
$servername = "localhost";
$username = "root";       // Usuario por defecto de XAMPP/MySQL
$password = "";           // Contraseña por defecto (usualmente vacía en XAMPP)
$dbname = "my_atomic_agenda"; // <--- ¡ASEGÚRATE DE QUE ESTE NOMBRE COINCIDA CON TU BD!

// 2. Crear conexión
$conn = new mysqli($servername, $username, $password, $dbname);

// 3. Verificar la conexión
if ($conn->connect_error) {
    // Si falla, detener la ejecución y enviar un error 500
    http_response_code(500);
    // Nota: Es mejor no exponer $conn->connect_error en producción
    die(json_encode(["success" => false, "message" => "Fallo la conexión a la base de datos."])); 
}

// 4. Establecer el charset y zona horaria (opcional pero recomendado)
$conn->set_charset("utf8mb4");

// 5. Función simple para generar un token (para propósitos de prueba)
function generateToken($userId) {
    $header = base64_encode(json_encode(['alg' => 'HS256', 'typ' => 'JWT']));
    $payload = base64_encode(json_encode(['user_id' => $userId, 'exp' => time() + (60 * 60 * 24)])); // Expira en 1 día
    $signature = hash_hmac('sha256', "$header.$payload", 'SECRET_KEY_ITSX', true);
    $signature = base64_encode($signature);
    return "$header.$payload.$signature";
}

// 6. Función simple para obtener el ID del usuario desde el token (para propósitos de prueba)
function getUserIdFromToken($token) {
    $parts = explode('.', $token);
    if (count($parts) !== 3) return false;
    
    $payload = json_decode(base64_decode($parts[1]), true);
    return $payload['user_id'] ?? false;
}
?>