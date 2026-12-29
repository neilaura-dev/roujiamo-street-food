// Roujiamo Kaki Lima Indonesia v3 - 100% Lokal Indonesia, Rupiah, Telur Tersedia dari Awal,
// Ojol (Gojek / Grab / ShopeeFood), Buka 15.00 WIB -> Tutup 01.00 WIB (Selesaikan Sisa Antrean!)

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

// Baris 1: 5 Bahan Sayur & Pelengkap Lokal Indonesia
export const VEGGIE_TOPPINGS = [
  {
    id: 'cabai_rawit',
    name: 'Cabai Rawit',
    short: 'Cabai',
    row: 0,
    col: 0,
    color: '#349e38',
    accent: '#ef4444', // campuran rawit hijau & merah khas Indonesia!
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'daun_bawang',
    name: 'Daun Bawang',
    short: 'D.Bawang',
    row: 0,
    col: 1,
    color: '#42a33d',
    accent: '#daf2c2',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'seledri',
    name: 'Seledri',
    short: 'Seledri',
    row: 0,
    col: 2,
    color: '#227830',
    accent: '#63c75a',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'bawang_goreng',
    name: 'Bawang Goreng',
    short: 'B.Goreng',
    row: 0,
    col: 3,
    color: '#c47e2c',
    accent: '#f7d486',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'acar_timun',
    name: 'Acar Timun',
    short: 'Acar',
    row: 0,
    col: 4,
    color: '#8ab846',
    accent: '#f59e0b', // timun hijau & wortel oranye acar lokal!
    flavorValue: 1000,
    stockKey: 'veggies'
  }
];

// Baris 2: 5 Bumbu & Saus Lokal Indonesia
export const SAUCE_SPICES = [
  {
    id: 'kecap_kaldu',
    name: 'Kecap & Kaldu',
    short: 'Kecap',
    row: 1,
    col: 0,
    kind: 'liquid',
    color: '#3e1608',
    accent: '#7c3414',
    flavorValue: 1500,
    stockKey: 'spices'
  },
  {
    id: 'sambal_cabai',
    name: 'Sambal Pedas',
    short: 'Sambal',
    row: 1,
    col: 1,
    kind: 'liquid',
    color: '#bf1b10',
    accent: '#ff5222',
    flavorValue: 1500,
    stockKey: 'spices'
  },
  {
    id: 'bawang_putih',
    name: 'Bawang Putih',
    short: 'B.Putih',
    row: 1,
    col: 2,
    kind: 'powder',
    color: '#d8bc82',
    accent: '#f6e7be',
    flavorValue: 1000,
    stockKey: 'spices'
  },
  {
    id: 'lada_rempah',
    name: 'Lada & Pala',
    short: 'Lada',
    row: 1,
    col: 3,
    kind: 'powder',
    color: '#7c6244',
    accent: '#b89b72',
    flavorValue: 1000,
    stockKey: 'spices'
  },
  {
    id: 'kaldu_bubuk',
    name: 'Bumbu Gurih',
    short: 'Gurih',
    row: 1,
    col: 4,
    kind: 'powder',
    color: '#e0b85c',
    accent: '#fce7a4',
    flavorValue: 1000,
    stockKey: 'spices'
  }
];

// Tambahan Protein & Topping Lokal (TELUR LANGSUNG TERSEDIA DARI AWAL!)
export const EXTRA_ADDINS = [
  {
    id: 'telur_ayam',
    name: 'Telur Ayam',
    short: 'Telur',
    priceBonus: 3000,
    unlockCost: 0, // Langsung tersedia sejak Hari 1!
    color: '#f5efe0',
    accent: '#f59e0b',
    stockKey: 'eggs',
    desc: 'Telur ayam orak-arik / dadar hangat di meja seng (+Rp 3.000/porsi)'
  },
  {
    id: 'tahu_bacem',
    name: 'Tahu Bacem',
    short: 'Tahu',
    priceBonus: 3000,
    unlockCost: 70000,
    color: '#7d441b',
    accent: '#c9945d',
    stockKey: 'extras',
    desc: 'Potongan tahu bacem manis gurih (+Rp 3.000/porsi)'
  },
  {
    id: 'keju_parut',
    name: 'Keju Parut',
    short: 'Keju',
    priceBonus: 4000,
    unlockCost: 110000,
    color: '#f2b82e',
    accent: '#ffe680',
    stockKey: 'extras',
    desc: 'Parutan keju meleleh di atas daging panas (+Rp 4.000/porsi)'
  }
];

export const ALL_INGREDIENTS = [
  ...VEGGIE_TOPPINGS,
  ...SAUCE_SPICES,
  ...EXTRA_ADDINS
];

export const INGREDIENT_BY_ID = Object.fromEntries(
  ALL_INGREDIENTS.map((item) => [item.id, item])
);

export const MEAT_BY_ID = Object.fromEntries(
  MEAT_TYPES.map((m) => [m.id, m])
);

