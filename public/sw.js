const CACHE_NAME = 'timer-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/style.css',
  '/scrip.js',
  '/manifest.json',
  '/icons/icon-192.png'
];

// Установка: кешируем статику
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);

  // API-запросы — всегда свежие
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          // клонируем и сохраняем в кэш для офлайн-режима
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache => cache.put(event.request, clone));
          return response;
        })
        .catch(() => caches.match(event.request))
    );
    return;
  }

  // Статика — из кэша
  event.respondWith(
    caches.match(event.request).then(cached => cached || fetch(event.request))
  );
});