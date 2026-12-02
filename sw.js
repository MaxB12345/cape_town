/**
 * Service worker: precaches the app shell so the app opens offline, and keeps
 * recently viewed map tiles so maps you have opened before still show offline.
 * Bump CACHE_VERSION whenever any precached file changes.
 */
const CACHE_VERSION = 'v2';
const SHELL_CACHE = `shell-${CACHE_VERSION}`;
const TILE_CACHE = 'tiles';
const MAX_TILES = 400;
const TILE_HOST = 'tile.openstreetmap.org';

const SHELL_FILES = [
  './', 'index.html', 'manifest.webmanifest',
  'css/base.css', 'css/components.css', 'css/golf.css',
  'vendor/leaflet/leaflet.css', 'vendor/leaflet/leaflet.js',
  'js/app.js', 'js/ui.js', 'js/map.js', 'js/lib/geo.js', 'js/lib/catalog.js',
  'js/views/crawls.js', 'js/views/directory.js', 'js/views/wheel.js', 'js/views/golf.js',
  'js/views/golf-setup.js', 'js/views/golf-hole.js', 'js/views/golf-board.js',
  'js/lib/golf.js', 'js/lib/golf-game.js', 'data/golf-rules.js',
  'data/crawls.js', 'data/nightlife-city.js', 'data/nightlife-coast.js', 'data/restaurants.js',
  'icons/icon.svg', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(SHELL_CACHE).then((cache) => cache.addAll(SHELL_FILES)));
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  const keep = new Set([SHELL_CACHE, TILE_CACHE]);
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => !keep.has(key)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.hostname.endsWith(TILE_HOST)) event.respondWith(cacheTile(request));
  else if (url.origin === self.location.origin) event.respondWith(networkFirst(request));
});

/** Tries the network so updates arrive, falling back to the cache when offline. */
async function networkFirst(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetch(request);
    if (response.ok) cache.put(request, response.clone());
    return response;
  } catch (error) {
    const cached = await cache.match(request, { ignoreSearch: true });
    if (cached) return cached;
    if (request.mode === 'navigate') return cache.match('index.html');
    throw error;
  }
}

/** Serves tiles from cache first, storing new ones and trimming the oldest. */
async function cacheTile(request) {
  const cache = await caches.open(TILE_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, response.clone());
    trimCache(cache, MAX_TILES);
  }
  return response;
}

async function trimCache(cache, maxEntries) {
  const keys = await cache.keys();
  const excess = keys.length - maxEntries;
  await Promise.all(keys.slice(0, Math.max(0, excess)).map((key) => cache.delete(key)));
}
