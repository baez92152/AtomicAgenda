// ========== MY ATOMIC AGENDA ITSX - SCRIPT PRINCIPAL (CORE) ==========
// Autor: [jorge enrique baez]
// Fecha: 2025
// Instituto Tecnológico Superior de Xalapa

// Importar la función principal de inicialización de eventos desde la carpeta js/
import { 
    inicializarEventos, 
} from './js/events.js'; 


// ========== CONFIGURACIÓN Y ESTADO ==========

const CONFIG = {
    // 💡 IMPORTANTE: Asegúrate que esta ruta es correcta (ej. el nombre de tu carpeta en htdocs)
    API_URL: 'http://localhost/my-atomic-agenda/php',
    APP_NAME: 'My Atomic Agenda ITSX',
    VERSION: '1.0.0',
    MODE: 'development'
};

const APP_STATE = {
    usuario: null,
    seccionActual: 'inicio',
    datosCargados: false,
    modoNocturno: false
};

// 💡 EXPORTAMOS DATA_STORE para que events.js y otras funciones lo puedan usar.
export const DATA_STORE = { 
    habitos: [],
    tareas: []
};


// ========== INICIALIZACIÓN ==========

document.addEventListener('DOMContentLoaded', function() {
    console.log(`${CONFIG.APP_NAME} v${CONFIG.VERSION} iniciando...`);
    
    if (document.getElementById('auth-view')) {
        // En index.html
        inicializarEventos(); 
        verificarSesion();
    } else if (document.getElementById('mainContent')) {
        // En dashboard.html
        // Simular carga de usuario para la demo
        APP_STATE.usuario = { 
            id: 1,
            nombre: 'Jorge Enrique Morales',
            matricula: '1912345678',
            carrera: 'Ingeniería en Sistemas Computacionales',
            email: 'jorge@itsx.edu.mx',
            avatar: 'images/default-avatar.jpg'
        };
        mostrarAplicacionPrincipal(); 
        inicializarEventos(); 
        inicializarComponentes();
        cargarDatosDemo();
        actualizarFecha();
    }
});

function inicializarComponentes() {
    // Toggle de la barra lateral
    const navToggleBtn = document.getElementById('navToggleBtn');
    const sidebar = document.getElementById('sidebar');
    if (navToggleBtn && sidebar) {
        navToggleBtn.addEventListener('click', () => {
            sidebar.classList.toggle('collapsed');
        });
    }
    
    // Cargar notas guardadas
    if (localStorage.getItem('notas_diarias')) {
        const notasDiarias = document.getElementById('notas-diarias');
        if (notasDiarias) notasDiarias.value = localStorage.getItem('notas_diarias');
    }
}

// ========== FUNCIONES DE AUTENTICACIÓN (EXPORTADAS) ==========

export function verificarSesion() {
    if (CONFIG.MODE === 'development' && window.location.pathname.includes('index.html')) {
        const token = localStorage.getItem('auth_token');
        if (token) {
             window.location.href = 'dashboard.html';
             return;
        }
    }
    const authView = document.getElementById('auth-view');
    if (authView) authView.style.display = 'flex';
}

export function realizarLogin() {
    const matriculaOcorreo = document.getElementById('login-user').value.trim();
    const contrasena = document.getElementById('loginPass') ? document.getElementById('loginPass').value : '';

    if (!matriculaOcorreo || !contrasena) {
        mostrarAlerta('Por favor, completa todos los campos', 'error', 'authMessageContainer');
        return;
    }
    
    mostrarCarga(true, 'Verificando credenciales...');
    
    setTimeout(() => {
        mostrarCarga(false);
        if (matriculaOcorreo === '1912345678' && contrasena === 'password') { 
            localStorage.setItem('auth_token', 'fake-itsx-token-12345');
            mostrarAlerta('¡Bienvenido! Redirigiendo...', 'success', 'authMessageContainer');
            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 800);
        } else {
            mostrarAlerta('Credenciales incorrectas (Demo: 1912345678 / password)', 'error', 'authMessageContainer');
        }
    }, 1500);
}

