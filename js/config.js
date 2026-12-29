// Roujiamo Kaki Lima Indonesia v6 Configuration
// - All Upgrades Expanded to Level 10 (NO cleaver chop-speed upgrade — manual dual-chop stays fun!)
// - Much Higher & Realistic Upgrade/Asset Pricing so wealth feels earned & endless!
// - Display Food Items cooked & showcased on the hot aluminum griddle (Kuotie, Martabak Mini, Sosis/Bakso Bakar, Es Teh)
// - 1 Employee with Customizable Monthly Salary benchmarked against Indonesia UMR 2026
// - Real-Life Economy: Ojol 18% commission, Daily Market Fluctuations, Spoilage vs Freezer Lv1-10, Internet Data Quota, Hygiene, Medicine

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

export const OJOL_COMMISSION_RATE = 0.18; // 18% real Indonesian GoFood/GrabFood/ShopeeFood commission!

// 2 Bahan Utama yang Dicincang di Meja Seng Panas
export const MEAT_TYPES = [
  {
    id: 'daging_sapi',
    name: 'Daging Sapi',
    short: 'Daging',
    basePrice: 20000,
    color: '#762913',
    highlight: '#bd5728',
    fatColor: '#e6be8f',
    stockKey: 'beef',
    desc: 'Potongan daging sapi semur rempah gurih mengilap'
  },
  {
    id: 'daging_ayam',
    name: 'Daging Ayam',
    short: 'Ayam',
    basePrice: 16000,
    color: '#a85a1c',
    highlight: '#e39642',
    fatColor: '#f5d093',
    stockKey: 'chicken',
    desc: 'Potongan daging ayam bumbu kecap lembut & wangi'
  }
];

// 3 Bahan Tambahan
export const EXTRA_ADDINS = [
  {
    id: 'telur_ayam',
    name: 'Telur Ayam',
    short: 'Telur',
    priceBonus: 3000,
    color: '#f5efe0',
    accent: '#f59e0b',
    stockKey: 'eggs',
    traySprite: 'tray_telur',
    desc: 'Telur ayam orak-arik hangat (+Rp 3.000/porsi)'
  },
  {
    id: 'cumi_segar',
    name: 'Cumi Cincin',
    short: 'Cumi',
    priceBonus: 6000,
    color: '#f5ede4',
    accent: '#b85c74',
    stockKey: 'squid',
    traySprite: 'tray_cumi',
    desc: 'Potongan cumi segar kenyal gurih (+Rp 6.000/porsi)'
  },
  {
    id: 'tahu_potong',
    name: 'Tahu Goreng',
    short: 'Tahu',
    priceBonus: 3000,
    color: '#c98232',
    accent: '#f8f0dc',
    stockKey: 'tofu',
    traySprite: 'tray_tahu',
    desc: 'Tahu goreng dadu lembut berbumbu (+Rp 3.000/porsi)'
  }
];

// 4 MENU DISPLAY DI ATAS PLAT PANAS & TERMOS (Masak/isi sekalian, pembeli langsung beli tanpa nunggu cincang!)
export const DISPLAY_ITEMS = [
  {
    id: 'kuotie',
    name: 'Kuotie Panggang',
    short: 'Kuotie',
    icon: '🥟',
    defaultPrice: 15000,
    minPrice: 10000,
    maxPrice: 35000,
    fairPrice: 16000,
    cookBatchQty: 4,
    maxDisplay: 12,
    needsHeat: true,
    ingredients: { chicken: 1, veggies: 1 },
    color: '#d98a3c',
    accent: '#f8d79b',
    desc: 'Gyoza/Kuotie panggang garing di pinggir plat panas (4p per masak)'
  },
  {
    id: 'martabak_mini',
    name: 'Martabak Mini',
    short: 'Martabak',
    icon: '🥙',
    defaultPrice: 12000,
    minPrice: 8000,
    maxPrice: 28000,
    fairPrice: 13000,
    cookBatchQty: 4,
    maxDisplay: 12,
    needsHeat: true,
    ingredients: { eggs: 1, veggies: 1 },
    color: '#c97c24',
    accent: '#fde047',
    desc: 'Martabak telur mini kulit lumpia garing (4p per masak)'
  },
  {
    id: 'sate_bakar',
    name: 'Sosis & Bakso Bakar',
    short: 'Bakar',
    icon: '🍢',
    defaultPrice: 10000,
    minPrice: 6000,
    maxPrice: 25000,
    fairPrice: 11000,
    cookBatchQty: 5,
    maxDisplay: 15,
    needsHeat: true,
    ingredients: { skewers: 5, spices: 1 },
    color: '#a8291d',
    accent: '#f97316',
    desc: 'Sosis, bakso & cumi tusuk bakar bumbu kecap (laris pas Tahun Baru!)'
  },
  {
    id: 'es_teh',
    name: 'Es Teh Jumbo',
    short: 'Es Teh',
    icon: '🧋',
    defaultPrice: 5000,
    minPrice: 3000,
    maxPrice: 15000,
    fairPrice: 6000,
    cookBatchQty: 6,
    maxDisplay: 18,
    needsHeat: false,
    ingredients: { drinks: 6 },
    color: '#854d0e',
    accent: '#fbbf24',
    desc: 'Es teh manis jumbo segar di dispenser samping gerobak (cepat saji!)'
  }
];
export const DISPLAY_BY_ID = Object.fromEntries(DISPLAY_ITEMS.map((d) => [d.id, d]));

