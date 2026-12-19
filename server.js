const express = require('express');
const path = require('path');
const { getAds, getAdById, createAd, updateAd, deleteAd } = require('./ads');

const app = express();
const PORT = 3030;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- страницы ---
app.get('/', (req, res) =>
  res.sendFile(path.join(__dirname, 'public', 'index.html')));

// --- API объявлений ---

// GET /api/ads?category=...&status=...&minPrice=...&maxPrice=...&search=...
app.get('/api/ads', async (req, res) => {
  try {
    const ads = await getAds(req.query);
    res.json(ads);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// GET /api/ads/:id
app.get('/api/ads/:id', async (req, res) => {
  try {
    const ad = await getAdById(Number(req.params.id));
    if (!ad) return res.status(404).json({ error: 'Объявление не найдено' });
    res.json(ad);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/ads
app.post('/api/ads', async (req, res) => {
  try {
    const ad = await createAd(req.body);
    res.status(201).json(ad);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// PUT /api/ads/:id
app.put('/api/ads/:id', async (req, res) => {
  try {
    const ad = await updateAd(Number(req.params.id), req.body);
    if (!ad) return res.status(404).json({ error: 'Объявление не найдено' });
    res.json(ad);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// DELETE /api/ads/:id
app.delete('/api/ads/:id', async (req, res) => {
  try {
    const ok = await deleteAd(Number(req.params.id));
    if (!ok) return res.status(404).json({ error: 'Объявление не найдено' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Сервер запущен: http://localhost:${PORT}`));