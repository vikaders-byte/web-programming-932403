var STORAGE_KEY_THEME = "BS_theme";
const API_URL = '/api/ads';

const CATEGORY_NAMES = {
  electronics: 'Электроника',
  clothing: 'Одежда',
  books: 'Книги',
  furniture: 'Мебель',
  vehicles: 'Транспорт',
  other: 'Другое',
};

const STATUS_NAMES = {
  active: 'Активно',
  sold: 'Продано',
  archived: 'Архив',
};

// Инициализация
document.addEventListener('DOMContentLoaded', function () {
  try {
    restoreTheme();
    attachEventListeners();
    loadAds();
  } catch (error) {
    console.error('Ошибка инициализации:', error);
    showError('Ошибка при загрузке: ' + error.message);
  }
});

// Тема
function restoreTheme() {
  var saved = localStorage.getItem(STORAGE_KEY_THEME);
  if (saved === 'dark') {
    document.body.classList.add('dark_theme');
    updateThemeButton(true);
  }
}

function toggleTheme() {
  try {
    var body = document.querySelector('body');
    if (!body) throw new Error('Элемент <body> не найден');
    
    body.classList.toggle('dark_theme');
    var isDark = body.classList.contains('dark_theme');
    localStorage.setItem(STORAGE_KEY_THEME, isDark ? 'dark' : 'light');
    updateThemeButton(isDark);
  } catch (error) {
    console.error('Ошибка переключения темы:', error);
    showError('Не удалось переключить тему: ' + error.message);
  }
}

function updateThemeButton(isDark) {
  var btn = document.getElementById('theme_toggle');
  if (btn) {
    btn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
  }
}

function attachEventListeners() {
  // Переключение темы
  var themeBtn = document.getElementById('theme_toggle');
  if (themeBtn) {
    themeBtn.addEventListener('click', toggleTheme);
  }

  // Модальное окно
  var modal = document.getElementById('own_ads');
  var closeBtn = document.querySelector('.close_btn');
  var addBtn = document.getElementById('add_ad_btn');

  if (addBtn) {
    addBtn.addEventListener('click', (e) => {
      e.preventDefault();
      openAddModal();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener('click', closeModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // Форма
  var form = document.getElementById('ads_form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);
  }

  // Фильтры
  var applyBtn = document.getElementById('apply_filters');
  var resetBtn = document.getElementById('reset_filters');
  var searchInput = document.getElementById('search_input');

  if (applyBtn) {
    applyBtn.addEventListener('click', applyFilters);
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', resetFilters);
  }

  if (searchInput) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') applyFilters();
    });
  }
}

// Загрузка объявлений
async function loadAds(filters = {}) {
  const list = document.getElementById('ads_card');
  if (!list) {
    console.error('Элемент ads_card не найден');
    return;
  }

  list.innerHTML = '<p class="loading">Загрузка...</p>';

  try {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.status) params.append('status', filters.status);
    if (filters.minPrice) params.append('minPrice', filters.minPrice);
    if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
    if (filters.search) params.append('search', filters.search);

    const response = await fetch(`${API_URL}?${params.toString()}`);
    const ads = await response.json();

    if (ads.length === 0) {
      list.innerHTML = '<p class="loading">Объявления не найдены</p>';
      return;
    }

    list.innerHTML = ads.map(ad => `
      <div class="ad_card ${ad.status}">
        <span class="ad_status_badge ${ad.status}">${STATUS_NAMES[ad.status]}</span>
        <h3>${escapeHtml(ad.title)}</h3>
        <div class="price">${formatPrice(ad.price)} ₽</div>
        <span class="category">${CATEGORY_NAMES[ad.category]}</span>
        <p class="description">${escapeHtml(ad.description)}</p>
        <div class="actions">
          <button class="btn_edit" data-id="${ad.id}">Редактировать</button>
          <button class="btn_delete" data-id="${ad.id}">Удалить</button>
        </div>
      </div>
    `).join('');

    // Настройка кнопок
    document.querySelectorAll('.btn_edit').forEach(btn => {
      btn.addEventListener('click', () => openEditModal(Number(btn.dataset.id)));
    });
    document.querySelectorAll('.btn_delete').forEach(btn => {
      btn.addEventListener('click', () => deleteAd(Number(btn.dataset.id)));
    });

  } catch (err) {
    list.innerHTML = `<p class="loading">Ошибка: ${err.message}</p>`;
  }
}

// Модальное окно
function openAddModal() {
  const modalTitle = document.getElementById('modal_title');
  const form = document.getElementById('ads_form');
  const modal = document.getElementById('own_ads');

  if (modalTitle) modalTitle.textContent = 'Добавьте собственное объявление!';
  if (form) form.reset();
  
  const adIdField = document.getElementById('ad_id');
  if (adIdField) adIdField.value = '';
  
  const statusField = document.getElementById('status');
  if (statusField) statusField.value = 'active';
  
  if (modal) modal.classList.remove('hidden');
}

