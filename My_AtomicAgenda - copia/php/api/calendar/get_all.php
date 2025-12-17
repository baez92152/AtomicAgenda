<?php
// ==============================================
// OBTENER TODOS LOS EVENTOS - CALENDAR (VERSIÓN CORREGIDA)
// ==============================================

header('Content-Type: application/json');
session_start();

// Incluir configuración de base de datos
require_once '../../config/database.php';

// Verificar autenticación
if (!isset($_SESSION['user_id']) || !isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
    http_response_code(401);
    echo json_encode([
        'success' => false,
        'message' => 'Acceso no autorizado. Por favor inicie sesión.'
    ]);
    exit;
}

$user_id = $_SESSION['user_id'];

// Conectar a la base de datos
$conn = getConnection();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Obtener parámetros de filtro (opcionales)
        $mes = $_GET['mes'] ?? date('Y-m');
        $anio = $_GET['anio'] ?? date('Y');
        
        // Consultar eventos usando la tabla 'eventos' (definida en database.php)
        $stmt = $conn->prepare("
            SELECT 
                id,
                titulo,
                descripcion,
                DATE(fecha_inicio) as fecha,
                TIME(fecha_inicio) as hora,
                color,
                todo_el_dia,
                CASE 
                    WHEN fecha_fin IS NOT NULL AND fecha_fin != fecha_inicio THEN 1 
                    ELSE 0 
                END as tiene_fin,
                DATE_FORMAT(created_at, '%Y-%m-%d %H:%i:%s') as creado
            FROM eventos 
            WHERE user_id = ? 
            AND deleted_at IS NULL
            AND YEAR(fecha_inicio) = ?
            AND MONTH(fecha_inicio) = ?
            ORDER BY fecha_inicio ASC
        ");
        
        if (!$stmt) {
            throw new Exception('Error en la consulta: ' . $conn->error);
        }
        
        $stmt->bind_param("iii", $user_id, $anio, date('m', strtotime($mes . '-01')));
        $stmt->execute();
        $result = $stmt->get_result();
        
        $eventos = [];
        while ($row = $result->fetch_assoc()) {
            // Formatear para el frontend
            $evento = [
                'id' => (int)$row['id'],
                'titulo' => $row['titulo'],
                'descripcion' => $row['descripcion'] ?? '',
                'fecha' => $row['fecha'],
                'hora' => $row['hora'] ?? '00:00:00',
                'color' => $row['color'] ?? '#4f46e5',
                'todo_el_dia' => (bool)$row['todo_el_dia'],
                'tiene_fin' => (bool)$row['tiene_fin'],
                'creado' => $row['creado']
            ];
            $eventos[] = $evento;
        }
        
        echo json_encode([
            'success' => true,
            'data' => $eventos,
            'mes' => $mes,
            'anio' => $anio,
            'total' => count($eventos)
        ]);
        
        $stmt->close();
        
    } catch (Exception $e) {
        error_log("Error en get_all.php: " . $e->getMessage());
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Error interno del servidor: ' . $e->getMessage()
        ]);
    }
} else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'message' => 'Método no permitido. Use GET.'
    ]);
}

$conn->close();
?>