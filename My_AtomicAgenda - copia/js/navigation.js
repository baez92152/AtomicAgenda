// js/navigation.js - GESTIÓN DE LA SIDEBAR Y CAMBIO DE SECCIONES

const NavigationManager = {
    
    activeSectionId: 'dashboard-home', // ID de la sección por defecto

    init: function() {
        this.cacheElements();
        this.bindEvents();
        const initialSection = localStorage.getItem('activeSection') || this.activeSectionId;
        this.showSection(initialSection); 
    },

    cacheElements: function() {
        this.sidebar = document.getElementById('sidebar');
        this.navToggleBtn = document.getElementById('navToggleBtn'); 
        this.navItems = document.querySelectorAll('.sidebar-nav .nav-item');
        this.sections = document.querySelectorAll('.content-section');
        this.mainContent = document.getElementById('mainContent');
    },

    bindEvents: function() {
        // 1. Alternar la Sidebar
        if (this.navToggleBtn) {
            this.navToggleBtn.addEventListener('click', () => this.toggleSidebar());
        }

        // 2. Navegar entre secciones
        this.navItems.forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = item.getAttribute('data-target');
                if (targetId) {
                    this.showSection(targetId);
                    this.setActiveNavLink(item);
                    localStorage.setItem('activeSection', targetId); 
                    
                    // Ocultar sidebar en móvil después de la selección
                    if (this.sidebar?.classList.contains('active')) {
                         this.toggleSidebar();
                    }
                }
            });
        });
    },

    toggleSidebar: function() {
        if (this.sidebar) {
            this.sidebar.classList.toggle('active');
            // Opcional: para el CSS de main-content
            this.mainContent?.classList.toggle('sidebar-active'); 
        }
    },

    showSection: function(targetId) {
        this.sections.forEach(section => {
            section.style.display = 'none';
        });

        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            targetSection.style.display = 'block';
            this.activeSectionId = targetId;
        } else {
            console.error(`Sección con ID "${targetId}" no encontrada.`);
        }
        
        // Asegurar que el nav link correcto esté activo al cargar
        const activeLink = document.querySelector(`.sidebar-nav .nav-item[data-target="${targetId}"]`);
        this.setActiveNavLink(activeLink);
    },

    setActiveNavLink: function(activeElement) {
        this.navItems.forEach(item => {
            item.classList.remove('active');
        });

        if (activeElement) {
            activeElement.classList.add('active');
        }
    }
};

export default NavigationManager;