// Roujiamo Kaki Lima Indonesia Configuration
// - Pure Roujiamo Street Food: Beef & Chicken + Telur, Cumi, Tahu + Local Indonesian Spices
// - Warm Display Rack on the Hot Aluminum Griddle for Ready-to-Serve Packed Roujiamo!
// - Fast Employee with Side Frying Stove (cooks Roujiamo to display & serves customers swiftly!)
// - All 6 Upgrades Expanded to Level 10 (NO cleaver speed upgrade!) with realistic balanced pricing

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

export const OJOL_COMMISSION_RATE = 0.18; // 18% real Indonesian GoFood/GrabFood/ShopeeFood commission!

// 3 Bahan Utama yang Dimasak & Dicincang di 3 Penggorengan Terpisah (Sapi, Ayam, Kambing!)
export const MEAT_TYPES = [
  {
    id: 'daging_sapi',
    key: 'beef',
    name: 'Daging Sapi',
    short: 'Sapi',
    icon: '🥩',
    basePrice: 22000,
    color: '#762913',
    highlight: '#bd5728',
    fatColor: '#e6be8f',
    stockKey: 'beef',
    desc: 'Potongan daging sapi semur rempah gurih mengilap'
  },
  {
    id: 'daging_ayam',
    key: 'chicken',
    name: 'Daging Ayam',
    short: 'Ayam',
    icon: '🍗',
    basePrice: 18000,
    color: '#a85a1c',
    highlight: '#e39642',
    fatColor: '#f5d093',
    stockKey: 'chicken',
    desc: 'Potongan daging ayam bumbu kecap lembut & wangi'
  },
  {
    id: 'daging_kambing',
    key: 'lamb',
    name: 'Daging Kambing',
    short: 'Kambing',
    icon: '🐐',
    basePrice: 26000,
    color: '#5a1e16',
    highlight: '#9c3e24',
    fatColor: '#e2c29b',
    stockKey: 'lamb',
    desc: 'Potongan daging kambing muda rempah gulai/sate premium — paling dicari malam hari!'
  }
];

