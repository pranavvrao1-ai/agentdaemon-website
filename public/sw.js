// =============================================================================
// AgentDaemon Command Centre — Service Worker
// Handles Web Push notifications, deep-link clicks, delivery receipts,
// and safe offline fallback.
// SECURITY: Never caches /api/*, /admin/*, or authenticated responses.
// =============================================================================

const SW_VERSION = "command-centre-v4";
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

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "GET_VERSION" && event.ports && event.ports[0]) {
    event.ports[0].postMessage({ version: SW_VERSION });
  }
});

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (
    event.request.method !== "GET" ||
    url.origin !== self.location.origin ||
    url.pathname.startsWith("/api/")
  ) {
    return;
  }

  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request).catch(async () => {
        const cached = await caches.match("/offline.html");
        return (
          cached ||
          new Response("Offline", {
            status: 503,
            headers: { "Content-Type": "text/plain" },
          })
        );
      }),
    );
  }
});

async function sendReceipt(deliveryId, receiptToken, stage, detail) {
  if (!deliveryId || !receiptToken) return;
  try {
    await fetch("/api/admin/push/receipt", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deliveryId,
        receiptToken,
        stage,
        detail: { swVersion: SW_VERSION, ...(detail || {}) },
      }),
    });
  } catch {
    // Telemetry must never block notification display
  }
}

self.addEventListener("push", (event) => {
  const work = (async () => {
    let data = {
      title: "AgentDaemon Command Centre",
      body: "New customer support activity.",
      tag: "agentdaemon-support",
      url: "/admin/conversations",
      eventType: "new_message",
      timestamp: Date.now(),
      minimal: false,
      deliveryId: null,
      receiptToken: null,
    };

    let rawText = "";
    if (event.data) {
      try {
        rawText = event.data.text();
        const parsed = JSON.parse(rawText);
        if (parsed && typeof parsed === "object") {
          data = { ...data, ...parsed };
        }
      } catch {
        if (rawText) data.body = rawText.slice(0, 140);
      }
    }

    if (!data.title || typeof data.title !== "string") {
      data.title = "AgentDaemon Command Centre";
    }
    if (!data.body || typeof data.body !== "string") {
      data.body = "New customer support activity.";
    }

    const receiptPromises = [];
    if (data.deliveryId && data.receiptToken) {
      receiptPromises.push(
        sendReceipt(data.deliveryId, data.receiptToken, "PUSH_EVENT_RECEIVED"),
        sendReceipt(data.deliveryId, data.receiptToken, "PAYLOAD_PARSED"),
        sendReceipt(data.deliveryId, data.receiptToken, "SHOW_NOTIFICATION_STARTED"),
      );
    }

    const notificationData = {
      url: data.url || "/admin/conversations",
      deliveryId: data.deliveryId || null,
      receiptToken: data.receiptToken || null,
    };

    const minimalOptions = {
      body: data.body,
      icon: "/icon-192.png",
      tag: data.tag || "agentdaemon-support",
      renotify: true,
      data: notificationData,
    };

    const fullOptions = data.minimal
      ? minimalOptions
      : {
          ...minimalOptions,
          badge: "/icon-32.png",
          timestamp: data.timestamp || Date.now(),
          vibrate: [160, 80, 160],
          requireInteraction: data.eventType === "human_request",
          actions: [{ action: "open", title: "Reply" }],
        };

    try {
      await self.registration.showNotification(data.title, fullOptions);
      if (data.deliveryId && data.receiptToken) {
        receiptPromises.push(
          sendReceipt(data.deliveryId, data.receiptToken, "SHOW_NOTIFICATION_RESOLVED", {
            fallbackUsed: false,
          }),
        );
      }
    } catch (firstErr) {
      try {
        await self.registration.showNotification(data.title, {
          body: data.body,
          data: notificationData,
        });
        if (data.deliveryId && data.receiptToken) {
          receiptPromises.push(
            sendReceipt(data.deliveryId, data.receiptToken, "SHOW_NOTIFICATION_RESOLVED", {
              fallbackUsed: true,
            }),
          );
        }
      } catch (secondErr) {
        const err = secondErr || firstErr;
        if (data.deliveryId && data.receiptToken) {
          receiptPromises.push(
            sendReceipt(data.deliveryId, data.receiptToken, "SHOW_NOTIFICATION_FAILED", {
              errorName: err && err.name ? String(err.name) : "Error",
              errorMessage: err && err.message ? String(err.message) : "showNotification failed",
            }),
          );
        }
      }
    }

    await Promise.allSettled(receiptPromises);
  })();

  event.waitUntil(work);
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const nData = event.notification.data || {};
  const targetPath = nData.url || "/admin/conversations";
  const targetUrl = new URL(targetPath, self.location.origin).href;

  event.waitUntil(
    (async () => {
      if (nData.deliveryId && nData.receiptToken) {
        await sendReceipt(nData.deliveryId, nData.receiptToken, "NOTIFICATION_CLICKED");
      }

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
