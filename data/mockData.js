const { nanoid } = require('nanoid');

let products = [
    { id: nanoid(6), title: 'Шоколадка "Алёнка"', category: 'Еда', description: 'Молочный шоколад, 90г', price: 100, stock: 50 },
    { id: nanoid(6), title: 'Печенье "Юбилейное"', category: 'Еда', description: 'Традиционное печенье', price: 80, stock: 120 },
    { id: nanoid(6), title: 'Вода "Святой Источник"', category: 'Напитки', description: 'Негазированная, 1.5л', price: 60, stock: 200 },
    { id: nanoid(6), title: 'Кола "Добрый"', category: 'Напитки', description: 'Сильногазированный напиток, 1л', price: 90, stock: 80 },
    { id: nanoid(6), title: 'Чипсы Lay\'s', category: 'Снеки', description: 'Со вкусом краба, 150г', price: 150, stock: 40 },
    { id: nanoid(6), title: 'Сок "Rich"', category: 'Напитки', description: 'Яблочный, 1л', price: 180, stock: 30 },
    { id: nanoid(6), title: 'Чай "Greenfield"', category: 'Бакалея', description: 'Черный чай, 100 пакетиков', price: 350, stock: 15 },
    { id: nanoid(6), title: 'Кофе "Jacobs"', category: 'Бакалея', description: 'Растворимый, 190г', price: 450, stock: 25 },
    { id: nanoid(6), title: 'Мармелад "Харибо"', category: 'Снеки', description: 'Золотые мишки, 100г', price: 120, stock: 60 },
    { id: nanoid(6), title: 'Батончик "Snickers"', category: 'Еда', description: 'С лесным орехом, 50г', price: 70, stock: 100 },
];

let users = [
    { id: nanoid(6), email: '1@mail.ru', first_name: 'Андрей', last_name: 'Иванов', passwordHash: '123456' },
    { id: nanoid(6), email: '2@mail.ru', first_name: 'Ольга', last_name: 'Петрова', passwordHash: '123456' },
    { id: nanoid(6), email: '3@mail.ru', first_name: 'Павел', last_name: 'Сидоров', passwordHash: '123456' },
];

module.exports = {
    products,
    users
};

const refreshTokens = new Set();

module.exports = {
    products,
    users,
    refreshTokens
};