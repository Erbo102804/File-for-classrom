const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-key-change-in-production';

/**
 * Middleware: проверяет JWT токен в заголовке Authorization.
 * Если токен валидный — добавляет данные пользователя в req.user и передаёт управление дальше.
 * Если нет — возвращает 401.
 */
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Токен отсутствует. Необходима авторизация.' });
  }

  // Ожидаем формат: "Bearer <token>"
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Неверный формат токена. Используйте: Bearer <token>' });
  }

  const token = parts[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Токен истёк. Войдите снова.' });
    }
    return res.status(401).json({ error: 'Недействительный токен.' });
  }
}

module.exports = { authMiddleware, JWT_SECRET };
