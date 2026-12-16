// SERVICE WORKER — runs "behind" the app, between the app and the internet.
// Change this number whenever you change the files, to force an update.
const VERSION = 'popcorn-v4';

// Files saved straight away when the service worker is installed
const APP_FILES = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

// 1) Install: save the files in the cache
self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(VERSION).then(function (cache) {
      return cache.addAll(APP_FILES);
    })
  );
  self.skipWaiting();
});

// 2) Activate: delete the caches of old versions
self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (names) {
      const toDelete = [];
      for (let i = 0; i < names.length; i++) {
        if (names[i] !== VERSION) {
          toDelete.push(caches.delete(names[i]));
        }
      }
      return Promise.all(toDelete);
    })
  );
  self.clients.claim();
});

// 3) Every request from the app goes through here
self.addEventListener('fetch', function (event) {
  // Searches in the API always go to the internet (they don't work offline)
  if (event.request.url.includes('api.tvmaze.com')) return;

  // The page itself: try the internet first (so you see the latest version straight away),
  // and only use the saved copy when offline
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(function () {
        return caches.match('./index.html');
      })
    );
    return;
  }

  // Everything else: use the saved copy; if there isn't one, go to the internet and save a copy.
  // (This way the JS and CSS that Vite generates and the posters are saved too.)
  event.respondWith(
    caches.match(event.request).then(function (cached) {
      if (cached) return cached;

      return fetch(event.request).then(function (response) {
        const copy = response.clone();
        caches.open(VERSION).then(function (cache) {
          cache.put(event.request, copy);
        });
        return response;
      });
    })
  );
});

// When a notification is tapped, open the app
self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  event.waitUntil(self.clients.openWindow('./'));
});