export function realizarRegistro() {
    const form = document.getElementById('registerForm');
    const nombre = form.querySelector('#registerName').value.trim();
    const matricula = form.querySelector('#registerMatricula').value.trim();
    const email = form.querySelector('#registerEmail').value.trim();
    const contrasena = form.querySelector('#registerPass').value;
    const confirmar = form.querySelector('#registerConfirmPass').value;
    
    if (!nombre || !matricula || !email || !contrasena || !confirmar) {
        mostrarAlerta('Por favor, completa todos los campos', 'error', 'authMessageContainer');
        return;
    }
    
    if (contrasena !== confirmar) {
        mostrarAlerta('Las contraseñas no coinciden', 'error', 'authMessageContainer');
        return;
    }
    
    mostrarCarga(true, 'Creando tu cuenta...');
    
    setTimeout(() => {
        mostrarCarga(false);
        mostrarAlerta('¡Cuenta creada exitosamente! Por favor, inicia sesión.', 'success', 'authMessageContainer');
        mostrarLogin(); 
        form.reset();
    }, 2000);
}

export function cerrarSesion() {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        APP_STATE.usuario = null;
        localStorage.removeItem('auth_token');
        window.location.href = 'index.html'; 
    }
}

// Lógica de UI de Auth
export function mostrarRegistro() {
    const loginContainer = document.getElementById('loginContainer');
    if (loginContainer) loginContainer.style.display = 'none';
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.style.display = 'block';
}

export function mostrarLogin() {
    const registerForm = document.getElementById('registerForm');
    if (registerForm) registerForm.style.display = 'none';
    
    const loginContainer = document.getElementById('loginContainer');
    if (loginContainer) loginContainer.style.display = 'block';
}


// ========== FUNCIONES DE DASHBOARD (EXPORTADAS) ==========

function mostrarAplicacionPrincipal() {
    if (APP_STATE.usuario) {
        document.getElementById('user-welcome-name').textContent = `¡Hola, ${APP_STATE.usuario.nombre.split(' ')[0]}!`;
        document.getElementById('userNameDisplay').textContent = APP_STATE.usuario.nombre;
        document.getElementById('userEmail').textContent = APP_STATE.usuario.email;
        document.getElementById('sidebarUserName').textContent = APP_STATE.usuario.nombre;
        document.getElementById('sidebarUserCareer').textContent = APP_STATE.usuario.carrera;
    }
    cambiarSeccion('dashboard-home');
    
    // El "enlace de renderización" del calendario
    const hoy = new Date();
    renderizarCalendario(hoy.getFullYear(), hoy.getMonth()); 
}

export function cambiarSeccion(seccionId) {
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
        
        const titleText = navItem.querySelector('span').textContent;
        document.querySelector('.header-center h1').textContent = titleText;
    } else if (seccionId === 'dashboard-home') {
        document.querySelector('.header-center h1').textContent = '¡Buen día!';
        document.querySelector(`.sidebar-nav .nav-item[data-target="dashboard-home"]`).classList.add('active');
    }
}


// ========== CARGA DE DATOS DEMO Y UTILIDADES DE RENDERIZADO ==========

function cargarDatosDemo() {
    DATA_STORE.habitos = [
        { id: 1, nombre: 'Beber 2L de agua', hora: '08:00', categoria: 'Salud', completado: true },
        { id: 2, nombre: 'Ejercicio matutino', hora: '07:00', categoria: 'Fitness', completado: true },
        { id: 3, nombre: 'Leer 30 minutos', hora: '21:00', categoria: 'Aprendizaje', completado: false },
        { id: 4, nombre: 'Meditar 10 min', hora: '08:30', categoria: 'Bienestar', completado: true },
        { id: 5, nombre: 'Estudiar inglés', hora: '19:00', categoria: 'Educación', completado: false },
    ];
    DATA_STORE.tareas = [
        { id: 101, nombre: 'Entregar Tarea de Patrones', fecha: '2025-12-10', hora: '17:00', prioridad: 'Alta' },
        { id: 102, nombre: 'Reunión equipo Liderazgo', fecha: '2025-12-11', hora: '10:00', prioridad: 'Media' },
        { id: 103, nombre: 'Clase de Programación Web', fecha: '2025-12-11', hora: '14:00', prioridad: 'Baja' }
    ];

    renderizarHabitos(DATA_STORE.habitos, 'habitsPreview');
    actualizarContadoresHabitoshoy();
    renderizarTareas(DATA_STORE.tareas, 'tasksPreview');

    document.getElementById('stats-gym-count').textContent = '2'; 
    document.getElementById('stats-books-count').textContent = '1';
    document.getElementById('stats-goals-count').textContent = '3';
    document.getElementById('stats-days-streak').textContent = '12';
    document.getElementById('stats-tasks-completed').textContent = '45';
    
    APP_STATE.datosCargados = true;
}

