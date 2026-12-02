// Service Worker for CareerMap - Base-Path Safe Performance Optimization
const CACHE_NAME = "careermap-v4";
const STATIC_CACHE = "careermap-static-v4";
const SCOPE_URL = self.registration ? self.registration.scope : "/";

// Assets to cache on install relative to Service Worker scope (works on GitHub Pages /Career-Map/ and Vercel /)
const STATIC_ASSETS = [
  SCOPE_URL,
  `${SCOPE_URL}favicon.svg`,
  `${SCOPE_URL}favicon.ico`,
  `${SCOPE_URL}icon-192.png`,
  `${SCOPE_URL}icon-512.png`,
  `${SCOPE_URL}logo.svg`,
  `${SCOPE_URL}placeholder.svg`,
];

// Install event - cache valid static assets safely
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(STATIC_CACHE)
      .then((cache) =>
        Promise.all(
          STATIC_ASSETS.map((url) =>
            cache.add(url).catch(() => null)
          )
        )
      )
      .then(() => self.skipWaiting()),
  );
});

// Activate event - clean up old caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((cacheName) => {
              return cacheName !== CACHE_NAME && cacheName !== STATIC_CACHE;
            })
            .map((cacheName) => {
              console.log("Deleting old cache:", cacheName);
              return caches.delete(cacheName);
            }),
        );
      })
      .then(() => self.clients.claim()),
  );
});

// Fetch event - serve from cache with network fallback
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Skip non-GET requests
  if (request.method !== "GET") {
    return;
  }

  // Skip cross-origin requests
  if (!request.url.startsWith(self.location.origin)) {
    return;
  }

  // Network-first for HTML navigations so updated deployments appear immediately
  if (request.mode === "navigate" || (request.headers.get("accept") || "").includes("text/html")) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === "basic") {
            const clone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
          }
          return response;
        })
        .catch(() => caches.match(request).then((m) => m || caches.match(SCOPE_URL)))
    );
    return;
  }

  // Stale/cache-first for immutable hashed assets
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }

      return fetch(request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== "basic") {
            return response;
          }
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
          return response;
        });
    }),
  );
});

// Background sync for job auto-fetch
self.addEventListener("sync", (event) => {
  if (event.tag === "job-auto-fetch") {
    event.waitUntil(
      fetch("/api/jobs/auto-fetch", { method: "POST" })
        .then((response) => {
          console.log("Auto-fetch jobs completed");
        })
        .catch((error) => {
          console.error("Auto-fetch jobs failed:", error);
        }),
    );
  }
});

// Push notifications for new jobs (future enhancement)
self.addEventListener("push", (event) => {
  if (event.data) {
    const data = event.data.json();
    const options = {
      body: data.body || "New job opportunities available",
      icon: "/logo.png",
      badge: "/logo.png",
      tag: "job-notification",
      actions: [
        {
          action: "view",
          title: "View Jobs",
        },
        {
          action: "dismiss",
          title: "Dismiss",
        },
      ],
    };

    event.waitUntil(
      self.registration.showNotification(data.title || "CareerMap", options),
    );
  }
});

// Handle notification clicks
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  if (event.action === "view") {
    event.waitUntil(clients.openWindow("/latest-jobs"));
  }
});
