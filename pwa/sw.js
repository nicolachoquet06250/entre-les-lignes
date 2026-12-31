// The build supplies version, assets and routes relative to the deployment directory.
const scope = self.registration.scope
const prefix = 'entre-les-lignes:' + scope + ':'
const current = prefix + version
const resources = new Set(assets.map(path => new URL(path, scope).href))

self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache =>
    cache.addAll(['./', ...assets].map(path => new Request(new URL(path, scope), {cache:'reload'})))
  ).then(() => self.skipWaiting()))
})

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys
    .filter(key => key.startsWith(prefix) && key !== current)
    .map(key => caches.delete(key)))).then(() => self.clients.claim()))
})

async function navigate(request) {
  try {
    return await fetch(request, {cache:"no-cache"})
  } catch {
    // All pages use the same app. Preserve the requested URL for the book router.
    const shell = await caches.match(scope, {cacheName:current})
    const html = await shell.text()
    return new Response(html.replace('<head>', '<head><base href="' + scope + '">'), {
      headers: {'Content-Type':'text/html; charset=utf-8'}
    })
  }
}

self.addEventListener('fetch', event => {
  const request = event.request
  if (request.method !== 'GET' || !request.url.startsWith(scope)) return
  const path = request.url.slice(scope.length).split('?')[0].replace(/index\.html$/, '')
  if (request.mode === 'navigate' && routes.includes(path)) {
    event.respondWith(navigate(request))
  } else if (resources.has(request.url)) {
    event.respondWith(caches.match(request, {cacheName:current}).then(hit => hit || fetch(request)))
  }
})
