const CACHE_NAME = "login-app-cache-v1";
const urlsToCache = [
  "index.html",
  "login.html",
  "registro.html",
  "sensores.html",
  "notificaciones.html",
  "librerias.html",
  "depuracion.html",
  "empaquetado.html",
  "distribucion.html",
  "style.css",
  "app.js",
  "db.js",
  "manifest.json"
];

// Instalación del Service Worker y cache de archivos
self.addEventListener("install", (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
        .then((cache) => cache.addAll(urlsToCache))
        .then(() => self.skipWaiting())
    );
});

// Activación del SW
self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches.keys().then((keys) => {
            return Promise.all(
                keys.map((key) => {
                    if (key !== CACHE_NAME) return caches.delete(key);
                })
            );
        })
    );
    self.clients.claim();
});

// Interceptar solicitudes y responder desde cache si es posible
self.addEventListener("fetch", (event) => {
    event.respondWith(
        caches.match(event.request)
        .then((response) => {
            return response || fetch(event.request);
        })
    );
});