async function openEditModal(id) {
  try {
    const response = await fetch(`${API_URL}/${id}`);
    const ad = await response.json();

    const modalTitle = document.getElementById('modal_title');
    const modal = document.getElementById('own_ads');

    if (modalTitle) modalTitle.textContent = 'Редактировать объявление';
    
    const adIdField = document.getElementById('ad_id');
    if (adIdField) adIdField.value = ad.id;
    
    const titleField = document.getElementById('ads_name');
    if (titleField) titleField.value = ad.title;
    
    const descField = document.getElementById('description');
    if (descField) descField.value = ad.description;
    
    const priceField = document.getElementById('price');
    if (priceField) priceField.value = ad.price;
    
    const categoryField = document.getElementById('category');
    if (categoryField) categoryField.value = ad.category;
    
    const statusField = document.getElementById('status');
    if (statusField) statusField.value = ad.status;

    if (modal) modal.classList.remove('hidden');
  } catch (err) {
    alert('Ошибка загрузки: ' + err.message);
  }
}

function closeModal() {
  const modal = document.getElementById('own_ads');
  if (modal) modal.classList.add('hidden');
}

// Обработка формы
async function handleFormSubmit(e) {
  e.preventDefault();

  const idEl       = document.getElementById('ad_id');
  const titleEl    = document.getElementById('ads_name');
  const descEl     = document.getElementById('description');
  const priceEl    = document.getElementById('price');
  const catEl      = document.getElementById('category');
  const statusEl   = document.getElementById('status');

  if (!titleEl || !descEl || !priceEl || !catEl || !statusEl) {
    alert('В форме не найдены основные поля. Проверь id в index.html.');
    return;
  }

  const id = idEl ? idEl.value : '';

  const data = {
    title: titleEl.value.trim(),
    description: descEl.value.trim(),
    price: Number(priceEl.value),
    category: catEl.value,
    status: statusEl.value,
  };

  if (data.price < 0 || !Number.isFinite(data.price)) {
    alert('Цена должна быть числом >= 0!');
    return;
  }

  try {
    const url    = id ? `${API_URL}/${id}` : API_URL;
    const method = id ? 'PUT' : 'POST';
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }
    closeModal();
    applyFilters();
  } catch (err) {
    alert('Ошибка: ' + err.message);
  }
}

// Удаление
async function deleteAd(id) {
  if (!confirm('Удалить это объявление?')) return;

  try {
    const response = await fetch(`${API_URL}/${id}`, {
      method: 'DELETE',
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error);
    }

    applyFilters();
  } catch (err) {
    alert('Ошибка: ' + err.message);
  }
}

// Фильтрация
function applyFilters() {
  const search   = document.getElementById('search_input').value.trim();
  const category = document.getElementById('category_filter').value;
  const status   = document.getElementById('status_filter').value;
  const minRaw   = document.getElementById('min_price').value;   // ← объявляем
  const maxRaw   = document.getElementById('max_price').value;   // ← объявляем

  const minPrice = minRaw === '' ? null : Number(minRaw);
  const maxPrice = maxRaw === '' ? null : Number(maxRaw);

  // 1. числа
  if (minPrice !== null && !Number.isFinite(minPrice)) {
    alert('Минимальная цена должна быть числом'); return;
  }
  if (maxPrice !== null && !Number.isFinite(maxPrice)) {
    alert('Максимальная цена должна быть числом'); return;
  }
  // 2. неотрицательные
  if (minPrice !== null && minPrice < 0) {
    alert('Минимальная цена не может быть отрицательной'); return;
  }
  if (maxPrice !== null && maxPrice < 0) {
    alert('Максимальная цена не может быть отрицательной'); return;
  }
  // 3. max >= min
  if (minPrice !== null && maxPrice !== null && maxPrice < minPrice) {
    alert('Максимальная цена должна быть больше или равна минимальной'); return;
  }

  loadAds({
    search,
    category,
    status,
    minPrice: minPrice === null ? '' : minPrice,
    maxPrice: maxPrice === null ? '' : maxPrice,
  });
}

function resetFilters() {
  document.getElementById('search_input').value = '';
  document.getElementById('category_filter').value = '';
  document.getElementById('status_filter').value = 'active';
  document.getElementById('min_price').value = '';
  document.getElementById('max_price').value = '';
  loadAds();
}

// Утилиты
function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU').format(price);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function showError(message) {
  console.error(message);
}
// Регистрация Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register('/sw.js')
      .then((reg) => {
        console.log('SW зарегистрирован, scope:', reg.scope);
      })
      .catch((err) => {
        console.error('Ошибка регистрации SW:', err);
      });
  });
}