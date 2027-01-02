// Martabak Telor Sapi Kaki Lima — Simulasi Kuliner Indonesia Go International (v35)
// - 100% Authentic Indonesian Martabak Telor Sapi Made-to-Order (Telur Ayam Bebas + Daging Sapi Cincang Gurih!)
// - Realistic Step-by-Step Cooking: Pilih 1P/2P/3P -> Banting Kulit -> Kocok Gelas -> Bentang 1 Wajan Besi Datar -> Lipat 4 Sisi -> Goreng Panas Minyak & Balik -> Potong Kape -> Kemas Dus (+Acar, Kecap, Sambal)!
// - Global Expansion: Introduce Indonesian Martabak Telor across 195 Countries with Adaptive Local Crowds, Currencies & Banking!

export function formatRp(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${abs}`;
}

export function formatRpShort(amount) {
  const n = Math.round(Number(amount) || 0);
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}Rp ${(abs / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1000) return `${sign}Rp ${Math.round(abs / 1000)}rb`;
  return `${sign}Rp ${abs}`;
}

export function formatHudRp(amount) {
  const n = Math.round(Number(amount) || 0);
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000_000) return `${sign}${(abs / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1000) return `${sign}${Math.round(abs / 1000)}rb`;
  return `${sign}${abs}`;
}

export const OJOL_COMMISSION_RATE = 0.18; // 18% GoFood / GrabFood / ShopeeFood / Uber Eats commission

// Varian Utama Martabak Telor: 100% Daging Sapi Cincang Gurih Spesial!
export const MEAT_TYPES = [
  {
    id: 'daging_sapi',
    key: 'beef',
    name: 'Martabak Telor Sapi',
    short: 'Sapi',
    icon: '🥩',
    basePrice: 30000, // Harga dasar 2 Telur Ayam + Daging Sapi!
    color: '#762913',
    highlight: '#bd5728',
    fatColor: '#e6be8f',
    stockKey: 'beef',
    desc: 'Tumisan daging sapi cincang gurih khas Martabak Telor Kaki Lima (harga dasar 2 telur ayam; jumlah telur bebas!)'
  }
];

// Rumus dampak nyata jumlah telur (bisa BERAPAPUN: 1, 2, 3, 5, 10, 20+ telur ayam/bebek!)
export function getMartabakEggTier(chickenEggs = 0, duckEggs = 0) {
  const c = Math.max(0, Math.round(chickenEggs || 0));
  const d = Math.max(0, Math.round(duckEggs || 0));
  const total = c + d;
  if (total <= 0) {
    return {
      total: 0, chickenEggs: 0, duckEggs: 0,
      tier: 'Kosong', badge: '0T',
      sizeScale: 0.78, thickness: 0.55, cookRateMult: 1.12, burnBonus: 0,
      priceDeltaIdr: 0, ratingBonus: -0.4, fameBonus: 0, isViral: false, isRichDuck: false
    };
  }
  let tier = 'Reguler';
  let ratingBonus = 0.05;
  let fameBonus = 3;
  let isViral = false;
  if (total === 1) {
    tier = 'Tipis'; ratingBonus = -0.25; fameBonus = 1;
  } else if (total === 2) {
    tier = 'Reguler'; ratingBonus = 0.05; fameBonus = 3;
  } else if (total === 3) {
    tier = 'Spesial'; ratingBonus = 0.16; fameBonus = 4;
  } else if (total === 4) {
    tier = 'Istimewa'; ratingBonus = 0.25; fameBonus = 5;
  } else if (total <= 7) {
    tier = 'Super Jumbo'; ratingBonus = 0.34; fameBonus = 7;
  } else if (total <= 11) {
    tier = 'Monster'; ratingBonus = 0.45; fameBonus = 10; isViral = true;
  } else {
    tier = 'Sultan Viral'; ratingBonus = 0.55; fameBonus = 14; isViral = true;
  }
  if (d > 0) {
    ratingBonus += Math.min(0.25, d * 0.07);
    fameBonus += Math.min(4, d);
  }
  // Visual size & thickness scale smoothly with total eggs (unlimited!)
  const sizeScale = Math.min(1.26, 0.80 + (total - 1) * 0.055);
  const thickness = Math.min(2.40, 0.65 + (total - 1) * 0.17);
  // Thicker batter takes slightly longer to cook through & resists instant scorching slightly better!
  const cookRateMult = Math.max(0.38, 1 / (1 + Math.max(0, total - 2) * 0.10));
  const burnBonus = Math.min(34, Math.max(0, total - 2) * 3.5);
  // Transparent price delta vs 2-chicken-egg baseline:
  // Chicken egg = Rp 5.000/egg, Duck egg = Rp 7.500/egg -> baseline 2 chicken eggs = Rp 10.000 included in Menu Base Price!
  const priceDeltaIdr = (c * 5000 + d * 7500) - 10000;
  const badge = d > 0 && c > 0 ? `🥚${c}+🦆${d}` : d > 0 ? `🦆${d}T` : `🥚${c}T`;
  return {
    total, chickenEggs: c, duckEggs: d,
    tier, badge,
    sizeScale, thickness, cookRateMult, burnBonus,
    priceDeltaIdr, ratingBonus, fameBonus, isViral, isRichDuck: d > 0
  };
}

// Bahan Tambahan Gelas Kocokan (Hanya Telur Ayam — bebas berapapun butir!)
export const EXTRA_ADDINS = [
  {
    id: 'telur_ayam',
    name: 'Telur Ayam',
    short: 'T.Ayam',
    priceBonus: 0,
    extraEggPrice: 5000,
    color: '#f5efe0',
    accent: '#f59e0b',
    stockKey: 'eggs',
    traySprite: 'tray_telur',
    desc: 'Telur ayam segar — pecahkan BERAPAPUN butir! Makin banyak makin tebal, gurih & bisa dibagi jadi 2–3 porsi sekaligus!'
  }
];

// BARIS 1 DEPAN — 4 Wadah Autentik Isian Gelas Kocokan Martabak Telor Sapi (Sekali tekan, stok otomatis ikut ukuran porsi!)
export const CUP_INGREDIENTS = [
  { id: 'daging_sapi', name: 'Daging Sapi', short: '🥩Sapi', meatKey: 'beef', row: 0, col: 0, color: '#762913', accent: '#bd5728', stockKey: 'beef', basinSprite: 'beefChunks' },
  { id: 'bawang_goreng', name: 'Bawang Goreng', short: '🧅Bwg Grg', row: 0, col: 1, color: '#c47e2c', accent: '#f7d486', stockKey: 'veggies', basinSprite: 'basin_bawang_goreng' },
  { id: 'daun_bawang', name: 'Daun Bawang', short: '🥬D.Bwg', row: 0, col: 2, color: '#42a33d', accent: '#daf2c2', stockKey: 'veggies', basinSprite: 'basin_daun_bawang' },
  { id: 'cabai_rawit', name: 'Cabai Rawit', short: '🌶️Rawit', row: 0, col: 3, kind: 'veggie', color: '#349e38', accent: '#ef4444', stockKey: 'veggies', basinSprite: 'basin_cabai_rawit' }
];

// BARIS 2 DEPAN — 3 Wadah Pelengkap Khusus saat Packing ke Dus (Acar Timun, Kecap Manis, Saus Sambal)!
export const BOX_CONDIMENTS = [
  { id: 'acar_timun', name: 'Acar Timun', short: '🥒Acar', row: 1, col: 0, kind: 'box_side', color: '#8ab846', accent: '#f59e0b', stockKey: 'veggies', basinSprite: 'basin_acar_timun' },
  { id: 'kecap_manis', name: 'Kecap Manis', short: '🍯Kecap', row: 1, col: 1, kind: 'box_side', color: '#240f08', accent: '#92400e', stockKey: 'spices', basinSprite: 'basin_kecap_kaldu' },
  { id: 'sambal_cabai', name: 'Saus Sambal', short: '🌶️Sambal', row: 1, col: 2, kind: 'box_side', color: '#bf1b10', accent: '#ff5222', stockKey: 'spices', basinSprite: 'basin_sambal_cabai' }
];

export const FRONT_CONDIMENTS = [...CUP_INGREDIENTS, ...BOX_CONDIMENTS];
export const VEGGIE_TOPPINGS = CUP_INGREDIENTS;
export const SAUCE_SPICES = BOX_CONDIMENTS;

export const ALL_INGREDIENTS = [...FRONT_CONDIMENTS, ...EXTRA_ADDINS];
export const INGREDIENT_BY_ID = Object.fromEntries(ALL_INGREDIENTS.map((item) => [item.id, item]));
export const MEAT_BY_ID = Object.fromEntries(MEAT_TYPES.map((m) => [m.id, m]));

// Kursi Tunggu Beratap Payung (Antrean maksimal naik bertahap hingga 7 pembeli di level Paviliun VIP!)
export const WAITING_CHAIRS = [
  { id: 'none', name: 'Tanpa Kursi (Tunggu di Pinggir)', icon: '🧍', price: 0, seats: 0, maxQueue: 3, crowdBonus: 0, ratingBonus: 0, desc: 'Pelanggan menunggu berdiri di sisi gerobak (antrean maks 3 orang)' },
  { id: 'kursi_plastik', name: 'Kursi Plastik + Payung Warung (2 Kursi)', icon: '☂️', price: 180000, seats: 2, maxQueue: 4, crowdBonus: 0.08, ratingBonus: 0.06, desc: '2 kursi plastik + payung tenda teduh — antrean maks 4 orang (+8% minat)' },
  { id: 'bangku_kayu', name: 'Bangku Kayu + Payung Besar (4 Kursi)', icon: '☂️', price: 650000, seats: 4, maxQueue: 5, crowdBonus: 0.15, ratingBonus: 0.12, desc: 'Bangku panjang kayu beratap payung besar untuk 4 duduk — antrean maks 5 orang (+15% minat!)' },
  { id: 'kursi_kafe', name: 'Set Kursi Kafe + Payung Tenda (5 Kursi)', icon: '⛱️', price: 2400000, seats: 5, maxQueue: 6, crowdBonus: 0.24, ratingBonus: 0.20, desc: 'Area duduk bermeja & payung tenda elegan untuk 5 duduk — antrean maks 6 orang (+24% minat!)' },
  { id: 'kursi_paviliun', name: 'Paviliun Lounge VIP Tenda (7 Kursi • MAX)', icon: '👑', price: 6800000, seats: 7, maxQueue: 7, crowdBonus: 0.34, ratingBonus: 0.28, desc: 'Lounge beratap tenda VIP dengan lampu hias untuk 7 pembeli duduk sekaligus — antrean MAKSIMAL 7 orang & menarik Tamu VIP!' }
];

// Bahan Belanja Pasar Martabak Telor Sapi — Kalibrasi Harga Pangan Nasional Real-Time (Bapanas / Kemendag / PIHPS):
// Daging Sapi Murni ~Rp 143.000/kg (~Rp 5.000/porsi) • Telur Ayam Ras ~Rp 28.800/kg (~Rp 1.800/btr)
// Minyak Goreng Kemasan ~Rp 21.000/L • Tepung Terigu ~Rp 12.200/kg • Bawang Merah ~Rp 40.000/kg • Cabai Rawit ~Rp 83.000/kg • LPG 3kg Rp 19.000 (HET)
// Total HPP Realistis Martabak Biasa 2T Reguler ≈ Rp 13.400 -> Margin sehat ~46-55%!
// - warungAvailable: true -> Telur Ayam, Minyak Goreng & Gas LPG bisa beli darurat di warung saat jualan!
// - warungAvailable: false -> Hanya bisa dibeli di Pasar saat di Rumah / lapak tutup!
export const STOCK_ITEMS = [
  { id: 'buns', name: 'Adonan Bola Kulit (Terigu+Minyak)', icon: '⚪', packQty: 20, packCost: 24000, baseMax: 80, perishable: true, warungAvailable: false, desc: '20 bola adonan kulit — Terigu Rp 12,2rb/kg + rendam (Rp 1.200/kulit • Belanja Pasar)' },
  { id: 'eggs', name: 'Telur Ayam Ras (1 Peti / 30 Butir)', icon: '🥚', packQty: 30, packCost: 54000, baseMax: 180, perishable: true, warungAvailable: true, desc: '30 butir telur ras — Bapanas Rp 28,8rb/kg (Rp 1.800/butir • Pasar atau darurat Warung)' },
  { id: 'beef', name: 'Daging Sapi Murni Cincang', icon: '🥩', packQty: 20, packCost: 100000, baseMax: 85, perishable: true, warungAvailable: false, desc: '20 porsi daging sapi murni — Bapanas Rp 143rb/kg (Rp 5.000/porsi • Belanja Pasar)' },
  { id: 'oil', name: 'Minyak Goreng Kemasan (2 Liter)', icon: '🛢️', packQty: 32, packCost: 42000, baseMax: 128, perishable: false, warungAvailable: true, desc: '2L kemasan Rp 21rb/L → 32 takaran wajan (~Rp 1.313/porsi • Pasar atau darurat Warung!)' },
  { id: 'veggies', name: 'Daun Bawang, Bwg Merah Grg, Rawit & Acar', icon: '🥬', packQty: 50, packCost: 30000, baseMax: 160, perishable: true, warungAvailable: false, desc: '50 takaran (Bwg Merah Rp 40rb/kg, Rawit Rp 83rb/kg • Rp 600/takaran)' },
  { id: 'spices', name: 'Kecap Manis, Saus Sambal & Garam', icon: '🍯', packQty: 45, packCost: 22500, baseMax: 150, perishable: false, warungAvailable: false, desc: '45 takaran kecap manis, saus sambal & bumbu dasar (Rp 500/takaran)' },
  { id: 'wrappers', name: 'Dus Batik Martabak & Kertas Minyak', icon: '📦', packQty: 30, packCost: 21000, baseMax: 130, perishable: false, warungAvailable: false, desc: '30 kotak dus martabak & kertas minyak (Rp 700/dus)' },
  { id: 'lpg', name: 'Gas LPG 3kg (Pangkalan HET)', icon: '🟢', packQty: 1, packCost: 19000, baseMax: 6, perishable: false, warungAvailable: true, desc: '1 tabung LPG 3kg HET Rp 19rb (Warung darurat +10% ≈ Rp 21rb • cukup ~40 porsi)' }
];

// Target / Misi Harian (Sistem Masak Dadakan sesuai Pesanan Pelanggan!)
export const DAILY_MISSIONS = [
  { id: 'sell_jumbo_3', title: 'Jual 3 Martabak Spesial/Jumbo (3+ Telur)', icon: '🥚', statKey: 'jumboSold', target: 3, rewardCash: 85000, rewardRating: 0.05 },
  { id: 'sell_matched_5', title: 'Sajikan 5 Pesanan Pas & Fresh!', icon: '🎯', statKey: 'matchedServed', target: 5, rewardCash: 80000, rewardRating: 0.06 },
  { id: 'sell_packed_4', title: 'Packing 4 Dus + Kecap/Sambal Pas', icon: '📦', statKey: 'packedComplete', target: 4, rewardCash: 70000, rewardRating: 0.04 }
];

// 6 UPGRADE LEVEL 1-10 (Harga realistis & menantang!)
export const UPGRADES = [
  {
    id: 'burner',
    name: 'Wajan Besi Datar & Kompor Mawar Pro',
    icon: '🔥',
    maxLevel: 10,
    costs: [220000, 480000, 950000, 1850000, 3400000, 6200000, 11000000, 19500000, 34000000],
    desc: 'Naikkan suhu puncak kompor bertahap hingga 300°C (Lv 10 Api 6!), panas lebih cepat & panas sisa minyak makin awet (Lv 1–10)'
  },
  {
    id: 'lpg_tank',
    name: 'Tabung & Regulator Gas',
    icon: '🟢',
    maxLevel: 10,
    costs: [190000, 420000, 880000, 1650000, 3100000, 5600000, 9800000, 17500000, 30000000],
    desc: 'Dari LPG 3kg → Bright Gas → Dual Komersial, pemakaian gas jauh lebih irit (Lv 1–10)'
  },
  {
    id: 'spanduk',
    name: 'Spanduk Neon "MARTABAK TELOR"',
    icon: '🪧',
    maxLevel: 10,
    costs: [250000, 560000, 1150000, 2200000, 4100000, 7400000, 13000000, 23000000, 40000000],
    desc: 'Neon box terang khas Martabak Indonesia menarik pembeli lokal & turis (Lv 1–10)'
  },
  {
    id: 'pernak_pernik',
    name: 'Meja Stainless & Kaca Gerobak Pro',
    icon: '🧂',
    maxLevel: 10,
    costs: [210000, 470000, 980000, 1900000, 3500000, 6500000, 11500000, 20500000, 36000000],
    desc: 'Talenan seng super licin (lebih cepat putar kulit di Lv 5+) & tampilan gerobak elegan → harga jual wajar naik! (Lv 1–10)'
  },
  {
    id: 'lampu_kipas',
    name: 'Lampu LED, Exhaust & Kanopi',
    icon: '💡',
    maxLevel: 10,
    costs: [200000, 440000, 900000, 1750000, 3200000, 5900000, 10500000, 18500000, 32000000],
    desc: 'Hemat listrik gerobak, kipas sedot asap (Lv 3+), kanopi anti bias hujan (Lv 6+) & stamina penjual lebih awet (Lv 1–10)'
  },
  {
    id: 'kulkas_freezer',
    name: 'Kulkas & Chest Freezer',
    icon: '🧊',
    maxLevel: 10,
    costs: [450000, 980000, 1850000, 3400000, 6000000, 10500000, 18000000, 31000000, 52000000],
    desc: 'Perbesar kapasitas stok telur/daging/adonan & cegah basi saat ganti hari! (Lv 1–10)'
  }
];

export const LOCATIONS = [
  { id: 'gang', name: 'Pinggir Gang Kontrakan', requiresVehicle: false, fuelCostPct: 0, dailyFee: 5000, weeklyFee: 30000, monthlyFee: 110000, retribusi: 5000, crowdMult: 1.0, ojolBonus: 0, rainShield: false, isTrotoarLiar: true, desc: 'Retribusi murah • Rawan razia jika belum punya NIB' },
  { id: 'teras_mini', name: 'Sewa Teras Minimarket', requiresVehicle: false, fuelCostPct: 8, dailyFee: 35000, weeklyFee: 210000, monthlyFee: 780000, retribusi: 10000, crowdMult: 1.34, ojolBonus: 0.08, rainShield: false, isTrotoarLiar: false, desc: 'Resmi & aman • +34% pembeli & harga wajar +Rp 1rb' },
  { id: 'kampus', name: 'Sewa Lapak Depan Kampus', requiresVehicle: false, fuelCostPct: 12, dailyFee: 50000, weeklyFee: 300000, monthlyFee: 1100000, retribusi: 12000, crowdMult: 1.52, ojolBonus: 0.14, rainShield: false, isTrotoarLiar: false, desc: 'Mahasiswa & anak kos • +52% pembeli, +14% Delivery & harga wajar +Rp 1,5rb' },
  { id: 'alunalun', name: 'Sentra Kuliner Alun-Alun', requiresVehicle: true, fuelCostPct: 20, dailyFee: 75000, weeklyFee: 450000, monthlyFee: 1650000, retribusi: 15000, crowdMult: 1.72, ojolBonus: 0.18, rainShield: false, isTrotoarLiar: false, desc: 'Butuh Motor/Pick-Up • +72% pembeli, +18% Delivery & harga wajar +Rp 2rb!' },
  { id: 'foodcourt', name: 'Sewa Booth Foodcourt Mall', requiresVehicle: false, fuelCostPct: 14, dailyFee: 120000, weeklyFee: 720000, monthlyFee: 2650000, retribusi: 20000, crowdMult: 1.94, ojolBonus: 0.22, rainShield: true, isTrotoarLiar: false, desc: 'Indoor Ber-AC, anti hujan, +94% pembeli & harga wajar +Rp 3,5rb!' },
  { id: 'ruko_sewa', name: 'Sewa Kios Ruko Strategis', requiresVehicle: false, fuelCostPct: 12, dailyFee: 165000, weeklyFee: 980000, monthlyFee: 3600000, retribusi: 25000, crowdMult: 2.15, ojolBonus: 0.25, rainShield: true, isTrotoarLiar: false, desc: 'Kios pinggir jalan utama, anti hujan, +115% pembeli & harga wajar +Rp 4rb!' },
  { id: 'ruko_milik', name: 'Ruko Milik Sendiri (SHM)', requiresVehicle: false, fuelCostPct: 8, dailyFee: 0, weeklyFee: 0, monthlyFee: 0, buyPrice: 650000000, retribusi: 15000, crowdMult: 2.55, ojolBonus: 0.30, rainShield: true, isTrotoarLiar: false, desc: 'Beli SHM — BEBAS sewa selamanya, anti hujan, +155% pembeli & harga wajar +Rp 5rb!' }
];

export const PROMO_CAMPAIGNS = [
  { id: 'brosur', name: 'Sebar Brosur & Banner Promo', icon: '📄', cost: 45000, durationSec: 180, crowdMult: 1.38, ojolMult: 1.0, desc: 'Tarik +38% pembeli sekitar selama 3 jam game' },
  { id: 'iklan_ojol', name: 'Iklan GoFood/Grab/Uber Eats', icon: '🛵', cost: 95000, durationSec: 240, crowdMult: 1.25, ojolMult: 1.65, desc: 'Banjir orderan Delivery +65% selama 4 jam game!' },
  { id: 'endorse_vlogger', name: 'Endorse Food Vlogger Viral', icon: '🎥', cost: 350000, durationSec: 240, crowdMult: 1.85, ojolMult: 1.40, givesReview: true, desc: 'Atraksi banting kulit viral 1.85x pembeli + review ★5!' },
  { id: 'sabun_pro', name: 'Bersihkan Wajan & Minyak Baru', icon: '🧴', cost: 25000, instantClean: true, desc: 'Wajan langsung 100% kinclong, minyak jernih & rating naik!' }
];

// Resep Rahasia Martabak Nusantara & Fusion Dunia!
export const SECRET_RECIPES = [
  { id: 'kari_kubang', name: 'Tumisan Sapi Rempah Nusantara', icon: '🥩', price: 380000, valueBonus: 2500, desc: 'Tumisan daging sapi gurih wangi bawang goreng → +nilai jual permanen' },
  { id: 'cuko_palembang', name: 'Racikan Acar & Sambal Kecap Spesial', icon: '🥒', price: 750000, valueBonus: 3500, desc: 'Acar timun segar + sambal kecap nagih → +nilai jual permanen' },
  { id: 'rempah_mesir', name: 'Resep Kulit Krispi Sultan (Go Global)', icon: '✨', price: 1650000, valueBonus: 5000, desc: 'Kulit renyah tahan lama & isian tebal favorit lokal & bule!' }
];

export const PACKAGING_TIERS = [
  { id: 'kraft', name: 'Dus Martabak Kaki Lima', price: 0, valueBonus: 0, desc: 'Dus kardus klasik beralas kertas minyak' },
  { id: 'box_premium', name: 'Dus Premium "Indonesian Martabak"', price: 450000, valueBonus: 3000, desc: 'Kemasan ekspor elegan berlogo → pembeli rela bayar lebih tinggi!' }
];

export const HOMES = [
  { id: 'kos_petak', name: 'Kos Petakan', price: 0, dailyRent: 20000, startHunger: 84, stockBonus: 0, desc: 'Sewa harian hemat' },
  { id: 'kontrakan', name: 'Kontrakan 2 Petak', price: 1800000, dailyRent: 35000, startHunger: 92, stockBonus: 0.15, desc: 'DP + isi perabot • Lebih lega (+15% stok)' },
  { id: 'rumah_subsidi', name: 'Beli Rumah Sendiri', price: 165000000, dailyRent: 0, startHunger: 100, stockBonus: 0.40, desc: 'Milik sendiri! BEBAS sewa harian selamanya (+40% stok)' },
  { id: 'rumah_2lantai', name: 'Beli Rumah 2 Lantai', price: 480000000, dailyRent: 0, startHunger: 100, stockBonus: 0.75, desc: 'Rumah impian juragan Martabak dunia! Bebas sewa' }
];

export const PHONES = [
  { id: 'hp_kentang', name: 'HP Jadul 4G', price: 0, ojolBonus: 0, crowdBonus: 0, desc: 'HP standar untuk terima notif pembayaran digital' },
  { id: 'hp_android', name: 'HP Android 5G', price: 3200000, ojolBonus: 0.15, crowdBonus: 0.14, desc: 'Sinyal 5G kencang (+15% orderan Online & +14% minat pembeli!)' },
  { id: 'hp_flagship', name: 'HP Flagship Kamera Pro', price: 14500000, ojolBonus: 0.25, crowdBonus: 0.32, desc: 'Rekam konten banting kulit viral (+32% pembeli & +25% Delivery!)' }
];

export const HOUSEHOLD_ITEMS = [
  { id: 'kasur_ac', name: 'Springbed & AC Kamar', icon: '🛏️', price: 5500000, desc: 'Istirahat maksimal — stamina jauh lebih awet & tahan masuk angin!' },
  { id: 'genset', name: 'Lampu Emergency & Genset', icon: '🔋', price: 4200000, desc: 'Hemat listrik gerobak 25% & tetap terang saat mati lampu!' },
  { id: 'cctv', name: 'CCTV Gerobak Online', icon: '📹', price: 2800000, desc: 'Pantau gerobak 24 jam — cegah copet & selisih kas!' },
  { id: 'pos_kasir', name: 'Mesin Kasir POS & Printer', icon: '🧾', price: 4500000, desc: 'Struk rapi & cepat — naikkan prestise +12% minat pembeli!' }
];

export const VEHICLES = [
  { id: 'jalan_kaki', name: 'Jalan Kaki / Angkot', price: 0, marketDiscount: 0, marketTransportFee: 10000, stockBonus: 0, branchRestockDisc: 0, fuelPerKm: 0, oilPerKm: 0, servicePerKm: 0, spriteKey: null, desc: 'Ongkos angkot belanja pasar (Rp 10rb) • Tidak bisa untuk kurir karyawan' },
  { id: 'rxking', name: 'Yamaha RX-King 135', price: 18500000, marketDiscount: 0.16, marketTransportFee: 0, stockBonus: 0.10, branchRestockDisc: 0.15, fuelPerKm: 1.65, oilPerKm: 0.42, servicePerKm: 0.34, spriteKey: 'rxking', desc: 'Bisa dipakai karyawan antar pesanan Online (0% komisi Ojol!), diskon pasar 16% & parkir di samping gerobak!' },
  { id: 'pickup', name: 'Mobil Pick-Up Operasional', price: 145000000, marketDiscount: 0.24, marketTransportFee: 0, stockBonus: 0.35, branchRestockDisc: 0.50, fuelPerKm: 1.25, oilPerKm: 0.30, servicePerKm: 0.25, spriteKey: 'pickup', desc: 'Bisa dipakai antar pesanan Online (0% komisi!), diskon pasar 24%, +35% stok & anti hujan!' }
];

export const SERVICE_OPTIONS = [
  { id: 'servis_ringan', name: 'Servis Ringan Bengkel', icon: '🔧', cost: 85000, serviceGain: 48, oilGain: 15, desc: 'Stel karburator/injeksi, cek rantai, busi & kampas rem (+48% kondisi servis)' },
  { id: 'servis_besar', name: 'Servis Besar & Tune-Up Full', icon: '🛠️', cost: 175000, serviceGain: 100, oilGain: 100, desc: 'Servis menyeluruh + ganti oli & sparepart aus — kondisi mesin kembali 100% prima!' }
];

export const KUR_LOANS = [
  { id: 'kur_mikro', name: 'KUR Mikro', principal: 10000000, totalRepay: 10800000, desc: 'Bunga ringan 8% • Untuk modal upgrade & stok' },
  { id: 'kur_kecil', name: 'KUR Kecil', principal: 50000000, totalRepay: 54500000, desc: 'Bunga 9% • Cocok buat buka Cabang 2 atau beli Pick-Up' },
  { id: 'kur_bisnis', name: 'Kredit Ruko / Ekspansi', principal: 250000000, totalRepay: 275000000, desc: 'Bunga 10% • Ekspansi Go International / DP Ruko SHM' }
];

export const KAMPUNG_GIFTS = [
  { id: 'kmp_sederhana', name: 'Kirim ke Orang Tua', cost: 250000, ratingGain: 0.05, healthGain: 15, desc: 'Doa orang tua bikin hati tenang & usaha berkah' },
  { id: 'kmp_bulanan', name: 'Kirim Bulanan Kampung', cost: 1000000, ratingGain: 0.10, healthGain: 30, desc: 'Bantu kebutuhan rumah di kampung halaman' },
  { id: 'kmp_renov', name: 'Renovasi Rumah Orang Tua', cost: 5000000, ratingGain: 0.20, healthGain: 100, desc: 'Banggakan keluarga — stamina & sehat 100%!' }
];

// Harga Emas Batangan Antam 1 Gram (Logam Mulia Terbaru)
export const GOLD_BASE_PRICE = 2427000;

export const MEAL_OPTIONS = [
  { id: 'martabak_sendiri', name: 'Makan Martabak Sendiri', cost: 0, hungerGain: 50, healthGain: 6, usesOwnStock: true, desc: 'Gratis! Pakai 1 kulit, 1 telur & 1 daging dari stok' },
  { id: 'kopi_esteh', name: 'Es Teh & Gorengan', cost: 8000, hungerGain: 30, healthGain: 4, usesOwnStock: false, desc: 'Pengganjal perut di sela goreng martabak' },
  { id: 'warteg', name: 'Makan Besar Lokal', cost: 20000, hungerGain: 85, healthGain: 15, usesOwnStock: false, desc: 'Kenyang tahan lama & jaga stamina!' }
];

export const MEDICINE_OPTIONS = [
  { id: 'tolak_angin', name: 'Tolak Angin & Vitamin', cost: 12000, healthGain: 32, curesSick: true, desc: 'Atasi masuk angin ringan di warung sebelah' },
  { id: 'klinik', name: 'Periksa Klinik / Dokter', cost: 75000, healthGain: 100, curesSick: true, desc: 'Pulihkan kesehatan 100% langsung bugar!' }
];

export const FUEL_OPTIONS = [
  { id: 'pertalite', name: 'Pertalite / Regular', price: 15000, fillPct: 36, oilBonus: 0, desc: '+36% tangki' },
  { id: 'pertamax', name: 'Pertamax / Super', price: 20000, fillPct: 48, oilBonus: 4, desc: '+48% tangki, mesin halus' }
];

export const TOKEN_OPTIONS = [
  { id: 'token_20', name: 'Listrik +14 kWh', cost: 25000, kwhGain: 14 },
  { id: 'token_50', name: 'Listrik +38 kWh', cost: 60000, kwhGain: 38 }
];

export const DATA_PLANS = [
  { id: 'data_10', name: 'Paket Data 10 GB', cost: 30000, gbGain: 10, desc: 'Wajib ada kuota agar orderan Delivery & QRIS masuk!' },
  { id: 'data_30', name: 'Paket Data 30 GB', cost: 75000, gbGain: 30, desc: 'Hemat bulanan untuk Delivery & konten viral' }
];

export const EMPLOYEE_CANDIDATES = [
  { id: 'rian', name: 'Mas Rian', avatar: '🧑‍🍳', trait: 'Spesialis Dapur (+15% lebih cepat potong Kape, kemas dus & antar pesanan!)' },
  { id: 'dewi', name: 'Mbak Dewi', avatar: '👩‍🍳', trait: 'Spesialis Anti-Gosong & Kebersihan (angkat/balik lebih sigap & bersihkan wajan +35% cepat!)' },
  { id: 'fajar', name: 'Bang Fajar', avatar: '👨‍🍳', trait: 'Spesialis Jaga Offline (+20% lebih banyak porsi terjual saat kamu tutup HP!)' }
];

// Regional Adaptive Customer Pools — Real Names & Outfits per Region Worldwide!
export const CUSTOMER_STYLES = [
  { name: 'Mas Budi', jacket: '#2c3d4f', shirt: '#ded2bc', hair: '#151211', skin: '#d5a179', hat: 'none', bagColor: 'red', glasses: false },
  { name: 'Mbak Sari', jacket: '#8b2f3c', shirt: '#f2e4d2', hair: '#1a1311', skin: '#e3b490', hat: 'hijab', hijabColor: '#a84452', bagColor: 'clear', glasses: false },
  { name: 'Bang Deni', jacket: '#37513c', shirt: '#e6e0d2', hair: '#131111', skin: '#c6926b', hat: 'cap', bagColor: 'red', glasses: true },
  { name: 'Kak Nadia', jacket: '#4b3a59', shirt: '#f5dcc2', hair: '#211715', skin: '#e5b895', hat: 'none', bagColor: 'clear', glasses: true },
  { name: 'Pak Eko', jacket: '#68482c', shirt: '#dcd2c0', hair: '#2d2a29', skin: '#c48f68', hat: 'peci', bagColor: 'red', glasses: false },
  { name: 'Teh Rina', jacket: '#235660', shirt: '#eee0c8', hair: '#161313', skin: '#dfb08c', hat: 'hijab', hijabColor: '#2e707a', bagColor: 'clear', glasses: false },
  { name: 'Mas Reza', jacket: '#742822', shirt: '#e5d4bc', hair: '#181412', skin: '#d19c75', hat: 'cap', bagColor: 'red', glasses: false },
  { name: 'Mbak Putri', jacket: '#3b4a66', shirt: '#f5e4d0', hair: '#1b1414', skin: '#e8bd9a', hat: 'none', bagColor: 'clear', glasses: false }
];

export const REGIONAL_CUSTOMER_STYLES = {
  europe: [
    { name: 'Lukas', jacket: '#1f2937', shirt: '#e5e7eb', hair: '#6b4c2a', skin: '#f3d2bc', hat: 'none', bagColor: 'clear', glasses: false },
    { name: 'Hannah', jacket: '#7c2d12', shirt: '#fef3c7', hair: '#c0843c', skin: '#f6d8c3', hat: 'none', bagColor: 'red', glasses: true },
    { name: 'Stefan', jacket: '#1e3a5f', shirt: '#dbeafe', hair: '#3f2e21', skin: '#eec8ae', hat: 'cap', bagColor: 'clear', glasses: false },
    { name: 'Clara', jacket: '#365314', shirt: '#f5f5f4', hair: '#5a3825', skin: '#f5d4bd', hat: 'none', bagColor: 'red', glasses: false },
    { name: 'Jonas', jacket: '#374151', shirt: '#f3f4f6', hair: '#b88642', skin: '#f1ccb3', hat: 'none', bagColor: 'clear', glasses: true },
    { name: 'Emma', jacket: '#581c87', shirt: '#faf5ff', hair: '#2e1f18', skin: '#f4d5bf', hat: 'none', bagColor: 'red', glasses: false }
  ],
  east_asia: [
    { name: 'Kenji', jacket: '#1e293b', shirt: '#f8fafc', hair: '#121216', skin: '#f2d3ba', hat: 'none', bagColor: 'clear', glasses: true },
    { name: 'Yuki', jacket: '#831843', shirt: '#fff1f2', hair: '#181418', skin: '#f5d9c3', hat: 'none', bagColor: 'red', glasses: false },
    { name: 'Haruka', jacket: '#14532d', shirt: '#f0fdf4', hair: '#1c1718', skin: '#f4d6be', hat: 'none', bagColor: 'clear', glasses: false },
    { name: 'Min-jun', jacket: '#334155', shirt: '#e2e8f0', hair: '#141418', skin: '#f1d0b5', hat: 'cap', bagColor: 'clear', glasses: true },
    { name: 'Mei', jacket: '#9a3412', shirt: '#ffedd5', hair: '#191416', skin: '#f3d4bc', hat: 'none', bagColor: 'red', glasses: false }
  ],
  middle_east: [
    { name: 'Tariq', jacket: '#f8fafc', shirt: '#e2e8f0', hair: '#141110', skin: '#d4a37d', hat: 'peci', bagColor: 'clear', glasses: false },
    { name: 'Fatima', jacket: '#18181b', shirt: '#27272a', hair: '#121010', skin: '#dfb18c', hat: 'hijab', hijabColor: '#3f3f46', bagColor: 'red', glasses: false },
    { name: 'Omar', jacket: '#3f3f46', shirt: '#f4f4f5', hair: '#181311', skin: '#cb9872', hat: 'none', bagColor: 'clear', glasses: true },
    { name: 'Aisha', jacket: '#1e3a5f', shirt: '#e0f2fe', hair: '#151212', skin: '#e2b590', hat: 'hijab', hijabColor: '#1d4ed8', bagColor: 'clear', glasses: false }
  ],
  americas: [
    { name: 'Mike', jacket: '#1d4ed8', shirt: '#f8fafc', hair: '#4a3525', skin: '#ecc6aa', hat: 'cap', bagColor: 'clear', glasses: false },
    { name: 'Sarah', jacket: '#991b1b', shirt: '#fef2f2', hair: '#a16207', skin: '#f4d3ba', hat: 'none', bagColor: 'red', glasses: true },
    { name: 'Alex', jacket: '#166534', shirt: '#f0fdf4', hair: '#1f1916', skin: '#b97e56', hat: 'cap', bagColor: 'clear', glasses: false },
    { name: 'Chloe', jacket: '#4c1d95', shirt: '#f5f3ff', hair: '#2e1d15', skin: '#f2cfb5', hat: 'none', bagColor: 'red', glasses: false }
  ]
};

export const OJOL_PLATFORMS = [
  { id: 'gojek', brand: 'Gojek', jacket: '#00aa13', jacketAccent: '#121814', helmet: '#009911', helmetStripe: '#ffffff', bagColor: 'clear', badgeBg: '#00880f', badgeText: '#ffffff' },
  { id: 'grab', brand: 'Grab', jacket: '#00b14f', jacketAccent: '#e6f7ed', helmet: '#009e45', helmetStripe: '#111827', bagColor: 'clear', badgeBg: '#009140', badgeText: '#ffffff' },
  { id: 'shopeefood', brand: 'ShopeeFood', jacket: '#ee4d2d', jacketAccent: '#1f1917', helmet: '#e54222', helmetStripe: '#ffe4c4', bagColor: 'red', badgeBg: '#dc3d1e', badgeText: '#ffffff' }
];

// Ukuran Martabak Custom Menu — berdampak nyata pada pemakaian bahan, HPP & ukuran visual!
export const MARTABAK_SIZES = [
  { id: 'kecil', name: 'Kecil', short: 'Kecil', doughMult: 1, beefMult: 0.8, veggieMult: 0.8, spiceMult: 0.8, oilMult: 0.8, gasMult: 0.85, sizeScale: 0.88, cookRateMult: 1.08, desc: 'Porsi hemat ringan (1 kulit, 0.8x isian)' },
  { id: 'reguler', name: 'Reguler', short: 'Reg', doughMult: 1, beefMult: 1.0, veggieMult: 1.0, spiceMult: 1.0, oilMult: 1.0, gasMult: 1.0, sizeScale: 1.0, cookRateMult: 1.0, desc: 'Ukuran standar kaki lima (1 kulit, 1x isian)' },
  { id: 'besar', name: 'Besar', short: 'Besar', doughMult: 1, beefMult: 1.4, veggieMult: 1.3, spiceMult: 1.2, oilMult: 1.3, gasMult: 1.2, sizeScale: 1.12, cookRateMult: 0.90, desc: 'Isian daging & sayur lebih melimpah (1.4x daging)' },
  { id: 'jumbo', name: 'Jumbo', short: 'Jumbo', doughMult: 2, beefMult: 1.8, veggieMult: 1.6, spiceMult: 1.5, oilMult: 1.6, gasMult: 1.45, sizeScale: 1.24, cookRateMult: 0.80, desc: 'Porsi jumbo super tebal (2 kulit, 1.8x daging)' }
];

export const MARTABAK_SIZE_BY_ID = Object.fromEntries(MARTABAK_SIZES.map((s) => [s.id, s]));

// Daftar Menu Bawaan Awal Gerobak Martabak (Harga sebelum PPN/VAT • Pemain bebas ubah harga, nonaktifkan, hapus & tambah menu baru sendiri!)
export const DEFAULT_CUSTOM_MENU = [
  { id: 'menu_biasa', name: 'Martabak Biasa', eggs: 2, sizeId: 'reguler', priceIdr: 25000, enabled: true },
  { id: 'menu_spesial', name: 'Martabak Spesial', eggs: 3, sizeId: 'reguler', priceIdr: 33000, enabled: true },
  { id: 'menu_istimewa', name: 'Martabak Istimewa', eggs: 4, sizeId: 'besar', priceIdr: 44000, enabled: true }
];

// Kompor Gas Mawar 7 Tingkat: Mati (0) + Level Api 1–6!
// Upgrade Kompor Lv.1 (maks 201°C) -> Lv.10 (maks TEPAT 300°C pada Api 6!)
export function getBurnerPeakTemp(burnerLevel = 1) {
  const lvl = Math.max(1, Math.min(10, Math.round(burnerLevel || 1)));
  return 201 + (lvl - 1) * 11; // Lv.1 = 201°C ... Lv.10 = 300°C!
}

export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', frac: 0, targetTemp: 32, heatRate: 0, gasPerSec: 0, color: '#52525b' },
  { level: 1, label: 'API 1', short: '1', frac: 0.34, targetTemp: 100, heatRate: 9, gasPerSec: 0.025, color: '#38bdf8' },
  { level: 2, label: 'API 2', short: '2', frac: 0.48, targetTemp: 128, heatRate: 15, gasPerSec: 0.048, color: '#22d3ee' },
  { level: 3, label: 'API 3', short: '3', frac: 0.62, targetTemp: 155, heatRate: 22, gasPerSec: 0.078, color: '#facc15' },
  { level: 4, label: 'API 4', short: '4', frac: 0.76, targetTemp: 182, heatRate: 31, gasPerSec: 0.118, color: '#fb923c' },
  { level: 5, label: 'API 5', short: '5', frac: 0.88, targetTemp: 205, heatRate: 41, gasPerSec: 0.168, color: '#f97316' },
  { level: 6, label: 'API 6', short: '6', frac: 1.00, targetTemp: 230, heatRate: 54, gasPerSec: 0.235, color: '#ef4444' }
];

export function getFlameTargetTemp(flameLevel = 0, burnerLevel = 1) {
  const fl = FLAME_LEVELS[Math.max(0, Math.min(6, Math.round(flameLevel || 0)))] || FLAME_LEVELS[0];
  if (fl.level <= 0) return 32;
  const peak = getBurnerPeakTemp(burnerLevel);
  return Math.round(32 + (peak - 32) * fl.frac);
}