// 4 Bahan Tambahan (Telur, Cumi, Tahu, + Keju Leleh!)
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
  },
  {
    id: 'keju_leleh',
    name: 'Keju Leleh',
    short: 'Keju',
    priceBonus: 4000,
    color: '#facc15',
    accent: '#fef08a',
    stockKey: 'cheese',
    traySprite: null,
    desc: 'Keju cheddar leleh gurih kekinian (+Rp 4.000/porsi)'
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

// Bahan Belanja Pasar (perishable=true -> bisa basi jika stok melebihi kapasitas aman Kulkas/Freezer!)
export const STOCK_ITEMS = [
  { id: 'buns', name: 'Roti Panggang Bulat', icon: '🥖', packQty: 15, packCost: 34000, baseMax: 55, perishable: true, desc: 'Adonan roti bulat siap panggang garing' },
  { id: 'beef', name: 'Daging Sapi Segar', icon: '🥩', packQty: 15, packCost: 92000, baseMax: 50, perishable: true, desc: 'Penggorengan 1: daging sapi cincang (mudah basi tanpa kulkas)' },
  { id: 'chicken', name: 'Daging Ayam Fillet', icon: '🍗', packQty: 18, packCost: 62000, baseMax: 60, perishable: true, desc: 'Penggorengan 2: daging ayam cincang gurih' },
  { id: 'lamb', name: 'Daging Kambing Muda', icon: '🐐', packQty: 12, packCost: 112000, baseMax: 45, perishable: true, desc: 'Penggorengan 3: daging kambing rempah premium (+margin tinggi!)' },
  { id: 'eggs', name: 'Telur Ayam (1 Tray)', icon: '🥚', packQty: 16, packCost: 32000, baseMax: 55, perishable: true, desc: 'Tambahan telur orak-arik panas (+Rp 3.000/porsi)' },
  { id: 'squid', name: 'Cumi Segar Cincin', icon: '🦑', packQty: 12, packCost: 64000, baseMax: 40, perishable: true, desc: 'Tambahan cumi cincin kenyal (+Rp 6.000/porsi)' },
  { id: 'tofu', name: 'Tahu Goreng Dadu', icon: '🟨', packQty: 18, packCost: 24000, baseMax: 55, perishable: true, desc: 'Tambahan tahu goreng berbumbu (+Rp 3.000/porsi)' },
  { id: 'cheese', name: 'Keju Cheddar Leleh', icon: '🧀', packQty: 16, packCost: 42000, baseMax: 50, perishable: true, desc: 'Tambahan keju leleh gurih kekinian (+Rp 4.000/porsi)' },
  { id: 'veggies', name: 'Sayur Pasar Lokal', icon: '🥬', packQty: 25, packCost: 22000, baseMax: 80, perishable: true, desc: 'Cabai rawit, daun bawang, seledri, bawang goreng & acar' },
  { id: 'spices', name: 'Bumbu & Kecap', icon: '🌶️', packQty: 30, packCost: 20000, baseMax: 100, perishable: false, desc: 'Kecap manis, sambal, bawang putih, lada & kaldu' },
  { id: 'wrappers', name: 'Kertas Bungkus & Kresek', icon: '📦', packQty: 25, packCost: 16000, baseMax: 110, perishable: false, desc: 'Kertas kraft tahan minyak & kantong plastik' },
  { id: 'lpg', name: 'Gas LPG 3kg / Refill', icon: '🟢', packQty: 1, packCost: 25000, baseMax: 6, perishable: false, desc: 'Tabung LPG cadangan untuk kompor meja seng' }
];

// Target / Misi Harian (Bonus Tunai & Rating otomatis tiap siklus!)
export const DAILY_MISSIONS = [
  { id: 'sell_lamb_4', title: 'Jual 4 Roujiamo Kambing', icon: '🐐', statKey: 'lambSold', target: 4, rewardCash: 85000, rewardRating: 0.05 },
  { id: 'sell_matched_6', title: 'Sajikan 6 Pesanan Pas Selera', icon: '🎯', statKey: 'matchedServed', target: 6, rewardCash: 65000, rewardRating: 0.05 },
  { id: 'display_serve_5', title: 'Sajikan 5 Porsi dari Rak Display', icon: '🔥', statKey: 'displaySold', target: 5, rewardCash: 50000, rewardRating: 0.03 }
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

// Sewa Lapak Jualan & Tempat Usaha + Beli Ruko Sendiri (Selalu tersedia di Tab Lapak!)
export const LOCATIONS = [
  { id: 'gang', name: 'Pinggir Gang Kontrakan', requiresVehicle: false, fuelCostPct: 0, dailyFee: 5000, weeklyFee: 30000, monthlyFee: 110000, retribusi: 5000, crowdMult: 1.0, ojolBonus: 0, rainShield: false, isTrotoarLiar: true, desc: 'Retribusi Rp 5rb/hr • Rawan razia Satpol PP' },
  { id: 'teras_mini', name: 'Sewa Teras Minimarket', requiresVehicle: false, fuelCostPct: 8, dailyFee: 35000, weeklyFee: 210000, monthlyFee: 780000, retribusi: 10000, crowdMult: 1.34, ojolBonus: 0.08, rainShield: false, isTrotoarLiar: false, desc: 'Resmi & aman • Ramai pembeli mampir (+34%)' },
  { id: 'kampus', name: 'Sewa Lapak Depan Kampus', requiresVehicle: false, fuelCostPct: 12, dailyFee: 50000, weeklyFee: 300000, monthlyFee: 1100000, retribusi: 12000, crowdMult: 1.52, ojolBonus: 0.14, rainShield: false, isTrotoarLiar: false, desc: 'Mahasiswa ramai siang-malam • Orderan deras (+52%)' },
  { id: 'alunalun', name: 'Sentra Kuliner Alun-Alun', requiresVehicle: true, fuelCostPct: 20, dailyFee: 75000, weeklyFee: 450000, monthlyFee: 1650000, retribusi: 15000, crowdMult: 1.72, ojolBonus: 0.18, rainShield: false, isTrotoarLiar: false, desc: 'Butuh Motor/Pick-Up • Ramai wisata kuliner & banjir Ojol!' },
  { id: 'foodcourt', name: 'Sewa Booth Foodcourt Mall', requiresVehicle: false, fuelCostPct: 14, dailyFee: 120000, weeklyFee: 720000, monthlyFee: 2650000, retribusi: 20000, crowdMult: 1.94, ojolBonus: 0.22, rainShield: true, isTrotoarLiar: false, desc: 'Ber-AC, anti hujan & harga jual lebih prestisius (+94%)' },
  { id: 'ruko_sewa', name: 'Sewa Kios Ruko Strategis', requiresVehicle: false, fuelCostPct: 12, dailyFee: 165000, weeklyFee: 980000, monthlyFee: 3600000, retribusi: 25000, crowdMult: 2.15, ojolBonus: 0.25, rainShield: true, isTrotoarLiar: false, desc: 'Pinggir jalan utama, resmi & terlindung hujan!' },
  { id: 'ruko_milik', name: 'Ruko Milik Sendiri (SHM)', requiresVehicle: false, fuelCostPct: 8, dailyFee: 0, weeklyFee: 0, monthlyFee: 0, buyPrice: 650000000, retribusi: 15000, crowdMult: 2.55, ojolBonus: 0.30, rainShield: true, isTrotoarLiar: false, desc: 'Beli SHM Rp 650jt — BEBAS sewa tempat selamanya!' }
];

// Kampanye Promosi, Iklan & Kebersihan Pro (Tab Promo!)
export const PROMO_CAMPAIGNS = [
  { id: 'brosur', name: 'Sebar Brosur & Banner Promo', icon: '📄', cost: 45000, durationSec: 180, crowdMult: 1.38, ojolMult: 1.0, desc: 'Tarik +38% pembeli sekitar selama 3 jam game' },
  { id: 'iklan_ojol', name: 'Iklan GoFood/Grab/ShopeeFood', icon: '🛵', cost: 95000, durationSec: 240, crowdMult: 1.25, ojolMult: 1.65, desc: 'Banjir orderan Ojol +65% selama 4 jam game!' },
  { id: 'endorse_vlogger', name: 'Endorse Food Vlogger Viral', icon: '🎥', cost: 350000, durationSec: 240, crowdMult: 1.85, ojolMult: 1.40, givesReview: true, desc: 'Viral 1.85x pembeli + langsung dapat review ★5!' },
  { id: 'sabun_pro', name: 'Cairan Pembersih Seng Pro', icon: '🧴', cost: 25000, instantClean: true, desc: 'Plat seng langsung 100% kinclong & rating higienis naik!' }
];

// Resep Rahasia & Kemasan Premium (Tab Menu!)
export const SECRET_RECIPES = [
  { id: 'lada_hitam', name: 'Resep Lada Hitam Nusantara', icon: '🫑', price: 380000, valueBonus: 1500, desc: 'Aroma lada hitam khas → +Rp 1.500/porsi permanen' },
  { id: 'sambal_matah', name: 'Resep Sambal Matah Bali', icon: '🌶️', price: 750000, valueBonus: 2000, desc: 'Wangi serai & bawang segar → +Rp 2.000/porsi permanen' },
  { id: 'rempah_rendang', name: 'Resep Rempah Rendang Padang', icon: '🍛', price: 1650000, valueBonus: 3000, desc: 'Bumbu rempah sultan → +Rp 3.000/porsi permanen!' }
];

export const PACKAGING_TIERS = [
  { id: 'kraft', name: 'Kertas Kraft Street Food', price: 0, valueBonus: 0, desc: 'Bungkus kertas klasik tahan minyak' },
  { id: 'box_premium', name: 'Box Kardus Premium Berlogo', price: 450000, valueBonus: 2000, desc: 'Tampilan elegan → pembeli rela bayar +Rp 2.000/porsi!' }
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
  { id: 'genset', name: 'Lampu Emergency & Genset', icon: '🔋', price: 4200000, desc: 'Hemat listrik gerobak 25% & tetap terang saat PLN padam!' },
  { id: 'cctv', name: 'CCTV Gerobak Online', icon: '📹', price: 2800000, desc: 'Pantau gerobak 24 jam — cegah selisih kas karyawan & tambah keamanan!' },
  { id: 'pos_kasir', name: 'Mesin Kasir POS & Printer', icon: '🧾', price: 4500000, desc: 'Struk rapi & cepat — naikkan prestise +12% minat pembeli!' }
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
  { id: 'rian', name: 'Mas Rian', avatar: '🧑‍🍳', trait: 'Cepat melayani pembeli sesuai pesanan (Sapi/Ayam/Kambing) dari Etalase!' },
  { id: 'dewi', name: 'Mbak Dewi', avatar: '👩‍🍳', trait: 'Teliti sajikan varian pesanan tepat & rajin bersihkan plat seng' },
  { id: 'fajar', name: 'Bang Fajar', avatar: '👨‍🍳', trait: 'Cekatan layani antrean panjang & jaga lapak real-time saat kamu logout' }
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
