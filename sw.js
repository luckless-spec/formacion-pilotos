// Service worker: guarda la app en el móvil para que funcione sin cobertura.
// Al cambiar cualquier fichero de la app, sube VERSION para que el móvil la actualice.
const VERSION = 'v4';
const CACHE = `formacion-pilotos-${VERSION}`;
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/app.css',
  'js/app.js',
  'js/dates.js',
  'js/model.js',
  'js/store.js',
  'js/xlsx-read.js',
  'js/xlsx-write.js',
  'js/xlsx-template.js',
  'js/vendor/jszip.min.js',
  'fonts/Barlow-400.woff2',
  'fonts/Barlow-500.woff2',
  'fonts/Barlow-600.woff2',
  'fonts/BarlowSemiCondensed-600.woff2',
  'fonts/BarlowSemiCondensed-700.woff2',
  'icons/icon-192.png',
  'icons/apple-touch-icon.png',
  'icons/unidad-drones.png',
];

self.addEventListener('install', (e) => {
  // cache: 'reload' pide cada fichero al servidor: si no, el navegador podría dar la copia
  // antigua de su caché HTTP y la versión nueva quedaría guardada con ficheros viejos.
  e.waitUntil(caches.open(CACHE)
    .then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('formacion-pilotos-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request)));
});
