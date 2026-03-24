const express = require('express');
const { nanoid } = require('nanoid');
const jwt = require('jsonwebtoken');
const { JWT_SECRET, REFRESH_SECRET, ACCESS_EXPIRES_IN, REFRESH_EXPIRES_IN } = require('../config');
const { hashPassword, verifyPassword } = require('../utils/crypto');
const { users, refreshTokens } = require('../data/mockData');
const authMiddleware = require('../middlewares/authMiddleware');

const router = express.Router();

function generateAccessToken(user) {
    return jwt.sign(
        {
            sub: user.id,
            email: user.email,
            role: user.role
        },
        JWT_SECRET,
        {
            expiresIn: ACCESS_EXPIRES_IN
        }
    );
}
function generateRefreshToken(user) {
    return jwt.sign(
        {
            sub: user.id,
            email: user.email,
            role: user.role
        },
        REFRESH_SECRET,
        {
            expiresIn: REFRESH_EXPIRES_IN
        }
    )
}

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     description: Создает нового пользователя с хешированным паролем
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - first_name
 *               - last_name
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: [EMAIL_ADDRESS]
 *               first_name:
 *                 type: string
 *                 example: Иван
 *               last_name:
 *                 type: string
 *                 example: Иванов
 *               password:
 *                 type: string
 *                 example: qwerty123
 *     responses:
 *       201:
 *         description: Пользователь успешно создан
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 id:
 *                   type: string
 *                   example: ab12cd
 *                 username:
 *                   type: string
 *                   example: ivan
 *                 age:
 *                   type: integer
 *                   example: 20
 *                 passwordHash:
 *                   type: string
 *                   example: $2b$10$kO6Hq7ZKfV4cPzGm8u7mEuR7r4Xx2p9mP0q3t1yZbCq9Lh5a8b1QW
 *       400:
 *         description: Некорректные данные
 */
router.post('/register', async (req, res) => {
    const { email, first_name, last_name, password } = req.body;

    const fname = first_name || req.body.firstName;
    const lname = last_name || req.body.lastName;

    if (!email || !fname || !lname || !password) {
        return res.status(400).json({ error: 'Неверные данные: необходимы email, first_name, last_name, и password' });
    }

    const userExists = users.some(user => user.email === email);
    if (userExists) {
        return res.status(400).json({ error: 'Пользователь с таким email уже существует' });
    }

    const newUser = {
        id: nanoid(6),
        email,
        first_name: fname,
        last_name: lname,
        passwordHash: await hashPassword(password),
        role: req.body.role || "user"
    };

    users.push(newUser);

    return res.status(201).json({
        id: newUser.id,
        email: newUser.email,
        first_name: newUser.first_name,
        last_name: newUser.last_name,
        message: 'Пользователь успешно зарегистрирован'
    });
});

router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ error: "Пожалуйста, введите email и password" });
    }

    const user = users.find(u => u.email === email);
    if (!user) {
        return res.status(404).json({ error: "Пользователь не найден" });
    }

    const isAuthenticated = await verifyPassword(password, user.passwordHash || user.password);

    if (isAuthenticated || user.passwordHash === password) {
        const accessToken = generateAccessToken(user);
        const refreshToken = generateRefreshToken(user);
        refreshTokens.add(refreshToken);


        res.status(200).json({ login: true, message: "Успешный вход в систему", accessToken, refreshToken });
    } else {
        res.status(401).json({ error: "Неверный пароль" });
    }

});

router.get('/me', authMiddleware, (req, res) => {
    const userId = req.user.sub;
    const user = users.find(u => u.id === userId);

    if (!user) {
        return res.status(404).json({ error: "User not found" });
    }

    res.json({
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
        role: user.role
    });
});
router.post('/refresh', (req, res) => {
    let refreshToken = req.headers['x-refresh-token'] || req.body.refreshToken;
    if (!refreshToken) {
        return res.status(400).json({ error: 'Токен не найден' });
    }

    if (!refreshTokens.has(refreshToken)) {
        return res.status(401).json({ error: 'Недействительный токен' });
    }

    try {
        const payload = jwt.verify(refreshToken, REFRESH_SECRET);
        const user = users.find(u => u.id === payload.sub);
        if (!user) {
            return res.status(401).json({ error: "Пользователь не найден" });
        }

        refreshTokens.delete(refreshToken);
        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user);
        refreshTokens.add(newRefreshToken);

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (err) {
        res.status(401).json({ error: "Недействительный токен" });
    }
});

module.exports = router;
