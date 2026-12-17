const prefix = 'battery-soh:' + self.registration.scope + ':';
const name = prefix + 'v2';
const root = self.registration.scope;
const files = ['./', 'manifest.webmanifest', 'app.js', 'icon-192.png', 'icon-512.png', 'maskable.png'];
const urls = files.map(path => new URL(path, root).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(name).then(cache => cache.addAll(urls)));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== name) await caches.delete(key);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  url.search = '';
  if (url.href === root + 'index.html') url.href = root;
  if (!urls.includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(name);
    return (await cache.match(url.href)) || fetch(event.request);
  })());
});
