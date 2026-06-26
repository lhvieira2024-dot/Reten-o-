const CACHE_NAME = 'retencao-v1';
const FILES_TO_CACHE = ['./index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(FILES_TO_CACHE))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});

// Recebe pedido da página para disparar uma notificação local (alarme vencido)
self.addEventListener('message', (event) => {
  const data = event.data || {};
  if (data.type === 'SHOW_ALARM') {
    self.registration.showNotification('⏰ VENCEU: ' + data.nome, {
      body: 'O item "' + data.nome + '" venceu agora. Toque para abrir o app.',
      tag: 'alarme-' + data.id,
      requireInteraction: true,
      vibrate: [400, 200, 400, 200, 400],
      icon: './icon-192.png',
      badge: './icon-192.png',
      renotify: true,
    });
  }
});

// Ao tocar na notificação, abre/foca o app
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window' }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('./index.html');
    })
  );
});
