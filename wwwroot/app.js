const API_BASE_URL = '/api/todos';

// DOM elements
const todoForm = document.getElementById('todoForm');
const titleInput = document.getElementById('titleInput');
const descriptionInput = document.getElementById('descriptionInput');
const dueDateInput = document.getElementById('dueDateInput');
const dueTimeInput = document.getElementById('dueTimeInput');
const todosContainer = document.getElementById('todosContainer');

// Track editing state
let editingTodoId = null;

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadTodos();
    setupEventListeners();
});

function setupEventListeners() {
    todoForm.addEventListener('submit', handleAddTodo);
}

async function loadTodos() {
    try {
        showLoading();
        const response = await fetch(API_BASE_URL);
        if (!response.ok) throw new Error('Failed to load todos');
        
        const todos = await response.json();
        renderTodos(todos);
    } catch (error) {
        showError('Failed to load todos: ' + error.message);
    }
}

async function handleAddTodo(e) {
    e.preventDefault();
    
    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();
    const dueDate = dueDateInput.value || null;
    const dueTime = dueTimeInput.value || null;
    
    if (!title) {
        titleInput.focus();
        titleInput.style.borderColor = 'var(--color-danger)';
        setTimeout(() => {
            titleInput.style.borderColor = '';
        }, 2000);
        return;
    }
    
    try {
        const requestBody = {
            title,
            description: description || null,
            dueDate: dueDate ? new Date(dueDate + 'T00:00:00').toISOString() : null,
            dueTime: dueTime ? convertTimeToTimeSpan(dueTime) : null
        };
        
        const response = await fetch(API_BASE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        });
        
        if (!response.ok) throw new Error('Failed to create todo');
        
        // Reset form
        titleInput.value = '';
        descriptionInput.value = '';
        dueDateInput.value = '';
        dueTimeInput.value = '';
        loadTodos();
    } catch (error) {
        showError('Failed to add todo: ' + error.message);
    }
}

function convertTimeToTimeSpan(timeString) {
    // Convert "HH:mm" to TimeSpan format "HH:mm:ss"
    return timeString + ':00';
}

function convertTimeSpanToTime(timeSpanString) {
    // Convert "HH:mm:ss" to "HH:mm"
    if (!timeSpanString) return '';
    return timeSpanString.substring(0, 5);
}

async function handleToggleComplete(todoId, currentStatus) {
    try {
        const response = await fetch(`${API_BASE_URL}/${todoId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ isCompleted: !currentStatus }),
        });
        
        if (!response.ok) throw new Error('Failed to update todo');
        
        loadTodos();
    } catch (error) {
        showError('Failed to update todo: ' + error.message);
    }
}

async function handleDeleteTodo(todoId) {
    if (!confirm('Are you sure you want to delete this task?')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/${todoId}`, {
            method: 'DELETE',
        });
        
        if (!response.ok) throw new Error('Failed to delete todo');
        
        loadTodos();
    } catch (error) {
        showError('Failed to delete todo: ' + error.message);
    }
}

function startEditTodo(todoId) {
    editingTodoId = todoId;
    renderTodos(getCurrentTodos());
}

function cancelEdit() {
    editingTodoId = null;
    renderTodos(getCurrentTodos());
}

