// Service Worker for Abba Divine Vision: ÒMEGA
const CACHE_PREFIX = 'omega-cache-';
const CACHE_NAME = `${CACHE_PREFIX}v1.4.0`;
const OFFLINE_FALLBACK = '/offline.html';
const APP_SHELL = ['/', OFFLINE_FALLBACK, '/manifest.json', '/apple-touch-icon.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then(async (cache) => {
    await Promise.all(APP_SHELL.map(async (asset) => {
      try { await cache.add(asset); } catch { /* A shell asset can be filled on the next online visit. */ }
    }));
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then((names) => Promise.all(names.filter((name) => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME).map((name) => caches.delete(name)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET' || new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cached = await caches.match(event.request);
    const isNavigation = event.request.mode === 'navigate';
    try {
      const response = await fetch(event.request);
      if (response.ok && response.type === 'basic') {
        const cache = await caches.open(CACHE_NAME);
        await cache.put(event.request, response.clone());
      }
      return response;
    } catch {
      if (cached) return cached;
      if (isNavigation) return (await caches.match(OFFLINE_FALLBACK)) || new Response('Offline — reconnect to load ÒMEGA.', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
      return new Response('', { status: 504, statusText: 'Offline' });
    }
  })());
});
