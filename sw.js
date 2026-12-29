const CACHE_NAME = 'roujiamo-sim-v10';
const ASSETS = [
  './',
  './index.html',
  './styles.css',
  './manifest.webmanifest',
  './icon.svg',
  './img/kendaraan/rxking.webp',
  './img/lingkungan/ruko_indo.png',
  './img/lingkungan/ruko_indo_modern.png',
  './img/sprites/bunWhole.png',
  './img/sprites/bunSliced.png',
  './img/sprites/bunStuffed.png',
  './img/sprites/packedRoujiamo.png',
  './img/sprites/beefChunks.png',
  './img/sprites/chickenChunks.png',
  './img/sprites/mixedMinced.png',
  './img/sprites/tray_cumi.png',
  './img/sprites/tray_telur.png',
  './img/sprites/tray_tahu.png',
  './img/sprites/basin_cabai_rawit.png',
  './img/sprites/basin_daun_bawang.png',
  './img/sprites/basin_bawang_goreng.png',
  './img/sprites/basin_acar_timun.png',
  './img/sprites/basin_sambal_cabai.png',
  './img/sprites/basin_kecap_kaldu.png',
  './js/realtime.js',
  './js/world_biomes.js',
  './js/world_catalog.js',
  './js/world_map.js',
  './js/config.js',
  './js/audio.js',
  './js/sprites.js',
  './js/particles.js',
  './js/hands.js',
  './js/state.js',
  './js/renderer.js',
  './js/game.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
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
  // Never cache live Open-Meteo weather API requests!
  if (url.hostname.includes('open-meteo.com')) return;
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).catch(() => caches.match('./index.html')))
  );
});
