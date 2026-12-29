// World Map Lazy-Loader & Interactive Canvas Map Engine v7
// Powered by the-driver-2's 188-file Indonesia & Global Territory Database!
// - Zero startup bloat: only loads the specific province/country JS file on demand.
// - Accurate Haversine km distance calculation for motor/pickup trips & relocations.
// - Interactive 2D Canvas World/Indonesia Map showing your active stall, branches & clickable territories.

import { WORLD_CATALOG } from './world_catalog.js';
import { getRegionalEconomics, estimateTzOffsetFromLon } from './world_biomes.js';

const loadedFiles = new Set();
const registryByProvId = new Map();

function ensureGlobalAdapter() {
  if (typeof window === 'undefined') return;
  // Support kalbar.js which initializes its own full KK_WILAYAH object containing `.kalbar`
  if (window.KK_WILAYAH && window.KK_WILAYAH.kalbar && !registryByProvId.has('kalbar')) {
    registryByProvId.set('kalbar', {
      id: 'kalbar',
      nama: 'Kalimantan Barat',
      mapKab: window.KK_WILAYAH.kalbar,
      opsi: {}
    });
  }
  if (!window.KK_WILAYAH || !window.KK_WILAYAH._rjHooked) {
    const prevDaftar = window.KK_WILAYAH && typeof window.KK_WILAYAH.daftarProvinsi === 'function'
      ? window.KK_WILAYAH.daftarProvinsi
      : null;
    window.KK_WILAYAH = window.KK_WILAYAH || {};
    window.KK_WILAYAH.daftarProvinsi = (id, nama, mapKab, koridor, ibadah, opsi) => {
      registryByProvId.set(id, { id, nama, mapKab: mapKab || {}, koridor, ibadah, opsi: opsi || {} });
      if (prevDaftar) {
        try { prevDaftar(id, nama, mapKab, koridor, ibadah, opsi); } catch { /* ignore */ }
      }
    };
    window.KK_WILAYAH._rjHooked = true;
  }
  if (Array.isArray(window._KK_PENDING_PROV) && window._KK_PENDING_PROV.length) {
    for (const args of window._KK_PENDING_PROV) {
      window.KK_WILAYAH.daftarProvinsi.apply(null, args);
    }
    window._KK_PENDING_PROV = [];
  }
}

export function haversineKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2
    + Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function searchCatalog(query = '', filterMode = 'all') {
  const q = (query || '').trim().toLowerCase();
  return WORLD_CATALOG.filter((e) => {
    if (filterMode === 'id' && e.intl) return false;
    if (filterMode === 'intl' && !e.intl) return false;
    if (!q) return true;
    return e.name.toLowerCase().includes(q)
      || e.sample.toLowerCase().includes(q)
      || e.cc.toLowerCase().includes(q)
      || e.id.toLowerCase().includes(q);
  });
}

export function loadRegionData(entry) {
  return new Promise((resolve) => {
    if (!entry) return resolve(null);
    ensureGlobalAdapter();
    if (registryByProvId.has(entry.id)) {
      return resolve(formatRegionSpots(entry, registryByProvId.get(entry.id)));
    }
    if (typeof document === 'undefined') {
      return resolve(fallbackSingleSpot(entry));
    }
    if (loadedFiles.has(entry.file)) {
      const reg = registryByProvId.get(entry.id);
      return resolve(reg ? formatRegionSpots(entry, reg) : fallbackSingleSpot(entry));
    }

    const script = document.createElement('script');
    script.src = `./js/world_data/${entry.file}`;
    script.async = true;
    script.onload = () => {
      loadedFiles.add(entry.file);
      ensureGlobalAdapter();
      const reg = registryByProvId.get(entry.id);
      resolve(reg ? formatRegionSpots(entry, reg) : fallbackSingleSpot(entry));
    };
    script.onerror = () => resolve(fallbackSingleSpot(entry));
    document.head.appendChild(script);
  });
}

function fallbackSingleSpot(entry) {
  const econ = getRegionalEconomics(entry.cc, entry.id, 'kota', entry.sample || entry.name, entry.sample || entry.name);
  return [{
    id: `${entry.id}_center`,
    provId: entry.id,
    province: entry.name,
    city: entry.sample || entry.name,
    district: entry.sample || entry.name,
    streetName: `Jl. Utama ${entry.sample || entry.name}`,
    country: entry.intl ? entry.name : 'Indonesia',
    countryCode: entry.cc,
    lat: entry.lat,
    lon: entry.lon,
    medan: 'kota',
    tzOffsetHours: estimateTzOffsetFromLon(entry.lon, entry.cc),
    ...econ
  }];
}

