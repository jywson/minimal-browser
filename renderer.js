const { ipcRenderer } = require('electron');
const urlInput = document.getElementById('url-input');
const backBtn = document.getElementById('back');
const forwardBtn = document.getElementById('forward');
const reloadBtn = document.getElementById('reload');
const goBtn = document.getElementById('go');
const minimizeBtn = document.getElementById('minimize');
const maximizeBtn = document.getElementById('maximize');
const closeBtn = document.getElementById('close');
const themeToggle = document.getElementById('theme-toggle');
const startPage = document.getElementById('start-page');
const startSearch = document.getElementById('start-search');
const startGoBtn = document.getElementById('start-go');
const tabsList = document.getElementById('tabs-list');
const newTabBtn = document.getElementById('new-tab-btn');
const webviewsContainer = document.getElementById('webviews-container');

// Управление вкладками
let tabs = [];
let activeTabId = null;
let tabIdCounter = 0;

// Управление темой
function getSavedTheme() {
    return localStorage.getItem('theme') || 'system';
}

function setTheme(theme) {
    const body = document.body;
    body.classList.remove('light-theme', 'dark-theme');
    
    if (theme === 'light') {
        body.classList.add('light-theme');
        themeToggle.textContent = '☀';
    } else if (theme === 'dark') {
        body.classList.add('dark-theme');
        themeToggle.textContent = '🌙';
    } else {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        if (prefersDark) {
            body.classList.add('dark-theme');
            themeToggle.textContent = '🌙';
        } else {
            body.classList.add('light-theme');
            themeToggle.textContent = '☀';
        }
    }
    
    localStorage.setItem('theme', theme);
}

function toggleTheme() {
    const currentTheme = getSavedTheme();
    let newTheme;
    
    if (currentTheme === 'system') {
        const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
        newTheme = prefersDark ? 'light' : 'dark';
    } else if (currentTheme === 'light') {
        newTheme = 'dark';
    } else {
        newTheme = 'light';
    }
    
    setTheme(newTheme);
}

setTheme(getSavedTheme());

window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
    if (getSavedTheme() === 'system') {
        setTheme('system');
    }
});

themeToggle.addEventListener('click', toggleTheme);

// Функции для работы с вкладками
function getActiveTab() {
    return tabs.find(tab => tab.id === activeTabId);
}

function getActiveWebview() {
    const activeTab = getActiveTab();
    return activeTab ? activeTab.webview : null;
}

function isStartPage(url) {
    return !url || url === 'about:blank' || url.startsWith('about:');
}

function createTab(url = 'about:blank') {
    const tabId = tabIdCounter++;
    const webview = document.createElement('webview');
    webview.id = `webview-${tabId}`;
    webview.className = 'tab-webview';
    webview.src = url;
    webview.allowpopups = true;
    
    const tab = {
        id: tabId,
        webview: webview,
        url: url,
        title: 'Новая вкладка'
    };
    
    tabs.push(tab);
    webviewsContainer.appendChild(webview);
    
    const tabElement = document.createElement('div');
    tabElement.className = 'tab';
    tabElement.dataset.tabId = tabId;
    
    const titleElement = document.createElement('span');
    titleElement.className = 'tab-title';
    titleElement.textContent = tab.title;
    
    const closeBtn = document.createElement('button');
    closeBtn.className = 'tab-close';
    closeBtn.textContent = '×';
    closeBtn.onclick = (e) => {
        e.stopPropagation();
        closeTab(tabId);
    };
    
    tabElement.appendChild(titleElement);
    tabElement.appendChild(closeBtn);
    tabElement.onclick = () => switchTab(tabId);
    
    tabsList.appendChild(tabElement);
    tab.element = tabElement;
    tab.titleElement = titleElement;
    
    setupWebviewListeners(tab);
    
    return tab;
}

function closeTab(tabId) {
    if (tabs.length <= 1) {
        return;
    }
    
    const tabIndex = tabs.findIndex(t => t.id === tabId);
    if (tabIndex === -1) return;
    
    const tab = tabs[tabIndex];
    tab.webview.remove();
    tab.element.remove();
    tabs.splice(tabIndex, 1);
    
    if (activeTabId === tabId) {
        const newActiveIndex = Math.min(tabIndex, tabs.length - 1);
        switchTab(tabs[newActiveIndex].id);
    }
}

function switchTab(tabId) {
    const tab = tabs.find(t => t.id === tabId);
    if (!tab) return;
    
    activeTabId = tabId;
    
    tabs.forEach(t => {
        t.element.classList.remove('active');
        t.webview.classList.remove('active');
    });
    
    tab.element.classList.add('active');
    tab.webview.classList.add('active');
    
    updateUI();
}

function updateUI() {
    const activeTab = getActiveTab();
    if (!activeTab) return;
    
    const webview = activeTab.webview;
    urlInput.value = activeTab.url;
    
    if (isStartPage(activeTab.url)) {
        showStartPage();
    } else {
        hideStartPage();
    }
    
    updateNavButtons();
}

