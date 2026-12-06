const db = require('./db');

// Обёртки для промисов (такие же как в recipes.js)
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}

function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}

/**
 * Получить все ингредиенты (опционально — фильтр по recipe_id)
 */
async function getAllIngredients(recipeId) {
  if (recipeId !== undefined) {
    return await all(
      'SELECT * FROM recipe_ingredients WHERE recipe_id = ?',
      [Number(recipeId)]
    );
  }
  return await all('SELECT * FROM recipe_ingredients ORDER BY recipe_id, ingredient');
}

/**
 * Получить один ингредиент по id
 */
async function getIngredientById(id) {
  return await get('SELECT * FROM recipe_ingredients WHERE id = ?', [id]);
}

/**
 * Добавить ингредиент к рецепту
 */
async function createIngredient(recipeId, ingredient) {
  // Проверяем, что рецепт существует
  const recipe = await get('SELECT id FROM recipes WHERE id = ?', [recipeId]);
  if (!recipe) {
    const err = new Error('Recipe not found');
    err.status = 404;
    throw err;
  }

  if (!ingredient || typeof ingredient !== 'string') {
    const err = new Error('Ingredient must be a non-empty string');
    err.status = 400;
    throw err;
  }

  const result = await run(
    'INSERT INTO recipe_ingredients (recipe_id, ingredient) VALUES (?, ?)',
    [recipeId, ingredient.trim()]
  );

  return await getIngredientById(result.lastID);
}

//Обновить ингредиент (текст или привязку к другому рецепту)
async function updateIngredient(id, { recipe_id, ingredient }) {
  const existing = await getIngredientById(id);
  if (!existing) return null;

  const newRecipeId = recipe_id ?? existing.recipe_id;
  const newIngredient = ingredient ?? existing.ingredient;

  // Проверяем, что новый рецепт существует
  const recipe = await get('SELECT id FROM recipes WHERE id = ?', [newRecipeId]);
  if (!recipe) {
    const err = new Error('Recipe not found');
    err.status = 404;
    throw err;
  }

  if (typeof newIngredient !== 'string' || newIngredient.trim() === '') {
    const err = new Error('Ingredient must be a non-empty string');
    err.status = 400;
    throw err;
  }

  await run(
    'UPDATE recipe_ingredients SET recipe_id = ?, ingredient = ? WHERE id = ?',
    [newRecipeId, newIngredient.trim(), id]
  );

  return await getIngredientById(id);
}

/**
 * Удалить ингредиент
 */
async function deleteIngredient(id) {
  const result = await run('DELETE FROM recipe_ingredients WHERE id = ?', [id]);
  return result.changes > 0;
}

module.exports = {
  getAllIngredients,
  getIngredientById,
  createIngredient,
  updateIngredient,
  deleteIngredient,
};