export const VEGGIE_TOPPINGS = [
  { id: 'cabai_rawit', name: 'Cabai Rawit', short: 'Cabai', row: 0, col: 0, color: '#349e38', accent: '#ef4444', flavorValue: 1000, stockKey: 'veggies', basinSprite: 'basin_cabai_rawit' },
  { id: 'daun_bawang', name: 'Daun Bawang', short: 'D.Bawang', row: 0, col: 1, color: '#42a33d', accent: '#daf2c2', flavorValue: 1000, stockKey: 'veggies', basinSprite: 'basin_daun_bawang' },
  { id: 'seledri', name: 'Seledri', short: 'Seledri', row: 0, col: 2, color: '#227830', accent: '#63c75a', flavorValue: 1000, stockKey: 'veggies', basinSprite: 'basin_seledri' },
  { id: 'bawang_goreng', name: 'Bawang Goreng', short: 'B.Goreng', row: 0, col: 3, color: '#c47e2c', accent: '#f7d486', flavorValue: 1000, stockKey: 'veggies', basinSprite: 'basin_bawang_goreng' },
  { id: 'acar_timun', name: 'Acar Timun', short: 'Acar', row: 0, col: 4, color: '#8ab846', accent: '#f59e0b', flavorValue: 1000, stockKey: 'veggies', basinSprite: 'basin_acar_timun' }
];

export const SAUCE_SPICES = [
  { id: 'kecap_kaldu', name: 'Kecap & Kaldu', short: 'Kecap', row: 1, col: 0, kind: 'liquid', color: '#3e1608', accent: '#7c3414', flavorValue: 1500, stockKey: 'spices', basinSprite: 'basin_kecap_kaldu' },
  { id: 'sambal_cabai', name: 'Sambal Pedas', short: 'Sambal', row: 1, col: 1, kind: 'liquid', color: '#bf1b10', accent: '#ff5222', flavorValue: 1500, stockKey: 'spices', basinSprite: 'basin_sambal_cabai' },
  { id: 'bawang_putih', name: 'Bawang Putih', short: 'B.Putih', row: 1, col: 2, kind: 'powder', color: '#d8bc82', accent: '#f6e7be', flavorValue: 1000, stockKey: 'spices', basinSprite: 'basin_bawang_putih' },
  { id: 'lada_rempah', name: 'Lada & Pala', short: 'Lada', row: 1, col: 3, kind: 'powder', color: '#7c6244', accent: '#b89b72', flavorValue: 1000, stockKey: 'spices', basinSprite: 'basin_lada_rempah' },
  { id: 'kaldu_bubuk', name: 'Bumbu Gurih', short: 'Gurih', row: 1, col: 4, kind: 'powder', color: '#e0b85c', accent: '#fce7a4', flavorValue: 1000, stockKey: 'spices', basinSprite: 'basin_kaldu_bubuk' }
];

