// Roujiamo Kaki Lima Indonesia v5 Configuration
// - Main Chopped Proteins: Daging Sapi & Daging Ayam (both available immediately!)
// - Add-ins: Telur Ayam, Cumi Cincin Segar, Tahu Goreng/Bacem (all 3 available immediately!)
// - Upgradable Cart Props (Spanduk Neon, Etalase Krom, Rak Botol & Toples Kerupuk, Lampu LED + Kipas)
// - Meaningful Life & Business Goals: Sewa Lapak, Beli Rumah, Beli Handphone, Kulkas/AC, Yamaha RX-King
// - Free Open Hours (00.00-23.00 WIB) & Manual Close Only (Never Auto-Closes!)

export function formatRp(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${abs}`;
}

// 2 Bahan Utama yang Dicincang di Meja Seng Panas (Keduanya langsung tersedia!)
export const MEAT_TYPES = [
  {
    id: 'daging_sapi',
    name: 'Daging Sapi',
    short: 'Daging',
    basePrice: 19000,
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
    basePrice: 15000,
    color: '#a85a1c',
    highlight: '#e39642',
    fatColor: '#f5d093',
    stockKey: 'chicken',
    desc: 'Potongan daging ayam bumbu kecap lembut & wangi'
  }
];

// 3 Bahan Tambahan (Bisa dicincang bareng daging/ayam atau masuk roti — SEMUA LANGSUNG TERSEDIA!)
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

export const STOCK_ITEMS = [
  { id: 'buns', name: 'Roti Panggang Bulat', icon: '🥖', packQty: 15, packCost: 28000, baseMax: 60, desc: 'Adonan roti bulat siap panggang garing' },
  { id: 'beef', name: 'Daging Sapi Segar', icon: '🥩', packQty: 15, packCost: 68000, baseMax: 60, desc: 'Bahan utama daging sapi cincang' },
  { id: 'chicken', name: 'Daging Ayam Fillet', icon: '🍗', packQty: 18, packCost: 48000, baseMax: 70, desc: 'Bahan utama daging ayam cincang' },
  { id: 'eggs', name: 'Telur Ayam', icon: '🥚', packQty: 16, packCost: 24000, baseMax: 60, desc: 'Tambahan telur orak-arik panas' },
  { id: 'squid', name: 'Cumi Segar Cincin', icon: '🦑', packQty: 12, packCost: 46000, baseMax: 45, desc: 'Tambahan cumi cincin kenyal (+Rp 6.000/porsi)' },
  { id: 'tofu', name: 'Tahu Goreng Dadu', icon: '🟨', packQty: 18, packCost: 18000, baseMax: 65, desc: 'Tambahan tahu goreng berbumbu' },
  { id: 'veggies', name: 'Sayur Pasar Lokal', icon: '🥬', packQty: 25, packCost: 16000, baseMax: 90, desc: 'Cabai rawit, daun bawang, seledri, bawang goreng & acar' },
  { id: 'spices', name: 'Bumbu & Kecap', icon: '🌶️', packQty: 30, packCost: 15000, baseMax: 100, desc: 'Kecap manis, sambal, bawang putih, lada & kaldu' },
  { id: 'wrappers', name: 'Kertas Bungkus & Kresek', icon: '📦', packQty: 25, packCost: 12000, baseMax: 100, desc: 'Kertas bungkus tahan minyak & kantong plastik' },
  { id: 'lpg', name: 'Gas LPG 3kg', icon: '🟢', packQty: 1, packCost: 22000, baseMax: 5, desc: 'Tabung LPG cadangan untuk kompor meja seng' }
];

// Upgrade Dapur & Pernak-Pernik Gerobak (Semua tampak visualnya di gerobak!)
export const UPGRADES = [
  { id: 'burner', name: 'Kompor & Meja Seng Tebal', icon: '🔥', maxLevel: 4, costs: [95000, 180000, 320000], desc: 'Panas awet & muat cincangan lebih banyak' },
  { id: 'cleaver', name: 'Dua Pisau Baja Kembar', icon: '⚔️', maxLevel: 4, costs: [85000, 165000, 290000], desc: 'Cincangan 2 pisau jauh lebih cepat halus' },
  { id: 'lpg_tank', name: 'Regulator Hemat & LPG 12kg', icon: '🟢', maxLevel: 4, costs: [90000, 175000, 310000], desc: 'Pemakaian gas LPG jauh lebih irit' },
  { id: 'spanduk', name: 'Spanduk & Papan Neon Gerobak', icon: '🪧', maxLevel: 3, costs: [110000, 240000], desc: 'Pernak-pernik papan menu & neon terang menarik lebih banyak pembeli' },
  { id: 'pernak_pernik', name: 'Rak Botol, Toples Kerupuk & Tisu', icon: '🧂', maxLevel: 3, costs: [85000, 190000], desc: 'Tambah rak stainless, toples kerupuk & kotak tisu kayu (+Rp 1.000/lvl)' },
  { id: 'lampu_kipas', name: 'Lampu LED Hemat & Kipas Atap', icon: '💡', maxLevel: 3, costs: [95000, 210000], desc: 'Hemat listrik gerobak hingga 40% & stamina penjual lebih awet' }
];

// Sewa Lapak Jualan (Harian atau Kontrak Mingguan Hemat!)
export const LOCATIONS = [
  { id: 'gang', name: 'Pinggir Gang Kontrakan', requiresVehicle: false, fuelCostPct: 0, dailyFee: 0, weeklyFee: 0, crowdMult: 1.0, ojolBonus: 0, rainShield: false, desc: 'Gratis lapak & dekat rumah' },
  { id: 'teras_mini', name: 'Sewa Teras Minimarket / Kos', requiresVehicle: false, fuelCostPct: 10, dailyFee: 15000, weeklyFee: 85000, crowdMult: 1.32, ojolBonus: 0.08, rainShield: false, desc: 'Ramai pembeli sore-malam (+32% ramai)' },
  { id: 'alunalun', name: 'Lapak Sentra Kuliner Alun-Alun', requiresVehicle: true, fuelCostPct: 22, dailyFee: 30000, weeklyFee: 170000, crowdMult: 1.68, ojolBonus: 0.15, rainShield: false, desc: 'Butuh RX-King • Paling ramai & banjir Ojol!' },
  { id: 'ruko_sewa', name: 'Sewa Kios Ruko Sendiri', requiresVehicle: false, fuelCostPct: 12, dailyFee: 60000, weeklyFee: 340000, crowdMult: 2.05, ojolBonus: 0.22, rainShield: true, desc: 'Omzet tertinggi, nyaman & terlindung dari hujan!' }
];

// Properti & Tempat Tinggal (Beli Rumah biar bebas biaya sewa harian!)
export const HOMES = [
  { id: 'kos_petak', name: 'Kos Petakan', price: 0, dailyRent: 22000, startHunger: 84, stockBonus: 0, desc: 'Sewa harian Rp 22.000/hari' },
  { id: 'kontrakan', name: 'Kontrakan 2 Petak', price: 120000, dailyRent: 30000, startHunger: 94, stockBonus: 0.15, desc: 'Lebih lega (+15% simpan stok, sewa Rp 30.000/hari)' },
  { id: 'rumah_subsidi', name: 'Beli Rumah Subsidi Sendiri', price: 2800000, dailyRent: 0, startHunger: 100, stockBonus: 0.35, desc: 'Milik sendiri! BEBAS sewa harian selamanya (+35% stok)' },
  { id: 'rumah_2lantai', name: 'Beli Rumah 2 Lantai', price: 7500000, dailyRent: 0, startHunger: 100, stockBonus: 0.65, desc: 'Rumah impian pengusaha sukses! Bebas sewa & rating naik cepat' }
];

// Handphone & Perabot Gaya Hidup / Usaha
export const PHONES = [
  { id: 'hp_kentang', name: 'HP Jadul', price: 0, ojolBonus: 0, crowdBonus: 0, desc: 'HP standar untuk terima notif QRIS DANA' },
  { id: 'hp_android', name: 'HP Android 5G', price: 580000, ojolBonus: 0.16, crowdBonus: 0.12, desc: 'Sinyal kencang, orderan Gojek/Grab/ShopeeFood jauh lebih deras!' },
  { id: 'hp_flagship', name: 'HP Flagship Kamera Pro', price: 1650000, ojolBonus: 0.25, crowdBonus: 0.30, desc: 'Bisa konten viral kuliner malam (+30% pembeli & Ojol!)' }
];

export const HOUSEHOLD_ITEMS = [
  { id: 'kulkas', name: 'Kulkas 2 Pintu', icon: '🧊', price: 720000, desc: 'Kapasitas penyimpanan daging, ayam, cumi & telur naik +55%!' },
  { id: 'kasur_ac', name: 'Springbed & AC Kamar', icon: '🛏️', price: 640000, desc: 'Tidur nyenyak — stamina/kenyang jauh lebih awet saat jualan lama!' }
];

export const VEHICLES = [
  { id: 'jalan_kaki', name: 'Jalan Kaki / Angkot', price: 0, marketDiscount: 0, marketTransportFee: 12000, spriteKey: null, desc: 'Ongkos angkot belanja Rp 12.000/hari' },
  { id: 'rxking', name: 'Yamaha RX-King 135', price: 950000, marketDiscount: 0.15, marketTransportFee: 0, spriteKey: 'rxking', desc: 'Diskon pasar induk 15%, gratis angkot, buka Alun-Alun & parkir di samping gerobak!' }
];

export const MEAL_OPTIONS = [
  { id: 'roujiamo_sendiri', name: 'Makan Roujiamo Sendiri', cost: 0, hungerGain: 45, usesOwnStock: true, desc: 'Gratis! Pakai 1 roti & 1 porsi cincangan' },
  { id: 'kopi_esteh', name: 'Es Teh & Gorengan', cost: 6000, hungerGain: 32, usesOwnStock: false, desc: 'Segar di sela jualan' },
  { id: 'warteg', name: 'Nasi Warteg Komplit', cost: 16000, hungerGain: 85, usesOwnStock: false, desc: 'Kenyang tahan lama!' }
];

export const FUEL_OPTIONS = [
  { id: 'pertalite', name: 'Pertalite', price: 10000, fillPct: 38, oilBonus: 0, desc: 'Rp 10.000 (+38% tangki)' },
  { id: 'pertamax', name: 'Pertamax', price: 13000, fillPct: 48, oilBonus: 4, desc: 'Rp 13.000 (+48% tangki, mesin halus)' }
];

export const TOKEN_OPTIONS = [
  { id: 'token_20', name: 'Token Listrik Rp 20.000', cost: 20000, kwhGain: 14 },
  { id: 'token_50', name: 'Token Listrik Rp 50.000', cost: 50000, kwhGain: 38 }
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

// 1 in-game hour = 24 real seconds (smooth 24-hour continuous cycle — NEVER auto-closes!)
export const SECS_PER_GAME_HOUR = 24;

export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', targetTemp: 28, heatRate: 0, gasPerSec: 0, color: '#6b7280' },
  { level: 1, label: 'KECIL', short: 'Kecil', targetTemp: 72, heatRate: 8, gasPerSec: 0.20, color: '#38bdf8' },
  { level: 2, label: 'SEDANG', short: 'Sedang', targetTemp: 102, heatRate: 18, gasPerSec: 0.44, color: '#fb923c' },
  { level: 3, label: 'BESAR', short: 'Besar', targetTemp: 132, heatRate: 30, gasPerSec: 0.78, color: '#ef4444' }
];
