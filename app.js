const express = require('express');
const { nanoid } = require('nanoid');
const cors = require('cors'); 
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const port = 3000;

app.use(cors({
    origin: "http://localhost:3001",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));

app.use(express.json());

app.use((req, res, next) => {
    res.on('finish', () => {
        console.log(`[${new Date().toISOString()}] [${req.method}] ${res.statusCode} ${req.path}`);
        if (req.method === 'POST' || req.method === 'PATCH') {
            console.log('Body:', req.body);
        }
    });
    next();
});

let catalogs = [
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

const swaggerOptions = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API магазина',
            version: '1.0.0',
            description: 'API для управления каталогом товаров магазина'
        },
        servers: [
            {
                url: `http://localhost:${port}`,
                description: 'локальный сервер'
            },
        ],
    },
    apis: ['app.js']
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get('/', (req, res) => {
    res.send('Главная страница API магазина');
});

/**
 * @swagger
 * components:
 *   schemas:
 *     Catalog:
 *       type: object
 *       required:
 *         - title
 *         - category
 *         - description
 *         - price
 *         - stock
 *       properties:
 *         id:
 *           type: string
 *           description: Уникальный идентификатор товара
 *         title:
 *           type: string
 *           description: Название товара
 *         category:
 *           type: string
 *           description: Категория товара
 *         description:
 *           type: string
 *           description: Описание товара
 *         price:
 *           type: number
 *           description: Цена товара
 *         stock:
 *           type: number
 *           description: Количество товара на складе
 */

/**
 * @swagger
 * /api/catalogs:
 *   get:
 *     summary: Получение списка всех товаров
 *     tags: [catalogs]
 *     responses:
 *       '200':
 *         description: Успешный запрос
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Catalog'
 */
app.get('/api/catalogs', (req, res) => {
    res.json(catalogs);
});

/**
 * @swagger
 * /api/catalogs/{id}:
 *   get:
 *     summary: Получение товара по ID
 *     tags: [catalogs]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Уникальный идентификатор товара
 *     responses:
 *       '200':
 *         description: Успешный запрос
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Catalog'
 *       '404':
 *         description: Товар не найден
 */
app.get('/api/catalogs/:id', (req, res) => {
    const catalog = catalogs.find(u => u.id === req.params.id);
    if (!catalog) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    res.json(catalog);
});

/**
 * @swagger
 * /api/catalogs:
 *   post:
 *     summary: Добавление нового товара в каталог
 *     tags: [catalogs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - category
 *               - description
 *               - price
 *               - stock
 *             properties:
 *               title:
 *                 type: string
 *                 description: Название товара
 *               category:
 *                 type: string
 *                 description: Категория товара
 *               description:
 *                 type: string
 *                 description: Описание товара
 *               price:
 *                 type: number
 *                 description: Цена товара
 *               stock:
 *                 type: number
 *                 description: Количество товара на складе
 *     responses:
 *       '201':
 *         description: Товар успешно добавлен
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Catalog'
 *       '400':
 *         description: Некорректные данные запроса
 */
app.post('/api/catalogs', (req, res) => {
    let items = req.body;
    if (!Array.isArray(items)) {
        items = [items];
    }

    const resultList = []; 

    items.forEach(item => {
        const newCatalog = {
            id: nanoid(6), 
            title: item.title || 'Без названия',
            category: item.category || 'Без категории',
            description: item.description || '',
            price: Number(item.price) || 0,
            stock: Number(item.stock) || 0
        };
        catalogs.push(newCatalog);  
        resultList.push(newCatalog);    
    });

    res.status(201).json(Array.isArray(req.body) ? resultList : resultList[0]); 
});

/**
 * @swagger
 * /api/catalogs/{id}:
 *   patch:
 *     summary: Обновление данных о товаре
 *     tags: [catalogs]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Уникальный идентификатор товара
 *     requestBody:
 *       required: true
 *       description: Данные для обновления товара
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *                 description: Название товара
 *               category:
 *                 type: string
 *                 description: Категория товара
 *               description:
 *                 type: string
 *                 description: Описание товара
 *               price:
 *                 type: number
 *                 description: Цена товара
 *               stock:
 *                 type: number
 *                 description: Количество товара на складе
 *     responses:
 *       '200':
 *         description: Товар обновлен успешно
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Catalog'
 *       '400':
 *         description: Некорректные данные запроса
 *       '404':
 *         description: Товар не найден
 */
app.patch('/api/catalogs/:id', (req, res) => {
    const catalog = catalogs.find(u => u.id === req.params.id);
    if (!catalog) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    
    const { title, category, description, price, stock } = req.body;
    
    if (title !== undefined) catalog.title = title;
    if (category !== undefined) catalog.category = category;
    if (description !== undefined) catalog.description = description;
    if (price !== undefined) catalog.price = Number(price);
    if (stock !== undefined) catalog.stock = Number(stock);
    
    res.json(catalog);
});

/**
 * @swagger
 * /api/catalogs/{id}:
 *   delete:
 *     summary: Удаление товара
 *     tags: [catalogs]
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Уникальный идентификатор товара
 *     responses:
 *       '204':
 *         description: Товар успешно удален
 *       '404':
 *         description: Товар не найден
 */
app.delete('/api/catalogs/:id', (req, res) => {
    const initialLength = catalogs.length;
    catalogs = catalogs.filter(u => u.id !== req.params.id);
    
    if (catalogs.length === initialLength) {
        return res.status(404).json({ error: 'Товар не найден' });
    }
    res.status(204).send(); 
});

app.listen(port, () => {
    console.log(`Сервер запущен на http://localhost:${port}`);
});