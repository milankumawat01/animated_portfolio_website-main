const CACHE_NAME = 'milan-admin-shell-v2'
const SHELL_ASSETS = [
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/apple-touch-icon.png',
  '/icon.svg',
]

function shouldBypass(url, request) {
  if (request.method !== 'GET') return true
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return true

  const host = url.hostname.toLowerCase()
  if (
    host.endsWith('.convex.cloud') ||
    host.endsWith('.convex.site') ||
    host === 'wa.rovezi.tech' ||
    host.endsWith('.wa.rovezi.tech')
  ) {
    return true
  }

  if (url.origin !== self.location.origin) return true

  const path = url.pathname
  if (
    path.startsWith('/_next/data/') ||
    path.startsWith('/api/') ||
    path === '/sw.js'
  ) {
    return true
  }

  return false
}

function isStaticShellAsset(pathname) {
  return (
    pathname.startsWith('/_next/static/') ||
    pathname.startsWith('/icons/') ||
    pathname.startsWith('/images/') ||
    pathname === '/icon.svg' ||
    pathname === '/manifest.webmanifest'
  )
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(SHELL_ASSETS))
      .catch(() => undefined),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const request = event.request
  let url
  try {
    url = new URL(request.url)
  } catch {
    return
  }

  if (shouldBypass(url, request)) return

  // Network-first for navigations — never trap stale app HTML.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => undefined)
          }
          return response
        })
        .catch(() =>
          caches
            .match(request)
            .then((cached) => cached || caches.match('/dashboard')),
        ),
    )
    return
  }

  // Cache-first for content-hashed immutable Next.js static chunks.
  if (url.pathname.startsWith('/_next/static/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone()
              caches
                .open(CACHE_NAME)
                .then((cache) => cache.put(request, copy))
                .catch(() => undefined)
            }
            return response
          }),
      ),
    )
    return
  }

  // Network-first shell caching for other same-origin static assets.
  if (isStaticShellAsset(url.pathname)) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches
              .open(CACHE_NAME)
              .then((cache) => cache.put(request, copy))
              .catch(() => undefined)
          }
          return response
        })
        .catch(() => caches.match(request)),
    )
  }
})