export const ALL_INGREDIENTS = [...VEGGIE_TOPPINGS, ...SAUCE_SPICES, ...EXTRA_ADDINS];
export const INGREDIENT_BY_ID = Object.fromEntries(ALL_INGREDIENTS.map((item) => [item.id, item]));
export const MEAT_BY_ID = Object.fromEntries(MEAT_TYPES.map((m) => [m.id, m]));

// Bahan Belanja Pasar (perishable=true -> bisa basi jika stok melebihi kapasitas aman Kulkas/Freezer!)
export const STOCK_ITEMS = [
  { id: 'buns', name: 'Roti Panggang Bulat', icon: '🥖', packQty: 15, packCost: 34000, baseMax: 55, perishable: true, desc: 'Adonan roti bulat siap panggang garing' },
  { id: 'beef', name: 'Daging Sapi Segar', icon: '🥩', packQty: 15, packCost: 92000, baseMax: 50, perishable: true, desc: 'Bahan utama daging sapi cincang (mudah basi tanpa kulkas)' },
  { id: 'chicken', name: 'Daging Ayam Fillet', icon: '🍗', packQty: 18, packCost: 62000, baseMax: 60, perishable: true, desc: 'Bahan utama ayam cincang & isian Kuotie' },
  { id: 'eggs', name: 'Telur Ayam (1 Tray)', icon: '🥚', packQty: 16, packCost: 32000, baseMax: 55, perishable: true, desc: 'Untuk telur orak-arik & Martabak Mini' },
  { id: 'squid', name: 'Cumi Segar Cincin', icon: '🦑', packQty: 12, packCost: 64000, baseMax: 40, perishable: true, desc: 'Tambahan cumi cincin kenyal (+Rp 6.000/porsi)' },
  { id: 'tofu', name: 'Tahu Goreng Dadu', icon: '🟨', packQty: 18, packCost: 24000, baseMax: 55, perishable: true, desc: 'Tambahan tahu goreng berbumbu' },
  { id: 'skewers', name: 'Sosis & Bakso Tusuk', icon: '🍢', packQty: 20, packCost: 58000, baseMax: 75, perishable: true, desc: 'Untuk display Sosis & Bakso Bakar di plat panas' },
  { id: 'drinks', name: 'Teh, Gula & Es Batu', icon: '🧋', packQty: 24, packCost: 26000, baseMax: 90, perishable: false, desc: 'Bahan Es Teh Jumbo segar di termos dispenser' },
  { id: 'veggies', name: 'Sayur Pasar Lokal', icon: '🥬', packQty: 25, packCost: 22000, baseMax: 80, perishable: true, desc: 'Cabai rawit, daun bawang, seledri, bawang goreng & acar' },
  { id: 'spices', name: 'Bumbu & Kecap', icon: '🌶️', packQty: 30, packCost: 20000, baseMax: 100, perishable: false, desc: 'Kecap manis, sambal, bawang putih, lada & kaldu' },
  { id: 'wrappers', name: 'Kertas Bungkus & Kresek', icon: '📦', packQty: 25, packCost: 16000, baseMax: 110, perishable: false, desc: 'Kertas kraft tahan minyak & kantong plastik' },
  { id: 'lpg', name: 'Gas LPG 3kg / Refill', icon: '🟢', packQty: 1, packCost: 25000, baseMax: 6, perishable: false, desc: 'Tabung LPG cadangan untuk kompor meja seng' }
];

