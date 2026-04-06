/**
 * In-memory хранилище пользователей.
 * В реальном проекте замените на базу данных (PostgreSQL, MongoDB и т.д.)
 */
const users = [];
let nextId = 1;

const userStore = {
  /**
   * Создать нового пользователя.
   * @param {Object} data - { username, email, passwordHash }
   * @returns {Object} созданный пользователь (без хэша пароля)
   */
  create({ username, email, passwordHash }) {
    const user = {
      id: nextId++,
      username,
      email,
      passwordHash,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    return this._safeUser(user);
  },

  /**
   * Найти пользователя по email.
   * @param {string} email
   * @returns {Object|null}
   */
  findByEmail(email) {
    return users.find(u => u.email === email) || null;
  },

  /**
   * Найти пользователя по username.
   * @param {string} username
   * @returns {Object|null}
   */
  findByUsername(username) {
    return users.find(u => u.username === username) || null;
  },

  /**
   * Найти по username или email (для логина через один поле "login").
   * @param {string} login
   * @returns {Object|null}
   */
  findByLogin(login) {
    return users.find(u => u.username === login || u.email === login) || null;
  },

  /**
   * Найти по id.
   * @param {number} id
   * @returns {Object|null}
   */
  findById(id) {
    const user = users.find(u => u.id === id) || null;
    return user ? this._safeUser(user) : null;
  },

  /**
   * Вернуть пользователя без passwordHash.
   */
  _safeUser(user) {
    const { passwordHash, ...safe } = user;
    return safe;
  },
};

module.exports = userStore;
