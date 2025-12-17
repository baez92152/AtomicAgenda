// js/api.js - CLASE CENTRALIZADA PARA COMUNICACIÓN CON LA API PHP

class ApiService {
    constructor() {
        // Asegúrate de que esta URL base sea correcta (ej: http://localhost/My_AtomicAgenda/php/api/)
        this.baseURL = 'php/api/'; 
    }

    async request(endpoint, options = {}) {
        const url = this.baseURL + endpoint;
        
        try {
            const response = await fetch(url, options);
            const data = await response.json();
            
            // Si la respuesta HTTP no es OK (ej: 401, 500, etc.), lanzamos un error que contiene el mensaje de la API
            if (!response.ok) {
                // Si la API proporciona un mensaje, lo usamos. Si no, usamos el estado HTTP.
                const errorMessage = data.message || `Error HTTP: ${response.status}`;
                throw new Error(errorMessage);
            }
            
            return data;

        } catch (error) {
            console.error("Error en ApiService:", endpoint, error.message);
            // Devolvemos una estructura de error consistente
            return { success: false, message: error.message || "Error de red/servidor" };
        }
    }

    // --- MÉTODOS DE AUTENTICACIÓN ---
    async login(userData) {
        return this.request('auth/login.php', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    async register(userData) {
        return this.request('auth/register.php', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
    }

    // --- MÉTODOS DE HÁBITOS ---
    async getHabits() {
        return this.request('habits/get_all.php', { method: 'GET' });
    }
    async addHabit(habitData) {
        return this.request('habits/add_new.php', { method: 'POST', body: JSON.stringify(habitData) });
    }
    async toggleHabit(habitId) {
        return this.request('habits/toggle.php', { method: 'PUT', body: JSON.stringify({ id: habitId }) });
    }
    async deleteHabit(habitId) {
        return this.request('habits/delete.php', { method: 'DELETE', body: JSON.stringify({ id: habitId }) });
    }

    // --- MÉTODOS DE METAS ---
    async getGoals() {
        return this.request('goals/get_all.php', { method: 'GET' });
    }
    async addGoal(goalData) {
        return this.request('goals/add_new.php', { method: 'POST', body: JSON.stringify(goalData) });
    }
    async updateGoal(goalData) {
        return this.request('goals/update.php', { method: 'PUT', body: JSON.stringify(goalData) });
    }
    async deleteGoal(goalId) {
        return this.request('goals/delete.php', { method: 'DELETE', body: JSON.stringify({ id: goalId }) });
    }

    // --- MÉTODOS DE RUTINAS (GYM) ---
    async getRoutines() {
        return this.request('gym/get_all.php', { method: 'GET' });
    }
    async addRoutine(routineData) {
        return this.request('gym/add_new.php', { method: 'POST', body: JSON.stringify(routineData) });
    }
    async deleteRoutine(routineId) {
        return this.request('gym/delete.php', { method: 'DELETE', body: JSON.stringify({ id: routineId }) });
    }

    // --- MÉTODOS DE LIBROS ---
    async getBooks() {
        return this.request('books/get_all.php', { method: 'GET' });
    }
    async addBook(bookData) {
        return this.request('books/add_new.php', { method: 'POST', body: JSON.stringify(bookData) });
    }
    async updateBookProgress(bookData) {
        return this.request('books/update.php', { method: 'PUT', body: JSON.stringify(bookData) });
    }
    async deleteBook(bookId) {
        return this.request('books/delete.php', { method: 'DELETE', body: JSON.stringify({ id: bookId }) });
    }
    
    // --- MÉTODOS DE TAREAS (CALENDAR) ---
    async getTasks() {
        return this.request('calendar/get_all.php', { method: 'GET' });
    }
    async addTask(taskData) {
        return this.request('calendar/add_new.php', { method: 'POST', body: JSON.stringify(taskData) });
    }
    async updateTask(taskId, isCompleted) {
        return this.request('calendar/update.php', { method: 'PUT', body: JSON.stringify({ id: taskId, completado: isCompleted ? 1 : 0 }) });
    }
    async deleteTask(taskId) {
        return this.request('calendar/delete.php', { method: 'DELETE', body: JSON.stringify({ id: taskId }) });
    }
}

export default new ApiService();