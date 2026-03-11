// Productivity Dashboard - Main Application
// Module initialization structure

// Storage Manager
class StorageManager {
    constructor() {
        this.prefix = 'productivity-dashboard-';
        this.isAvailable = this.checkAvailability();
    }
    
    checkAvailability() {
        try {
            const test = '__storage_test__';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            this.showWarning('Storage unavailable. Your data will not be saved.');
            return false;
        }
    }
    
    get(key) {
        if (!this.isAvailable) return null;
        
        try {
            const item = localStorage.getItem(this.prefix + key);
            return item ? JSON.parse(item) : null;
        } catch (e) {
            console.error('Error reading from storage:', e);
            return null;
        }
    }
    
    set(key, value) {
        if (!this.isAvailable) return false;
        
        try {
            localStorage.setItem(this.prefix + key, JSON.stringify(value));
            return true;
        } catch (e) {
            if (e.name === 'QuotaExceededError') {
                this.showWarning('Storage limit reached. Please delete some items.');
            }
            console.error('Error writing to storage:', e);
            return false;
        }
    }
    
    remove(key) {
        if (!this.isAvailable) return;
        
        try {
            localStorage.removeItem(this.prefix + key);
        } catch (e) {
            console.error('Error removing from storage:', e);
        }
    }
    
    clear() {
        if (!this.isAvailable) return;
        
        try {
            const keys = Object.keys(localStorage);
            keys.forEach(key => {
                if (key.startsWith(this.prefix)) {
                    localStorage.removeItem(key);
                }
            });
        } catch (e) {
            console.error('Error clearing storage:', e);
        }
    }
    
    showWarning(message) {
        if (DOM.storageWarning) {
            DOM.storageWarning.textContent = message;
            DOM.storageWarning.classList.remove('hidden');
        }
    }
}

// DOM element references
const DOM = {
    // Greeting elements
    greetingText: null,
    dateDisplay: null,
    timeDisplay: null,
    nameInput: null,
    
    // Timer elements
    timerDisplay: null,
    timerStart: null,
    timerStop: null,
    timerReset: null,
    
    // To-Do elements
    todoForm: null,
    todoInput: null,
    todoError: null,
    todoList: null,
    
    // Quick Links elements
    linkForm: null,
    linkName: null,
    linkUrl: null,
    linkError: null,
    linksContainer: null,
    
    // Warning banner
    storageWarning: null,
    
    // Theme toggle
    themeToggle: null
};

// Initialize DOM references when page loads
function initDOM() {
    // Greeting
    DOM.greetingText = document.getElementById('greeting-text');
    DOM.dateDisplay = document.getElementById('date-display');
    DOM.timeDisplay = document.getElementById('time-display');
    DOM.nameInput = document.getElementById('name-input');
    
    // Timer
    DOM.timerDisplay = document.getElementById('timer-display');
    DOM.timerStart = document.getElementById('timer-start');
    DOM.timerStop = document.getElementById('timer-stop');
    DOM.timerReset = document.getElementById('timer-reset');
    
    // To-Do
    DOM.todoForm = document.getElementById('todo-form');
    DOM.todoInput = document.getElementById('todo-input');
    DOM.todoError = document.getElementById('todo-error');
    DOM.todoList = document.getElementById('todo-list');
    
    // Quick Links
    DOM.linkForm = document.getElementById('link-form');
    DOM.linkName = document.getElementById('link-name');
    DOM.linkUrl = document.getElementById('link-url');
    DOM.linkError = document.getElementById('link-error');
    DOM.linksContainer = document.getElementById('links-container');
    
    // Warning
    DOM.storageWarning = document.getElementById('storage-warning');
    
    // Theme
    DOM.themeToggle = document.getElementById('theme-toggle');
}

// To-Do List Module
class ToDoListModule {
    constructor(storage) {
        this.storage = storage;
        this.tasks = [];
    }
    
    init() {
        this.loadTasks();
        this.renderTasks();
        this.attachEventListeners();
    }
    
