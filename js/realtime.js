// Real-Time WIB / Local Timezone Clock, Calendar Events (New Year 2027, Ramadhan, etc.),
// Real Astronomy Sun Elevation, and Open-Meteo Live Weather Engine (with offline seasonal fallback).

const HARI_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const BULAN_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// Default coordinates (Jakarta WIB) — dynamically overridden by World Map in v7!
export const DEFAULT_GEO = {
  city: 'Jakarta Pusat',
  province: 'DKI Jakarta',
  country: 'Indonesia',
  countryCode: 'id',
  lat: -6.1754,
  lon: 106.8272,
  tzOffsetHours: 7,
  timeZone: 'Asia/Jakarta',
  umr2026: 5730000
};

export function getRealTimeInfo(nowDate = new Date(), geo = DEFAULT_GEO) {
  const tzOffsetMs = (geo.tzOffsetHours ?? 7) * 3600 * 1000;
  // Compute wall-clock components in target timezone (default WIB UTC+7)
  const shifted = new Date(nowDate.getTime() + tzOffsetMs);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1; // 1..12
  const day = shifted.getUTCDate(); // 1..31
  const dow = shifted.getUTCDay(); // 0=Sun..6=Sat
  const hour = shifted.getUTCHours();
  const minute = shifted.getUTCMinutes();
  const second = shifted.getUTCSeconds();
  const hourFloat = hour + minute / 60 + second / 3600;

  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const isIndo = !geo.countryCode || geo.countryCode.toLowerCase() === 'id';
  const tzOff = geo.tzOffsetHours ?? 7;
  const tzLabel = isIndo
    ? (tzOff === 7 ? 'WIB' : tzOff === 8 ? 'WITA' : 'WIT')
    : `UTC${tzOff >= 0 ? '+' : ''}${tzOff}`;

  const clockText = `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`;
  const dateShort = `${HARI_ID[dow]}, ${day} ${BULAN_ID[month - 1]} ${year}`;
  const dateCompact = `${day} ${BULAN_ID[month - 1]}`;

  // Hijri calendar detection (automatic Ramadhan & Idul Fitri!)
  const hijri = detectHijriDate(nowDate);
  const events = detectActiveEvents({ year, month, day, dow, hourFloat, hijri });
  const sun = computeSunState(geo.lat ?? -6.1754, geo.lon ?? 106.8272, month, day, hourFloat, geo.tzOffsetHours ?? 7);

  return {
    year, month, day, dow, hour, minute, second, hourFloat,
    dateKey, tzLabel, clockText, dateShort, dateCompact,
    hijri, events, sun
  };
}

function detectHijriDate(date) {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'numeric',
      year: 'numeric'
    });
    const parts = fmt.formatToParts(date);
    const hDay = Number(parts.find((p) => p.type === 'day')?.value || 1);
    const hMonth = Number(parts.find((p) => p.type === 'month')?.value || 1);
    const hYear = Number(parts.find((p) => p.type === 'year')?.value || 1448);
    return { day: hDay, month: hMonth, year: hYear, isRamadhan: hMonth === 9, isIdulFitri: hMonth === 10 && hDay <= 2 };
  } catch {
    return { day: 1, month: 1, year: 1448, isRamadhan: false, isIdulFitri: false };
  }
}

