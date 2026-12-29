// Indonesian Roujiamo Street Food Simulator - Core Configuration (Rupiah & LPG Economy)

export function formatRp(amount) {
  const n = Math.round(Number(amount) || 0);
  const sign = n < 0 ? '-' : '';
  const abs = Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sign}Rp ${abs}`;
}

export const MEAT_TYPES = [
  {
    id: 'semur_klasik',
    name: 'Daging Semur Rempah',
    short: 'Semur',
    basePrice: 18000,
    color: '#7c2b14',
    highlight: '#c45b2c',
    fatColor: '#e9c193',
    unlockCost: 0,
    desc: 'Daging semur kecap rempah gurih lembut khas gerobak malam'
  },
  {
    id: 'sapi_lada_hitam',
    name: 'Sapi Lada Hitam',
    short: 'Sapi',
    basePrice: 24000,
    color: '#4e2016',
    highlight: '#8b3e28',
    fatColor: '#c9976d',
    unlockCost: 140000,
    desc: 'Daging sapi tumis lada hitam harum berasap di atas seng panas'
  },
  {
    id: 'ayam_pedas',
    name: 'Ayam Cincang Pedas',
    short: 'Ayam',
    basePrice: 20000,
    color: '#a33214',
    highlight: '#e36324',
    fatColor: '#f3be7a',
    unlockCost: 110000,
    desc: 'Daging ayam bumbu cabai merah & jintan yang meresap'
  }
];

// Row 1: Sayuran & Pelengkap (dicampur ke batch cincangan di meja seng panas)
export const VEGGIE_TOPPINGS = [
  {
    id: 'green_chili',
    name: 'Cabai Hijau',
    short: 'Cabai',
    row: 0,
    col: 0,
    color: '#38a13c',
    accent: '#7ee068',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'cilantro',
    name: 'Daun Ketumbar',
    short: 'Ketumbar',
    row: 0,
    col: 1,
    color: '#257d34',
    accent: '#63c75a',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'scallion',
    name: 'Daun Bawang',
    short: 'D.Bawang',
    row: 0,
    col: 2,
    color: '#48a842',
    accent: '#d8f0c0',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'garlic',
    name: 'Bawang Goreng',
    short: 'Bawang',
    row: 0,
    col: 3,
    color: '#c98834',
    accent: '#f7d58b',
    flavorValue: 1000,
    stockKey: 'veggies'
  },
  {
    id: 'pickle',
    name: 'Acar Sawi',
    short: 'Acar',
    row: 0,
    col: 4,
    color: '#b88f28',
    accent: '#e6c963',
    flavorValue: 1000,
    stockKey: 'veggies'
  }
];

// Row 2: Bumbu & Kuah Khas
export const SAUCE_SPICES = [
  {
    id: 'lushui',
    name: 'Kuah Kaldu Kecap',
    short: 'Kaldu',
    row: 1,
    col: 0,
    kind: 'liquid',
    color: '#5a220c',
    accent: '#9c4b1e',
    flavorValue: 1500,
    stockKey: 'spices'
  },
  {
    id: 'chili_oil',
    name: 'Minyak Cabai',
    short: 'Chili Oil',
    row: 1,
    col: 1,
    kind: 'liquid',
    color: '#c41e12',
    accent: '#ff5a26',
    flavorValue: 1500,
    stockKey: 'spices'
  },
  {
    id: 'cumin',
    name: 'Bubuk Jintan',
    short: 'Jintan',
    row: 1,
    col: 2,
    kind: 'powder',
    color: '#9e7029',
    accent: '#d6a452',
    flavorValue: 1000,
    stockKey: 'spices'
  },
  {
    id: 'mala',
    name: 'Lada Mala',
    short: 'Mala',
    row: 1,
    col: 3,
    kind: 'powder',
    color: '#9e2018',
    accent: '#e84830',
    flavorValue: 1000,
    stockKey: 'spices'
  },
  {
    id: 'sesame',
    name: 'Wijen Sangrai',
    short: 'Wijen',
    row: 1,
    col: 4,
    kind: 'powder',
    color: '#e8d09e',
    accent: '#fff2d1',
    flavorValue: 1000,
    stockKey: 'spices'
  }
];

// Unlockable Premium Add-ins (menambah harga jual per porsi!)
export const EXTRA_ADDINS = [
  {
    id: 'soy_egg',
    name: 'Telur Kecap',
    short: 'Telur',
    priceBonus: 4000,
    unlockCost: 90000,
    color: '#6e3418',
    accent: '#e8a838',
    stockKey: 'extras',
    desc: 'Irisan telur semur kecap gurih (+Rp 4.000/porsi)'
  },
  {
    id: 'spiced_tofu',
    name: 'Tahu Bumbu',
    short: 'Tahu',
    priceBonus: 3000,
    unlockCost: 75000,
    color: '#8f5222',
    accent: '#cfa06b',
    stockKey: 'extras',
    desc: 'Potongan tahu rempah kenyal (+Rp 3.000/porsi)'
  },
  {
    id: 'cheese',
    name: 'Keju Leleh',
    short: 'Keju',
    priceBonus: 5000,
    unlockCost: 120000,
    color: '#f2b82e',
    accent: '#ffe680',
    stockKey: 'extras',
    desc: 'Keju meleleh di atas daging panas (+Rp 5.000/porsi)'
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
  { id: 'buns', name: 'Adonan Roti Baiji Mo', icon: '🥖', packQty: 15, packCost: 30000, max: 60, desc: 'Roti bulat pipih siap panggang garing di meja seng' },
  { id: 'meat', name: 'Daging Segar/Semur', icon: '🥩', packQty: 20, packCost: 65000, max: 80, desc: 'Bahan batch daging cincang (1 batch = 6 porsi!)' },
  { id: 'veggies', name: 'Sayuran Pasar Segar', icon: '🥬', packQty: 25, packCost: 18000, max: 100, desc: 'Cabai hijau, ketumbar, daun bawang, bawang & acar' },
  { id: 'spices', name: 'Bumbu & Kuah Kaldu', icon: '🌶️', packQty: 30, packCost: 16000, max: 100, desc: 'Kuah kaldu kecap, chili oil, jintan, mala & wijen' },
  { id: 'wrappers', name: 'Kertas Bungkus & Kresek', icon: '📦', packQty: 25, packCost: 12000, max: 100, desc: 'Kertas bungkus tahan minyak khas kaki lima' },
  { id: 'lpg', name: 'Tabung Gas LPG 3kg', icon: '🟢', packQty: 1, packCost: 22000, max: 5, desc: 'Tabung LPG melon cadangan untuk kompor meja seng' },
  { id: 'extras', name: 'Stok Topping Premium', icon: '🥚', packQty: 15, packCost: 32000, max: 60, desc: 'Stok telur kecap, tahu bumbu & keju leleh' }
];

export const UPGRADES = [
  {
    id: 'burner',
    name: 'Kompor & Meja Seng Tebal',
    icon: '🔥',
    maxLevel: 4,
    costs: [95000, 180000, 320000],
    desc: 'Panas meja alumunium lebih awet, lebih hemat LPG & kapasitas batch lebih besar'
  },
  {
    id: 'cleaver',
    name: 'Sepasang Golok Baja Kembar',
    icon: '⚔️',
    maxLevel: 4,
    costs: [85000, 165000, 290000],
    desc: 'Cincangan dua pisau makin cepat halus untuk batch porsi besar'
  },
  {
    id: 'lpg_tank',
    name: 'Regulator Hemat & LPG 12kg',
    icon: '🟢',
    maxLevel: 4,
    costs: [90000, 175000, 310000],
    desc: 'Kapasitas gas per tabung jauh lebih besar & irit pemakaian api'
  },
  {
    id: 'decor',
    name: 'Lampu Gerobak & Kaca Tebal',
    icon: '🏮',
    maxLevel: 4,
    costs: [100000, 195000, 340000],
    desc: 'Gerobak makin terang & menarik pembeli malam lebih ramai'
  }
];

// Indonesian night street food customers (patient, friendly local buyers!)
export const CUSTOMER_STYLES = [
  { name: 'Mas Budi', jacket: '#2d3a4b', shirt: '#d9c5a0', hair: '#171312', skin: '#d8a57e', hat: 'none', bagColor: 'red', glasses: false },
  { name: 'Mbak Sari', jacket: '#8f2d38', shirt: '#f5e6d3', hair: '#1c1412', skin: '#e6b895', hat: 'hijab', bagColor: 'clear', glasses: false },
  { name: 'Bang Deni', jacket: '#39523c', shirt: '#e6e1d3', hair: '#141212', skin: '#c9956e', hat: 'cap', bagColor: 'red', glasses: true },
  { name: 'Kak Nadia', jacket: '#4d3a59', shirt: '#f7dec3', hair: '#221816', skin: '#e8bc99', hat: 'none', bagColor: 'clear', glasses: true },
  { name: 'Pak Eko', jacket: '#6e4c2e', shirt: '#d6cbb8', hair: '#2e2a2a', skin: '#c6926c', hat: 'peci', bagColor: 'red', glasses: false },
  { name: 'Teh Rina', jacket: '#235963', shirt: '#f0e2c8', hair: '#161313', skin: '#e2b28e', hat: 'hijab', bagColor: 'clear', glasses: false },
  { name: 'Mas Reza', jacket: '#7a2520', shirt: '#e8d7be', hair: '#1b1715', skin: '#d49f78', hat: 'cap', bagColor: 'red', glasses: false },
  { name: 'Mbak Putri', jacket: '#3c4966', shirt: '#fae8d4', hair: '#1d1414', skin: '#eac09d', hat: 'none', bagColor: 'clear', glasses: false }
];

export const CUSTOMER_GREETINGS = [
  'Beli {n} ya, Bang! Pelan-pelan aja',
  'Bungkus {n} porsi, Mas. Wangi banget!',
  'Mau {n} dong, saya tunggu kok',
  'Pesan {n} ya, yang hangat mantap!',
  'Beli {n} porsi, bebas racikan abang!'
];

// Selling hours: 17.00 WIB -> 02.00 WIB (9 in-game hours = 210 seconds per shift)
export const DAY_DURATION_SEC = 210;
export const START_HOUR = 17.0;
export const TOTAL_SHIFT_HOURS = 9.0; // 17:00 -> 26:00 (02:00 WIB)

// Flame levels: 0=Mati, 1=Kecil (hemat LPG), 2=Sedang, 3=Besar (cepat panas)
export const FLAME_LEVELS = [
  { level: 0, label: 'MATI', short: 'Mati', targetTemp: 28, heatRate: 0, gasPerSec: 0, color: '#6b7280' },
  { level: 1, label: 'KECIL', short: 'Kecil', targetTemp: 72, heatRate: 8, gasPerSec: 0.22, color: '#38bdf8' },
  { level: 2, label: 'SEDANG', short: 'Sedang', targetTemp: 102, heatRate: 18, gasPerSec: 0.48, color: '#fb923c' },
  { level: 3, label: 'BESAR', short: 'Besar', targetTemp: 132, heatRate: 30, gasPerSec: 0.85, color: '#ef4444' }
];