    attachEventListeners() {
        DOM.todoForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask(DOM.todoInput.value);
        });
        
        // Event delegation for task actions
        DOM.todoList.addEventListener('click', (e) => {
            const taskItem = e.target.closest('.todo-item');
            if (!taskItem) return;
            
            const taskId = taskItem.dataset.id;
            
            if (e.target.classList.contains('todo-checkbox')) {
                this.toggleTask(taskId);
            } else if (e.target.classList.contains('todo-delete')) {
                this.deleteTask(taskId);
            } else if (e.target.classList.contains('todo-edit')) {
                this.editTask(taskId);
            }
        });
    }
    
    validateTask(text) {
        const trimmed = text.trim();
        
        if (!trimmed) {
            this.showError('Task description cannot be empty');
            return null;
        }
        
        if (trimmed.length > 200) {
            this.showError('Task description must be 200 characters or less');
            return null;
        }
        
        // Check for duplicate tasks
        const isDuplicate = this.tasks.some(task => 
            task.text.toLowerCase() === trimmed.toLowerCase()
        );
        
        if (isDuplicate) {
            this.showError('This task already exists');
            return null;
        }
        
        this.clearError();
        return trimmed;
    }
    
    addTask(text) {
        const validText = this.validateTask(text);
        if (!validText) return;
        
        const task = {
            id: Date.now().toString(),
            text: validText,
            completed: false,
            createdAt: Date.now()
        };
        
        this.tasks.push(task);
        this.saveTasks();
        this.renderTasks();
        DOM.todoInput.value = '';
    }
    
    editTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (!task) return;
        
        const newText = prompt('Edit task:', task.text);
        if (newText === null) return;
        
        const trimmed = newText.trim();
        
        if (!trimmed) {
            alert('Task description cannot be empty');
            return;
        }
        
        if (trimmed.length > 200) {
            alert('Task description must be 200 characters or less');
            return;
        }
        
        // Check for duplicate (excluding current task)
        const isDuplicate = this.tasks.some(t => 
            t.id !== id && t.text.toLowerCase() === trimmed.toLowerCase()
        );
        
        if (isDuplicate) {
            alert('This task already exists');
            return;
        }
        
        task.text = trimmed;
        this.saveTasks();
        this.renderTasks();
    }
    
    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.saveTasks();
            this.renderTasks();
        }
    }
    
    deleteTask(id) {
        this.tasks = this.tasks.filter(t => t.id !== id);
        this.saveTasks();
        this.renderTasks();
    }
    
    loadTasks() {
        const stored = this.storage.get('tasks');
        this.tasks = stored || [];
    }
    
    saveTasks() {
        this.storage.set('tasks', this.tasks);
    }
    
    renderTasks() {
        DOM.todoList.innerHTML = '';
        
        this.tasks.forEach(task => {
            const li = document.createElement('li');
            li.className = `todo-item ${task.completed ? 'completed' : ''}`;
            li.dataset.id = task.id;
            
            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'todo-checkbox';
            checkbox.checked = task.completed;
            
            const text = document.createElement('span');
            text.className = 'todo-text';
            text.textContent = task.text;
            
            const actions = document.createElement('div');
            actions.className = 'todo-actions';
            
            const editBtn = document.createElement('button');
            editBtn.className = 'btn btn-small btn-secondary todo-edit';
            editBtn.textContent = 'Edit';
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'btn btn-small btn-danger todo-delete';
            deleteBtn.textContent = 'Delete';
            
            actions.appendChild(editBtn);
            actions.appendChild(deleteBtn);
            
            li.appendChild(checkbox);
            li.appendChild(text);
            li.appendChild(actions);
            
            DOM.todoList.appendChild(li);
        });
    }
    
    showError(message) {
        DOM.todoError.textContent = message;
    }
    
    clearError() {
        DOM.todoError.textContent = '';
    }
}

// Quick Links Module
class QuickLinksModule {
    constructor(storage) {
        this.storage = storage;
        this.links = [];
    }
    
    init() {
        this.loadLinks();
        this.renderLinks();
        this.attachEventListeners();
    }
    
