// Real-Time WIB / Local Timezone Clock, Calendar Events (New Year 2027, Ramadhan, etc.),
// Real Astronomy Sun Elevation, and Open-Meteo Live Weather Engine (with offline seasonal fallback).

const HARI_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const HARI_FULL_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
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

export function getRealTimeInfo(nowDate = new Date(), geo = DEFAULT_GEO, gameMinutes = null, gameDow = null) {
  const tzOffsetMs = (geo.tzOffsetHours ?? 7) * 3600 * 1000;
  // Real-world date components used ONLY in background for real-world seasonal events (never shown as calendar date!)
  const shifted = new Date(nowDate.getTime() + tzOffsetMs);
  const year = shifted.getUTCFullYear();
  const month = shifted.getUTCMonth() + 1; // 1..12
  const day = shifted.getUTCDate(); // 1..31
  const dow = (typeof gameDow === 'number' && Number.isFinite(gameDow))
    ? (((Math.floor(gameDow) % 7) + 7) % 7)
    : shifted.getUTCDay(); // 0=Minggu, 1=Senin..6=Sabtu

  // In-game clock runs at 1 in-game minute = 1 real second when gameMinutes is supplied!
  let hour, minute, second, hourFloat;
  if (typeof gameMinutes === 'number' && Number.isFinite(gameMinutes)) {
    const normMin = ((gameMinutes % 1440) + 1440) % 1440;
    hour = Math.floor(normMin / 60);
    minute = Math.floor(normMin % 60);
    second = Math.floor((normMin - Math.floor(normMin)) * 60);
    hourFloat = normMin / 60;
  } else {
    hour = shifted.getUTCHours();
    minute = shifted.getUTCMinutes();
    second = shifted.getUTCSeconds();
    hourFloat = hour + minute / 60 + second / 3600;
  }

  const dateKey = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const isIndo = !geo.countryCode || geo.countryCode.toLowerCase() === 'id';
  const tzOff = geo.tzOffsetHours ?? 7;
  const tzLabel = isIndo
    ? (tzOff === 7 ? 'WIB' : tzOff === 8 ? 'WITA' : 'WIT')
    : `UTC${tzOff >= 0 ? '+' : ''}${tzOff}`;

  const clockText = `${String(hour).padStart(2, '0')}.${String(minute).padStart(2, '0')}`;
  const dayShort = HARI_ID[dow];
  const dayName = HARI_FULL_ID[dow];
  const dateShort = `${dayShort}, ${day} ${BULAN_ID[month - 1]} ${year}`;
  const dateCompact = `${day} ${BULAN_ID[month - 1]}`;

  // Real-world calendar, season & Hijri event detection in background (strictly follows real-world month & year even after 100+ in-game days!)
  const hijri = detectHijriDate(nowDate);
  const events = detectActiveEvents({ year, month, day, dow, hourFloat, hijri });
  const sun = computeSunState(geo.lat ?? -6.1754, geo.lon ?? 106.8272, month, day, hourFloat, geo.tzOffsetHours ?? 7);
  const season = detectRealWorldSeason(geo.lat ?? -6.1754, month);

  return {
    year, month, day, dow, dayShort, dayName, hour, minute, second, hourFloat,
    dateKey, tzLabel, clockText, dateShort, dateCompact,
    hijri, events, sun, season
  };
}

