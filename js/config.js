// Roujiamo Kaki Lima Indonesia v4 Configuration
// - Dual Wallet: Tunai + Saldo DANA (QRIS)
// - Daily Living Costs: Makan/Stamina, Listrik Gerobak (Sakelar Lampu), Listrik Kontrakan (Token kWh)
// - Authentic Indonesian Vehicle: Yamaha RX-King (real sprite from The Driver 2!) + Fuel (Pertalite / Pertamax) + Oil + Stall Locations

export function formatRp(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${abs}`;
}

export const MEAT_TYPES = [
  {
    id: 'semur_sapi',
    name: 'Daging Semur Sapi',
    short: 'Semur',
    basePrice: 18000,
    color: '#762913',
    highlight: '#bd5728',
    fatColor: '#e6be8f',
    unlockCost: 0,
    desc: 'Daging sapi semur kecap & rempah nusantara yang empuk gurih'
  },
  {
    id: 'ayam_kecap',
    name: 'Ayam Kecap Pedas',
    short: 'Ayam',
    basePrice: 16000,
    color: '#9c3615',
    highlight: '#df6b29',
    fatColor: '#f2c27e',
    unlockCost: 95000,
    desc: 'Daging ayam cincang bumbu kecap manis & cabai rawit'
  },
  {
    id: 'sapi_lada',
    name: 'Sapi Lada Hitam',
    short: 'Lada Htm',
    basePrice: 23000,
    color: '#491e14',
    highlight: '#843b25',
    fatColor: '#c7956a',
    unlockCost: 145000,
    desc: 'Daging sapi tumis lada hitam harum berasap di meja seng panas'
  }
];

export const VEGGIE_TOPPINGS = [
  { id: 'cabai_rawit', name: 'Cabai Rawit', short: 'Cabai', row: 0, col: 0, color: '#349e38', accent: '#ef4444', flavorValue: 1000, stockKey: 'veggies' },
  { id: 'daun_bawang', name: 'Daun Bawang', short: 'D.Bawang', row: 0, col: 1, color: '#42a33d', accent: '#daf2c2', flavorValue: 1000, stockKey: 'veggies' },
  { id: 'seledri', name: 'Seledri', short: 'Seledri', row: 0, col: 2, color: '#227830', accent: '#63c75a', flavorValue: 1000, stockKey: 'veggies' },
  { id: 'bawang_goreng', name: 'Bawang Goreng', short: 'B.Goreng', row: 0, col: 3, color: '#c47e2c', accent: '#f7d486', flavorValue: 1000, stockKey: 'veggies' },
  { id: 'acar_timun', name: 'Acar Timun', short: 'Acar', row: 0, col: 4, color: '#8ab846', accent: '#f59e0b', flavorValue: 1000, stockKey: 'veggies' }
];

export const SAUCE_SPICES = [
  { id: 'kecap_kaldu', name: 'Kecap & Kaldu', short: 'Kecap', row: 1, col: 0, kind: 'liquid', color: '#3e1608', accent: '#7c3414', flavorValue: 1500, stockKey: 'spices' },
  { id: 'sambal_cabai', name: 'Sambal Pedas', short: 'Sambal', row: 1, col: 1, kind: 'liquid', color: '#bf1b10', accent: '#ff5222', flavorValue: 1500, stockKey: 'spices' },
  { id: 'bawang_putih', name: 'Bawang Putih', short: 'B.Putih', row: 1, col: 2, kind: 'powder', color: '#d8bc82', accent: '#f6e7be', flavorValue: 1000, stockKey: 'spices' },
  { id: 'lada_rempah', name: 'Lada & Pala', short: 'Lada', row: 1, col: 3, kind: 'powder', color: '#7c6244', accent: '#b89b72', flavorValue: 1000, stockKey: 'spices' },
  { id: 'kaldu_bubuk', name: 'Bumbu Gurih', short: 'Gurih', row: 1, col: 4, kind: 'powder', color: '#e0b85c', accent: '#fce7a4', flavorValue: 1000, stockKey: 'spices' }
];

export const EXTRA_ADDINS = [
  { id: 'telur_ayam', name: 'Telur Ayam', short: 'Telur', priceBonus: 3000, unlockCost: 0, color: '#f5efe0', accent: '#f59e0b', stockKey: 'eggs', desc: 'Telur ayam orak-arik / dadar (+Rp 3.000/porsi)' },
  { id: 'tahu_bacem', name: 'Tahu Bacem', short: 'Tahu', priceBonus: 3000, unlockCost: 70000, color: '#7d441b', accent: '#c9945d', stockKey: 'extras', desc: 'Potongan tahu bacem manis gurih (+Rp 3.000/porsi)' },
  { id: 'keju_parut', name: 'Keju Parut', short: 'Keju', priceBonus: 4000, unlockCost: 110000, color: '#f2b82e', accent: '#ffe680', stockKey: 'extras', desc: 'Keju parut meleleh (+Rp 4.000/porsi)' }
];

export const ALL_INGREDIENTS = [...VEGGIE_TOPPINGS, ...SAUCE_SPICES, ...EXTRA_ADDINS];
export const INGREDIENT_BY_ID = Object.fromEntries(ALL_INGREDIENTS.map((item) => [item.id, item]));
export const MEAT_BY_ID = Object.fromEntries(MEAT_TYPES.map((m) => [m.id, m]));

export const STOCK_ITEMS = [
  { id: 'buns', name: 'Roti Panggang Bulat', icon: '🥖', packQty: 15, packCost: 30000, max: 60, desc: 'Adonan roti pipih siap panggang di meja seng' },
  { id: 'meat', name: 'Daging Segar', icon: '🥩', packQty: 20, packCost: 65000, max: 80, desc: 'Bahan batch daging cincang (cincang banyak sekaligus)' },
  { id: 'eggs', name: 'Telur Ayam Segar', icon: '🥚', packQty: 16, packCost: 24000, max: 60, desc: 'Telur ayam untuk orak-arik atau isian roti' },
  { id: 'veggies', name: 'Sayur Pasar Lokal', icon: '🥬', packQty: 25, packCost: 16000, max: 100, desc: 'Cabai rawit, daun bawang, seledri, bawang goreng & acar' },
  { id: 'spices', name: 'Bumbu & Kecap Lokal', icon: '🌶️', packQty: 30, packCost: 15000, max: 100, desc: 'Kecap manis, sambal, bawang putih, lada & kaldu' },
  { id: 'wrappers', name: 'Kertas Bungkus & Kresek', icon: '📦', packQty: 25, packCost: 12000, max: 100, desc: 'Kertas bungkus tahan minyak & kantong kresek' },
  { id: 'lpg', name: 'Gas LPG 3kg', icon: '🟢', packQty: 1, packCost: 22000, max: 5, desc: 'Tabung LPG melon cadangan untuk kompor meja seng' },
  { id: 'extras', name: 'Tahu Bacem & Keju', icon: '🧀', packQty: 15, packCost: 28000, max: 60, desc: 'Stok tahu bacem & keju parut' }
];

export const UPGRADES = [
  { id: 'burner', name: 'Kompor & Meja Seng Tebal', icon: '🔥', maxLevel: 4, costs: [95000, 180000, 320000], desc: 'Panas awet & muat cincangan lebih banyak' },
  { id: 'cleaver', name: 'Dua Pisau Baja Kembar', icon: '⚔️', maxLevel: 4, costs: [85000, 165000, 290000], desc: 'Cincangan 2 pisau jauh lebih cepat halus' },
  { id: 'lpg_tank', name: 'Regulator Hemat & LPG 12kg', icon: '🟢', maxLevel: 4, costs: [90000, 175000, 310000], desc: 'Pemakaian gas LPG jauh lebih irit' },
  { id: 'decor', name: 'Lampu LED Hemat & Etalase', icon: '💡', maxLevel: 4, costs: [100000, 195000, 340000], desc: 'Gerobak makin terang, hemat listrik & ramai Ojol' }
];

// Kendaraan Asli Indonesia (Menggunakan Sprite Asli dari The Driver 2: RX-King!)
export const VEHICLES = [
  {
    id: 'jalan_kaki',
    name: 'Jalan Kaki / Angkot',
    price: 0,
    marketDiscount: 0,
    marketTransportFee: 12000,
    fuelBurnMult: 0,
    spriteKey: null,
    desc: 'Belanja kena ongkos angkot Rp 12.000/hari & hanya mangkal di Pinggir Gang'
  },
  {
    id: 'rxking',
    name: 'Yamaha RX-King 135',
    price: 950000,
    marketDiscount: 0.15, // Diskon 15% belanja pasar induk!
    marketTransportFee: 0,
    fuelBurnMult: 1.0,
    spriteKey: 'rxking',
    desc: 'Gratis ongkos pasar + diskon pasar induk 15%, buka lokasi Kampus & Alun-Alun, tampak parkir di samping gerobak!'
  }
];

// Lokasi Mangkal Jualan (15.00 - 01.00 WIB)
export const LOCATIONS = [
  {
    id: 'gang',
    name: 'Pinggir Gang Kontrakan',
    requiresVehicle: false,
    fuelCostPct: 0,
    lapakFee: 0,
    crowdMult: 1.0,
    ojolBonus: 0,
    desc: 'Dekat rumah, gratis lapak & tanpa bensin'
  },
  {
    id: 'kampus',
    name: 'Area Kos & Kampus',
    requiresVehicle: true,
    fuelCostPct: 16,
    lapakFee: 8000,
    crowdMult: 1.32,
    ojolBonus: 0.08,
    desc: 'Ramai mahasiswa sore-malam (butuh RX-King)'
  },
  {
    id: 'alunalun',
    name: 'Sentra Kuliner Alun-Alun',
    requiresVehicle: true,
    fuelCostPct: 26,
    lapakFee: 15000,
    crowdMult: 1.65,
    ojolBonus: 0.14,
    desc: 'Paling ramai & banjir orderan Gojek/Grab/ShopeeFood!'
  }
];

// Pilihan Makan Penjual (Konsumsi & Stamina)
export const MEAL_OPTIONS = [
  { id: 'roujiamo_sendiri', name: 'Makan Roujiamo Sendiri', cost: 0, hungerGain: 45, usesOwnStock: true, desc: 'Gratis! Pakai 1 roti & 1 porsi cincangan' },
  { id: 'kopi_esteh', name: 'Es Teh & Gorengan', cost: 6000, hungerGain: 32, usesOwnStock: false, desc: 'Cepat & segar di sela jualan' },
  { id: 'warteg', name: 'Nasi Warteg Komplit', cost: 16000, hungerGain: 85, usesOwnStock: false, desc: 'Kenyang tahan lama sampai tutup!' }
];

// Pilihan Bensin SPBU / Pertamini
export const FUEL_OPTIONS = [
  { id: 'pertalite', name: 'Pertalite', price: 10000, fillPct: 38, oilBonus: 0, desc: 'Rp 10.000 (+38% tangki)' },
  { id: 'pertamax', name: 'Pertamax', price: 13000, fillPct: 48, oilBonus: 4, desc: 'Rp 13.000 (+48% tangki, mesin lebih halus)' }
];

// Token Listrik Tempat Tinggal (Kontrakan)
export const TOKEN_OPTIONS = [
  { id: 'token_20', name: 'Token Listrik Rp 20.000', cost: 20000, kwhGain: 14 },
  { id: 'token_50', name: 'Token Listrik Rp 50.000', cost: 50000, kwhGain: 38 }
];

export const CUSTOMER_STYLES = [
  { name: 'Mas Budi', jacket: '#2c3d4f', shirt: '#ded2bc', hair: '#151211', skin: '#d5a179', hat: 'none', bagColor: 'red', glasses: false, gender: 'm' },
  { name: 'Mbak Sari', jacket: '#8b2f3c', shirt: '#f2e4d2', hair: '#1a1311', skin: '#e3b490', hat: 'hijab', hijabColor: '#a84452', bagColor: 'clear', glasses: false, gender: 'f' },
  { name: 'Bang Deni', jacket: '#37513c', shirt: '#e6e0d2', hair: '#131111', skin: '#c6926b', hat: 'cap', bagColor: 'red', glasses: true, gender: 'm' },
  { name: 'Kak Nadia', jacket: '#4b3a59', shirt: '#f5dcc2', hair: '#211715', skin: '#e5b895', hat: 'none', bagColor: 'clear', glasses: true, gender: 'f' },
  { name: 'Pak Eko', jacket: '#68482c', shirt: '#dcd2c0', hair: '#2d2a29', skin: '#c48f68', hat: 'peci', bagColor: 'red', glasses: false, gender: 'm' },
  { name: 'Teh Rina', jacket: '#235660', shirt: '#eee0c8', hair: '#161313', skin: '#dfb08c', hat: 'hijab', hijabColor: '#2e707a', bagColor: 'clear', glasses: false, gender: 'f' },
  { name: 'Mas Reza', jacket: '#742822', shirt: '#e5d4bc', hair: '#181412', skin: '#d19c75', hat: 'cap', bagColor: 'red', glasses: false, gender: 'm' },
  { name: 'Mbak Putri', jacket: '#3b4a66', shirt: '#f5e4d0', hair: '#1b1414', skin: '#e8bd9a', hat: 'none', bagColor: 'clear', glasses: false, gender: 'f' }
];

export const OJOL_PLATFORMS = [
  { id: 'gojek', brand: 'Gojek', jacket: '#00aa13', jacketAccent: '#121814', helmet: '#009911', helmetStripe: '#ffffff', bagColor: 'clear', badgeBg: '#00880f', badgeText: '#ffffff' },
  { id: 'grab', brand: 'Grab', jacket: '#00b14f', jacketAccent: '#e6f7ed', helmet: '#009e45', helmetStripe: '#111827', bagColor: 'clear', badgeBg: '#009140', badgeText: '#ffffff' },
  { id: 'shopeefood', brand: 'ShopeeFood', jacket: '#ee4d2d', jacketAccent: '#1f1917', helmet: '#e54222', helmetStripe: '#ffe4c4', bagColor: 'red', badgeBg: '#dc3d1e', badgeText: '#ffffff' }
];

export const DAY_DURATION_SEC = 230;
export const START_HOUR = 15.0;
export const TOTAL_SHIFT_HOURS = 10.0; // 15.00 -> 01.00 WIB

export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', targetTemp: 28, heatRate: 0, gasPerSec: 0, color: '#6b7280' },
  { level: 1, label: 'KECIL', short: 'Kecil', targetTemp: 72, heatRate: 8, gasPerSec: 0.20, color: '#38bdf8' },
  { level: 2, label: 'SEDANG', short: 'Sedang', targetTemp: 102, heatRate: 18, gasPerSec: 0.44, color: '#fb923c' },
  { level: 3, label: 'BESAR', short: 'Besar', targetTemp: 132, heatRate: 30, gasPerSec: 0.78, color: '#ef4444' }
];
