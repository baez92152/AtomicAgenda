// js/auth.js - Manejo centralizado de autenticación (Login, Registro, Logout)

// 1. IMPORTACIÓN: Es crucial importar el ApiService para comunicarte con PHP
import ApiService from './api.js';

const AuthManager = {
    // 2. ELEMENTOS: Mapeo de IDs del DOM
    elements: {
        loginForm: document.getElementById('loginForm'),
        registerForm: document.getElementById('registerForm'),
        loginContainer: document.getElementById('loginContainer'),
        registerContainer: document.getElementById('registerContainer'),
        toggleToRegister: document.getElementById('toggleToRegister'),
        toggleToLogin: document.getElementById('toggleToLogin'),
        logoutBtn: document.getElementById('btn-logout') // Botón de Logout en el Dashboard
    },

    // 3. INICIALIZACIÓN
    init: function() {
        this.bindEvents();
        // Nota: La redirección inicial (Auth vs Dashboard) se maneja en script.js
    },

    // 4. VINCULACIÓN DE EVENTOS
    bindEvents: function() {
        // Toggle entre Login y Registro
        if (this.elements.toggleToRegister) {
            this.elements.toggleToRegister.addEventListener('click', (e) => {
                e.preventDefault();
                this.showRegister();
            });
        }
        if (this.elements.toggleToLogin) {
            this.elements.toggleToLogin.addEventListener('click', (e) => {
                e.preventDefault();
                this.showLogin();
            });
        }

        // Manejar envío de formularios
        if (this.elements.loginForm) {
            this.elements.loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        if (this.elements.registerForm) {
            this.elements.registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
        
        // Manejar cierre de sesión
        if (this.elements.logoutBtn) {
            this.elements.logoutBtn.addEventListener('click', () => this.handleLogout());
        }
    },

    // 5. VISTAS
    showRegister: function() {
        this.elements.loginContainer.classList.add('hidden');
        this.elements.registerContainer.classList.remove('hidden');
        this.elements.registerForm.reset();
    },

    showLogin: function() {
        this.elements.registerContainer.classList.add('hidden');
        this.elements.loginContainer.classList.remove('hidden');
        this.elements.loginForm.reset();
    },

    // 6. MANEJO DE LOGIN (CON API REAL)
    handleLogin: async function(e) {
        e.preventDefault();
        
        // Usamos 'user' para matrícula o correo, según tu backend
        const user = document.getElementById('login-user').value.trim(); 
        const pass = document.getElementById('login-pass').value.trim();
        
        if (!user || !pass) {
            this.showMessage('Por favor, ingresa tu usuario y contraseña.', 'error');
            return;
        }

        const loginBtn = e.target.querySelector('button[type="submit"]');
        this.toggleButtonState(loginBtn, true, 'Accediendo...');
        
        try {
            const resultado = await ApiService.login({ user: user, pass: pass });
            
            if (resultado.success) {
                // Guardar datos de sesión en el cliente (NO la contraseña)
                localStorage.setItem('userLoggedIn', 'true');
                localStorage.setItem('userName', resultado.user.name);
                localStorage.setItem('userCareer', resultado.user.carrera);
                
                this.showMessage(`Bienvenido, ${resultado.user.name}.`, 'success');
                // Redirigir al dashboard (o simplemente recargar el script.js para que maneje la vista)
                window.location.reload(); 
            } else {
                this.showMessage('❌ Error de acceso: ' + resultado.message, 'error');
            }

        } catch (error) {
            this.showMessage('❌ Error de conexión con el servidor. Intenta de nuevo.', 'error');
            console.error("Error de login:", error);
        } finally {
            this.toggleButtonState(loginBtn, false, 'Acceder a Mi Agenda');
        }
    },

    // 7. MANEJO DE REGISTRO (CON API REAL)
    handleRegister: async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('registerName').value.trim();
        const matricula = document.getElementById('registerMatricula').value.trim();
        const correo = document.getElementById('registerCorreo').value.trim();
        const pass = document.getElementById('registerPass').value.trim();
        const confirmPass = document.getElementById('registerConfirmPass').value.trim();
        
        // Validaciones Frontend
        if (pass !== confirmPass) {
            this.showMessage('Las contraseñas no coinciden.', 'error');
            return;
        }
        if (pass.length < 6) {
            this.showMessage('La contraseña debe tener al menos 6 caracteres.', 'error');
            return;
        }

        const registerBtn = e.target.querySelector('button[type="submit"]');
        this.toggleButtonState(registerBtn, true, 'Registrando...');

        try {
            const userData = { matricula, correo, nombre: name, pass };
            const resultado = await ApiService.register(userData);
            
            if (resultado.success) {
                this.showMessage('¡Registro exitoso! Ya puedes iniciar sesión.', 'success');
                this.showLogin(); 
            } else {
                this.showMessage('❌ Error de registro: ' + resultado.message, 'error');
            }

        } catch (error) {
            this.showMessage('❌ Error de conexión al registrar. Intenta nuevamente.', 'error');
            console.error("Error de registro:", error);
        } finally {
            this.toggleButtonState(registerBtn, false, 'Registrarme');
        }
    },
    
    // 8. MANEJO DE LOGOUT (CON API REAL)
    handleLogout: async function() {
        if (!confirm('¿Estás seguro de que quieres cerrar tu sesión?')) {
            return;
        }

        try {
            // Llamada a la API de Logout (destruye la sesión del servidor)
            await ApiService.request('auth/logout.php', { method: 'POST' }); 

            // Limpiar datos del lado del cliente
            localStorage.removeItem('userLoggedIn');
            localStorage.removeItem('userName');
            localStorage.removeItem('userCareer');
            
            this.showMessage('Sesión cerrada correctamente.', 'success');
            // Redirigir al archivo index.html para mostrar el login
            window.location.href = 'index.html'; 
            
        } catch (error) {
            // Si el servidor falla, forzamos el cierre local de todas formas
            this.showMessage('Hubo un error al cerrar la sesión en el servidor. Forzando cierre local.', 'error');
            localStorage.removeItem('userLoggedIn');
            window.location.href = 'index.html';
        }
    },

    // 9. FUNCIONES AUXILIARES

    // Cambia el estado del botón (cargando/normal)
    toggleButtonState: function(btn, isLoading, defaultText) {
        if (!btn) return;
        if (isLoading) {
            btn.disabled = true;
            btn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> ${defaultText}`;
        } else {
            btn.disabled = false;
            btn.innerHTML = defaultText.includes('Accediendo') ? 
                '<i class="fas fa-rocket"></i> Acceder a Mi Agenda' : defaultText;
        }
    },
    
    // Muestra mensajes flotantes (de tu código original, solo limpiado)
    showMessage: function(message, type) {
        // ... (El código de showMessage de tu estructura original va aquí)
        // Se recomienda mover el estilo CSS a components.css en lugar de inline
    },
    
    // Verificación de sesión al cargar (mantener la versión simple)
    checkAuthStatus: function() {
        // Esta función es redundante si script.js maneja la navegación,
        // pero se mantiene para la seguridad en la carga de dashboard.html
        if (window.location.pathname.includes('dashboard.html')) {
            const isLoggedIn = localStorage.getItem('userLoggedIn');
            if (!isLoggedIn) {
                window.location.href = 'index.html';
            }
        }
    }
    
    // ... (El resto de tus funciones auxiliares como validateEmail, showLoader, etc., van aquí)
};

// Exportar el módulo para que script.js pueda importarlo
export default AuthManager;