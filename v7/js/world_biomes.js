// Regional Street View Biome Engine v7:
// Dynamically renders distinct foreground street architecture, mountains, seasonal trees,
// neighbor shops, road signs, weather, UMR 2026, and purchasing power for ANY location
// across Indonesia (38 provinces) and the entire World Map imported from the-driver-2!

export const SCENERY_SPRITE_FILES = [
  'desa_eropa', 'gedung_afrika', 'gedung_afrika_koral',
  'gedung_asia_timur', 'gedung_asia_timur_2',
  'gedung_eropa', 'gedung_eropa_hangat', 'gedung_eropa_klasik',
  'gedung_kantor_kaca', 'gedung_kota',
  'gedung_timteng', 'gedung_timteng_kaca',
  'gunung_alpen', 'gunung_fuji', 'gunung_table', 'gunung_tropis',
  'hutan_pinus', 'pohon_gugur', 'pohon_kurma', 'pohon_sabana',
  'pohon_sakura', 'pohon_salju', 'pohon_tropis',
  'ruko_indo', 'ruko_indo_modern', 'rumah_warga'
];

// Official-style 2026 UMR / Regional Wage Benchmarks (in Rupiah equivalent / month)
const INDO_PROV_UMR_2026 = {
  jakarta: 5730000, banten: 3450000, jabar: 3650000, jateng: 2480000, diy: 2520000, jatim: 3250000,
  bali: 3180000, kalbar: 3080000, kalteng: 3580000, kalsel: 3620000, kaltim: 3720000, kaltara: 3680000,
  aceh: 3750000, sumut: 3120000, sumbar: 3090000, riau: 3650000, kepri: 3780000, jambi: 3340000,
  sumsel: 3780000, babel: 3980000, bengkulu: 2820000, lampung: 3050000,
  ntb: 2740000, ntt: 2460000, sulsel: 3750000, sulbar: 3220000, sulteng: 3040000,
  sultra: 3180000, gorontalo: 3320000, sulut: 3890000,
  maluku: 3250000, malut: 3520000, papua: 4380000, papuabarat: 3720000,
  papuabaratdaya: 3720000, papuatengah: 4380000, papuapegunungan: 4380000, papuaselatan: 4380000
};

const EAST_ASIA = new Set(['jp', 'kr', 'kp', 'cn', 'tw', 'hk', 'mo', 'mn']);
const SEA_MODERN = new Set(['sg', 'my', 'bn', 'th', 'vn', 'ph', 'kh', 'la', 'mm', 'tl']);
const MIDDLE_EAST = new Set(['sa', 'ae', 'qa', 'kw', 'bh', 'om', 'ye', 'jo', 'iq', 'ir', 'lb', 'sy', 'ps', 'eg', 'ma', 'dz', 'tn', 'ly', 'tr', 'az', 'uz', 'kz']);
const AFRICA = new Set(['za', 'ng', 'ke', 'gh', 'tz', 'et', 'ug', 'rw', 'sn', 'ci', 'cm', 'ao', 'na', 'bw', 'zw', 'zm', 'mz', 'mg', 'sd', 'cd', 'cg', 'ml', 'bf', 'ne', 'td', 'so', 'dj', 'er', 'mw', 'ls', 'sz', 'ga', 'gq', 'gm', 'gn', 'gw', 'sl', 'lr', 'tg', 'bj']);
const AMERICAS_OCEANIA = new Set(['us', 'ca', 'mx', 'br', 'ar', 'cl', 'co', 'pe', 'uy', 'ec', 'bo', 'py', 've', 'au', 'nz', 'cu', 'do', 'pa', 'cr']);
const EUROPE_ALPS = new Set(['ch', 'at', 'de', 'fr', 'it', 'si', 'li', 'no', 'se', 'fi', 'is', 'pl', 'cz', 'sk', 'ro', 'bg', 'es', 'pt', 'gb', 'ie', 'nl', 'be', 'lu', 'dk', 'gr', 'hr', 'rs', 'hu', 'ua', 'ru', 'by', 'ee', 'lv', 'lt', 'mc', 'ad']);