function renderizarHabitos(habitos, containerId) {
    const contenedor = document.getElementById(containerId);
    if (!contenedor) return;

    if (habitos.length === 0) {
        contenedor.innerHTML = `<div class="placeholder-content">
            <i class="fas fa-check-circle fa-2x"></i>
            <p>¡Todo completado por hoy!</p>
        </div>`;
        return;
    }

    contenedor.innerHTML = habitos.map(habito => `
        <div class="habito-item" data-id="${habito.id}">
            <div class="habito-checkbox ${habito.completado ? 'checked' : ''}" 
                onclick="alternarHabito(${habito.id}, this)">
                <i class="fas fa-check"></i>
            </div>
            <div class="habito-info">
                <div class="habito-nombre">${habito.nombre}</div>
                <div class="habito-hora">${habito.hora}</div>
            </div>
            <span class="habito-categoria tag">${habito.categoria}</span>
        </div>
    `).join('');
}

function renderizarTareas(tareas, containerId) {
    const contenedor = document.getElementById(containerId);
    if (!contenedor) return;

    if (tareas.length === 0) {
        contenedor.innerHTML = `<div class="placeholder-content">
            <i class="fas fa-tasks fa-2x"></i>
            <p>No tienes tareas próximas.</p>
        </div>`;
        return;
    }

    contenedor.innerHTML = tareas.map(tarea => {
        const fechaObj = new Date(tarea.fecha + 'T' + tarea.hora);
        const fechaDisplay = fechaObj.toLocaleDateString('es-MX', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
        });

        return `
            <div class="task-item" data-id="${tarea.id}" data-prioridad="${tarea.prioridad.toLowerCase()}">
                <div class="task-icon">
                    <i class="fas fa-clipboard-list"></i>
                </div>
                <div class="task-info">
                    <div class="task-nombre">${tarea.nombre}</div>
                    <div class="task-fecha">${fechaDisplay} a las ${tarea.hora}</div>
                </div>
                <span class="task-priority-tag tag tag-${tarea.prioridad.toLowerCase()}">${tarea.prioridad}</span>
            </div>
        `;
    }).join('');
}


// ========== LÓGICA DE DATOS (EXPORTADAS) ==========

export function alternarHabito(habitoId, checkboxElement) {
    const estaCompletado = checkboxElement.classList.contains('checked');
    const habitoElement = checkboxElement.closest('.habito-item');
    
    if (estaCompletado) {
        checkboxElement.classList.remove('checked');
        mostrarAlerta(`Hábito cancelado.`, 'info');
    } else {
        checkboxElement.classList.add('checked');
        mostrarAlerta(`¡Hábito "${habitoElement.querySelector('.habito-nombre').textContent}" completado!`, 'success');
        mostrarConfeti(habitoElement);
    }
    
    const habitoIndex = DATA_STORE.habitos.findIndex(h => h.id == habitoId);
    if (habitoIndex !== -1) {
        DATA_STORE.habitos[habitoIndex].completado = !estaCompletado;
    }
    
    actualizarContadoresHabitoshoy(); 
}

export function guardarNuevoHabito(nombre, categoria, hora) {
    const nuevoId = Date.now(); 
    const nuevoHabito = { id: nuevoId, nombre, categoria, hora, completado: false };
    
    DATA_STORE.habitos.push(nuevoHabito);

    renderizarHabitos(DATA_STORE.habitos, 'habitsPreview');
    actualizarContadoresHabitoshoy();
}

export function guardarNuevaTarea(nombre, fecha, hora, prioridad, descripcion) {
    const nuevoId = Date.now(); 
    const nuevaTarea = { id: nuevoId, nombre, fecha, hora, prioridad, descripcion };

    DATA_STORE.tareas.push(nuevaTarea);

    renderizarTareas(DATA_STORE.tareas, 'tasksPreview');
    // Actualizar el calendario después de agregar una tarea
    const hoy = new Date();
    renderizarCalendario(hoy.getFullYear(), hoy.getMonth()); 
}

