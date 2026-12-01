const CACHE_NAME = "quickcalc-us-v3";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./take-home-pay.html",
  "./hourly-to-salary.html",
  "./budget-50-30-20.html",
  "./mortgage-calculator.html",
  "./rent-affordability.html",
  "./auto-loan.html",
  "./compound-interest.html",
  "./cd-savings.html",
  "./401k-retirement.html",
  "./debt-payoff.html",
  "./freelance-rate.html",
  "./tip-calculator.html",
  "./percentage-calculator.html",
  "./scientific-calculator.html",
  "./about.html",
  "./privacy.html",
  "./manifest.webmanifest",
  "./assets/css/styles.css",
  "./assets/js/common.js",
  "./assets/js/calculators.js",
  "./assets/js/hub-app.js",
  "./assets/favicon.svg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match("./index.html")))
  );
});
