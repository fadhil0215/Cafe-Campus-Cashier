const SW_VERSION = 'v6';

self.addEventListener('install', event => {
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener('push', event => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = {
      title: '🔔 Cafe Campus',
      body: event.data ? event.data.text() : 'Pembaruan pesanan Anda.'
    };
  }

  const title = data.title || '🔔 Cafe Campus';
  const options = {
    body: data.body || 'Pesanan Anda telah diperbarui!',
    icon: '/assets/icon.png',
    badge: '/assets/icon.png',
    vibrate: [1000, 300, 1000, 300, 1500, 500, 2000],
    requireInteraction: true,
    renotify: true,
    silent: false,
    tag: data.tag || ('cafe-campus-' + Date.now()),
    data: {
      url: data.url || '/'
    },
    actions: [
      { action: 'open', title: '☕ Buka Status Pesanan' }
    ]
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', event => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) ? event.notification.data.url : '/';
  let targetPath = '/';
  try { targetPath = new URL(targetUrl, self.location.origin).pathname; } catch {}

  event.waitUntil((async () => {
    const clientList = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const client of clientList) {
      let cPath = '';
      try { cPath = new URL(client.url).pathname; } catch {}
      if ('focus' in client && (cPath === targetPath || cPath.includes('/track/') || cPath.includes('/admin'))) {
        try {
          if (typeof client.navigate === 'function' && cPath !== targetPath) {
            await client.navigate(targetUrl);
          }
        } catch {}
        return client.focus();
      }
    }
    if (clients.openWindow) {
      return clients.openWindow(targetUrl);
    }
  })());
});
