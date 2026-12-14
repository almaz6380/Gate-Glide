// Offline fuer die Browser-Version (GitHub Pages). In der App wird er nie registriert.
// Netz zuerst: Wer online ist, bekommt immer die neueste Fassung; offline kommt die
// zuletzt gesehene aus dem Zwischenspeicher. Darum muss hier keine Versionsnummer
// von Hand erhoeht werden (Vite haengt an jede Datei einen Pruefwert an).
const SPEICHER = 'gateglide-v2';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== SPEICHER) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const speicher = await caches.open(SPEICHER);
    try {
      const antwort = await fetch(req);
      if (antwort.ok) speicher.put(req, antwort.clone());
      return antwort;
    } catch {
      return (await speicher.match(req, { ignoreSearch: true })) || (await speicher.match('./index.html')) || Response.error();
    }
  })());
});
