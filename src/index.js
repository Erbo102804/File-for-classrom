const express = require('express');
const authRouter = require('./routes/auth');
const { authMiddleware } = require('./middlewares/auth');

const app = express();
const PORT = process.env.PORT || 3000;

// Парсинг JSON тела запросов
app.use(express.json());

// Маршруты аутентификации (регистрация, вход, профиль)
app.use('/auth', authRouter);

// Пример защищённого маршрута — доступен только авторизованным пользователям
app.get('/protected', authMiddleware, (req, res) => {
  res.json({
    message: `Привет, ${req.user.username}! Это защищённый маршрут.`,
    user: req.user,
  });
});

// 404 для неизвестных маршрутов
app.use((req, res) => {
  res.status(404).json({ error: 'Маршрут не найден.' });
});

// Глобальный обработчик ошибок
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Внутренняя ошибка сервера.' });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен на порту ${PORT}`);
  console.log('Доступные маршруты:');
  console.log('  POST /auth/register  — регистрация');
  console.log('  POST /auth/login     — вход');
  console.log('  GET  /auth/me        — профиль (требует JWT)');
  console.log('  GET  /protected      — защищённый маршрут (требует JWT)');
});

module.exports = app;
