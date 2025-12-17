// ========== MY ATOMIC AGENDA ITSX - SCRIPT PRINCIPAL ==========
// Autor: [Tu Nombre] - Versión Final Unificada
// Fecha: 2025
// Versión: 4.0 (Conexión a API PHP/MySQL)

// Configuración global (PUNTO CRÍTICO: RUTA DEL SERVIDOR)
const CONFIG = {
    // ASEGÚRATE de que esta ruta apunte a la carpeta PHP de tu servidor XAMPP.
    API_URL: 'http://localhost/my-atomic-agenda/php', 
    APP_NAME: 'My Atomic Agenda ITSX',
    VERSION: '4.0.0 (API)',
    MODE: 'production' 
};

// Estado de la aplicación
const APP_STATE = {
    usuario: null,
    seccionActual: 'dashboard-home',
    datosCargados: false,
    DB: {
        habitos: [],
        rutinas: [], 
        metas: [],
        libros: [],
        alimentos: [],
        eventosCalendario: [],
        perfil: {}
    }
};
const DEFAULT_CALORIE_GOAL = 2000;
const DIAS_SEMANA = ['D', 'L', 'M', 'X', 'J', 'V', 'S'];

function getTodayDateString() {
    return new Date().toISOString().split('T')[0];
}

// ========== INICIALIZACIÓN Y DETECCIÓN DE VISTA ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log(`${CONFIG.APP_NAME} v${CONFIG.VERSION} iniciando...`);
    
    const isAuthView = document.getElementById('login-form') !== null;

    if (isAuthView) {
        inicializarAuth();
    } else {
        actualizarFecha();
        inicializarEventosDashboard();
        verificarSesion();
    }
});

// --- FUNCIONES DE AUTENTICACIÓN (¡CON API!) ---
function inicializarAuth() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const switchLink = document.getElementById('switch-auth-mode');

    if (loginForm) loginForm.addEventListener('submit', handleLogin);
    if (registerForm) registerForm.addEventListener('submit', handleRegister);
    if (switchLink) switchLink.addEventListener('click', toggleAuthMode);
}

function toggleAuthMode(e) {
    e.preventDefault();
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const title = document.getElementById('auth-title');
    const switchLink = document.getElementById('switch-auth-mode');

    if (loginForm.style.display !== 'none') {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        title.textContent = 'Registro de Estudiante';
        switchLink.textContent = '¿Ya tienes cuenta? Inicia Sesión.';
    } else {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        title.textContent = 'Inicio de Sesión';
        switchLink.textContent = '¿No tienes cuenta? Regístrate aquí.';
    }
    document.getElementById('authMessageContainer').innerHTML = '';
}

// FUNCIÓN CLAVE 1: Login usando fetch() a login.php
async function handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    const authContainer = 'authMessageContainer';

    try {
        const respuesta = await fetch(CONFIG.API_URL + '/login.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });
        
        const datos = await respuesta.json(); // Espera {success: true, token: '...', usuario: {}}

        if (datos.success) {
            localStorage.setItem('auth_token', datos.token);
            localStorage.setItem('user_profile', JSON.stringify(datos.usuario));
            mostrarAlerta('Inicio de sesión exitoso. Redirigiendo...', 'success', authContainer);
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            mostrarAlerta(datos.message || 'Credenciales inválidas.', 'error', authContainer);
        }

    } catch (error) {
        console.error("Error de conexión al intentar iniciar sesión:", error);
        mostrarAlerta('Error de conexión con el servidor. Intenta más tarde.', 'error', authContainer);
    }
}

// FUNCIÓN CLAVE 2: Registro usando fetch() a register.php
async function handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('register-name').value.trim();
    const email = document.getElementById('register-email').value.trim();
    const password = document.getElementById('register-password').value.trim();
    const authContainer = 'authMessageContainer';

    try {
        const respuesta = await fetch(CONFIG.API_URL + '/register.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, carrera: 'Ing. en Sistemas' })
        });
        
        const datos = await respuesta.json(); // Espera {success: true, token: '...', usuario: {}}

        if (datos.success) {
            localStorage.setItem('auth_token', datos.token);
            localStorage.setItem('user_profile', JSON.stringify(datos.usuario));
            mostrarAlerta('Registro exitoso. Iniciando sesión...', 'success', authContainer);
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1500);
        } else {
            mostrarAlerta(datos.message || 'Error en el registro.', 'error', authContainer);
        }

    } catch (error) {
        console.error("Error de conexión al intentar registrarse:", error);
        mostrarAlerta('Error de conexión con el servidor. Intenta más tarde.', 'error', authContainer);
    }
}
// --- FIN FUNCIONES DE AUTENTICACIÓN ---


