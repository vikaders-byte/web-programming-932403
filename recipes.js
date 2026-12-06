const db = require('./db');

const VALID_DIFFICULTIES = ['easy', 'medium', 'hard'];

// Обёртка для db.run
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

// Обёртка для db.get
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

// Обёртка для db.all
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

// Получить все рецепты с фильтрацией и сортировкой
async function getAllRecipes(difficulty) {
  if (difficulty && !VALID_DIFFICULTIES.includes(difficulty)) {
    const err = new Error(`Unknown difficulty: ${difficulty}`);
    err.status = 400;
    throw err;
  }

  let sql = 'SELECT * FROM recipes';
  const params = [];

  if (difficulty) {
    sql += ' WHERE difficulty = ?';
    params.push(difficulty);
  }

  sql += ' ORDER BY cooking_time_min ASC';

  return await all(sql, params);
}

//Получить один рецепт по id (с ингредиентами)
async function getRecipeById(id) {
  const recipe = await get('SELECT * FROM recipes WHERE id = ?', [id]);
  if (!recipe) return null;

  const ingredients = await all(
    'SELECT ingredient FROM recipe_ingredients WHERE recipe_id = ?',
    [id]
  );

  return {
    ...recipe,
    ingredients: ingredients.map(row => row.ingredient),
  };
}

//Создать новый рецепт
async function createRecipe({ name, difficulty, cooking_time_min, ingredients = [] }) {
  if (!VALID_DIFFICULTIES.includes(difficulty)) {
    const err = new Error(`Unknown difficulty: ${difficulty}`);
    err.status = 400;
    throw err;
  }

  const result = await run(
    'INSERT INTO recipes (name, difficulty, cooking_time_min) VALUES (?, ?, ?)',
    [name, difficulty, cooking_time_min]
  );

  const recipeId = result.lastID;

  if (ingredients.length > 0) {
    for (const ing of ingredients) {
      await run(
        'INSERT INTO recipe_ingredients (recipe_id, ingredient) VALUES (?, ?)',
        [recipeId, ing]
      );
    }
  }

  return await getRecipeById(recipeId);
}

//Обновить рецепт
async function updateRecipe(id, { name, difficulty, cooking_time_min, ingredients }) {
  const existing = await get('SELECT * FROM recipes WHERE id = ?', [id]);
  if (!existing) return null;

  if (difficulty && !VALID_DIFFICULTIES.includes(difficulty)) {
    const err = new Error(`Unknown difficulty: ${difficulty}`);
    err.status = 400;
    throw err;
  }

  const newName = name ?? existing.name;
  const newDifficulty = difficulty ?? existing.difficulty;
  const newTime = cooking_time_min ?? existing.cooking_time_min;

  await run(
    'UPDATE recipes SET name = ?, difficulty = ?, cooking_time_min = ? WHERE id = ?',
    [newName, newDifficulty, newTime, id]
  );

  if (ingredients !== undefined) {
    await run('DELETE FROM recipe_ingredients WHERE recipe_id = ?', [id]);
    if (ingredients.length > 0) {
      for (const ing of ingredients) {
        await run(
          'INSERT INTO recipe_ingredients (recipe_id, ingredient) VALUES (?, ?)',
          [id, ing]
        );
      }
    }
  }

  return await getRecipeById(id);
}

//Удалить рецепт
async function deleteRecipe(id) {
  const result = await run('DELETE FROM recipes WHERE id = ?', [id]);
  return result.changes > 0;
}

module.exports = {
  getAllRecipes,
  getRecipeById,
  createRecipe,
  updateRecipe,
  deleteRecipe,
};