export const STOCK_ITEMS = [
  { id: 'buns', name: 'Roti Panggang Bulat', icon: '🥖', packQty: 15, packCost: 30000, max: 60, desc: 'Adonan roti pipih siap panggang di meja seng' },
  { id: 'meat', name: 'Daging Segar', icon: '🥩', packQty: 20, packCost: 65000, max: 80, desc: 'Bahan batch daging cincang (cincang banyak sekaligus)' },
  { id: 'eggs', name: 'Telur Ayam Segar', icon: '🥚', packQty: 16, packCost: 24000, max: 60, desc: 'Telur ayam untuk campuran orak-arik atau isian roti' },
  { id: 'veggies', name: 'Sayur Pasar Lokal', icon: '🥬', packQty: 25, packCost: 16000, max: 100, desc: 'Cabai rawit, daun bawang, seledri, bawang goreng & acar' },
  { id: 'spices', name: 'Bumbu & Kecap Lokal', icon: '🌶️', packQty: 30, packCost: 15000, max: 100, desc: 'Kecap manis, sambal, bawang putih, lada & kaldu' },
  { id: 'wrappers', name: 'Kertas Bungkus', icon: '📦', packQty: 25, packCost: 12000, max: 100, desc: 'Kertas bungkus tahan minyak kaki lima' },
  { id: 'lpg', name: 'Gas LPG 3kg', icon: '🟢', packQty: 1, packCost: 22000, max: 5, desc: 'Tabung LPG melon cadangan untuk kompor meja seng' },
  { id: 'extras', name: 'Tahu Bacem & Keju', icon: '🧀', packQty: 15, packCost: 28000, max: 60, desc: 'Stok tahu bacem & keju parut' }
];

export const UPGRADES = [
  {
    id: 'burner',
    name: 'Kompor & Meja Seng Tebal',
    icon: '🔥',
    maxLevel: 4,
    costs: [95000, 180000, 320000],
    desc: 'Panas meja lebih merata, awet & muat cincangan lebih banyak'
  },
  {
    id: 'cleaver',
    name: 'Dua Pisau Baja Kembar',
    icon: '⚔️',
    maxLevel: 4,
    costs: [85000, 165000, 290000],
    desc: 'Cincangan dua pisau makin cepat halus untuk porsi banyak'
  },
  {
    id: 'lpg_tank',
    name: 'Regulator Hemat & LPG 12kg',
    icon: '🟢',
    maxLevel: 4,
    costs: [90000, 175000, 310000],
    desc: 'Pemakaian gas LPG jauh lebih irit & tahan lama'
  },
  {
    id: 'decor',
    name: 'Lampu Terang & Gerobak Rapi',
    icon: '💡',
    maxLevel: 4,
    costs: [100000, 195000, 340000],
    desc: 'Pencahayaan makin hangat & menarik lebih banyak pembeli dan orderan online'
  }
];

// Pembeli Langsung (Walk-in Lokal Indonesia)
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

// Driver Ojek Online Indonesia (Gojek / Grab / ShopeeFood!)
export const OJOL_PLATFORMS = [
  {
    id: 'gojek',
    brand: 'Gojek',
    jacket: '#00aa13',
    jacketAccent: '#121814',
    helmet: '#009911',
    helmetStripe: '#ffffff',
    bagColor: 'clear',
    badgeBg: '#00880f',
    badgeText: '#ffffff'
  },
  {
    id: 'grab',
    brand: 'Grab',
    jacket: '#00b14f',
    jacketAccent: '#e6f7ed',
    helmet: '#009e45',
    helmetStripe: '#111827',
    bagColor: 'clear',
    badgeBg: '#009140',
    badgeText: '#ffffff'
  },
  {
    id: 'shopeefood',
    brand: 'ShopeeFood',
    jacket: '#ee4d2d',
    jacketAccent: '#1f1917',
    helmet: '#e54222',
    helmetStripe: '#ffe4c4',
    bagColor: 'red',
    badgeBg: '#dc3d1e',
    badgeText: '#ffffff'
  }
];

// Jam jualan: 15.00 WIB -> 01.00 WIB (10 jam in-game = 230 detik; jam 01.00 berhenti terima antrean baru, selesaikan sisa antrean!)
export const DAY_DURATION_SEC = 230;
export const START_HOUR = 15.0;
export const TOTAL_SHIFT_HOURS = 10.0; // 15.00 -> 25.00 (01.00 WIB)

export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', targetTemp: 28, heatRate: 0, gasPerSec: 0, color: '#6b7280' },
  { level: 1, label: 'KECIL', short: 'Kecil', targetTemp: 72, heatRate: 8, gasPerSec: 0.20, color: '#38bdf8' },
  { level: 2, label: 'SEDANG', short: 'Sedang', targetTemp: 102, heatRate: 18, gasPerSec: 0.44, color: '#fb923c' },
  { level: 3, label: 'BESAR', short: 'Besar', targetTemp: 132, heatRate: 30, gasPerSec: 0.78, color: '#ef4444' }
];
