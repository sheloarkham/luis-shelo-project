// Service Worker para PWA - Funcionalidad Offline
const CACHE_NAME = 'luis-shelo-app-v7';
const RUNTIME_CACHE = 'luis-shelo-runtime-v7';

// Solo recursos estáticos que existen y no cambian de hash entre deploys
const PRECACHE_URLS = ['/manifest.json'];

const isNavigationRequest = (request) =>
  request.mode === 'navigate' ||
  request.headers.get('accept')?.includes('text/html');

const networkFirst = (request) =>
  fetch(request)
    .then((response) => {
      if (response && response.status === 200) {
        const responseToCache = response.clone();
        caches.open(RUNTIME_CACHE).then((cache) => {
          cache.put(request, responseToCache);
        });
      }
      return response;
    })
    .catch(() => caches.match(request));

const isImageRequest = (url) => /\.(png|jpe?g|gif|webp|svg|avif)(\?|$)/i.test(url);
const isHashedAsset = (url) => /\/assets\/.+\.(js|css|woff2?)(\?|$)/i.test(url);

// Devuelve la copia guardada al instante y refresca la caché en segundo plano.
const staleWhileRevalidate = (request) =>
  caches.open(RUNTIME_CACHE).then((cache) =>
    cache.match(request).then((cached) => {
      const refresh = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            cache.put(request, response.clone());
          }
          return response;
        })
        .catch(() => cached);

      return cached || refresh;
    })
  );

// Instalación: cachea solo lo esencial (sin bloquear si falta algún archivo)
self.addEventListener('install', (event) => {
  console.log('Service Worker: Instalando...');
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          PRECACHE_URLS.map((url) =>
            cache.add(url).catch((error) => {
              console.warn('Service Worker: No se pudo precachear', url, error);
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  );
});

// Activación: limpia cachés antiguos
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activando...');
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME && cacheName !== RUNTIME_CACHE) {
            console.log('Service Worker: Eliminando caché antiguo:', cacheName);
            return caches.delete(cacheName);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// HTML siempre desde la red. Imágenes y assets con hash, desde caché.
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  if (!event.request.url.startsWith('http')) return;

  const url = event.request.url;

  if (isNavigationRequest(event.request) || url.includes('.html')) {
    event.respondWith(networkFirst(event.request));
    return;
  }

  if (isImageRequest(url) || isHashedAsset(url) || shouldCache(url)) {
    event.respondWith(staleWhileRevalidate(event.request));
  }
});

// Función para determinar qué cachear
function shouldCache(url) {
  // Cachear archivos estáticos (JS, CSS, imágenes, fuentes)
  const cacheableExtensions = ['.js', '.css', '.png', '.jpg', '.jpeg', '.gif', '.svg', '.woff', '.woff2', '.ttf'];
  return cacheableExtensions.some(ext => url.includes(ext));
}

// Manejo de mensajes (para actualizar caché manualmente si es necesario)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});