// SEMUA UPGRADE LEVEL 1-10 (TIDAK ADA upgrade kecepatan cincang! Harga jauh lebih realistis & menantang!)
export const UPGRADES = [
  {
    id: 'burner',
    name: 'Kompor & Plat Seng Tebal',
    icon: '🔥',
    maxLevel: 10,
    costs: [220000, 480000, 950000, 1850000, 3400000, 6200000, 11000000, 19500000, 34000000],
    desc: 'Panas stabil lebih lama, kapasitas cincangan & rak display makin luas (Lv 1–10)'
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
    name: 'Spanduk & Neon Box',
    icon: '🪧',
    maxLevel: 10,
    costs: [250000, 560000, 1150000, 2200000, 4100000, 7400000, 13000000, 23000000, 40000000],
    desc: 'Papan nama & neon terang menarik lebih banyak pembeli dari jalanan (Lv 1–10)'
  },
  {
    id: 'pernak_pernik',
    name: 'Pernak-Pernik & Etalase',
    icon: '🧂',
    maxLevel: 10,
    costs: [210000, 470000, 980000, 1900000, 3500000, 6500000, 11500000, 20500000, 36000000],
    desc: 'Rak saus pro, toples kerupuk, etalase display rapi → pembeli mau bayar lebih tinggi (Lv 1–10)'
  },
  {
    id: 'lampu_kipas',
    name: 'Lampu LED, Kipas & Kanopi',
    icon: '💡',
    maxLevel: 10,
    costs: [200000, 440000, 900000, 1750000, 3200000, 5900000, 10500000, 18500000, 32000000],
    desc: 'Hemat listrik gerobak, exhaust fan sedot asap & stamina penjual lebih awet (Lv 1–10)'
  },
  {
    id: 'kulkas_freezer',
    name: 'Kulkas & Chest Freezer',
    icon: '🧊',
    maxLevel: 10,
    costs: [450000, 980000, 1850000, 3400000, 6000000, 10500000, 18000000, 31000000, 52000000],
    desc: 'Perbesar kapasitas stok & cegah bahan segar basi saat ganti tanggal! (Lv 1–10)'
  }
];

// Sewa Lapak Jualan + Beli Ruko Sendiri (Endgame!)
export const LOCATIONS = [
  { id: 'gang', name: 'Pinggir Gang Kontrakan', requiresVehicle: false, fuelCostPct: 0, dailyFee: 5000, weeklyFee: 30000, retribusi: 5000, crowdMult: 1.0, ojolBonus: 0, rainShield: false, isTrotoarLiar: true, desc: 'Retribusi Rp 5rb/hr • Rawan razia Satpol PP' },
  { id: 'teras_mini', name: 'Sewa Teras Minimarket', requiresVehicle: false, fuelCostPct: 10, dailyFee: 35000, weeklyFee: 210000, retribusi: 10000, crowdMult: 1.34, ojolBonus: 0.08, rainShield: false, isTrotoarLiar: false, desc: 'Aman resmi • Ramai pembeli sore-malam (+34%)' },
  { id: 'alunalun', name: 'Sentra Kuliner Alun-Alun', requiresVehicle: true, fuelCostPct: 22, dailyFee: 75000, weeklyFee: 450000, retribusi: 15000, crowdMult: 1.72, ojolBonus: 0.16, rainShield: false, isTrotoarLiar: false, desc: 'Butuh Motor/Pick-Up • Paling ramai & banjir Ojol!' },
  { id: 'ruko_sewa', name: 'Sewa Kios Ruko Strategis', requiresVehicle: false, fuelCostPct: 12, dailyFee: 165000, weeklyFee: 980000, retribusi: 25000, crowdMult: 2.15, ojolBonus: 0.24, rainShield: true, isTrotoarLiar: false, desc: 'Omzet tinggi, resmi & terlindung hujan!' },
  { id: 'ruko_milik', name: 'Ruko Milik Sendiri (SHM)', requiresVehicle: false, fuelCostPct: 8, dailyFee: 0, weeklyFee: 0, buyPrice: 650000000, retribusi: 15000, crowdMult: 2.55, ojolBonus: 0.30, rainShield: true, isTrotoarLiar: false, desc: 'Beli SHM Rp 650jt — BEBAS sewa lapak selamanya!' }
];

// Properti & Tempat Tinggal (Harga realistis Indonesia — target jangka panjang!)
export const HOMES = [
  { id: 'kos_petak', name: 'Kos Petakan', price: 0, dailyRent: 35000, startHunger: 82, stockBonus: 0, desc: 'Sewa harian Rp 35.000/hari' },
  { id: 'kontrakan', name: 'Kontrakan 2 Petak', price: 1800000, dailyRent: 50000, startHunger: 92, stockBonus: 0.15, desc: 'DP + isi perabot • Lebih lega (+15% stok)' },
  { id: 'rumah_subsidi', name: 'Beli Rumah Subsidi Sendiri', price: 165000000, dailyRent: 0, startHunger: 100, stockBonus: 0.40, desc: 'Milik sendiri! BEBAS sewa harian selamanya (+40% stok)' },
  { id: 'rumah_2lantai', name: 'Beli Rumah 2 Lantai', price: 480000000, dailyRent: 0, startHunger: 100, stockBonus: 0.75, desc: 'Rumah impian juragan sukses! Bebas sewa & prestise tinggi' }
];