    attachEventListeners() {
        DOM.linkForm.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addLink(DOM.linkName.value, DOM.linkUrl.value);
        });
        
        // Event delegation for link actions
        DOM.linksContainer.addEventListener('click', (e) => {
            const linkItem = e.target.closest('.link-item');
            if (!linkItem) return;
            
            const linkId = linkItem.dataset.id;
            
            if (e.target.classList.contains('link-delete')) {
                e.stopPropagation();
                this.deleteLink(linkId);
            } else if (e.target.classList.contains('link-button')) {
                const link = this.links.find(l => l.id === linkId);
                if (link) {
                    window.open(link.url, '_blank');
                }
            }
        });
    }
    
    validateLink(name, url) {
        const trimmedName = name.trim();
        const trimmedUrl = url.trim();
        
        if (!trimmedName) {
            this.showError('Link name cannot be empty');
            return null;
        }
        
        if (trimmedName.length > 50) {
            this.showError('Link name must be 50 characters or less');
            return null;
        }
        
        if (!trimmedUrl) {
            this.showError('URL cannot be empty');
            return null;
        }
        
        // Validate URL format and protocol
        const urlPattern = /^https?:\/\/.+/;
        if (!urlPattern.test(trimmedUrl)) {
            this.showError('Please enter a valid URL starting with http:// or https://');
            return null;
        }
        
        // Prevent dangerous protocols
        const dangerousProtocols = /^(javascript|data|file):/i;
        if (dangerousProtocols.test(trimmedUrl)) {
            this.showError('Invalid URL protocol. Only http:// and https:// are allowed');
            return null;
        }
        
        this.clearError();
        return { name: trimmedName, url: trimmedUrl };
    }
    
    addLink(name, url) {
        const validated = this.validateLink(name, url);
        if (!validated) return;
        
        const link = {
            id: Date.now().toString(),
            name: validated.name,
            url: validated.url
        };
        
        this.links.push(link);
        this.saveLinks();
        this.renderLinks();
        DOM.linkName.value = '';
        DOM.linkUrl.value = '';
    }
    
    deleteLink(id) {
        this.links = this.links.filter(l => l.id !== id);
        this.saveLinks();
        this.renderLinks();
    }
    
    loadLinks() {
        const stored = this.storage.get('links');
        this.links = stored || [];
    }
    
    saveLinks() {
        this.storage.set('links', this.links);
    }
    
    renderLinks() {
        DOM.linksContainer.innerHTML = '';
        
        this.links.forEach(link => {
            const div = document.createElement('div');
            div.className = 'link-item';
            div.dataset.id = link.id;
            
            const button = document.createElement('button');
            button.className = 'link-button';
            button.textContent = link.name;
            
            const actions = document.createElement('div');
            actions.className = 'link-actions';
            
            const deleteBtn = document.createElement('button');
            deleteBtn.className = 'link-delete';
            deleteBtn.textContent = '×';
            deleteBtn.title = 'Delete link';
            
            actions.appendChild(deleteBtn);
            div.appendChild(button);
            div.appendChild(actions);
            
            DOM.linksContainer.appendChild(div);
        });
    }
    
    showError(message) {
        DOM.linkError.textContent = message;
    }
    
    clearError() {
        DOM.linkError.textContent = '';
    }
}

// Theme Manager
class ThemeManager {
    constructor(storage) {
        this.storage = storage;
        this.isDark = false;
    }
    
    init() {
        this.loadTheme();
        this.attachEventListeners();
    }
    
    attachEventListeners() {
        DOM.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });
    }
    
    loadTheme() {
        this.isDark = this.storage.get('darkMode') || false;
        this.applyTheme();
    }
    
    toggleTheme() {
        this.isDark = !this.isDark;
        this.storage.set('darkMode', this.isDark);
        this.applyTheme();
    }
    
    applyTheme() {
        if (this.isDark) {
            document.body.classList.add('dark-mode');
            DOM.themeToggle.querySelector('.theme-icon').textContent = '☀️';
        } else {
            document.body.classList.remove('dark-mode');
            DOM.themeToggle.querySelector('.theme-icon').textContent = '🌙';
        }
    }
}

// Greeting Module
class GreetingModule {
    constructor(storage) {
        this.storage = storage;
        this.updateInterval = null;
        this.userName = '';
    }
    
    init() {
        this.loadName();
        this.updateDateTime();
        this.updateInterval = setInterval(() => this.updateDateTime(), 1000);
        this.attachEventListeners();
    }
    
    attachEventListeners() {
        DOM.nameInput.addEventListener('input', (e) => {
            this.userName = e.target.value.trim();
            this.saveName();
            this.updateDateTime();
        });
    }
    
    loadName() {
        this.userName = this.storage.get('userName') || '';
        if (DOM.nameInput) {
            DOM.nameInput.value = this.userName;
        }
    }
    
    saveName() {
        this.storage.set('userName', this.userName);
    }
    
    updateDateTime() {
        const now = new Date();
        
        // Update greeting with name
        const greeting = this.getGreeting(now);
        DOM.greetingText.textContent = this.userName ? `${greeting}, ${this.userName}!` : greeting;
        
        // Update date
        const dateOptions = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        DOM.dateDisplay.textContent = now.toLocaleDateString(undefined, dateOptions);
        
        // Update time
        DOM.timeDisplay.textContent = now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    }
    
    getGreeting(date) {
        const hour = date.getHours();
        
        if (hour >= 5 && hour < 12) {
            return 'Good Morning';
        } else if (hour >= 12 && hour < 17) {
            return 'Good Afternoon';
        } else {
            return 'Good Evening';
        }
    }
}

// Application initialization
document.addEventListener('DOMContentLoaded', () => {
    initDOM();
    
    // Initialize Storage Manager
    const storage = new StorageManager();
    
    // Initialize Theme Manager
    const themeManager = new ThemeManager(storage);
    themeManager.init();
    
    // Initialize Greeting Module
    const greetingModule = new GreetingModule(storage);
    greetingModule.init();
    
    // Initialize To-Do List Module
    const todoModule = new ToDoListModule(storage);
    todoModule.init();
    
    // Initialize Quick Links Module
    const linksModule = new QuickLinksModule(storage);
    linksModule.init();
    
    console.log('Productivity Dashboard initialized');
});
