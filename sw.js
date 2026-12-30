const CACHE_NAME = 'martabak-telor-sim-v31';
const STATIC_IMAGES = [
  './icon.svg',
  './img/kendaraan/rxking.webp',
  './img/lingkungan/ruko_indo.png',
  './img/lingkungan/ruko_indo_modern.png',
  './img/sprites/martabakDoughBowl.png',
  './img/sprites/martabakOpen.png',
  './img/sprites/martabakPale.png',
  './img/sprites/martabakGolden.png',
  './img/sprites/martabakCut.png',
  './img/sprites/martabakBoxOpen.png',
  './img/sprites/martabakBoxClosed.png',
  './img/sprites/martabakCup.png',
  './img/sprites/beefChunks.png',
  './img/sprites/chickenChunks.png',
  './img/sprites/mixedMinced.png',
  './img/sprites/tray_cumi.png',
  './img/sprites/tray_telur.png',
  './img/sprites/basin_cabai_rawit.png',
  './img/sprites/basin_daun_bawang.png',
  './img/sprites/basin_bawang_goreng.png',
  './img/sprites/basin_acar_timun.png',
  './img/sprites/basin_sambal_cabai.png',
  './img/sprites/basin_kecap_kaldu.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_IMAGES)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.hostname.includes('open-meteo.com') || url.hostname.includes('googleapis.com') || url.hostname.includes('gstatic.com')) return;

  const isCodeOrPage = event.request.mode === 'navigate'
    || url.pathname.endsWith('.html')
    || url.pathname.endsWith('.css')
    || url.pathname.endsWith('.js')
    || url.pathname.endsWith('/');

  // NETWORK-FIRST for HTML/CSS/JS so updates ALWAYS appear immediately on mobile without stale cache!
  if (isCodeOrPage) {
    event.respondWith(
      fetch(event.request, { cache: 'no-cache' })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first for heavy static food/scenery images
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((res) => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
      }
      return res;
    }).catch(() => cached))
  );
});
