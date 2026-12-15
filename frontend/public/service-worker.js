
const CACHE_NAME = "foodorder-pwa-v1";
const APP_SHELL_CACHE = `${CACHE_NAME}-shell`;
const STATIC_CACHE = `${CACHE_NAME}-static`;
const IMAGE_CACHE = `${CACHE_NAME}-images`;

const OFFLINE_URL = "/offline.html";
const MAX_IMAGE_CACHE = 100;

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(APP_SHELL_CACHE)
      .then((cache) => cache.addAll(["/", OFFLINE_URL]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        const validCaches = [
          APP_SHELL_CACHE,
          STATIC_CACHE,
          IMAGE_CACHE,
        ];

        return Promise.all(
          cacheNames
            .filter(
              (name) =>
                name.startsWith("foodorder-pwa-") &&
                !validCaches.includes(name),
            )
            .map((name) => caches.delete(name)),
        );
      })
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  if (request.method !== "GET") {
    return;
  }

  // Handle image requests, including external images.
  if (request.destination === "image") {
    event.respondWith(
      (async () => {
        const cache = await caches.open(IMAGE_CACHE);

        // 1. Return cached image if available.
        const cachedResponse = await cache.match(request);

        if (cachedResponse) {
          return cachedResponse;
        }

        // 2. Fetch image from network.
        try {
          const response = await fetch(request);

          // Opaque responses are allowed for cross-origin
          // images requested using no-cors mode.
          if (response.ok || response.type === "opaque") {
            await cache.put(request, response.clone());

            // Keep the image cache within the configured limit.
            const keys = await cache.keys();

            if (keys.length > MAX_IMAGE_CACHE) {
              await cache.delete(keys[0]);
            }
          }

          return response;
        } catch (error) {
          console.warn("Unable to load image:", request.url);

          // No cached image and no network connection.
          return new Response("", {
            status: 504,
            statusText: "Image unavailable offline",
          });
        }
      })(),
    );

    return;
  }

  // Only handle remaining requests from the same origin.
  if (url.origin !== self.location.origin) {
    return;
  }

  // Never cache API responses.
  if (url.pathname.startsWith("/api/") || url.pathname === "/api") {
    return;
  }

  // Navigation: network-first, then app shell/offline fallback.
  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const responseToCache = response.clone();

            caches.open(APP_SHELL_CACHE).then((cache) => {
              cache.put("/", responseToCache);
            });
          }

          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match("/");
          return cachedPage || caches.match(OFFLINE_URL);
        }),
    );

    return;
  }

  // Cache-first for Webpack assets, icons, and manifest.
  const isStaticAsset =
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/icons/") ||
    url.pathname === "/manifest.json";

  if (isStaticAsset) {
    event.respondWith(
      caches.match(request).then(async (cachedResponse) => {
        if (cachedResponse) {
          return cachedResponse;
        }

        const response = await fetch(request);

        if (response.ok) {
          const cache = await caches.open(STATIC_CACHE);
          await cache.put(request, response.clone());
        }

        return response;
      }),
    );
  }
});