// ========== FUNCIONES DE SESIÓN Y UI ==========

function verificarSesion() {
    const token = localStorage.getItem('auth_token');
    if (token) {
        const profile = localStorage.getItem('user_profile');
        if (profile) {
            APP_STATE.usuario = JSON.parse(profile);
            mostrarAplicacionPrincipal();
            setTimeout(() => cargarDatosIniciales(), 500); 
            
            // Limpiar variables viejas de localStorage
            localStorage.removeItem('db_habitos');
            // ... (otras limpiezas)
            
            return;
        }
    }
    window.location.href = 'index.html'; 
}

function cerrarSesion() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        APP_STATE.usuario = null;
        localStorage.clear();
        window.location.href = 'index.html'; 
    }
}

function mostrarAplicacionPrincipal() {
    if (!APP_STATE.usuario) return;

    const { nombre, email, carrera } = APP_STATE.usuario;

    document.getElementById('user-welcome-name').textContent = `¡Buen día, ${nombre.split(' ')[0]}!`;
    document.getElementById('userNameDisplay').textContent = nombre;
    document.getElementById('userEmail').textContent = email;
    document.getElementById('sidebarUserName').textContent = nombre;
    document.getElementById('sidebarUserCareer').textContent = carrera;

    // Lógica para mostrar avatar o icono (simplificada)
    document.querySelectorAll('.profile-avatar').forEach(el => {
        el.innerHTML = '<i class="fas fa-user-circle"></i>';
    });
    
    cambiarSeccion('dashboard-home');
}

function inicializarEventosDashboard() {
    const btnLogout = document.getElementById('logoutBtn');
    if (btnLogout) btnLogout.addEventListener('click', cerrarSesion);

    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const seccion = this.getAttribute('data-target');
            cambiarSeccion(seccion);
        });
    });
    
    const btnNewHabit = document.getElementById('btn-new-habit');
    if (btnNewHabit) btnNewHabit.addEventListener('click', () => mostrarModal('habit'));
    
    const btnNewGoal = document.getElementById('btn-new-goal');
    if (btnNewGoal) btnNewGoal.addEventListener('click', () => mostrarModal('goal'));

    const notasDiarias = document.getElementById('notas-diarias');
    if (notasDiarias) {
        notasDiarias.addEventListener('input', function() {
            guardarNotas(this.value);
        });
    }

    const profileSettingsForm = document.getElementById('profile-settings-form');
    if (profileSettingsForm) profileSettingsForm.addEventListener('submit', guardarPerfilSettings);

}

function cambiarSeccion(seccionId) {
    APP_STATE.seccionActual = seccionId;
    
    document.querySelectorAll('.content-section').forEach(seccion => {
        seccion.style.display = 'none';
    });
    
    const seccionActiva = document.getElementById(seccionId);
    if (seccionActiva) {
        seccionActiva.style.display = 'block';
    }
    
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const navItem = document.querySelector(`.sidebar-nav .nav-item[data-target="${seccionId}"]`);
    if (navItem) {
        navItem.classList.add('active');
    }
    
    cargarContenidoSeccion(seccionId);
}

// ========== CARGA Y PERSISTENCIA DE DATOS (CON API) ==========

