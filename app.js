const contentDiv = document.getElementById('app-content');
const homeBtn = document.getElementById('home-btn');
const aboutBtn = document.getElementById('about-btn');

function setActiveButton(activeId) {
    [homeBtn, aboutBtn].forEach(btn => btn.classList.remove('active'));
    const btn = document.getElementById(activeId);
    if (btn) btn.classList.add('active');
}

const socket = io('http://localhost:3001');

// Функции для работы с push-подписками
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding).replace(/\-/g, '+').replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);
    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

async function subscribeToPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    try {
        const registration = await navigator.serviceWorker.ready;
        const subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array('BLYmegT5IVlMLImPBP7YKwWAhTEkew2JKA0H57uQ4mmGDUZUt-mH7-cIKDcoS0BvqSZi99OAqTp7nxxK86VZlsA')
        });
        await fetch('http://localhost:3001/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(subscription)
        });
        console.log('Подписка на push отправлена');
    } catch (err) {
        console.error('Ошибка подписки на push:', err);
    }
}

async function unsubscribeFromPush() {
    if (!('serviceWorker' in navigator) || !('PushManager' in window)) return;
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    if (subscription) {
        await fetch('http://localhost:3001/unsubscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ endpoint: subscription.endpoint })
        });
        await subscription.unsubscribe();
        console.log('Отписка выполнена');
    }
}

// Глобальные функции для заметок
window.loadNotes = function() {
    const list = document.getElementById('notes-list');
    if (!list) return;
    
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    list.innerHTML = notes.map((note, index) => {
        let reminderInfo = '';
        if (note.reminder) {
            const date = new Date(note.reminder);
            reminderInfo = `<div class="note-reminder">⏰ ${date.toLocaleString()}</div>`;
        }
        return `
        <li class="note-item">
            <span class="note-text">${note.text}${reminderInfo}</span>
            <button class="delete-btn" onclick="deleteNote(${index})" title="Удалить">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2M10 11v6M14 11v6"/></svg>
            </button>
        </li>
    `}).join('');
};

window.addNote = function(text, datetime) {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    const newNote = { id: Date.now(), text, reminder: datetime || null };
    notes.push(newNote);
    localStorage.setItem('notes', JSON.stringify(notes));
    window.loadNotes();

    // Отправляем событие на сервер
    if (datetime) {
        socket.emit('newReminder', { id: newNote.id, text, reminderTime: datetime });
    } else {
        socket.emit('newTask', { text, timestamp: Date.now() });
    }
};

socket.on('taskAdded', (task) => {
    console.log('Задача от другого клиента:', task);
    const notification = document.createElement('div');
    notification.className = 'ws-toast';
    notification.textContent = `Новая задача: ${task.text}`;
    document.body.appendChild(notification);
    setTimeout(() => notification.remove(), 3000);
});

socket.on('reminderFired', (reminder) => {
    console.log('Сработало напоминание:', reminder);
    
    const toast = document.createElement('div');
    toast.className = 'toast-notification';
    
    toast.innerHTML = `
        <div class="toast-title">⏰ Напоминание!</div>
        <div class="toast-body">${reminder.text}</div>
        <div class="toast-actions">
            <button id="snooze-btn-${reminder.id}" class="btn-warning">Отложить (5м)</button>
            <button id="close-btn-${reminder.id}" class="btn-ghost">Ок</button>
        </div>
    `;
    
    document.body.appendChild(toast);
    
    document.getElementById(`snooze-btn-${reminder.id}`).addEventListener('click', async () => {
        try {
            await fetch(`http://localhost:3001/snooze?reminderId=${reminder.id}`, { method: 'POST' });
            console.log('Напоминание отложено на 5 минут!');
            toast.remove();
        } catch (err) {
            console.error('Ошибка откладывания:', err);
            alert('Не удалось отложить задачу');
        }
    });

    document.getElementById(`close-btn-${reminder.id}`).addEventListener('click', () => {
        toast.remove();
    });
    
    setTimeout(() => toast.remove(), 10 * 60 * 1000);
});

