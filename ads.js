const db = require('./db');

const CATEGORIES = ['electronics', 'clothing', 'books', 'furniture', 'vehicles', 'other'];
const STATUSES   = ['active', 'sold', 'archived'];

// --- промис-обёртки над sqlite3 (коллбэки -> async/await) ---
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) { err ? reject(err) : resolve(this); });
  });
}
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => { err ? reject(err) : resolve(row); });
  });
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => { err ? reject(err) : resolve(rows); });
  });
}

// --- валидация данных объявления ---
function validateAd({ title, description, price, category, status }) {
  if (!title || typeof title !== 'string' || !title.trim()) {
    const e = new Error('Поле "title" обязательно'); e.status = 400; throw e;
  }
  if (!description || typeof description !== 'string' || !description.trim()) {
    const e = new Error('Поле "description" обязательно'); e.status = 400; throw e;
  }
  const numPrice = Number(price);
  if (!Number.isFinite(numPrice) || numPrice < 0) {
    const e = new Error('Цена должна быть числом >= 0'); e.status = 400; throw e;
  }
  if (!CATEGORIES.includes(category)) {
    const e = new Error(`Недопустимая категория: ${category}`); e.status = 400; throw e;
  }
  if (!STATUSES.includes(status)) {
    const e = new Error(`Недопустимый статус: ${status}`); e.status = 400; throw e;
  }
  return {
    title: title.trim(),
    description: description.trim(),
    price: numPrice,
    category,
    status,
  };
}

/**
 * GET /api/ads — список с фильтрацией и поиском
 */
async function getAds({ category, status, minPrice, maxPrice, search } = {}) {
  const where = [];
  const params = [];

  if (category) { where.push('category = ?'); params.push(category); }
  if (status)   { where.push('status = ?');   params.push(status); }
  if (minPrice !== undefined && minPrice !== '') {
    where.push('price >= ?'); params.push(Number(minPrice));
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    where.push('price <= ?'); params.push(Number(maxPrice));
  }
  if (search) {
    where.push('title LIKE ?'); params.push(`%${search}%`);
  }

  let sql = 'SELECT * FROM ads';
  if (where.length) sql += ' WHERE ' + where.join(' AND ');
  sql += ' ORDER BY id DESC';

  return await all(sql, params);
}

async function getAdById(id) {
  return await get('SELECT * FROM ads WHERE id = ?', [id]);
}

async function createAd(data) {
  const clean = validateAd(data);
  const res = await run(
    `INSERT INTO ads (title, description, price, category, status)
     VALUES (?, ?, ?, ?, ?)`,
    [clean.title, clean.description, clean.price, clean.category, clean.status]
  );
  return await getAdById(res.lastID);
}

async function updateAd(id, data) {
  const existing = await getAdById(id);
  if (!existing) return null;

  // при частичном обновлении подставляем старые значения
  const merged = {
    title:       data.title       ?? existing.title,
    description: data.description ?? existing.description,
    price:       data.price       ?? existing.price,
    category:    data.category    ?? existing.category,
    status:      data.status      ?? existing.status,
  };
  const clean = validateAd(merged);

  await run(
    `UPDATE ads SET title = ?, description = ?, price = ?, category = ?, status = ?
     WHERE id = ?`,
    [clean.title, clean.description, clean.price, clean.category, clean.status, id]
  );
  return await getAdById(id);
}

async function deleteAd(id) {
  const res = await run('DELETE FROM ads WHERE id = ?', [id]);
  return res.changes > 0;
}

module.exports = { getAds, getAdById, createAd, updateAd, deleteAd };