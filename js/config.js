// Martabak Telor Kaki Lima — Simulasi Kuliner Indonesia Go International (v26)
// - 100% Authentic Indonesian Martabak Telor Street Food (Sapi Kari, Ayam, Kambing + Telur Ayam/Bebek + Keju Mozza!)
// - Realistic Step-by-Step Cooking: Banting-Putar Kulit -> Kocok Gelas Stainless -> Bentang Wajan Datar -> Lipat 4 Sisi -> Siram Minyak & Balik -> Potong Kape -> Dus + Kuah Cuko & Acar!
// - 3 Simultaneous Frying Slots on Huge Black Flat Martabak Wok + 3 Warm Display Racks (25+ boxes each)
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

// 3 Varian Utama Martabak Telor (Sapi Kari, Ayam, Kambing Rempah)
export const MEAT_TYPES = [
  {
    id: 'daging_sapi',
    key: 'beef',
    name: 'Martabak Sapi Kari',
    short: 'Sapi',
    icon: '🥩',
    basePrice: 32000,
    color: '#762913',
    highlight: '#bd5728',
    fatColor: '#e6be8f',
    stockKey: 'beef',
    desc: 'Tumisan daging sapi cincang bumbu kari khas Indonesia'
  },
  {
    id: 'daging_ayam',
    key: 'chicken',
    name: 'Martabak Ayam',
    short: 'Ayam',
    icon: '🍗',
    basePrice: 26000,
    color: '#a85a1c',
    highlight: '#e39642',
    fatColor: '#f5d093',
    stockKey: 'chicken',
    desc: 'Tumisan daging ayam cincang gurih lembut favorit semua umur'
  },
  {
    id: 'daging_kambing',
    key: 'lamb',
    name: 'Martabak Kambing',
    short: 'Kambing',
    icon: '🐐',
    basePrice: 38000,
    color: '#5a1e16',
    highlight: '#9c3e24',
    fatColor: '#e2c29b',
    stockKey: 'lamb',
    desc: 'Daging kambing muda rempah gulai/kari premium — paling diburu malam hari!'
  }
];

// Bahan Tambahan Premium (Masuk ke Gelas Kocokan Martabak!)
export const EXTRA_ADDINS = [
  {
    id: 'telur_ayam',
    name: 'Telur Ayam',
    short: 'T.Ayam',
    priceBonus: 0, // Telur dasar (porsi ekstra telur ke-3 dst +Rp 4.000!)
    extraEggPrice: 4000,
    color: '#f5efe0',
    accent: '#f59e0b',
    stockKey: 'eggs',
    traySprite: 'tray_telur',
    desc: 'Telur ayam segar (wajib 1-2 butir; ekstra butir +Rp 4.000)'
  },
  {
    id: 'telur_bebek',
    name: 'Telur Bebek',
    short: 'T.Bebek',
    priceBonus: 5000,
    extraEggPrice: 6000,
    color: '#d9f2ec',
    accent: '#ea580c',
    stockKey: 'duckEggs',
    traySprite: 'tray_telur',
    desc: 'Telur bebek spesial kuning pekat super gurih (+Rp 5.000/butir)'
  },
  {
    id: 'keju_leleh',
    name: 'Keju Mozza',
    short: 'Keju',
    priceBonus: 6000,
    color: '#facc15',
    accent: '#fef08a',
    stockKey: 'cheese',
    traySprite: null,
    desc: 'Keju mozzarella & cheddar leleh (+Rp 6.000/porsi)'
  },
  {
    id: 'kornet_cumi',
    name: 'Kornet / Cumi',
    short: 'Cumi',
    priceBonus: 7000,
    color: '#f5ede4',
    accent: '#b85c74',
    stockKey: 'squid',
    traySprite: 'tray_cumi',
    desc: 'Topping spesial cumi/kornet gurih (+Rp 7.000/porsi)'
  }
];

