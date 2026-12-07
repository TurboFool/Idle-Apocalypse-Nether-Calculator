const CACHE_NAME = 'endgame-planner-cache-v2.0.1-beta.1';
const ASSETS_TO_CACHE = [
  '/',
  '/endgame_planner.html',
  '/endgame',
  '/nether_costs',
  '/manifest.json',
  '/assets/icon-192.png',
  '/assets/icon-512.png'
];

// Build a clean Response with redirected=false so Cache.put() and navigation responses never fail
async function normalizeResponse(response) {
  if (!response.redirected) return response;
  const body = await response.blob();
  return new Response(body, {
    status: response.status,
    statusText: response.statusText,
    headers: response.headers
  });
}

// Helper to cache an asset, resolving redirects to prevent cache.put from throwing
async function cacheAsset(cache, url) {
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Bad response status: ${response.status}`);
    }
    const responseToCache = await normalizeResponse(response);
    await cache.put(url, responseToCache);
  } catch (err) {
    console.warn(`[Service Worker] Failed to cache ${url}:`, err);
  }
}

// Install Event: Pre-cache static assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(async (cache) => {
        console.log('[Service Worker] Pre-caching static assets');
        for (const url of ASSETS_TO_CACHE) {
          await cacheAsset(cache, url);
        }
      })
      .then(() => self.skipWaiting())
  );
});

// Activate Event: Clean up old caches
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            console.log('[Service Worker] Deleting old cache:', cache);
            return caches.delete(cache);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// Helper to check multiple cache keys sequentially (ignoring query params for offline resilience)
async function matchCacheKeys(keys, ignoreSearch = false) {
  for (const key of keys) {
    const response = await caches.match(key, ignoreSearch ? { ignoreSearch: true } : undefined);
    if (response) return response;
  }
  return null;
}

// Fetch Event:
// - Navigation/HTML requests: Network-First (ensures immediate updates, falls back to cache offline)
// - Static assets (images, fonts, manifest): Cache-First (fast performance, falls back to network)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const path = url.pathname;

  const isLegacyOrAppHtml =
    path === '/' ||
    path === '/endgame' ||
    path === '/endgame/' ||
    path === '/endgame_planner' ||
    path === '/endgame_planner/' ||
    path === '/endgame_planner.html' ||
    path === '/nether_costs' ||
    path === '/nether_costs/' ||
    path === '/nether_costs.html' ||
    path === '/lesleys_place' ||
    path === '/lesleys_place/' ||
    path === '/lesleys_place.html';

  let cacheKeys = [event.request];
  if (isLegacyOrAppHtml) {
    cacheKeys = [
      event.request,
      new URL('/', url.origin).href,
      new URL('/endgame_planner.html', url.origin).href,
      new URL('/endgame', url.origin).href,
      new URL('/nether_costs', url.origin).href
    ];
  }

  const isNavigation = event.request.mode === 'navigate' || isLegacyOrAppHtml;

  if (isNavigation) {
    event.respondWith(
      fetch(event.request)
        .then(async (networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseToCache = await normalizeResponse(networkResponse.clone());
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache).catch((err) => {
                console.warn('[Service Worker] Navigation cache put failed:', err);
              });
            });
          }
          return networkResponse;
        })
        .catch(() => matchCacheKeys(cacheKeys, true))
    );
    return;
  }

  // Cache-First for static assets
  event.respondWith(
    matchCacheKeys(cacheKeys).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(event.request).then(async (networkResponse) => {
        if (networkResponse && networkResponse.status === 200 && event.request.url.startsWith('http')) {
          const responseToCache = await normalizeResponse(networkResponse.clone());
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache).catch((err) => {
              console.warn('[Service Worker] Dynamic cache put failed:', err);
            });
          });
        }
        return networkResponse;
      });
    })
  );
});
