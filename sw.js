const CACHE_NAME = 'swiftly-convert-v2';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './i18n.js',
  './app.js',
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/backgrounds/default-4k.webp',
  './assets/backgrounds/dark-4k.webp',
  './assets/backgrounds/hot-4k.webp',
  './assets/backgrounds/cool-4k.webp'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  const isSameOrigin = url.origin === self.location.origin;
  const isTrustedCdn =
    url.hostname === 'cdnjs.cloudflare.com' || url.hostname === 'cdn.jsdelivr.net';

  if (!isSameOrigin && !isTrustedCdn) return;

  // Network-first for HTML/CSS/JS so updates appear immediately; cache fallback when offline
  if (isSameOrigin && (req.mode === 'navigate' || /\.(html|css|js|webmanifest)$/i.test(url.pathname))) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for static 4K assets and CDN libraries (enables 100% offline conversion!)
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      });
    })
  );
});
