// myHEALTH service worker, served as myHEALTH_sw.js. Registered by the app with scope './myHEALTH' (only myHEALTH's
// own pages). It shows the reminders Claude's helper sends (Web Push) and opens the app when one is tapped.
// It caches NOTHING and has no fetch handler, so the app and its updates always load fresh from the site.
// (v1: first version, 29 Dec 2026. Pairs with app v13.)
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

function show(d) {
  d = d || {};
  return self.registration.showNotification(d.title || 'myHEALTH', {
    body: d.body || '', tag: d.tag || 'myhealth', data: { url: d.url || 'myHEALTH.html' } });
}
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : '' }; }
  e.waitUntil(show(d));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || 'myHEALTH.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope) && 'focus' in c) return c.focus();
    return self.clients.openWindow(url);
  }));
});
// lets a test page show a notification through the same code path as a real push
self.addEventListener('message', e => { if (e.data && e.data.type === 'test') e.waitUntil(show(e.data.d)); });