socket.on('snoozed', ({ id, newTime }) => {
    console.log(`Напоминание ${id} было отложено до ${new Date(newTime).toLocaleString()}`);
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    const noteIndex = notes.findIndex(n => n.id === id);
    if (noteIndex !== -1) {
        notes[noteIndex].reminder = newTime;
        localStorage.setItem('notes', JSON.stringify(notes));
        window.loadNotes();
    }
});

window.deleteNote = function(index) {
    const notes = JSON.parse(localStorage.getItem('notes') || '[]');
    notes.splice(index, 1);
    localStorage.setItem('notes', JSON.stringify(notes));
    window.loadNotes();
};

async function loadContent(page) {
    try {
        const response = await fetch(`./content/${page}.html`);
        if (!response.ok) throw new Error('Ошибка загрузки');
        const html = await response.text();
        contentDiv.innerHTML = html;

        if (page === 'home') {
            initHomeEvents();
        }
    } catch (err) {
        contentDiv.innerHTML = `<div class="form-card" style="text-align:center;"><p style="color:var(--danger)">Ошибка загрузки страницы. Возможно, вы оффлайн.</p></div>`;
    }
}

function initHomeEvents() {
    const form = document.getElementById('note-form');
    const input = document.getElementById('note-input');
    
    const reminderForm = document.getElementById('reminder-form');
    const reminderText = document.getElementById('reminder-text');
    const reminderTime = document.getElementById('reminder-time');

    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (text) {
                window.addNote(text, null);
                input.value = '';
            }
        });
    }

    if (reminderForm) {
        reminderForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = reminderText.value.trim();
            const datetime = reminderTime.value;
            if (text && datetime) {
                const timestamp = new Date(datetime).getTime();
                if (timestamp > Date.now()) {
                    window.addNote(text, timestamp);
                    reminderText.value = '';
                    reminderTime.value = '';
                } else {
                    alert('Дата напоминания должна быть в будущем');
                }
            }
        });
    }

    window.loadNotes();
}

homeBtn.addEventListener('click', () => {
    setActiveButton('home-btn');
    loadContent('home');
});

aboutBtn.addEventListener('click', () => {
    setActiveButton('about-btn');
    loadContent('about');
});

// Мониторинг статуса
function updateOnlineStatus() {
    const statusIndicator = document.getElementById('status-indicator');
    if (!statusIndicator) return;
    
    if (navigator.onLine) {
        statusIndicator.textContent = 'ОНЛАЙН';
        statusIndicator.className = 'status-pill online';
    } else {
        statusIndicator.textContent = 'ОФФЛАЙН';
        statusIndicator.className = 'status-pill offline';
    }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

// Старт
updateOnlineStatus();
loadContent('home');

// Регистрация SW и управление Push
if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
        try {
            const reg = await navigator.serviceWorker.register('sw.js');
            console.log('SW зарегистрирован');

            const enableBtn = document.getElementById('enable-push');
            const disableBtn = document.getElementById('disable-push');

            if (enableBtn && disableBtn) {
                const subscription = await reg.pushManager.getSubscription();
                if (subscription) {
                    enableBtn.style.display = 'none';
                    disableBtn.style.display = 'inline-block';
                }

                enableBtn.addEventListener('click', async () => {
                    console.log('Нажата кнопка: Включить уведомления');
                    if (Notification.permission === 'denied') {
                        alert('Уведомления запрещены. Разрешите их в настройках браузера.');
                        return;
                    }
                    if (Notification.permission === 'default') {
                        const permission = await Notification.requestPermission();
                        if (permission !== 'granted') {
                            alert('Необходимо разрешить уведомления.');
                            return;
                        }
                    }
                    await subscribeToPush();
                    enableBtn.style.display = 'none';
                    disableBtn.style.display = 'inline-block';
                });

                disableBtn.addEventListener('click', async () => {
                    console.log('Нажата кнопка: Отключить уведомления');
                    await unsubscribeFromPush();
                    disableBtn.style.display = 'none';
                    enableBtn.style.display = 'inline-block';
                });
            }
        } catch (err) {
            console.error('Ошибка регистрации SW:', err);
        }
    });
}
