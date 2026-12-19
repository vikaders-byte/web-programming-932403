const db = require('./db');

const ads = [
  { title: 'iPhone 12, 128 ГБ', description: 'Состояние отличное, комплект полный.', price: 35000, category: 'electronics', status: 'active' },
  { title: 'Диван угловой', description: 'Просторный, чехол съёмный. Самовывоз.', price: 22000, category: 'furniture', status: 'active' },
  { title: 'Учебник по Node.js', description: 'Второе издание, без пометок.', price: 900, category: 'books', status: 'sold' },
  { title: 'Куртка зимняя', description: 'Размер M, тёплая, ношена сезон.', price: 4500, category: 'clothing', status: 'active' },
  { title: 'Велосипед горный', description: '26", 21 скорость, в архиве — продан.', price: 15000, category: 'vehicles', status: 'archived' },
  { title: 'Настольная игра', description: 'Полный набор, картон в идеале.', price: 1200, category: 'other', status: 'active' },
];

db.serialize(() => {
  db.run('DELETE FROM ads');
  db.run('DELETE FROM sqlite_sequence WHERE name = "ads"');
  const stmt = db.prepare(
    'INSERT INTO ads (title, description, price, category, status) VALUES (?, ?, ?, ?, ?)'
  );
  ads.forEach((a) => stmt.run(a.title, a.description, a.price, a.category, a.status));
  stmt.finalize((err) => {
    if (err) console.error(err);
    else console.log(`✅ Добавлено ${ads.length} объявлений`);
    db.close();
  });
});