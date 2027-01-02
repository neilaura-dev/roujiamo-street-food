const CACHE_NAME = 'martabak-telor-sim-v60';
const STATIC_IMAGES = [
  './icon.svg',
  './img/icon-192.png',
  './img/icon-512.png',
  './img/kendaraan/rxking.webp',
  './img/kendaraan/pickup.webp',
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
  './img/sprites/tray_telur.png',
  './img/sprites/basin_cabai_rawit.png',
  './img/sprites/basin_daun_bawang.png',
  './img/sprites/basin_bawang_goreng.png',
  './img/sprites/basin_acar_timun.png',
  './img/sprites/basin_sambal_cabai.png',
  './img/sprites/basin_kecap_kaldu.png',
  './img/sprites/realWokPan.png',
  './img/sprites/realDoughStretched.png',
  './img/sprites/lpgMelon.png',
  './img/sprites/lpgBright.png',
  './img/sprites/bottles.png',
  './img/sprites/bottlesPro.png',
  './img/sprites/tissueCloth.png',
  './img/sprites/tissuePro.png',
  './img/sprites/qrisStand.png',
  './img/sprites/cutBoardWood.png',
  './img/sprites/kapeResting.png',
  './img/sprites/sutilResting.png',
  './img/sprites/realWaitingChairPlastic.png',
  './img/sprites/realWaitingBenchWood.png',
  './img/sprites/realWaitingCafeSet.png',
  './img/sprites/realHandKneadLeft.png',
  './img/sprites/realHandKneadRight.png',
  './img/sprites/realHandSutil.png',
  './img/sprites/realHandKape.png',
  './img/sprites/employeeStand.png',
  './img/sprites/cust_indo_m1.png',
  './img/sprites/cust_indo_f1.png',
  './img/sprites/cust_indo_m2.png',
  './img/sprites/cust_indo_f2.png',
  './img/sprites/cust_ojol_green.png',
  './img/sprites/cust_ojol_orange.png',
  './img/sprites/cust_global_m1.png',
  './img/sprites/cust_global_f1.png',
  './img/sprites/gerobakAwningRoof.png',
  './img/sprites/gerobakStainlessDeck.png',
  './img/sprites/gerobakWoodFrame.png',
  './img/sprites/stoveBurnerGrate.png'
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
    || url.pathname.endsWith('.webmanifest')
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
