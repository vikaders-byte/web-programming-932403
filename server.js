const express = require('express');
const path = require('path');
const app = express();
const PORT = 3000;

// Раздача статики из папки public
app.use(express.static(path.join(__dirname, 'public')));

// GET / — главная страница
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// GET /about — о себе
app.get('/about', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'about.html'));
});

// GET /api/timer — таймер обратного отсчёта
app.get('/api/timer', (req, res) => {
  const seconds = req.query.seconds;

  // Валидация: параметр должен быть передан
  if (seconds === undefined || seconds === '') {
    return res.status(400).json({ error: 'Параметр seconds не передан' });
  }

  const num = Number(seconds);

  // Валидация: должно быть положительным числом
  if (isNaN(num) || num <= 0 || !Number.isFinite(num)) {
    return res.status(400).json({ error: 'Параметр seconds должен быть положительным числом' });
  }

  const start = new Date();
  const end = new Date(start.getTime() + num * 1000);

  res.json({
    start: start.toISOString(),
    end: end.toISOString(),
    durationSeconds: num
  });
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});