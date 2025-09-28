
const CACHE_NAME = 'alexandria-compass-cache-v2'; // Incremented cache version
const urlsToCache = [
  '/',
  '/index.html',
  '/index.tsx',
  '/manifest.json',
  '/vite.svg',
  '/types.ts',
  '/App.tsx',
  // Hooks
  '/hooks/useSettings.ts',
  // Services
  '/services/myAlexService.ts',
  // Components
  '/components/BottomNav.tsx',
  '/components/ChatView.tsx',
  '/components/CommunityView.tsx',
  '/components/DiscussionStarterCard.tsx',
  '/components/EventCard.tsx',
  '/components/EventFilter.tsx',
  '/components/EventsView.tsx',
  '/components/Footer.tsx',
  '/components/Header.tsx',
  '/components/HistoricalEras.tsx',
  '/components/InsightsCarousel.tsx',
  '/components/QueryForm.tsx',
  '/components/ResponseCard.tsx',
  '/components/RoomSuggestionCard.tsx',
  '/components/SafetyNetView.tsx',
  '/components/SettingsView.tsx',
  '/components/ToggleSwitch.tsx',
  // Icons
  '/components/icons/BackIcon.tsx',
  '/components/icons/BellIcon.tsx',
  '/components/icons/CalendarIcon.tsx',
  '/components/icons/CompassIcon.tsx',
  '/components/icons/InsightIcon.tsx',
  '/components/icons/LocationIcon.tsx',
  '/components/icons/PulseIcon.tsx',
  '/components/icons/SettingsIcon.tsx',
  '/components/icons/ShieldIcon.tsx',
  '/components/icons/ThumbsDownIcon.tsx',
  '/components/icons/ThumbsUpIcon.tsx',
  '/components/icons/TimeIcon.tsx',
  '/components/icons/TrendingIcon.tsx',
  '/components/icons/UsersIcon.tsx',
  // CDNs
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
