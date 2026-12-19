const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'ads.db'), (err) => {
  if (err) console.error('Ошибка подключения к БД:', err.message);
  else console.log('Подключено к SQLite');
});

db.run('PRAGMA foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS ads (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    title       TEXT    NOT NULL,
    description TEXT    NOT NULL,
    price       REAL    NOT NULL CHECK (price >= 0),
    category    TEXT    NOT NULL CHECK (category IN
                  ('electronics','clothing','books','furniture','vehicles','other')),
    status      TEXT    NOT NULL DEFAULT 'active' CHECK (status IN
                  ('active','sold','archived'))
    );
`, (err) => {
  if (err) console.error('Ошибка создания таблицы:', err.message);
  else console.log('Таблица ads готова');
});

module.exports = db;