// FUNCIÓN CLAVE 3: Carga Inicial de Datos usando fetch() a data.php
async function cargarDatosIniciales() {
    try {
        const token = localStorage.getItem('auth_token');
        if (!token) throw new Error('Usuario no autenticado.');
        
        // Petición GET a data.php que devuelve todos los datos
        const respuesta = await fetch(CONFIG.API_URL + '/data.php', {
            method: 'GET',
            headers: {
                // Enviamos el token en la cabecera Authorization para autenticar
                'Authorization': `Bearer ${token}`, 
                'Content-Type': 'application/json'
            }
        });

        if (!respuesta.ok) {
            throw new Error(`Fallo al cargar datos: ${respuesta.status}`);
        }

        const datos = await respuesta.json(); 
        
        // Rellenamos el estado de la aplicación
        APP_STATE.DB.habitos = datos.habitos || [];
        APP_STATE.DB.rutinas = datos.rutinas || [];
        APP_STATE.DB.metas = datos.metas || [];
        APP_STATE.DB.alimentos = datos.alimentos || [];
        APP_STATE.DB.libros = datos.libros || [];
        APP_STATE.DB.eventosCalendario = datos.eventosCalendario || [];

        APP_STATE.datosCargados = true;
        cargarHabitosHoy();
        cargarNotasGuardadas();
        actualizarContadoresHabitos();
        
        console.log("✅ Datos cargados exitosamente desde la API.");

    } catch (error) {
        console.error("❌ Error al cargar datos iniciales desde la API:", error);
        // Si hay error de carga, forzamos un cierre de sesión
        // localStorage.clear();
        // window.location.href = 'index.html';
        mostrarAlerta("Error al cargar datos. Intenta recargar.", 'error');
    }
}

function cargarContenidoSeccion(seccionId) {
    if (!APP_STATE.datosCargados) return;

    switch(seccionId) {
        case 'dashboard-home':
            cargarHabitosHoy();
            break;
        case 'section-habits':
            cargarHabitosCompletos();
            break;
        case 'section-gym':
            cargarRutinas();
            break;
        case 'section-goals':
            cargarMetas();
            break;
        case 'section-books':
            cargarLibros();
            break;
        case 'section-alimentacion':
            cargarAlimentos();
            break;
        case 'section-settings':
            cargarPerfilSettings();
            break;
    }
}


// ========== LÓGICA DE HÁBITOS (CRUD CON API) ==========

function cargarHabitosCompletos() {
    const contenedor = document.getElementById('habitsContainer');
    if (!contenedor) return;
    contenedor.innerHTML = '';
    
    if (APP_STATE.DB.habitos.length === 0) {
        contenedor.innerHTML = '<tr><td colspan="5" class="placeholder-text">¡Hora de agregar tu primer hábito atómico!</td></tr>';
        return;
    }

    const today = getTodayDateString();

    APP_STATE.DB.habitos.forEach(habito => {
        // La tabla muestra el estado actual para HOY
        const isCompletedToday = habito.completado && habito.last_completed === today;
        const completadoClass = isCompletedToday ? 'checked' : '';
        
        const rachaText = habito.racha > 0 ? `<div class="habit-streak"><i class="fas fa-fire"></i> ${habito.racha} Días</div>` : '—';
        const diasDisplay = Array.isArray(habito.dias) ? habito.dias.join(', ') : (habito.dias || 'Todos'); 

        const rowHTML = `
            <tr data-id="${habito.id}">
                <td>
                    <div class="habito-checkbox ${completadoClass}" onclick="alternarHabito(${habito.id})" style="display: inline-flex; margin-right: 10px;">
                        <i class="fas fa-check"></i>
                    </div>
                    ${habito.nombre}
                    <span class="habito-categoria">${habito.categoria}</span>
                </td>
                <td>${habito.hora}</td>
                <td>${diasDisplay}</td>
                <td>${rachaText}</td>
                <td class="table-actions">
                    <button class="btn-icon" onclick="mostrarModal('habit', ${habito.id})"><i class="fas fa-edit"></i></button>
                    <button class="btn-icon" onclick="eliminarHabito(${habito.id})"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
        contenedor.innerHTML += rowHTML;
    });

    actualizarContadoresHabitos();
}

// FUNCIÓN CLAVE 4: Alternar estado/racha usando fetch() (PUT) a habitos.php
async function alternarHabito(habitoId) {
    const habito = APP_STATE.DB.habitos.find(h => h.id === habitoId);
    if (!habito) return;
    const token = localStorage.getItem('auth_token');
    
    const today = getTodayDateString();
    const isCompletedToday = habito.last_completed === today;
    const nuevoEstado = !isCompletedToday; 

    try {
        const respuesta = await fetch(CONFIG.API_URL + '/habitos.php', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                id: habitoId,
                action: 'toggle', // Indicamos al PHP la acción
                completed: nuevoEstado,
                today_date: today 
            }) 
        });

        if (!respuesta.ok) throw new Error('Fallo la actualización de estado en el servidor.');

        // Forzamos la recarga de todos los datos 
        await cargarDatosIniciales();
        
        const habitoFinal = APP_STATE.DB.habitos.find(h => h.id === habitoId);
        
        if (habitoFinal && habitoFinal.last_completed === today) {
            mostrarAlerta(`¡Racha de ${habitoFinal.racha} días en ${habitoFinal.nombre}!`, 'success');
        } else {
            mostrarAlerta(`Hábito desmarcado. Racha actual: ${habitoFinal.racha || 0}.`, 'info');
        }

        // Recargar vistas
        cargarHabitosHoy();
        if (APP_STATE.seccionActual === 'section-habits') cargarHabitosCompletos();
        actualizarContadoresHabitos();

    } catch (error) {
        console.error("Error al alternar el estado del hábito:", error);
        mostrarAlerta('Error de servidor al actualizar el estado.', 'error');
    }
}

// FUNCIÓN CLAVE 5: Guardar (POST) o Editar (PUT) Hábito usando fetch() a habitos.php
async function guardarHabito(id, form) {
    const token = localStorage.getItem('auth_token');
    if (!token) return mostrarAlerta('Debes iniciar sesión.', 'error');
    
    const nombre = form['habito-nombre'].value;
    const hora = form['habito-hora'].value;
    const categoria = form['habito-categoria'].value;
    const dias = Array.from(form.querySelectorAll('input[name="habito-dias"]:checked')).map(el => el.value);

    // 1. Preparamos los datos a enviar
    const payload = {
        id: id, 
        nombre,
        hora,
        categoria,
        dias,
        user_id: APP_STATE.usuario.id 
    };

    const method = id ? 'PUT' : 'POST'; 
    const message = id ? 'Hábito actualizado.' : 'Nuevo Hábito Atómico agregado.';

    try {
        const respuesta = await fetch(CONFIG.API_URL + '/habitos.php', {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}` 
            },
            body: JSON.stringify(payload)
        });

        if (!respuesta.ok) {
            throw new Error(`Error ${respuesta.status}. No se pudo ${id ? 'actualizar' : 'crear'} el hábito.`);
        }
        
        // 2. Recargamos datos para actualizar la UI con la nueva información de la BD
        await cargarDatosIniciales();
        
        mostrarAlerta(message, 'success');
        cargarHabitosCompletos();
        cargarHabitosHoy();
        cerrarModal();

    } catch (error) {
        console.error("❌ Error en la operación del hábito:", error);
        mostrarAlerta('Error de servidor al guardar el hábito.', 'error');
    }
}

