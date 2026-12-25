/* =====================================================================
   DAKSHA LAB – SAVED COPY FOR SLOW OR LOST CONNECTIONS (service worker)
   Pages, prices and settings always come from the internet first. The saved
   copy is used only if the network fails or takes longer than TIMEOUT_MS.
   Images show from the saved copy at once and refresh in the background.
   The admin page never uses the saved copy: it must edit the live settings.
   ===================================================================== */
const CACHE = "daksha-v1", TIMEOUT_MS = 5000, ADMIN = "dakshalab-bagalkot-admin.html";
const FILES = ["./", "index.html", "tests.html", "packages.html", "book.html", "about.html", "faq.html", "contact.html", "policies.html",
  "styles.css", "config.js", "data.js", "layout.js", "app.js", "logo-drop.svg", "banner-bagalkot.svg"];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then(c => Promise.allSettled(FILES.map(f => c.add(f)))));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("daksha-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const r = e.request, url = new URL(r.url);
  if (r.method !== "GET" || url.origin !== self.location.origin) return;
  if (url.pathname.endsWith(ADMIN) || r.referrer.includes(ADMIN)) return;
  const key = url.origin + url.pathname; // tests.html?q=sugar and tests.html are the same page
  const saved = caches.open(CACHE).then(c => c.match(key));
  const network = fetch(r).then(async res => {
    if (res.ok) { const copy = res.clone(); await (await caches.open(CACHE)).put(key, copy); }
    return res;
  });
  e.waitUntil(network.catch(() => {}));
  if (r.destination === "image") { e.respondWith(saved.then(s => s || network)); return; }
  const slow = new Promise(res => setTimeout(res, TIMEOUT_MS));
  e.respondWith(Promise.race([network, slow]).catch(() => null).then(async res => res || (await saved) || network));
});
