<?php
// ==============================================
// LOGIN DE USUARIO - MY ATOMIC AGENDA
// ==============================================

header('Content-Type: application/json');
session_start();

// Incluir configuración de base de datos
require_once '../../config/database.php';

// Solo permitir método POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido. Use POST.'
    ]);
    exit;
}

// Obtener y limpiar datos
$email = trim($_POST['email'] ?? '');
$password = $_POST['password'] ?? '';

// Validaciones básicas
if (empty($email) || empty($password)) {
    echo json_encode([
        'success' => false,
        'message' => 'Email y contraseña son requeridos.'
    ]);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode([
        'success' => false,
        'message' => 'Por favor ingrese un email válido.'
    ]);
    exit;
}

// Conectar a la base de datos
$conn = getConnection();

// Buscar usuario por email
$stmt = $conn->prepare("
    SELECT id, name, email, password 
    FROM users 
    WHERE email = ? 
    LIMIT 1
");

if (!$stmt) {
    echo json_encode([
        'success' => false,
        'message' => 'Error en la consulta: ' . $conn->error
    ]);
    $conn->close();
    exit;
}

$stmt->bind_param("s", $email);
$stmt->execute();
$stmt->store_result();

// Verificar si existe el usuario
if ($stmt->num_rows === 0) {
    echo json_encode([
        'success' => false,
        'message' => 'Usuario no encontrado.'
    ]);
    $stmt->close();
    $conn->close();
    exit;
}

// Obtener datos del usuario
$stmt->bind_result($id, $name, $db_email, $hashed_password);
$stmt->fetch();
$stmt->close();

// Verificar contraseña
if (!password_verify($password, $hashed_password)) {
    echo json_encode([
        'success' => false,
        'message' => 'Contraseña incorrecta.'
    ]);
    $conn->close();
    exit;
}

// Crear sesión
$_SESSION['user_id'] = $id;
$_SESSION['user_name'] = $name;
$_SESSION['user_email'] = $db_email;
$_SESSION['logged_in'] = true;
$_SESSION['login_time'] = time();

// Respuesta exitosa
echo json_encode([
    'success' => true,
    'message' => 'Login exitoso.',
    'user' => [
        'id' => $id,
        'name' => $name,
        'email' => $db_email
    ],
    'redirect' => '../../dashboard.html'
]);

$conn->close();
?>