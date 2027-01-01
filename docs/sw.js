const CACHE = 'samguri-v10';
const PRECACHE = [
  './',
  './index.html',
  './manifest.webmanifest',
  './home/drive.svg',
  './home/trip.svg',
  './home/icon-192.png',
  './home/icon-512.png',
  './shared/config.js',
  './shared/sync.js',
  './shared/couple-ui.css?v=2',
  './shared/couple-ui.js',
  './shared/map-loader.js',
  './shared/weather.js',
  './drive/',
  './drive/index.html',
  './drive/style.css?v=14',
  './drive/app.js?v=15',
  './drive/places.js?v=10',
  './drive/sunrise.js?v=3',
  './drive/sunrise-images/wangsong.jpg',
  './drive/sunrise-images/dumulmeori.jpg',
  './drive/photos.js?v=9',
  './drive/scenes.js?v=3',
  './drive/naver.js?v=5',
  './drive/guri.svg',
  './trip/',
  './trip/index.html',
  './trip/trips.js?v=1',
  './trip/trip.css?v=1',
  './trip/engine.js?v=1',
  './trip/namhae/',
  './trip/namhae/index.html',
  './trip/namhae/hero.svg',
  './trip/data/namhae.js?v=1',
  './trip/gangwon/',
  './trip/gangwon/index.html',
  './trip/data/gangwon.js?v=1'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache => cache.addAll(PRECACHE).catch(() => {})).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Network-first so GitHub Pages deploys apply immediately, with offline cache fallback
  event.respondWith(
    fetch(req)
      .then(res => {
        if (res.ok && res.type === 'basic') {
          const clone = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, clone)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(hit => hit || caches.match('./index.html')))
  );
});
