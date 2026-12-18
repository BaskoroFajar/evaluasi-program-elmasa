// Service worker Evaluasi Program ELMASA
// Ganti nomor versi di bawah setiap kali index.html diperbarui agar HP mengambil versi baru.
const VERSI = 'elmasa-v1';
const FILE_UTAMA = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(VERSI).then((c) => c.addAll(FILE_UTAMA)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nama) => Promise.all(nama.filter((n) => n !== VERSI).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;

  // Halaman: coba internet dulu (supaya selalu terbaru), jika offline pakai cache.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const salinan = res.clone();
          caches.open(VERSI).then((c) => c.put('./index.html', salinan));
          return res;
        })
        .catch(() => caches.match('./index.html').then((r) => r || caches.match('./')))
    );
    return;
  }

  // File lain: cache dulu, lalu internet.
  e.respondWith(
    caches.match(req).then((cache) =>
      cache || fetch(req).then((res) => {
        const salinan = res.clone();
        caches.open(VERSI).then((c) => c.put(req, salinan));
        return res;
      })
    )
  );
});