// FUNCIÓN CLAVE 6: Eliminar Hábito usando fetch() (DELETE) a habitos.php
async function eliminarHabito(id) { 
    if (!confirm(`¿Estás seguro de eliminar este Hábito?`)) return;
    const token = localStorage.getItem('auth_token');
    
    try {
        const respuesta = await fetch(CONFIG.API_URL + '/habitos.php', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ id: id }) // Enviamos el ID a eliminar
        });
        
        if (!respuesta.ok) throw new Error('Fallo la eliminación en el servidor.');

        // Actualizamos la UI después de la eliminación
        await cargarDatosIniciales();
        mostrarAlerta(`Hábito eliminado.`, 'error');
        cargarHabitosCompletos();
        cargarHabitosHoy();

    } catch (error) {
        console.error("Error al eliminar el hábito:", error);
        mostrarAlerta('Error de servidor al eliminar el hábito.', 'error');
    }
}


// ========== FUNCIONES QUE AÚN NECESITAN CONVERSIÓN A API (A COMPLETAR) ==========
// ESTAS DEBEN SER CONVERTIDAS SIGUIENDO EL PATRÓN DE HÁBITOS.

function cargarRutinas() {
    const contenedor = document.getElementById('routinesContainer');
    if (!contenedor) return;
    // ... Lógica de cargar Rutinas desde APP_STATE.DB.rutinas
}
async function guardarRutina(id, form) {
    mostrarAlerta('Función guardarRutina no implementada con la API.', 'info');
    cerrarModal();
}
async function eliminarRutina(id) {
    mostrarAlerta('Función eliminarRutina no implementada con la API.', 'info');
}

function cargarMetas() {
    // ... Lógica para cargar metas (debe usar APP_STATE.DB.metas)
}
async function guardarMeta(id, form) {
    mostrarAlerta('Función guardarMeta no implementada con la API.', 'info');
    cerrarModal();
}
// ... otras funciones auxiliares de UI y formularios (omito por brevedad, están en el código anterior)
// ...