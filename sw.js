/// <reference lib="webworker" />

/**
 * Service Worker for Metronome PWA
 * Provides offline functionality and caching
 */

const CACHE_NAME = "metronome-v1";

/**
 * Files to cache for offline use
 * @type {string[]}
 */
const CACHE_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./src/main.js",
  "./src/components/MetronomeApp.js",
  "./src/components/Pendulum.js",
  "./src/components/BpmDisplay.js",
  "./src/components/TempoMarkings.js",
  "./src/components/Settings.js",
  "./src/components/BeatIndicator.js",
  "./src/state/metronome-store.js",
  "./src/utils/constants.js",
  "./src/utils/storage.js",
  "./src/utils/physics.js",
  "./src/utils/audio.js",
  "./src/styles/main.css",
  "./src/styles/themes.css",
  "./src/styles/animations.css",
  "./public/icons/favicon.ico",
  "./public/icons/favicon.svg",
  "./public/icons/apple-touch-icon.png",
];

/**
 * Install event - cache all static assets
 */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => {
        console.log("Caching app files");
        return cache.addAll(CACHE_FILES);
      })
      .then(() => {
        // Activate immediately
        return self.skipWaiting();
      })
  );
});

/**
 * Activate event - clean up old caches
 */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames
            .filter((name) => name !== CACHE_NAME)
            .map((name) => {
              console.log("Deleting old cache:", name);
              return caches.delete(name);
            })
        );
      })
      .then(() => {
        // Take control of all clients immediately
        return self.clients.claim();
      })
  );
});

/**
 * Fetch event - serve from cache, fallback to network
 */
self.addEventListener("fetch", (event) => {
  // Only handle GET requests
  if (event.request.method !== "GET") {
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Return cached response and update cache in background
        fetchAndCache(event.request);
        return cachedResponse;
      }

      // Not in cache, fetch from network
      return fetch(event.request)
        .then((response) => {
          // Don't cache non-ok responses or non-same-origin requests
          if (!response.ok || response.type !== "basic") {
            return response;
          }

          // Cache the fetched response
          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        })
        .catch(() => {
          // Network failed, try to return a fallback
          if (event.request.destination === "document") {
            return caches.match("./index.html");
          }

          // Return an error response
          return new Response("Offline", { status: 503 });
        });
    })
  );
});

/**
 * Fetch and update cache in background
 * @param {Request} request
 */
async function fetchAndCache(request) {
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      const cache = await caches.open(CACHE_NAME);
      cache.put(request, response);
    }
  } catch (error) {
    // Network unavailable, ignore
  }
}

/**
 * Handle messages from the main thread
 */
self.addEventListener("message", (event) => {
  if (event.data === "skipWaiting") {
    self.skipWaiting();
  }
});