export function detectRealWorldSeason(lat = -6.1754, month = 12) {
  const absLat = Math.abs(lat);
  if (absLat < 22) {
    // Tropical (Indonesia, SEA, Equatorial): Musim Hujan (Nov-Mar) vs Musim Kemarau (Apr-Okt)
    const isWet = month >= 11 || month <= 3;
    return isWet
      ? { id: 'wet', icon: '🌧️', label: 'Musim Hujan' }
      : { id: 'dry', icon: '☀️', label: 'Musim Kemarau' };
  }
  const north = lat >= 0;
  // Northern hemisphere: Dec-Feb Winter, Mar-May Spring, Jun-Aug Summer, Sep-Nov Autumn (reversed in South!)
  const m = north ? month : (((month + 5) % 12) + 1);
  if (m === 12 || m <= 2) return { id: 'winter', icon: '❄️', label: 'Musim Dingin' };
  if (m >= 3 && m <= 5) return { id: 'spring', icon: '🌸', label: 'Musim Semi' };
  if (m >= 6 && m <= 8) return { id: 'summer', icon: '☀️', label: 'Musim Panas' };
  return { id: 'autumn', icon: '🍂', label: 'Musim Gugur' };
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
  let isNewYearEvent = false;
  let newYearTargetYear = null;
  let newYearLabel = '';
  let isRamadhan = !!(hijri && hijri.isRamadhan);
  let isRamadhanDaytime = false;
  let isWarTakjil = false;
  let isSahur = false;
  let isThrPeriod = false;

  // 1. EVENT DEKORASI TAHUN BARU (Berlaku 29 Desember – 7 Januari dunia nyata; 8 Januari otomatis kembali normal!)
  if ((month === 12 && day >= 29) || (month === 1 && day <= 7)) {
    const targetYear = month === 12 ? year + 1 : year;
    isNewYearEvent = true;
    newYearTargetYear = targetYear;
    newYearLabel = `HAPPY NEW YEAR ${targetYear}`;
    festiveLights = true;
    fireworksActive = hourFloat >= 18.0 || hourFloat < 3.0;
    list.push({
      id: 'new_year_decor',
      icon: '🎆',
      title: `Happy New Year ${targetYear}!`,
      desc: `Suasana & dekorasi Tahun Baru ${targetYear} (berlaku s.d. 7 Januari, 8 Januari kembali normal!)`
    });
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
        desc: 'Antrean ngabuburit membludak! Martabak Telor hangat laris keras untuk buka puasa!'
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
        desc: 'Walk-in santai — waktu pas belanja Pasar di Rumah & siapkan stok untuk War Takjil!'
      });
    } else {
      crowdMult *= 1.55;
      list.push({
        id: 'ramadhan_malam',
        icon: '🏮',
        title: `Malam Ramadhan • Habis Tarawih`,
        desc: 'Pembeli pulang tarawih ramai cari Martabak hangat!'
      });
    }
    if (hijri.day >= 25) marketPriceMult *= 1.07;
  } else if (hijri && hijri.isIdulFitri) {
    festiveLights = true;
    crowdMult *= 1.75;
    marketPriceMult *= 1.08;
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

  // 5. Malam Minggu (Sabtu sore-malam) & Hari Minggu (Libur Akhir Pekan)
  if (dow === 6 && hourFloat >= 17.0) {
    crowdMult *= 1.32;
    list.push({ id: 'malam_minggu', icon: '🌃', title: 'Malam Minggu', desc: 'Anak muda & keluarga ramai keluar malam!' });
  } else if (dow === 0) {
    crowdMult *= 1.22;
    list.push({ id: 'hari_minggu', icon: '☀️', title: 'Libur Hari Minggu', desc: 'Keluarga & wisatawan santai ramai jajan!' });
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
    isNewYearEvent,
    newYearTargetYear,
    newYearLabel,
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
  // Realistic market fluctuation: 0.90x to 1.12x (capped at 1.20x even during peak holiday events!)
  const raw = (0.90 + u * 0.22) * eventPriceMult;
  return Number(Math.max(0.85, Math.min(1.20, raw)).toFixed(2));
}

// Dynamic weather generator driven by city latitude/climate, real season, and in-game hour (transitions naturally!)
export function generateDynamicWeather(geo = DEFAULT_GEO, realMonth = 12, hourFloat = 14, prevCondition = null) {
  const lat = geo?.lat ?? -6.1754;
  const absLat = Math.abs(lat);
  const isNorthern = lat >= 0;
  const isWinter = isNorthern ? (realMonth === 12 || realMonth <= 2) : (realMonth >= 6 && realMonth <= 8);
  const isTropical = absLat < 22;
  const cc = (geo?.countryCode || 'id').toLowerCase();
  const isArid = ['sa', 'ae', 'qa', 'kw', 'om', 'eg', 'jo', 'iq', 'ma', 'dz', 'ly'].includes(cc);

  // Diurnal temperature follows the fast 24h in-game clock!
  const diurnal = Math.sin(((hourFloat - 9) / 24) * Math.PI * 2);
  let baseTemp = 29;
  if (isArid) baseTemp = (isWinter ? 24 : 36) + diurnal * 6.5;
  else if (isTropical) baseTemp = 27.5 + diurnal * 4.2;
  else baseTemp = (isWinter ? (absLat > 42 ? -1 : 7) : (absLat > 42 ? 21 : 27)) + diurnal * 5.0;

  const rainySeason = isTropical && (realMonth >= 10 || realMonth <= 3);
  const rainBias = isArid ? 0.06 : rainySeason ? 0.36 : isWinter ? 0.32 : 0.22;

  // Natural Markov transitions so weather evolves smoothly (Clear -> Cloudy -> Rain/Storm -> Cloudy -> Clear)
  const r = Math.random();
  let condition = 'clear';
  if (!prevCondition) {
    if (r < rainBias * 0.45) condition = 'rain';
    else if (r < rainBias + 0.24) condition = 'cloudy';
    else condition = 'clear';
  } else if (prevCondition === 'clear') {
    condition = r < 0.48 ? 'clear' : r < 0.86 ? 'cloudy' : 'rain';
  } else if (prevCondition === 'cloudy') {
    if (r < rainBias * 0.85) condition = 'rain';
    else if (r < rainBias * 1.1) condition = 'storm';
    else if (r < 0.72) condition = 'clear';
    else condition = 'cloudy';
  } else if (prevCondition === 'rain') {
    condition = r < 0.22 ? 'storm' : r < 0.50 ? 'rain' : r < 0.84 ? 'cloudy' : 'clear';
  } else if (prevCondition === 'storm') {
    condition = r < 0.52 ? 'rain' : r < 0.88 ? 'cloudy' : 'clear';
  } else if (prevCondition === 'snow') {
    condition = r < 0.42 ? 'snow' : r < 0.82 ? 'cloudy' : 'clear';
  }

  // Convert rain/storm into snow in cold winter regions!
  if ((condition === 'rain' || condition === 'storm') && !isTropical && baseTemp <= 2.5) {
    condition = 'snow';
  }

  // Slight cooling during rain/storm/cloudy
  let tempC = baseTemp;
  if (condition === 'storm') tempC -= 3.5;
  else if (condition === 'rain') tempC -= 2.2;
  else if (condition === 'cloudy') tempC -= 1.0;

  const isNight = hourFloat < 5.5 || hourFloat >= 18.5;
  const meta = {
    clear: { label: isNight ? 'Cerah Malam' : 'Cerah', icon: isNight ? '🌙' : '☀️' },
    cloudy: { label: 'Berawan', icon: isNight ? '☁️' : '⛅' },
    rain: { label: 'Hujan', icon: '🌧️' },
    storm: { label: 'Hujan Deras', icon: '⛈️' },
    snow: { label: 'Salju', icon: '❄️' }
  }[condition] || { label: 'Cerah', icon: '☀️' };

  return {
    condition,
    label: meta.label,
    icon: meta.icon,
    tempC: Math.round(tempC),
    isLive: false,
    fetchedAt: Date.now()
  };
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
