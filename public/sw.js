const VERSION = 'gutenberg-v2'
const SHELL = `${VERSION}-shell`
const ASSETS = `${VERSION}-assets`
const BOOKS = 'gutenberg-books'
const CATALOG = 'gutenberg-catalog'

self.addEventListener('install', event => {
  event.waitUntil(caches.open(SHELL).then(cache => cache.add('/ler')).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all([
    caches.keys().then(keys => Promise.all(keys.filter(key => /^gutenberg-v\d+-(shell|assets)$/.test(key) && !key.startsWith(VERSION)).map(key => caches.delete(key)))),
    self.clients.claim(),
  ]))
})

async function save(cache, request, response, limit) {
  if (!response.ok) return
  try {
    await cache.put(request, response.clone())
    const keys = await cache.keys()
    while (keys.length > limit) await cache.delete(keys.shift())
  } catch {
    // Browser storage may be full or disabled; reading online still works.
  }
}

async function cacheFirst(request, name, limit) {
  const cache = await caches.open(name)
  const cached = await cache.match(request)
  if (cached) return cached
  const response = await fetch(request)
  await save(cache, request, response, limit)
  return response
}

async function networkFirst(request, name, limit) {
  const cache = await caches.open(name)
  try {
    const response = await fetch(request)
    await save(cache, request, response, limit)
    return response
  } catch {
    return await cache.match(request) || Response.error()
  }
}

self.addEventListener('message', event => {
  if (event.data?.type !== 'CACHE_VISITED' || !Array.isArray(event.data.urls)) return
  event.waitUntil(Promise.allSettled(event.data.urls.slice(0, 200).map(async value => {
    if (typeof value !== 'string') return
    const url = new URL(value, self.location.origin)
    if (url.origin !== self.location.origin) return
    const name = url.pathname.startsWith('/_next/static/') ? ASSETS : url.pathname === '/api/books' ? CATALOG : /^\/api\/books\/\d+$/.test(url.pathname) ? BOOKS : null
    if (!name) return
    const cache = await caches.open(name)
    if (!await cache.match(url.href)) await cache.add(url.href)
  })))
})

self.addEventListener('fetch', event => {
  const request = event.request
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin) return

  if (url.pathname.match(/^\/api\/books\/\d+$/)) {
    event.respondWith(cacheFirst(request, BOOKS, 20))
  } else if (url.pathname === '/api/books') {
    event.respondWith(cacheFirst(request, CATALOG, 50))
  } else if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request, SHELL, 30))
  } else if (url.pathname.startsWith('/_next/static/') || ['style', 'script', 'font', 'image'].includes(request.destination)) {
    event.respondWith(networkFirst(request, ASSETS, 200))
  }
})