export function getRegionalEconomics(countryCode = 'id', provId = 'jakarta', medan = 'kota') {
  const cc = (countryCode || 'id').toLowerCase();
  if (cc === 'id') {
    const umr = INDO_PROV_UMR_2026[provId] || 3200000;
    const isMetro = provId === 'jakarta' || provId === 'bali' || medan === 'kota';
    return {
      umr2026: umr,
      pricePower: isMetro ? 1.05 : 0.92,
      relocateCost: provId === 'jakarta' ? 150000 : 280000,
      branchSetupCost: isMetro ? 28000000 : 18000000,
      currencyLabel: 'IDR',
      isInternational: false
    };
  }
  if (cc === 'my' || cc === 'th' || cc === 'vn' || cc === 'ph') {
    return { umr2026: 7200000, pricePower: 1.45, relocateCost: 3500000, branchSetupCost: 85000000, currencyLabel: 'ASEAN', isInternational: true };
  }
  if (cc === 'sg' || cc === 'bn' || cc === 'hk') {
    return { umr2026: 22500000, pricePower: 2.75, relocateCost: 6500000, branchSetupCost: 240000000, currencyLabel: 'SG/HK', isInternational: true };
  }
  if (EAST_ASIA.has(cc)) {
    return { umr2026: cc === 'cn' ? 11500000 : 21000000, pricePower: cc === 'cn' ? 1.65 : 2.55, relocateCost: 11500000, branchSetupCost: 220000000, currencyLabel: 'East Asia', isInternational: true };
  }
  if (MIDDLE_EAST.has(cc)) {
    return { umr2026: 18500000, pricePower: 2.35, relocateCost: 14500000, branchSetupCost: 210000000, currencyLabel: 'MENA', isInternational: true };
  }
  if (EUROPE_ALPS.has(cc) || cc === 'us' || cc === 'ca' || cc === 'au' || cc === 'nz') {
    return { umr2026: 34000000, pricePower: 3.40, relocateCost: 19500000, branchSetupCost: 380000000, currencyLabel: 'Global', isInternational: true };
  }
  return { umr2026: 8500000, pricePower: 1.50, relocateCost: 12000000, branchSetupCost: 130000000, currencyLabel: 'Intl', isInternational: true };
}

export function estimateTzOffsetFromLon(lon, countryCode = 'id') {
  const cc = (countryCode || 'id').toLowerCase();
  if (cc === 'id') {
    if (lon < 115.5) return 7; // WIB
    if (lon < 126.0) return 8; // WITA
    return 9; // WIT
  }
  if (cc === 'sg' || cc === 'my' || cc === 'cn' || cc === 'hk' || cc === 'tw' || cc === 'ph') return 8;
  if (cc === 'jp' || cc === 'kr') return 9;
  if (cc === 'sa' || cc === 'qa' || cc === 'kw' || cc === 'tr') return 3;
  if (cc === 'ae' || cc === 'om') return 4;
  if (cc === 'gb' || cc === 'pt' || cc === 'ie') return 0;
  if (cc === 'au') return 10;
  return Math.max(-11, Math.min(13, Math.round(lon / 15)));
}

