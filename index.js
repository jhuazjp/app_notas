let notes = [];
let filtroActual = 'all';

// DOM Elements
const noteInput = document.getElementById('noteInput');
const horaInput = document.getElementById('horaInput');
const fechaInput = document.getElementById('fechaInput');
const lugarInput = document.getElementById('lugarInput');
const addNoteButton = document.getElementById('addNoteButton');
const clearAllButton = document.getElementById('clearAllButton');
const notesList = document.getElementById('notesList');
const emptyState = document.getElementById('emptyState');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');
const totalCountEl = document.getElementById('totalCount');
const completedCountEl = document.getElementById('completedCount');

// Cargar notas del localStorage
const saveNotes = localStorage.getItem('notes');
if (saveNotes) {
    notes = JSON.parse(saveNotes);
} else {
    notes = [];
}

// Renderizar notas al cargar
renderNotes();
updateStats();

// Event Listeners
addNoteButton.addEventListener('click', addNote);
clearAllButton.addEventListener('click', clearAllNotes);

filterButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterButtons.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        filtroActual = e.target.dataset.filter;
        renderNotes();
    });
});

searchInput.addEventListener('input', renderNotes);

// Funciones principales
function saveToLocalStorage() {
    localStorage.setItem('notes', JSON.stringify(notes));
}

function addNote() {
    const texto = noteInput.value.trim();
    const hora = horaInput.value.trim();
    const fecha = fechaInput.value.trim();
    const lugar = lugarInput.value.trim();

    if (!texto) {
        showNotification('Por favor, escribe una nota válida.', 'error');
        return;
    }

    const newNote = {
        id: Date.now(),
        texto: texto,
        hora: hora || 'Sin hora',
        fecha: fecha || 'Sin fecha',
        lugar: lugar || 'Sin lugar',
        completed: false,
        createdAt: new Date().toISOString()
    };

    notes.unshift(newNote);
    saveToLocalStorage();
    updateStats();
    renderNotes();
    
    // Limpiar formulario
    noteInput.value = '';
    horaInput.value = '';
    fechaInput.value = '';
    lugarInput.value = '';
    
    noteInput.focus();
    showNotification('✓ Nota agregada exitosamente', 'success');
}

function deleteNote(id) {
    notes = notes.filter(note => note.id !== id);
    saveToLocalStorage();
    updateStats();
    renderNotes();
    showNotification('✓ Nota eliminada', 'success');
}

function toggleNoteCompleted(id) {
    const note = notes.find(n => n.id === id);
    if (note) {
        note.completed = !note.completed;
        saveToLocalStorage();
        updateStats();
        renderNotes();
    }
}

function editNote(id) {
    const note = notes.find(n => n.id === id);
    if (!note) return;

    const newText = prompt('Edita tu nota:', note.texto);
    if (newText !== null && newText.trim()) {
        note.texto = newText.trim();
        saveToLocalStorage();
        renderNotes();
        showNotification('✓ Nota editada', 'success');
    }
}

function clearAllNotes() {
    if (notes.length === 0) {
        showNotification('No hay notas para eliminar', 'info');
        return;
    }

    if (confirm('¿Estás seguro de que deseas eliminar TODAS las notas?')) {
        notes = [];
        saveToLocalStorage();
        updateStats();
        renderNotes();
        showNotification('✓ Todas las notas han sido eliminadas', 'success');
    }
}

function filterNotes() {
    const searchTerm = searchInput.value.toLowerCase();
    let filtered = notes;

    // Aplicar filtro por estado
    if (filtroActual === 'pending') {
        filtered = filtered.filter(note => !note.completed);
    } else if (filtroActual === 'completed') {
        filtered = filtered.filter(note => note.completed);
    } else if (filtroActual === 'today') {
        const today = new Date().toISOString().split('T')[0];
        filtered = filtered.filter(note => note.fecha === today);
    }

    // Aplicar búsqueda
    if (searchTerm) {
        filtered = filtered.filter(note =>
            note.texto.toLowerCase().includes(searchTerm) ||
            note.lugar.toLowerCase().includes(searchTerm)
        );
    }

    return filtered;
}

function renderNotes() {
    const filteredNotes = filterNotes();
    notesList.innerHTML = '';

    if (filteredNotes.length === 0) {
        emptyState.style.display = 'flex';
        return;
    }

    emptyState.style.display = 'none';

    filteredNotes.forEach((note) => {
        const li = document.createElement('li');
        li.className = `note-item ${note.completed ? 'completed' : ''}`;
        li.dataset.id = note.id;

        // Formatear fecha
        const fechaFormato = note.fecha !== 'Sin fecha' 
            ? new Date(note.fecha + 'T00:00').toLocaleDateString('es-ES', { weekday: 'short', month: 'short', day: 'numeric' })
            : 'Sin fecha';

        const horaFormato = note.hora !== 'Sin hora' ? note.hora : 'Sin hora';

        li.innerHTML = `
            <div class="note-content">
                <div class="note-header">
                    <input type="checkbox" class="note-checkbox" ${note.completed ? 'checked' : ''}>
                    <span class="note-text">${escapeHtml(note.texto)}</span>
                </div>
                <div class="note-meta">
                    <span class="meta-item">📅 ${fechaFormato}</span>
                    <span class="meta-item">🕐 ${horaFormato}</span>
                    ${note.lugar && note.lugar !== 'Sin lugar' ? `<span class="meta-item">📍 ${escapeHtml(note.lugar)}</span>` : ''}
                </div>
            </div>
            <div class="note-actions">
                <button class="btn-action btn-edit" title="Editar">✎</button>
                <button class="btn-action btn-delete" title="Eliminar">✕</button>
            </div>
        `;

        // Event listeners para la nota
        const checkbox = li.querySelector('.note-checkbox');
        const editBtn = li.querySelector('.btn-edit');
        const deleteBtn = li.querySelector('.btn-delete');

        checkbox.addEventListener('change', () => toggleNoteCompleted(note.id));
        editBtn.addEventListener('click', () => editNote(note.id));
        deleteBtn.addEventListener('click', () => deleteNote(note.id));

        notesList.appendChild(li);
    });
}

function updateStats() {
    totalCountEl.textContent = notes.length;
    completedCountEl.textContent = notes.filter(n => n.completed).length;
}

function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.classList.add('show');
    }, 10);

    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}