// Handphone (Sinyal Ojol & Konten Promosi)
export const PHONES = [
  { id: 'hp_kentang', name: 'HP Jadul 4G', price: 0, ojolBonus: 0, crowdBonus: 0, desc: 'HP standar untuk terima notif QRIS DANA' },
  { id: 'hp_android', name: 'HP Android 5G', price: 3200000, ojolBonus: 0.15, crowdBonus: 0.14, desc: 'Sinyal 5G kencang, orderan Gojek/Grab/ShopeeFood lebih deras!' },
  { id: 'hp_flagship', name: 'HP Flagship Kamera Pro', price: 14500000, ojolBonus: 0.25, crowdBonus: 0.32, desc: 'Bisa konten kuliner viral (+32% pembeli & Ojol!)' }
];

export const HOUSEHOLD_ITEMS = [
  { id: 'kasur_ac', name: 'Springbed & AC Kamar', icon: '🛏️', price: 5500000, desc: 'Istirahat maksimal — stamina jauh lebih awet & tahan masuk angin!' },
  { id: 'genset', name: 'Lampu Emergency & Genset', icon: '🔋', price: 4200000, desc: 'Hemat listrik gerobak 25% & tetap terang saat hujan badai!' }
];

export const VEHICLES = [
  { id: 'jalan_kaki', name: 'Jalan Kaki / Angkot', price: 0, marketDiscount: 0, marketTransportFee: 18000, stockBonus: 0, branchRestockDisc: 0, spriteKey: null, desc: 'Ongkos angkot belanja Rp 18.000/hari' },
  { id: 'rxking', name: 'Yamaha RX-King 135', price: 18500000, marketDiscount: 0.16, marketTransportFee: 0, stockBonus: 0.10, branchRestockDisc: 0.15, spriteKey: 'rxking', desc: 'Diskon Pasar Induk 16%, gratis angkot, buka Alun-Alun & parkir di samping gerobak!' },
  { id: 'pickup', name: 'Mobil Pick-Up Operasional', price: 145000000, marketDiscount: 0.24, marketTransportFee: 0, stockBonus: 0.35, branchRestockDisc: 0.50, spriteKey: null, desc: 'Diskon pasar 24%, +35% angkut stok, kirim stok cabang 50% lebih murah & anti hujan!' }
];

// Bank KUR Loans (Endgame Financing)
export const KUR_LOANS = [
  { id: 'kur_mikro', name: 'KUR Mikro Rp 10 Juta', principal: 10000000, totalRepay: 10800000, desc: 'Bunga ringan 8% • Untuk modal upgrade & stok' },
  { id: 'kur_kecil', name: 'KUR Kecil Rp 50 Juta', principal: 50000000, totalRepay: 54500000, desc: 'Bunga 9% • Cocok buat buka Cabang 2 atau beli Pick-Up' },
  { id: 'kur_bisnis', name: 'Kredit Ruko / Ekspansi Rp 250 Juta', principal: 250000000, totalRepay: 275000000, desc: 'Bunga 10% • Ekspansi Go International / DP Ruko SHM' }
];

// Kirim Uang ke Orang Tua di Kampung
export const KAMPUNG_GIFTS = [
  { id: 'kmp_sederhana', name: 'Kirim ke Orang Tua Rp 250rb', cost: 250000, ratingGain: 0.05, healthGain: 15, desc: 'Doa orang tua bikin hati tenang & usaha berkah' },
  { id: 'kmp_bulanan', name: 'Kirim Bulanan Kampung Rp 1 Juta', cost: 1000000, ratingGain: 0.10, healthGain: 30, desc: 'Bantu kebutuhan rumah di kampung halaman' },
  { id: 'kmp_renov', name: 'Renovasi Rumah Orang Tua Rp 5 Juta', cost: 5000000, ratingGain: 0.20, healthGain: 100, desc: 'Banggakan keluarga — stamina & sehat 100%!' }
];

export const GOLD_BASE_PRICE = 1560000; // Harga dasar Emas Antam per gram (fluktuatif per tanggal!)