export function actualizarContadoresHabitoshoy() {
    const total = DATA_STORE.habitos.length;
    const completadosDOM = document.querySelectorAll('#habitsPreview .habito-checkbox.checked').length;

    const statsHabitsCount = document.getElementById('stats-habits-count');
    if (statsHabitsCount) statsHabitsCount.textContent = `${completadosDOM}/${total}`;
}

export function toggleModoNocturno() {
    APP_STATE.modoNocturno = !APP_STATE.modoNocturno;
    document.body.classList.toggle('dark-mode', APP_STATE.modoNocturno);
    
    const icon = document.getElementById('themeToggle').querySelector('i');
    if (APP_STATE.modoNocturno) {
        icon.classList.replace('fa-moon', 'fa-sun');
        mostrarAlerta('Modo Oscuro activado.', 'info');
    } else {
        icon.classList.replace('fa-sun', 'fa-moon');
        mostrarAlerta('Modo Claro activado.', 'info');
    }
}

export function guardarNotas(notas) {
    localStorage.setItem('notas_diarias', notas);
}

// ========== LÓGICA DEL CALENDARIO (EXPORTADAS) ==========

export function renderizarCalendario(year, monthIndex) {
    const calendarContainer = document.getElementById('calendarContainer');
    if (!calendarContainer) return;

    const date = new Date(year, monthIndex, 1);
    const yearActual = date.getFullYear();
    const month = date.getMonth();
    const monthName = date.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' });

    let startDay = date.getDay(); 
    if (startDay === 0) startDay = 7; 
    startDay -= 1; 

    const daysInMonth = new Date(yearActual, month + 1, 0).getDate();
    
    const tareasDelMes = DATA_STORE.tareas.filter(t => new Date(t.fecha).getMonth() === month);

    const headerHTML = `
        <div class="calendar-header">
            <button class="icon-btn" onclick="cambiarMes(${yearActual}, ${month - 1})"><i class="fas fa-chevron-left"></i></button>
            <h3>${monthName.charAt(0).toUpperCase() + monthName.slice(1)}</h3>
            <button class="icon-btn" onclick="cambiarMes(${yearActual}, ${month + 1})"><i class="fas fa-chevron-right"></i></button>
        </div>
    `;

    let gridHTML = `
        <table class="calendar-grid">
            <thead>
                <tr>
                    <th>Lun</th><th>Mar</th><th>Mié</th><th>Jue</th><th>Vie</th><th>Sáb</th><th>Dom</th>
                </tr>
            </thead>
            <tbody>
                <tr>
    `;

    for (let i = 0; i < startDay; i++) {
        gridHTML += `<td class="day-empty"></td>`;
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const currentDate = new Date();
        const isCurrentDay = day === currentDate.getDate() && month === currentDate.getMonth() && yearActual === currentDate.getFullYear();
        
        const hasTasks = tareasDelMes.some(t => new Date(t.fecha).getDate() === day);

        const dayClass = isCurrentDay ? 'day-current' : '';
        const taskIndicator = hasTasks ? `<span class="day-task-indicator"></span>` : '';

        const cellIndex = startDay + day - 1;

        if (cellIndex % 7 === 0 && day !== 1) { 
            gridHTML += `</tr><tr>`;
        }

        gridHTML += `
            <td class="${dayClass}" onclick="mostrarDetalleDia(${yearActual}, ${month}, ${day})">
                <span class="day-number">${day}</span>
                ${taskIndicator}
            </td>
        `;
    }

    const totalCells = startDay + daysInMonth;
    const remainingCells = 7 - (totalCells % 7);
    if (remainingCells < 7) {
        for (let i = 0; i < remainingCells; i++) {
            gridHTML += `<td class="day-empty"></td>`;
        }
    }
    
    gridHTML += `
                </tr>
            </tbody>
        </table>
    `;

    calendarContainer.innerHTML = headerHTML + gridHTML;
}

