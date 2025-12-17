// ... (dentro de script.js)

function mostrarAplicacionPrincipal() {
    if (APP_STATE.usuario) {
        // ... (código existente)
    }
    cambiarSeccion('dashboard-home');
    
    // 💡 AÑADIR ESTO: Inicializar el calendario con la fecha actual
    const hoy = new Date();
    renderizarCalendario(hoy.getFullYear(), hoy.getMonth()); 
}
// ...