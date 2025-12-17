// js/events.js

// 💡 IMPORTACIONES: Aquí importamos todas las funciones (las que tienen 'export')
// desde el archivo principal (script.js)
import { 
    mostrarLogin, 
    mostrarRegistro, 
    cerrarSesion, 
    cambiarSeccion, 
    guardarNuevaTarea, 
    guardarNuevoHabito,
    alternarHabito,
    toggleModoNocturno,
    guardarNotas,
    mostrarAlerta,
    realizarLogin, 
    realizarRegistro 
} from '../script.js'; 


// ========== FUNCIONES DE MODAL Y UTILIDADES UI ==========

export function mostrarModalHabito() {
    if (document.getElementById('modal-habito')) return;

    const modalHTML = `
        <div class="modal-overlay" id="modal-habito">
            <div class="modal-contenido">
                <div class="modal-header">
                    <h3><i class="fas fa-plus-circle"></i> Agregar Nuevo Hábito</h3>
                    <button class="modal-cerrar" onclick="cerrarModal()">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="form-nuevo-habito">
                        <div class="form-group">
                            <label for="habito-nombre">Nombre del Hábito</label>
                            <input type="text" id="habito-nombre" placeholder="Ej: Beber 2L de agua" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="habito-categoria">Categoría</label>
                            <select id="habito-categoria" required>
                                <option value="">Seleccionar categoría</option>
                                <option value="Salud">Salud</option>
                                <option value="Fitness">Fitness</option>
                                <option value="Educación">Educación</option>
                                <option value="Productividad">Productividad</option>
                                <option value="Bienestar">Bienestar</option>
                            </select>
                        </div>
                        
                        <div class="form-group">
                            <label for="habito-hora">Hora preferida</label>
                            <input type="time" id="habito-hora" required>
                        </div>
                        
                        <div class="form-group">
                            <label>Días de la semana</label>
                            <div class="dias-checkbox">
                                <label><input type="checkbox" name="dias" value="L" checked> L</label>
                                <label><input type="checkbox" name="dias" value="M" checked> M</label>
                                <label><input type="checkbox" name="dias" value="X" checked> X</label>
                                <label><input type="checkbox" name="dias" value="J" checked> J</label>
                                <label><input type="checkbox" name="dias" value="V" checked> V</label>
                                <label><input type="checkbox" name="dias" value="S"> S</label>
                                <label><input type="checkbox" name="dias" value="D"> D</label>
                            </div>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="cerrarModal()">Cancelar</button>
                    <button class="btn btn-primary" onclick="guardarNuevoHabitoHandler()">Guardar Hábito</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const modal = document.getElementById('modal-habito');
    if (modal) {
        setTimeout(() => modal.style.opacity = '1', 10);
    }
}

export function mostrarModalTarea() {
    if (document.getElementById('modal-tarea')) return; 

    const modalHTML = `
        <div class="modal-overlay" id="modal-tarea">
            <div class="modal-contenido">
                <div class="modal-header">
                    <h3><i class="fas fa-clipboard-list"></i> Agregar Nueva Tarea</h3>
                    <button class="modal-cerrar" onclick="cerrarModal('modal-tarea')">&times;</button>
                </div>
                <div class="modal-body">
                    <form id="form-nueva-tarea">
                        <div class="form-group">
                            <label for="tarea-nombre">Nombre de la Tarea/Asignación</label>
                            <input type="text" id="tarea-nombre" placeholder="Ej: Reporte final de Programación Web" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="tarea-fecha">Fecha de Entrega</label>
                            <input type="date" id="tarea-fecha" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="tarea-hora">Hora Límite</label>
                            <input type="time" id="tarea-hora" required>
                        </div>
                        
                        <div class="form-group">
                            <label for="tarea-descripcion">Descripción/Notas</label>
                            <textarea id="tarea-descripcion" rows="3" placeholder="Detalles o requisitos clave..."></textarea>
                        </div>
                        
                        <div class="form-group">
                            <label for="tarea-prioridad">Prioridad</label>
                            <select id="tarea-prioridad" required>
                                <option value="Media">Media</option>
                                <option value="Alta">Alta</option>
                                <option value="Baja">Baja</option>
                            </select>
                        </div>
                    </form>
                </div>
                <div class="modal-footer">
                    <button class="btn btn-outline" onclick="cerrarModal('modal-tarea')">Cancelar</button>
                    <button class="btn btn-primary" onclick="guardarNuevaTareaHandler()">Guardar Tarea</button>
                </div>
            </div>
        </div>
    `;
    
    document.body.insertAdjacentHTML('beforeend', modalHTML);
    
    const modal = document.getElementById('modal-tarea');
    if (modal) {
        setTimeout(() => modal.style.opacity = '1', 10);
    }
}

export function cerrarModal(modalId = 'modal-habito') {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.opacity = '0';
        setTimeout(() => modal.remove(), 300);
    }
}

// === HANDLERS QUE LLAMAN A LA LÓGICA CORE ===

// Handler para alternar hábito (se hace window. para que esté disponible globalmente en el DOM)
window.alternarHabito = alternarHabito; 

// Handler para guardar hábito (se hace window. para que esté disponible globalmente en el DOM)
window.guardarNuevoHabitoHandler = function() {
    const nombre = document.getElementById('habito-nombre').value;
    const categoria = document.getElementById('habito-categoria').value;
    const hora = document.getElementById('habito-hora').value;

    if (!nombre || !categoria || !hora) {
        mostrarAlerta('Por favor, completa todos los campos', 'error');
        return;
    }
    
    guardarNuevoHabito(nombre, categoria, hora); // Llamada a la lógica CORE
    cerrarModal('modal-habito');
    mostrarAlerta('¡Hábito agregado exitosamente!', 'success');
}

// Handler para guardar tarea (se hace window. para que esté disponible globalmente en el DOM)
window.guardarNuevaTareaHandler = function() {
    const nombre = document.getElementById('tarea-nombre').value;
    const fecha = document.getElementById('tarea-fecha').value;
    const hora = document.getElementById('tarea-hora').value;
    const prioridad = document.getElementById('tarea-prioridad').value;
    const descripcion = document.getElementById('tarea-descripcion').value;
    
    if (!nombre || !fecha || !hora) {
        mostrarAlerta('Por favor, completa el nombre, fecha y hora de la tarea', 'error');
        return;
    }
    
    guardarNuevaTarea(nombre, fecha, hora, prioridad, descripcion); // Llamada a la lógica CORE
    cerrarModal('modal-tarea');
    mostrarAlerta('¡Tarea agregada exitosamente!', 'success');
}

// ⚠️ Se hace window.cerrarModal para que esté disponible en el onclick del HTML del modal.
window.cerrarModal = cerrarModal;

// ========== INICIALIZACIÓN DE EVENTOS PRINCIPALES ==========

export function inicializarEventos() {
    // ----------------------------------------------------
    // Eventos de Autenticación (si estamos en index.html)
    // ----------------------------------------------------
    const btnIrRegistro = document.getElementById('btn-ir-registro') || document.getElementById('toggleToRegister'); 
    if (btnIrRegistro) {
        btnIrRegistro.addEventListener('click', mostrarRegistro);
    }
    
    const btnIrLogin = document.getElementById('toggleToLogin');
    if (btnIrLogin) {
        btnIrLogin.addEventListener('click', mostrarLogin);
    }
    
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            realizarLogin(); // Llama a la función del CORE
        });
    }
    
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            realizarRegistro(); // Llama a la función del CORE
        });
    }
    
    // ----------------------------------------------------
    // Eventos del Dashboard
    // ----------------------------------------------------
    
    // Logout
    const btnLogout = document.getElementById('logoutBtn');
    if (btnLogout) {
        btnLogout.addEventListener('click', cerrarSesion);
    }
    
    // Navegación entre secciones
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const seccionId = this.getAttribute('data-target');
            cambiarSeccion(seccionId); // Llama a la función del CORE

            // Cerrar sidebar en móvil
            const sidebar = document.getElementById('sidebar');
            if (sidebar && window.innerWidth < 768) {
                sidebar.classList.add('collapsed'); 
            }
        });
    });

    // Toggle de tema
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleModoNocturno);
    }
    
    // Conexión del botón principal de Agregar Hábito
    const btnAddHabit = document.getElementById('addHabitBtn');
    if (btnAddHabit) {
        btnAddHabit.addEventListener('click', mostrarModalHabito);
    }

    // Conexión del botón principal de Agregar Tarea
    const btnAddTask = document.getElementById('addTaskBtn');
    if (btnAddTask) {
        btnAddTask.addEventListener('click', mostrarModalTarea); 
    }
    
    // Conexión del Botón de Acción Flotante (FAB)
    const btnQuickAdd = document.getElementById('quickAddBtn');
    if (btnQuickAdd) {
        btnQuickAdd.addEventListener('click', mostrarModalHabito); 
    }
    
    // Guardar notas automáticamente
    const notasDiarias = document.getElementById('notas-diarias');
    if (notasDiarias) {
        notasDiarias.addEventListener('input', function() {
            guardarNotas(this.value);
        });
    }
}