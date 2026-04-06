const { Router } = require('express');
const { register, login, me } = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/auth');
const {
  registerValidationRules,
  loginValidationRules,
  handleValidationErrors,
} = require('../middlewares/validate');

const router = Router();

/**
 * POST /auth/register
 * Цепочка middlewares:
 *   1. registerValidationRules — проверяет тело запроса
 *   2. handleValidationErrors  — возвращает ошибки, если валидация провалена
 *   3. register                — создаёт пользователя и выдаёт токен
 */
router.post('/register', registerValidationRules, handleValidationErrors, register);

/**
 * POST /auth/login
 * Цепочка middlewares:
 *   1. loginValidationRules   — проверяет наличие login и password
 *   2. handleValidationErrors — возвращает ошибки, если поля пустые
 *   3. login                  — проверяет пользователя и пароль, выдаёт токен
 */
router.post('/login', loginValidationRules, handleValidationErrors, login);

/**
 * GET /auth/me
 * Защищённый маршрут — требует валидный JWT в заголовке Authorization.
 *   1. authMiddleware — проверяет токен
 *   2. me             — возвращает данные текущего пользователя
 */
router.get('/me', authMiddleware, me);

module.exports = router;
