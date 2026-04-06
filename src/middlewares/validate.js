const { body, validationResult } = require('express-validator');

/**
 * Правила валидации для регистрации.
 * Проверяем: username, email, password.
 */
const registerValidationRules = [
  body('username')
    .trim()
    .notEmpty().withMessage('Имя пользователя обязательно.')
    .isLength({ min: 3, max: 30 }).withMessage('Имя пользователя: от 3 до 30 символов.')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Имя пользователя может содержать только буквы, цифры и _'),

  body('email')
    .trim()
    .notEmpty().withMessage('Email обязателен.')
    .isEmail().withMessage('Введите корректный email.')
    .normalizeEmail(),

  body('password')
    .notEmpty().withMessage('Пароль обязателен.')
    .isLength({ min: 6 }).withMessage('Пароль должен содержать минимум 6 символов.')
    .matches(/[A-Z]/).withMessage('Пароль должен содержать хотя бы одну заглавную букву.')
    .matches(/[0-9]/).withMessage('Пароль должен содержать хотя бы одну цифру.'),
];

/**
 * Правила валидации для входа.
 * Проверяем: login (username или email) и password.
 */
const loginValidationRules = [
  body('login')
    .trim()
    .notEmpty().withMessage('Введите имя пользователя или email.'),

  body('password')
    .notEmpty().withMessage('Пароль обязателен.'),
];

/**
 * Middleware: собирает ошибки валидации и возвращает их, если есть.
 * Иначе передаёт управление дальше.
 */
function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: 'Ошибка валидации.',
      details: errors.array().map(e => ({ field: e.path, message: e.msg })),
    });
  }
  next();
}

module.exports = { registerValidationRules, loginValidationRules, handleValidationErrors };