function formatRegionSpots(entry, reg) {
  const spots = [];
  const mapKab = reg.mapKab || {};
  for (const [kabId, kab] of Object.entries(mapKab)) {
    const kecList = kab.kec || [];
    for (const kec of kecList) {
      const lat = Number(kec.lat ?? entry.lat);
      const lon = Number(kec.lon ?? entry.lon);
      const medan = kec.medan || 'kota';
      const econ = getRegionalEconomics(entry.cc, entry.id, medan, kab.nama || kec.nama, kec.nama);
      const desaArr = Array.isArray(kec.desa) ? kec.desa : [];
      const primaryStreet = desaArr[0] ? `${desaArr[0]}, ${kec.nama}` : kec.nama;
      spots.push({
        id: kec.id || `${kabId}_${kec.nama}`,
        provId: entry.id,
        province: reg.nama || entry.name,
        city: kab.nama || kec.nama,
        district: kec.nama,
        streetName: primaryStreet,
        subAreas: desaArr.slice(0, 6),
        country: entry.intl ? entry.name : 'Indonesia',
        countryCode: entry.cc,
        lat,
        lon,
        medan,
        tzOffsetHours: estimateTzOffsetFromLon(lon, entry.cc),
        ...econ
      });
    }
  }
  return spots.length ? spots : fallbackSingleSpot(entry);
}

// Render interactive lightweight World / Indonesia Radar Map inside World Map Modal!
export function renderWorldMapCanvas(canvas, activeGeo, filterMode = 'all', branches = [], highlightEntry = null) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;

  // Map bounding box: Indonesia zoom vs Full World projection
  const isIndoZoom = filterMode === 'id';
  const minLon = isIndoZoom ? 94 : -170;
  const maxLon = isIndoZoom ? 142 : 180;
  const minLat = isIndoZoom ? -12 : -58;
  const maxLat = isIndoZoom ? 8 : 74;

  const project = (lat, lon) => {
    const x = ((lon - minLon) / (maxLon - minLon)) * w;
    const y = ((maxLat - lat) / (maxLat - minLat)) * h;
    return [x, y];
  };

  // Deep ocean radar gradient
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0a192f');
  bg.addColorStop(1, '#0d253f');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle lat/lon graticule grid
  ctx.strokeStyle = 'rgba(125, 211, 252, 0.12)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo((w * i) / 6, 0); ctx.lineTo((w * i) / 6, h); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, (h * i) / 6); ctx.lineTo(w, (h * i) / 6); ctx.stroke();
  }

  // Equator line
  const [, eqY] = project(0, 0);
  if (eqY > 0 && eqY < h) {
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.22)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath(); ctx.moveTo(0, eqY); ctx.lineTo(w, eqY); ctx.stroke();
    ctx.setLineDash([]);
  }

  // Draw all 188+ catalog territory nodes as glowing geographic map points!
  for (const e of WORLD_CATALOG) {
    if (isIndoZoom && e.intl) continue;
    const [px, py] = project(e.lat, e.lon);
    if (px < -4 || px > w + 4 || py < -4 || py > h + 4) continue;
    const isSel = highlightEntry && highlightEntry.id === e.id;
    ctx.fillStyle = isSel ? '#fde047' : (e.intl ? 'rgba(56, 189, 248, 0.72)' : 'rgba(74, 222, 128, 0.85)');
    ctx.beginPath();
    ctx.arc(px, py, isSel ? 5.2 : (isIndoZoom ? 3.2 : 2.1), 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw owned branches as golden stars/pins!
  for (const br of branches || []) {
    const [bx, by] = project(br.lat, br.lon);
    if (bx < 0 || bx > w || by < 0 || by > h) continue;
    ctx.fillStyle = '#fbbf24';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(bx, by, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Draw player's active cart GPS beacon!
  if (activeGeo) {
    const [ax, ay] = project(activeGeo.lat, activeGeo.lon);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(ax, ay, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(ax, ay, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }

  // Legend label
  ctx.fillStyle = 'rgba(10, 18, 32, 0.78)';
  ctx.beginPath(); ctx.roundRect(6, h - 22, w - 12, 17, 5); ctx.fill();
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 9px -apple-system, sans-serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  const lbl = activeGeo ? `📍 ${activeGeo.district || activeGeo.city}, ${activeGeo.province} (${activeGeo.lat.toFixed(2)}, ${activeGeo.lon.toFixed(2)})` : 'Peta Dunia';
  ctx.fillText(lbl, 12, h - 13.5);
}
