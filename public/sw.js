// Retira la versión anterior del service worker en navegadores que ya la tenían.
// No se registra en visitas nuevas ni intercepta solicitudes.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter((name) =>
      ['coop-static-coop-carhue-', 'coop-pages-coop-carhue-', 'coop-assets-coop-carhue-']
        .some((prefix) => name.startsWith(prefix))
    ).map((name) => caches.delete(name)));
    await self.registration.unregister();
  })());
});
