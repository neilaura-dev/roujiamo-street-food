// Core game data & configuration for Roujiamo Street Food Simulator

export const MEAT_TYPES = [
  {
    id: 'pork_braised',
    name: 'Daging Semur',
    short: 'Semur',
    cn: '腊汁肉',
    basePrice: 15,
    color: '#7c2b14',
    highlight: '#c45b2c',
    fatColor: '#e9c193',
    unlockCost: 0,
    desc: 'Daging semur kecap rempah khas Xi\'an yang empuk & mengilap'
  },
  {
    id: 'beef_pepper',
    name: 'Sapi Lada Hitam',
    short: 'Sapi',
    cn: '黑椒牛',
    basePrice: 20,
    color: '#4e2016',
    highlight: '#8b3e28',
    fatColor: '#c9976d',
    unlockCost: 95,
    desc: 'Irisan daging sapi tumis saus lada hitam harum berasap'
  },
  {
    id: 'chicken_spicy',
    name: 'Ayam Pedas',
    short: 'Ayam',
    cn: '香辣鸡',
    basePrice: 18,
    color: '#a33214',
    highlight: '#e36324',
    fatColor: '#f3be7a',
    unlockCost: 75,
    desc: 'Daging ayam cincang bumbu cabai merah & rempah gurih'
  }
];

// Front Row 1: Fresh Vegetables & Pickles (Stainless Steel Basins)
export const VEGGIE_TOPPINGS = [
  {
    id: 'green_chili',
    name: 'Cabai Hijau',
    short: 'Cabai',
    cn: '青椒',
    row: 0,
    col: 0,
    color: '#38a13c',
    accent: '#7ee068',
    choppable: true,
    stockKey: 'veggies',
    icon: '🌶️'
  },
  {
    id: 'cilantro',
    name: 'Ketumbar',
    short: 'Ketumbar',
    cn: '香菜',
    row: 0,
    col: 1,
    color: '#257d34',
    accent: '#63c75a',
    choppable: true,
    stockKey: 'veggies',
    icon: '🌿'
  },
  {
    id: 'scallion',
    name: 'Daun Bawang',
    short: 'D.Bawang',
    cn: '葱花',
    row: 0,
    col: 2,
    color: '#48a842',
    accent: '#d8f0c0',
    choppable: true,
    stockKey: 'veggies',
    icon: '🧅'
  },
  {
    id: 'garlic',
    name: 'Bawang Goreng',
    short: 'Bawang',
    cn: '蒜酥',
    row: 0,
    col: 3,
    color: '#c98834',
    accent: '#f7d58b',
    choppable: false,
    stockKey: 'veggies',
    icon: '🧄'
  },
  {
    id: 'pickle',
    name: 'Acar Sawi',
    short: 'Acar',
    cn: '酸菜',
    row: 0,
    col: 4,
    color: '#b88f28',
    accent: '#e6c963',
    choppable: false,
    stockKey: 'veggies',
    icon: '🥬'
  }
];

// Front Row 2: Signature Sauces & Spices (Stainless Pots & Shakers)
export const SAUCE_SPICES = [
  {
    id: 'lushui',
    name: 'Kaldu Kecap',
    short: 'Kaldu',
    cn: '卤汁',
    row: 1,
    col: 0,
    kind: 'liquid',
    color: '#5a220c',
    accent: '#9c4b1e',
    stockKey: 'spices',
    icon: '🥣'
  },
  {
    id: 'chili_oil',
    name: 'Chili Oil',
    short: 'Chili Oil',
    cn: '辣油',
    row: 1,
    col: 1,
    kind: 'liquid',
    color: '#c41e12',
    accent: '#ff5a26',
    stockKey: 'spices',
    icon: '🔥'
  },
  {
    id: 'cumin',
    name: 'Jintan',
    short: 'Jintan',
    cn: '孜然',
    row: 1,
    col: 2,
    kind: 'powder',
    color: '#9e7029',
    accent: '#d6a452',
    stockKey: 'spices',
    icon: '✨'
  },
  {
    id: 'mala',
    name: 'Lada Mala',
    short: 'Mala',
    cn: '麻辣',
    row: 1,
    col: 3,
    kind: 'powder',
    color: '#9e2018',
    accent: '#e84830',
    stockKey: 'spices',
    icon: '⚡'
  },
  {
    id: 'sesame',
    name: 'Wijen Sangrai',
    short: 'Wijen',
    cn: '芝麻',
    row: 1,
    col: 4,
    kind: 'powder',
    color: '#e8d09e',
    accent: '#fff2d1',
    stockKey: 'spices',
    icon: '⚪'
  }
];

