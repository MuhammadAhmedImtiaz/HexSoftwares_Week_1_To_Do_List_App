// To-Do List Application
class TodoApp {
    constructor() {
        // DOM Elements
        this.taskInput = document.getElementById('taskInput');
        this.addBtn = document.getElementById('addBtn');
        this.taskList = document.getElementById('taskList');
        this.emptyState = document.getElementById('emptyState');
        this.totalTasksElement = document.getElementById('totalTasks');
        this.completedTasksElement = document.getElementById('completedTasks');
        this.pendingTasksElement = document.getElementById('pendingTasks');
        this.filterButtons = document.querySelectorAll('.filter-btn');
        this.clearAllBtn = document.getElementById('clearAllBtn');
        
        // App State
        this.tasks = JSON.parse(localStorage.getItem('tasks')) || [];
        this.currentFilter = 'all';
        
        // Initialize the app
        this.init();
    }
    
    init() {
        // Load demo data if no tasks exist
        if (this.tasks.length === 0) {
            this.loadDemoData();
        }
        
        // Render tasks and update stats
        this.renderTasks();
        this.updateStats();
        
        // Set focus on input field
        this.taskInput.focus();
        
        // Add event listeners
        this.setupEventListeners();
    }
    
    setupEventListeners() {
        // Add task button
        this.addBtn.addEventListener('click', () => this.addTask());
        
        // Add task on Enter key
        this.taskInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.addTask();
            }
        });
        
        // Filter buttons
        this.filterButtons.forEach(btn => {
            btn.addEventListener('click', () => {
                this.filterTasks(btn.dataset.filter);
            });
        });
        
        // Clear all button
        this.clearAllBtn.addEventListener('click', () => this.clearAllTasks());
    }
    
    loadDemoData() {
        // Add sample tasks for first-time users
        this.tasks = [
            { id: Date.now(), text: "Complete internship tasks", completed: false, createdAt: new Date().toISOString() },
            { id: Date.now() + 1, text: "Learn React hooks", completed: true, createdAt: new Date().toISOString() },
            { id: Date.now() + 2, text: "Build a portfolio website", completed: false, createdAt: new Date().toISOString() }
        ];
        this.saveTasks();
    }
    
    saveTasks() {
        localStorage.setItem('tasks', JSON.stringify(this.tasks));
        this.updateStats();
    }
    
    updateStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        this.totalTasksElement.textContent = total;
        this.completedTasksElement.textContent = completed;
        this.pendingTasksElement.textContent = pending;
    }
    
    renderTasks() {
        // Clear the task list
        this.taskList.innerHTML = '';
        
        // Filter tasks based on current filter
        let filteredTasks = this.tasks;
        if (this.currentFilter === 'pending') {
            filteredTasks = this.tasks.filter(task => !task.completed);
        } else if (this.currentFilter === 'completed') {
            filteredTasks = this.tasks.filter(task => task.completed);
        }
        
        // Show empty state if no tasks
        if (filteredTasks.length === 0) {
            this.emptyState.style.display = 'block';
        } else {
            this.emptyState.style.display = 'none';
            
            // Create task items
            filteredTasks.forEach(task => {
                this.createTaskElement(task);
            });
        }
    }
    
    createTaskElement(task) {
        const taskItem = document.createElement('li');
        taskItem.className = `task-item ${task.completed ? 'completed' : ''}`;
        taskItem.dataset.id = task.id;
        
        taskItem.innerHTML = `
            <input type="checkbox" class="task-checkbox" ${task.completed ? 'checked' : ''}>
            <span class="task-text">${this.escapeHtml(task.text)}</span>
            <div class="task-actions">
                <button class="task-btn edit-btn" title="Edit Task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="task-btn delete-btn" title="Delete Task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        `;
        
        // Add event listeners for task item
        const checkbox = taskItem.querySelector('.task-checkbox');
        const editBtn = taskItem.querySelector('.edit-btn');
        const deleteBtn = taskItem.querySelector('.delete-btn');
        const taskText = taskItem.querySelector('.task-text');
        
        // Toggle completion
        checkbox.addEventListener('change', () => {
            this.toggleTaskCompletion(task.id);
        });
        
        // Edit task
        editBtn.addEventListener('click', () => {
            this.editTask(task.id, taskText);
        });
        
        // Delete task
        deleteBtn.addEventListener('click', () => {
            this.deleteTask(task.id);
        });
        
        // Add task item to list
        this.taskList.appendChild(taskItem);
    }
    
    addTask() {
        const text = this.taskInput.value.trim();
        
        if (text === '') {
            this.showNotification('Please enter a task', 'error');
            this.taskInput.focus();
            return;
        }
        
        // Create new task object
        const newTask = {
            id: Date.now(), // Unique ID based on timestamp
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };
        
        // Add to tasks array
        this.tasks.push(newTask);
        
        // Save to local storage and re-render
        this.saveTasks();
        this.renderTasks();
        
        // Clear input and show success message
        this.taskInput.value = '';
        this.taskInput.focus();
        this.showNotification('Task added successfully!', 'success');
    }
    
    toggleTaskCompletion(id) {
        const taskIndex = this.tasks.findIndex(task => task.id === id);
        
        if (taskIndex !== -1) {
            this.tasks[taskIndex].completed = !this.tasks[taskIndex].completed;
            this.saveTasks();
            this.renderTasks();
            
            const status = this.tasks[taskIndex].completed ? 'completed' : 'marked as pending';
            this.showNotification(`Task ${status}`, 'info');
        }
    }
    
    editTask(id, taskTextElement) {
        const taskIndex = this.tasks.findIndex(task => task.id === id);
        
        if (taskIndex !== -1) {
            const currentText = this.tasks[taskIndex].text;
            const newText = prompt('Edit your task:', currentText);
            
            if (newText !== null && newText.trim() !== '') {
                this.tasks[taskIndex].text = newText.trim();
                this.saveTasks();
                this.renderTasks();
                this.showNotification('Task updated successfully!', 'success');
            } else if (newText !== null && newText.trim() === '') {
                this.showNotification('Task cannot be empty', 'error');
            }
        }
    }
    
    deleteTask(id) {
        if (confirm('Are you sure you want to delete this task?')) {
            const taskIndex = this.tasks.findIndex(task => task.id === id);
            
            if (taskIndex !== -1) {
                // Remove task from array
                this.tasks.splice(taskIndex, 1);
                
                // Save to local storage and re-render
                this.saveTasks();
                this.renderTasks();
                
                this.showNotification('Task deleted successfully!', 'info');
            }
        }
    }
    
    clearAllTasks() {
        if (this.tasks.length === 0) {
            this.showNotification('No tasks to clear', 'info');
            return;
        }
        
        if (confirm('Are you sure you want to clear ALL tasks? This cannot be undone.')) {
            this.tasks = [];
            this.saveTasks();
            this.renderTasks();
            this.showNotification('All tasks cleared', 'info');
        }
    }
    
    filterTasks(filter) {
        this.currentFilter = filter;
        
        // Update active filter button
        this.filterButtons.forEach(btn => {
            if (btn.dataset.filter === filter) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });
        
        this.renderTasks();
    }
    
    showNotification(message, type) {
        // Remove existing notification if any
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // Add to document
        document.body.appendChild(notification);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.remove();
            }
        }, 3000);
    }
    
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});