// js/api.js - Clase centralizada para manejar peticiones HTTP al backend PHP

class ApiService {
    constructor() {
        // Asegúrate de que esta URL base apunte a tu carpeta /php/
        this.baseUrl = 'http://localhost/My_AtomicAgenda/php/api/'; 
        this.headers = {
            'Content-Type': 'application/json',
        };
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        
        const config = {
            ...options,
            headers: {
                ...this.headers,
                ...options.headers,
            },
            credentials: 'include' // Necesario para manejar sesiones/cookies
        };

        try {
            const response = await fetch(url, config);
            
            if (!response.ok) {
                const errorData = await response.json().catch(() => ({ message: response.statusText }));
                throw new Error(`HTTP Error ${response.status}: ${errorData.message}`);
            }
            
            // Intenta parsear JSON. Si no hay contenido, devuelve éxito.
            return await response.json().catch(() => ({ success: true })); 

        } catch (error) {
            console.error(`API Error en ${endpoint}:`, error.message);
            throw error; 
        }
    }

    // --- Métodos Específicos (Ejemplo de uso en auth.js) ---

    async login(credentials) {
        return this.request('auth/login.php', {
            method: 'POST',
            body: JSON.stringify(credentials)
        });
    }

    async register(userData) {
        return this.request('auth/register.php', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async getHabits() {
        return this.request('habits/get_all.php', { method: 'GET' });
    }
}

export default new ApiService();