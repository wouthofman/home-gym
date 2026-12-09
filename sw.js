
const CACHE_NAME = 'home-gym-v3.2';
const APP_URL = new URL('./index.html', self.location.href).href;

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => cache.add(
                new Request(APP_URL, { cache: 'reload' })
            ))
            .then(() => self.skipWaiting())
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(
            keys.filter(key =>
                key.startsWith('home-gym') &&
                key !== CACHE_NAME
            ).map(key => caches.delete(key))
        )).then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    if (event.request.method !== 'GET') return;
    if (new URL(event.request.url).origin !== self.location.origin) return;

    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request, { cache: 'no-store' })
                .then(async response => {
                    if (response.ok) {
                        const cache = await caches.open(CACHE_NAME);
                        await cache.put(APP_URL, response.clone());
                    }
                    return response;
                })
                .catch(async () =>
                    (await caches.match(APP_URL)) || Response.error()
                )
        );
        return;
    }

    event.respondWith(
        fetch(event.request)
            .then(async response => {
                if (response.ok) {
                    const cache = await caches.open(CACHE_NAME);
                    await cache.put(event.request, response.clone());
                }
                return response;
            })
            .catch(async () =>
                (await caches.match(event.request)) || Response.error()
            )
    );
});
