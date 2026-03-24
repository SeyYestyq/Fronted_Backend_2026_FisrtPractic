const express = require('express');
const { users } = require('../data/mockData');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

const router = express.Router();

router.get('/', authMiddleware, roleMiddleware(["admin"]), (req, res) => {
    // Не возвращаем пароли в реальности, но для мока сойдет
    const safeUsers = users.map(({ passwordHash, ...u }) => u);
    res.json(safeUsers);
});

router.get('/:id', authMiddleware, roleMiddleware(["admin"]), (req, res) => {
    const user = users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    const { passwordHash, ...safeUser } = user;
    res.json(safeUser);
});

router.put('/:id', authMiddleware, roleMiddleware(["admin"]), (req, res) => {
    const user = users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "Пользователь не найден" });
    
    const { first_name, last_name, role } = req.body;
    if (first_name) user.first_name = first_name;
    if (last_name) user.last_name = last_name;
    if (role) user.role = role;
    
    const { passwordHash, ...safeUser } = user;
    res.json(safeUser);
});

router.delete('/:id', authMiddleware, roleMiddleware(["admin"]), (req, res) => {
    const index = users.findIndex(u => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Пользователь не найден" });
    
    users.splice(index, 1);
    res.status(204).send();
});

module.exports = router;
