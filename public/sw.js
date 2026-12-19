/*
 * araben.tech service worker: makes the site installable and keeps it
 * useful without a connection.
 *
 * - Pages: network first, so content edits show at once; the copy saved on
 *   the last visit is served offline, or /offline/ for a page never opened.
 * - /_next/static: hashed file names never change, so cache first.
 * - Icons, fonts, images and the Quran data: served from the cache and
 *   refreshed in the background.
 * - Audio and video (range requests), the API and the admin always go to the
 *   network.
 *
 * Bump VERSION to drop every cache on the next visit.
 */
const VERSION = 'v1';
const PAGES = `pages-${VERSION}`;
const STATIC = `static-${VERSION}`;
const ASSETS = `assets-${VERSION}`;
const OFFLINE = '/offline/';
const PRECACHE = [OFFLINE, '/icon-192.png'];
const MAX_PAGES = 60;
const MAX_ASSETS = 300;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(PAGES)
      .then((c) => c.addAll(PRECACHE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([PAGES, STATIC, ASSETS]);
      for (const k of await caches.keys()) if (!keep.has(k)) await caches.delete(k);
      if (self.registration.navigationPreload) await self.registration.navigationPreload.enable();
      await self.clients.claim();
    })(),
  );
});

async function trim(cacheName, max) {
  const c = await caches.open(cacheName);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function networkFirstPage(event) {
  const req = event.request;
  try {
    const res = (await event.preloadResponse) || (await fetch(req));
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      event.waitUntil(
        caches
          .open(PAGES)
          .then((c) => c.put(req, copy))
          .then(() => trim(PAGES, MAX_PAGES)),
      );
    }
    return res;
  } catch {
    const cached = await caches.match(req, { ignoreSearch: true });
    return cached || (await caches.match(OFFLINE)) || Response.error();
  }
}

async function cacheFirst(event, cacheName) {
  const cached = await caches.match(event.request);
  if (cached) return cached;
  const res = await fetch(event.request);
  if (res.ok) {
    const copy = res.clone();
    event.waitUntil(caches.open(cacheName).then((c) => c.put(event.request, copy)));
  }
  return res;
}

async function staleWhileRevalidate(event) {
  const cached = await caches.match(event.request);
  const fresh = fetch(event.request)
    .then((res) => {
      if (res.ok) {
        const copy = res.clone();
        return caches
          .open(ASSETS)
          .then((c) => c.put(event.request, copy))
          .then(() => trim(ASSETS, MAX_ASSETS))
          .then(() => res);
      }
      return res;
    })
    .catch(() => cached);
  if (cached) {
    event.waitUntil(fresh);
    return cached;
  }
  return fresh;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || req.headers.has('range')) return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const p = url.pathname;
  if (p.startsWith('/api/') || p.startsWith('/admin') || p.startsWith('/_next/webpack-hmr')) return;
  if (/\.(mp4|webm|mov|mp3|m4a|ogg|wav)$/i.test(p)) return;

  if (req.mode === 'navigate') {
    event.respondWith(networkFirstPage(event));
    return;
  }
  // Next's client-side navigation data: always fresh.
  if (req.headers.get('RSC') || url.searchParams.has('_rsc')) return;

  if (p.startsWith('/_next/static/')) {
    event.respondWith(cacheFirst(event, STATIC));
    return;
  }
  if (p.startsWith('/quran-data/') || /\.(png|jpe?g|webp|avif|gif|svg|ico|woff2?|ttf|json|webmanifest)$/i.test(p)) {
    event.respondWith(staleWhileRevalidate(event));
  }
});
