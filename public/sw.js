// ClipStudio offline shell and static assets. API responses are never cached.
const CACHE_PREFIX = 'clipstudio-runner-cache-';
const CACHE_NAME = `${CACHE_PREFIX}v2`;
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/clip-runner',
  '/logo.svg',
  '/favicon.png',
  '/ads.txt',
];

async function cacheResponse(cache, url) {
  try {
    const response = await fetch(url, { cache: 'reload' });
    if (response?.ok) await cache.put(url, response.clone());
    return response?.ok ? response : null;
  } catch {
    return null;
  }
}

async function cacheBuiltAssets(cache) {
  const index = await cache.match('/index.html');
  if (!index) return;

  const html = await index.text();
  const assets = new Set();
  for (const match of html.matchAll(/(?:src|href)=["']([^"']+)["']/gi)) {
    try {
      const url = new URL(match[1], self.location.origin);
      if (url.origin !== self.location.origin) continue;
      if (!url.pathname.startsWith('/assets/')) continue;
      if (!/\.(?:js|css)$/i.test(url.pathname)) continue;
      assets.add(`${url.pathname}${url.search}`);
    } catch {
      // Ignore malformed or non-local asset references.
    }
  }

  await Promise.allSettled(Array.from(assets, (url) => cacheResponse(cache, url)));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await Promise.allSettled(STATIC_ASSETS.map((url) => cacheResponse(cache, url)));
    await cacheBuiltAssets(cache);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
      .map((key) => caches.delete(key)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  if (requestUrl.origin !== self.location.origin) return;

  const isNavigation = event.request.mode === 'navigate';
  const isKnownStaticAsset = STATIC_ASSETS.includes(requestUrl.pathname);
  const isBuiltAsset = requestUrl.pathname.startsWith('/assets/')
    && ['script', 'style', 'worker', 'font'].includes(event.request.destination);
  if (!isNavigation && !isKnownStaticAsset && !isBuiltAsset) return;

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;

    try {
      const response = await fetch(event.request);
      if (response?.ok) await cache.put(event.request, response.clone());
      return response;
    } catch {
      if (isNavigation) {
        return await cache.match('/index.html')
          || new Response('ClipStudio is unavailable offline until the app shell has been cached.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
      }
      return new Response('', { status: 503, statusText: 'Offline' });
    }
  })());
});