// Baris Atas Counter Stainless (5 Baskom Isian Martabak: 3 Daging Tumis + Daun Bawang + Bawang Bombay)
export const VEGGIE_TOPPINGS = [
  { id: 'daging_sapi', name: 'Daging Sapi Kari', short: '🥩Sapi', meatKey: 'beef', row: 0, col: 0, color: '#762913', accent: '#bd5728', stockKey: 'beef', basinSprite: 'beefChunks' },
  { id: 'daging_ayam', name: 'Daging Ayam Tumis', short: '🍗Ayam', meatKey: 'chicken', row: 0, col: 1, color: '#a85a1c', accent: '#e39642', stockKey: 'chicken', basinSprite: 'chickenChunks' },
  { id: 'daging_kambing', name: 'Daging Kambing', short: '🐐Kmb', meatKey: 'lamb', row: 0, col: 2, color: '#5a1e16', accent: '#9c3e24', stockKey: 'lamb', basinSprite: 'mixedMinced' },
  { id: 'daun_bawang', name: 'Daun Bawang', short: 'D.Bawang', row: 0, col: 3, color: '#42a33d', accent: '#daf2c2', stockKey: 'veggies', basinSprite: 'basin_daun_bawang' },
  { id: 'bawang_bombay', name: 'Bawang Bombay', short: 'Bombay', row: 0, col: 4, color: '#c47e2c', accent: '#f7d486', stockKey: 'veggies', basinSprite: 'basin_bawang_goreng' }
];

// Baris Bawah Counter Stainless (5 Baskom Bumbu & Pelengkap Dus: Bumbu Kari, Rawit, Acar Timun, Kuah Cuko, Sambal)
export const SAUCE_SPICES = [
  { id: 'bumbu_kari', name: 'Bumbu Kari Khas', short: 'B.Kari', row: 1, col: 0, kind: 'powder', color: '#e0b85c', accent: '#fce7a4', stockKey: 'spices', basinSprite: 'basin_kaldu_bubuk' },
  { id: 'cabai_rawit', name: 'Cabai Rawit', short: 'Rawit', row: 1, col: 1, kind: 'veggie', color: '#349e38', accent: '#ef4444', stockKey: 'veggies', basinSprite: 'basin_cabai_rawit' },
  { id: 'acar_timun', name: 'Acar Timun', short: 'Acar', row: 1, col: 2, kind: 'box_side', color: '#8ab846', accent: '#f59e0b', stockKey: 'veggies', basinSprite: 'basin_acar_timun' },
  { id: 'kuah_cuko', name: 'Kuah Cuko/Kari', short: 'Cuko', row: 1, col: 3, kind: 'box_side', color: '#3e1608', accent: '#7c3414', stockKey: 'spices', basinSprite: 'basin_kecap_kaldu' },
  { id: 'sambal_cabai', name: 'Saus Sambal', short: 'Sambal', row: 1, col: 4, kind: 'box_side', color: '#bf1b10', accent: '#ff5222', stockKey: 'spices', basinSprite: 'basin_sambal_cabai' }
];

export const ALL_INGREDIENTS = [...VEGGIE_TOPPINGS, ...SAUCE_SPICES, ...EXTRA_ADDINS];
export const INGREDIENT_BY_ID = Object.fromEntries(ALL_INGREDIENTS.map((item) => [item.id, item]));
export const MEAT_BY_ID = Object.fromEntries(MEAT_TYPES.map((m) => [m.id, m]));

// Bahan Belanja Pasar Martabak Telor (perishable=true -> butuh Kulkas/Freezer!)
export const STOCK_ITEMS = [
  { id: 'buns', name: 'Adonan Bola Kulit (Terigu+Minyak)', icon: '⚪', packQty: 16, packCost: 30000, baseMax: 60, perishable: true, desc: 'Bola adonan kulit martabak rendaman minyak siap banting-putar' },
  { id: 'eggs', name: 'Telur Ayam Segar (1 Tray)', icon: '🥚', packQty: 24, packCost: 42000, baseMax: 90, perishable: true, desc: 'Telur ayam untuk Martabak Biasa (2-3 butir/porsi)' },
  { id: 'duckEggs', name: 'Telur Bebek Pilihan (1 Tray)', icon: '🦆', packQty: 18, packCost: 58000, baseMax: 72, perishable: true, desc: 'Telur bebek spesial kuning pekat (+margin tinggi!)' },
  { id: 'beef', name: 'Daging Sapi Cincang Kari', icon: '🥩', packQty: 15, packCost: 95000, baseMax: 55, perishable: true, desc: 'Isian utama Martabak Sapi Kari (wajib dingin di kulkas)' },
  { id: 'chicken', name: 'Daging Ayam Fillet Cincang', icon: '🍗', packQty: 18, packCost: 62000, baseMax: 60, perishable: true, desc: 'Isian utama Martabak Ayam gurih' },
  { id: 'lamb', name: 'Daging Kambing Muda Rempah', icon: '🐐', packQty: 12, packCost: 115000, baseMax: 45, perishable: true, desc: 'Isian Martabak Kambing rempah premium!' },
  { id: 'cheese', name: 'Keju Mozzarella & Cheddar', icon: '🧀', packQty: 16, packCost: 48000, baseMax: 50, perishable: true, desc: 'Topping ekstra keju leleh favorit lokal & bule (+Rp 6rb/porsi)' },
  { id: 'squid', name: 'Kornet Sapi / Cumi Segar', icon: '🦑', packQty: 12, packCost: 64000, baseMax: 40, perishable: true, desc: 'Topping ekstra spesial (+Rp 7rb/porsi)' },
  { id: 'veggies', name: 'Gunungan Daun Bawang, Acar & Rawit', icon: '🥬', packQty: 30, packCost: 24000, baseMax: 100, perishable: true, desc: 'Daun bawang segar, bawang bombay, acar timun & cabai rawit' },
  { id: 'spices', name: 'Bumbu Kari, Kuah Cuko & Minyak', icon: '🍛', packQty: 30, packCost: 26000, baseMax: 110, perishable: false, desc: 'Bumbu kari rempah, kuah cuko asam manis & minyak goreng wajan' },
  { id: 'wrappers', name: 'Dus Martabak & Plastik Kuah', icon: '📦', packQty: 25, packCost: 22000, baseMax: 110, perishable: false, desc: 'Kotak dus martabak, kertas minyak & plastik cuko/acar' },
  { id: 'lpg', name: 'Gas LPG 3kg / Refill', icon: '🟢', packQty: 1, packCost: 25000, baseMax: 6, perishable: false, desc: 'Tabung LPG cadangan untuk kompor wajan datar martabak' }
];

