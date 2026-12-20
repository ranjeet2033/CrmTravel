// 4. Push Notification Event Listener
self.addEventListener('push', (event) => {
  if (!event.data) return;

  try {
    const data = event.data.json();
    const title = data.title || 'Nexus Enterprise CRM';
    const options = {
      body: data.body || 'New customer activity recorded',
      icon: data.icon || '/icons/icon.svg',
      badge: '/icons/icon.svg',
      tag: data.tag || 'crm-notification',
      data: {
        url: data.url || '/',
      },
      vibrate: [100, 50, 100],
    };

    event.waitUntil(self.registration.showNotification(title, options));
  } catch (err) {
    const text = event.data.text();
    event.waitUntil(
      self.registration.showNotification('Nexus Enterprise CRM', {
        body: text,
        icon: '/icons/icon.svg',
      })
    );
  }
});

// 5. Notification Click Handler with Deep-Link Navigation
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = event.notification.data?.url || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // Focus existing tab if open
      for (const client of windowClients) {
        if (client.url === new URL(targetUrl, self.location.origin).href && 'focus' in client) {
          return client.focus();
        }
      }
      // Otherwise open new window
      if (clients.openWindow) {
        return clients.openWindow(targetUrl);
      }
    })
  );
});
