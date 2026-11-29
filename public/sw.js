// =============================================================================
// AgentDaemon Command Centre — Service Worker
// Handles Web Push notifications, deep-link clicks, and safe offline fallback.
// SECURITY: Never caches /api/*, /admin/*, or authenticated responses.
// =============================================================================

const SW_VERSION = "command-centre-v2";
const OFFLINE_ASSETS = ["/offline.html", "/apple-touch-icon.png", "/icon-192.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(SW_VERSION);
      await cache.addAll(OFFLINE_ASSETS).catch(() => {});
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys.filter((k) => k !== SW_VERSION).map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  // Never intercept or cache API calls or cross-origin requests
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  // For navigation requests (including /admin/*), always go to the network
  // and fall back ONLY to the static /offline.html shell if offline.
  // Never cache /admin/* responses.
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cached = await caches.match("/offline.html");
        return cached || new Response("Offline", { status: 503, headers: { "Content-Type": "text/plain" } });
      }),
    );
  }
});

self.addEventListener("push", (event) => {
  if (!event.data) return;

  let data = {
    title: "AgentDaemon Command Centre",
    body: "New customer support activity.",
    tag: "agentdaemon-support",
    url: "/admin/conversations",
  };

  try {
    const parsed = event.data.json();
    data = { ...data, ...parsed };
  } catch {
    data.body = event.data.text() || data.body;
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/icon-192.png",
      badge: "/icon-32.png",
      tag: data.tag,
      renotify: true,
      data: { url: data.url || "/admin/conversations" },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetPath =
    (event.notification.data && event.notification.data.url) ||
    "/admin/conversations";
  const targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    (async () => {
      const allClients = await self.clients.matchAll({
        type: "window",
        includeUncontrolled: true,
      });

      for (const client of allClients) {
        if (client.url.startsWith(self.location.origin) && "focus" in client) {
          await client.focus();
          if ("navigate" in client) {
            await client.navigate(targetUrl);
          }
          return;
        }
      }

      if (self.clients.openWindow) {
        await self.clients.openWindow(targetUrl);
      }
    })(),
  );
});