export function detectActiveEvents({ year, month, day, dow, hourFloat, hijri }) {
  const list = [];
  let crowdMult = 1.0;
  let ojolMult = 1.0;
  let marketPriceMult = 1.0;
  let displayBonusMult = 1.0;
  let fireworksActive = false;
  let festiveLights = false;
  let isRamadhan = !!(hijri && hijri.isRamadhan);
  let isRamadhanDaytime = false;
  let isWarTakjil = false;
  let isSahur = false;
  let isThrPeriod = false;

  // 1. EVENT AKHIR TAHUN & TAHUN BARU (29 Des – 2 Jan, termasuk Tahun Baru 2027!)
  if ((month === 12 && day >= 29) || (month === 1 && day <= 2)) {
    const nextYear = month === 12 ? year + 1 : year;
    festiveLights = true;
    if (month === 12 && day === 31) {
      const isCountdownPeak = hourFloat >= 17.5 || hourFloat < 2.0;
      fireworksActive = hourFloat >= 18.5;
      crowdMult *= isCountdownPeak ? 2.45 : 1.65;
      displayBonusMult *= 1.9;
      marketPriceMult *= 1.18;
      list.push({
        id: 'nye_peak',
        icon: '🎆',
        title: `Malam Tahun Baru ${nextYear}!`,
        desc: 'Kembang api & puncak keramaian! Sosis/Cumi Bakar & Roujiamo laris 2.5x!'
      });
    } else if (month === 1 && day === 1) {
      fireworksActive = hourFloat < 2.5 || (hourFloat >= 19.0 && hourFloat <= 22.5);
      crowdMult *= 1.80;
      displayBonusMult *= 1.45;
      marketPriceMult *= 1.12;
      list.push({
        id: 'new_year_day',
        icon: '🎉',
        title: `Selamat Tahun Baru ${nextYear}!`,
        desc: 'Libur tahun baru — keluarga & rombongan ramai jajan!'
      });
    } else {
      fireworksActive = hourFloat >= 19.5 && hourFloat <= 22.5;
      crowdMult *= 1.42;
      displayBonusMult *= 1.30;
      marketPriceMult *= 1.08;
      list.push({
        id: 'year_end_eve',
        icon: '🎇',
        title: `Menjelang Tahun Baru ${nextYear}`,
        desc: 'Suasana liburan akhir tahun — bakar-bakaran & Roujiamo makin ramai!'
      });
    }
  }

  // 2. EVENT RAMADHAN & IDUL FITRI (Otomatis sesuai kalender Hijriah!)
  if (isRamadhan) {
    festiveLights = true;
    if (hijri.day >= 20) isThrPeriod = true;
    if (hourFloat >= 15.0 && hourFloat < 18.45) {
      isWarTakjil = true;
      crowdMult *= 2.35;
      displayBonusMult *= 2.2;
      list.push({
        id: 'ramadhan_takjil',
        icon: '🌙',
        title: `Ramadhan Hari ${hijri.day} • War Takjil!`,
        desc: 'Antrean ngabuburit membludak! Menu display & minuman dingin laris keras!'
      });
    } else if (hourFloat >= 2.2 && hourFloat < 4.75) {
      isSahur = true;
      crowdMult *= 1.75;
      ojolMult *= 1.6;
      list.push({
        id: 'ramadhan_sahur',
        icon: '🕌',
        title: `Buka Sahur Ramadhan`,
        desc: 'Pembeli sahur & Ojol dini hari sedang ramai!'
      });
    } else if (hourFloat >= 6.0 && hourFloat < 15.0) {
      isRamadhanDaytime = true;
      crowdMult *= 0.48;
      ojolMult *= 0.85;
      list.push({
        id: 'ramadhan_siang',
        icon: '☪️',
        title: `Siang Ramadhan (Siapkan Takjil)`,
        desc: 'Walk-in santai — waktu pas masak stok display & belanja untuk War Takjil!'
      });
    } else {
      crowdMult *= 1.55;
      list.push({
        id: 'ramadhan_malam',
        icon: '🏮',
        title: `Malam Ramadhan • Habis Tarawih`,
        desc: 'Pembeli pulang tarawih ramai cari makan hangat!'
      });
    }
    if (hijri.day >= 25) marketPriceMult *= 1.22;
  } else if (hijri && hijri.isIdulFitri) {
    festiveLights = true;
    crowdMult *= 1.75;
    marketPriceMult *= 1.25;
    list.push({
      id: 'idul_fitri',
      icon: '🕌',
      title: 'Hari Raya Idul Fitri',
      desc: 'Momen silaturahmi & liburan Lebaran!'
    });
  }

  // 3. 17 Agustus (HUT RI)
  if (month === 8 && day === 17) {
    festiveLights = true;
    crowdMult *= 1.55;
    list.push({ id: 'hut_ri', icon: '🇮🇩', title: 'HUT RI 17 Agustus', desc: 'Semarak lomba & karnaval — pembeli ramai!' });
  }

  // 4. Jumat Berkah
  if (dow === 5) {
    list.push({ id: 'jumat_berkah', icon: '🤲', title: 'Jumat Berkah', desc: 'Bagikan porsi sedekah untuk dongkrak rating & keberkahan!' });
  }

  // 5. Malam Minggu (Sabtu sore-malam)
  if (dow === 6 && hourFloat >= 17.0) {
    crowdMult *= 1.32;
    list.push({ id: 'malam_minggu', icon: '🌃', title: 'Malam Minggu', desc: 'Anak muda & keluarga ramai keluar malam!' });
  }

  // 6. Tanggal Muda / Gajian (25..31 atau 1..3)
  if (day >= 25 || day <= 3) {
    crowdMult *= 1.15;
    ojolMult *= 1.18;
    list.push({ id: 'tanggal_muda', icon: '💸', title: 'Tanggal Muda / Gajian', desc: 'Daya beli pembeli meningkat!' });
  }

  return {
    list,
    primary: list[0] || null,
    crowdMult,
    ojolMult,
    marketPriceMult,
    displayBonusMult,
    fireworksActive,
    festiveLights,
    isRamadhan,
    isRamadhanDaytime,
    isWarTakjil,
    isSahur,
    isThrPeriod
  };
}

