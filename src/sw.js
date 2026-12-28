import { precacheAndRoute } from 'workbox-precaching'

precacheAndRoute(self.__WB_MANIFEST)

self.addEventListener('push', (event) => {
  let bodyText = '明日提出のプリントがあります'
  let printId = null

  if (event.data) {
    const rawText = event.data.text()

    try {
      const json = JSON.parse(rawText)

      bodyText = json.body || rawText
      printId = json.printId || null
    } catch {
      bodyText = rawText
    }
  }

  const url = printId
    ? `/?printId=${encodeURIComponent(printId)}`
    : '/'

  event.waitUntil(
    self.registration.showNotification('PrintBox', {
      body: bodyText,
      tag: `print-due-${printId || 'notification'}`,
      data: {
        url,
        printId,
      },
    }),
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const url = event.notification.data?.url || '/'

  event.waitUntil(
    self.clients
      .matchAll({
        type: 'window',
        includeUncontrolled: true,
      })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            return client
              .navigate(url)
              .then(() => client.focus())
          }
        }

        return self.clients.openWindow(url)
      }),
  )
})