// Target / Misi Harian
export const DAILY_MISSIONS = [
  { id: 'sell_lamb_4', title: 'Jual 4 Martabak Kambing', icon: '🐐', statKey: 'lambSold', target: 4, rewardCash: 90000, rewardRating: 0.05 },
  { id: 'sell_matched_6', title: 'Sajikan 6 Pesanan Pas Selera', icon: '🎯', statKey: 'matchedServed', target: 6, rewardCash: 75000, rewardRating: 0.05 },
  { id: 'display_serve_5', title: 'Sajikan 5 Dus dari Etalase Hangat', icon: '🔥', statKey: 'displaySold', target: 5, rewardCash: 60000, rewardRating: 0.03 }
];

// 6 UPGRADE LEVEL 1-10 (Harga realistis & menantang!)
export const UPGRADES = [
  {
    id: 'burner',
    name: 'Wajan Besi Datar & Kompor Pro',
    icon: '🔥',
    maxLevel: 10,
    costs: [220000, 480000, 950000, 1850000, 3400000, 6200000, 11000000, 19500000, 34000000],
    desc: 'Wajan hitam datar panas merata, anti gosong lebih toleran & kapasitas etalase makin luas (Lv 1–10)'
  },
  {
    id: 'lpg_tank',
    name: 'Tabung & Regulator Gas',
    icon: '🟢',
    maxLevel: 10,
    costs: [190000, 420000, 880000, 1650000, 3100000, 5600000, 9800000, 17500000, 30000000],
    desc: 'Dari LPG 3kg → 12kg → Dual Komersial, pemakaian gas jauh lebih irit (Lv 1–10)'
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
    name: 'Etalase Kaca & Meja Stainless Pro',
    icon: '🧂',
    maxLevel: 10,
    costs: [210000, 470000, 980000, 1900000, 3500000, 6500000, 11500000, 20500000, 36000000],
    desc: 'Meja banting kulit licin anti sobek & etalase kaca mewah → pembeli rela bayar lebih tinggi (Lv 1–10)'
  },
  {
    id: 'lampu_kipas',
    name: 'Lampu LED, Exhaust & Kanopi',
    icon: '💡',
    maxLevel: 10,
    costs: [200000, 440000, 900000, 1750000, 3200000, 5900000, 10500000, 18500000, 32000000],
    desc: 'Hemat listrik gerobak, sedot asap gorengan & stamina penjual lebih awet (Lv 1–10)'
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
  { id: 'teras_mini', name: 'Sewa Teras Minimarket', requiresVehicle: false, fuelCostPct: 8, dailyFee: 35000, weeklyFee: 210000, monthlyFee: 780000, retribusi: 10000, crowdMult: 1.34, ojolBonus: 0.08, rainShield: false, isTrotoarLiar: false, desc: 'Resmi & aman • Ramai pembeli pulang kerja (+34%)' },
  { id: 'kampus', name: 'Sewa Lapak Depan Kampus', requiresVehicle: false, fuelCostPct: 12, dailyFee: 50000, weeklyFee: 300000, monthlyFee: 1100000, retribusi: 12000, crowdMult: 1.52, ojolBonus: 0.14, rainShield: false, isTrotoarLiar: false, desc: 'Mahasiswa & anak kos doyan Martabak malam (+52%)' },
  { id: 'alunalun', name: 'Sentra Kuliner Alun-Alun', requiresVehicle: true, fuelCostPct: 20, dailyFee: 75000, weeklyFee: 450000, monthlyFee: 1650000, retribusi: 15000, crowdMult: 1.72, ojolBonus: 0.18, rainShield: false, isTrotoarLiar: false, desc: 'Butuh Motor/Pick-Up • Ramai wisata kuliner & banjir Delivery!' },
  { id: 'foodcourt', name: 'Sewa Booth Foodcourt Mall', requiresVehicle: false, fuelCostPct: 14, dailyFee: 120000, weeklyFee: 720000, monthlyFee: 2650000, retribusi: 20000, crowdMult: 1.94, ojolBonus: 0.22, rainShield: true, isTrotoarLiar: false, desc: 'Ber-AC, anti hujan & prestisius (+94%)' },
  { id: 'ruko_sewa', name: 'Sewa Kios Ruko Strategis', requiresVehicle: false, fuelCostPct: 12, dailyFee: 165000, weeklyFee: 980000, monthlyFee: 3600000, retribusi: 25000, crowdMult: 2.15, ojolBonus: 0.25, rainShield: true, isTrotoarLiar: false, desc: 'Pinggir jalan utama, resmi & terlindung hujan!' },
  { id: 'ruko_milik', name: 'Ruko Milik Sendiri (SHM)', requiresVehicle: false, fuelCostPct: 8, dailyFee: 0, weeklyFee: 0, monthlyFee: 0, buyPrice: 650000000, retribusi: 15000, crowdMult: 2.55, ojolBonus: 0.30, rainShield: true, isTrotoarLiar: false, desc: 'Beli SHM — BEBAS sewa tempat selamanya!' }
];

export const PROMO_CAMPAIGNS = [
  { id: 'brosur', name: 'Sebar Brosur & Banner Promo', icon: '📄', cost: 45000, durationSec: 180, crowdMult: 1.38, ojolMult: 1.0, desc: 'Tarik +38% pembeli sekitar selama 3 jam game' },
  { id: 'iklan_ojol', name: 'Iklan GoFood/Grab/Uber Eats', icon: '🛵', cost: 95000, durationSec: 240, crowdMult: 1.25, ojolMult: 1.65, desc: 'Banjir orderan Delivery +65% selama 4 jam game!' },
  { id: 'endorse_vlogger', name: 'Endorse Food Vlogger Viral', icon: '🎥', cost: 350000, durationSec: 240, crowdMult: 1.85, ojolMult: 1.40, givesReview: true, desc: 'Atraksi banting kulit viral 1.85x pembeli + review ★5!' },
  { id: 'sabun_pro', name: 'Bersihkan Wajan & Minyak Baru', icon: '🧴', cost: 25000, instantClean: true, desc: 'Wajan langsung 100% kinclong, minyak jernih & rating naik!' }
];

// Resep Rahasia Martabak Nusantara & Fusion Dunia!
export const SECRET_RECIPES = [
  { id: 'kari_kubang', name: 'Bumbu Kari Martabak Kubang Padang', icon: '🍛', price: 380000, valueBonus: 2500, desc: 'Aroma kari Minang autentik → +nilai jual permanen' },
  { id: 'cuko_palembang', name: 'Racikan Kuah Cuko & Acar Spesial', icon: '🥣', price: 750000, valueBonus: 3500, desc: 'Kuah cuko asam-manis-pedas nagih → +nilai jual permanen' },
  { id: 'rempah_mesir', name: 'Resep Martabak Mesir Sultan (Go Global)', icon: '✨', price: 1650000, valueBonus: 5000, desc: 'Rempah kapulaga & jintan premium favorit lokal & bule!' }
];

export const PACKAGING_TIERS = [
  { id: 'kraft', name: 'Dus Martabak Kaki Lima', price: 0, valueBonus: 0, desc: 'Dus kardus klasik beralas kertas minyak' },
  { id: 'box_premium', name: 'Dus Premium "Indonesian Martabak"', price: 450000, valueBonus: 3000, desc: 'Kemasan ekspor elegan berlogo → pembeli rela bayar lebih tinggi!' }
];

export const HOMES = [
  { id: 'kos_petak', name: 'Kos Petakan', price: 0, dailyRent: 35000, startHunger: 82, stockBonus: 0, desc: 'Sewa harian hemat' },
  { id: 'kontrakan', name: 'Kontrakan 2 Petak', price: 1800000, dailyRent: 50000, startHunger: 92, stockBonus: 0.15, desc: 'DP + isi perabot • Lebih lega (+15% stok)' },
  { id: 'rumah_subsidi', name: 'Beli Rumah Sendiri', price: 165000000, dailyRent: 0, startHunger: 100, stockBonus: 0.40, desc: 'Milik sendiri! BEBAS sewa harian selamanya (+40% stok)' },
  { id: 'rumah_2lantai', name: 'Beli Rumah 2 Lantai', price: 480000000, dailyRent: 0, startHunger: 100, stockBonus: 0.75, desc: 'Rumah impian juragan Martabak dunia! Bebas sewa' }
];

export const PHONES = [
  { id: 'hp_kentang', name: 'HP Jadul 4G', price: 0, ojolBonus: 0, crowdBonus: 0, desc: 'HP standar untuk terima notif pembayaran digital' },
  { id: 'hp_android', name: 'HP Android 5G', price: 3200000, ojolBonus: 0.15, crowdBonus: 0.14, desc: 'Sinyal 5G kencang, orderan Delivery lebih deras!' },
  { id: 'hp_flagship', name: 'HP Flagship Kamera Pro', price: 14500000, ojolBonus: 0.25, crowdBonus: 0.32, desc: 'Rekam konten banting kulit viral (+32% pembeli & Delivery!)' }
];

export const HOUSEHOLD_ITEMS = [
  { id: 'kasur_ac', name: 'Springbed & AC Kamar', icon: '🛏️', price: 5500000, desc: 'Istirahat maksimal — stamina jauh lebih awet & tahan masuk angin!' },
  { id: 'genset', name: 'Lampu Emergency & Genset', icon: '🔋', price: 4200000, desc: 'Hemat listrik gerobak 25% & tetap terang saat mati lampu!' },
  { id: 'cctv', name: 'CCTV Gerobak Online', icon: '📹', price: 2800000, desc: 'Pantau gerobak 24 jam — cegah copet & selisih kas!' },
  { id: 'pos_kasir', name: 'Mesin Kasir POS & Printer', icon: '🧾', price: 4500000, desc: 'Struk rapi & cepat — naikkan prestise +12% minat pembeli!' }
];

export const VEHICLES = [
  { id: 'jalan_kaki', name: 'Jalan Kaki / Angkot', price: 0, marketDiscount: 0, marketTransportFee: 18000, stockBonus: 0, branchRestockDisc: 0, spriteKey: null, desc: 'Ongkos angkot belanja pasar' },
  { id: 'rxking', name: 'Yamaha RX-King 135', price: 18500000, marketDiscount: 0.16, marketTransportFee: 0, stockBonus: 0.10, branchRestockDisc: 0.15, spriteKey: 'rxking', desc: 'Diskon Pasar Induk 16%, gratis angkot, buka Alun-Alun & parkir di samping gerobak!' },
  { id: 'pickup', name: 'Mobil Pick-Up Operasional', price: 145000000, marketDiscount: 0.24, marketTransportFee: 0, stockBonus: 0.35, branchRestockDisc: 0.50, spriteKey: null, desc: 'Diskon pasar 24%, +35% angkut stok, kirim stok cabang 50% lebih murah & anti hujan!' }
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

export const GOLD_BASE_PRICE = 1560000;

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
  { id: 'rian', name: 'Mas Rian', avatar: '🧑‍🍳', trait: 'Cepat melayani pembeli sesuai pesanan Martabak (Sapi/Ayam/Kambing) dari Etalase!' },
  { id: 'dewi', name: 'Mbak Dewi', avatar: '👩‍🍳', trait: 'Teliti sajikan dus Martabak + kuah cuko & rajin bersihkan wajan' },
  { id: 'fajar', name: 'Bang Fajar', avatar: '👨‍🍳', trait: 'Cekatan layani antrean panjang & jaga lapak real-time saat kamu logout' }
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

export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', targetTemp: 32, heatRate: 0, gasPerSec: 0, color: '#6b7280' },
  { level: 1, label: 'KECIL', short: 'Kecil', targetTemp: 118, heatRate: 12, gasPerSec: 0.22, color: '#38bdf8' },
  { level: 2, label: 'SEDANG', short: 'Sedang', targetTemp: 158, heatRate: 24, gasPerSec: 0.48, color: '#fb923c' },
  { level: 3, label: 'BESAR', short: 'Besar', targetTemp: 196, heatRate: 38, gasPerSec: 0.84, color: '#ef4444' }
];
