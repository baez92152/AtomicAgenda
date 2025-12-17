// js/theme.js - GESTIÓN DE TEMA CLARO/OSCURO

const ThemeManager = {
    
    storageKey: 'atomicAgendaTheme', 

    init: function() {
        this.cacheElements();
        this.applySavedTheme();
        this.bindEvents();
    },

    cacheElements: function() {
        this.themeToggle = document.getElementById('themeToggle');
        this.body = document.body;
    },

    bindEvents: function() {
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => this.toggleTheme());
        }
    },

    applySavedTheme: function() {
        const savedTheme = localStorage.getItem(this.storageKey);
        
        if (savedTheme === 'dark') {
            this.body.classList.add('dark-mode');
        } else if (savedTheme === 'light') {
            this.body.classList.remove('dark-mode');
        } else {
            // Aplicar preferencia del sistema por defecto
            if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
                 this.body.classList.add('dark-mode');
            }
        }
    },

    toggleTheme: function() {
        const isDarkMode = this.body.classList.toggle('dark-mode');
        
        // Guardar la preferencia
        const newTheme = isDarkMode ? 'dark' : 'light';
        localStorage.setItem(this.storageKey, newTheme);

        // Actualizar el ícono (asumiendo que usa Font Awesome)
        if (this.themeToggle) {
            this.themeToggle.innerHTML = isDarkMode 
                ? '<i class="fas fa-sun"></i>' 
                : '<i class="fas fa-moon"></i>'; 
        }
    }
};

export default ThemeManager;