// js/goals.js - Reemplaza la función handleDeleteProgress
// ... (código anterior) ...

    // 7. Manejar Progreso (Real)
    handleUpdateProgress: async function(goalId) {
        const currentProgress = prompt("Ingresa el nuevo porcentaje de progreso (0-100):");
        const progress = parseInt(currentProgress);
        
        if (isNaN(progress) || progress < 0 || progress > 100) {
            alert("Porcentaje inválido.");
            return;
        }

        const goalData = { id: goalId, progreso: progress };

        try {
            // Llama al método updateGoal de ApiService
            const response = await ApiService.updateGoal(goalData);

            if (response.success) {
                alert(`✅ Progreso actualizado a ${progress}%.`);
                this.loadGoals(); // Recargar la lista para mostrar el progreso
            } else {
                alert('❌ Error al actualizar progreso: ' + response.message);
            }

        } catch (error) {
            alert('❌ Error de conexión con el servidor al actualizar.');
            console.error("Error al actualizar progreso:", error);
        }
    },

// ... (El resto del código de js/goals.js sigue igual) ...