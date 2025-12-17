/* ----------------------------------------------------
   4. CALENDARIO Y TAREAS (CALENDAR & TASKS)
   ---------------------------------------------------- */
.calendar-container {
    padding: var(--space-lg);
    background-color: var(--bg-primary);
    border-radius: var(--border-radius-base);
    box-shadow: var(--shadow-subtle);
    margin-top: var(--space-lg);
}

.calendar-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--space-md);
}

.calendar-header h3 {
    font-size: var(--font-size-xl);
}

.calendar-grid {
    width: 100%;
    border-collapse: collapse;
    table-layout: fixed; /* Asegura que todas las celdas tengan el mismo ancho */
}

.calendar-grid th {
    text-align: center;
    padding: var(--space-sm);
    font-size: var(--font-size-md);
    color: var(--text-secondary);
    font-weight: 600;
}

.calendar-grid td {
    height: 70px; /* Altura para cada celda del día */
    text-align: center;
    padding: 0;
    vertical-align: top;
    border: 1px solid var(--border-color);
    transition: background-color 0.2s;
    cursor: pointer;
    font-size: var(--font-size-sm);
}

.calendar-grid td:hover {
    background-color: var(--bg-secondary);
}

.day-number {
    font-weight: 700;
    font-size: var(--font-size-lg);
    display: block;
    padding: var(--space-xs);
    text-align: right;
    width: 100%;
    box-sizing: border-box;
}

.day-task-indicator {
    display: block;
    width: 6px;
    height: 6px;
    background-color: var(--color-primary);
    border-radius: 50%;
    margin: 2px 2px 0 auto; /* Posicionar arriba a la derecha */
}

.day-current {
    background-color: var(--itsx-blue-light); 
    border: 2px solid var(--color-primary);
}

.day-current .day-number {
    color: var(--color-primary);
}

.day-empty {
    background-color: var(--bg-secondary);
    pointer-events: none;
}