// ⚠️ Estas funciones se declaran en la ventana global para ser llamadas desde el HTML generado (onclick)
window.cambiarMes = function(year, newMonthIndex) {
    if (newMonthIndex < 0) {
        newMonthIndex = 11;
        year -= 1;
    } else if (newMonthIndex > 11) {
        newMonthIndex = 0;
        year += 1;
    }
    renderizarCalendario(year, newMonthIndex);
}

window.mostrarDetalleDia = function(year, month, day) {
    const fechaSeleccionada = new Date(year, month, day);
    const tareasDelDia = DATA_STORE.tareas.filter(t => {
        const tareaFecha = new Date(t.fecha);
        return tareaFecha.getFullYear() === year && tareaFecha.getMonth() === month && tareaFecha.getDate() === day;
    });

    let detalleHTML = `<div class="p-lg"><h3>Tareas para el ${fechaSeleccionada.toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</h3>`;
    
    if (tareasDelDia.length > 0) {
        detalleHTML += '<ul>';
        tareasDelDia.forEach(t => {
            detalleHTML += `<li>${t.hora} - ${t.nombre} (${t.prioridad})</li>`;
        });
        detalleHTML += '</ul>';
    } else {
        detalleHTML += '<p>¡No hay tareas programadas para este día!</p>';
    }
    detalleHTML += '</div>';

    mostrarAlerta(detalleHTML, 'info'); 
}


// ========== UTILIDADES GENERALES (EXPORTADAS) ==========

export function actualizarFecha() {
    const ahora = new Date();
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const fechaFormateada = ahora.toLocaleDateString('es-MX', opciones);
    
    const fechaElement = document.getElementById('current-date');
    if (fechaElement) fechaElement.textContent = fechaFormateada.charAt(0).toUpperCase() + fechaFormateada.slice(1);
}

export function mostrarCarga(mostrar, mensaje = 'Cargando...') {
    let loader = document.getElementById('globalLoader');
    if (!loader) {
        loader = document.createElement('div');
        loader.id = 'globalLoader';
        loader.className = 'carga-overlay';
        loader.innerHTML = `
            <div class="carga-contenido">
                <div class="carga-spinner"></div>
                <p class="carga-mensaje">${mensaje}</p>
            </div>
        `;
        document.body.appendChild(loader);
    }
    
    loader.querySelector('.carga-mensaje').textContent = mensaje;
    loader.style.display = mostrar ? 'flex' : 'none';
}

export function mostrarAlerta(mensaje, tipo, containerId = null) {
    const iconMap = {
        'success': 'fas fa-check-circle',
        'error': 'fas fa-times-circle',
        'info': 'fas fa-info-circle'
    };
    
    if (containerId) {
        const container = document.getElementById(containerId);
        if (container) container.innerHTML = '';
    }

    const alertaHTML = `
        <div class="alerta alerta-${tipo}" role="alert">
            <span class="alerta-icono"><i class="${iconMap[tipo]}"></i></span>
            <span class="alerta-mensaje">${mensaje}</span>
            <button type="button" class="alerta-cerrar" onclick="this.closest('.alerta').remove()">&times;</button>
        </div>
    `;

    if (containerId) {
        document.getElementById(containerId).innerHTML = alertaHTML;
        setTimeout(() => {
            const alerta = document.querySelector(`#${containerId} .alerta`);
            if (alerta) alerta.remove();
        }, 5000); 
    } else {
        document.querySelectorAll('#alerta-temporal').forEach(el => el.remove()); 

        const tempContainer = document.createElement('div');
        tempContainer.innerHTML = alertaHTML;
        tempContainer.firstElementChild.id = 'alerta-temporal';
        document.body.insertAdjacentElement('afterbegin', tempContainer.firstElementChild);

        setTimeout(() => {
            const alerta = document.getElementById('alerta-temporal');
            if (alerta) alerta.remove();
        }, 5000);
    }
}

export function mostrarConfeti(elemento) {
    const colors = ['#FFD700', '#0056A4', '#4CAF50', '#E63946', '#FF9800'];
    
    for (let i = 0; i < 15; i++) {
        const confeti = document.createElement('div');
        confeti.className = 'confeti';
        confeti.style.left = `${Math.random() * 100}%`;
        confeti.style.animationDelay = `${Math.random() * 0.4}s`;
        confeti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        
        elemento.appendChild(confeti);
        
        setTimeout(() => confeti.remove(), 1000);
    }
}