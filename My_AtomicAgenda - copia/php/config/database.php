// php/config/database.php

// ... dentro de la función getConnection()

try {
    // La conexión estándar NO NECESITA especificar el puerto 3306
    $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=utf8"; 
    
    // ... el resto del código

} catch(PDOException $exception) {
// ...
}