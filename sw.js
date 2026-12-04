// Self-destructing service worker shipped at legacy PWA paths so browsers
// replace any cached worker from the old stringsync.com site, wipe its caches,
// unregister it, and reload open tabs into the new site without a hard reload.

self.addEventListener("install", () => {
	self.skipWaiting();
});

self.addEventListener("activate", (event) => {
	event.waitUntil(
		(async () => {
			if (typeof caches !== "undefined") {
				const keys = await caches.keys();
				await Promise.all(keys.map((key) => caches.delete(key)));
			}
			await self.registration.unregister();
			const windowClients = await self.clients.matchAll({
				type: "window",
				includeUncontrolled: true,
			});
			await Promise.all(
				windowClients.map((client) => {
					if ("navigate" in client) {
						return client.navigate(client.url).catch(() => {});
					}
					return undefined;
				}),
			);
		})(),
	);
});
