let todos = JSON.parse(localStorage.getItem('todos')) || [];
let currentFilter = 'all';
let editingId = null;


function updateClock() {
    const now = new Date();
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const seconds = String(now.getSeconds()).padStart(2, '0');
    document.getElementById('clock').textContent = `${hours}:${minutes}:${seconds}`;

    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    document.getElementById('date').textContent = now.toLocaleDateString('en-US', options);
}

setInterval(updateClock, 1000);
updateClock();


function showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    const notificationText = document.getElementById('notificationText');
    
    notification.className = 'notification ' + type;
    notificationText.textContent = message;
    
    setTimeout(() => notification.classList.add('show'), 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}


function saveTodos() {
    localStorage.setItem('todos', JSON.stringify(todos));
}


function addTodo() {
    const input = document.getElementById('todoInput');
    const time = document.getElementById('todoTime');
    const date = document.getElementById('todoDate');
    
    const text = input.value.trim();
    
    if (!text) {
        showNotification('Please enter a todo item!', 'error');
        return;
    }

    if (editingId !== null) {
        const todo = todos.find(t => t.id === editingId);
        todo.text = text;
        todo.time = time.value;
        todo.date = date.value;
        editingId = null;
        showNotification('Todo updated successfully!', 'success');
    } else {
        const newTodo = {
            id: Date.now(),
            text: text,
            time: time.value,
            date: date.value,
            completed: false
        };
        
        todos.push(newTodo);
        showNotification('Todo added successfully!', 'success');
    }

    input.value = '';
    time.value = '';
    date.value = '';
    
    saveTodos();
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(t => t.id === id);
    todo.completed = !todo.completed;
    
    saveTodos();
    renderTodos();
    
    if (todo.completed) {
        showNotification('Todo completed! 🎉', 'success');
    } else {
        showNotification('Todo marked as active', 'info');
    }
}


function editTodo(id) {
    const todo = todos.find(t => t.id === id);
    
    document.getElementById('todoInput').value = todo.text;
    document.getElementById('todoTime').value = todo.time;
    document.getElementById('todoDate').value = todo.date;
    
    editingId = id;
    showNotification('Editing todo...', 'info');
    
    document.getElementById('todoInput').focus();
}


function deleteTodo(id) {
    todos = todos.filter(t => t.id !== id);
    
    saveTodos();
    renderTodos();
    showNotification('Todo deleted!', 'error');
}


function filterTodos(filter) {
    currentFilter = filter;
    
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    
    renderTodos();
}


function clearCompleted() {
    const completedCount = todos.filter(t => t.completed).length;
    
    if (completedCount === 0) {
        showNotification('No completed todos to clear!', 'info');
        return;
    }
    
    todos = todos.filter(t => !t.completed);
    
    saveTodos();
  
    currentFilter = 'all';
    
    
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelector('[data-filter="all"]').classList.add('active');
    
    renderTodos();
    showNotification(`${completedCount} completed todos cleared!`, 'success');
}


function renderTodos() {
    const todoList = document.getElementById('todoList');
    
    let filteredTodos = todos;
    
    if (currentFilter === 'active') {
        filteredTodos = todos.filter(t => !t.completed);
    } else if (currentFilter === 'completed') {
        filteredTodos = todos.filter(t => t.completed);
    }

    if (filteredTodos.length === 0) {
        let emptyMessage = 'No todos yet. Add one to get started!';
        
        if (currentFilter === 'completed') {
            emptyMessage = 'No completed todos';
        } else if (currentFilter === 'active') {
            emptyMessage = 'No active todos';
        } else if (todos.length === 0) {
            emptyMessage = 'Your todo list is empty. Start adding tasks!';
        }
        
        todoList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <p>${emptyMessage}</p>
            </div>
        `;
    } else {
        todoList.innerHTML = filteredTodos.map(todo => `
            <div class="todo-item ${todo.completed ? 'completed' : ''}">
                <div class="checkbox ${todo.completed ? 'checked' : ''}" onclick="toggleTodo(${todo.id})"></div>
                <div class="todo-content">
                    <div class="todo-text">${todo.text}</div>
                    <div class="todo-datetime">
                        ${todo.time ? `<span>⏰ ${todo.time}</span>` : ''}
                        ${todo.date ? `<span>📅 ${new Date(todo.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>` : ''}
                    </div>
                </div>
                <div class="todo-actions">
                    <button class="btn-icon btn-edit" onclick="editTodo(${todo.id})" title="Edit">✏️</button>
                    <button class="btn-icon btn-delete" onclick="deleteTodo(${todo.id})" title="Delete">🗑️</button>
                </div>
            </div>
        `).join('');
    }

    const activeCount = todos.filter(t => !t.completed).length;
    document.getElementById('todoCount').textContent = `${activeCount} item${activeCount !== 1 ? 's' : ''} left`;
}

document.addEventListener('DOMContentLoaded', function() {
    // Add Button
    const addBtn = document.getElementById('addBtn');
    if (addBtn) {
        addBtn.addEventListener('click', addTodo);
    }

  
    const todoInput = document.getElementById('todoInput');
    if (todoInput) {
        todoInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                addTodo();
            }
        });
    }


    document.querySelectorAll('.tab').forEach(tab => {
        tab.addEventListener('click', function() {
            const filter = this.getAttribute('data-filter');
            if (filter === 'clear') {
                clearCompleted();
            } else {
                filterTodos(filter);
            }
        });
    });


    renderTodos();
});