// js/dashboard.js - COORDINADOR PRINCIPAL DE LA INTERFAZ Y MÓDULOS FUNCIONALES

// Importa todos los módulos funcionales
import HabitsManager from './habits.js'; 
import GoalsManager from './goals.js';
import GymManager from './gym.js';
import BooksManager from './books.js';
import CalendarManager from './calendar.js';

// Importa módulos de utilidad (Asegúrate de que 'navigation.js', 'theme.js' y 'auth.js' existan)
import NavigationManager from './navigation.js'; 
import ThemeManager from './theme.js'; 
import AuthManager from './auth.js'; 

const DashboardManager = {

    init: function() {
        console.log("Dashboard Manager: Inicializando todos los módulos funcionales.");

        this.updateGreeting();
        this.setupEventListeners();
        
        // 1. Inicializar Módulos de Utilidad
        // Esto inicializa el tema y la gestión de pestañas/secciones
        if (ThemeManager) ThemeManager.init(); 
        if (NavigationManager) NavigationManager.init(); 

        // 2. Inicializar Módulos Funcionales
        // Cada init() de estos Managers llama a la API (ApiService) y renderiza sus respectivas secciones.
        HabitsManager.init(); 
        GoalsManager.init(); 
        GymManager.init(); 
        BooksManager.init(); 
        CalendarManager.init(); 
        
        // 3. Renderizar Placeholder para Alimentación
        // Esta sección no tiene un Manager y usa datos estáticos para llenar el espacio.
        this.renderPlaceholderAlimentacion(); 
    },
    
    // --- Lógica de Utilidad del Dashboard ---

    renderPlaceholderAlimentacion: function() {
        // Mantiene la sección de Alimentación si existe en el HTML
        const container = document.getElementById('alimentacionContent');
        if (!container) return;

        container.innerHTML = `
            <h3>Plan de Alimentación 🍎</h3>
            <p>Sección no implementada (Datos de ejemplo):</p>
            <div class="meal-card">
                <div class="meal-time">8:00 AM</div>
                <div class="meal-info">
                    <h4>Desayuno</h4>
                    <p>Avena con frutas</p>
                </div>
            </div>
            <button class="add-btn" onclick="alert('Se necesita el módulo Alimentación para esta función.')">
                + Agregar nueva comida
            </button>
        `;
    },

    setupEventListeners: function() {
        // Se mantiene el listener de Logout, llamando al AuthManager
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                if (confirm('¿Estás seguro de cerrar sesión?')) {
                    AuthManager.logout(); 
                }
            });
        }
    },

    updateGreeting: function() {
        // Usamos 'user-welcome-name' del HTML en lugar de 'greeting' para mejor integración con el header.
        const greetingElement = document.getElementById('user-welcome-name'); 
        if (!greetingElement) return;
        
        const userName = localStorage.getItem('userName') || 'Usuario';
        const hour = new Date().getHours();
        let greeting = '';

        if (hour < 12) greeting = '¡Buenos días! ☀️';
        else if (hour < 19) greeting = '¡Buenas tardes! 🌤️';
        else greeting = '¡Buenas noches! 🌙';

        greetingElement.textContent = `${greeting} ${userName}`;
    },
    
    showNotification: function(message) {
        console.log('Notificación Dashboard:', message);
    }
    
    // NOTA: Las funciones 'toggleTask', 'addNewItem', 'updateGoal', 'renderXyzSection' 
    // han sido eliminadas porque ahora son manejadas por los respectivos Managers (habits.js, goals.js, etc.).
};

export default DashboardManager;