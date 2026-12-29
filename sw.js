// Offline support: cache the app shell, serve it when there is no network.
const CACHE = 'the-system-v9';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest',
  'css/app.css', 'css/fonts.css', 'css/frames.css',
  'js/app.js', 'js/art.js', 'js/data.js', 'js/engine.js', 'js/fx.js', 'js/sound.js', 'js/store.js', 'js/views.js',
  'js/globe.js', 'js/explore.js', 'js/fogmap.js', 'js/route.js', 'js/chart.js',
  'js/people.js', 'js/hearth.js', 'js/friends.js', 'js/social.js',
  'js/land.js', 'js/paint.js', 'js/places.js', 'js/ui.js', 'js/unplug.js', 'js/world.js',
  'js/cloud.js', 'js/firebase-config.js', 'js/vendor/firebase.js',
  'fonts/jersey10.woff2',
  'fonts/atkinson-hyperlegible-400.woff2', 'fonts/atkinson-hyperlegible-400-italic.woff2', 'fonts/atkinson-hyperlegible-700.woff2',
  'icons/icon-192.png', 'icons/icon-512.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first, so updates show up; cache when offline
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  // Leave other sites and Firebase's sign-in pages (/__/auth/...) alone
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/__/')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
