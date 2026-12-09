// Service worker: dipakai agar notifikasi timer bisa muncul & diklik (termasuk di HP).
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    cs.forEach(c => c.postMessage('stop-alarm'));
    if (cs[0]) return cs[0].focus();
    return self.clients.openWindow('/');
  }));
});
