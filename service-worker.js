const CACHE_NAME = 'alexandria-compass-cache-v1';
const urlsToCache = [
  '/',
  '/index.html',
  '/index.tsx',
  '/App.tsx',
  '/components/Footer.tsx',
  '/components/Header.tsx',
  '/components/QueryForm.tsx',
  '/components/ResponseCard.tsx',
  '/components/icons/CompassIcon.tsx',
  '/services/geminiService.ts',
  '/types.ts',
  '/vite.svg',
  'https://cdn.tailwindcss.com'
];

self.addEventListener('install', event => {
  self.skipWaiting(); // Activate worker immediately
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => {
      console.log('Opened cache and caching app shell');
      return cache.addAll(urlsToCache);
    })
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.filter(cacheName => cacheName !== CACHE_NAME)
                 .map(cacheName => caches.delete(cacheName))
      );
    })
  );
});

self.addEventListener('fetch', event => {
    // Ignore non-GET requests
    if (event.request.method !== 'GET') return;
    
  event.respondWith(
    caches.match(event.request).then(cachedResponse => {
      // Return from cache if available
      if (cachedResponse) {
        return cachedResponse;
      }
      
      // Otherwise, fetch from network, cache, and return
      return fetch(event.request).then(networkResponse => {
        // Check for valid response to cache
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type === 'opaque') {
            return networkResponse;
        }

        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then(cache => {
          cache.put(event.request, responseToCache);
        });

        return networkResponse;
      });
    }).catch(error => {
        console.error('Fetch failed; user may be offline.', error);
        // In a real app, you might want to return a custom offline page here.
    })
  );
});
