const express = require('express');
const http = require('http'); // Используем обычный HTTP вместо HTTPS
const socketIo = require('socket.io');
const webpush = require('web-push');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');

const vapidKeys = {
    publicKey: 'BLYmegT5IVlMLImPBP7YKwWAhTEkew2JKA0H57uQ4mmGDUZUt-mH7-cIKDcoS0BvqSZi99OAqTp7nxxK86VZlsA',
    privateKey: 'An2Ysc7-_Oe8z-706N1xcw8TBob_cVpeNMsIhqLVAUI'
};

webpush.setVapidDetails(
    'mailto:damir@example.com',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Раздаем статику
app.use(express.static(path.join(__dirname, './'))); 

let subscriptions = [];
const reminders = new Map();

// Перевел на обычный HTTP сервер для локальной работы без сертификатов
const server = http.createServer(app);
const io = socketIo(server, {
    cors: { origin: "*", methods: ["GET", "POST"] }
});

io.on('connection', (socket) => {
    console.log('Клиент подключён (HTTP):', socket.id);

    socket.on('newTask', (task) => {
        io.emit('taskAdded', task);

        const payload = JSON.stringify({
            title: 'Новая задача',
            body: task.text
        });

        subscriptions.forEach(sub => {
            webpush.sendNotification(sub, payload).catch(err => console.error('Push error:', err));
        });
    });

    socket.on('newReminder', (reminder) => {
        console.log('>>> Получено newReminder:', reminder);
        const { id, text, reminderTime } = reminder;
        const delay = reminderTime - Date.now();
        console.log(`>>> Задержка: ${delay}ms (${Math.round(delay/1000)} сек)`);
        if (delay <= 0) {
            console.log('>>> Задержка <= 0, пропускаем!');
            return;
        }

        // Сохраняем таймер
        const timeoutId = setTimeout(() => {
            console.log(`>>> ТАЙМЕР СРАБОТАЛ для напоминания id=${id}`);
            console.log(`>>> Количество подписок: ${subscriptions.length}`);
            // Отправляем push-уведомление всем подписанным клиентам
            const payload = JSON.stringify({
                title: '!!! Напоминание',
                body: text,
                reminderId: id
            });

            subscriptions.forEach((sub, i) => {
                console.log(`>>> Отправляю push подписке #${i}`);
                webpush.sendNotification(sub, payload)
                    .then(() => console.log(`>>> Push #${i} отправлен успешно!`))
                    .catch(err => console.error(`>>> Push #${i} ОШИБКА:`, err));
            });

            // Отправляем событие через WebSocket для показа уведомления в приложении
            io.emit('reminderFired', { id, text });

            // НЕ удаляем сразу — даём пользователю 10 минут на нажатие "Отложить"
            // Очищаем timeoutId чтобы знать, что таймер уже сработал
            reminders.set(id, { timeoutId: null, text, reminderTime });
            setTimeout(() => {
                // Автоочистка через 10 минут, если snooze не был нажат
                if (reminders.has(id) && reminders.get(id).timeoutId === null) {
                    reminders.delete(id);
                    console.log(`>>> Автоочистка напоминания id=${id}`);
                }
            }, 10 * 60 * 1000);
        }, delay);

        reminders.set(id, { timeoutId, text, reminderTime });
        console.log(`>>> Таймер установлен, всего напоминаний: ${reminders.size}`);
    });

    socket.on('disconnect', () => {
        console.log('Клиент отключён:', socket.id);
    });
});

app.post('/snooze', (req, res) => {
    const reminderId = parseInt(req.query.reminderId, 10);
    if (!reminderId || !reminders.has(reminderId)) {
        return res.status(404).json({ error: 'Reminder not found' });
    }

    const reminder = reminders.get(reminderId);
    // Отменяем предыдущий таймер
    clearTimeout(reminder.timeoutId);

    // Устанавливаем новый через 5 минут (300 000 мс)
    const newDelay = 5 * 60 * 1000;
    const newTimeoutId = setTimeout(() => {
        const payload = JSON.stringify({
            title: '!!! Напоминание',
            body: reminder.text,
            reminderId: reminderId
        });

        subscriptions.forEach((sub, i) => {
            webpush.sendNotification(sub, payload).catch(err => console.error(`>>> Push #${i} ОШИБКА:`, err));
        });

        // Отправляем событие через WebSocket, чтобы фронтенд снова показал уведомление
        io.emit('reminderFired', { id: reminderId, text: reminder.text });

        // Снова даём пользователю 10 минут на очередное "Отложить"
        reminders.set(reminderId, { timeoutId: null, text: reminder.text, reminderTime: Date.now() });
        setTimeout(() => {
            if (reminders.has(reminderId) && reminders.get(reminderId).timeoutId === null) {
                reminders.delete(reminderId);
                console.log(`>>> Автоочистка отложенного напоминания id=${reminderId}`);
            }
        }, 10 * 60 * 1000);
    }, newDelay);

    // Обновляем хранилище
    const newTime = Date.now() + newDelay;
    reminders.set(reminderId, {
        timeoutId: newTimeoutId,
        text: reminder.text,
        reminderTime: newTime
    });

    // Уведомляем клиентов (фронтенд) о сдвиге расписания, чтобы список обновился
    io.emit('snoozed', { id: reminderId, newTime });
    res.status(200).json({ message: 'Reminder snoozed for 5 minutes' });
});

app.post('/subscribe', (req, res) => {
    subscriptions.push(req.body);
    console.log(`>>> Подписка добавлена! Всего подписок: ${subscriptions.length}`);
    res.status(201).json({ message: 'Подписка сохранена' });
});

app.post('/unsubscribe', (req, res) => {
    const { endpoint } = req.body;
    subscriptions = subscriptions.filter(sub => sub.endpoint !== endpoint);
    res.status(200).json({ message: 'Подписка удалена' });
});

const PORT = 3001;
server.listen(PORT, () => {
    console.log(`HTTP сервер запущен на http://localhost:${PORT}`);
});