export const MEAL_OPTIONS = [
  { id: 'roujiamo_sendiri', name: 'Makan Roujiamo Sendiri', cost: 0, hungerGain: 45, healthGain: 5, usesOwnStock: true, desc: 'Gratis! Pakai 1 roti & 1 porsi cincangan' },
  { id: 'kopi_esteh', name: 'Es Teh & Gorengan', cost: 8000, hungerGain: 30, healthGain: 4, usesOwnStock: false, desc: 'Pengganjal perut di sela jualan' },
  { id: 'warteg', name: 'Nasi Warteg Komplit', cost: 20000, hungerGain: 85, healthGain: 15, usesOwnStock: false, desc: 'Kenyang tahan lama & jaga stamina!' }
];

export const MEDICINE_OPTIONS = [
  { id: 'tolak_angin', name: 'Tolak Angin & Vitamin', cost: 12000, healthGain: 32, curesSick: true, desc: 'Atasi masuk angin ringan di warung sebelah' },
  { id: 'klinik', name: 'Periksa Klinik / Dokter', cost: 75000, healthGain: 100, curesSick: true, desc: 'Pulihkan kesehatan 100% langsung bugar!' }
];

export const FUEL_OPTIONS = [
  { id: 'pertalite', name: 'Pertalite', price: 15000, fillPct: 36, oilBonus: 0, desc: 'Rp 15.000 (+36% tangki)' },
  { id: 'pertamax', name: 'Pertamax', price: 20000, fillPct: 48, oilBonus: 4, desc: 'Rp 20.000 (+48% tangki, mesin halus)' }
];

export const TOKEN_OPTIONS = [
  { id: 'token_20', name: 'Token Listrik Rp 25.000', cost: 25000, kwhGain: 14 },
  { id: 'token_50', name: 'Token Listrik Rp 60.000', cost: 60000, kwhGain: 38 }
];

export const DATA_PLANS = [
  { id: 'data_10', name: 'Paket Data 10 GB', cost: 30000, gbGain: 10, desc: 'Wajib ada kuota agar orderan Ojol & QRIS DANA masuk!' },
  { id: 'data_30', name: 'Paket Data 30 GB', cost: 75000, gbGain: 30, desc: 'Hemat bulanan untuk Ojol & promosi konten' }
];

// Kandidat Karyawan (1 slot karyawan utama, gaji bebas diatur dengan acuan UMR 2026!)
export const EMPLOYEE_CANDIDATES = [
  { id: 'rian', name: 'Mas Rian', avatar: '🧑‍🍳', trait: 'Cekatan layani menu display & Es Teh' },
  { id: 'dewi', name: 'Mbak Dewi', avatar: '👩‍🍳', trait: 'Teliti, ramah & rajin bersihkan plat seng' },
  { id: 'fajar', name: 'Bang Fajar', avatar: '👨‍🍳', trait: 'Tahan begadang saat shift malam & Tahun Baru' }
];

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

export const OJOL_PLATFORMS = [
  { id: 'gojek', brand: 'Gojek', jacket: '#00aa13', jacketAccent: '#121814', helmet: '#009911', helmetStripe: '#ffffff', bagColor: 'clear', badgeBg: '#00880f', badgeText: '#ffffff' },
  { id: 'grab', brand: 'Grab', jacket: '#00b14f', jacketAccent: '#e6f7ed', helmet: '#009e45', helmetStripe: '#111827', bagColor: 'clear', badgeBg: '#009140', badgeText: '#ffffff' },
  { id: 'shopeefood', brand: 'ShopeeFood', jacket: '#ee4d2d', jacketAccent: '#1f1917', helmet: '#e54222', helmetStripe: '#ffe4c4', bagColor: 'red', badgeBg: '#dc3d1e', badgeText: '#ffffff' }
];

export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', targetTemp: 28, heatRate: 0, gasPerSec: 0, color: '#6b7280' },
  { level: 1, label: 'KECIL', short: 'Kecil', targetTemp: 74, heatRate: 8, gasPerSec: 0.22, color: '#38bdf8' },
  { level: 2, label: 'SEDANG', short: 'Sedang', targetTemp: 104, heatRate: 18, gasPerSec: 0.48, color: '#fb923c' },
  { level: 3, label: 'BESAR', short: 'Besar', targetTemp: 134, heatRate: 30, gasPerSec: 0.84, color: '#ef4444' }
];