async function handleSaveEdit(todoId) {
    const editForm = document.querySelector(`[data-todo-id="${todoId}"]`);
    if (!editForm) return;
    
    const title = editForm.querySelector('.edit-title').value.trim();
    const description = editForm.querySelector('.edit-description').value.trim();
    const dueDateInput = editForm.querySelector('.edit-due-date');
    const dueTimeInput = editForm.querySelector('.edit-due-time');
    const dueDate = dueDateInput.value || null;
    const dueTime = dueTimeInput.value || null;
    
    if (!title) {
        editForm.querySelector('.edit-title').focus();
        editForm.querySelector('.edit-title').style.borderColor = 'var(--color-danger)';
        setTimeout(() => {
            editForm.querySelector('.edit-title').style.borderColor = '';
        }, 2000);
        return;
    }
    
    try {
        const requestBody = {
            title,
            description: description || null
        };
        
        // Only include date/time if they have values (to update) or if clearing
        if (dueDate) {
            requestBody.dueDate = new Date(dueDate + 'T00:00:00').toISOString();
            requestBody.dueTime = dueTime ? convertTimeToTimeSpan(dueTime) : null;
        } else {
            // If date is cleared, we'll need to handle this - for now, just don't send it
            // In a full implementation, you might want to send a special flag to clear
        }
        
        const response = await fetch(`${API_BASE_URL}/${todoId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
        });
        
        if (!response.ok) throw new Error('Failed to update todo');
        
        editingTodoId = null;
        loadTodos();
    } catch (error) {
        showError('Failed to update todo: ' + error.message);
    }
}

let currentTodos = [];

function getCurrentTodos() {
    return currentTodos;
}

function renderTodos(todos) {
    currentTodos = todos;
    
    // Update todo count
    const todoCount = document.getElementById('todoCount');
    if (todoCount) {
        const count = todos.length;
        todoCount.textContent = `${count} ${count === 1 ? 'task' : 'tasks'}`;
    }
    
    if (todos.length === 0) {
        todosContainer.innerHTML = `
            <div class="empty-state">
                <svg class="empty-icon" width="64" height="64" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M9 11L12 14L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M21 12V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V5C3 4.46957 3.21071 3.96086 3.58579 3.58579C3.96086 3.21071 4.46957 3 5 3H16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <h3 class="empty-title">No tasks yet</h3>
                <p class="empty-description">Create your first task to get started</p>
            </div>
        `;
        return;
    }
    
    todosContainer.innerHTML = todos.map(todo => {
        const isEditing = editingTodoId === todo.id;
        const dueDateInfo = getDueDateInfo(todo.dueDate, todo.dueTime);
        const dueDateClass = getDueDateClass(todo.dueDate, todo.dueTime, todo.isCompleted);
        
        if (isEditing) {
            // Format date for input (YYYY-MM-DD)
            const dueDateFormatted = todo.dueDate 
                ? new Date(todo.dueDate).toISOString().split('T')[0] 
                : '';
            const dueTimeFormatted = convertTimeSpanToTime(todo.dueTime);
            
            return `
                <div class="todo-item todo-item-editing ${todo.isCompleted ? 'completed' : ''}" data-todo-id="${todo.id}">
                    <form class="edit-form" onsubmit="event.preventDefault(); handleSaveEdit(${todo.id})">
                        <div class="edit-form-group">
                            <input 
                                type="text" 
                                class="form-input edit-title" 
                                value="${escapeHtml(todo.title)}"
                                placeholder="Task title"
                                required
                            >
                        </div>
                        <div class="edit-form-group">
                            <textarea 
                                class="form-textarea edit-description"
                                placeholder="Description (optional)"
                                rows="3"
                            >${escapeHtml(todo.description || '')}</textarea>
                        </div>
                        <div class="form-row">
                            <div class="form-group">
                                <label class="form-label">Due Date</label>
                                <input 
                                    type="date" 
                                    class="form-input edit-due-date" 
                                    value="${dueDateFormatted}"
                                >
                            </div>
                            <div class="form-group">
                                <label class="form-label">Due Time</label>
                                <input 
                                    type="time" 
                                    class="form-input edit-due-time" 
                                    value="${dueTimeFormatted}"
                                >
                            </div>
                        </div>
                        <div class="edit-actions">
                            <button type="submit" class="btn btn-primary btn-sm">Save</button>
                            <button type="button" class="btn btn-secondary btn-sm" onclick="cancelEdit()">Cancel</button>
                        </div>
                    </form>
                </div>
            `;
        }
        
        return `
            <div class="todo-item ${todo.isCompleted ? 'completed' : ''} ${dueDateClass}">
                <div class="todo-header">
                    <div class="todo-checkbox-wrapper">
                        <input 
                            type="checkbox" 
                            class="todo-checkbox" 
                            ${todo.isCompleted ? 'checked' : ''}
                            onchange="handleToggleComplete(${todo.id}, ${todo.isCompleted})"
                            aria-label="Mark as ${todo.isCompleted ? 'incomplete' : 'complete'}"
                        >
                    </div>
                    <div class="todo-content">
                        <div class="todo-title">${escapeHtml(todo.title)}</div>
                        ${todo.description ? `<div class="todo-description">${escapeHtml(todo.description)}</div>` : ''}
                    </div>
                </div>
                <div class="todo-footer">
                    <div class="todo-meta">
                        <div class="todo-date">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                                <line x1="16" y1="2" x2="16" y2="6"></line>
                                <line x1="8" y1="2" x2="8" y2="6"></line>
                                <line x1="3" y1="10" x2="21" y2="10"></line>
                            </svg>
                            <span>Created: ${formatDate(todo.createdAt)}</span>
                        </div>
                        ${dueDateInfo ? `
                            <div class="todo-due-date ${dueDateClass}">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="12" cy="12" r="10"></circle>
                                    <polyline points="12 6 12 12 16 14"></polyline>
                                </svg>
                                <span>${dueDateInfo}</span>
                            </div>
                        ` : ''}
                    </div>
                    <div class="todo-actions">
                        <button type="button" class="btn btn-edit" onclick="startEditTodo(${todo.id})" aria-label="Edit task" style="display: inline-flex !important; visibility: visible !important;">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="display: inline-block;">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                            <span>Edit</span>
                        </button>
                        <button type="button" class="btn btn-delete" onclick="handleDeleteTodo(${todo.id})" aria-label="Delete task">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function getDueDateInfo(dueDate, dueTime) {
    if (!dueDate) return null;
    
    const due = new Date(dueDate);
    if (dueTime) {
        const [hours, minutes] = dueTime.split(':');
        due.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    
    const now = new Date();
    const diffMs = due - now;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMins = Math.floor(diffMs / (1000 * 60));
    
    const dateStr = due.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: due.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
    
    if (dueTime) {
        const timeStr = due.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
        });
        
        if (diffMins < 0) {
            return `Overdue: ${dateStr} at ${timeStr}`;
        } else if (diffMins < 60) {
            return `Due in ${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} (${dateStr} at ${timeStr})`;
        } else if (diffHours < 24) {
            return `Due in ${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} (${dateStr} at ${timeStr})`;
        } else if (diffDays === 0) {
            return `Due today at ${timeStr}`;
        } else if (diffDays === 1) {
            return `Due tomorrow at ${timeStr}`;
        } else if (diffDays < 7) {
            return `Due in ${diffDays} days (${dateStr} at ${timeStr})`;
        } else {
            return `Due ${dateStr} at ${timeStr}`;
        }
    } else {
        if (diffDays < 0) {
            return `Overdue: ${dateStr}`;
        } else if (diffDays === 0) {
            return `Due today`;
        } else if (diffDays === 1) {
            return `Due tomorrow`;
        } else if (diffDays < 7) {
            return `Due in ${diffDays} days (${dateStr})`;
        } else {
            return `Due ${dateStr}`;
        }
    }
}

function getDueDateClass(dueDate, dueTime, isCompleted) {
    if (!dueDate || isCompleted) return '';
    
    const due = new Date(dueDate);
    if (dueTime) {
        const [hours, minutes] = dueTime.split(':');
        due.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    }
    
    const now = new Date();
    const diffMs = due - now;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffMs < 0) {
        return 'todo-overdue';
    } else if (diffDays === 0 || (diffDays === 0 && diffHours < 24)) {
        return 'todo-due-today';
    } else if (diffDays < 3) {
        return 'todo-due-soon';
    }
    
    return '';
}

function showLoading() {
    todosContainer.innerHTML = '<div class="loading">Loading tasks</div>';
}

function showError(message) {
    todosContainer.innerHTML = `<div class="error">${escapeHtml(message)}</div>`;
    setTimeout(loadTodos, 3000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    
    if (diffMins < 1) {
        return 'Just now';
    } else if (diffMins < 60) {
        return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
    } else if (diffHours < 24) {
        return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
    } else if (diffDays < 7) {
        return `${diffDays} ${diffDays === 1 ? 'day' : 'days'} ago`;
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined });
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Make functions available globally for inline event handlers
window.handleToggleComplete = handleToggleComplete;
window.handleDeleteTodo = handleDeleteTodo;
window.startEditTodo = startEditTodo;
window.cancelEdit = cancelEdit;
window.handleSaveEdit = handleSaveEdit;