// Unlockable Premium Add-ins (Warm Side Bain-Marie Slots)
export const EXTRA_ADDINS = [
  {
    id: 'soy_egg',
    name: 'Telur Kecap',
    short: 'Telur',
    cn: '卤蛋',
    priceBonus: 5,
    unlockCost: 65,
    color: '#6e3418',
    accent: '#e8a838',
    stockKey: 'extras',
    icon: '🥚',
    desc: 'Telur rebus semur kecap gurih dibelah dua'
  },
  {
    id: 'spiced_tofu',
    name: 'Tahu Bumbu',
    short: 'Tahu',
    cn: '豆干',
    priceBonus: 4,
    unlockCost: 55,
    color: '#8f5222',
    accent: '#cfa06b',
    stockKey: 'extras',
    icon: '🟨',
    desc: 'Potongan tahu lima rempah kenyal & harum'
  },
  {
    id: 'cheese',
    name: 'Keju Leleh',
    short: 'Keju',
    cn: '芝士',
    priceBonus: 6,
    unlockCost: 85,
    color: '#f2b82e',
    accent: '#ffe680',
    stockKey: 'extras',
    icon: '🧀',
    desc: 'Keju gurih meleleh di atas daging cincang panas'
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
  { id: 'buns', name: 'Roti Baiji Mo', icon: '🥖', packQty: 15, packCost: 22, max: 50, desc: 'Adonan roti bulat pipih siap panggang garing' },
  { id: 'meat', name: 'Daging Mentah/Semur', icon: '🥩', packQty: 18, packCost: 34, max: 60, desc: 'Untuk mengisi ulang batch di pemanas daging' },
  { id: 'veggies', name: 'Sayur & Pelengkap', icon: '🥬', packQty: 30, packCost: 16, max: 90, desc: 'Cabai hijau, ketumbar, daun bawang, bawang & acar' },
  { id: 'spices', name: 'Kaldu & Bumbu', icon: '🌶️', packQty: 35, packCost: 14, max: 100, desc: 'Kuah lu shui, chili oil, jintan, mala & wijen' },
  { id: 'wrappers', name: 'Kertas Bungkus', icon: '📜', packQty: 20, packCost: 10, max: 70, desc: 'Kertas bungkus tahan minyak khas street food' },
  { id: 'extras', name: 'Topping Premium', icon: '🥚', packQty: 14, packCost: 24, max: 45, desc: 'Stok telur kecap, tahu bumbu & keju leleh' }
];

export const UPGRADES = [
  {
    id: 'warmer',
    name: 'Pemanas Daging Cast-Iron',
    icon: '🔥',
    maxLevel: 4,
    costs: [60, 120, 210],
    desc: 'Daging lebih lama panas, kapasitas batch lebih besar & cepat dipanaskan'
  },
  {
    id: 'cleaver',
    name: 'Golok Baja Tempa Xi\'an',
    icon: '🔪',
    maxLevel: 4,
    costs: [55, 115, 195],
    desc: 'Cincangan daging lebih cepat halus dengan lebih sedikit ketukan'
  },
  {
    id: 'grill',
    name: 'Panggangan Baiji Mo Bara',
    icon: '🔥',
    maxLevel: 4,
    costs: [50, 105, 185],
    desc: 'Roti lebih cepat matang, lebih garing & menambah tip rasa (+¥1/lvl)'
  },
  {
    id: 'decor',
    name: 'Lampion & Neon Pasar Malam',
    icon: '🏮',
    maxLevel: 4,
    costs: [70, 140, 240],
    desc: 'Mempercantik gerobak, menarik lebih banyak pembeli & menambah kesabaran'
  }
];

// Customer visual archetypes for authentic Chinese night market crowd
export const CUSTOMER_STYLES = [
  { name: 'Wei', jacket: '#2d3a4b', shirt: '#d9c5a0', hair: '#181414', skin: '#ecc3a1', hat: 'none', bagColor: 'red', glasses: false },
  { name: 'Mei', jacket: '#8f2d38', shirt: '#f5e6d3', hair: '#1e1614', skin: '#f3cfb3', hat: 'beret', bagColor: 'clear', glasses: false },
  { name: 'Jun', jacket: '#39523c', shirt: '#e6e1d3', hair: '#141212', skin: '#e2b693', hat: 'cap', bagColor: 'red', glasses: true },
  { name: 'Lin', jacket: '#4d3a59', shirt: '#f7dec3', hair: '#241a18', skin: '#f1c7a4', hat: 'none', bagColor: 'clear', glasses: true },
  { name: 'Chen', jacket: '#6e4c2e', shirt: '#d6cbb8', hair: '#2a2626', skin: '#deb28e', hat: 'beanie', bagColor: 'red', glasses: false },
  { name: 'Xiao', jacket: '#235963', shirt: '#f0e2c8', hair: '#161313', skin: '#f0c9aa', hat: 'none', bagColor: 'clear', glasses: false },
  { name: 'Hao', jacket: '#7a2520', shirt: '#e8d7be', hair: '#1b1715', skin: '#e3b896', hat: 'cap', bagColor: 'red', glasses: false },
  { name: 'Yue', jacket: '#3c4966', shirt: '#fae8d4', hair: '#1d1414', skin: '#f5d2b5', hat: 'none', bagColor: 'clear', glasses: false }
];

// Day timeline: 17:00 (0.0) -> 23:30 (1.0), ~195 seconds per full shift
export const DAY_DURATION_SEC = 185;
export const START_HOUR = 17.0;
export const END_HOUR = 23.5;
