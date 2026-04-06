const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const userStore = require('../models/userStore');
const { JWT_SECRET } = require('../middlewares/auth');

const SALT_ROUNDS = 10;
const TOKEN_EXPIRES_IN = '24h';

/**
 * POST /auth/register
 * Кастомная регистрация: хэшируем пароль, сохраняем пользователя, возвращаем JWT.
 */
async function register(req, res) {
  const { username, email, password } = req.body;

  // Проверка уникальности username
  if (userStore.findByUsername(username)) {
    return res.status(409).json({ error: `Пользователь с именем "${username}" уже существует.` });
  }

  // Проверка уникальности email
  if (userStore.findByEmail(email)) {
    return res.status(409).json({ error: `Email "${email}" уже зарегистрирован.` });
  }

  // Хэшируем пароль
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // Создаём пользователя
  const user = userStore.create({ username, email, passwordHash });

  // Генерируем JWT
  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES_IN }
  );

  return res.status(201).json({
    message: 'Регистрация успешна.',
    user,
    token,
  });
}

/**
 * POST /auth/login
 * Авторизация: проверяем логин (username или email) и пароль, возвращаем JWT.
 */
async function login(req, res) {
  const { login, password } = req.body;

  // Ищем пользователя по username или email
  const user = userStore.findByLogin(login);
  if (!user) {
    return res.status(401).json({ error: 'Неверный логин или пароль.' });
  }

  // Сравниваем пароль с хэшем
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    return res.status(401).json({ error: 'Неверный логин или пароль.' });
  }

  // Генерируем JWT
  const token = jwt.sign(
    { id: user.id, username: user.username, email: user.email },
    JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES_IN }
  );

  return res.status(200).json({
    message: 'Авторизация успешна.',
    user: userStore.findById(user.id),
    token,
  });
}

/**
 * GET /auth/me
 * Защищённый маршрут: возвращает данные текущего пользователя из токена.
 */
function me(req, res) {
  const user = userStore.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ error: 'Пользователь не найден.' });
  }
  return res.status(200).json({ user });
}

module.exports = { register, login, me };
