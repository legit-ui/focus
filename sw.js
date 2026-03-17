// PlanIt Service Worker - Push Notification Support

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  event.respondWith(fetch(event.request));
});

// Handle incoming push messages from server
self.addEventListener('push', (event) => {
  let data = { title: 'PlanIt Reminder', body: 'You have a new reminder!', icon: '/icon-192.png' };

  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data.body = event.data.text();
    }
  }

  const options = {
    body: data.body,
    icon: data.icon || 'https://cdn-icons-png.flaticon.com/512/10691/10691830.png',
    badge: 'https://cdn-icons-png.flaticon.com/512/10691/10691830.png',
    vibrate: [200, 100, 200],
    data: { url: data.url || '/' },
    requireInteraction: true,
    actions: [
      { action: 'open', title: 'Open App' },
      { action: 'dismiss', title: 'Dismiss' }
    ]
  };

  event.waitUntil(
    self.registration.showNotification(data.title, options)
  );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  if (event.action === 'dismiss') return;

  const urlToOpen = (event.notification.data && event.notification.data.url) || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      return clients.openWindow(urlToOpen);
    })
  );
});

// Background sync - fires even when app is closed
self.addEventListener('sync', (event) => {
  if (event.tag === 'check-reminders') {
    event.waitUntil(checkAndFireReminders());
  }
});

async function checkAndFireReminders() {
  try {
    const cache = await caches.open('planit-reminders-v1');
    const response = await cache.match('reminders');
    if (!response) return;

    const reminders = await response.json();
    const now = new Date();
    const currentDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    for (const reminder of reminders) {
      const isToday = reminder.date === currentDate;
      const isDaily = reminder.repeat === 'daily';
      if (reminder.remindMe && (isToday || isDaily) && reminder.time === currentTime) {
        await self.registration.showNotification(`Reminder: ${reminder.title}`, {
          body: `It's time for "${reminder.title}"`,
          icon: 'https://cdn-icons-png.flaticon.com/512/10691/10691830.png',
          vibrate: [200, 100, 200],
          requireInteraction: true,
          tag: `reminder-${reminder.id}`
        });
      }
    }
  } catch (e) {
    console.error('SW: checkAndFireReminders failed', e);
  }
}

// Allow app to sync reminders into SW cache (works when app is in background)
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SYNC_REMINDERS') {
    caches.open('planit-reminders-v1').then(cache => {
      cache.put('reminders', new Response(JSON.stringify(event.data.reminders)));
    });
  }
});
