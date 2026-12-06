const express = require('express');
const path = require('path');
const app = express();
const {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
} = require('./recipes');
const {
  getAllIngredients,
  getIngredientById,
  createIngredient,
  updateIngredient,
  deleteIngredient,
} = require('./recipe_ingredients');
const PORT = 3000;

// Раздача статики из папки public
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());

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


// GET /api/recipes?difficulty=hard
app.get('/api/recipes', async (req, res) => {
  try {
    const { difficulty } = req.query;
    const recipes = await getAllRecipes(difficulty);
    res.json(recipes);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// GET /api/recipes/:id
app.get('/api/recipes/:id', async (req, res) => {
  const recipe = await getRecipeById(Number(req.params.id));
  if (!recipe) return res.status(404).json({ error: 'Recipe not found' });
  res.json(recipe);
});

// POST /api/recipes
app.post('/api/recipes', async (req, res) => {
  try {
    const { name, difficulty, cooking_time_min, ingredients } = req.body;

    if (!name || !difficulty || cooking_time_min === undefined) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const recipe = await createRecipe({ name, difficulty, cooking_time_min, ingredients });
    res.status(201).json(recipe);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// PUT /api/recipes/:id
app.put('/api/recipes/:id', async (req, res) => {
  try {
    const recipe = await updateRecipe(Number(req.params.id), req.body);
    if (!recipe) return res.status(404).json({ error: 'Recipe not found' });
    res.json(recipe);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// DELETE /api/recipes/:id
app.delete('/api/recipes/:id', async (req, res) => {
  const deleted = await deleteRecipe(Number(req.params.id));
  if (!deleted) return res.status(404).json({ error: 'Recipe not found' });
  res.status(204).send();
});

// GET /api/ingredients?recipe_id=1 — все ингредиенты (опционально фильтр по рецепту)
app.get('/api/ingredients', async (req, res) => {
  try {
    const { recipe_id } = req.query;
    const ingredients = await getAllIngredients(recipe_id);
    res.json(ingredients);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// GET /api/ingredients/:id — один ингредиент
app.get('/api/ingredients/:id', async (req, res) => {
  try {
    const ingredient = await getIngredientById(Number(req.params.id));
    if (!ingredient) return res.status(404).json({ error: 'Ingredient not found' });
    res.json(ingredient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/recipes/:id/ingredients — добавить ингредиент к рецепту
app.post('/api/recipes/:id/ingredients', async (req, res) => {
  try {
    const { ingredient } = req.body;
    if (!ingredient) {
      return res.status(400).json({ error: 'Missing ingredient field' });
    }
    const result = await createIngredient(Number(req.params.id), ingredient);
    res.status(201).json(result);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// PUT /api/ingredients/:id — обновить ингредиент
app.put('/api/ingredients/:id', async (req, res) => {
  try {
    const updated = await updateIngredient(Number(req.params.id), req.body);
    if (!updated) return res.status(404).json({ error: 'Ingredient not found' });
    res.json(updated);
  } catch (err) {
    res.status(err.status || 500).json({ error: err.message });
  }
});

// DELETE /api/ingredients/:id — удалить ингредиент
app.delete('/api/ingredients/:id', async (req, res) => {
  try {
    const deleted = await deleteIngredient(Number(req.params.id));
    if (!deleted) return res.status(404).json({ error: 'Ingredient not found' });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Сервер запущен: http://localhost:${PORT}`);
});