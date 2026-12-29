// Push handlers, loaded into the generated service worker.
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch { d = { title: e.data && e.data.text() } }
  const title = d.title || 'MaintainMax'
  const id = d.tag && /^n\d+$/.test(d.tag) ? Number(d.tag.slice(1)) : null
  e.waitUntil(self.registration.showNotification(title, {
    body: d.body || '',
    icon: 'icon-192.png',
    badge: 'favicon.png',
    tag: d.tag || undefined,
    renotify: !!d.tag,   // a new one with the same tag rings again
    silent: false,
    requireInteraction: !!d.urgent,
    vibrate: d.urgent ? [400, 150, 400, 150, 800] : [200],
    dir: 'rtl',
    lang: 'ar',
    data: { id, link: d.link || '/' },
  }))
})
// Tapping the phone notification opens the app on its page and marks it seen.
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  const { id, link } = e.notification.data || {}
  const scope = self.registration.scope
  const url = scope + (id ? '?n=' + id : '') + '#' + (link || '/')
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const c = list.find((w) => w.url.startsWith(scope)) || list[0]
    if (c) { c.postMessage({ type: 'open-note', id, link: link || '/' }); return c.focus ? c.focus() : undefined }
    return self.clients.openWindow(url)
  }))
})
