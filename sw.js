/* The site has moved. This removes the saved copy that the old site kept on visitors' phones. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("daksha-")).map(k => caches.delete(k)))).then(() => self.registration.unregister())));