// Real Earth axial-tilt (23.44°) sun elevation model for accurate sunrise/sunset & daylight worldwide!
export function computeSunState(lat, lon, month, day, hourFloat, tzOffsetHours) {
  const dayOfYear = Math.floor((month - 1) * 30.44 + day);
  const decl = -23.44 * Math.cos(((360 / 365) * (dayOfYear + 10) * Math.PI) / 180);
  const declRad = (decl * Math.PI) / 180;
  const latRad = (Math.max(-82, Math.min(82, lat)) * Math.PI) / 180;

  // Solar noon offset from standard meridian
  const solarOffsetHrs = (lon - tzOffsetHours * 15) / 15;
  const solarHour = hourFloat + solarOffsetHrs;
  const hourAngleRad = ((solarHour - 12) * 15 * Math.PI) / 180;

  const sinElev = Math.sin(latRad) * Math.sin(declRad) + Math.cos(latRad) * Math.cos(declRad) * Math.cos(hourAngleRad);
  const elevDeg = (Math.asin(Math.max(-1, Math.min(1, sinElev))) * 180) / Math.PI;

  let phase = 'night';
  if (elevDeg >= 16) phase = 'day';
  else if (elevDeg >= 5) phase = solarHour < 12 ? 'morning' : 'afternoon';
  else if (elevDeg >= -6) phase = solarHour < 12 ? 'dawn' : 'sunset';
  else phase = 'night';

  const isDark = elevDeg < 2;
  return { elevDeg, phase, isDark, solarHour };
}

// Deterministic daily market fluctuation per dateKey + itemId (real market feel!)
export function getDailyMarketMultiplier(dateKey, itemId, eventPriceMult = 1.0) {
  let h = 2166136261;
  const str = `${dateKey}:${itemId}`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const u = ((h >>> 0) % 1000) / 1000; // 0..1
  // Range 0.86 to 1.24 + seasonal event multiplier
  const raw = (0.86 + u * 0.38) * eventPriceMult;
  return Number(Math.max(0.80, Math.min(1.55, raw)).toFixed(2));
}

// Seasonal offline weather fallback based on lat/lon & current month
export function getOfflineSeasonalWeather(lat, month, hourFloat) {
  const absLat = Math.abs(lat);
  const isNorthern = lat >= 0;
  const isWinter = isNorthern ? (month === 12 || month <= 2) : (month >= 6 && month <= 8);
  const isTropical = absLat < 22;

  let tempC = 29;
  if (isTropical) {
    tempC = 26 + Math.sin(((hourFloat - 9) / 24) * Math.PI * 2) * 3.8;
  } else {
    const seasonalBase = isWinter ? (absLat > 42 ? -1 : 7) : (absLat > 42 ? 21 : 27);
    tempC = seasonalBase + Math.sin(((hourFloat - 9) / 24) * Math.PI * 2) * 4.5;
  }

  // Deterministic pseudo-weather per 2-hour block
  const block = Math.floor(hourFloat / 2) + month * 31;
  const roll = Math.abs(Math.sin(block * 12.9898 + lat * 78.233)) % 1;
  const rainySeason = isTropical && (month >= 10 || month <= 3);
  const precipThreshold = rainySeason ? 0.42 : (isWinter ? 0.35 : 0.22);

  let condition = 'clear';
  let label = 'Cerah';
  let icon = '☀️';
  if (roll < precipThreshold) {
    if (!isTropical && tempC <= 1.5) {
      condition = 'snow';
      label = 'Salju';
      icon = '❄️';
    } else if (roll < precipThreshold * 0.32) {
      condition = 'storm';
      label = 'Hujan Deras';
      icon = '⛈️';
    } else {
      condition = 'rain';
      label = 'Hujan';
      icon = '🌧️';
    }
  } else if (roll < precipThreshold + 0.25) {
    condition = 'cloudy';
    label = 'Berawan';
    icon = '⛅';
  }

  return {
    condition,
    label,
    icon,
    tempC: Math.round(tempC),
    isLive: false,
    fetchedAt: Date.now()
  };
}

// Map WMO weather code from Open-Meteo to game weather condition
export function mapWmoWeatherCode(code, tempC) {
  if (code >= 71 && code <= 77 || code === 85 || code === 86) {
    return { condition: 'snow', label: 'Salju', icon: '❄️' };
  }
  if (code >= 95) {
    return { condition: 'storm', label: 'Badai Petir', icon: '⛈️' };
  }
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    if (tempC <= 1) return { condition: 'snow', label: 'Hujan Salju', icon: '❄️' };
    return code >= 63 || code >= 81
      ? { condition: 'storm', label: 'Hujan Lebat', icon: '⛈️' }
      : { condition: 'rain', label: 'Hujan', icon: '🌧️' };
  }
  if (code >= 1 && code <= 48) {
    return { condition: 'cloudy', label: code >= 45 ? 'Berkabut' : 'Berawan', icon: '⛅' };
  }
  return { condition: 'clear', label: 'Cerah', icon: '☀️' };
}

export async function fetchLiveWeather(lat, lon) {
  if (typeof fetch !== 'function') return null;
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), 3600) : null;
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat.toFixed(4)}&longitude=${lon.toFixed(4)}&current=temperature_2m,rain,weather_code&timezone=auto`;
    const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
    if (!res.ok) return null;
    const data = await res.json();
    const cur = data && data.current;
    if (!cur) return null;
    const tempC = Math.round(Number(cur.temperature_2m ?? 28));
    const mapped = mapWmoWeatherCode(Number(cur.weather_code ?? 0), tempC);
    return {
      ...mapped,
      tempC,
      rainMm: Number(cur.rain || 0),
      isLive: true,
      fetchedAt: Date.now()
    };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