// Compute full distinct visual theme for the front view of the cart based on exact world map point!
export function resolveStreetBiome(geo = {}, month = 12, weatherCond = 'clear') {
  const cc = (geo.countryCode || 'id').toLowerCase();
  const medan = (geo.medan || 'kota').toLowerCase();
  const lat = Number(geo.lat ?? -6.17);
  const isNorth = lat >= 0;
  const isTemperate = Math.abs(lat) >= 24;
  const isWinter = isTemperate && (isNorth ? (month === 12 || month <= 2) : (month >= 6 && month <= 8));
  const isSpring = isTemperate && (isNorth ? (month >= 3 && month <= 5) : (month >= 9 && month <= 11));
  const isAutumn = isTemperate && (isNorth ? (month >= 9 && month <= 11) : (month >= 3 && month <= 5));
  const isSnow = weatherCond === 'snow';

  let style = 'indo_city';
  let mountain = 'gunung_tropis';
  let buildings = ['ruko_indo', 'ruko_indo_modern', 'ruko_indo'];
  let tree = 'pohon_tropis';
  let signBg = '#14532d';
  let signBorder = '#f8fafc';
  let signText = '#ffffff';
  let neighborStyle = 'indo'; // indo | east_asia | europe | middle_east | modern_city
  let roadTint = '#2f2b2b';
  let winterClothes = isWinter || isSnow;

  if (cc === 'id') {
    if (medan === 'gunung' || medan === 'bukit' || (geo.city || '').toLowerCase().includes('bandung') || (geo.city || '').toLowerCase().includes('malang')) {
      style = 'indo_highland';
      mountain = 'gunung_tropis';
      buildings = ['rumah_warga', 'ruko_indo', 'rumah_warga'];
      tree = 'hutan_pinus';
      winterClothes = true;
    } else if (medan === 'desa' || medan === 'kampung' || medan === 'pesisir' || medan === 'pulau' || geo.spotType === 'gang') {
      style = 'indo_village';
      mountain = 'gunung_tropis';
      buildings = ['rumah_warga', 'ruko_indo', 'rumah_warga'];
      tree = 'pohon_tropis';
    } else if (geo.spotType === 'ruko_sewa' || (geo.provId === 'jakarta' && medan === 'kota')) {
      style = 'indo_metro';
      mountain = null;
      buildings = ['ruko_indo_modern', 'gedung_kantor_kaca', 'ruko_indo'];
      tree = 'pohon_tropis';
    } else {
      style = 'indo_city';
      mountain = 'gunung_tropis';
      buildings = ['ruko_indo', 'ruko_indo_modern', 'ruko_indo'];
      tree = 'pohon_tropis';
    }
  } else if (EAST_ASIA.has(cc)) {
    style = 'east_asia';
    mountain = cc === 'jp' ? 'gunung_fuji' : 'gunung_alpen';
    buildings = ['gedung_asia_timur', 'gedung_asia_timur_2', 'gedung_asia_timur'];
    tree = isSnow ? 'pohon_salju' : (isSpring ? 'pohon_sakura' : (isAutumn ? 'pohon_gugur' : 'hutan_pinus'));
    signBg = '#1e3a8a';
    signBorder = '#fde047';
    neighborStyle = 'east_asia';
  } else if (SEA_MODERN.has(cc)) {
    style = 'sea_modern';
    mountain = cc === 'sg' ? null : 'gunung_tropis';
    buildings = cc === 'sg' ? ['gedung_kantor_kaca', 'gedung_kota', 'ruko_indo_modern'] : ['ruko_indo_modern', 'gedung_kota', 'ruko_indo'];
    tree = 'pohon_tropis';
    signBg = '#065f46';
    neighborStyle = 'modern_city';
  } else if (MIDDLE_EAST.has(cc)) {
    style = 'middle_east';
    mountain = null;
    buildings = (cc === 'ae' || cc === 'qa') ? ['gedung_timteng_kaca', 'gedung_timteng', 'gedung_timteng_kaca'] : ['gedung_timteng', 'gedung_timteng_kaca', 'gedung_timteng'];
    tree = 'pohon_kurma';
    signBg = '#0f5132';
    signBorder = '#fbbf24';
    neighborStyle = 'middle_east';
    roadTint = '#4a3d31';
  } else if (AFRICA.has(cc)) {
    style = 'africa';
    mountain = cc === 'za' ? 'gunung_table' : 'gunung_tropis';
    buildings = ['gedung_afrika', 'gedung_afrika_koral', 'gedung_afrika'];
    tree = 'pohon_sabana';
    signBg = '#78350f';
    signBorder = '#fde047';
    neighborStyle = 'modern_city';
    roadTint = '#42352c';
  } else if (AMERICAS_OCEANIA.has(cc)) {
    style = 'americas';
    mountain = (cc === 'ca' || cc === 'cl' || cc === 'nz') ? 'gunung_alpen' : null;
    buildings = ['gedung_kota', 'gedung_kantor_kaca', 'gedung_eropa'];
    tree = isSnow ? 'pohon_salju' : (isAutumn ? 'pohon_gugur' : 'hutan_pinus');
    signBg = '#047857';
    signBorder = '#ffffff';
    neighborStyle = 'modern_city';
  } else {
    // Europe (classic vs alpine village)
    style = 'europe';
    mountain = 'gunung_alpen';
    buildings = (medan === 'gunung' || medan === 'desa' || medan === 'bukit')
      ? ['desa_eropa', 'gedung_eropa_hangat', 'desa_eropa']
      : ['gedung_eropa_klasik', 'gedung_eropa', 'gedung_eropa_hangat'];
    tree = isSnow ? 'pohon_salju' : (isAutumn ? 'pohon_gugur' : 'hutan_pinus');
    signBg = '#1e293b';
    signBorder = '#e2e8f0';
    neighborStyle = 'europe';
    roadTint = '#34363c';
  }

  return {
    style,
    mountain,
    buildings,
    tree,
    signBg,
    signBorder,
    signText,
    neighborStyle,
    roadTint,
    winterClothes,
    seasonLabel: isSnow ? 'Salju' : isWinter ? 'Musim Dingin' : isSpring ? 'Musim Semi' : isAutumn ? 'Musim Gugur' : (Math.abs(lat) < 22 ? 'Tropis' : 'Musim Panas')
  };
}