function showStartPage() {
    startPage.classList.remove('hidden');
}

function hideStartPage() {
    startPage.classList.add('hidden');
}

function updateNavButtons() {
    const webview = getActiveWebview();
    if (!webview) {
        backBtn.disabled = true;
        forwardBtn.disabled = true;
        return;
    }
    
    backBtn.disabled = !webview.canGoBack();
    forwardBtn.disabled = !webview.canGoForward();
}

function setupWebviewListeners(tab) {
    const webview = tab.webview;
    
    webview.addEventListener('dom-ready', () => {
        const src = webview.getAttribute('src') || 'about:blank';
        tab.url = src;
        updateUI();
    });
    
    webview.addEventListener('did-navigate', (e) => {
        tab.url = e.url;
        updateUI();
    });
    
    webview.addEventListener('did-navigate-in-page', (e) => {
        tab.url = e.url;
        updateUI();
    });
    
    webview.addEventListener('page-title-updated', (e) => {
        tab.title = e.title || 'Новая вкладка';
        tab.titleElement.textContent = tab.title;
    });
    
    webview.addEventListener('did-start-loading', () => {
        if (isStartPage(tab.url)) {
            showStartPage();
        }
    });
}

// Навигация
backBtn.addEventListener('click', () => {
    const webview = getActiveWebview();
    if (webview && webview.canGoBack()) {
        webview.goBack();
        hideStartPage();
    }
});

forwardBtn.addEventListener('click', () => {
    const webview = getActiveWebview();
    if (webview && webview.canGoForward()) {
        webview.goForward();
        hideStartPage();
    }
});

reloadBtn.addEventListener('click', () => {
    const activeTab = getActiveTab();
    if (!activeTab) return;
    
    if (isStartPage(activeTab.url)) {
        showStartPage();
    } else {
        const webview = activeTab.webview;
        webview.reload();
    }
});

// Функция для проверки наличия кириллицы
function hasCyrillic(text) {
    return /[а-яёА-ЯЁ]/.test(text);
}

// Функция для нормализации ввода (адрес или поиск)
function normalizeInput(input) {
    input = input.trim();
    if (!input) return null;
    
    if (input.startsWith('http://') || input.startsWith('https://')) {
        return input;
    }
    
    if (input.startsWith('file://') || input.startsWith('about:')) {
        return input;
    }
    
    const ipPattern = /^(\d{1,3}\.){3}\d{1,3}(:\d+)?$/;
    if (ipPattern.test(input)) {
        return 'http://' + input;
    }
    
    if (input.toLowerCase().startsWith('localhost')) {
        return 'http://' + input;
    }
    
    if (input.includes(' ')) {
        const query = encodeURIComponent(input);
        return 'https://www.google.com/search?q=' + query;
    }
    
    if (hasCyrillic(input)) {
        const query = encodeURIComponent(input);
        return 'https://www.google.com/search?q=' + query;
    }
    
    if (!input.includes('.')) {
        const query = encodeURIComponent(input);
        return 'https://www.google.com/search?q=' + query;
    }
    
    const domainPattern = /^[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(\.[a-zA-Z0-9]([a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*(\.[a-zA-Z]{2,})(:\d+)?(\/.*)?$/;
    if (domainPattern.test(input)) {
        return 'https://' + input;
    }
    
    const query = encodeURIComponent(input);
    return 'https://www.google.com/search?q=' + query;
}

// Переход по адресу
function navigate() {
    const url = normalizeInput(urlInput.value);
    if (!url) return;
    
    const activeTab = getActiveTab();
    if (!activeTab) return;
    
    activeTab.url = url;
    activeTab.webview.src = url;
    hideStartPage();
}

// Навигация со стартовой страницы
function navigateFromStart() {
    const url = normalizeInput(startSearch.value);
    if (!url) return;
    
    const activeTab = getActiveTab();
    if (!activeTab) return;
    
    activeTab.url = url;
    activeTab.webview.src = url;
    urlInput.value = url;
    hideStartPage();
}

goBtn.addEventListener('click', navigate);

urlInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        navigate();
    }
});

startSearch.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        navigateFromStart();
    }
});

startGoBtn.addEventListener('click', navigateFromStart);

// Новая вкладка
newTabBtn.addEventListener('click', () => {
    const newTab = createTab('about:blank');
    switchTab(newTab.id);
    showStartPage();
    startSearch.focus();
});

// Управление окном
minimizeBtn.addEventListener('click', () => {
    ipcRenderer.send('window-minimize');
});

maximizeBtn.addEventListener('click', () => {
    ipcRenderer.send('window-maximize');
});

closeBtn.addEventListener('click', () => {
    ipcRenderer.send('window-close');
});

// Создаём первую вкладку
const firstTab = createTab('about:blank');
switchTab(firstTab.id);
showStartPage();
