// Martabak Telor Sapi Kaki Lima Indonesia — Game State Engine (v35):
// - Made-to-Order Authentic Martabak Telor Sapi (1P/2P/3P logical dough batching, residual oil heat frying, no-request original recipe!)
// - Real-Time Dynamic Clock (1 in-game min/sec, Senin–Minggu) + Background Real-World Events (Tahun Baru, Ramadhan, HUT RI, Jumat Berkah)
// - Smart Made-to-Order Employee Assistant (Online: anti-gosong rescue, potong Kape, packing dus original, antar lengkap, bersih wajan; Offline: fresh cook & sell!)
// - Home Hub Market Shopping vs Emergency Warung at Cart + Auto-Save Cloud Firestore + 195-Country World Economy & Banking

import {
  MEAT_TYPES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  MEAT_BY_ID,
  WAITING_CHAIRS,
  getMartabakEggTier,
  MARTABAK_SIZES,
  MARTABAK_SIZE_BY_ID,
  DEFAULT_CUSTOM_MENU,
  getBurnerPeakTemp,
  getFlameTargetTemp,
  STOCK_ITEMS,
  UPGRADES,
  VEHICLES,
  LOCATIONS,
  HOMES,
  PHONES,
  HOUSEHOLD_ITEMS,
  MEAL_OPTIONS,
  MEDICINE_OPTIONS,
  FUEL_OPTIONS,
  SERVICE_OPTIONS,
  TOKEN_OPTIONS,
  DATA_PLANS,
  EMPLOYEE_CANDIDATES,
  PROMO_CAMPAIGNS,
  SECRET_RECIPES,
  PACKAGING_TIERS,
  DAILY_MISSIONS,
  KUR_LOANS,
  KAMPUNG_GIFTS,
  GOLD_BASE_PRICE,
  CUSTOMER_STYLES,
  REGIONAL_CUSTOMER_STYLES,
  OJOL_PLATFORMS,
  FLAME_LEVELS,
  OJOL_COMMISSION_RATE,
  formatRp
} from './config.js';
import { resolveStreetBiome } from './world_biomes.js';
import {
  DEFAULT_GEO,
  getRealTimeInfo,
  getDailyMarketMultiplier,
  generateDynamicWeather
} from './realtime.js';
import { haversineKm } from './world_map.js';
import {
  getGeoEconomy,
  formatMoney,
  formatMoneyShort,
  formatMoneyHud,
  getMenuStepSpec,
  getSalaryStepSpec,
  snapToLocalPriceIdr,
  VALAS_CATALOG,
  INDONESIAN_BANKS
} from './world_economy.js';

const SAVE_KEY = 'roujiamo_indo_save_v6';
// Harga standar jual Martabak Biasa 2 telur (Rp 25.000 — bisa diubah bebas di Tab Menu!)
const MENU_HARGA_STANDAR = 25000;
// Estimasi modal telur bebek per butir (tidak ada di stok pasar, dipakai untuk perhitungan HPP)
const DUCK_EGG_COST_IDR = 4000;
// Satu tabung LPG 3kg kira-kira cukup untuk 40 porsi (sesuai deskripsi stok)
const LPG_PORSI_PER_TABUNG = 40;

export function createInitialSave() {
  const now = Date.now();
  const rt = getRealTimeInfo(new Date(now), DEFAULT_GEO);
  return {
    version: 6,
    createdAtMs: now,
    lastActiveMs: now,
    lastDateKey: rt.dateKey,
    lastSettledAtMs: now,
    lastLapakPaidCycle: 0,
    lastCommutePaidCycle: 0,
    lastLapakPaidKey: '',
    // Fast 1-min-per-real-sec continuous 24h game clock + Senin-Minggu weekday (NO calendar date shown; standar buka jam 18:00, bisa maju/mundur!)
    gameMinutes: 18 * 60,
    gameDow: rt.dow, // 0=Minggu, 1=Senin, 2=Selasa, 3=Rabu, 4=Kamis, 5=Jumat, 6=Sabtu
    cycleDay: 1,
    cash: 320000,
    dana: 140000,
    rating: 4.7,
    totalServed: 0,
    totalPortionsSold: 0,
    geo: { ...DEFAULT_GEO, provId: 'jakarta', district: 'Gambir', streetName: 'Gambir, Jakarta Pusat', medan: 'kota', pricePower: 1.05, isInternational: false },
    freeFirstRelocateUsed: false,
    wholesalePassDate: null,
    // All 6 upgrades go up to Lv 10 (NO cleaver speed upgrade!)
    upgrades: {
      burner: 1,
      lpg_tank: 1,
      spanduk: 1,
      pernak_pernik: 1,
      lampu_kipas: 1,
      kulkas_freezer: 1
    },
    stock: {
      buns: 28,      // Bola Adonan Kulit Martabak (terigu + rendaman minyak)
      eggs: 54,      // Telur Ayam Segar (bisa pakai BERAPAPUN butir!)
      beef: 28,      // Daging Sapi Cincang Gurih (100% Daging Sapi!)
      oil: 32,       // Minyak Goreng Kemasan (2 Liter / 32 takaran goreng & siram wajan!)
      veggies: 36,   // Daun Bawang, Bawang Goreng, Cabai Rawit & Acar Timun
      spices: 44,    // Kecap Manis, Saus Sambal & Garam Merica
      wrappers: 32,  // Dus Batik Martabak & Kertas Minyak
      lpg: 2
    },
    sessionSnapshot: null, // Seamless resume state (mode, wok, dough, cup, cutBoard, stagedBoxes, customers, flame, glass!)
    chairTier: 'none',
    ownedChairs: ['none'],
    // Ready-to-serve boxed Martabak Telor Sapi on warm glass display rack (up to 70 boxes!)
    displayRoujiamo: [], // Array of { variant: 'beef', price, extraCost, chickenEggs, duckEggs, eggTier, temp, quality, label, eggDesc }
    // Player-customizable selling price & Custom Martabak Menu catalog (pembeli memesan 100% sesuai menu gerobak kita!)
    prices: {
      beef: 25000,
      roujiamo: 25000
    },
    customMenu: DEFAULT_CUSTOM_MENU.map((m) => ({ ...m })),
    countryFame: {}, // cc -> 0..100 ("Popularitas Martabak Telor Indonesia" per negara!)
    regularCustomers: {}, // name -> happy visit count (>=2 becomes ❤️ Langganan Tetap!)
    claimedMissions: [], // mission IDs claimed in current cycleDay
    lpgPercent: 100,
    wokOilPct: 82, // Genangan Minyak Goreng panas di wajan (0-100%, bar visual di gerobak!)
    hunger: 90,
    health: 100,
    isSick: false,
    hygiene: 96,
    homeKwh: 14.0,
    dataGb: 8.5,
    homeId: 'kos_petak',
    ownedHomes: ['kos_petak'],
    phoneId: 'hp_kentang',
    ownedPhones: ['hp_kentang'],
    ownedHousehold: [],
    ownedRecipes: [],
    packagingId: 'kraft',
    ownedPackaging: ['kraft'],
    ownedVehicles: ['jalan_kaki'],
    activeVehicle: 'jalan_kaki',
    fuelPct: 85,
    oilPct: 100,
    servicePct: 100,
    odometerKm: 0,
    hasRaincoat: false,
    onlineSellingEnabled: false, // Toggleable ON/OFF Jual Online (Ojol -18% or Antar Karyawan pakai Motor 0% komisi!)
    onlineDeliveryMode: 'auto',  // 'auto' | 'employee' | 'ojol'
    bgmMuted: false,
    lastBlackoutCycleDay: -20,   // Mati lampu bergilir PLN SANGAT JARANG (sebulan-dua bulan sekali, bukan tiap hari!)
    activeLocation: 'gang',
    lapakContract: { locationId: null, daysLeft: 0 },
    // 1 Employee with Customizable Salary vs UMR 2026 & Real-Time Offline Sales!
    employee: {
      hired: false,
      id: null,
      name: '',
      avatar: '🧑‍🍳',
      monthlySalary: DEFAULT_GEO.umr2026,
      standbyOffline: true,
      mood: 88,
      trainLevel: 1,
      unpaidSalary: 0,
      totalOfflineSales: 0,
      daysWorked: 0
    },
    jumatBerkahDoneDate: null,
    // Endgame v8: Multi-Branches (Indonesia & Go International), Bank/KUR/Gold/Deposit, & Google Maps Reviews!
    branches: [],
    finance: {
      bankId: 'bca',
      bankBalance: 0,
      tabunganKhusus: 0,
      loanDebt: 0,
      goldGrams: 0,
      depositBalance: 0,
      creditCard: { active: false, limit: 3000000, used: 0, overdueCycles: 0 },
      slikKol: 1,
      nib: null,
      vatOwed: 0,
      taxOwed: 0,
      taxOverdueCycles: 0,
      valas: { USD: 0, EUR: 0, SGD: 0, JPY: 0, SAR: 0 },
      pawned: [],
      hasPassport: false,
      totalKampungSent: 0,
      ownedRuko: false,
      thrPaidYear: null,
      lastCateringDate: null
    },
    reviews: [
      { author: 'Mas Hendra', source: 'Google Maps', stars: 5, text: 'Kulit martabaknya super krispi, isian daging sapi + telur tebal banget, acar & sambal kecapnya juara!', date: rt.dateCompact }
    ],
    // Session summary stats (persisted across refreshes for current real date!)
    dailyLogDate: rt.dateKey,
    dailyStats: {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      displaySold: 0,
      lambSold: 0,
      jumboSold: 0,
      duckSold: 0,
      packedComplete: 0,
      matchedServed: 0,
      cashSales: 0,
      danaSales: 0,
      vatCollected: 0,
      incomeTaxAccrued: 0,
      ojolCommission: 0,
      shopExpenses: 0,
      foodExpenses: 0,
      cartElectricCost: 0,
      homeRentCost: 0,
      livingCost: 0,
      transportLapakCost: 0,
      salaryPaid: 0,
      ratingSum: 0,
      ratingCount: 0
    },
    muted: false
  };
}

export class GameState {
  constructor() {
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.load();

    this.mode = 'title'; // title | home | playing | paused | eod
    this.onPersistCallback = null; // Wired to Cloud Firestore manager in game.js!
    this.stagedBoxes = []; // Hold completed boxes here until ALL ordered boxes for front customer are ready!
    this.deliverBundle = null; // Active bundle handover state { customerId, boxes, anim }
    this.rt = getRealTimeInfo(new Date(), this.save.geo, this.save.gameMinutes, this.save.gameDow);
    this.rtTimer = 0;
    this.shiftOpenClock = this.rt.clockText;
    this.shiftCloseClock = null;
    this.storeOpen = true;
    this.closingQueueMode = false;

    // Dynamic weather engine (cycles naturally every 2-3.5 in-game hours / real minutes by city climate!)
    this.liveWeather = generateDynamicWeather(this.save.geo, this.rt.month, this.rt.hourFloat, null);
    this.weather = this.liveWeather.condition; // clear | cloudy | rain | storm | snow
    this.weatherTimer = 110 + Math.random() * 90; // in-game minutes (= real seconds) until next weather shift!

    this.closingQueueMode = false;
    this.storeOpen = true; // true = menerima pembeli | false = Tutup Sementara (Mode Masak & Isi Etalase!)
    this.employeeEmptyCallCooldown = 0;
    this.rainWarnCooldown = 0;
    this.hungryWarnCooldown = 0;
    this.hygieneWarnCooldown = 0;
    this.oilWarnCooldown = 0;
    this.persistTimer = 0;

    this.cartLightOn = this.rt.sun.isDark;
    this.qrisFlashTimer = 0;
    this.oilDrizzleAnim = 0;
    this.eatingTimer = 0;
    this.employeeServeTimer = 0.7;
    this.employeeCookTimer = 14.0;
    this.employeeCookDuration = 14.0;
    this.employeeCleanTimer = 7.0;
    this.employeeBubble = null; // { text, timer }
    this.employeeStove = { frying: false, itemShort: '', progress: 0, timer: 0 };
    this.worldEventTimer = 240 + Math.random() * 180;
    this.blackoutTimer = 0; // PLN blackout event (Genset protects!)
    this.vloggerBoostTimer = 0; // Viral Food Vlogger boost!
    this.activePromo = null; // { id, name, icon, timer, crowdMult, ojolMult }
    this.branchTickTimer = 0;

    this.prepTasks = { veggies: false, broth: false, chili: false };
    this.transactions = [];
    this.offlineReport = null; // Populated when returning after employee ran offline sales or date changed!
    this.spoilageNotice = null;

    this.griddle = { flameLevel: 0, temp: 32, bunTemp: 30 }; // Kompor selalu mati saat mulai hari baru!
    this.shiftMood = 'sedang'; // 'sepi' | 'sedang' | 'ramai' | 'ngantri'
    this.shiftWaveTimer = 170; // Gelombang keramaian organik dalam 1 sesi
    this.shiftCrossedMidnight = false;
    this.onlineSpawnTimer = 28;
    this.employeeDelivery = null; // { customerName, km, timer, totalTime, payout, deliveryFee, boxesCount, vehicleId }
    // AUTHENTIC MARTABAK TELOR WORKSTATIONS (1 GIANT FLAT CAST-IRON WOK!):
    this.doughWork = this._emptyDoughWork();
    this.selectedBatchSize = 1; // 1, 2, or 3 portions chosen UP-FRONT before taking dough balls (1P=1 kulit, 2P=2 kulit, 3P=3 kulit)!
    this.autoPrep = null; // Animated 1-tap menu template prep choreography (banting kulit -> racik -> kocok -> tuang ke kuali!)
    this.mixingCup = this._emptyMixingCup();
    this.wokSlots = [this._emptyWokSlot(0)];
    this.activeWokSlot = 0;
    this.cutBoard = this._emptyCutBoard();
    // Legacy compatibility aliases
    this.activeMeat = 'beef';
    this.batches = {
      beef: this._emptyMeatPan('beef'),
      chicken: this._emptyMeatPan('chicken'),
      lamb: this._emptyMeatPan('lamb')
    };
    this.grill = { readyBuns: 4, maxBuns: 5, bakeTimer: 0, bakeProgress: 0 };
    this.assembly = this._emptyAssembly();
    this.glass = { userTarget: 1.0, target: 1.0, pos: 1.0, autoReturn: false };

    this.customers = [];
    this.spawnTimer = 1.6;
    this.customerIdSeq = 1;
    this.screenShake = 0;

    this.pedestrians = [];
    for (let i = 0; i < 8; i++) {
      this.pedestrians.push({
        x: Math.random(),
        dir: Math.random() > 0.5 ? 1 : -1,
        speed: 0.022 + Math.random() * 0.026,
        scale: 0.62 + Math.random() * 0.34,
        hue: Math.floor(Math.random() * 360)
      });
    }
    // Realistic background street traffic (passing motorbikes & cars with headlights/taillights!)
    this.trafficVehicles = [];
    this.trafficSpawnTimer = 3.5;
    this.craftStreak = 0;
    this.bestCraftStreak = 0;
    this.vipSurgeTimer = 0;
  }

  _emptyDoughWork() {
    return { stage: 'empty', batchPortions: 1, stretches: 0, maxStretches: 4, quality: 100, spinAngle: 0, displaySpinAngle: 0, displayScale: 0.25 };
  }

  _emptyMixingCup() {
    return {
      meatType: null, // 'beef'
      chickenEggs: 0,
      duckEggs: 0,
      hasScallion: false,
      hasFriedOnion: false,
      hasChili: false,
      whiskProgress: 0,
      whiskCount: 0
    };
  }

  _emptyWokSlot(slotIndex = 0) {
    return {
      slotIndex,
      stage: 'empty', // 'empty' | 'skin' | 'filled' | 'frying1' | 'frying2' | 'burnt'
      meatType: 'beef',
      chickenEggs: 0,
      duckEggs: 0,
      hasScallion: false,
      hasFriedOnion: false,
      hasChili: false,
      batchPortions: 1, // 1, 2, or 3 portions (determined logically by how many dough balls were combined!)
      portionScale: 1,
      skinQuality: 100,
      folds: 0,                  // 0..4 targeted smooth folds (Atas, Bawah, Kiri, Kanan)
      foldProgress: [0, 0, 0, 0], // Smooth 60fps 0..1 animation per flap!
      foldTarget: [0, 0, 0, 0],
      pourAnim: 0,               // Smooth 0..1 pouring spread animation!
      flipAnim: 0,               // Smooth 0..1 3D flip animation!
      oilWave: 0,                // Smooth oil baste shimmer wave!
      side1Cook: 0,              // 0..170
      side2Cook: 0,              // 0..170
      oilBasted1: 0,
      oilBasted2: 0,
      temp: this.griddle ? this.griddle.temp : 145,
      extraCost: 0
    };
  }

  _emptyCutBoard() {
    return {
      stage: 'none', // 'none' | 'cooked' | 'sliced' | 'boxed' | 'delivering'
      meatType: 'beef',
      chickenEggs: 0,
      duckEggs: 0,
      hasScallion: false,
      hasFriedOnion: false,
      hasChili: false,
      extraCost: 0,
      quality: 100,
      serveTemp: 95,
      cuts: 0,       // 0..maxCuts crispy Kape cuts!
      maxCuts: 3,    // 1P=3 chops, 2P=4 chops, 3P=5 chops
      splitCount: 1, // Locked logically to batchPortions (1P->1 Dus, 2P->2 Dus, 3P->3 Dus)!
      maxSplit: 1,
      hasAcar: false,
      hasKecap: false,
      hasSambal: false,
      deliverAnim: 0,
      deliverTargetCustomerId: null
    };
  }

  _emptyMeatPan(meatType) {
    return {
      meatType,
      hasBeef: meatType === 'beef',
      hasChicken: meatType === 'chicken',
      hasLamb: meatType === 'lamb',
      portions: 0,
      cookProgress: 0,
      chopProgress: 0,
      chopCount: 0,
      temp: this.griddle ? this.griddle.temp : 145,
      seasonings: []
    };
  }

  // Compatibility getter/setter
  get batch() {
    return this.batches[this.activeMeat] || this.batches.beef;
  }

  set batch(val) {
    if (!val) return;
    const key = val.meatType || (val.hasLamb ? 'lamb' : (val.hasChicken && !val.hasBeef ? 'chicken' : 'beef'));
    this.activeMeat = key;
    this.batches[key] = { ...this._emptyMeatPan(key), ...val, meatType: key };
  }

  hasAnyMeatOnGriddle() {
    return this.wokSlots.some((s) => s.stage !== 'empty') || (this.batches.beef.portions + this.batches.chicken.portions + this.batches.lamb.portions) > 0;
  }

  getWokBurnLimit(slot = null) {
    const base = 136 + ((this.save.upgrades.burner || 1) - 1) * 4;
    if (!slot) return base;
    const tier = getMartabakEggTier(slot.chickenEggs, slot.duckEggs);
    return base + (tier.burnBonus || 0);
  }

  getCountryFame(cc = null) {
    const code = (cc || this.save.geo?.countryCode || 'id').toLowerCase();
    if (code === 'id') return 100;
    return Math.min(100, Math.round((this.save.countryFame && this.save.countryFame[code]) || 12));
  }

  addCountryFame(delta, cc = null) {
    const code = (cc || this.save.geo?.countryCode || 'id').toLowerCase();
    if (code === 'id') return 100;
    if (!this.save.countryFame) this.save.countryFame = {};
    const cur = this.save.countryFame[code] || 12;
    this.save.countryFame[code] = Math.max(0, Math.min(100, cur + delta));
    return this.save.countryFame[code];
  }

  // Exact transparent extra cost/discount driven strictly by unlimited egg count!
  getMartabakExtraCost(obj) {
    if (!obj) return 0;
    const tier = getMartabakEggTier(obj.chickenEggs || 0, obj.duckEggs || 0);
    let delta = 0;
    if (tier.priceDeltaIdr > 0) delta += this.getScaledCost(tier.priceDeltaIdr, 'local');
    else if (tier.priceDeltaIdr < 0) delta -= this.getScaledCost(Math.abs(tier.priceDeltaIdr), 'local');
    return delta;
  }

  getMartabakTotalPrice(obj) {
    const base = this.getBaseMenuPrice('beef');
    const extra = obj ? (typeof obj.extraCost === 'number' ? obj.extraCost : this.getMartabakExtraCost(obj)) : 0;
    const minFloor = this.getScaledCost(12000, 'local');
    return Math.max(minFloor, base + extra);
  }

  _emptyShiftStats() {
    return {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      matchedServed: 0,
      cashSales: 0,
      danaSales: 0,
      vatCollected: 0,
      incomeTaxAccrued: 0,
      ojolCommission: 0,
      estimatedHpp: 0,
      shopExpenses: 0,
      foodExpenses: 0,
      cartElectricCost: 0,
      transportLapakCost: 0,
      salaryPaid: 0,
      ratingSum: 0,
      ratingCount: 0
    };
  }

  estimateBoxHpp(box) {
    const eggs = Math.max(1, (box?.chickenEggs || 2) + (box?.duckEggs || 0));
    const sizeId = box?.sizeId || 'reguler';
    // 100% identik dengan Rincian HPP Tab Menu (inklusif ukuran Kecil/Reguler/Besar/Jumbo & harga Bapanas terkini!)
    return this.getMenuItemHpp({ eggs, sizeId }).total;
  }

  _emptyDailyStats() {
    return {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      displaySold: 0,
      lambSold: 0,
      jumboSold: 0,
      duckSold: 0,
      packedComplete: 0,
      matchedServed: 0,
      cashSales: 0,
      danaSales: 0,
      vatCollected: 0,
      incomeTaxAccrued: 0,
      ojolCommission: 0,
      shopExpenses: 0,
      foodExpenses: 0,
      cartElectricCost: 0,
      homeRentCost: 0,
      livingCost: 0,
      transportLapakCost: 0,
      salaryPaid: 0,
      ratingSum: 0,
      ratingCount: 0
    };
  }

  _emptyAssembly() {
    return {
      stage: 'none',
      meatType: null, // 'beef' | 'chicken' | null
      hasBeef: false,
      hasChicken: false,
      chopQuality: 0,
      serveTemp: 0,
      seasonings: [],
      extras: [],
      deliverAnim: 0,
      deliverTargetCustomerId: null
    };
  }

  get dayStats() {
    return this.save.dailyStats;
  }

  getTotalMoney() {
    const f = this.save.finance || {};
    return (this.save.cash || 0) + (this.save.dana || 0) + (f.bankBalance || 0) + (f.tabunganKhusus || 0);
  }

  getEconomy() {
    return getGeoEconomy(this.save.geo);
  }

  // Real-world active country consumption tax (PPN 12% in ID, MwSt 19% in DE, GST 9% in SG, etc.) + business income tax
  getTaxInfo() {
    const econ = this.getEconomy();
    return {
      vatName: econ.vatName || 'PPN',
      vatRate: Number.isFinite(econ.vatRate) ? econ.vatRate : 0.12,
      vatPctText: econ.vatPctText || '12%',
      vatLabel: econ.vatLabel || 'PPN 12%',
      incomeTaxRate: Number.isFinite(econ.incomeTaxRate) ? econ.incomeTaxRate : 0.005,
      incomeTaxPctText: econ.incomeTaxPctText || '0,5%',
      incomeTaxName: econ.incomeTaxName || 'PPh Final UMKM',
      taxAuthority: econ.taxAuthority || 'DJP (Kemenkeu RI)'
    };
  }

  computeSaleTaxes(subtotalIdr) {
    const sub = Math.max(0, Math.round(Number(subtotalIdr) || 0));
    const tax = this.getTaxInfo();
    const vatAmount = tax.vatRate > 0 ? Math.round(sub * tax.vatRate) : 0;
    const incomeTax = tax.incomeTaxRate > 0 ? Math.round(sub * tax.incomeTaxRate) : 0;
    return {
      subtotal: sub,
      vatAmount,
      incomeTax,
      grossWithVat: sub + vatAmount,
      ...tax
    };
  }

  getTotalTaxOwed() {
    const f = this.save.finance || {};
    return Math.round((f.vatOwed || 0) + (f.taxOwed || 0));
  }

  getCostIndex() {
    return this.getEconomy().costIndex || 1.0;
  }

  fmt(idrAmount) {
    return formatMoney(idrAmount, this.save.geo);
  }

  fmtShort(idrAmount) {
    return formatMoneyShort(idrAmount, this.save.geo);
  }

  fmtHud(idrAmount) {
    return formatMoneyHud(idrAmount, this.save.geo);
  }

  getMenuStep() {
    return getMenuStepSpec(this.save.geo);
  }

  getSalaryStep() {
    return getSalaryStepSpec(this.save.geo);
  }

  // Real-world cost scaling by active country:
  // 'local'    = raw ingredients, meals, medicine, rent, fuel, living, electricity, data, promos, toppings (full costIndex parity!)
  // 'property' = Ruko SHM, Homes, Upgrades (scales ~42% of costIndex delta so progression stays rewarding worldwide)
  // 'global'   = Vehicles, Phones, Electronics (global hardware prices vary ~8% of costIndex delta)
  getScaledCost(baseIdr, mode = 'local') {
    const base = Number(baseIdr) || 0;
    if (base <= 0) return 0;
    const ci = this.getCostIndex();
    if (Math.abs(ci - 1.0) < 0.02) return Math.round(base);
    let mult = ci;
    if (mode === 'property') mult = Math.max(0.8, 1 + (ci - 1) * 0.42);
    else if (mode === 'global') mult = Math.max(0.9, 1 + (ci - 1) * 0.08);
    return snapToLocalPriceIdr(base * mult, this.save.geo);
  }

  // ALL purchases & expenses MUST be paid in CASH (Tunai)! Money in DANA / Bank must be withdrawn first.
  spendMoney(amount, _preferDana = false, label = '') {
    if (!Number.isFinite(amount) || amount < 0) return false;
    const cost = Math.round(amount);
    if (cost <= 0) return true;
    if ((this.save.cash || 0) < cost) return false;

    this.save.cash -= cost;
    if (label) {
      this.addTransaction('Tunai', -cost, label);
    }
    this.persist();
    return true;
  }

  getDanaWithdrawFee() {
    const f = this.save.finance || {};
    const econ = this.getEconomy();
    // Bank BCA: Gratis tarik tunai ATM/Agen selamanya! Atau GRATIS via ATM jika sudah punya saldo Bank/Deposito!
    if ((!econ.isInternational && (f.bankId || 'bca') === 'bca') || (f.depositBalance || 0) > 0 || (f.bankBalance || 0) > 0) return 0;
    return this.getScaledCost(2500, 'local');
  }

  withdrawDanaToCash(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal tarik tidak valid' };
    const req = Math.min(this.save.dana || 0, Math.round(amount));
    const fee = this.getDanaWithdrawFee();
    const econ = this.getEconomy();
    if (req <= fee) return { ok: false, reason: fee > 0 ? `Minimal tarik di atas admin ${this.fmt(fee)}` : `Saldo ${econ.ewalletName} kosong` };
    const netCash = req - fee;
    this.save.dana -= req;
    this.save.cash += netCash;
    this.addTransaction(econ.ewalletName, -req, fee > 0 ? `Tarik Tunai Agen (-Admin ${this.fmt(fee)})` : 'Tarik Tunai ATM Bank (Gratis)');
    this.addTransaction('Tunai', netCash, `Masuk dari Tarik ${econ.ewalletName}`);
    this.persist();
    return { ok: true, gross: req, fee, netCash };
  }

  depositCashToDana(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal setor tidak valid' };
    const econ = this.getEconomy();
    const minAmt = this.getScaledCost(10000, 'local');
    const amt = Math.min(this.save.cash || 0, Math.round(amount));
    if (amt < minAmt) return { ok: false, reason: `Minimal setor ${this.fmt(minAmt)} tunai` };
    this.save.cash -= amt;
    this.save.dana += amt;
    this.addTransaction('Tunai', -amt, `Setor Tunai ke ${econ.ewalletName}`);
    this.addTransaction(econ.ewalletName, amt, 'Setor Masuk dari Tunai');
    this.persist();
    return { ok: true, amount: amt };
  }

  addTransaction(channel, amount, note) {
    this.transactions.unshift({
      time: this.getClockText(),
      channel,
      amount,
      note
    });
    if (this.transactions.length > 35) this.transactions.pop();
  }

  _migrateParsedSave(parsed) {
    const base = createInitialSave();
    const mergedUpgrades = { ...base.upgrades, ...(parsed.upgrades || {}) };
    delete mergedUpgrades.cleaver; // Removed chop-speed upgrade
    const mergedStock = { ...base.stock, ...(parsed.stock || {}) };
    // Chicken-egg-only & beef-only v30/v31 migration: convert legacy meat/duckEggs/cheese cleanly so nothing is lost!
    const legacyExtraMeat = Math.max(0, Math.round((parsed.stock?.chicken || 0) * 0.7 + (parsed.stock?.lamb || 0) * 1.1));
    if (legacyExtraMeat > 0) mergedStock.beef = Math.min(95, (mergedStock.beef || 0) + legacyExtraMeat);
    const legacyDuck = Math.max(0, Math.round(parsed.stock?.duckEggs || 0));
    if (legacyDuck > 0) mergedStock.eggs = Math.min(180, (mergedStock.eggs || 0) + legacyDuck);
    let cheeseRefund = 0;
    const legacyCheese = Math.max(0, Math.round(parsed.stock?.cheese || 0));
    if (legacyCheese > 0) cheeseRefund = legacyCheese * 3000;
    delete mergedStock.cheese;
    delete mergedStock.duckEggs;
    delete mergedStock.chicken;
    delete mergedStock.lamb;
    delete mergedStock.squid;
    delete mergedStock.skewers;
    delete mergedStock.drinks;
    const oldDispCount = Array.isArray(parsed.displayRoujiamo) ? parsed.displayRoujiamo.length : 0;
    if (oldDispCount > 0) {
      mergedStock.buns = (mergedStock.buns || 0) + oldDispCount;
      mergedStock.beef = (mergedStock.beef || 0) + oldDispCount;
      mergedStock.eggs = (mergedStock.eggs || 0) + oldDispCount * 2;
      mergedStock.wrappers = (mergedStock.wrappers || 0) + oldDispCount;
    }
    const merged = {
      ...base,
      ...parsed,
      cash: (Number(parsed.cash) || 0) + cheeseRefund,
      geo: { ...base.geo, ...(parsed.geo || {}) },
      upgrades: mergedUpgrades,
      stock: mergedStock,
      displayRoujiamo: [],
      prices: {
        beef: parsed.prices?.beef || 25000,
        roujiamo: parsed.prices?.beef || parsed.prices?.roujiamo || 25000
      },
      customMenu: (() => {
        if (Array.isArray(parsed.customMenu) && parsed.customMenu.length > 0) {
          const cleaned = parsed.customMenu
            .filter((m) => m && typeof m === 'object')
            .slice(0, 12)
            .map((m, idx) => ({
              id: String(m.id || `menu_custom_${idx + 1}`),
              name: String(m.name || 'Martabak Sapi').trim().slice(0, 26) || 'Martabak Sapi',
              eggs: Math.max(1, Math.min(12, Math.round(Number(m.eggs) || 2))),
              sizeId: MARTABAK_SIZE_BY_ID[m.sizeId] ? m.sizeId : 'reguler',
              priceIdr: Math.max(5000, Math.round(Number(m.priceIdr) || 25000)),
              enabled: m.enabled !== false
            }));
          if (cleaned.length > 0) {
            if (!cleaned.some((m) => m.enabled)) cleaned[0].enabled = true;
            return cleaned;
          }
        }
        const savedBase = Math.max(10000, Math.round(Number(parsed.prices?.beef) || 25000));
        const ratioFrom25 = savedBase / 25000;
        return DEFAULT_CUSTOM_MENU.map((m) => ({
          ...m,
          priceIdr: Math.max(5000, Math.round((m.priceIdr * ratioFrom25) / 500) * 500)
        }));
      })(),
      countryFame: parsed.countryFame && typeof parsed.countryFame === 'object' ? parsed.countryFame : {},
      regularCustomers: parsed.regularCustomers && typeof parsed.regularCustomers === 'object' ? parsed.regularCustomers : {},
      claimedMissions: Array.isArray(parsed.claimedMissions) ? parsed.claimedMissions : [],
      lapakContract: { ...base.lapakContract, ...(parsed.lapakContract || {}) },
      employee: { ...base.employee, ...(parsed.employee || {}) },
      finance: {
        ...base.finance,
        ...(parsed.finance || {}),
        creditCard: { ...base.finance.creditCard, ...(parsed.finance?.creditCard || {}) },
        valas: { ...base.finance.valas, ...(parsed.finance?.valas || {}) },
        pawned: Array.isArray(parsed.finance?.pawned) ? parsed.finance.pawned : []
      },
      branches: Array.isArray(parsed.branches) ? parsed.branches : [],
      reviews: Array.isArray(parsed.reviews) && parsed.reviews.length ? parsed.reviews : base.reviews,
      dailyStats: { ...base.dailyStats, ...(parsed.dailyStats || {}) },
      ownedHomes: Array.isArray(parsed.ownedHomes) ? parsed.ownedHomes : ['kos_petak'],
      ownedPhones: Array.isArray(parsed.ownedPhones) ? parsed.ownedPhones : ['hp_kentang'],
      ownedHousehold: Array.isArray(parsed.ownedHousehold) ? parsed.ownedHousehold : [],
      ownedRecipes: Array.isArray(parsed.ownedRecipes) ? parsed.ownedRecipes : [],
      ownedPackaging: Array.isArray(parsed.ownedPackaging) ? parsed.ownedPackaging : ['kraft'],
      packagingId: parsed.packagingId || 'kraft',
      ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : ['jalan_kaki'],
      chairTier: parsed.chairTier || 'none',
      ownedChairs: Array.isArray(parsed.ownedChairs) ? parsed.ownedChairs : ['none'],
      sessionSnapshot: parsed.sessionSnapshot && typeof parsed.sessionSnapshot === 'object' ? parsed.sessionSnapshot : null
    };
    const clampNum = (v, min, max, fallback) => {
      const n = Number(v);
      return Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : fallback;
    };
    merged.cash = Math.round(clampNum(merged.cash, 0, 1e13, base.cash));
    merged.dana = Math.round(clampNum(merged.dana, 0, 1e13, base.dana));
    merged.rating = Number(clampNum(merged.rating, 1.0, 5.0, base.rating).toFixed(2));
    merged.lpgPercent = clampNum(merged.lpgPercent, 0, 100, 100);
    merged.wokOilPct = clampNum(merged.wokOilPct, 0, 100, 82);
    merged.fuelPct = clampNum(merged.fuelPct, 0, 100, 85);
    merged.oilPct = clampNum(merged.oilPct, 0, 100, 100);
    merged.servicePct = clampNum(merged.servicePct, 0, 100, 100);
    merged.odometerKm = Number(clampNum(merged.odometerKm, 0, 1e7, 0).toFixed(1));
    merged.hunger = clampNum(merged.hunger, 0, 100, 90);
    merged.health = clampNum(merged.health, 15, 100, 100);
    merged.hygiene = clampNum(merged.hygiene, 0, 100, 96);
    merged.homeKwh = Number(clampNum(merged.homeKwh, 0, 1e5, 14.0).toFixed(1));
    merged.dataGb = Number(clampNum(merged.dataGb, 0, 1e5, 8.5).toFixed(2));
    merged.gameMinutes = clampNum(merged.gameMinutes, 0, 1439.99, base.gameMinutes);
    merged.gameDow = Math.floor(clampNum(merged.gameDow, 0, 6, base.gameDow));
    merged.cycleDay = Math.max(1, Math.floor(clampNum(merged.cycleDay, 1, 1e7, 1)));
    merged.lastLapakPaidCycle = Math.floor(clampNum(merged.lastLapakPaidCycle, 0, 1e7, 0));
    merged.lastCommutePaidCycle = Math.floor(clampNum(merged.lastCommutePaidCycle, 0, 1e7, merged.lastLapakPaidCycle));
    merged.lastLapakPaidKey = typeof merged.lastLapakPaidKey === 'string' ? merged.lastLapakPaidKey.slice(0, 64) : '';
    merged.lastSettledAtMs = Math.floor(clampNum(merged.lastSettledAtMs, 0, 1e15, 0));
    if (typeof merged.onlineSellingEnabled !== 'boolean') merged.onlineSellingEnabled = false;
    if (!['auto', 'employee', 'ojol'].includes(merged.onlineDeliveryMode)) merged.onlineDeliveryMode = 'auto';
    if (typeof merged.bgmMuted !== 'boolean') merged.bgmMuted = false;
    merged.lastBlackoutCycleDay = Math.floor(clampNum(merged.lastBlackoutCycleDay, -100, 1e7, -20));
    for (const sk of Object.keys(base.stock)) {
      merged.stock[sk] = Math.round(clampNum(merged.stock[sk], 0, 1e5, base.stock[sk]));
    }
    if (merged.finance) {
      merged.finance.bankBalance = Math.round(clampNum(merged.finance.bankBalance, 0, 1e13, 0));
      merged.finance.tabunganKhusus = Math.round(clampNum(merged.finance.tabunganKhusus, 0, 1e13, 0));
      merged.finance.loanDebt = Math.round(clampNum(merged.finance.loanDebt, 0, 1e13, 0));
      merged.finance.goldGrams = Number(clampNum(merged.finance.goldGrams, 0, 1e6, 0).toFixed(2));
      merged.finance.depositBalance = Math.round(clampNum(merged.finance.depositBalance, 0, 1e13, 0));
      merged.finance.vatOwed = Math.round(clampNum(merged.finance.vatOwed, 0, 1e12, 0));
      merged.finance.taxOwed = Math.round(clampNum(merged.finance.taxOwed, 0, 1e12, 0));
      merged.finance.taxOverdueCycles = Math.floor(clampNum(merged.finance.taxOverdueCycles, 0, 1000, 0));
      merged.finance.slikKol = Math.floor(clampNum(merged.finance.slikKol, 1, 5, 1));
    }
    return merged;
  }

  load() {
    try {
      let raw = localStorage.getItem(SAVE_KEY);
      let migratedFromOld = false;
      if (!raw) {
        const legacy = localStorage.getItem('roujiamo_indo_save_v5') || localStorage.getItem('roujiamo_indo_save_v4');
        if (legacy) {
          raw = legacy;
          migratedFromOld = true;
        }
      }
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && ('cash' in parsed)) {
        this.save = this._migrateParsedSave(parsed);
        this.hasSavedProgress = true;
        if (migratedFromOld) this.persist();
      }
    } catch {
      this.save = createInitialSave();
    }
  }

  applyExternalSave(rawSave) {
    if (!rawSave || typeof rawSave !== 'object' || !('cash' in rawSave)) return false;
    this.save = this._migrateParsedSave(rawSave);
    this.hasSavedProgress = true;
    this.refreshRealTime();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
    } catch { /* ignore */ }
    return true;
  }

  captureSessionSnapshot() {
    if (this.mode === 'title') return;
    const savedMode = this.mode === 'paused' ? 'playing' : (this.mode === 'prep' ? 'home' : this.mode);
    const clone = (o) => {
      try { return JSON.parse(JSON.stringify(o)); } catch { return null; }
    };
    this.save.sessionSnapshot = {
      mode: savedMode,
      savedAtMs: Date.now(),
      shiftOpenClock: this.shiftOpenClock,
      storeOpen: this.storeOpen,
      closingQueueMode: this.closingQueueMode,
      weather: this.weather,
      weatherTimer: this.weatherTimer,
      cartLightOn: this.cartLightOn,
      prepTasks: clone(this.prepTasks || { veggies: false, broth: false, chili: false }),
      griddle: clone(this.griddle),
      glass: { userTarget: this.glass.userTarget, target: this.glass.target, pos: this.glass.pos },
      doughWork: clone(this.doughWork),
      selectedBatchSize: this.selectedBatchSize || 1,
      autoPrep: clone(this.autoPrep || null),
      mixingCup: clone(this.mixingCup),
      wokSlots: clone(this.wokSlots),
      cutBoard: clone(this.cutBoard),
      // Include any boxes currently mid-handover in deliverBundle so a reload NEVER deletes cooked Martabak!
      stagedBoxes: clone([
        ...(this.stagedBoxes || []),
        ...((this.deliverBundle && Array.isArray(this.deliverBundle.boxes)) ? this.deliverBundle.boxes : [])
      ]),
      customers: clone((this.customers || []).filter((c) => !c.leaving)),
      customerIdSeq: this.customerIdSeq,
      spawnTimer: this.spawnTimer,
      onlineSpawnTimer: this.onlineSpawnTimer,
      shiftMood: this.shiftMood || 'sepi',
      shiftCrossedMidnight: !!this.shiftCrossedMidnight,
      activePromo: clone(this.activePromo || null),
      vloggerBoostTimer: Number(this.vloggerBoostTimer || 0),
      vipSurgeTimer: Number(this.vipSurgeTimer || 0),
      craftStreak: Number(this.craftStreak || 0),
      bestCraftStreak: Number(this.bestCraftStreak || 0),
      blackoutTimer: Number(this.blackoutTimer || 0),
      employeeDelivery: clone(this.employeeDelivery),
      shiftStats: clone(this.shiftStats || this._emptyShiftStats()),
      sessionElectricCost: Number(this.sessionElectricCost || 0)
    };
  }

  restoreSessionSnapshot() {
    const snap = this.save?.sessionSnapshot;
    if (!snap || typeof snap !== 'object') return { ok: false, mode: 'home' };
    this.refreshRealTime();
    if (snap.weather) {
      this.weather = snap.weather;
      this.liveWeather = generateDynamicWeather(this.save.geo, this.rt.month, this.rt.hourFloat, null);
      this.liveWeather.condition = snap.weather;
    }
    if (typeof snap.weatherTimer === 'number') this.weatherTimer = snap.weatherTimer;
    if (typeof snap.cartLightOn === 'boolean') this.cartLightOn = snap.cartLightOn;
    if (snap.prepTasks && typeof snap.prepTasks === 'object') {
      this.prepTasks = { veggies: !!snap.prepTasks.veggies, broth: !!snap.prepTasks.broth, chili: !!snap.prepTasks.chili };
    }
    if (snap.mode === 'playing') {
      this.mode = 'playing';
      this.shiftOpenClock = snap.shiftOpenClock || this.rt.clockText;
      this.shiftMood = snap.shiftMood || 'sepi';
      this.shiftCrossedMidnight = !!snap.shiftCrossedMidnight;
      this.activePromo = snap.activePromo && snap.activePromo.timer > 0 ? { ...snap.activePromo } : null;
      this.vloggerBoostTimer = Math.max(0, Number(snap.vloggerBoostTimer || 0));
      this.vipSurgeTimer = Math.max(0, Number(snap.vipSurgeTimer || 0));
      this.craftStreak = Math.max(0, Math.floor(Number(snap.craftStreak || 0)));
      this.bestCraftStreak = Math.max(this.craftStreak, Math.floor(Number(snap.bestCraftStreak || 0)));
      this.blackoutTimer = Math.max(0, Number(snap.blackoutTimer || 0));
      this.onlineSpawnTimer = typeof snap.onlineSpawnTimer === 'number' ? Math.max(4, snap.onlineSpawnTimer) : 28;
      this.employeeDelivery = snap.employeeDelivery ? { ...snap.employeeDelivery } : null;
      this.shiftStats = { ...this._emptyShiftStats(), ...(snap.shiftStats || {}) };
      this.sessionElectricCost = Number(snap.sessionElectricCost || 0);
      this.storeOpen = snap.storeOpen !== false;
      this.closingQueueMode = !!snap.closingQueueMode;
      this.griddle = { flameLevel: 0, temp: 32, bunTemp: 30, ...(snap.griddle || {}) };
      this.glass = { userTarget: 1.0, target: 1.0, pos: 1.0, autoReturn: false, ...(snap.glass || {}) };
      this.doughWork = { ...this._emptyDoughWork(), ...(snap.doughWork || {}) };
      this.selectedBatchSize = Math.max(1, Math.min(3, snap.selectedBatchSize || 1));
      this.autoPrep = snap.autoPrep && typeof snap.autoPrep === 'object' ? { ...snap.autoPrep } : null;
      this.mixingCup = { ...this._emptyMixingCup(), ...(snap.mixingCup || {}) };
      this.wokSlots = Array.isArray(snap.wokSlots) && snap.wokSlots.length
        ? [{ ...this._emptyWokSlot(0), ...snap.wokSlots[0] }]
        : [this._emptyWokSlot(0)];
      this.cutBoard = { ...this._emptyCutBoard(), ...(snap.cutBoard || {}) };
      if (this.cutBoard.stage === 'delivering') this.cutBoard.stage = 'boxed';
      this.stagedBoxes = Array.isArray(snap.stagedBoxes) ? snap.stagedBoxes : [];
      this.deliverBundle = null;
      this.customers = Array.isArray(snap.customers) ? snap.customers.map((c) => this._hydrateCustomer(c)) : [];
      this.customerIdSeq = Math.max(snap.customerIdSeq || 1, this.customers.reduce((m, c) => Math.max(m, (c.id || 0) + 1), 1));
      this.spawnTimer = typeof snap.spawnTimer === 'number' ? Math.max(1.5, snap.spawnTimer) : 5.0;
      this._resyncStagedBoxesToFront();
      return { ok: true, mode: 'playing' };
    }
    if (snap.mode === 'eod') {
      this.shiftCrossedMidnight = !!snap.shiftCrossedMidnight;
      this.enterHomePhase(true);
      return { ok: true, mode: 'home' };
    }
    this.mode = 'home';
    if (typeof this.save.gameMinutes === 'number') {
      this.save.gameMinutes = Math.floor((((this.save.gameMinutes % 1440) + 1440) % 1440) / 60) * 60;
      this.refreshRealTime();
    }
    this.stagedBoxes = [];
    this.deliverBundle = null;
    this.customers = [];
    return { ok: true, mode: 'home' };
  }

  _hydrateCustomer(c) {
    if (!c) return c;
    const baseOrder = c.order || this._generateCustomerOrder(c.qtyWanted || 1, !!c.isRegular, !!c.isOjol);
    if (!Array.isArray(baseOrder.items) || !baseOrder.items.length) {
      const cnt = Math.max(2, baseOrder.eggCount || 2);
      const tName = this._getOrderTierName(cnt);
      baseOrder.items = Array.from({ length: Math.max(1, c.qtyWanted || 1) }, () => ({
        eggKind: 'chicken',
        eggCount: cnt,
        tierName: tName,
        eggLabel: `🥚${cnt}T ${tName}`,
        cupText: `${tName} (🥚${cnt} Telur)`,
        boxText: 'Racikan Original Gerobak',
        shortText: `${tName} (🥚${cnt}T)`,
        fulfilled: false
      }));
    }
    return {
      visitPhase: c.visitPhase || 'waiting_standing',
      orderTimer: typeof c.orderTimer === 'number' ? c.orderTimer : 0,
      seatSlot: typeof c.seatSlot === 'number' ? c.seatSlot : -1,
      ...c,
      order: baseOrder
    };
  }

  persist(forceCloud = false) {
    try {
      this.save.lastActiveMs = Date.now();
      this.captureSessionSnapshot();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      this.hasSavedProgress = true;
      if (typeof this.onPersistCallback === 'function') {
        this.onPersistCallback(this.save, !!forceCloud);
      }
    } catch { /* ignore */ }
  }

  resetAll() {
    localStorage.removeItem(SAVE_KEY);
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.offlineReport = null;
    this.spoilageNotice = null;
    this.transactions = [];
    this.stagedBoxes = [];
    this.deliverBundle = null;
    this.customers = [];
    this.refreshRealTime();
    this.enterHomePhase();
  }

  isAtCart() {
    return this.mode === 'playing' || this.mode === 'paused';
  }

  canBuyStockNow(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return { allowed: false, isWarung: false, reason: 'Barang tidak ditemukan' };
    if (!this.isAtCart()) return { allowed: true, isWarung: false };
    if (item.warungAvailable) return { allowed: true, isWarung: true };
    return {
      allowed: false,
      isWarung: false,
      reason: '🏠 Belanja Pasar hanya bisa saat di Rumah / lapak tutup! Saat jualan hanya bisa beli Telur & Gas LPG di warung.'
    };
  }

  adjustStartHour(deltaHours) {
    // Maju/mundur jam mulai di Rumah: MENIT SELALU RESET KE :00!
    const normMin = (((this.save.gameMinutes ?? (18 * 60)) % 1440) + 1440) % 1440;
    const curHour = Math.floor(normMin / 60);
    const nextHour = ((curHour + Math.round(deltaHours)) % 24 + 24) % 24;
    this.save.gameMinutes = nextHour * 60;
    this.refreshRealTime();
    this.cartLightOn = this.rt.sun.isDark;
    this.syncLiveWeather(true);
    this.persist();
    return this.rt.clockText;
  }

  refreshRealTime(nowDate = new Date()) {
    this.rt = getRealTimeInfo(nowDate, this.save.geo, this.save.gameMinutes, this.save.gameDow);
    return this.rt;
  }

  async syncLiveWeather(force = false) {
    // Dynamic climate-based weather transitions (called on city relocation / init / weather timer!)
    if (force || !this.liveWeather) {
      this.liveWeather = generateDynamicWeather(this.save.geo, this.rt.month, this.rt.hourFloat, null);
      this.weather = this.liveWeather.condition;
      this.weatherTimer = 110 + Math.random() * 90;
    }
    return this.liveWeather;
  }

  advanceDynamicWeather(callbacks = {}) {
    const prev = this.weather;
    this.liveWeather = generateDynamicWeather(this.save.geo, this.rt.month, this.rt.hourFloat, prev);
    this.weather = this.liveWeather.condition;
    this.weatherTimer = 110 + Math.random() * 100;
    if (this.mode === 'playing' && prev !== this.weather) {
      if (this.weather === 'storm') callbacks.onToast?.('⛈️ Hujan deras turun! Segera geser kaca gerobak');
      else if (this.weather === 'rain') callbacks.onToast?.('🌧️ Mulai turun hujan! Jaga kaca gerobak');
      else if (this.weather === 'snow') callbacks.onToast?.('❄️ Salju mulai turun di kota ini!');
      else if (prev === 'rain' || prev === 'storm' || prev === 'snow') callbacks.onToast?.(`${this.liveWeather.icon} Cuaca mereda menjadi ${this.liveWeather.label}`);
    }
    return this.liveWeather;
  }

  isIndoorVenue() {
    return (this.save.activeLocation || 'gang') === 'foodcourt';
  }

  isPrecipitating() {
    return this.weather === 'rain' || this.weather === 'storm';
  }

  isSnowing() {
    return this.weather === 'snow';
  }

  isOutdoorPrecipitating() {
    return !this.isIndoorVenue() && this.isPrecipitating();
  }

  isOutdoorSnowing() {
    return !this.isIndoorVenue() && this.isSnowing();
  }

  getClockText() {
    return this.rt.clockText;
  }

  getDateShort() {
    return this.rt.dateShort;
  }

  getCurrentHour() {
    return this.rt.hourFloat;
  }

  getUmr2026() {
    return this.getEconomy().umr2026 || this.save.geo.umr2026 || DEFAULT_GEO.umr2026;
  }

  ownsMotor() {
    return this.save.ownedVehicles.includes('rxking') || this.save.ownedVehicles.includes('pickup');
  }

  hasMotor() {
    return (this.save.ownedVehicles.includes('rxking') && this.save.activeVehicle === 'rxking')
      || (this.save.ownedVehicles.includes('pickup') && this.save.activeVehicle === 'pickup');
  }

  hasPickup() {
    return this.save.ownedVehicles.includes('pickup') && this.save.activeVehicle === 'pickup';
  }

  isMotorUsable(minFuel = 6) {
    return this.hasMotor() && (this.save.fuelPct || 0) >= minFuel && (this.save.servicePct ?? 100) > 10;
  }

  // Real-world vehicle consumption: Bensin (fuel), Oli (oil), Kondisi Servis & Odometer (km)!
  consumeVehicleTrip(roundTripKm = 4) {
    if (!this.hasMotor() || roundTripKm <= 0) return { ok: true, km: 0, fuelUsed: 0, oilUsed: 0, serviceUsed: 0 };
    const veh = this.getActiveVehicleObj();
    const km = Math.max(0.5, Number(roundTripKm) || 4);
    const oilLowMult = (this.save.oilPct ?? 100) < 20 ? 1.35 : 1.0;
    const wearMult = (this.save.oilPct ?? 100) < 20 ? 2.0 : 1.0;
    const fuelUsed = Number((km * (veh.fuelPerKm || 1.6) * oilLowMult).toFixed(1));
    const oilUsed = Number((km * (veh.oilPerKm || 0.4)).toFixed(1));
    const serviceUsed = Number((km * (veh.servicePerKm || 0.32) * wearMult).toFixed(1));

    this.save.fuelPct = Math.max(0, Number(((this.save.fuelPct ?? 85) - fuelUsed).toFixed(1)));
    this.save.oilPct = Math.max(0, Number(((this.save.oilPct ?? 100) - oilUsed).toFixed(1)));
    this.save.servicePct = Math.max(0, Number(((this.save.servicePct ?? 100) - serviceUsed).toFixed(1)));
    this.save.odometerKm = Number(((this.save.odometerKm || 0) + km).toFixed(1));
    return { ok: true, km, fuelUsed, oilUsed, serviceUsed };
  }

  // Toggleable Online Selling (Ojol -18% or Employee Motorbike Home Delivery 0% commission!)
  toggleOnlineSelling() {
    if (!this.save.onlineSellingEnabled && (this.save.dataGb || 0) <= 0.05) {
      return { ok: false, enabled: false, reason: '📶 Kuota internet habis! Beli Paket Data dulu di tab Aset' };
    }
    this.save.onlineSellingEnabled = !this.save.onlineSellingEnabled;
    if (this.save.onlineSellingEnabled) {
      this.onlineSpawnTimer = Math.min(this.onlineSpawnTimer || 22, 16);
    }
    this.persist();
    return { ok: true, enabled: this.save.onlineSellingEnabled };
  }

  setOnlineDeliveryMode(mode) {
    if (!['auto', 'employee', 'ojol'].includes(mode)) return false;
    this.save.onlineDeliveryMode = mode;
    this.persist();
    return true;
  }

  canUseEmployeeCourier() {
    if (!this.save.employee?.hired) return { ok: false, reason: 'Belum punya karyawan' };
    if (!this.hasMotor()) return { ok: false, reason: 'Belum beli Motor RX-King / Pick-Up' };
    if ((this.save.servicePct ?? 100) <= 10) return { ok: false, reason: 'Motor mogok! Servis di Bengkel dulu' };
    if ((this.save.fuelPct || 0) < 10) return { ok: false, reason: 'Bensin motor kurang (<10%)! Isi di SPBU dulu' };
    if (this.employeeDelivery) return { ok: false, reason: `${this.save.employee.name} sedang mengantar pesanan` };
    return { ok: true };
  }

  getShiftMoodLabel() {
    if (this.shiftMood === 'sepi') return '🌙 Suasana Sepi / Lengang';
    if (this.shiftMood === 'ngantri') return '🔥 Ramai Ngantri!';
    if (this.shiftMood === 'ramai') return '✨ Ramai Lancar';
    return '🌤️ Suasana Santai / Sedang';
  }

  // Organic crowd mood roll: Jumat sore (≥16:00) – Minggu malam paling sering ramai/ngantri,
  // hari lain juga variatif, dan sewa lapak yang lebih strategis (crowdMult > 1.15) menaikkan peluang ramai!
  rollShiftCrowdMood(dow = null, hourFloat = null) {
    const d = dow ?? this.rt?.dow ?? 1;
    const h = hourFloat ?? this.rt?.hourFloat ?? 17;
    const locMult = this.getActiveLocationObj?.().crowdMult || 1.0;
    const locBoost = Math.max(0, Math.min(0.24, (locMult - 1.15) * 0.16));
    const isPeakWeekend = (d === 5 && h >= 16.0) || d === 6 || d === 0;
    const r = Math.random();
    if (isPeakWeekend) {
      // Jumat sore – Minggu malam: ~42% ngantri, ~36% ramai, ~16% sedang, ~6% sepi (makin ramai di lapak premium!)
      const sepiCut = Math.max(0.02, 0.06 - locBoost * 0.20);
      const sedangCut = Math.max(0.10, 0.22 - locBoost * 0.45);
      const ramaiCut = Math.max(0.42, 0.58 - locBoost * 0.55);
      if (r < sepiCut) return 'sepi';
      if (r < sedangCut) return 'sedang';
      if (r < ramaiCut) return 'ramai';
      return 'ngantri';
    }
    // Senin – Jumat siang: variatif alami (~26% sepi, ~34% sedang, ~26% ramai, ~14% ngantri di gang; lebih ramai di lapak sewa strategis!)
    const sepiCut = Math.max(0.08, 0.26 - locBoost * 0.72);
    const sedangCut = Math.max(0.30, 0.60 - locBoost * 0.95);
    const ramaiCut = Math.max(0.68, 0.86 - locBoost * 0.60);
    if (r < sepiCut) return 'sepi';
    if (r < sedangCut) return 'sedang';
    if (r < ramaiCut) return 'ramai';
    return 'ngantri';
  }

  // Drizzle real Minyak Goreng from bottle onto the flat wok (consumes 1 oil stock, refills wokOilPct bar +38%, boosts crispness & oil clarity!)
  drizzleWokOil() {
    if ((this.save.stock.oil || 0) <= 0) {
      return { ok: false, reason: '🛢️ Minyak Goreng habis! Beli di Warung (🏪) atau Pasar!' };
    }
    if ((this.save.wokOilPct ?? 82) >= 98) {
      return { ok: false, reason: '🛢️ Minyak di wajan sudah penuh (100%)!' };
    }
    this.save.stock.oil--;
    this.save.wokOilPct = Math.min(100, Number(((this.save.wokOilPct ?? 82) + 38).toFixed(1)));
    this.oilDrizzleAnim = 1.0;
    this.save.hygiene = Math.min(100, (this.save.hygiene || 80) + 5);
    const slot = this.wokSlots && this.wokSlots[0];
    if (slot && (slot.stage === 'frying1' || slot.stage === 'frying2')) {
      slot.oilWave = 1.0;
      if (slot.stage === 'frying1') slot.oilBasted1++;
      else slot.oilBasted2++;
    }
    this.persist();
    return { ok: true, remaining: this.save.stock.oil, wokOilPct: Math.round(this.save.wokOilPct) };
  }

  getHomeObj() {
    return HOMES.find((h) => h.id === this.save.homeId) || HOMES[0];
  }

  getPhoneObj() {
    return PHONES.find((p) => p.id === this.save.phoneId) || PHONES[0];
  }

  getActiveVehicleObj() {
    return VEHICLES.find((v) => v.id === this.save.activeVehicle) || VEHICLES[0];
  }

  getActiveLocationObj() {
    const loc = LOCATIONS.find((l) => l.id === this.save.activeLocation) || LOCATIONS[0];
    if (loc.requiresVehicle && !this.hasMotor()) return LOCATIONS[0];
    if (loc.id === 'ruko_milik' && !this.save.finance?.ownedRuko) return LOCATIONS[0];
    return loc;
  }

  // Freezer Lv 1..10 dramatically expands max stock & safe cold-storage threshold!
  getStockMax(item) {
    if (item.id === 'lpg') return item.baseMax + Math.floor((this.save.upgrades.lpg_tank - 1) / 2);
    const homeBonus = this.getHomeObj().stockBonus || 0;
    const vehBonus = this.getActiveVehicleObj().stockBonus || 0;
    const freezerLvl = this.save.upgrades.kulkas_freezer || 1;
    const freezerBonus = (freezerLvl - 1) * 0.28;
    return Math.round(item.baseMax * (1 + homeBonus + vehBonus + freezerBonus));
  }

  getSafeColdCapacity(item) {
    if (!item.perishable) return 9999;
    const freezerLvl = this.save.upgrades.kulkas_freezer || 1;
    // Lv 1 safely stores 70% of max capacity (normal 1-2 Pasar packs NEVER spoil overnight!); Lv 4+ = 100% safe!
    const ratio = Math.min(1.0, 0.70 + (freezerLvl - 1) * 0.10);
    return Math.round(this.getStockMax(item) * ratio);
  }

  getCycleKey() {
    // Strictly keyed to in-game day counter (cycleDay) so Pasar Induk, Market Prices, Valas, Gold, Jumat Berkah & Catering follow in-game days!
    return `c#${this.save.cycleDay || 1}`;
  }

  // Deterministic random 3–4 catering days per 7-day in-game week (NEVER every day!)
  getCateringDaysForWeek(weekIndex = null) {
    const dayNum = Math.max(1, Math.floor(this.save.cycleDay || 1));
    const wIdx = weekIndex ?? Math.floor((dayNum - 1) / 7);
    let seed = (2166136261 ^ ((wIdx + 1) * 374761393)) >>> 0;
    const nextRand = () => {
      seed = (Math.imul(seed ^ (seed >>> 15), 2246822507) + 3266489917) >>> 0;
      return (seed >>> 0) / 4294967296;
    };
    // Choose 3 or 4 random distinct days out of [0..6] for this in-game week!
    const count = nextRand() < 0.5 ? 3 : 4;
    const pool = [0, 1, 2, 3, 4, 5, 6];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      const tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    return pool.slice(0, count).sort((a, b) => a - b);
  }

  isCateringAvailableToday() {
    const dayNum = Math.max(1, Math.floor(this.save.cycleDay || 1));
    const weekIdx = Math.floor((dayNum - 1) / 7);
    const dayInWeek = (dayNum - 1) % 7;
    return this.getCateringDaysForWeek(weekIdx).includes(dayInWeek);
  }

  // Dynamic market price (fluctuates each 24h in-game cycle + active country's real costIndex + event multiplier + RX-King + Pasar Induk wholesale!)
  // When selling at cart, emergency warung purchases (eggs, oil & LPG) carry a realistic +10% convenience markup!
  getStockMarketInfo(item) {
    const cycleKey = this.getCycleKey();
    const mult = getDailyMarketMultiplier(cycleKey, item.id, this.rt.events.marketPriceMult);
    const atCartWarung = this.isAtCart() && !!item.warungAvailable;
    const vehDisc = atCartWarung ? 0 : (this.getActiveVehicleObj().marketDiscount || 0);
    const wholesaleDisc = (!atCartWarung && this.save.wholesalePassDate === cycleKey) ? 0.16 : 0;
    const totalDisc = Math.min(0.36, vehDisc + wholesaleDisc);
    const warungMarkup = atCartWarung ? 1.10 : 1.0;
    const countryBase = item.packCost * this.getCostIndex();
    const finalCost = snapToLocalPriceIdr(countryBase * mult * (1 - totalDisc) * warungMarkup, this.save.geo);
    const trend = mult >= 1.10 ? 'up' : mult <= 0.93 ? 'down' : 'flat';
    return { cost: Math.max(2000, finalCost), mult, trend, isWholesale: wholesaleDisc > 0, isWarung: atCartWarung };
  }

  // Visit Pasar Induk using RX-King fuel or transport fare to unlock wholesale discount (ONLY when at Home / cart closed!)
  visitPasarInduk() {
    if (this.isAtCart()) {
      return { ok: false, reason: '🏠 Pasar Induk hanya bisa dikunjungi saat di Rumah / lapak tutup!' };
    }
    const cycleKey = this.getCycleKey();
    if (this.save.wholesalePassDate === cycleKey) {
      return { ok: false, reason: 'Diskon Grosir Pasar Induk sudah aktif!' };
    }
    let rainedOn = false;
    if (this.hasMotor()) {
      if ((this.save.servicePct ?? 100) <= 10) return { ok: false, reason: '🔧 Motor perlu servis bengkel dulu!' };
      const fuelNeed = 16;
      if (this.save.fuelPct < fuelNeed) return { ok: false, reason: 'Bensin kendaraan kurang! Isi di SPBU dulu' };
      this.consumeVehicleTrip(10);
      if (this.isPrecipitating() && !this.save.hasRaincoat && !this.hasPickup()) {
        this.save.health = Math.max(25, this.save.health - 6);
        rainedOn = true;
      }
    } else {
      const fare = this.getScaledCost(28000, 'local');
      if (!this.spendMoney(fare, false, 'Ongkos ke Pasar Induk')) return { ok: false, reason: `Uang tunai tidak cukup (${this.fmt(fare)})` };
      this.save.dailyStats.transportLapakCost += fare;
    }
    this.save.wholesalePassDate = cycleKey;
    this.persist();
    return { ok: true, rainedOn };
  }

  // Relocate main cart to ANY spot from the 464+ territory World Map!
  // Automatically adjusts currency, living costs, stock prices, UMR & rebases Menu prices cleanly to the new country!
  relocateToWorldSpot(spot) {
    if (!spot) return { ok: false, reason: 'Lokasi tidak valid' };
    if (this.employeeDelivery) {
      return { ok: false, reason: '🛵 Tunggu karyawan pulang antar pesanan dulu sebelum pindah lokasi!' };
    }
    const oldGeoId = this.save.geo?.id;
    const oldEcon = this.getEconomy();
    const distKm = Math.round(haversineKm(this.save.geo.lat, this.save.geo.lon, spot.lat, spot.lon));
    const isFreeFirstIndo = !this.save.freeFirstRelocateUsed && !spot.isInternational;
    const passportDisc = this.save.finance?.hasPassport ? 0.80 : 1.0;
    let cost = 0;
    if (!isFreeFirstIndo) {
      if (distKm <= 35 && !spot.isInternational) {
        cost = this.hasMotor() ? 0 : this.getScaledCost(25000, 'local');
      } else {
        const baseReloc = spot.relocateCost || (spot.isInternational ? 12000000 : 250000);
        cost = Math.round(baseReloc * (spot.isInternational ? passportDisc : 1.0));
      }
    }
    if (cost > 0 && !this.spendMoney(cost, true, `Pindah Lapak ke ${spot.district}`)) {
      return { ok: false, reason: `Butuh Tunai ${this.fmt(cost)} untuk pindah ke ${spot.district}` };
    }
    if (cost === 0 && distKm <= 35 && this.hasMotor() && !isFreeFirstIndo) {
      if ((this.save.servicePct ?? 100) <= 10) return { ok: false, reason: '🔧 Motor mogok! Servis di Bengkel dulu' };
      const tripKm = Math.max(2, Math.min(35, distKm));
      const veh = this.getActiveVehicleObj();
      const fuelNeed = Math.round(tripKm * (veh.fuelPerKm || 1.6));
      if (this.save.fuelPct < fuelNeed) return { ok: false, reason: `Bensin kendaraan kurang (${fuelNeed}%)` };
      this.consumeVehicleTrip(tripKm);
    }

    if (isFreeFirstIndo) this.save.freeFirstRelocateUsed = true;
    this.save.geo = {
      id: spot.id,
      provId: spot.provId,
      city: spot.city,
      district: spot.district,
      streetName: spot.streetName,
      province: spot.province,
      country: spot.country,
      countryCode: spot.countryCode,
      lat: spot.lat,
      lon: spot.lon,
      medan: spot.medan || 'kota',
      tzOffsetHours: spot.tzOffsetHours ?? 7,
      umr2026: spot.umr2026 || DEFAULT_GEO.umr2026,
      pricePower: spot.costIndex || spot.pricePower || 1.0,
      costIndex: spot.costIndex || spot.pricePower || 1.0,
      currencyCode: spot.currencyCode || 'IDR',
      currencySymbol: spot.currencySymbol || 'Rp',
      isInternational: !!spot.isInternational
    };

    const newEcon = this.getEconomy();
    // Smoothly rebase menu prices & display rack items to the new country's real cost-of-living index!
    const ratio = newEcon.costIndex / Math.max(0.5, oldEcon.costIndex || 1.0);
    if (Math.abs(ratio - 1.0) > 0.04 || oldEcon.currencyCode !== newEcon.currencyCode) {
      this.save.prices.beef = snapToLocalPriceIdr((this.save.prices.beef || 25000) * ratio, this.save.geo);
      this.save.prices.roujiamo = this.save.prices.beef;
      if (Array.isArray(this.save.customMenu)) {
        for (const m of this.save.customMenu) {
          m.priceIdr = snapToLocalPriceIdr((m.priceIdr || 25000) * ratio, this.save.geo);
        }
      }
      for (const d of (this.save.displayRoujiamo || [])) {
        d.variant = 'beef';
        d.extraCost = d.extraCost ? snapToLocalPriceIdr(d.extraCost * ratio, this.save.geo) : 0;
        d.price = this.getMartabakTotalPrice(d);
      }
      // Adjust hired employee salary to match local UMR ratio so they don't instantly quit on relocation!
      if (this.save.employee?.hired) {
        const oldRatio = this.save.employee.monthlySalary / Math.max(1, oldEcon.umr2026 || 3200000);
        this.save.employee.monthlySalary = Math.round((newEcon.umr2026 * Math.max(0.8, Math.min(1.5, oldRatio))) / 10000) * 10000;
      }
    }

    // If relocating to a different spot mid-shift, clear local street customers so the new city/currency spawns cleanly!
    if ((this.mode === 'playing' || this.mode === 'paused') && oldGeoId !== spot.id) {
      this.customers = [];
      this.deliverBundle = null;
      this._resyncStagedBoxesToFront();
      this.spawnTimer = 6.0;
    }

    // Refresh real-time sun/clock & weather at the new coordinates!
    this.refreshRealTime();
    this.cartLightOn = this.rt.sun.isDark;
    this.syncLiveWeather(true);
    this.persist();
    return { ok: true, distKm, cost, geo: this.save.geo, economy: newEcon };
  }

  getMaxBatchCapacity() {
    return 10 + (this.save.upgrades.burner - 1) * 2;
  }

  getBatchAddSize() {
    return 5 + Math.floor((this.save.upgrades.burner - 1) / 2);
  }

  getDisplaySlotCap() {
    const extra = Math.floor(((this.save.upgrades.burner - 1) + (this.save.upgrades.pernak_pernik - 1)) / 2);
    return 25 + extra * 5; // Minimal 25 per etalase (25 Sapi + 25 Ayam + 25 Kambing = 75 total) -> up to 70/etalase at Lv10!
  }

  getDisplayCapacity() {
    return this.getDisplaySlotCap() * 3;
  }

  getDisplayItems(variant = 'beef') {
    return this.save.displayRoujiamo || [];
  }

  claimDailyMission(missionId) {
    const m = DAILY_MISSIONS.find((x) => x.id === missionId);
    if (!m) return { ok: false, reason: 'Misi tidak ada' };
    if ((this.save.claimedMissions || []).includes(missionId)) return { ok: false, reason: 'Sudah diklaim!' };
    const curVal = this.save.dailyStats[m.statKey] || 0;
    if (curVal < m.target) return { ok: false, reason: `Progres baru ${curVal}/${m.target}` };
    if (!this.save.claimedMissions) this.save.claimedMissions = [];
    this.save.claimedMissions.push(missionId);
    const rewardCash = this.getScaledCost(m.rewardCash, 'local');
    this.save.cash += rewardCash;
    this.save.rating = Math.min(5.0, Number((this.save.rating + m.rewardRating).toFixed(2)));
    this.addTransaction('Tunai', rewardCash, `Bonus Misi: ${m.title}`);
    this.persist();
    return { ok: true, rewardCash, title: m.title };
  }

  // Check if calendar date changed since last session -> settle daily bills, spoilage & accumulate employee salary!
  checkCalendarDayRollover(nowMs = Date.now()) {
    this.refreshRealTime(new Date(nowMs));
    const curKey = this.rt.dateKey;
    const prevKey = this.save.lastDateKey || curKey;

    if (prevKey !== curKey) {
      // Anti-double-billing guard: if an in-game midnight cycle was JUST settled (< 10 min ago),
      // only sync the calendar key without charging Kos/Living/Spoilage/Employee salary a second time!
      if ((nowMs - (this.save.lastSettledAtMs || 0)) < 10 * 60 * 1000) {
        this.save.dailyLogDate = curKey;
        this.save.lastDateKey = curKey;
        this.persist();
        return;
      }
      const prevDate = new Date(`${prevKey}T00:00:00Z`);
      const curDate = new Date(`${curKey}T00:00:00Z`);
      const daysPassed = Math.max(1, Math.min(7, Math.round((curDate - prevDate) / 86400000)));

      // 1. Perishable food spoilage if stored above Kulkas/Freezer safe capacity (or if home electricity ran out!)
      const homeNoPower = (this.save.homeKwh || 0) <= 0.1;
      const spoiledItems = [];
      for (const item of STOCK_ITEMS) {
        if (!item.perishable) continue;
        const qty = this.save.stock[item.id] || 0;
        const safeCap = homeNoPower ? Math.round(this.getSafeColdCapacity(item) * 0.5) : this.getSafeColdCapacity(item);
        if (qty > safeCap) {
          const excess = qty - safeCap;
          const lost = Math.max(1, Math.round(excess * Math.min(0.85, 0.35 * daysPassed)));
          this.save.stock[item.id] = Math.max(safeCap, qty - lost);
          spoiledItems.push(`${item.name} -${lost}`);
        }
      }
      if (spoiledItems.length > 0) {
        this.spoilageNotice = homeNoPower
          ? `⚡ Listrik rumah habis (0 kWh) — kulkas mati! Bahan basi: ${spoiledItems.slice(0, 3).join(', ')}`
          : `Bahan melebihi kulkas basi: ${spoiledItems.slice(0, 3).join(', ')}`;
      }

      // 2. Daily living, home rent & employee salary accrual (scaled to active country's real cost of living!)
      const home = this.getHomeObj();
      const loc = this.getActiveLocationObj();
      const dailyRent = this.getScaledCost(home.dailyRent, 'local');
      const dailyLiving = this.getScaledCost(12000, 'local');
      const dailyRetribusi = this.getScaledCost(loc.retribusi || 5000, 'local');
      const totalDayBills = (dailyRent + dailyLiving + dailyRetribusi) * Math.min(2, daysPassed);
      if (totalDayBills > 0 && this.save.cash > 0) {
        const paid = Math.min(this.save.cash, totalDayBills);
        this.spendMoney(paid, false, 'Sewa Kamar, Retribusi & Hidup Harian');
      }

      // 3. Employee salary accrual (prorated monthly UMR 2026) & Bank Deposit Interest + KUR / CC SLIK check!
      if (this.save.employee.hired) {
        const dailyWage = Math.round(this.save.employee.monthlySalary / 30);
        this.save.employee.unpaidSalary += dailyWage * daysPassed;
        this.save.employee.daysWorked += daysPassed;
      }
      if ((this.save.finance.depositBalance || 0) > 0) {
        const depRate = (!this.getEconomy().isInternational && this.save.finance.bankId === 'mandiri') ? 0.0035 : 0.0025;
        const interest = Math.round(this.save.finance.depositBalance * depRate * daysPassed);
        this.save.finance.depositBalance += interest;
      }
      if (!this.getEconomy().isInternational && this.save.finance.bankId === 'jago' && (this.save.finance.tabunganKhusus || 0) > 0) {
        this.save.finance.tabunganKhusus += Math.round(this.save.finance.tabunganKhusus * 0.0018 * daysPassed);
      }
      if ((this.save.finance.loanDebt || 0) > 0) {
        const autoInst = Math.min(this.save.finance.loanDebt, Math.round(this.save.finance.loanDebt * 0.03 * daysPassed));
        if (autoInst > 0 && this.save.cash >= autoInst) {
          this.spendMoney(autoInst, false, 'Cicilan KUR Bank');
          this.save.finance.loanDebt = Math.max(0, this.save.finance.loanDebt - autoInst);
        } else if (autoInst > 0 && (this.save.finance.bankBalance || 0) >= autoInst) {
          this.save.finance.bankBalance -= autoInst;
          this.save.finance.loanDebt = Math.max(0, this.save.finance.loanDebt - autoInst);
          this.addTransaction('Bank', -autoInst, 'Auto-Debet Cicilan KUR');
        } else if (autoInst > 0) {
          this.save.finance.slikKol = Math.min(5, (this.save.finance.slikKol || 1) + 1);
        }
      }
      this._tickCreditCardAndSlik(daysPassed);
      this._tickOverdueTaxes(daysPassed);

      // 4. Morning rest & home kWh
      this.save.homeKwh = Math.max(0, Number((this.save.homeKwh - 2.2 * Math.min(2, daysPassed)).toFixed(1)));
      const restBase = (this.save.ownedHousehold.includes('kasur_ac') ? 100 : home.startHunger) - (homeNoPower ? 15 : 0);
      this.save.hunger = Math.max(this.save.hunger, Math.max(50, restBase));
      if (!this.save.isSick) this.save.health = Math.min(100, (this.save.health || 90) + 12);
      if (this.save.lapakContract.daysLeft > 0) {
        this.save.lapakContract.daysLeft = Math.max(0, this.save.lapakContract.daysLeft - daysPassed);
      }

      // Reset daily stats for the new cycle
      this.save.dailyStats = this._emptyDailyStats();
      this.save.dailyStats.homeRentCost = dailyRent;
      this.save.dailyStats.livingCost = dailyLiving;
      this.save.dailyLogDate = curKey;
      this.save.lastDateKey = curKey;
      this.save.lastSettledAtMs = nowMs;
      this.persist();
    }
  }

  // Called when the 1-min/sec 24h clock crosses 00:00 midnight during live gameplay OR when starting a new in-game day!
  _settleMidnightCycle() {
    const homeNoPower = (this.save.homeKwh || 0) <= 0.1;
    const spoiledItems = [];
    for (const item of STOCK_ITEMS) {
      if (!item.perishable) continue;
      const qty = this.save.stock[item.id] || 0;
      const safeCap = homeNoPower ? Math.round(this.getSafeColdCapacity(item) * 0.5) : this.getSafeColdCapacity(item);
      if (qty > safeCap) {
        const excess = qty - safeCap;
        const lost = Math.max(1, Math.round(excess * (homeNoPower ? 0.25 : 0.12)));
        this.save.stock[item.id] = Math.max(safeCap, qty - lost);
        spoiledItems.push(`${item.name} -${lost}`);
      }
    }
    if (spoiledItems.length > 0) {
      this.spoilageNotice = homeNoPower
        ? `⚡ Listrik rumah padam (0 kWh) — kulkas mati! Bahan basi: ${spoiledItems.slice(0, 3).join(', ')}`
        : `Bahan melebihi kulkas basi: ${spoiledItems.slice(0, 3).join(', ')}`;
    }

    const home = this.getHomeObj();
    const loc = this.getActiveLocationObj();
    const dailyRent = this.getScaledCost(home.dailyRent, 'local');
    const dailyLiving = this.getScaledCost(12000, 'local');
    const dailyRetribusi = this.getScaledCost(loc.retribusi || 5000, 'local');
    const cycleBills = dailyRent + dailyLiving + dailyRetribusi;
    if (cycleBills > 0 && this.save.cash > 0) {
      const paid = Math.min(this.save.cash, cycleBills);
      this.spendMoney(paid, false, 'Sewa, Retribusi & Hidup Siklus');
    }
    if (this.save.employee.hired) {
      const dailyWage = Math.round(this.save.employee.monthlySalary / 30);
      this.save.employee.unpaidSalary += dailyWage;
      this.save.employee.daysWorked += 1;
    }
    const isIndo = !this.getEconomy().isInternational;
    if ((this.save.finance.depositBalance || 0) > 0) {
      const depRate = (isIndo && this.save.finance.bankId === 'mandiri') ? 0.0035 : 0.0025;
      this.save.finance.depositBalance += Math.round(this.save.finance.depositBalance * depRate);
    }
    if (isIndo && this.save.finance.bankId === 'jago' && (this.save.finance.tabunganKhusus || 0) > 0) {
      this.save.finance.tabunganKhusus += Math.round(this.save.finance.tabunganKhusus * 0.0018);
    }
    if ((this.save.finance.loanDebt || 0) > 0) {
      const autoInst = Math.min(this.save.finance.loanDebt, Math.round(this.save.finance.loanDebt * 0.03));
      if (autoInst > 0 && this.save.cash >= autoInst) {
        this.spendMoney(autoInst, false, 'Cicilan KUR Bank');
        this.save.finance.loanDebt = Math.max(0, this.save.finance.loanDebt - autoInst);
      } else if (autoInst > 0 && (this.save.finance.bankBalance || 0) >= autoInst) {
        this.save.finance.bankBalance -= autoInst;
        this.save.finance.loanDebt = Math.max(0, this.save.finance.loanDebt - autoInst);
        this.addTransaction('Bank', -autoInst, 'Auto-Debet Cicilan KUR');
      } else if (autoInst > 0) {
        this.save.finance.slikKol = Math.min(5, (this.save.finance.slikKol || 1) + 1);
      }
    }
    this._tickCreditCardAndSlik(1);
    this._tickOverdueTaxes(1);
    this.save.homeKwh = Math.max(0, Number((this.save.homeKwh - 1.8).toFixed(1)));
    // Restore morning rest from Home tier & Springbed/AC (minus 15 if home power is out!)
    const restBase = (this.save.ownedHousehold.includes('kasur_ac') ? 100 : home.startHunger) - (homeNoPower ? 15 : 0);
    this.save.hunger = Math.max(this.save.hunger, Math.max(50, restBase));
    if (!this.save.isSick) this.save.health = Math.min(100, (this.save.health || 90) + 12);
    if (this.save.lapakContract.daysLeft > 0) {
      this.save.lapakContract.daysLeft = Math.max(0, this.save.lapakContract.daysLeft - 1);
    }
    // Reset dailyStats & claimedMissions cleanly every new in-game day so Daily Missions CANNOT be exploited for free cash!
    this.save.dailyStats = this._emptyDailyStats();
    this.save.dailyStats.homeRentCost = dailyRent;
    this.save.dailyStats.livingCost = dailyLiving;
    this.save.claimedMissions = [];
    this.save.lastSettledAtMs = Date.now();
    this.persist();
  }

  // ==================== REAL-TIME OFFLINE EMPLOYEE SALES SIMULATION ====================
  processOfflineEmployeeShift(nowMs = Date.now()) {
    const emp = this.save.employee;
    const elapsedSec = Math.max(0, (nowMs - (this.save.lastActiveMs || nowMs)) / 1000);

    // First handle any calendar rollover
    this.checkCalendarDayRollover(nowMs);

    // Settle any in-progress motorbike courier delivery if the player was away long enough for them to return!
    if (this.employeeDelivery && elapsedSec >= Math.max(1, this.employeeDelivery.timer || 20)) {
      this._finishEmployeeDelivery({});
    }

    // Accumulate real-time passive income for ALL owned branches while logged out!
    if (elapsedSec >= 120 && Array.isArray(this.save.branches) && this.save.branches.length > 0) {
      const hrs = Math.min(24, elapsedSec / 3600);
      for (const br of this.save.branches) {
        if (br.stockPct <= 5 || br.needsService) continue;
        const earned = Math.round((br.hourlyNet || 45000) * hrs);
        br.pendingIncome = (br.pendingIncome || 0) + earned;
        br.totalEarned = (br.totalEarned || 0) + earned;
        br.stockPct = Math.max(0, Math.round(br.stockPct - hrs * 7.5));
      }
    }

    if (!emp.hired || !emp.standbyOffline || elapsedSec < 180) {
      this.save.lastActiveMs = nowMs;
      this.persist();
      return null;
    }

    // Cap offline simulation at 24 real hours per away period
    const simHours = Math.min(24, elapsedSec / 3600);
    const umrRatio = emp.monthlySalary / this.getUmr2026();
    const loc = this.getActiveLocationObj();
    const spandukMult = 1 + (this.save.upgrades.spanduk - 1) * 0.11;
    const priceFactor = this.getPriceDemandFactor();
    const moodEff = umrRatio >= 1.0 ? 1.0 : (umrRatio >= 0.78 ? 0.72 : 0.45);

    // Realistic hourly portions employee can sell while you're offline (Bang Fajar excels +20% offline! Phone & Lapak crowdMult apply!)
    const fajarBonus = emp.id === 'fajar' ? 1.20 : 1.0;
    const phoneCrowd = 1 + (this.getPhoneObj().crowdBonus || 0);
    const baseRatePerHour = 2.1 * Math.min(2.55, loc.crowdMult) * Math.min(1.5, spandukMult) * phoneCrowd * fajarBonus * priceFactor * moodEff * Math.min(1.6, this.rt.events.crowdMult);
    const desiredPortions = Math.max(1, Math.floor(simHours * baseRatePerHour));

    let soldPortions = 0;
    let grossCash = 0;
    let grossDana = 0;
    let netCashSales = 0;
    let netDanaSales = 0;
    let offlineVatTotal = 0;
    let offlineIncomeTaxTotal = 0;
    let ojolComm = 0;
    let stopReason = null;

    // Realistic 3kg LPG consumption per fresh Martabak portion (~2.4% at Lv1 -> ~1.0% at Lv10)
    const lpgPerPortion = Math.max(0.95, 2.45 - (this.save.upgrades.lpg_tank - 1) * 0.16);

    for (let i = 0; i < desiredPortions; i++) {
      if (this.save.lpgPercent < lpgPerPortion) {
        if (this.save.stock.lpg > 0) {
          this.save.stock.lpg--;
          this.save.lpgPercent = 100;
        } else {
          stopReason = 'Gas LPG habis saat kamu offline';
          break;
        }
      }

      const canCookFresh = (this.save.stock.buns || 0) >= 1
        && (this.save.stock.eggs || 0) >= 2
        && (this.save.stock.beef || 0) >= 1
        && (this.save.stock.oil || 0) >= 1
        && (this.save.stock.wrappers || 0) >= 1;

      if (canCookFresh) {
        // Fresh Made-to-Order Martabak Telor Sapi (mix of 2T Reguler & 3T Spesial!)
        const wantEggs = ((this.save.stock.eggs || 0) >= 3 && Math.random() < 0.38) ? 3 : 2;
        this.save.stock.buns--;
        this.save.stock.eggs -= wantEggs;
        this.save.stock.beef--;
        this.save.stock.oil--;
        this.save.stock.wrappers--;
        if ((this.save.stock.veggies || 0) > 0) this.save.stock.veggies = Math.max(0, this.save.stock.veggies - 2);
        if ((this.save.stock.spices || 0) > 0) this.save.stock.spices = Math.max(0, this.save.stock.spices - 1);
        this.save.lpgPercent = Math.max(0, this.save.lpgPercent - lpgPerPortion);

        const price = this.getMartabakTotalPrice({ chickenEggs: wantEggs, duckEggs: 0 });
        const saleTax = this.computeSaleTaxes(price);
        offlineVatTotal += saleTax.vatAmount;
        offlineIncomeTaxTotal += saleTax.incomeTax;
        const canOnline = this.save.dataGb > 0.05;
        const isOjol = canOnline && Math.random() < 0.34;
        const isQris = canOnline && (isOjol || Math.random() < 0.45);

        if (isOjol) {
          const comm = Math.round(price * OJOL_COMMISSION_RATE);
          ojolComm += comm;
          netDanaSales += Math.max(0, price - comm);
          grossDana += Math.max(0, price - comm) + saleTax.vatAmount;
          this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.03).toFixed(2)));
        } else if (isQris) {
          netDanaSales += price;
          grossDana += saleTax.grossWithVat;
          this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.01).toFixed(2)));
        } else {
          netCashSales += price;
          grossCash += saleTax.grossWithVat;
        }
        soldPortions++;
      } else {
        stopReason = 'Stok bola kulit / telur / daging sapi / minyak goreng / dus habis saat offline';
        break;
      }
    }

    // Drama if salary is below UMR 2026!
    let cashLeak = 0;
    let resigned = false;
    let dramaNote = '';
    if (umrRatio < 0.75) {
      emp.mood = Math.max(10, emp.mood - Math.round(simHours * 4));
      if (grossCash > 20000 && !this.save.ownedHousehold.includes('cctv') && Math.random() < 0.55) {
        cashLeak = Math.round(grossCash * (0.12 + Math.random() * 0.14));
        grossCash -= cashLeak;
        netCashSales = Math.max(0, netCashSales - cashLeak);
        dramaNote = `⚠️ Gaji di bawah UMR 2026! Terjadi selisih laci tunai ${this.fmt(cashLeak)}.`;
      }
      if (emp.mood <= 18 && simHours >= 2) {
        resigned = true;
        emp.hired = false;
        dramaNote = `❗ ${emp.name} RESIGN karena gaji terlalu jauh di bawah UMR 2026!`;
      }
    } else if (umrRatio >= 1.0) {
      emp.mood = Math.min(100, emp.mood + 4);
    }

    this.save.cash += grossCash;
    this.save.dana += grossDana;
    this.save.finance.vatOwed = (this.save.finance.vatOwed || 0) + offlineVatTotal;
    this.save.finance.taxOwed = (this.save.finance.taxOwed || 0) + offlineIncomeTaxTotal;
    this.save.totalServed += Math.max(0, Math.round(soldPortions * 0.75));
    this.save.totalPortionsSold += soldPortions;
    this.save.dailyStats.cashSales += netCashSales;
    this.save.dailyStats.danaSales += netDanaSales;
    this.save.dailyStats.vatCollected = (this.save.dailyStats.vatCollected || 0) + offlineVatTotal;
    this.save.dailyStats.incomeTaxAccrued = (this.save.dailyStats.incomeTaxAccrued || 0) + offlineIncomeTaxTotal;
    this.save.dailyStats.ojolCommission += ojolComm;
    this.save.dailyStats.portionsSold += soldPortions;
    emp.totalOfflineSales += (netCashSales + netDanaSales);
    this.save.hygiene = Math.max(25, this.save.hygiene - Math.round(soldPortions * 0.55));
    if (umrRatio >= 1.0) this.save.hygiene = Math.min(95, this.save.hygiene + 18);

    const econ = this.getEconomy();
    if (grossCash > 0) this.addTransaction('Tunai', grossCash, `Jaga Offline ${emp.name}${offlineVatTotal > 0 ? ` (incl. ${econ.vatLabel})` : ''}`);
    if (grossDana > 0) this.addTransaction(econ.ewalletName, grossDana, `Offline QRIS/Ojol ${emp.name}${offlineVatTotal > 0 ? ` (incl. ${econ.vatLabel})` : ''}`);

    const mins = Math.round(elapsedSec / 60);
    const durLabel = mins >= 60 ? `${Math.floor(mins / 60)}j ${mins % 60}m` : `${mins} menit`;

    this.offlineReport = {
      employeeName: emp.name || 'Karyawan',
      durationLabel: durLabel,
      soldPortions,
      soldRoujiamo: soldPortions,
      grossCash,
      grossDana,
      vatCollected: offlineVatTotal,
      vatLabel: econ.vatLabel,
      ojolComm,
      cashLeak,
      stopReason,
      dramaNote,
      resigned,
      spoilageNotice: this.spoilageNotice
    };

    this.save.lastActiveMs = nowMs;
    this.persist();
    return this.offlineReport;
  }

  enterHomePhase(isNewDay = false) {
    this.mode = 'home';
    this.autoPrep = null;
    this.craftStreak = 0;
    this.vipSurgeTimer = 0;
    if (isNewDay) {
      // Ganti hari baru -> standar mulai tepat jam 18.00 (bisa dimaju-mundurkan di Rumah! Bulan, tahun & musim tetap ikut dunia nyata!)
      if (!this.shiftCrossedMidnight) {
        this.save.gameDow = (((this.save.gameDow ?? 1) + 1) % 7);
        this.save.cycleDay = (this.save.cycleDay || 1) + 1;
        this._settleMidnightCycle();
      }
      this.save.gameMinutes = 18 * 60;
      this.shiftCrossedMidnight = false;
    } else if (typeof this.save.gameMinutes === 'number') {
      // Pastikan menit rapi saat berada di rumah
      this.save.gameMinutes = Math.floor((((this.save.gameMinutes % 1440) + 1440) % 1440) / 60) * 60;
    }
    this.refreshRealTime();
    this.checkCalendarDayRollover();
    this.prepTasks = { veggies: false, broth: false, chili: false };
    this.customers = [];
    this.stagedBoxes = [];
    this.deliverBundle = null;
    this.employeeDelivery = null;
    this.griddle = { flameLevel: 0, temp: 32, bunTemp: 30 }; // Kompor selalu mati di awal hari baru!
    this.cutBoard = this._emptyCutBoard();
    this.doughWork = this._emptyDoughWork();
    this.selectedBatchSize = 1; // 1, 2, or 3 portions chosen UP-FRONT before taking dough balls (1P=1 kulit, 2P=2 kulit, 3P=3 kulit)!
    this.mixingCup = this._emptyMixingCup();
    this.wokSlots = [this._emptyWokSlot(0)];
    if (!this.hasMotor() && this.getActiveLocationObj().requiresVehicle) {
      this.save.activeLocation = 'gang';
    }
    this.syncLiveWeather(false);
    this.persist(true);
  }

  enterPrepPhase() {
    this.enterHomePhase();
  }

  isPrepAllDone() {
    return this.prepTasks.veggies && this.prepTasks.broth && this.prepTasks.chili;
  }

  // Open Cart immediately at CURRENT REAL-TIME WIB!
  openCartShift() {
    this.refreshRealTime();
    this.mode = 'playing';
    this.closingQueueMode = false;
    this.shiftStats = this._emptyShiftStats();
    this.sessionElectricCost = 0;
    this.customers = [];
    this.spawnTimer = 3.8;
    this.assembly = this._emptyAssembly();

    this.cartLightOn = this.rt.sun.isDark;
    this.syncLiveWeather(false);

    const veh = this.getActiveVehicleObj();
    const loc = this.getActiveLocationObj();

    // Charge daily transport/commute ONCE per cycleDay AND each distinct Lapak daily rent ONCE per cycleDay!
    // Prevents both double-charging on same-Lapak reopen AND free Ruko/Foodcourt switching exploits!
    const curCycle = this.save.cycleDay || 1;
    if ((this.save.lastCommutePaidCycle ?? this.save.lastLapakPaidCycle ?? 0) !== curCycle) {
      this.save.lastCommutePaidCycle = curCycle;
      if (veh.id === 'jalan_kaki') {
        const fare = this.getScaledCost(veh.marketTransportFee, 'local');
        if (this.spendMoney(fare, false, 'Ongkos Transport Pasar')) {
          this.save.dailyStats.transportLapakCost += fare;
          this.shiftStats.transportLapakCost += fare;
        }
      } else {
        const commuteKm = Math.max(3, Math.round(3 + (loc.fuelCostPct || 0) * 0.45));
        const oilPenalty = (this.save.oilPct ?? 100) < 20 ? 1.35 : 1.0;
        const estFuel = commuteKm * (veh.fuelPerKm || 1.6) * oilPenalty;
        if (this.isMotorUsable(estFuel)) {
          this.consumeVehicleTrip(commuteKm);
        } else {
          this.save.activeLocation = 'gang';
        }
        if (this.isPrecipitating() && !this.save.hasRaincoat && !this.hasPickup()) {
          this.save.health = Math.max(25, this.save.health - 8);
        }
      }
    }

    const finalLoc = this.getActiveLocationObj();
    const lapakPaidKey = `${curCycle}:${finalLoc.id}`;
    if (this.save.lastLapakPaidKey !== lapakPaidKey) {
      this.save.lastLapakPaidKey = lapakPaidKey;
      this.save.lastLapakPaidCycle = curCycle;
      const hasContract = this.save.lapakContract.locationId === finalLoc.id && this.save.lapakContract.daysLeft > 0;
      const dailyFeeScaled = this.getScaledCost(finalLoc.dailyFee, 'local');
      if (!hasContract && dailyFeeScaled > 0) {
        if (this.spendMoney(dailyFeeScaled, false, `Sewa ${finalLoc.name}`)) {
          this.save.dailyStats.transportLapakCost += dailyFeeScaled;
          this.shiftStats.transportLapakCost += dailyFeeScaled;
        }
      }
    }

    // KOMPOR SELALU MATI saat memulai hari/buka lapak baru!
    this.griddle.flameLevel = 0;
    this.griddle.temp = 32;
    this.griddle.bunTemp = 30;
    this.doughWork = this._emptyDoughWork();
    this.selectedBatchSize = 1; // 1, 2, or 3 portions chosen UP-FRONT before taking dough balls (1P=1 kulit, 2P=2 kulit, 3P=3 kulit)!
    this.mixingCup = this._emptyMixingCup();
    this.wokSlots = [this._emptyWokSlot(0)];
    this.activeWokSlot = 0;
    this.cutBoard = this._emptyCutBoard();
    this.stagedBoxes = [];
    this.deliverBundle = null;
    this.employeeDelivery = null;
    this.activeMeat = 'beef';
    this.batches = {
      beef: this._emptyMeatPan('beef'),
      chicken: this._emptyMeatPan('chicken'),
      lamb: this._emptyMeatPan('lamb')
    };
    this.shiftOpenClock = this.rt.clockText;
    this.shiftCloseClock = null;
    this.shiftCrossedMidnight = false;
    this.storeOpen = true;
    this.closingQueueMode = false;
    // Preserve player's actual Home Prep Tasks (veggies=Kulit lentur, broth=Kocok cepat, chili=+Kualitas & Rating!)
    this.customers = [];

    // Varied organic crowd mood: bisa sepi, sedang, ramai, atau ngantri (Jumat sore–Minggu malam paling ramai, hari lain juga bisa ramai!)
    this.shiftMood = this.rollShiftCrowdMood(this.rt.dow, this.rt.hourFloat);
    this.shiftWaveTimer = 150 + Math.random() * 90;
    // Natural unhurried first arrival so player can turn on the LPG stove & warm the oil first!
    this.spawnTimer = this.shiftMood === 'ngantri'
      ? (10 + Math.random() * 8)
      : this.shiftMood === 'ramai'
        ? (13 + Math.random() * 10)
        : (16 + Math.random() * 14);
    this.onlineSpawnTimer = 22 + Math.random() * 16;

    const startGlass = this.isOutdoorPrecipitating() ? 0.32 : 1.0;
    this.glass = { userTarget: startGlass, target: startGlass, pos: startGlass, autoReturn: false };
    this.grill = { readyBuns: Math.min(5, Math.max(1, this.save.stock.buns)), maxBuns: 5, bakeTimer: 0 };
    this.persist();
  }

  setStoreOpenMode(isOpen, callbacks = {}) {
    this.storeOpen = !!isOpen;
    this.closingQueueMode = false;
    if (this.storeOpen) {
      // Preserve original shiftOpenClock so pausing/resuming mid-shift never corrupts EOD opening time!
      this.spawnTimer = Math.min(this.spawnTimer, 1.5);
      callbacks.onToast?.(`🔥 Antrean DIBUKA (${this.rt.clockText})! Pembeli baru mulai berdatangan!`);
    } else {
      callbacks.onToast?.('⏸️ Antrean dijeda — pembeli baru berhenti dulu, selesaikan pesanan yg duduk!');
    }
    return this.storeOpen;
  }

  requestCloseAfterQueue(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.mode = 'playing';
    this.closingQueueMode = true;
    const rem = this.customers.filter((c) => !c.leaving).length;
    const hasCourierOut = !!this.employeeDelivery;
    if (rem === 0 && !hasCourierOut) this.closeNow(callbacks);
    else if (rem > 0) callbacks.onToast?.(`🚪 Menunggu ${rem} antrean selesai lalu tutup toko`);
    else callbacks.onToast?.(`🛵 Menunggu ${this.save.employee?.name || 'karyawan'} pulang antar pesanan lalu tutup toko`);
  }

  closeNow(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    // Settle any in-progress handover bundle & courier delivery cleanly before closing so ZERO payment is ever lost!
    if (this.deliverBundle) {
      this._finishBundleHandover(callbacks);
    }
    if (this.employeeDelivery) {
      this._finishEmployeeDelivery(callbacks);
    }
    this.closingQueueMode = false;
    this.shiftCloseClock = this.rt.clockText;
    // Charge ONLY this session's unpaid cart electricity once (never double-charge across shifts!)
    const elecBill = Math.round(this.sessionElectricCost || 0);
    if (elecBill > 0) {
      const paid = Math.min(this.save.cash, elecBill);
      if (paid > 0) this.spendMoney(paid, false, 'Listrik Gerobak Sesi Ini');
    }
    this.sessionElectricCost = 0;
    this.mode = 'eod';
    this.persist(true);
    callbacks.onDayEnd?.();
  }

  hasLowStock() {
    const s = this.save.stock;
    return (s.buns || 0) <= 5 || (s.eggs || 0) <= 8 || (s.beef || 0) <= 6 || (s.oil || 0) <= 5 || (this.save.wokOilPct ?? 82) <= 18 || (s.wrappers || 0) <= 5 || (this.save.lpgPercent <= 20 && (s.lpg || 0) === 0) || this.save.homeKwh <= 2.5 || this.save.dataGb <= 0.5;
  }

  // Player-adjustable selling prices for Martabak Sapi, Ayam & Kambing (scaled to active country's currency!)
  setMenuPrice(menuId, delta) {
    const ci = this.getCostIndex();
    if (menuId === 'beef') {
      const cur = this.save.prices.beef || this.getScaledCost(32000, 'local');
      this.save.prices.beef = Math.max(Math.round(16000 * ci), Math.min(Math.round(110000 * ci), cur + delta));
      this.persist();
      return this.save.prices.beef;
    }
    if (menuId === 'chicken') {
      const cur = this.save.prices.chicken || this.getScaledCost(26000, 'local');
      this.save.prices.chicken = Math.max(Math.round(14000 * ci), Math.min(Math.round(95000 * ci), cur + delta));
      this.persist();
      return this.save.prices.chicken;
    }
    if (menuId === 'lamb') {
      const cur = this.save.prices.lamb || this.getScaledCost(38000, 'local');
      this.save.prices.lamb = Math.max(Math.round(20000 * ci), Math.min(Math.round(130000 * ci), cur + delta));
      this.persist();
      return this.save.prices.lamb;
    }
    const cur = this.save.prices.roujiamo || this.getScaledCost(32000, 'local');
    this.save.prices.roujiamo = Math.max(Math.round(16000 * ci), Math.min(Math.round(110000 * ci), cur + delta));
    this.persist();
    return this.save.prices.roujiamo;
  }

  getFairRoujiamoPrice(variant = 'beef') {
    const propBonus = (this.save.upgrades.pernak_pernik - 1) * 1500;
    const ratingBonus = Math.max(0, (this.save.rating - 4.5) * 3500);
    const recipeBonus = (this.save.ownedRecipes || []).reduce((sum, id) => {
      const r = SECRET_RECIPES.find((x) => x.id === id);
      return sum + (r ? r.valueBonus : 0);
    }, 0);
    const packObj = PACKAGING_TIERS.find((p) => p.id === this.save.packagingId) || PACKAGING_TIERS[0];
    const locObj = this.getActiveLocationObj();
    const locBonusMap = {
      gang: 0,
      teras_mini: 1000,
      kampus: 1500,
      alunalun: 2000,
      foodcourt: 3500,
      ruko_sewa: 4000,
      ruko_milik: 5000
    };
    const locBonus = locBonusMap[locObj.id] || 0;
    const ci = this.getCostIndex();
    return snapToLocalPriceIdr((30000 + propBonus + ratingBonus + recipeBonus + (packObj.valueBonus || 0) + locBonus) * ci, this.save.geo);
  }

  getPriceDemandFactor() {
    const ci = this.getCostIndex();
    const actives = this.getActiveMenus();
    if (!actives.length) return 1.0;
    let sumFactor = 0;
    for (const m of actives) {
      const fair = this.getMenuItemFairPrice(m);
      const ratio = (m.priceIdr || fair) / Math.max(Math.round(8000 * ci), fair);
      let f = 0.34;
      if (ratio <= 0.85) f = 1.28;
      else if (ratio <= 1.05) f = 1.06;
      else if (ratio <= 1.22) f = 0.85;
      else if (ratio <= 1.45) f = 0.58;
      sumFactor += f;
    }
    const varietyBonus = 1 + Math.min(0.12, Math.max(0, actives.length - 1) * 0.03);
    return Number(((sumFactor / actives.length) * varietyBonus).toFixed(3));
  }

  getBaseMenuPrice() {
    const first = this.getActiveMenus()[0];
    return first?.priceIdr || this.save.prices.beef || this.getScaledCost(MENU_HARGA_STANDAR, 'local');
  }

  // ==================== CUSTOM MARTABAK MENU ENGINE & PER-ITEM HPP CALCULATOR ====================
  getCustomMenu() {
    if (!Array.isArray(this.save.customMenu) || this.save.customMenu.length === 0) {
      this.save.customMenu = DEFAULT_CUSTOM_MENU.map((m) => ({
        ...m,
        priceIdr: snapToLocalPriceIdr(m.priceIdr * this.getCostIndex(), this.save.geo)
      }));
    }
    if (!this.save.customMenu.some((m) => m.enabled !== false)) {
      this.save.customMenu[0].enabled = true;
    }
    return this.save.customMenu;
  }

  getActiveMenus() {
    const all = this.getCustomMenu();
    const act = all.filter((m) => m.enabled !== false);
    return act.length ? act : [all[0]];
  }

  getMenuItemById(menuId) {
    return this.getCustomMenu().find((m) => m.id === menuId) || null;
  }

  getMenuItemSize(menuItemOrSizeId) {
    const id = typeof menuItemOrSizeId === 'string' ? menuItemOrSizeId : menuItemOrSizeId?.sizeId;
    return MARTABAK_SIZE_BY_ID[id] || MARTABAK_SIZE_BY_ID.reguler;
  }

  // Rincian HPP (Modal) PER BARANG sesuai jumlah telur & ukuran menu — 100% transparan!
  getMenuItemHpp(menuItemOrEggs = 2, sizeIdArg = 'reguler') {
    const isObj = menuItemOrEggs && typeof menuItemOrEggs === 'object';
    const eggs = Math.max(1, Math.min(12, Math.round(Number(isObj ? menuItemOrEggs.eggs : menuItemOrEggs) || 2)));
    const sz = this.getMenuItemSize(isObj ? menuItemOrEggs.sizeId : sizeIdArg);
    const unit = (id) => {
      const it = STOCK_ITEMS.find((s) => s.id === id);
      return it && it.packQty ? it.packCost / it.packQty : 0;
    };
    const rows = [
      { id: 'buns', name: `Adonan kulit (${sz.doughMult}×)`, cost: sz.doughMult * unit('buns') },
      { id: 'eggs', name: `Telur ayam (${eggs} butir)`, cost: eggs * unit('eggs') },
      { id: 'beef', name: `Daging sapi (${sz.beefMult}×)`, cost: sz.beefMult * unit('beef') },
      { id: 'oil', name: `Minyak goreng (${sz.oilMult}×)`, cost: sz.oilMult * unit('oil') },
      { id: 'lpg', name: 'Gas LPG (est./porsi)', cost: (unit('lpg') / LPG_PORSI_PER_TABUNG) * (sz.gasMult || 1) },
      { id: 'veggies', name: 'D.Bawang, Bwg Grg, Rawit & Acar', cost: sz.veggieMult * unit('veggies') },
      { id: 'spices', name: 'Kecap Manis & Saus Sambal', cost: sz.spiceMult * unit('spices') },
      { id: 'wrappers', name: 'Dus Batik & Kertas Minyak', cost: unit('wrappers') }
    ].map((r) => ({ id: r.id, name: r.name, cost: this.getScaledCost(Math.round(r.cost), 'local') }));
    const total = rows.reduce((s, r) => s + r.cost, 0);
    return { rows, total, eggs, size: sz };
  }

  // Harga jual wajar pasar untuk tiap menu berdasarkan HPP, ukuran, telur, lokasi, rating & resep!
  getMenuItemFairPrice(menuItem) {
    const eggs = Math.max(1, Math.min(12, Math.round(Number(menuItem?.eggs) || 2)));
    const sz = this.getMenuItemSize(menuItem);
    const propBonus = ((this.save.upgrades.pernak_pernik || 1) - 1) * 1200;
    const ratingBonus = Math.max(0, ((this.save.rating || 4.7) - 4.5) * 3000);
    const recipeBonus = (this.save.ownedRecipes || []).reduce((sum, id) => {
      const r = SECRET_RECIPES.find((x) => x.id === id);
      return sum + (r ? r.valueBonus : 0);
    }, 0);
    const packObj = PACKAGING_TIERS.find((p) => p.id === this.save.packagingId) || PACKAGING_TIERS[0];
    const locObj = this.getActiveLocationObj();
    const locBonusMap = {
      gang: 0, teras_mini: 1000, kampus: 1500, alunalun: 2000,
      foodcourt: 3500, ruko_sewa: 4000, ruko_milik: 5000
    };
    const locBonus = locBonusMap[locObj.id] || 0;
    // Baseline selaras harga bahan pangan Bapanas terkini: 2T Reguler ~Rp 26.000; +/-1 telur +/-Rp 6.000; Kecil -3rb / Besar +6rb / Jumbo +14rb
    const sizeDelta = sz.id === 'kecil' ? -3000 : sz.id === 'besar' ? 6000 : sz.id === 'jumbo' ? 14000 : 0;
    const rawIdr = 26000 + (eggs - 2) * 6000 + sizeDelta + propBonus + ratingBonus + recipeBonus + (packObj.valueBonus || 0) + locBonus;
    return snapToLocalPriceIdr(Math.max(12000, rawIdr) * this.getCostIndex(), this.save.geo);
  }

  addCustomMenuItem({ name, eggs, sizeId, priceIdr }) {
    const list = this.getCustomMenu();
    if (list.length >= 12) return { ok: false, reason: 'Maksimal 12 item menu di papan gerobak!' };
    const cleanName = String(name || '').trim().slice(0, 26);
    if (cleanName.length < 2) return { ok: false, reason: 'Nama menu minimal 2 huruf!' };
    const cleanEggs = Math.max(1, Math.min(10, Math.round(Number(eggs) || 2)));
    const cleanSize = MARTABAK_SIZE_BY_ID[sizeId] ? sizeId : 'reguler';
    const ci = this.getCostIndex();
    const rawPrice = Number(priceIdr);
    if (!Number.isFinite(rawPrice) || rawPrice <= 0) return { ok: false, reason: 'Harga jual tidak valid!' };
    const cleanPrice = Math.max(Math.round(8000 * ci), Math.min(Math.round(250000 * ci), Math.round(rawPrice)));
    const item = {
      id: `menu_${Date.now().toString(36)}_${Math.floor(Math.random() * 999)}`,
      name: cleanName,
      eggs: cleanEggs,
      sizeId: cleanSize,
      priceIdr: cleanPrice,
      enabled: true
    };
    list.push(item);
    this._syncLegacyBasePrice();
    this.persist();
    return { ok: true, item };
  }

  updateCustomMenuItemPrice(menuId, deltaOrVal, isAbsolute = false) {
    const item = this.getMenuItemById(menuId);
    if (!item) return { ok: false, reason: 'Menu tidak ditemukan!' };
    const ci = this.getCostIndex();
    const val = Number(deltaOrVal);
    if (!Number.isFinite(val)) return { ok: false, reason: 'Nominal tidak valid!' };
    const next = isAbsolute ? val : (item.priceIdr || 25000) + val;
    item.priceIdr = Math.max(Math.round(8000 * ci), Math.min(Math.round(250000 * ci), Math.round(next)));
    this._syncLegacyBasePrice();
    this.persist();
    return { ok: true, priceIdr: item.priceIdr, item };
  }

  toggleCustomMenuItem(menuId) {
    const list = this.getCustomMenu();
    const item = list.find((m) => m.id === menuId);
    if (!item) return { ok: false, reason: 'Menu tidak ditemukan!' };
    const activeCount = list.filter((m) => m.enabled !== false).length;
    if (item.enabled !== false && activeCount <= 1) {
      return { ok: false, reason: 'Minimal harus ada 1 menu aktif yang dijual!' };
    }
    item.enabled = item.enabled === false;
    this._syncLegacyBasePrice();
    this.persist();
    return { ok: true, enabled: item.enabled, item };
  }

  deleteCustomMenuItem(menuId) {
    const list = this.getCustomMenu();
    if (list.length <= 1) return { ok: false, reason: 'Minimal harus ada 1 menu di gerobak!' };
    const idx = list.findIndex((m) => m.id === menuId);
    if (idx < 0) return { ok: false, reason: 'Menu tidak ditemukan!' };
    const removed = list.splice(idx, 1)[0];
    if (!list.some((m) => m.enabled !== false)) list[0].enabled = true;
    this._syncLegacyBasePrice();
    this.persist();
    return { ok: true, removed };
  }

  _syncLegacyBasePrice() {
    const first = this.getActiveMenus()[0];
    if (first && first.priceIdr > 0) {
      this.save.prices.beef = first.priceIdr;
      this.save.prices.roujiamo = first.priceIdr;
    }
  }

  // Modal (HPP) per porsi: telur, daging, adonan, minyak, gas LPG, bumbu, dus. Semua sudah ikut skala harga negara.
  getHppBreakdown(chickenEggs = 2, duckEggs = 0, sizeId = 'reguler') {
    const h = this.getMenuItemHpp({ eggs: chickenEggs, sizeId });
    return { rows: h.rows, total: h.total };
  }

  // Perbandingan harga jual vs modal untuk seluruh menu aktif di gerobak!
  getMenuComparison() {
    return this.getCustomMenu().map((m) => {
      const hpp = this.getMenuItemHpp(m);
      const jual = m.priceIdr || 25000;
      const laba = jual - hpp.total;
      return {
        id: m.id,
        name: m.name,
        telur: m.eggs,
        sizeId: m.sizeId,
        sizeName: hpp.size.short,
        enabled: m.enabled !== false,
        jual,
        modal: hpp.total,
        laba,
        margin: jual > 0 ? Math.round((laba / jual) * 100) : 0,
        rincian: hpp.rows
      };
    });
  }

  // ==================== REALISTIC MARTABAK TELOR SAPI 7-STAGE COOKING ENGINE ====================
  // Logical Batch Size Selector (1P = 1 kulit -> 1 Dus | 2P = 2 kulit -> potong 2 Dus | 3P = 3 kulit -> potong 3 Dus!)
  setBatchSize(n) {
    const clamped = Math.max(1, Math.min(3, Math.round(Number(n) || 1)));
    if (this.doughWork.stage !== 'empty') {
      return { ok: false, reason: 'Selesaikan atau buang adonan kulit yang sedang dibanting dulu!' };
    }
    this.selectedBatchSize = clamped;
    return { ok: true, batchSize: clamped };
  }

  // Returns recommended batch size (2 or 3) if front customer wants 2-3 identical boxes, else 1!
  // Returns recommended batch size (1..3) matching remaining unfulfilled boxes for front customer (works for BOTH identical & mixed orders!)
  getRecommendedBatchSize() {
    const front = this.getFrontCustomer();
    if (!front || !front.order) return 1;
    const rem = (front.order.items || []).filter((it) => !it.fulfilled).length;
    return Math.max(1, Math.min(3, rem || 1));
  }

  // ==================== 1-TAP / MULTI-MENU TEMPLATE AUTO-PREP CHOREOGRAPHY (MERACIK -> MENGADON -> LEMPAR KE KUALI!) ====================
  // Accepts EITHER a single menuId string (with portionsArg 1..3) OR an array of 1..3 menuIds (e.g. ['biasa','spesial','istimewa'])!
  startAutoPrepMenu(menuOrIds, portionsArg = null) {
    if (this.autoPrep) return { ok: false, reason: 'Sedang meracik adonan... tunggu sebentar!' };
    if (this.wokSlots[0]?.stage !== 'empty') {
      return { ok: false, reason: 'Kuali sedang dipakai! Selesaikan martabak di kuali dulu.' };
    }
    if (this.doughWork.stage !== 'empty' || (this.mixingCup.chickenEggs || 0) > 0 || this.mixingCup.meatType) {
      return { ok: false, reason: 'Kosongkan dulu adonan lama (ketuk 🗑️ Buang)!' };
    }
    // Konsisten dengan fisika minyak goreng nyata: blokir meracik ke wajan yang benar-benar kering (<8%)!
    const curWokOil = this.save.wokOilPct ?? 82;
    if (curWokOil < 8) {
      return {
        ok: false,
        reason: (this.save.stock.oil || 0) > 0
          ? `🛢️ Wajan kering (${Math.round(curWokOil)}%)! Ketuk 🛢️ Siram/Minyak dulu sebelum meracik!`
          : '🛢️ Wajan kering & stok Minyak Goreng habis! Beli di Warung (🏪) dulu!'
      };
    }

    const activeMenus = this.getActiveMenus();
    if (!activeMenus.length) return { ok: false, reason: 'Menu tidak ditemukan!' };

    let rawIds = [];
    if (Array.isArray(menuOrIds) && menuOrIds.length > 0) {
      rawIds = menuOrIds.slice(0, 3);
    } else {
      const pCount = Math.max(1, Math.min(3, Math.round(Number(portionsArg ?? this.selectedBatchSize) || 1)));
      const single = this.getMenuItemById(menuOrIds) || activeMenus[0];
      if (!single) return { ok: false, reason: 'Menu tidak ditemukan!' };
      rawIds = Array.from({ length: pCount }, () => single.id);
    }

    const batchSpecs = rawIds.map((id) => {
      const m = this.getMenuItemById(id) || activeMenus[0];
      const sz = this.getMenuItemSize(m);
      return {
        menuId: m.id,
        menuName: m.name,
        sizeId: sz.id,
        sizeName: sz.short,
        eggs: Math.max(1, Math.round(m.eggs || 2)),
        doughMult: sz.doughMult || 1,
        beefMult: sz.beefMult || 1,
        veggieMult: sz.veggieMult || 1
      };
    });

    const portions = batchSpecs.length;
    this.selectedBatchSize = portions;
    const primary = batchSpecs[0];
    const uniqueNames = [...new Set(batchSpecs.map((s) => s.menuName.replace(/^Martabak\s+/i, '')))];
    const isMixed = uniqueNames.length > 1;
    const displayName = isMixed ? `Campur ${uniqueNames.join('+')}` : primary.menuName;
    const shortDisplayName = isMixed
      ? (uniqueNames.join('+').length <= 18 ? uniqueNames.join('+') : `Mix ${portions} Menu`)
      : primary.menuName;

    const needBuns = Math.max(portions, Math.round(batchSpecs.reduce((s, x) => s + x.doughMult, 0)));
    const needEggs = Math.max(portions, batchSpecs.reduce((s, x) => s + x.eggs, 0));
    const needBeef = Math.max(portions, Math.round(batchSpecs.reduce((s, x) => s + x.beefMult, 0)));
    const needVeggies = Math.max(portions, Math.round(batchSpecs.reduce((s, x) => s + x.veggieMult, 0)));

    if ((this.save.stock.buns || 0) < needBuns) {
      return { ok: false, reason: `Adonan kulit kurang untuk ${shortDisplayName} (${portions}P): butuh ${needBuns}, sisa ${this.save.stock.buns || 0}!` };
    }
    if ((this.save.stock.eggs || 0) < needEggs) {
      return { ok: false, reason: `Telur ayam kurang untuk ${shortDisplayName} (${portions}P): butuh ${needEggs}, sisa ${this.save.stock.eggs || 0}!` };
    }
    if ((this.save.stock.beef || 0) < needBeef) {
      return { ok: false, reason: `Daging sapi kurang untuk ${shortDisplayName} (${portions}P): butuh ${needBeef}, sisa ${this.save.stock.beef || 0}!` };
    }

    // Reserve dough balls immediately as dough appears on Talenan Seng (Prep Task #1 Rendam Kulit -> -1 banting!)
    this.save.stock.buns -= needBuns;
    this.doughWork = {
      stage: 'stretching',
      batchPortions: portions,
      stretches: 0,
      maxStretches: this.prepTasks?.veggies ? 3 : 4,
      quality: 100,
      spinAngle: 0,
      displaySpinAngle: 0,
      displayScale: 0.28
    };
    this.save.hunger = Math.max(0, this.save.hunger - 0.14 * portions);

    this.autoPrep = {
      menuId: isMixed ? null : primary.menuId,
      menuName: shortDisplayName,
      fullName: displayName,
      sizeId: primary.sizeId,
      sizeName: primary.sizeName,
      batchSpecs,
      portions,
      eggsPerPortion: primary.eggs,
      needEggs,
      crackedEggs: 0,
      needBeef,
      needVeggies,
      phase: 'dough',
      stepTimer: 0.02,
      stepCount: 0,
      statusText: `⚪ Banting kulit ${shortDisplayName} (${portions}P)...`
    };
    return { ok: true, menu: this.getMenuItemById(primary.menuId), batchSpecs, portions, lowOilWarn: (this.save.wokOilPct ?? 82) < 10 };
  }

  _tickAutoPrep(dt, callbacks) {
    const ap = this.autoPrep;
    if (!ap) return;
    ap.stepTimer -= dt;
    if (ap.stepTimer > 0) return;

    if (ap.phase === 'dough') {
      const d = this.doughWork;
      d.stretches = Math.min(d.maxStretches, (d.stretches || 0) + 1);
      d.spinAngle += 1.65;
      callbacks.onAutoPrepStep?.('tossDough', { stretches: d.stretches, max: d.maxStretches, ap });
      if (d.stretches >= d.maxStretches) {
        d.stage = 'ready';
        if (this.save.geo?.isInternational) this.addCountryFame(2);
        ap.phase = 'spread';
        ap.stepTimer = 0.24;
        ap.statusText = `🍳 Bentang kulit ${ap.menuName} ke kuali...`;
      } else {
        ap.stepTimer = 0.20;
      }
      return;
    }

    if (ap.phase === 'spread') {
      const slot = this._emptyWokSlot(0);
      slot.stage = 'skin';
      slot.batchPortions = ap.portions;
      slot.menuId = ap.menuId;
      slot.menuName = ap.menuName;
      slot.sizeId = ap.sizeId;
      slot.batchSpecs = Array.isArray(ap.batchSpecs) ? ap.batchSpecs.map((s) => ({ ...s })) : null;
      slot.skinQuality = 100;
      slot.temp = this.griddle.temp;
      this.wokSlots[0] = slot;
      this.activeWokSlot = 0;
      this.doughWork = this._emptyDoughWork();
      callbacks.onAutoPrepStep?.('spreadDough', { ap });
      ap.phase = 'eggs';
      ap.stepTimer = 0.22;
      ap.statusText = `🥚 Pecah ${ap.needEggs} telur ke gelas...`;
      return;
    }

    if (ap.phase === 'eggs') {
      const rem = ap.needEggs - ap.crackedEggs;
      const chunk = Math.min(rem, ap.needEggs > 5 ? 2 : 1);
      const avail = Math.min(chunk, this.save.stock.eggs || 0);
      if (avail > 0) {
        this.save.stock.eggs -= avail;
        this.mixingCup.chickenEggs += avail;
      }
      ap.crackedEggs += chunk;
      callbacks.onAutoPrepStep?.('crackEgg', { total: this.mixingCup.chickenEggs, ap });
      if (ap.crackedEggs >= ap.needEggs) {
        ap.phase = 'seasonings';
        ap.stepCount = 0;
        ap.stepTimer = 0.18;
        ap.statusText = '🥩 Racik daging sapi & bumbu...';
      } else {
        ap.stepTimer = 0.15;
      }
      return;
    }

    if (ap.phase === 'seasonings') {
      ap.stepCount++;
      if (ap.stepCount === 1) {
        this.mixingCup.meatType = 'beef';
        callbacks.onAutoPrepStep?.('addBeef', { ap });
        ap.stepTimer = 0.16;
      } else if (ap.stepCount === 2) {
        if ((this.save.stock.veggies || 0) > 0) this.mixingCup.hasFriedOnion = true;
        callbacks.onAutoPrepStep?.('addVeggie', { color: '#c47e2c', ap });
        ap.stepTimer = 0.16;
      } else {
        if ((this.save.stock.veggies || 0) > 0) {
          this.mixingCup.hasScallion = true;
          this.mixingCup.hasChili = true;
        }
        callbacks.onAutoPrepStep?.('addVeggie', { color: '#42a33d', ap });
        ap.phase = 'whisk';
        ap.stepCount = 0;
        ap.stepTimer = 0.18;
        ap.statusText = '🥄 Mengocok gelas...';
      }
      return;
    }

    if (ap.phase === 'whisk') {
      ap.stepCount++;
      this.mixingCup.whiskProgress = Math.min(100, ap.stepCount * 35);
      callbacks.onAutoPrepStep?.('whiskCup', { progress: this.mixingCup.whiskProgress, step: ap.stepCount, ap });
      if (this.mixingCup.whiskProgress >= 100) {
        ap.phase = 'pour';
        ap.stepTimer = 0.22;
        ap.statusText = `🍳 Tuang ${ap.menuName} ke kuali!`;
      } else {
        ap.stepTimer = 0.18;
      }
      return;
    }

    if (ap.phase === 'pour') {
      const slot = this.wokSlots[0];
      const cup = this.mixingCup;
      this.save.stock.beef = Math.max(0, (this.save.stock.beef || 0) - ap.needBeef);
      let vegUsed = 0;
      if (cup.hasFriedOnion) vegUsed += ap.needVeggies;
      if (cup.hasScallion) vegUsed += ap.needVeggies;
      if (cup.hasChili) vegUsed += ap.needVeggies;
      if (vegUsed > 0) this.save.stock.veggies = Math.max(0, (this.save.stock.veggies || 0) - vegUsed);

      slot.stage = 'filled';
      slot.meatType = 'beef';
      slot.chickenEggs = cup.chickenEggs;
      slot.duckEggs = 0;
      slot.hasScallion = cup.hasScallion;
      slot.hasFriedOnion = cup.hasFriedOnion;
      slot.hasChili = cup.hasChili;
      slot.batchPortions = ap.portions;
      slot.menuId = ap.menuId;
      slot.menuName = ap.menuName;
      slot.sizeId = ap.sizeId;
      slot.batchSpecs = Array.isArray(ap.batchSpecs) ? ap.batchSpecs.map((s) => ({ ...s })) : null;
      slot.portionScale = ap.needBeef;
      slot.folds = 0;
      slot.foldProgress = [0, 0, 0, 0];
      slot.foldTarget = [0, 0, 0, 0];
      slot.pourAnim = 0.01;
      slot.extraCost = this.getMartabakExtraCost(cup);
      this.activeWokSlot = 0;
      this.mixingCup = this._emptyMixingCup();
      this.save.hygiene = Math.max(0, this.save.hygiene - 0.35 * ap.portions);
      this.autoPrep = null;
      callbacks.onAutoPrepStep?.('pourToWok', { ap });
    }
  }

  // STAGE 1: Ambil N Bola Adonan Kulit (1P=1 kulit, 2P=2 kulit, 3P=3 kulit!) & Banting-Putar di Talenan Seng!
  startOrSpinDough() {
    const d = this.doughWork;
    if (d.stage === 'empty') {
      const batchN = Math.max(1, Math.min(3, this.selectedBatchSize || 1));
      if ((this.save.stock.buns || 0) < batchN) {
        return {
          ok: false,
          reason: batchN > 1
            ? `Adonan kulit kurang untuk ${batchN} Porsi (butuh ${batchN} bola, sisa ${this.save.stock.buns || 0})! Pilih 1P atau belanja Pasar`
            : 'Bola kulit habis! Belanja di Pasar (Rumah)'
        };
      }
      this.save.stock.buns -= batchN;
      d.stage = 'stretching';
      d.batchPortions = batchN;
      d.stretches = 1;
      // Bigger combined dough balls (2P/3P) need 1-2 extra tosses; Stainless Pro Lv 5+ makes stretching smoother!
      const tableBonus = (this.save.upgrades.pernak_pernik || 1) >= 5 ? 1 : 0;
      const baseStretch = Math.max(3, (this.prepTasks.veggies ? 4 : 5) - tableBonus);
      d.maxStretches = baseStretch + (batchN - 1);
      d.quality = 100;
      d.spinAngle = 0.7;
      d.displaySpinAngle = 0;
      d.displayScale = 0.30;
      this.save.hunger = Math.max(0, this.save.hunger - 0.12 * batchN);
      return { ok: true, action: 'start', batchPortions: batchN, stretches: d.stretches, max: d.maxStretches, ready: false };
    }
    if (d.stage === 'stretching') {
      d.stretches++;
      d.spinAngle += 1.65;
      this.save.hunger = Math.max(0, this.save.hunger - 0.12);
      const ready = d.stretches >= d.maxStretches;
      if (ready) {
        d.stage = 'ready';
        if (this.save.geo?.isInternational) {
          this.addCountryFame(2);
        }
      }
      return { ok: true, action: 'spin', batchPortions: d.batchPortions || 1, stretches: d.stretches, max: d.maxStretches, ready, amazedForeign: ready && !!this.save.geo?.isInternational };
    }
    if (d.stage === 'ready') {
      return this.spreadDoughToWok(0);
    }
    return { ok: false, reason: 'Kulit sudah siap' };
  }

  spreadDoughToWok(preferredSlotIdx = 0) {
    if (this.doughWork.stage !== 'ready') return { ok: false, reason: 'Banting & putar kulit di Talenan Seng dulu!' };
    const idx = 0;
    if (this.wokSlots[0].stage !== 'empty') return { ok: false, reason: 'Wajan sedang dipakai! Selesaikan goreng dulu' };
    const slot = this._emptyWokSlot(idx);
    slot.stage = 'skin';
    slot.batchPortions = Math.max(1, Math.min(3, this.doughWork.batchPortions || 1));
    slot.skinQuality = this.doughWork.quality;
    slot.temp = this.griddle.temp;
    this.wokSlots[idx] = slot;
    this.activeWokSlot = idx;
    this.doughWork = this._emptyDoughWork();
    return { ok: true, action: 'spread', slotIndex: idx, batchPortions: slot.batchPortions };
  }

  // STAGE 2: Pecahkan Telur Ayam BERAPAPUN BUTIR + Daging Sapi & Bumbu di Gelas Stainless!
  addEggToCup() {
    const cup = this.mixingCup;
    if ((this.save.stock.eggs || 0) <= 0) {
      return { ok: false, reason: 'Telur Ayam habis! Belanja di 🛒' };
    }
    this.save.stock.eggs--;
    cup.chickenEggs++;
    const totalEggs = cup.chickenEggs || 0;
    const tier = getMartabakEggTier(cup.chickenEggs, 0);
    cup.whiskProgress = Math.max(0, Math.round(cup.whiskProgress * 0.72));
    return { ok: true, kind: 'chicken', totalEggs, chickenEggs: cup.chickenEggs, duckEggs: 0, tier };
  }

  // Portion scale = max(active dough batchPortions, floor(eggs / 2)) so 2P/3P batches ALWAYS consume >= 2x/3x beef & veggies while 3T Spesial stays high-margin!
  getCupPortionScale(cup = null, batchPortions = null) {
    const c = cup || this.mixingCup;
    const total = Math.max(1, (c?.chickenEggs || 0) + (c?.duckEggs || 0));
    const bp = batchPortions ?? (this.wokSlots?.[0]?.stage === 'skin'
      ? (this.wokSlots[0].batchPortions || 1)
      : (this.doughWork?.stage !== 'empty' ? (this.doughWork.batchPortions || 1) : (this.selectedBatchSize || 1)));
    return Math.max(1, bp, Math.floor(total / 2));
  }

  addIngredientToCupOrBox(item) {
    if (!item) return { ok: false, reason: 'Bahan tidak valid' };
    const sk = item.stockKey;

    // Pelengkap Packing Dus (Acar Timun, Kecap Manis, Saus Sambal) — 1x tekan saja (anti dobel/rugi), stok dikurangi sesuai jumlah dus saat kemas!
    if (item.kind === 'box_side') {
      if (this.cutBoard.stage === 'sliced' || this.cutBoard.stage === 'boxed') {
        if (item.id === 'acar_timun' && this.cutBoard.hasAcar) return { ok: false, reason: '🥒 Acar sudah masuk dus!' };
        if (item.id === 'kecap_manis' && this.cutBoard.hasKecap) return { ok: false, reason: '🍯 Kecap sudah masuk dus!' };
        if (item.id === 'sambal_cabai' && this.cutBoard.hasSambal) return { ok: false, reason: '🌶️ Sambal sudah masuk dus!' };
        const needQty = Math.max(1, this.cutBoard.splitCount || 1);
        // Guard shared stockKey reservation (kecap_manis & sambal_cabai both deduct from 'spices' at stageCutBoardBoxes!)
        let alreadyReserved = 0;
        if (sk === 'spices') {
          if (this.cutBoard.hasKecap) alreadyReserved += needQty;
          if (this.cutBoard.hasSambal) alreadyReserved += needQty;
        } else if (sk === 'veggies') {
          if (this.cutBoard.hasAcar) alreadyReserved += needQty;
        }
        if ((this.save.stock[sk] || 0) < alreadyReserved + needQty) {
          return { ok: false, reason: `${item.name} kurang (butuh ${alreadyReserved + needQty}, sisa ${this.save.stock[sk] || 0})!` };
        }
        if (item.id === 'acar_timun') this.cutBoard.hasAcar = true;
        else if (item.id === 'kecap_manis') this.cutBoard.hasKecap = true;
        else if (item.id === 'sambal_cabai') this.cutBoard.hasSambal = true;
        return { ok: true, target: 'box', label: `+${item.short} (${needQty} dus) ✓` };
      }
      return { ok: false, reason: 'Potong & packing ke Dus dulu baru kasih Acar/Kecap/Sambal!' };
    }

    // Baris 1 (Daging Sapi, Bawang Goreng, Daun Bawang, Rawit) — 1x tekan saja (anti dobel/rugi!), stok otomatis menyesuaikan ukuran porsi saat tuang!
    const cup = this.mixingCup;
    if (item.meatKey || item.id === 'daging_sapi') {
      if (cup.meatType === 'beef') {
        return { ok: false, reason: '🥩 Daging Sapi sudah masuk! (Otomatis menyesuaikan porsi)' };
      }
      if ((this.save.stock.beef || 0) <= 0) return { ok: false, reason: 'Daging Sapi habis! Belanja di Pasar (Rumah)' };
      cup.meatType = 'beef';
      cup.whiskProgress = Math.max(0, Math.round(cup.whiskProgress * 0.78));
      return { ok: true, target: 'cup', label: '+🥩 Daging Sapi ✓' };
    }

    if (item.id === 'bawang_goreng' && cup.hasFriedOnion) return { ok: false, reason: '🧅 Bawang Goreng sudah masuk!' };
    if (item.id === 'daun_bawang' && cup.hasScallion) return { ok: false, reason: '🥬 Daun Bawang sudah masuk!' };
    if (item.id === 'cabai_rawit' && cup.hasChili) return { ok: false, reason: '🌶️ Rawit sudah masuk!' };
    if ((this.save.stock[sk] || 0) <= 0) return { ok: false, reason: `${item.name} habis! Belanja di Pasar (Rumah)` };

    if (item.id === 'bawang_goreng') cup.hasFriedOnion = true;
    else if (item.id === 'daun_bawang') cup.hasScallion = true;
    else if (item.id === 'cabai_rawit') cup.hasChili = true;
    cup.whiskProgress = Math.max(0, Math.round(cup.whiskProgress * 0.82));
    return { ok: true, target: 'cup', label: `+${item.short} ✓` };
  }

  whiskMixingCup() {
    const cup = this.mixingCup;
    const totalEggs = (cup.chickenEggs || 0) + (cup.duckEggs || 0);
    if (totalEggs <= 0) return { ok: false, reason: 'Pecahkan +🥚 Telur Ayam dulu!' };
    if (!cup.meatType) return { ok: false, reason: 'Tambahkan 🥩 Daging Sapi di baris depan dulu!' };

    if (cup.whiskProgress >= 100) {
      return this.pourCupToWok(0);
    }
    cup.whiskCount++;
    const baseStep = totalEggs >= 8 ? 22 : totalEggs >= 5 ? 27 : 34;
    // Prep Task #2 (Rajang Daun Bawang di Rumah): kocok gelas +20% lebih cepat!
    const step = this.prepTasks?.broth ? Math.round(baseStep * 1.22) : baseStep;
    cup.whiskProgress = Math.min(100, cup.whiskProgress + step);
    this.save.hunger = Math.max(0, this.save.hunger - 0.08);
    return { ok: true, action: 'whisk', progress: cup.whiskProgress, ready: cup.whiskProgress >= 100, totalEggs };
  }

  // STAGE 3: Tuang Kocokan Telur (Berapapun!) & Daging Sapi ke Kulit Tipis di Wajan Kanan!
  // Auto-deducts exact scaled Beef & Veggies matching portion size (1-2T=1x, 3-4T=2x, 5-6T=3x)!
  pourCupToWok(preferredSlotIdx = 0) {
    const cup = this.mixingCup;
    const totalEggs = (cup.chickenEggs || 0) + (cup.duckEggs || 0);
    if (totalEggs <= 0 || !cup.meatType) return { ok: false, reason: 'Isi telur & daging sapi di Gelas dulu!' };
    if (cup.whiskProgress < 95) return { ok: false, reason: `Kocok gelas dulu (${cup.whiskProgress}%)!` };

    const slot = this.wokSlots[0];
    if (!slot || slot.stage !== 'skin') return { ok: false, reason: 'Bentangkan kulit tipis ke Wajan Kanan dulu!' };

    const batchN = Math.max(1, Math.min(3, slot.batchPortions || 1));
    if (totalEggs < batchN) {
      return {
        ok: false,
        reason: `Kulit ${batchN} Porsi butuh minimal ${batchN} telur (1/porsi)! Tambah +🥚 Telur lagi`
      };
    }

    const scale = this.getCupPortionScale(cup, batchN);
    if ((this.save.stock.beef || 0) < scale) {
      return { ok: false, reason: `🥩 Daging Sapi kurang untuk ${batchN} Porsi / ${totalEggs}T (butuh ${scale}, sisa ${this.save.stock.beef || 0})!` };
    }
    // DYNAMIC REAL-WORLD COOKING OIL PHYSICS:
    // Pouring batter does NOT instantly deduct oil! Instead, wokOilPct drains CONTINUOUSLY every second
    // via thermal evaporation (even on an empty hot wok!) + active dough absorption while frying!
    // We only block pouring onto a bone-dry scorching iron wok (< 8% oil).
    const curWokOil = this.save.wokOilPct ?? 82;
    if (curWokOil < 8) {
      return {
        ok: false,
        reason: (this.save.stock.oil || 0) > 0
          ? `🛢️ Wajan kering (${Math.round(curWokOil)}%)! Ketuk bar 🛢️ Minyak di bawah untuk tuang minyak dulu!`
          : '🛢️ Wajan kering & stok Minyak Goreng habis! Beli di Warung (🏪) / Pasar!'
      };
    }

    const vegCount = (cup.hasScallion ? 1 : 0) + (cup.hasFriedOnion ? 1 : 0) + (cup.hasChili ? 1 : 0);
    if (vegCount > 0) {
      this.save.stock.veggies = Math.max(0, (this.save.stock.veggies || 0) - vegCount * scale);
    }
    this.save.stock.beef -= scale;

    slot.stage = 'filled';
    slot.meatType = 'beef';
    slot.chickenEggs = cup.chickenEggs;
    slot.duckEggs = cup.duckEggs;
    slot.hasScallion = cup.hasScallion;
    slot.hasFriedOnion = cup.hasFriedOnion;
    slot.hasChili = cup.hasChili;
    slot.batchPortions = batchN;
    slot.portionScale = scale;
    slot.folds = 0;
    slot.foldProgress = [0, 0, 0, 0];
    slot.foldTarget = [0, 0, 0, 0];
    slot.pourAnim = 0.01;
    slot.extraCost = this.getMartabakExtraCost(cup);
    this.activeWokSlot = 0;
    this.mixingCup = this._emptyMixingCup();
    this.save.hygiene = Math.max(0, this.save.hygiene - 0.35 * batchN);
    return { ok: true, action: 'pour', slotIndex: 0, meatType: 'beef', totalEggs, batchPortions: batchN, portionScale: scale, wokOilPct: Math.round(curWokOil), tier: getMartabakEggTier(slot.chickenEggs, slot.duckEggs) };
  }

  // STAGE 4 & 5: Interaksi 1 Wajan Datar Kanan (Lipat 4 Sisi SMOOTH -> Siram Minyak -> Balik 3D -> Angkat!)
  interactWokSlot(slotIdx = 0) {
    const slot = this.wokSlots[0];
    if (!slot) return { ok: false, reason: 'Wajan tidak valid' };
    this.activeWokSlot = 0;

    if (slot.stage === 'empty') {
      if (this.doughWork.stage === 'ready') return this.spreadDoughToWok(0);
      return { ok: false, reason: 'Putar kulit di Talenan Seng tengah dulu!' };
    }
    if (slot.stage === 'skin') {
      if (this.mixingCup.whiskProgress >= 95 && this.mixingCup.meatType) return this.pourCupToWok(0);
      return { ok: false, reason: 'Kocok telur+daging sapi di Gelas lalu tuang ke Wajan!' };
    }
    if (slot.stage === 'filled') {
      if (slot.folds >= 4) {
        return { ok: true, action: 'folding_wait', slotIndex: 0, folds: 4, done: false };
      }
      const foldIdx = slot.folds;
      slot.foldTarget[foldIdx] = 1;
      slot.folds++;
      const done = slot.folds >= 4;
      // Transition to frying1 happens smoothly once the 4th flap finishes animating in update(dt)!
      return { ok: true, action: 'fold', slotIndex: 0, foldIdx, folds: slot.folds, done };
    }
    if (slot.stage === 'frying1') {
      if (slot.side1Cook >= 78) {
        slot.stage = 'frying2';
        slot.side2Cook = 5;
        slot.flipAnim = 0.01;
        return { ok: true, action: 'flip', slotIndex: 0 };
      }
      if (this.griddle.temp < 92) {
        return { ok: false, reason: 'Minyak dingin (<92°C)! Nyalakan api kompor LPG!' };
      }
      // Cooking speed is strictly controlled by actual wok oil temperature (even on residual heat when stove is OFF!)
      slot.oilWave = 0.65;
      return { ok: true, action: 'wait_cook', slotIndex: 0, cook: Math.round(slot.side1Cook), oilTemp: Math.round(this.griddle.temp), flameLevel: this.griddle.flameLevel };
    }
    if (slot.stage === 'frying2') {
      if (slot.side2Cook >= 78) {
        return this.liftFromWokToBoard(0);
      }
      if (this.griddle.temp < 92) {
        return { ok: false, reason: 'Minyak dingin (<92°C)! Nyalakan api kompor LPG!' };
      }
      slot.oilWave = 0.65;
      return { ok: true, action: 'wait_cook', slotIndex: 0, cook: Math.round(slot.side2Cook), oilTemp: Math.round(this.griddle.temp), flameLevel: this.griddle.flameLevel };
    }
    if (slot.stage === 'burnt') {
      this.wokSlots[0] = this._emptyWokSlot(0);
      return { ok: true, action: 'discard_burnt', slotIndex: 0 };
    }
    return { ok: false, reason: 'Tunggu matang' };
  }

  // STAGE 6: Angkat Martabak Matang ke Talenan Potong Kape (Otomatis deteksi jika bisa dibagi jadi 2-3 porsi!)
  liftFromWokToBoard(slotIdx = 0) {
    const slot = this.wokSlots[0];
    if (!slot || slot.stage !== 'frying2' || slot.side2Cook < 78) {
      return { ok: false, reason: 'Belum matang sempurna!' };
    }
    if (this.cutBoard.stage !== 'none') {
      return { ok: false, reason: 'Talenan masih dipakai! Potong & masuk dus dulu' };
    }
    const tier = getMartabakEggTier(slot.chickenEggs, slot.duckEggs);
    let q = 84;
    if (slot.side1Cook >= 82 && slot.side1Cook <= 122) q += 6;
    if (slot.side2Cook >= 82 && slot.side2Cook <= 122) q += 6;
    if (slot.hasScallion) q += 4;
    if (slot.hasFriedOnion) q += 4;
    if (this.prepTasks?.chili) q += 4; // Prep Task #3 (Siapkan Bawang Goreng renyah di Rumah)
    q += Math.min(9, (this.save.ownedRecipes?.length || 0) * 3); // Resep Rahasia bonus kualitas!
    if (slot.oilBasted1 > 0 || slot.oilBasted2 > 0) q += 4;
    if ((this.save.wokOilPct ?? 82) >= 35 && (this.save.hygiene ?? 90) >= 55) q += 5;
    else if ((this.save.wokOilPct ?? 82) < 12) q -= 12;
    else if ((this.save.wokOilPct ?? 82) < 20) q -= 6;
    if (tier.total === 1) q -= 6;
    else if (tier.total >= 3) q += Math.min(8, tier.total * 2);

    // 100% Logical Splitting:
    // - 1 Kulit (1P) ALWAYS yields 1 Dus (even if 6-egg Sultan!)
    // - 2 Kulit (2P) ALWAYS yields 2 Dus (sliced right down the middle!)
    // - 3 Kulit (3P) ALWAYS yields 3 Dus (sliced cleanly into 3 equal portions!)
    const batchN = Math.max(1, Math.min(3, slot.batchPortions || 1));
    const maxCuts = 2 + batchN; // 1P=3 chops, 2P=4 chops, 3P=5 chops
    const isArtisanPerfect = slot.side1Cook >= 82 && slot.side1Cook <= 112 && slot.side2Cook >= 82 && slot.side2Cook <= 112;

    this.cutBoard = {
      stage: 'cooked',
      meatType: 'beef',
      chickenEggs: slot.chickenEggs,
      duckEggs: 0,
      hasScallion: !!slot.hasScallion,
      hasFriedOnion: !!slot.hasFriedOnion,
      hasChili: !!slot.hasChili,
      menuId: slot.menuId || null,
      menuName: slot.menuName || null,
      sizeId: slot.sizeId || 'reguler',
      batchSpecs: Array.isArray(slot.batchSpecs) ? slot.batchSpecs.map((s) => ({ ...s })) : null,
      isArtisanPerfect,
      extraCost: slot.extraCost || 0,
      quality: Math.max(60, Math.min(100, q)),
      serveTemp: Math.round(Math.max(85, this.griddle.temp * 0.65)),
      cuts: 0,
      maxCuts,
      splitCount: batchN,
      maxSplit: batchN,
      hasAcar: false,
      hasKecap: false,
      hasSambal: false,
      deliverAnim: 0,
      deliverTargetCustomerId: null
    };
    this.wokSlots[0] = this._emptyWokSlot(0);
    this.save.hygiene = Math.max(0, this.save.hygiene - 0.35);
    return { ok: true, action: 'lift', slotIndex: 0, meatType: 'beef', tier, splitCount: batchN, maxSplit: batchN, maxCuts };
  }

  cycleCutBoardSplit() {
    const cb = this.cutBoard;
    return {
      ok: false,
      reason: `Jumlah porsi (${cb.splitCount || 1} Dus) sudah sesuai jumlah kulit (${cb.splitCount || 1}P) saat buat adonan!`
    };
  }

  sliceCutBoard() {
    const cb = this.cutBoard;
    if (cb.stage !== 'cooked') return { ok: false, reason: 'Angkat Martabak matang ke talenan dulu!' };
    const needCuts = cb.maxCuts || (2 + (cb.splitCount || 1));
    cb.cuts++;
    this.save.hunger = Math.max(0, this.save.hunger - 0.08);
    const done = cb.cuts >= needCuts;
    if (done) cb.stage = 'sliced';
    return { ok: true, cuts: cb.cuts, maxCuts: needCuts, done, splitCount: cb.splitCount || 1 };
  }

  // STAGE 7: Masukkan Potongan Martabak ke Dus Batik (1P=1 dus, 2P=2 dus, 3P=3 dus sesuai jumlah kulit!)
  boxCutBoard() {
    const cb = this.cutBoard;
    const needCuts = cb.maxCuts || (2 + (cb.splitCount || 1));
    if (cb.stage === 'cooked') return { ok: false, reason: `Potong kotak dulu (${cb.cuts}/${needCuts})!` };
    if (cb.stage !== 'sliced') return { ok: false, reason: 'Belum ada Martabak potong di talenan!' };
    const count = Math.max(1, cb.splitCount || 1);
    if ((this.save.stock.wrappers || 0) < count) {
      return { ok: false, reason: `Dus Martabak kurang (butuh ${count}, sisa ${this.save.stock.wrappers || 0})!` };
    }
    this.save.stock.wrappers -= count;
    cb.stage = 'boxed';
    return { ok: true, meatType: 'beef', splitCount: count, hasAcar: cb.hasAcar, hasKecap: cb.hasKecap, hasSambal: cb.hasSambal };
  }

  // Move boxed Martabak(s) into the holding tray (stagedBoxes) — ONLY deliver when ALL ordered boxes for front customer are ready!
  stageCutBoardBoxes() {
    const cb = this.cutBoard;
    if (cb.stage !== 'boxed') return { ok: false, reason: 'Masukkan Martabak ke Dus dulu!' };
    const n = Math.max(1, cb.splitCount || 1);

    // Deduct packing box condiments cleanly once, scaled by number of split boxes!
    if (cb.hasAcar) this.save.stock.veggies = Math.max(0, (this.save.stock.veggies || 0) - n);
    if (cb.hasKecap) this.save.stock.spices = Math.max(0, (this.save.stock.spices || 0) - n);
    if (cb.hasSambal) this.save.stock.spices = Math.max(0, (this.save.stock.spices || 0) - n);

    const baseEggs = Math.max(1, Math.floor((cb.chickenEggs || 2) / n));
    const remEggs = Math.max(0, (cb.chickenEggs || 2) - baseEggs * n);

    const front = this.getFrontCustomer();
    const createdBoxes = [];
    const specs = Array.isArray(cb.batchSpecs) && cb.batchSpecs.length === n ? cb.batchSpecs : null;
    for (let i = 0; i < n; i++) {
      const sp = specs ? specs[i] : null;
      const boxEggs = sp ? sp.eggs : (baseEggs + (i < remEggs ? 1 : 0));
      const boxObj = {
        meatType: 'beef',
        menuId: sp ? sp.menuId : (cb.menuId || null),
        menuName: sp ? sp.menuName : (cb.menuName || null),
        sizeId: sp ? sp.sizeId : (cb.sizeId || 'reguler'),
        chickenEggs: boxEggs,
        duckEggs: 0,
        hasScallion: !!cb.hasScallion,
        hasFriedOnion: !!cb.hasFriedOnion,
        hasChili: !!cb.hasChili,
        hasAcar: !!cb.hasAcar,
        hasKecap: !!cb.hasKecap,
        hasSambal: !!cb.hasSambal,
        quality: cb.quality || 90,
        serveTemp: cb.serveTemp || 92,
        isArtisanPerfect: !!cb.isArtisanPerfect,
        extraCost: this.getMartabakExtraCost({ chickenEggs: boxEggs, duckEggs: 0 }),
        matchedItemIdx: -1
      };
      // Match to best unfulfilled item in front customer's order!
      if (front && Array.isArray(front.order?.items)) {
        const bestIdx = this._findBestUnfulfilledItemIndex(front.order.items, boxObj);
        if (bestIdx >= 0) {
          front.order.items[bestIdx].fulfilled = true;
          boxObj.matchedItemIdx = bestIdx;
        }
        this._syncCustomerOrderSummary(front);
      }
      this.stagedBoxes.push(boxObj);
      createdBoxes.push(boxObj);
    }

    this.cutBoard = this._emptyCutBoard();
    const wanted = front ? front.qtyWanted : 1;
    const readyCount = this.stagedBoxes.length;
    const canDeliverAll = !!front && readyCount >= wanted;
    if (canDeliverAll && front) {
      front.visitPhase = 'collecting';
    }
    this.persist();
    return { ok: true, createdCount: n, readyCount, wanted, canDeliverAll, createdBoxes };
  }

  _findBestUnfulfilledItemIndex(items, boxObj) {
    let bestIdx = -1;
    let bestPenalty = Infinity;
    for (let i = 0; i < items.length; i++) {
      if (items[i].fulfilled) continue;
      const ev = this.evaluateOrderMatch(items[i], boxObj);
      if (ev.penalty < bestPenalty) {
        bestPenalty = ev.penalty;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  canDeliverCompleteOrder() {
    const front = this.getFrontCustomer();
    if (!front) return false;
    const pendingBoxCount = this.cutBoard.stage === 'boxed' ? Math.max(1, this.cutBoard.splitCount || 1) : 0;
    return (this.stagedBoxes.length + pendingBoxCount) >= front.qtyWanted;
  }

  startCompleteOrderDelivery() {
    const front = this.getFrontCustomer();
    if (!front) return { ok: false, reason: 'Belum ada pembeli!' };
    // If a finished box is still sitting on cutBoard, stage it first!
    if (this.cutBoard.stage === 'boxed') {
      this.stageCutBoardBoxes();
    }
    if (this.stagedBoxes.length < front.qtyWanted) {
      return {
        ok: false,
        held: true,
        readyCount: this.stagedBoxes.length,
        wanted: front.qtyWanted,
        reason: `⏳ Disimpan dulu (${this.stagedBoxes.length}/${front.qtyWanted} dus)! Selesaikan semua pesanan sebelum diberikan.`
      };
    }
    if (this.deliverBundle) return { ok: false, reason: 'Sedang menyerahkan pesanan...' };
    const bundleBoxes = this.stagedBoxes.splice(0, front.qtyWanted);
    front.visitPhase = 'collecting';
    this.deliverBundle = {
      customerId: front.id,
      boxes: bundleBoxes,
      anim: 0
    };
    return { ok: true, count: bundleBoxes.length, customer: front };
  }

  // Waiting Chairs management (scales queue capacity from 3 up to MAX 7 seated customers at Paviliun VIP!)
  getActiveChairObj() {
    return WAITING_CHAIRS.find((c) => c.id === (this.save.chairTier || 'none')) || WAITING_CHAIRS[0];
  }

  getMaxQueueCapacity() {
    const ch = this.getActiveChairObj();
    return Math.min(7, Math.max(3, ch?.maxQueue || (ch?.seats ? ch.seats + 1 : 3)));
  }

  getShiftNetProfit() {
    if (!this.shiftStats) return 0;
    const rev = (this.shiftStats.cashSales || 0) + (this.shiftStats.danaSales || 0);
    return rev - (this.shiftStats.estimatedHpp || 0);
  }

  buyWaitingChair(chairId) {
    const ch = WAITING_CHAIRS.find((c) => c.id === chairId);
    if (!ch) return { ok: false, reason: 'Kursi tidak ditemukan' };
    if ((this.save.ownedChairs || []).includes(chairId)) {
      this.save.chairTier = chairId;
      this.persist();
      return { ok: true, equipped: true, chair: ch };
    }
    const cost = this.getScaledCost(ch.price, 'property');
    if (cost > 0 && !this.spendMoney(cost, true, `Beli ${ch.name}`)) {
      return { ok: false, reason: `Tunai kurang (${this.fmt(cost)})` };
    }
    if (!this.save.ownedChairs) this.save.ownedChairs = ['none'];
    this.save.ownedChairs.push(chairId);
    this.save.chairTier = chairId;
    this.persist();
    return { ok: true, equipped: false, chair: ch, cost };
  }

  _resyncStagedBoxesToFront() {
    if (!Array.isArray(this.stagedBoxes) || this.stagedBoxes.length === 0) return;
    const front = this.getFrontCustomer();
    if (!front || !Array.isArray(front.order?.items)) {
      for (const box of this.stagedBoxes) box.matchedItemIdx = -1;
      return;
    }
    for (const it of front.order.items) it.fulfilled = false;
    for (const box of this.stagedBoxes) {
      box.matchedItemIdx = -1;
      const bestIdx = this._findBestUnfulfilledItemIndex(front.order.items, box);
      if (bestIdx >= 0) {
        front.order.items[bestIdx].fulfilled = true;
        box.matchedItemIdx = bestIdx;
      }
    }
    this._syncCustomerOrderSummary(front);
    if (this.stagedBoxes.length >= front.qtyWanted && !front.isHomeDelivery) {
      front.visitPhase = 'collecting';
    }
  }

  discardWorkstation() {
    if (this.autoPrep) {
      this.autoPrep = null;
      this.doughWork = this._emptyDoughWork();
      this.mixingCup = this._emptyMixingCup();
      if (this.wokSlots[0]?.stage === 'skin') this.wokSlots[0] = this._emptyWokSlot(0);
      return { ok: true, msg: 'Racikan dibatalkan' };
    }
    if (this.cutBoard.stage !== 'none') {
      this.cutBoard = this._emptyCutBoard();
      return { ok: true, msg: 'Talenan dikosongkan' };
    }
    const burntIdx = this.wokSlots.findIndex((s) => s.stage === 'burnt');
    if (burntIdx >= 0) {
      this.wokSlots[burntIdx] = this._emptyWokSlot(burntIdx);
      return { ok: true, msg: 'Martabak gosong dibuang dari wajan' };
    }
    const cup = this.mixingCup;
    if (cup.chickenEggs > 0 || cup.duckEggs > 0 || cup.meatType) {
      this.mixingCup = this._emptyMixingCup();
      return { ok: true, msg: 'Gelas kocokan dikosongkan' };
    }
    if (this.doughWork.stage !== 'empty') {
      this.doughWork = this._emptyDoughWork();
      return { ok: true, msg: 'Adonan kulit dibuang' };
    }
    const activeSlot = this.wokSlots[0];
    if (activeSlot && activeSlot.stage !== 'empty') {
      this.wokSlots[0] = this._emptyWokSlot(0);
      return { ok: true, msg: 'Wajan dikosongkan' };
    }
    if (this.stagedBoxes.length > 0) {
      const n = this.stagedBoxes.length;
      this.stagedBoxes = [];
      const front = this.getFrontCustomer();
      if (front && Array.isArray(front.order?.items)) {
        for (const it of front.order.items) it.fulfilled = false;
        this._syncCustomerOrderSummary(front);
        if (front.visitPhase === 'collecting') front.visitPhase = 'waiting_standing';
      }
      this.persist();
      return { ok: true, msg: `${n} dus simpanan dibuang` };
    }
    return { ok: false, msg: 'Meja sudah bersih' };
  }

  // Exact transparent selling price = exact Menu Price + paid Extras only!
  estimateCurrentPortionPrice(meatOrHasBeef, hasChicken = false, seasonings = [], extras = []) {
    let variant = 'beef';
    if (typeof meatOrHasBeef === 'string') variant = meatOrHasBeef;
    else variant = meatOrHasBeef ? 'beef' : 'chicken';
    return this.getBaseMenuPrice(variant) + this.getExtraToppingsCost(seasonings, extras);
  }

  getExtraToppingsCost(seasonings = [], extras = []) {
    let extraCost = 0;
    const counted = new Set();
    for (const id of [...seasonings, ...extras]) {
      if (counted.has(id)) continue;
      counted.add(id);
      const ing = INGREDIENT_BY_ID[id];
      if (ing && ing.priceBonus) extraCost += this.getScaledCost(ing.priceBonus, 'local');
    }
    return extraCost;
  }

  // Clean the hot aluminum griddle (Hygiene)
  cleanGriddle() {
    if (this.save.hygiene >= 99) return false;
    this.save.hygiene = Math.min(100, this.save.hygiene + 38);
    this.save.hunger = Math.max(0, this.save.hunger - 1.2);
    this.persist();
    return true;
  }

  // Realistic 24-hour demand curve synced to real-time WIB & active calendar events!
  getHourlyDemandMult() {
    const h = this.getCurrentHour();
    let base = 0.80;
    if (h >= 18.5 && h <= 22.5) base = 1.55; // Prime time street food malam
    else if (h >= 11.5 && h <= 14.3) base = 1.32; // Puncak makan siang
    else if (h >= 15.0 && h < 18.5) base = 1.20; // Sore pulang kerja
    else if (h >= 6.5 && h <= 10.5) base = 1.02; // Sarapan pagi
    else if (h >= 22.5 || h < 2.0) base = 0.82; // Malam larut
    else base = 0.62; // Subuh dini hari
    return base * this.rt.events.crowdMult * this.getPriceDemandFactor();
  }

  _getOrderTierName(eggCount) {
    const n = Math.max(1, Math.round(eggCount || 2));
    if (n <= 1) return 'Mini';
    if (n === 2) return 'Reguler';
    if (n === 3) return 'Spesial';
    if (n === 4) return 'Istimewa';
    return 'Jumbo';
  }

  _generateSingleOrderItem(isRegular = false, forceDifferentFrom = null) {
    // PEMBELI PESAN 100% SESUAI DAFTAR MENU AKTIF KITA (BUKAN REQUEST ACAK)!
    const actives = this.getActiveMenus();
    let pool = actives;
    if (forceDifferentFrom && actives.length > 1) {
      const diff = actives.filter((m) => m.id !== forceDifferentFrom.menuId);
      if (diff.length) pool = diff;
    }
    // Weight selection naturally by price fairness & slight regular-customer affinity for richer menus
    const weights = pool.map((m) => {
      const fair = Math.max(1000, this.getMenuItemFairPrice(m));
      const ratio = (m.priceIdr || fair) / fair;
      let w = ratio <= 0.9 ? 1.5 : ratio <= 1.1 ? 1.15 : ratio <= 1.3 ? 0.65 : 0.30;
      if (isRegular && m.eggs >= 3) w *= 1.25;
      return Math.max(0.15, w);
    });
    const totalW = weights.reduce((s, x) => s + x, 0);
    let r = Math.random() * totalW;
    let picked = pool[0];
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) { picked = pool[i]; break; }
    }
    const sz = this.getMenuItemSize(picked);
    const eggCount = picked.eggs || 2;
    return {
      menuId: picked.id,
      menuName: picked.name,
      menuPriceIdr: picked.priceIdr,
      sizeId: sz.id,
      sizeName: sz.short,
      eggKind: 'chicken',
      eggCount,
      tierName: picked.name,
      eggLabel: `${picked.name} (${eggCount}T)`,
      cupText: `${picked.name} (🥚${eggCount}T • ${sz.short})`,
      boxText: `${this.fmt(picked.priceIdr)} • Racikan Original`,
      shortText: `${picked.name} (${eggCount}T)`,
      fulfilled: false
    };
  }

  _generateCustomerOrder(qtyWanted = 1, isRegular = false, isOjol = false) {
    const qty = Math.max(1, Math.min(3, qtyWanted || 1));
    const items = [];
    const first = this._generateSingleOrderItem(isRegular, null);
    const isSameSpec = qty === 1 || Math.random() < 0.62;
    items.push(first);
    for (let i = 1; i < qty; i++) {
      if (isSameSpec) {
        items.push({ ...first, fulfilled: false });
      } else {
        items.push(this._generateSingleOrderItem(isRegular, first));
      }
    }
    return {
      ...first,
      items,
      isSameSpec
    };
  }

  _syncCustomerOrderSummary(customer) {
    if (!customer || !customer.order || !Array.isArray(customer.order.items)) return;
    const nextItem = customer.order.items.find((it) => !it.fulfilled) || customer.order.items[0];
    if (!nextItem) return;
    customer.order.menuId = nextItem.menuId;
    customer.order.menuName = nextItem.menuName || nextItem.tierName;
    customer.order.menuPriceIdr = nextItem.menuPriceIdr;
    customer.order.sizeId = nextItem.sizeId || 'reguler';
    customer.order.sizeName = nextItem.sizeName || 'Reg';
    customer.order.eggKind = 'chicken';
    customer.order.eggCount = nextItem.eggCount;
    customer.order.tierName = nextItem.tierName || nextItem.menuName || this._getOrderTierName(nextItem.eggCount);
    customer.order.eggLabel = nextItem.eggLabel;
    customer.order.cupText = nextItem.cupText;
    customer.order.boxText = nextItem.boxText || 'Racikan Original Gerobak';
    customer.order.shortText = nextItem.shortText;
  }

  // Returns the NEXT unmade order item for multitasking prep while wok is currently frying!
  getNextPrepTarget() {
    const activeCusts = this.customers.filter((c) => !c.leaving);
    if (!activeCusts.length) return null;
    const front = activeCusts[0];
    const unfulfilledFront = (front.order?.items || []).filter((it) => !it.fulfilled);
    const wokBusy = this.wokSlots[0] && ['filled', 'frying1', 'frying2'].includes(this.wokSlots[0].stage);
    const wokPortions = wokBusy ? Math.max(1, this.wokSlots[0].batchPortions || 1) : 0;
    const boardBusy = this.cutBoard.stage !== 'none' ? Math.max(1, this.cutBoard.splitCount || 1) : 0;
    const inFlight = wokPortions + boardBusy;
    if (inFlight < unfulfilledFront.length) {
      return { customer: front, item: unfulfilledFront[inFlight], isNextCustomer: false, index: inFlight + 1, total: front.qtyWanted };
    }
    if (activeCusts.length >= 2) {
      const nextC = activeCusts[1];
      const nextItem = (nextC.order?.items || []).find((it) => !it.fulfilled) || nextC.order;
      if (nextItem) return { customer: nextC, item: nextItem, isNextCustomer: true, index: 1, total: nextC.qtyWanted };
    }
    return unfulfilledFront[0] ? { customer: front, item: unfulfilledFront[0], isNextCustomer: false, index: 1, total: front.qtyWanted } : null;
  }

  // NO REQUEST INGREDIENTS:
  // Only egg count / menu tier (Reguler 2T, Spesial 3T, Istimewa 4T, Jumbo 5T) is checked!
  // Using our own original ingredients (Bawang Goreng, Daun Bawang, Rawit) & complimentary packing (Acar, Kecap, Sambal) ONLY adds bonus quality/rating!
  evaluateOrderMatch(order, cb) {
    if (!order || !cb) return { exactMatch: true, packedMatch: true, penalty: 0, recipeBonus: 0, note: '' };
    const totalEggs = (cb.chickenEggs || 0) + (cb.duckEggs || 0);
    const wantedEggs = order.eggCount || 2;
    const tierName = order.tierName || this._getOrderTierName(wantedEggs);

    let penalty = 0;
    let note = '🎯 Pas Pesanan!';
    if (totalEggs < wantedEggs) {
      penalty = Math.min(0.65, (wantedEggs - totalEggs) * 0.28);
      note = `Pesan ${tierName} (${wantedEggs}T), dapat ${totalEggs}T`;
    } else if (order.menuId && cb.menuId && order.menuId !== cb.menuId) {
      // Soft tie-breaker for mixed orders so exact menuId boxes pair with their exact ordered item first!
      penalty = 0.02;
    }

    // Original signature recipe bonus (zero penalty if omitted — pure reward for authentic craft!)
    let recipeBonus = 0;
    if (cb.hasScallion) recipeBonus += 0.05;
    if (cb.hasFriedOnion) recipeBonus += 0.05;
    if (cb.hasAcar) recipeBonus += 0.04;
    if (cb.hasKecap || cb.hasSambal) recipeBonus += 0.04;

    return {
      exactMatch: totalEggs >= wantedEggs,
      packedMatch: !!(cb.hasKecap || cb.hasSambal || cb.hasAcar),
      penalty,
      recipeBonus,
      note
    };
  }

  spawnCustomer(channel = 'walkin') {
    if (this.customers.length >= this.getMaxQueueCapacity()) return;
    const canOnline = this.save.dataGb > 0.05;
    const wantedVariant = 'beef';

    if (channel === 'ojol') {
      const qtyWanted = Math.random() < 0.50 ? 1 : (Math.random() < 0.85 ? 2 : 3);
      const platform = OJOL_PLATFORMS[Math.floor(Math.random() * OJOL_PLATFORMS.length)];
      const skins = ['#d5a179', '#c9956e', '#c48f68', '#dfb08c'];
      const order = this._generateCustomerOrder(qtyWanted, false, true);
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: true,
        isHomeDelivery: false,
        isRegular: false,
        wantedVariant,
        order,
        matchedCount: 0,
        platform,
        style: {
          name: platform.brand,
          jacket: platform.jacket,
          jacketAccent: platform.jacketAccent,
          shirt: '#18181b',
          hair: '#141212',
          skin: skins[Math.floor(Math.random() * skins.length)],
          hat: 'helmet',
          helmetColor: platform.helmet,
          helmetStripe: platform.helmetStripe,
          bagColor: platform.bagColor,
          glasses: Math.random() < 0.25
        },
        qtyWanted,
        qtyReceived: 0,
        pendingTotal: 0,
        isQRIS: true,
        waitTime: 0,
        slotIndex: this.customers.length,
        visitPhase: 'ordering', // ordering -> waiting_seated / waiting_standing -> collecting
        orderTimer: 2.0,
        seatSlot: -1,
        visualX: 1.15,
        bagBounce: 0,
        mood: 'happy',
        leaving: false,
        leaveTimer: 0
      });
    } else if (channel === 'home_delivery') {
      // Online Home-Delivery Order (Antar langsung ke rumah pembeli oleh Karyawan pakai Motor — 0% komisi Ojol + Ongkir!)
      const biome = resolveStreetBiome(this.save.geo, this.rt.month, this.weather);
      const pool = REGIONAL_CUSTOMER_STYLES[biome.style] || CUSTOMER_STYLES;
      const style = pool[Math.floor(Math.random() * pool.length)];
      const qtyWanted = Math.random() < 0.48 ? 1 : (Math.random() < 0.84 ? 2 : 3);
      const order = this._generateCustomerOrder(qtyWanted, false, true);
      const deliveryKm = Number((1.4 + Math.random() * 3.8).toFixed(1));
      const deliveryFee = this.getScaledCost(Math.round(5000 + deliveryKm * 1500), 'local');
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: false,
        isHomeDelivery: true,
        deliveryKm,
        deliveryFee,
        isRegular: false,
        wantedVariant,
        order,
        matchedCount: 0,
        platform: null,
        style,
        qtyWanted,
        qtyReceived: 0,
        pendingTotal: 0,
        isQRIS: true,
        waitTime: 0,
        slotIndex: this.customers.length,
        visitPhase: 'online_order', // Pesanan masuk lewat HP — tidak berdiri di depan gerobak!
        orderTimer: 0,
        seatSlot: -1,
        visualX: 1.25,
        bagBounce: 0,
        mood: 'happy',
        leaving: false,
        leaveTimer: 0
      });
    } else {
      const biome = resolveStreetBiome(this.save.geo, this.rt.month, this.weather);
      const pool = REGIONAL_CUSTOMER_STYLES[biome.style] || CUSTOMER_STYLES;
      const baseStyle = pool[Math.floor(Math.random() * pool.length)];
      const hasVipAlready = this.customers.some((c) => !c.leaving && c.isVipCritic);
      const vipChance = this.save.chairTier === 'kursi_paviliun' ? 0.20 : 0.12;
      const isVipCritic = !hasVipAlready
        && (this.save.totalServed || 0) >= 2
        && ((this.craftStreak || 0) >= 2 || (this.save.rating || 4.7) >= 4.75)
        && Math.random() < vipChance;
      const vipNames = ['Chef Junaedi', 'Kritikus Nusantara', 'Juri Kuliner', 'Ibu Sisca VIP'];
      const style = isVipCritic
        ? { ...baseStyle, name: vipNames[Math.floor(Math.random() * vipNames.length)] }
        : baseStyle;
      const visits = (this.save.regularCustomers && this.save.regularCustomers[style.name]) || 0;
      const isRegular = !isVipCritic && visits >= 2;
      const qtyWanted = isVipCritic
        ? (Math.random() < 0.65 ? 1 : 2)
        : isRegular
          ? (Math.random() < 0.45 ? 1 : (Math.random() < 0.80 ? 2 : 3))
          : (Math.random() < 0.58 ? 1 : (Math.random() < 0.86 ? 2 : 3));
      const order = this._generateCustomerOrder(qtyWanted, isRegular || isVipCritic, false);
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: false,
        isHomeDelivery: false,
        isRegular,
        isVipCritic,
        wantedVariant,
        order,
        matchedCount: 0,
        platform: null,
        style,
        qtyWanted,
        qtyReceived: 0,
        pendingTotal: 0,
        isQRIS: canOnline && Math.random() < 0.54,
        waitTime: 0,
        slotIndex: this.customers.length,
        visitPhase: 'ordering',
        orderTimer: 2.0,
        seatSlot: -1,
        visualX: 1.15,
        bagBounce: 0,
        mood: 'happy',
        leaving: false,
        leaveTimer: 0
      });
    }
    if (this.stagedBoxes.length > 0 && this.customers.filter((c) => !c.leaving).length === 1) {
      this._resyncStagedBoxesToFront();
    }
  }

  getFrontCustomer() {
    return this.customers.find((c) => !c.leaving) || null;
  }

  toggleCartLight() {
    this.cartLightOn = !this.cartLightOn;
    return this.cartLightOn;
  }

  cycleGlassWindow() {
    if (this.glass.userTarget >= 0.8) this.glass.userTarget = 0.32;
    else if (this.glass.userTarget >= 0.15) this.glass.userTarget = 0.0;
    else this.glass.userTarget = 1.0;
    if (!this.deliverBundle && this.cutBoard.stage !== 'delivering') this.glass.target = this.glass.userTarget;
    return this.glass.userTarget;
  }

  getGlassLabel() {
    if (this.glass.userTarget <= 0.05) return 'Tutup';
    if (this.glass.userTarget <= 0.5) return 'Sedikit';
    return 'Buka';
  }

  setFlameLevel(lvl) {
    const clamped = Math.max(0, Math.min(6, Math.round(Number(lvl) || 0)));
    if (clamped > 0 && this.save.lpgPercent <= 0) {
      this.griddle.flameLevel = 0;
      return false;
    }
    this.griddle.flameLevel = clamped;
    return true;
  }

  getBurnerPeakTemp() {
    return getBurnerPeakTemp(this.save.upgrades.burner || 1);
  }

  getCurrentFlameTargetTemp() {
    return getFlameTargetTemp(this.griddle.flameLevel, this.save.upgrades.burner || 1);
  }

  swapLpgTank() {
    if (this.save.stock.lpg <= 0) return false;
    this.save.stock.lpg--;
    this.save.lpgPercent = 100;
    if (this.griddle.flameLevel === 0) this.griddle.flameLevel = 3;
    this.persist();
    return true;
  }

  eatMeal(mealId) {
    const meal = MEAL_OPTIONS.find((m) => m.id === mealId);
    if (!meal) return { ok: false, reason: 'Menu tidak ada' };
    const cost = meal.usesOwnStock ? 0 : this.getScaledCost(meal.cost, 'local');
    if (meal.usesOwnStock) {
      if ((this.save.stock.buns || 0) <= 0 || (this.save.stock.eggs || 0) <= 0 || (this.save.stock.beef || 0) <= 0) {
        return { ok: false, reason: 'Stok kulit/telur/daging sapi tidak cukup!' };
      }
      this.save.stock.buns--;
      this.save.stock.eggs--;
      this.save.stock.beef--;
    } else {
      if (!this.spendMoney(cost, false, `Makan: ${meal.name}`)) {
        return { ok: false, reason: `Tunai kurang (butuh ${this.fmt(cost)})!` };
      }
      this.save.dailyStats.foodExpenses += cost;
      if (this.shiftStats) this.shiftStats.foodExpenses += cost;
    }
    this.save.hunger = Math.min(100, this.save.hunger + meal.hungerGain);
    this.save.health = Math.min(100, this.save.health + (meal.healthGain || 5));
    this.eatingTimer = 1.6;
    this.persist();
    return { ok: true, meal, cost };
  }

  buyMedicine(medId) {
    const med = MEDICINE_OPTIONS.find((m) => m.id === medId);
    if (!med) return { ok: false, reason: 'Obat tidak ditemukan' };
    const cost = this.getScaledCost(med.cost, 'local');
    if (!this.spendMoney(cost, false, med.name)) return { ok: false, reason: `Tunai kurang (${this.fmt(cost)})!` };
    this.save.dailyStats.foodExpenses += cost;
    if (this.shiftStats) this.shiftStats.foodExpenses += cost;
    this.save.health = Math.min(100, this.save.health + med.healthGain);
    if (med.curesSick) this.save.isSick = false;
    this.persist();
    return { ok: true, med, cost };
  }

  giveJumatBerkah() {
    if (this.rt.dow !== 5) return { ok: false, reason: 'Khusus hari Jumat!' };
    const cycleKey = this.getCycleKey();
    if (this.save.jumatBerkahDoneDate === cycleKey) return { ok: false, reason: 'Sudah berbagi Jumat Berkah di hari Jumat ini ✓' };
    if ((this.save.stock.buns || 0) < 5 || (this.save.stock.eggs || 0) < 10 || (this.save.stock.beef || 0) < 5 || (this.save.stock.wrappers || 0) < 5) {
      return { ok: false, reason: 'Butuh minimal 5 kulit, 10 telur, 5 daging sapi & 5 dus' };
    }
    this.save.stock.buns -= 5;
    this.save.stock.eggs -= 10;
    this.save.stock.wrappers -= 5;
    this.save.stock.beef = Math.max(0, this.save.stock.beef - 5);
    this.save.jumatBerkahDoneDate = cycleKey;
    this.save.rating = Number(Math.min(5.0, this.save.rating + 0.15).toFixed(2));
    this.addTransaction('Tunai', 0, '🤲 Jumat Berkah (5 porsi sedekah)');
    this.persist();
    return { ok: true };
  }

  // ==================== EMPLOYEE MANAGEMENT (UMR 2026!) ====================
  hireEmployee(candidateId, monthlySalary) {
    const cand = EMPLOYEE_CANDIDATES.find((c) => c.id === candidateId) || EMPLOYEE_CANDIDATES[0];
    const umr = this.getUmr2026();
    const minSal = Math.max(1000000, Math.round((umr * 0.45) / 10000) * 10000);
    const salary = Math.max(minSal, Math.round((monthlySalary || umr) / 10000) * 10000);
    const ratio = salary / umr;
    this.save.employee = {
      hired: true,
      id: cand.id,
      name: cand.name,
      avatar: cand.avatar,
      monthlySalary: salary,
      standbyOffline: true,
      mood: ratio >= 0.98 ? 94 : ratio >= 0.8 ? 72 : 48,
      trainLevel: 1,
      unpaidSalary: 0,
      totalOfflineSales: 0,
      daysWorked: 0
    };
    this.employeeServeTimer = 0.5;
    this.employeeCookDuration = 14.5;
    this.employeeCookTimer = 14.5;
    this.persist();
    return true;
  }

  setEmployeeSalary(newSalary) {
    if (!this.save.employee.hired) return false;
    const umr = this.getUmr2026();
    const minSal = Math.max(1000000, Math.round((umr * 0.45) / 10000) * 10000);
    const maxSal = Math.max(25000000, Math.round((umr * 2.5) / 10000) * 10000);
    const salary = Math.max(minSal, Math.min(maxSal, Math.round(newSalary / 10000) * 10000));
    this.save.employee.monthlySalary = salary;
    const ratio = salary / umr;
    this.save.employee.mood = ratio >= 0.98 ? Math.max(this.save.employee.mood, 90) : ratio >= 0.8 ? Math.min(78, this.save.employee.mood) : Math.min(45, this.save.employee.mood);
    this.persist();
    return true;
  }

  toggleEmployeeOfflineStandby() {
    if (!this.save.employee.hired) return false;
    this.save.employee.standbyOffline = !this.save.employee.standbyOffline;
    this.persist();
    return this.save.employee.standbyOffline;
  }

  payEmployeeSalary() {
    const emp = this.save.employee;
    if (!emp.hired || emp.unpaidSalary <= 0) return false;
    const payAmt = Math.min(this.save.cash, emp.unpaidSalary);
    if (payAmt <= 0) return false;
    if (!this.spendMoney(payAmt, true, `Gaji ${emp.name}`)) return false;
    emp.unpaidSalary = Math.max(0, emp.unpaidSalary - payAmt);
    this.save.dailyStats.salaryPaid += payAmt;
    if (this.shiftStats) this.shiftStats.salaryPaid += payAmt;
    emp.mood = Math.min(100, emp.mood + 12);
    this.persist();
    return true;
  }

  fireEmployee() {
    if (!this.save.employee.hired) return { ok: false, reason: 'Belum punya karyawan' };
    if (this.employeeDelivery) {
      return { ok: false, reason: `${this.save.employee.name} sedang dalam perjalanan mengantar pesanan! Tunggu pulang dulu.` };
    }
    this.save.employee.hired = false;
    this.save.employee.id = null;
    this.persist();
    return { ok: true };
  }

  update(dt, callbacks = {}) {
    for (const ped of this.pedestrians) {
      ped.x += ped.dir * ped.speed * dt;
      if (ped.x > 1.15) ped.x = -0.15;
      if (ped.x < -0.15) ped.x = 1.15;
    }

    // Passing street traffic (Indonesian scooters & cars cruising past with headlights/taillights!)
    this.trafficSpawnTimer -= dt;
    if (this.trafficSpawnTimer <= 0 && this.trafficVehicles.length < 3) {
      const isNight = !!this.rt?.sun?.isDark;
      this.trafficSpawnTimer = isNight ? (4.5 + Math.random() * 6.5) : (3.2 + Math.random() * 5.0);
      const dir = Math.random() > 0.5 ? 1 : -1;
      const isCar = Math.random() < 0.36;
      const colors = ['#334155', '#991b1b', '#1e3a8a', '#e2e8f0', '#065f46', '#78350f'];
      this.trafficVehicles.push({
        x: dir > 0 ? -0.18 : 1.18,
        dir,
        isCar,
        speed: isCar ? (0.16 + Math.random() * 0.08) : (0.21 + Math.random() * 0.11),
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
    for (let i = this.trafficVehicles.length - 1; i >= 0; i--) {
      const tv = this.trafficVehicles[i];
      tv.x += tv.dir * tv.speed * dt;
      if (tv.x < -0.26 || tv.x > 1.26) this.trafficVehicles.splice(i, 1);
    }

    if (this.screenShake > 0) this.screenShake = Math.max(0, this.screenShake - dt * 18);
    if (this.qrisFlashTimer > 0) this.qrisFlashTimer = Math.max(0, this.qrisFlashTimer - dt * 1.4);
    if (this.oilDrizzleAnim > 0) this.oilDrizzleAnim = Math.max(0, this.oilDrizzleAnim - dt * 2.2);
    if (this.eatingTimer > 0) this.eatingTimer = Math.max(0, this.eatingTimer - dt);
    if (this.employeeBubble) {
      this.employeeBubble.timer -= dt;
      if (this.employeeBubble.timer <= 0) this.employeeBubble = null;
    }
    if (this.employeeStove.timer > 0) {
      this.employeeStove.timer -= dt;
      if (this.employeeStove.timer <= 0) {
        this.employeeStove.frying = false;
        this.employeeStove.itemShort = '';
      }
    }
    if (this.blackoutTimer > 0) this.blackoutTimer = Math.max(0, this.blackoutTimer - dt);
    if (this.vloggerBoostTimer > 0) this.vloggerBoostTimer = Math.max(0, this.vloggerBoostTimer - dt);
    if (this.activePromo) {
      this.activePromo.timer -= dt;
      if (this.activePromo.timer <= 0) {
        callbacks.onToast?.(`📣 Masa promo ${this.activePromo.name} selesai`);
        this.activePromo = null;
      }
    }

    // Passive live branch accumulation (real-time per minute!)
    if (this.save.branches.length > 0) {
      this.branchTickTimer += dt;
      if (this.branchTickTimer >= 15) {
        const hrs = this.branchTickTimer / 3600;
        this.branchTickTimer = 0;
        for (const br of this.save.branches) {
          if (br.stockPct <= 5 || br.needsService) continue;
          const gain = Math.round((br.hourlyNet || 45000) * hrs);
          br.pendingIncome = (br.pendingIncome || 0) + gain;
          br.totalEarned = (br.totalEarned || 0) + gain;
          br.stockPct = Math.max(0, Number((br.stockPct - 0.18).toFixed(1)));
        }
      }
    }

    // Fast 1-in-game-minute per 1-real-second clock + dynamic weather transitions!
    if (this.mode === 'playing') {
      const prevDark = this.rt.sun.isDark;
      const prevMinInt = Math.floor(this.save.gameMinutes ?? (17 * 60));
      this.save.gameMinutes = (this.save.gameMinutes ?? (17 * 60)) + dt;
      let crossedMidnight = false;
      if (this.save.gameMinutes >= 1440) {
        this.save.gameMinutes -= 1440;
        this.save.gameDow = (((this.save.gameDow ?? 1) + 1) % 7);
        this.save.cycleDay = (this.save.cycleDay || 1) + 1;
        this.shiftCrossedMidnight = true;
        this.refreshRealTime();
        this._settleMidnightCycle();
        crossedMidnight = true;
        callbacks.onToast?.(`🌅 Masuk hari ${this.rt.dayName}! Harga pasar & misi diperbarui!`);
      }
      const curMinInt = Math.floor(this.save.gameMinutes);
      this.rtTimer += dt;
      if (crossedMidnight || curMinInt !== prevMinInt || this.rtTimer >= 0.5) {
        this.rtTimer = 0;
        this.refreshRealTime();
        // Smoothly update day/night clear icon & diurnal temp without forcing abrupt weather change
        if (this.weather === 'clear') {
          const isNight = this.rt.hourFloat < 5.5 || this.rt.hourFloat >= 18.5;
          this.liveWeather.icon = isNight ? '🌙' : '☀️';
          this.liveWeather.label = isNight ? 'Cerah Malam' : 'Cerah';
        }
        if (!prevDark && this.rt.sun.isDark && !this.cartLightOn) {
          callbacks.onToast?.('🌇 Mulai gelap! Nyalakan sakelar lampu 💡 di kiri atas');
        }
      }
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0) {
        this.advanceDynamicWeather(callbacks);
      }
    } else {
      this.rtTimer += dt;
      if (this.rtTimer >= 1.5) {
        this.rtTimer = 0;
        this.refreshRealTime();
      }
    }

    this.glass.pos += (this.glass.target - this.glass.pos) * Math.min(1, dt * 8.5);
    if (this.mode !== 'playing') return;

    // Periodic auto-save every 12s so offline employee timestamp is always fresh!
    this.persistTimer += dt;
    if (this.persistTimer >= 12) {
      this.persistTimer = 0;
      this.persist();
    }

    // Realistic Cart LED + Exhaust electricity (~Rp 800-Rp 1.200 per 6-hour night shift, NOT Rp 20.000!)
    if (this.cartLightOn) {
      const ledSave = Math.max(0.35, 1 - (this.save.upgrades.lampu_kipas - 1) * 0.065);
      const genSave = this.save.ownedHousehold.includes('genset') ? 0.75 : 1.0;
      const elecDelta = 2.2 * ledSave * genSave * dt;
      this.save.dailyStats.cartElectricCost += elecDelta;
      this.sessionElectricCost = (this.sessionElectricCost || 0) + elecDelta;
      if (this.shiftStats) this.shiftStats.cartElectricCost += elecDelta;
    }

    // Hunger & Health / Masuk Angin (Springbed & AC kamar bikin stamina lebih awet & tahan masuk angin!)
    const hasKasurAc = this.save.ownedHousehold.includes('kasur_ac');
    const fatigueSave = (hasKasurAc ? 0.72 : 1.0) * Math.max(0.65, 1 - (this.save.upgrades.lampu_kipas - 1) * 0.04);
    this.save.hunger = Math.max(0, this.save.hunger - 0.16 * fatigueSave * dt);
    if (this.save.hunger < 16) {
      this.save.health = Math.max(15, this.save.health - (hasKasurAc ? 0.21 : 0.35) * dt);
      if (this.save.health < 55 && !this.save.isSick) {
        this.save.isSick = true;
        callbacks.onToast?.('🤒 Masuk angin! Beli Tolak Angin di menu Makan');
      }
    }
    if (this.save.hunger < 22) {
      this.hungryWarnCooldown -= dt;
      if (this.hungryWarnCooldown <= 0) {
        this.hungryWarnCooldown = 32;
        callbacks.onToast?.('🍽️ Perut lapar! Ketuk tombol Makan di atas');
      }
    }

    // Hot aluminum griddle + LPG (Lv 1-10 scaling!)
    const flame = FLAME_LEVELS[this.griddle.flameLevel] || FLAME_LEVELS[0];
    const burnerLvl = this.save.upgrades.burner || 1;
    const lpgLvl = this.save.upgrades.lpg_tank || 1;
    const loc = this.getActiveLocationObj();
    const canopyBonus = (this.save.upgrades.lampu_kipas || 1) >= 6;
    const rainBlowIn = this.isPrecipitating() && !loc.rainShield && !canopyBonus && this.glass.pos > 0.48;

    if (rainBlowIn) {
      this.save.health = Math.max(20, this.save.health - 0.25 * dt);
      this.rainWarnCooldown -= dt;
      if (this.rainWarnCooldown <= 0) {
        this.rainWarnCooldown = 16;
        callbacks.onToast?.('💦 Hujan masuk! Geser kaca gerobak');
      }
    }

    if (this.griddle.flameLevel > 0 && this.save.lpgPercent > 0) {
      // Logika realistis: Kompor upgrade tinggi (hingga 300°C) mendorong tekanan BTU lebih besar di Api 4-6;
      // upgrade Tabung & Regulator Gas mengimbangi dengan efisiensi regulator yang jauh lebih hemat!
      const regEfficiency = Math.max(0.36, 1 - (lpgLvl - 1) * 0.068);
      const burnerGasDemand = 1 + (burnerLvl - 1) * (this.griddle.flameLevel >= 4 ? 0.045 : 0.015);
      this.save.lpgPercent = Math.max(0, this.save.lpgPercent - flame.gasPerSec * burnerGasDemand * regEfficiency * dt);
      if (this.save.lpgPercent <= 0) {
        this.griddle.flameLevel = 0;
        callbacks.onToast?.('⚠️ LPG habis! Ketuk tabung hijau');
      }
    }

    const activeFlame = FLAME_LEVELS[this.griddle.flameLevel] || FLAME_LEVELS[0];
    const baseTargetTemp = getFlameTargetTemp(this.griddle.flameLevel, burnerLvl);
    const effectiveTarget = activeFlame.level > 0 ? Math.max(32, baseTargetTemp - (rainBlowIn ? 24 : 0)) : 32;
    const coolInsulation = Math.max(0.38, 1 - (burnerLvl - 1) * 0.065);

    if (this.griddle.temp < effectiveTarget) {
      this.griddle.temp = Math.min(effectiveTarget, this.griddle.temp + activeFlame.heatRate * (1 + (burnerLvl - 1) * 0.09) * dt);
    } else {
      // Residual wok oil heat cools gradually so turning off a hot burner still crisps the Martabak naturally!
      const coolSpeed = (this.griddle.flameLevel === 0 ? 2.6 : 1.9) * coolInsulation + (rainBlowIn ? 4.5 : 0);
      this.griddle.temp = Math.max(effectiveTarget, this.griddle.temp - coolSpeed * dt);
    }

    const foodFollow = dt * 0.42;
    this.griddle.bunTemp += (this.griddle.temp - 4 - this.griddle.bunTemp) * Math.min(1, foodFollow * 0.9);

    // Advance 1-tap Menu Template Auto-Prep Animation (Banting Kulit -> Pecah Telur & Racik -> Kocok -> Tuang ke Kuali!)
    if (this.autoPrep) {
      this._tickAutoPrep(dt, callbacks);
    }

    // Smooth 60fps Dough Spinning & Stretching Animation on Middle Zinc Table!
    if (this.doughWork && this.doughWork.stage !== 'empty') {
      const targetScale = this.doughWork.stage === 'ready'
        ? 1.0
        : Math.min(0.95, 0.28 + (this.doughWork.stretches / Math.max(1, this.doughWork.maxStretches)) * 0.68);
      this.doughWork.displayScale += (targetScale - (this.doughWork.displayScale || 0.28)) * Math.min(1, dt * 11);
      this.doughWork.displaySpinAngle += (this.doughWork.spinAngle - (this.doughWork.displaySpinAngle || 0)) * Math.min(1, dt * 10);
    }

    // DYNAMIC CONTINUOUS COOKING OIL PHYSICS (Evaporation on Hot Empty Wok + Active Martabak Absorption while Frying!):
    // Cool wok (< 100°C) = 0% drain! Hot empty wok steadily evaporates & dries out if left burning!
    const activeWok = this.wokSlots && this.wokSlots[0];
    const wokStage = activeWok ? activeWok.stage : 'empty';
    const isActivelyFrying = wokStage === 'frying1' || wokStage === 'frying2';
    const curOil = this.save.wokOilPct ?? 82;
    if (this.oilWarnCooldown > 0) this.oilWarnCooldown = Math.max(0, this.oilWarnCooldown - dt);

    if (this.griddle.temp >= 100 && curOil > 0) {
      // Scales continuously up to 300°C (Api 6 Lv.10): hotter oil evaporates faster!
      const heatRatio = Math.max(0, Math.min(2.05, (this.griddle.temp - 95) / 100));
      const evapPerSec = 0.06 + Math.pow(heatRatio, 1.45) * 0.38;
      // 2) Active crispy dough absorption while frying (scales cleanly with 1P/2P/3P!)
      let absorbPerSec = 0;
      if (isActivelyFrying) {
        const bN = Math.max(1, activeWok.batchPortions || 1);
        absorbPerSec = (0.36 + (bN - 1) * 0.26) * (0.65 + 0.45 * heatRatio);
      } else if (wokStage === 'filled') {
        absorbPerSec = 0.14;
      }
      const nextOil = Math.max(0, curOil - (evapPerSec + absorbPerSec) * dt);
      this.save.wokOilPct = Number(nextOil.toFixed(2));
      if (nextOil <= 15 && this.oilWarnCooldown <= 0) {
        this.oilWarnCooldown = 18;
        callbacks.onToast?.(
          nextOil <= 2
            ? '🔥 Minyak wajan KERING! Matikan kompor atau tuang 🛢️ Minyak!'
            : `🛢️ Minyak wajan tinggal ${Math.round(nextOil)}%! Ketuk bar 🛢️ Minyak untuk tuang!`
        );
      }
    } else if (curOil <= 1 && this.griddle.flameLevel > 0 && this.griddle.temp >= 130) {
      // Dry hot iron wok left on fire smokes & chars pan cleanliness!
      this.save.hygiene = Math.max(0, this.save.hygiene - 0.9 * dt);
      if (this.oilWarnCooldown <= 0) {
        this.oilWarnCooldown = 16;
        callbacks.onToast?.('🔥 Wajan kosong kekeringan & berasap! Matikan api LPG atau tuang 🛢️ Minyak!');
      }
    }

    // REALISTIC 1-WOK FLAT BLACK MARTABAK SMOOTH FOLDING, FLIPPING & EGG-THICKNESS PHYSICS!
    for (const slot of this.wokSlots) {
      slot.temp += (this.griddle.temp - slot.temp) * Math.min(1, foodFollow);
      if (slot.pourAnim > 0 && slot.pourAnim < 1) {
        slot.pourAnim = Math.min(1, slot.pourAnim + dt * 2.6);
      }
      if (slot.flipAnim > 0 && slot.flipAnim < 1) {
        slot.flipAnim = Math.min(1, slot.flipAnim + dt * 2.2);
        if (slot.flipAnim >= 1) slot.flipAnim = 0;
      }
      if (slot.oilWave > 0) {
        slot.oilWave = Math.max(0, slot.oilWave - dt * 2.4);
      }
      // Silky-smooth 60fps animated 4-side envelope folding!
      if (slot.stage === 'filled') {
        if (!Array.isArray(slot.foldProgress)) slot.foldProgress = [0, 0, 0, 0];
        if (!Array.isArray(slot.foldTarget)) slot.foldTarget = [0, 0, 0, 0];
        for (let f = 0; f < 4; f++) {
          if (slot.foldProgress[f] < slot.foldTarget[f]) {
            slot.foldProgress[f] = Math.min(1, slot.foldProgress[f] + dt * 2.55);
          }
        }
        // Only begin frying once the 4th flap smoothly seals shut!
        if (slot.folds >= 4 && slot.foldProgress[3] >= 0.96) {
          slot.stage = 'frying1';
          slot.side1Cook = 5;
        }
      }
      // RESIDUAL OIL HEAT FRYING PHYSICS:
      // Frying speed depends strictly on ACTUAL WOK OIL TEMPERATURE (griddle.temp >= 92°C) —
      // turning the LPG burner OFF while oil is still hot STILL FRIES smoothly as oil cools down!
      // If wokOilPct runs dry (< 10%) while hot, dry iron pan scorches 1.85x faster!
      if ((slot.stage === 'frying1' || slot.stage === 'frying2') && this.griddle.temp >= 92) {
        const tier = getMartabakEggTier(slot.chickenEggs, slot.duckEggs);
        const burnLimit = this.getWokBurnLimit(slot);
        // Continuous heat-driven fry speed up to 300°C (Api 6 Lv.10): super crisp at high heat, higher scorch risk past 95%!
        const tempNorm = Math.max(0, Math.min(2.05, (this.griddle.temp - 86) / 106));
        const oilRate = 0.8 + Math.pow(tempNorm, 1.24) * 9.8;
        const batchN = Math.max(1, slot.batchPortions || 1);
        const batchCookMult = batchN === 1 ? 1.0 : batchN === 2 ? 0.86 : 0.76;
        const dryScorchMult = (this.save.wokOilPct ?? 82) < 10 ? 1.85 : 1.0;
        const curCookVal = slot.stage === 'frying1' ? slot.side1Cook : slot.side2Cook;
        const highHeatChar = this.griddle.temp >= 235 && curCookVal >= 95 ? 1.38 : 1.0;
        const rate = oilRate * tier.cookRateMult * batchCookMult * dryScorchMult * highHeatChar;
        if (slot.stage === 'frying1') {
          const prev = slot.side1Cook;
          slot.side1Cook = Math.min(burnLimit + 5, slot.side1Cook + rate * dt);
          if (prev < 80 && slot.side1Cook >= 80) {
            callbacks.onToast?.('🔄 Sisi bawah matang! Ketuk wajan untuk BALIK!');
          }
          if (slot.side1Cook >= burnLimit) {
            slot.stage = 'burnt';
            callbacks.onToast?.('🔥 Martabak GOSONG! Kecilkan api atau balik tepat waktu!');
          }
        } else {
          const prev = slot.side2Cook;
          slot.side2Cook = Math.min(burnLimit + 5, slot.side2Cook + rate * dt);
          if (prev < 80 && slot.side2Cook >= 80) {
            callbacks.onToast?.('✨ Martabak MATANG KRISPI! Ketuk wajan untuk angkat!');
          }
          if (slot.side2Cook >= burnLimit) {
            slot.stage = 'burnt';
            callbacks.onToast?.('🔥 Martabak GOSONG! Segera angkat saat keemasan!');
          }
        }
      }
    }

    // Hygiene warning if wok oil gets dirty
    if (this.save.hygiene < 35) {
      this.hygieneWarnCooldown -= dt;
      if (this.hygieneWarnCooldown <= 0) {
        this.hygieneWarnCooldown = 28;
        callbacks.onToast?.('🧹 Wajan martabak kotor! Ketuk tombol Bersih');
      }
    }

    // Employee Home-Delivery Motorbike Trip Ticker!
    if (this.employeeDelivery) {
      this.employeeDelivery.timer -= dt;
      if (this.employeeDelivery.timer <= 0) {
        this._finishEmployeeDelivery(callbacks);
      }
    }

    // MADE-TO-ORDER EMPLOYEE ASSISTANT (100% Real Kitchen Helper — paused while riding out on Home Delivery!):
    // 1) Anti-Gosong rescue (flips or lifts Martabak if cook >= 106% while player is multitasking!)
    // 2) Auto-Slices cooked Martabak with Kape on the cutting board (when UMR >= 80%)
    // 3) Auto-Packs sliced Martabak into Batik Dus + original Acar/Kecap/Sambal
    // 4) Auto-Delivers complete order bundle to waiting customer & keeps wok clean!
    this.employeeStove.frying = false;
    this.employeeStove.progress = 0;
    if (this.employeeEmptyCallCooldown > 0) this.employeeEmptyCallCooldown = Math.max(0, this.employeeEmptyCallCooldown - dt);

    if (this.save.employee.hired && !this.employeeDelivery) {
      const umrRatio = this.save.employee.monthlySalary / this.getUmr2026();
      const trainBoost = 1 + ((this.save.employee.trainLevel || 1) - 1) * 0.14;
      const empId = this.save.employee.id;
      const rianBoost = empId === 'rian' ? 1.15 : 1.0; // Mas Rian: +15% cepat potong/kemas/antar!
      const speedMult = (umrRatio >= 1.15 ? 1.25 : umrRatio >= 0.98 ? 1.0 : umrRatio >= 0.8 ? 0.65 : 0.38) * trainBoost * rianBoost;
      const rescueThreshold = empId === 'dewi' ? 102 : 106; // Mbak Dewi: lebih sigap cegah gosong!

      const front = this.getFrontCustomer();
      const wok = this.wokSlots[0];
      const wokNeedsRescueFlip = wok && wok.stage === 'frying1' && wok.side1Cook >= rescueThreshold && umrRatio >= 0.85;
      const wokNeedsRescueLift = wok && wok.stage === 'frying2' && wok.side2Cook >= rescueThreshold && this.cutBoard.stage === 'none' && umrRatio >= 0.85;

      if (wokNeedsRescueFlip) {
        this.employeeServeTimer -= dt * speedMult * 1.6;
        if (this.employeeServeTimer <= 0) {
          this.employeeServeTimer = 0.85;
          const flipRes = this.interactWokSlot(0);
          if (flipRes.ok && flipRes.action === 'flip') {
            this.employeeBubble = { text: '🔄 Balik cepat (anti gosong)!', timer: 1.8 };
            callbacks.onEmployeeAssist?.('Balik Martabak', true);
          }
        }
      } else if (wokNeedsRescueLift) {
        this.employeeServeTimer -= dt * speedMult * 1.6;
        if (this.employeeServeTimer <= 0) {
          this.employeeServeTimer = 0.85;
          const liftRes = this.liftFromWokToBoard(0);
          if (liftRes.ok) {
            this.employeeBubble = { text: '🍳 Angkat cepat (anti gosong)!', timer: 1.8 };
            callbacks.onEmployeeAssist?.('Angkat Martabak', true);
          }
        }
      } else if (this.cutBoard.stage === 'cooked' && umrRatio >= 0.80) {
        this.employeeServeTimer -= dt * speedMult * 1.25;
        if (this.employeeServeTimer <= 0) {
          this.employeeServeTimer = 0.72;
          const sRes = this.sliceCutBoard();
          if (sRes.ok) {
            this.employeeBubble = { text: sRes.done ? '🔪 Potong Kape selesai!' : `🔪 Potong Kape ${sRes.cuts}/${sRes.maxCuts}`, timer: 1.4 };
          }
        }
      } else if (this.cutBoard.stage === 'sliced') {
        this.employeeServeTimer -= dt * speedMult;
        if (this.employeeServeTimer <= 0) {
          this.employeeServeTimer = 0.95;
          // Auto-add our original complimentary packing sides (Acar, Kecap, Sambal) respecting shared spices reservation!
          const needQty = Math.max(1, this.cutBoard.splitCount || 1);
          if (!this.cutBoard.hasAcar && (this.save.stock.veggies || 0) >= needQty) this.cutBoard.hasAcar = true;
          let usedSpices = (this.cutBoard.hasKecap ? needQty : 0) + (this.cutBoard.hasSambal ? needQty : 0);
          if (!this.cutBoard.hasKecap && (this.save.stock.spices || 0) >= usedSpices + needQty) {
            this.cutBoard.hasKecap = true;
            usedSpices += needQty;
          }
          if (!this.cutBoard.hasSambal && (this.save.stock.spices || 0) >= usedSpices + needQty) {
            this.cutBoard.hasSambal = true;
          }
          const bRes = this.boxCutBoard();
          if (bRes.ok) {
            this.employeeBubble = { text: '📦 Kemas Dus Original!', timer: 1.6 };
          }
        }
      } else if (this.cutBoard.stage === 'boxed' && front) {
        this.employeeServeTimer -= dt * speedMult;
        if (this.employeeServeTimer <= 0) {
          this.employeeServeTimer = 0.95;
          const stg = this.stageCutBoardBoxes();
          if (stg.ok && stg.canDeliverAll) {
            const delRes = this.startCompleteOrderDelivery();
            if (delRes.ok) {
              if (this.glass.pos < 0.82) { this.glass.target = 1.0; this.glass.autoReturn = true; }
              this.employeeBubble = { text: `✓ Antar Lengkap (${delRes.count} dus)!`, timer: 1.8 };
              callbacks.onEmployeeAssist?.(`${delRes.count} Dus Martabak`, false);
            }
          } else if (stg.ok) {
            this.employeeBubble = { text: `📦 Simpan ${stg.readyCount}/${stg.wanted} dus`, timer: 1.6 };
          }
        }
      } else if (!this.deliverBundle && front && this.stagedBoxes.length >= front.qtyWanted) {
        this.employeeServeTimer -= dt * speedMult;
        if (this.employeeServeTimer <= 0) {
          this.employeeServeTimer = 0.95;
          const delRes = this.startCompleteOrderDelivery();
          if (delRes.ok) {
            if (this.glass.pos < 0.82) { this.glass.target = 1.0; this.glass.autoReturn = true; }
            this.employeeBubble = { text: `✓ Antar Lengkap (${delRes.count} dus)!`, timer: 1.8 };
            callbacks.onEmployeeAssist?.(`${delRes.count} Dus Martabak`, false);
          }
        }
      } else {
        this.employeeServeTimer = Math.min(this.employeeServeTimer, 0.85);
      }

      // Auto-top up wok oil if running dry (<14%) while frying & UMR-compliant (prevents dry-pan scorching!)
      if (umrRatio >= 0.90 && isActivelyFrying && (this.save.wokOilPct ?? 82) <= 14 && (this.save.stock.oil || 0) > 0) {
        const oRes = this.drizzleWokOil();
        if (oRes.ok) {
          this.employeeBubble = { text: '🛢️ Tuang minyak wajan!', timer: 1.8 };
        }
      }

      // Auto-clean wok & counter periodically when UMR-compliant (Mbak Dewi +35% lebih cepat!)
      if (umrRatio >= 0.95 && this.save.hygiene < 72) {
        this.employeeCleanTimer -= dt * (empId === 'dewi' ? 1.35 : 1.0);
        if (this.employeeCleanTimer <= 0) {
          this.employeeCleanTimer = 6.5;
          this.save.hygiene = Math.min(100, this.save.hygiene + 28);
          this.employeeBubble = { text: '🧹 Bersih wajan', timer: 1.6 };
        }
      }
    }

    // Dynamic World Events:
    // - PLN rolling blackout ("pemadaman bergilir") is GENUINELY RARE: max once every ~30-60 in-game days (sebulan-dua bulan sekali), NEVER every night!
    // - Satpol PP only on illegal sidewalk 'gang'; occasional Food Vlogger boost!
    this.worldEventTimer -= dt;
    if (this.worldEventTimer <= 0) {
      this.worldEventTimer = 320 + Math.random() * 260;
      const roll = Math.random();
      const curCycle = this.save.cycleDay || 1;
      const daysSinceBlackout = curCycle - (this.save.lastBlackoutCycleDay ?? -20);
      const canRollingBlackout = this.rt.sun.isDark && curCycle >= 15 && daysSinceBlackout >= 28;
      if (canRollingBlackout && roll < 0.045) {
        this.save.lastBlackoutCycleDay = curCycle;
        this.blackoutTimer = 28;
        if (this.save.ownedHousehold.includes('genset')) {
          callbacks.onToast?.('🔋 Pemadaman bergilir PLN! Gensetmu menyala terang — jualan tetap lancar!', 3600);
        } else {
          callbacks.onToast?.('⚡ Pemadaman bergilir PLN sesaat! Beli Genset di Aset buat jaga-jaga', 3600);
        }
      } else if (roll < 0.24 && loc.isTrotoarLiar) {
        const cashRiskLimit = this.getScaledCost(2000000, 'local');
        if (this.save.cash > cashRiskLimit && Math.random() < 0.55) {
          if (this.save.ownedHousehold.includes('cctv')) {
            callbacks.onToast?.('📹 CCTV gerobak menggagalkan copet yang mengincar laci tunaimu!', 3600);
          } else {
            const stolen = Math.min(this.save.cash, this.getScaledCost(75000 + Math.round(Math.random() * 110000), 'local'));
            this.spendMoney(stolen, false, 'Kehilangan Tunai (Laci Terlalu Penuh)');
            this.save.dailyStats.transportLapakCost += stolen;
            if (this.shiftStats) this.shiftStats.transportLapakCost += stolen;
            callbacks.onToast?.(`⚠️ Bawa terlalu banyak Tunai di pinggir jalan! Hilang ${this.fmt(stolen)} — setor ke Bank/Dompet atau pasang CCTV!`, 4000);
          }
        } else if (this.save.finance?.nib) {
          callbacks.onToast?.('📋 Petugas cek izin lapak — kamu punya NIB OSS resmi, aman lanjut jualan!', 3400);
        } else {
          const fine = Math.min(this.save.cash, this.getScaledCost(15000, 'local'));
          if (fine > 0) {
            this.spendMoney(fine, false, 'Penertiban Petugas (Tanpa NIB/Trotoar)');
            this.save.dailyStats.transportLapakCost += fine;
            if (this.shiftStats) this.shiftStats.transportLapakCost += fine;
          }
          callbacks.onToast?.(`🚨 Teguran trotoar (${fine > 0 ? `-${this.fmt(fine)}` : 'Peringatan'})! Daftar NIB OSS di Bank atau sewa lapak resmi biar bebas penertiban!`, 3800);
        }
      } else if (roll > 0.72) {
        this.vloggerBoostTimer = 75;
        this._pushReview('Food Vlogger Lokal', 'TikTok / Maps', 5, `Lagi viral di ${this.save.geo.district || this.save.geo.city}! Martabak Telor Sapi-nya juara!`);
        callbacks.onToast?.('🎥 Food Vlogger mampir review! Antrean makin ramai!', 3500);
      }
    }

    // Organic mid-shift crowd waves (e.g., quiet afternoon -> busy dinner rush -> calm late night!)
    if (this.storeOpen && !this.closingQueueMode) {
      this.shiftWaveTimer = (this.shiftWaveTimer ?? 180) - dt;
      if (this.shiftWaveTimer <= 0) {
        this.shiftWaveTimer = 175 + Math.random() * 110;
        const nextMood = this.rollShiftCrowdMood(this.rt.dow, this.rt.hourFloat);
        if (nextMood !== this.shiftMood) {
          this.shiftMood = nextMood;
          if (nextMood === 'ngantri') callbacks.onToast?.('🔥 Pembeli mulai berdatangan ramai & mengantri!', 2600);
        }
      }
    }

    if (this.vipSurgeTimer > 0) this.vipSurgeTimer = Math.max(0, this.vipSurgeTimer - dt);

    // REALISTIC ORGANIC WALK-IN PACING (sepi / sedang / ramai / ngantri) — scales dynamically up to 7 buyers at max chairs!
    // + SEPARATE TOGGLEABLE ONLINE ORDER CHANNEL (Antar Karyawan pakai Motor 0% komisi OR Ojol -18%!)
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    const maxQueueCap = this.getMaxQueueCapacity();
    if (this.storeOpen && !this.closingQueueMode && activeCustomers.length < maxQueueCap) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer('walkin');
        const isBlackoutDark = this.blackoutTimer > 0 && !this.save.ownedHousehold.includes('genset');
        const darkPenalty = ((this.rt.sun.isDark && !this.cartLightOn) || isBlackoutDark) ? 1.50 : 1.0;
        const spandukBonus = 1 + (this.save.upgrades.spanduk - 1) * 0.04;
        const phoneBonus = 1 + (this.getPhoneObj().crowdBonus || 0);
        const hygieneMult = this.save.hygiene < 30 ? 0.72 : 1.0;
        const vloggerMult = (this.vloggerBoostTimer > 0 ? 1.50 : 1.0) * (this.vipSurgeTimer > 0 ? 1.28 : 1.0);
        const promoMult = this.activePromo ? (this.activePromo.crowdMult || 1.0) : 1.0;
        const posMult = this.save.ownedHousehold.includes('pos_kasir') ? 1.12 : 1.0;
        const weatherMult = this.weather === 'storm' && !loc.rainShield ? 0.70 : 1.0;
        const fameMult = this.save.geo?.isInternational ? (0.85 + (this.getCountryFame() / 100) * 0.40) : 1.0;
        const chairMult = 1 + (this.getActiveChairObj().crowdBonus || 0) * 0.65;
        // High-tier Lapak (Foodcourt 1.94x, Ruko Sewa 2.15x, Ruko SHM 2.55x) genuinely raises customer flow without fake 1.65x cap!
        const locFloorDiv = Math.max(1.0, 1 + (loc.crowdMult - 1.0) * 0.48);
        let moodBase;
        let minFloor = 38.0 / locFloorDiv;
        if (this.shiftMood === 'sepi') {
          moodBase = 110 + Math.random() * 42;     // ~3-4 pembeli / 7 jam di gang
          minFloor = 45.0 / locFloorDiv;
        } else if (this.shiftMood === 'sedang' || this.shiftMood === 'tenang') {
          moodBase = 62 + Math.random() * 32;      // ~5-8 pembeli / 7 jam di gang
          minFloor = 28.0 / locFloorDiv;
        } else if (this.shiftMood === 'ramai') {
          moodBase = 36 + Math.random() * 20;      // ~9-13 pembeli / 7 jam di gang
          minFloor = 18.0 / locFloorDiv;
        } else {
          // 'ngantri' — realistic queue bursts where 2-3 buyers line up together!
          moodBase = 17 + Math.random() * 15;
          minFloor = 10.0 / locFloorDiv;
        }
        const rawDemand = Math.min(1.65, this.getHourlyDemandMult() * 0.78) * loc.crowdMult * spandukBonus * phoneBonus * hygieneMult * weatherMult * vloggerMult * promoMult * posMult * fameMult * chairMult;
        const demand = Math.max(0.55, Math.min(3.8, rawDemand));
        this.spawnTimer = Math.max(minFloor, (moodBase * darkPenalty) / demand);
      }

      // Independent Online Order Channel (ONLY when player toggles Jual Online ON & has internet quota!)
      if (this.save.onlineSellingEnabled && (this.save.dataGb || 0) > 0.05) {
        this.onlineSpawnTimer -= dt;
        if (this.onlineSpawnTimer <= 0) {
          const mode = this.save.onlineDeliveryMode || 'auto';
          const courierCheck = this.canUseEmployeeCourier();
          let channel = null;
          if (mode === 'ojol') {
            channel = 'ojol';
          } else if (mode === 'employee') {
            channel = courierCheck.ok ? 'home_delivery' : null;
          } else {
            // 'auto': Use Employee + Motorbike (0% komisi!) when ready, else fall back cleanly to Ojol (-18%)!
            channel = courierCheck.ok ? 'home_delivery' : 'ojol';
          }

          if (channel) {
            this.spawnCustomer(channel);
            if (channel === 'home_delivery') {
              callbacks.onToast?.('📱 Pesanan Online masuk! Masak lalu kirim via Kurir Karyawan (0% Komisi!)', 2600);
            }
          }
          const phone = this.getPhoneObj();
          const ojolBoost = (1 + (loc.ojolBonus || 0) + (phone.ojolBonus || 0)) * (this.activePromo?.ojolMult || 1.0) * (this.rt.events.ojolMult || 1.0);
          this.onlineSpawnTimer = Math.max(32.0, (66 + Math.random() * 34) / Math.max(0.75, Math.min(2.2, ojolBoost)));
        }
      }
    }

    // CUSTOMER MOVEMENT & UMBRELLA-CHAIR SEATING LIFECYCLE:
    // 1. ordering (~2s at front counter 0.34) ->
    // 2. waiting_seated (moves to umbrella waiting chairs 0.62..0.90 if owned!) OR waiting_standing (steps aside!) ->
    // 3. collecting (steps back to counter 0.34 ONLY when ALL their ordered boxes are 100% ready!)
    const chairSeats = this.getActiveChairObj().seats || 0;
    const seatPositions = chairSeats <= 0
      ? []
      : chairSeats === 2
        ? [0.64, 0.82]
        : Array.from({ length: chairSeats }, (_, idx) => Number((0.48 + (idx / Math.max(1, chairSeats - 1)) * 0.44).toFixed(3)));
    const usedSeats = new Set();
    for (const c of this.customers) {
      if (!c.leaving && c.visitPhase === 'waiting_seated' && c.seatSlot >= 0 && c.seatSlot < chairSeats) {
        usedSeats.add(c.seatSlot);
      } else if (!c.leaving && c.visitPhase === 'waiting_seated') {
        c.seatSlot = -1;
        c.visitPhase = 'waiting_standing';
      }
    }
    const claimFreeSeat = () => {
      for (let s = 0; s < chairSeats; s++) {
        if (!usedSeats.has(s)) { usedSeats.add(s); return s; }
      }
      return -1;
    };

    let queuePos = 0;
    const frontActive = this.getFrontCustomer();
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.bagBounce > 0) c.bagBounce = Math.max(0, c.bagBounce - dt * 4);
      if (c.leaving) {
        c.leaveTimer += dt;
        c.visualX -= dt * 1.15;
        if (c.leaveTimer > 1.15) this.customers.splice(i, 1);
        continue;
      }

      c.slotIndex = queuePos;
      const isFront = frontActive && c.id === frontActive.id;
      const allReadyForFront = isFront && (this.stagedBoxes.length >= c.qtyWanted || (this.deliverBundle && this.deliverBundle.customerId === c.id));

      if (c.isHomeDelivery) {
        c.visitPhase = 'online_order';
        c.seatSlot = -1;
        c.visualX = 1.25;
      } else if (allReadyForFront) {
        c.visitPhase = 'collecting';
        c.seatSlot = -1;
      } else if (c.visitPhase === 'ordering') {
        if (Math.abs(c.visualX - 0.34) < 0.08) {
          c.orderTimer = Math.max(0, (c.orderTimer || 0) - dt);
          if (c.orderTimer <= 0) {
            const seat = claimFreeSeat();
            if (seat >= 0) {
              c.visitPhase = 'waiting_seated';
              c.seatSlot = seat;
            } else {
              c.visitPhase = 'waiting_standing';
              c.seatSlot = -1;
            }
          }
        }
      } else if (c.visitPhase === 'waiting_standing' && chairSeats > 0) {
        const seat = claimFreeSeat();
        if (seat >= 0) {
          c.visitPhase = 'waiting_seated';
          c.seatSlot = seat;
        }
      }

      let targetX = 0.34;
      if (c.visitPhase === 'ordering' || c.visitPhase === 'collecting') {
        targetX = 0.34;
      } else if (c.visitPhase === 'waiting_seated' && c.seatSlot >= 0) {
        targetX = seatPositions[c.seatSlot] ?? (0.64 + c.seatSlot * 0.11);
      } else {
        targetX = 0.56 + Math.min(6, queuePos) * 0.062;
      }

      c.visualX += (targetX - c.visualX) * Math.min(1, dt * 5.2);
      if (isFront) {
        c.waitTime += dt;
        c.mood = c.waitTime < 45 ? 'happy' : 'calm';
      }
      queuePos++;
    }

    if (this.deliverBundle) {
      this.deliverBundle.anim += dt * 1.48;
      if (this.deliverBundle.anim >= 0.72 && this.glass.autoReturn) {
        this.glass.target = this.glass.userTarget;
        this.glass.autoReturn = false;
        callbacks.onGlassAutoClose?.();
      }
      if (this.deliverBundle.anim >= 1) {
        this._finishBundleHandover(callbacks);
      }
    } else if (this.cutBoard.stage === 'delivering') {
      this.cutBoard.deliverAnim += dt * 1.48;
      if (this.cutBoard.deliverAnim >= 0.72 && this.glass.autoReturn) {
        this.glass.target = this.glass.userTarget;
        this.glass.autoReturn = false;
        callbacks.onGlassAutoClose?.();
      }
      if (this.cutBoard.deliverAnim >= 1) {
        this._finishPortionHandover(callbacks);
      }
    }

    if (this.closingQueueMode && this.customers.length === 0 && !this.employeeDelivery) {
      this.closeNow(callbacks);
    }
  }

  _finishBundleHandover(callbacks) {
    const bundle = this.deliverBundle;
    this.deliverBundle = null;
    if (!bundle) return;
    const customer = this.customers.find((c) => c.id === bundle.customerId) || this.getFrontCustomer();
    if (!customer) return;

    const boxes = bundle.boxes || [];
    let allExact = true;
    let avgPenalty = 0;
    let avgRecipeBonus = 0;
    let avgTemp = 92;
    let avgQuality = 90;
    let bestTier = null;
    const notes = [];

    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      const itemOrder = (customer.order?.items && customer.order.items[box.matchedItemIdx >= 0 ? box.matchedItemIdx : i]) || customer.order;
      const tier = getMartabakEggTier(box.chickenEggs || 0, box.duckEggs || 0);
      if (!bestTier || tier.total > bestTier.total) bestTier = tier;
      const match = this.evaluateOrderMatch(itemOrder, box);
      // Charge exact menu price ordered by the customer! (Falls back to getMartabakTotalPrice for legacy orders)
      const menuPrice = itemOrder?.menuPriceIdr > 0
        ? (match.exactMatch ? itemOrder.menuPriceIdr : Math.round(itemOrder.menuPriceIdr * Math.max(0.7, 1 - match.penalty * 0.4)))
        : this.getMartabakTotalPrice(box);
      const portionPrice = menuPrice;

      customer.qtyReceived++;
      customer.pendingTotal += portionPrice;
      avgPenalty += match.penalty;
      avgRecipeBonus += (match.recipeBonus || 0);
      avgTemp = Math.min(avgTemp, box.serveTemp || 90);
      avgQuality = Math.min(avgQuality, box.quality || 85);

      if (match.exactMatch) {
        customer.matchedCount = (customer.matchedCount || 0) + 1;
        this.save.dailyStats.matchedServed = (this.save.dailyStats.matchedServed || 0) + 1;
        if (this.shiftStats) this.shiftStats.matchedServed++;
      } else {
        allExact = false;
        if (match.note) notes.push(match.note);
      }
      if (tier.total >= 3) this.save.dailyStats.jumboSold = (this.save.dailyStats.jumboSold || 0) + 1;
      if (match.packedMatch) this.save.dailyStats.packedComplete = (this.save.dailyStats.packedComplete || 0) + 1;
      if (this.save.geo?.isInternational) this.addCountryFame(Math.max(3, tier.fameBonus + (match.exactMatch ? 1 : 0)));
      if (tier.isViral) callbacks.onToast?.(`📸 VIRAL! Martabak Sapi ${tier.total} Telur (${tier.tier}) direkam pembeli!`);
      this.save.dailyStats.portionsSold++;
      this.save.totalPortionsSold++;
      if (this.shiftStats) {
        this.shiftStats.portionsSold++;
        this.shiftStats.estimatedHpp += this.estimateBoxHpp(box);
      }
    }

    customer.bagBounce = 1.0;
    if (notes.length) {
      callbacks.onToast?.(`💬 ${customer.style.name}: "${notes[0]}"`, 2200);
    }
    const pen = boxes.length ? Math.max(0, (avgPenalty - avgRecipeBonus) / boxes.length) : 0;
    this._checkCustomerOrderComplete(customer, avgTemp >= 68, avgQuality >= 68, callbacks, false, allExact, bestTier, pen);
  }

  _finishPortionHandover(callbacks) {
    const customer = this.customers.find((c) => c.id === this.cutBoard.deliverTargetCustomerId) || this.getFrontCustomer();
    if (!customer) {
      this.cutBoard = this._emptyCutBoard();
      return;
    }

    const cb = this.cutBoard;
    const tier = getMartabakEggTier(cb.chickenEggs || 0, cb.duckEggs || 0);
    const match = this.evaluateOrderMatch(customer.order, cb);
    const portionPrice = customer.order?.menuPriceIdr > 0
      ? (match.exactMatch ? customer.order.menuPriceIdr : Math.round(customer.order.menuPriceIdr * Math.max(0.7, 1 - match.penalty * 0.4)))
      : this.getMartabakTotalPrice(cb);
    const isPipingHot = (cb.serveTemp || 90) >= 68;
    const isWellChopped = (cb.quality || 85) >= 68;

    customer.qtyReceived++;
    customer.pendingTotal += portionPrice;
    customer.bagBounce = 1.0;
    if (match.exactMatch) {
      customer.matchedCount = (customer.matchedCount || 0) + 1;
      this.save.dailyStats.matchedServed = (this.save.dailyStats.matchedServed || 0) + 1;
    } else if (match.note) {
      callbacks.onToast?.(`💬 ${customer.style.name}: "${match.note}"`, 2200);
    }
    if (tier.total >= 3) {
      this.save.dailyStats.jumboSold = (this.save.dailyStats.jumboSold || 0) + 1;
    }
    if (match.packedMatch) {
      this.save.dailyStats.packedComplete = (this.save.dailyStats.packedComplete || 0) + 1;
    }
    if (this.save.geo?.isInternational) {
      this.addCountryFame(Math.max(3, tier.fameBonus + (match.exactMatch ? 1 : 0)));
    }
    if (tier.isViral) {
      callbacks.onToast?.(`📸 VIRAL! Martabak Sapi ${tier.total} Telur (${tier.tier}) direkam pembeli!`);
    }
    this.save.dailyStats.portionsSold++;
    this.save.totalPortionsSold++;
    if (this.shiftStats) {
      this.shiftStats.portionsSold++;
      this.shiftStats.estimatedHpp += this.estimateBoxHpp(cb);
      if (match.exactMatch) this.shiftStats.matchedServed++;
    }

    this.cutBoard = this._emptyCutBoard();
    this._checkCustomerOrderComplete(customer, isPipingHot, isWellChopped, callbacks, false, match.exactMatch, tier, match.penalty);
  }

  _checkCustomerOrderComplete(customer, isPipingHot, isWellChopped, callbacks, byEmployee = false, matchedVariant = true, eggTier = null, orderPenalty = 0) {
    const finishedAll = customer.qtyReceived >= customer.qtyWanted;

    let stars = isPipingHot && isWellChopped ? 4.88 : 4.25;
    stars += (this.getActiveChairObj().ratingBonus || 0);
    if (this.prepTasks?.chili) stars += 0.06;
    stars += Math.min(0.12, (this.save.ownedRecipes?.length || 0) * 0.04);
    if (matchedVariant) stars += 0.15;
    else stars -= Math.max(0.2, orderPenalty || 0.3);
    if (eggTier) stars += (eggTier.ratingBonus || 0);
    if (this.save.hygiene < 35) stars -= 0.7;
    if (this.getPriceDemandFactor() < 0.7) stars -= 0.5;
    stars = Math.max(2.5, Math.min(5.0, stars));

    let paidTotal = 0;
    let commissionCut = 0;
    let vatCollectedNow = 0;
    let changeLowWarn = false;

    if (finishedAll) {
      const subtotal = customer.pendingTotal;
      const saleTax = this.computeSaleTaxes(subtotal);
      const grossTotal = saleTax.grossWithVat; // Harga menu + PPN/VAT asli negara aktif!
      vatCollectedNow = saleTax.vatAmount;

      if (!customer.isOjol && !customer.isHomeDelivery && !customer.isQRIS) {
        // Realistic cash change check scaled to active country's currency (e.g., 50rb/100rb in ID, €20/€50 in EU)
        const noteSmall = this.getScaledCost(50000, 'local');
        const noteBig = this.getScaledCost(100000, 'local');
        const minChangeCheck = this.getScaledCost(10000, 'local');
        const noteBill = grossTotal <= noteSmall ? noteSmall : noteBig;
        const changeNeed = Math.max(0, noteBill - grossTotal);
        if (changeNeed > minChangeCheck && (this.save.cash || 0) < changeNeed) {
          changeLowWarn = true;
          stars = Math.max(3.0, stars - 0.15);
        }
      }

      this.save.dailyStats.ratingSum += stars;
      this.save.dailyStats.ratingCount++;
      if (this.shiftStats) { this.shiftStats.ratingSum += stars; this.shiftStats.ratingCount++; }
      this.save.rating = Number(Math.max(2.0, Math.min(5.0, this.save.rating * 0.90 + stars * 0.10)).toFixed(2));

      // Artisan Golden Craft Streak & Tamu VIP / Kritikus Kuliner Prestige Reward (NO fake tip — pure reputation & demand!)
      if (matchedVariant && isPipingHot && isWellChopped && !byEmployee) {
        this.craftStreak = (this.craftStreak || 0) + 1;
        this.bestCraftStreak = Math.max(this.bestCraftStreak || 0, this.craftStreak);
        if (this.craftStreak >= 3) {
          this.save.rating = Number(Math.min(5.0, this.save.rating + 0.02).toFixed(2));
        }
      } else if (!byEmployee) {
        this.craftStreak = 0;
      }

      if (customer.isVipCritic && matchedVariant && isWellChopped) {
        this.save.rating = Number(Math.min(5.0, this.save.rating + 0.10).toFixed(2));
        this.vipSurgeTimer = 60;
        if (this.save.geo?.isInternational) this.addCountryFame(8);
        this._pushReview(
          `${customer.style.name} 👑`,
          'Kritikus Kuliner',
          5,
          `Kulit renyah keemasan & takaran daging sapi pas! Layak antre panjang di ${this.save.geo.district || this.save.geo.city}!`
        );
      }

      // Grow Loyal Regular Customer relationship (❤️ Langganan Tetap after 2+ satisfied visits!)
      if (!customer.isOjol && stars >= 4.4 && (customer.matchedCount || 0) > 0) {
        if (!this.save.regularCustomers) this.save.regularCustomers = {};
        const nm = customer.style.name;
        this.save.regularCustomers[nm] = (this.save.regularCustomers[nm] || 0) + 1;
      }

      const econ = this.getEconomy();
      // Record real-world Country Consumption Tax (PPN 12% ID / MwSt 19% DE / GST 9% SG / etc.) + Micro-Business Income Tax (PPh UMKM 0.5%)!
      this.save.finance.vatOwed = (this.save.finance.vatOwed || 0) + saleTax.vatAmount;
      this.save.finance.taxOwed = (this.save.finance.taxOwed || 0) + saleTax.incomeTax;
      this.save.dailyStats.vatCollected = (this.save.dailyStats.vatCollected || 0) + saleTax.vatAmount;
      this.save.dailyStats.incomeTaxAccrued = (this.save.dailyStats.incomeTaxAccrued || 0) + saleTax.incomeTax;
      if (this.shiftStats) {
        this.shiftStats.vatCollected = (this.shiftStats.vatCollected || 0) + saleTax.vatAmount;
        this.shiftStats.incomeTaxAccrued = (this.shiftStats.incomeTaxAccrued || 0) + saleTax.incomeTax;
      }
      const vatNote = saleTax.vatAmount > 0 ? ` (+${saleTax.vatLabel} ${this.fmt(saleTax.vatAmount)})` : '';

      if (customer.isHomeDelivery) {
        // Dispatch Employee on your Motorbike/Pick-Up to deliver to the customer's house (0% Ojol commission + Ongkir!)
        const courierCheck = this.canUseEmployeeCourier();
        this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.02).toFixed(2)));
        if (courierCheck.ok) {
          const km = customer.deliveryKm || 2.5;
          const fee = customer.deliveryFee || this.getScaledCost(7000, 'local');
          const trip = this.consumeVehicleTrip(km * 2); // Pergi + Pulang!
          const rideSec = Math.round(14 + km * 3.0);
          this.employeeDelivery = {
            customerName: customer.style.name,
            km,
            timer: rideSec,
            totalTime: rideSec,
            payout: subtotal,
            vatAmount: saleTax.vatAmount,
            vatLabel: saleTax.vatLabel,
            deliveryFee: fee,
            boxesCount: customer.qtyWanted,
            vehicleId: this.save.activeVehicle,
            fuelUsed: trip.fuelUsed
          };
          paidTotal = 0; // Paid in full when employee arrives & returns!
          callbacks.onToast?.(`🛵 ${this.save.employee.name} berangkat antar ke ${customer.style.name} (${km} km • 0% Komisi • -${trip.fuelUsed}% bensin)!`, 3200);
        } else {
          // Fallback to Ojol (-18% on food subtotal; VAT passed straight to state tax obligation!)
          commissionCut = Math.round(subtotal * OJOL_COMMISSION_RATE);
          const netFood = Math.max(0, subtotal - commissionCut);
          paidTotal = netFood + saleTax.vatAmount;
          this.save.dana += paidTotal;
          this.save.dailyStats.danaSales += netFood;
          this.save.dailyStats.ojolCommission += commissionCut;
          if (this.shiftStats) { this.shiftStats.danaSales += netFood; this.shiftStats.ojolCommission += commissionCut; }
          this.qrisFlashTimer = 1.0;
          this.addTransaction(econ.ewalletName, paidTotal, `Ojol Cadangan (-18%${vatNote})`);
        }
      } else if (customer.isOjol) {
        // Real 18% Delivery platform commission on food subtotal + country VAT passed through to tax obligation!
        commissionCut = Math.round(subtotal * OJOL_COMMISSION_RATE);
        const netFood = Math.max(0, subtotal - commissionCut);
        paidTotal = netFood + saleTax.vatAmount;
        this.save.dana += paidTotal;
        this.save.dailyStats.danaSales += netFood;
        this.save.dailyStats.ojolCommission += commissionCut;
        if (this.shiftStats) { this.shiftStats.danaSales += netFood; this.shiftStats.ojolCommission += commissionCut; }
        this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.04).toFixed(2)));
        this.qrisFlashTimer = 1.0;
        const delivIdx = customer.platform.id === 'grab' ? 1 : customer.platform.id === 'shopeefood' ? 2 : 0;
        const delivName = (econ.deliveryBrands && econ.deliveryBrands[delivIdx]) || customer.platform.brand;
        this.addTransaction(econ.ewalletName, paidTotal, `${delivName} (-18%: -${this.fmt(commissionCut)})${vatNote}`);
      } else if (customer.isQRIS) {
        paidTotal = grossTotal;
        this.save.dana += paidTotal;
        this.save.dailyStats.danaSales += subtotal;
        if (this.shiftStats) this.shiftStats.danaSales += subtotal;
        this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.01).toFixed(2)));
        this.qrisFlashTimer = 1.0;
        this.addTransaction(econ.ewalletName, paidTotal, `${econ.ewalletName} ${customer.style.name}${vatNote}`);
      } else {
        paidTotal = grossTotal;
        this.save.cash += paidTotal;
        this.save.dailyStats.cashSales += subtotal;
        if (this.shiftStats) this.shiftStats.cashSales += subtotal;
        this.addTransaction('Tunai', paidTotal, `${customer.style.name}${vatNote}`);
        if (changeLowWarn) {
          callbacks.onToast?.(`💵 Uang kembalian di laci kurang! Tarik Tunai dari ${econ.ewalletName}/Bank`, 3000);
        }
      }

      customer.mood = isPipingHot ? 'delighted' : 'happy';
      customer.leaving = true;
      customer.leaveTimer = 0;
      // Re-match any leftover stagedBoxes (e.g. from cooking 2P/3P for a 1-box customer) to the NEXT front buyer!
      this._resyncStagedBoxesToFront();
      this.save.totalServed++;
      this.save.dailyStats.served++;
      if (customer.isOjol || customer.isHomeDelivery) this.save.dailyStats.ojolServed++;
      if (this.shiftStats) {
        this.shiftStats.served++;
        if (customer.isOjol || customer.isHomeDelivery) this.shiftStats.ojolServed++;
      }

      // Authentic Google Maps / GoFood / GrabFood Customer Reviews!
      if (Math.random() < 0.42) {
        const src = customer.isOjol ? customer.platform.brand : 'Google Maps';
        const locName = this.save.geo.district || this.save.geo.city || 'sini';
        const msg = stars >= 4.7
          ? (customer.isOjol ? `Orderan Martabak cepat siap di ${locName}, krispi, hangat & sambal acar lengkap!` : (this.save.geo?.isInternational ? `Incredible crispy Indonesian Martabak Telor in ${locName}! Loved watching the dough spinning!` : `Mantap banget Martabak Telor di ${locName}, kulit krispi & isian daging sapi tebel!`))
          : (this.save.hygiene < 40 ? `Enak sih tapi wajannya agak kotor, tolong sering dibersihkan ya.` : `Porsinya oke, lumayan buat camilan malam di ${locName}.`);
        this._pushReview(customer.style.name, src, Math.round(stars), msg);
      }
    }

    this.persist();
    callbacks.onHandoverComplete?.({
      customer,
      finishedAll,
      paidTotal,
      vatAmount: vatCollectedNow,
      commissionCut,
      isPipingHot,
      isOjol: customer.isOjol,
      isHomeDelivery: !!customer.isHomeDelivery,
      dispatchedByEmployee: !!(customer.isHomeDelivery && this.employeeDelivery),
      isQRIS: customer.isQRIS,
      byEmployee
    });
    return finishedAll;
  }

  _finishEmployeeDelivery(callbacks = {}) {
    const del = this.employeeDelivery;
    this.employeeDelivery = null;
    if (!del) return;
    const econ = this.getEconomy();
    const netEarned = (del.payout || 0) + (del.deliveryFee || 0);
    const vatAmt = Math.round(del.vatAmount || 0);
    const totalPaid = netEarned + vatAmt;
    this.save.dana += totalPaid;
    this.save.dailyStats.danaSales += netEarned;
    if (this.shiftStats) this.shiftStats.danaSales += netEarned;
    this.qrisFlashTimer = 1.0;
    const empName = this.save.employee?.name || 'Karyawan';
    const vatSuffix = vatAmt > 0 ? ` + ${del.vatLabel || econ.vatLabel}` : '';
    this.addTransaction(econ.ewalletName, totalPaid, `🛵 Kurir ${empName} (${del.km}km • 0% Komisi + Ongkir ${this.fmt(del.deliveryFee)}${vatSuffix})`);
    this.employeeBubble = { text: `🏠 Terantar! +${this.fmtShort(totalPaid)}`, timer: 2.6 };
    callbacks.onEmployeeDeliveryReturn?.({ ...del, totalPaid, empName });
    this.persist();
  }

  // ==================== SHOP, LAPAK, PROPERTY, PHONE, DATA, UPGRADE LV10 & VEHICLE ACTIONS ====================
  buyStock(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return false;
    const perm = this.canBuyStockNow(stockId);
    if (!perm.allowed) return false;
    const maxCap = this.getStockMax(item);
    const current = this.save.stock[stockId] || 0;
    const { cost } = this.getStockMarketInfo(item);
    if (current >= maxCap || !this.spendMoney(cost, false, perm.isWarung ? `Beli Warung: ${item.name}` : `Belanja Pasar: ${item.name}`)) return false;

    this.save.dailyStats.shopExpenses += cost;
    if (this.shiftStats) this.shiftStats.shopExpenses += cost;
    this.save.stock[stockId] = Math.min(maxCap, current + item.packQty);
    this.persist();
    return true;
  }

  restockAllNeeded() {
    let bought = 0;
    for (const item of STOCK_ITEMS) {
      if (!this.canBuyStockNow(item.id).allowed) continue;
      const maxCap = this.getStockMax(item);
      const safeCap = this.getSafeColdCapacity(item);
      const targetCap = item.perishable ? Math.min(maxCap, Math.max(20, safeCap)) : maxCap;
      const threshold = item.id === 'lpg' ? 2 : targetCap * 0.60;
      const { cost } = this.getStockMarketInfo(item);
      if ((this.save.stock[item.id] || 0) < threshold && this.save.cash >= cost) {
        if (this.buyStock(item.id)) bought++;
      }
    }
    return bought;
  }

  buyUpgrade(upgradeId) {
    const upg = UPGRADES.find((u) => u.id === upgradeId);
    if (!upg) return false;
    const lvl = this.save.upgrades[upgradeId] || 1;
    if (lvl >= upg.maxLevel) return false;
    const cost = this.getScaledCost(upg.costs[lvl - 1], 'property');
    if (!this.spendMoney(cost, true, `Upgrade ${upg.name} Lv.${lvl + 1}`)) return false;

    this.save.dailyStats.shopExpenses += cost;
    this.save.upgrades[upgradeId] = lvl + 1;
    this.persist();
    return true;
  }

  buyStockFill(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return 0;
    let bought = 0;
    const maxCap = this.getStockMax(item);
    const minWorthwhileGap = Math.max(1, Math.ceil((item.packQty || 1) * 0.5));
    while (bought < 10) {
      const gap = maxCap - (this.save.stock[stockId] || 0);
      // Never waste full pack cash on tiny leftover headroom (< 50% of a pack)!
      if (gap < minWorthwhileGap) break;
      if (!this.buyStock(stockId)) break;
      bought++;
    }
    return bought;
  }

  buyPromoCampaign(promoId) {
    const p = PROMO_CAMPAIGNS.find((x) => x.id === promoId);
    if (!p) return { ok: false, reason: 'Promo tidak ditemukan' };
    const cost = this.getScaledCost(p.cost, 'local');
    if (p.instantClean) {
      if (!this.spendMoney(cost, false, p.name)) return { ok: false, reason: `Tunai kurang (${this.fmt(cost)})` };
      this.save.dailyStats.shopExpenses += cost;
      this.save.hygiene = 100;
      this.save.wokOilPct = 100;
      this.save.rating = Math.min(5.0, Number((this.save.rating + 0.04).toFixed(2)));
      this.persist();
      return { ok: true, msg: '🧴 Wajan 100% kinclong, minyak wajan baru 100% & rating naik!' };
    }
    if (!this.spendMoney(cost, true, `Promo: ${p.name}`)) return { ok: false, reason: `Tunai kurang (${this.fmt(cost)})` };
    this.save.dailyStats.shopExpenses += cost;
    this.activePromo = {
      id: p.id,
      name: p.name,
      icon: p.icon,
      timer: p.durationSec,
      crowdMult: p.crowdMult,
      ojolMult: p.ojolMult
    };
    if (p.givesReview) {
      this._pushReview('Food Vlogger Partner', 'TikTok / IG', 5, `Wajib coba Martabak Telor Indonesia di ${this.save.geo.district || this.save.geo.city}! Kulitnya krispi parah!`);
      this.save.rating = Math.min(5.0, Number((this.save.rating + 0.06).toFixed(2)));
    }
    this.persist();
    return { ok: true, msg: `${p.icon} ${p.name} aktif sekarang!` };
  }

  buySecretRecipe(recipeId) {
    const rec = SECRET_RECIPES.find((r) => r.id === recipeId);
    if (!rec || (this.save.ownedRecipes || []).includes(recipeId)) return false;
    const cost = this.getScaledCost(rec.price, 'property');
    if (!this.spendMoney(cost, true, `Beli ${rec.name}`)) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.ownedRecipes.push(recipeId);
    this.persist();
    return true;
  }

  buyOrEquipPackaging(packId) {
    const pk = PACKAGING_TIERS.find((p) => p.id === packId);
    if (!pk) return false;
    if ((this.save.ownedPackaging || []).includes(packId)) {
      this.save.packagingId = packId;
      this.persist();
      return true;
    }
    const cost = this.getScaledCost(pk.price, 'property');
    if (!this.spendMoney(cost, true, `Buka ${pk.name}`)) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.ownedPackaging.push(packId);
    this.save.packagingId = packId;
    this.persist();
    return true;
  }

  trainEmployee() {
    const emp = this.save.employee;
    if (!emp.hired) return { ok: false, reason: 'Belum ada karyawan' };
    const lvl = emp.trainLevel || 1;
    if (lvl >= 5) return { ok: false, reason: 'Pelatihan sudah maksimal Lv.5!' };
    const cost = this.getScaledCost(450000 * lvl, 'property');
    if (!this.spendMoney(cost, true, `Pelatihan ${emp.name} Lv.${lvl + 1}`)) return { ok: false, reason: `Butuh Tunai ${this.fmt(cost)}` };
    this.save.dailyStats.shopExpenses += cost;
    emp.trainLevel = lvl + 1;
    emp.mood = Math.min(100, (emp.mood || 80) + 12);
    this.persist();
    return { ok: true, lvl: emp.trainLevel };
  }

  rentWeeklyLapak(locId, days = 7) {
    const loc = LOCATIONS.find((l) => l.id === locId);
    if (!loc) return false;
    const rawFee = days >= 30 ? (loc.monthlyFee || loc.weeklyFee * 4) : loc.weeklyFee;
    const fee = this.getScaledCost(rawFee, 'local');
    if (!fee || fee <= 0) return false;
    if (loc.requiresVehicle) {
      if (!this.ownsMotor()) return false;
      if (!this.hasMotor() && !this.employeeDelivery) {
        this.save.activeVehicle = this.save.ownedVehicles.includes('pickup') ? 'pickup' : 'rxking';
      }
    }
    if (!this.spendMoney(fee, true, `Kontrak ${days}Hr ${loc.name}`)) return false;
    this.save.dailyStats.shopExpenses += fee;
    this.save.activeLocation = loc.id;
    const prevDays = (this.save.lapakContract?.locationId === loc.id && (this.save.lapakContract.daysLeft || 0) > 0)
      ? this.save.lapakContract.daysLeft
      : 0;
    this.save.lapakContract = { locationId: loc.id, daysLeft: prevDays + days };
    this.persist();
    return true;
  }

  selectLapakDaily(locId) {
    const loc = LOCATIONS.find((l) => l.id === locId);
    if (!loc) return { ok: false, reason: 'Lapak tidak valid' };
    if (loc.requiresVehicle) {
      if (!this.ownsMotor()) return { ok: false, reason: 'Butuh Yamaha RX-King atau Pick-Up!' };
      if (!this.hasMotor() && !this.employeeDelivery) {
        this.save.activeVehicle = this.save.ownedVehicles.includes('pickup') ? 'pickup' : 'rxking';
      }
    }
    if (loc.id === 'ruko_milik' && !this.save.finance.ownedRuko) return { ok: false, reason: 'Beli Ruko SHM dulu!' };
    const hasContract = this.save.lapakContract.locationId === loc.id && this.save.lapakContract.daysLeft > 0;
    const dailyFee = this.getScaledCost(loc.dailyFee, 'local');
    const curCycle = this.save.cycleDay || 1;
    const lapakKey = `${curCycle}:${loc.id}`;
    if (this.mode !== 'home' && this.mode !== 'prep' && !hasContract && dailyFee > 0 && this.save.activeLocation !== loc.id && this.save.lastLapakPaidKey !== lapakKey) {
      if (!this.spendMoney(dailyFee, false, `Sewa Harian ${loc.name}`)) {
        return { ok: false, reason: `Butuh Tunai ${this.fmt(dailyFee)} untuk sewa harian` };
      }
      this.save.lastLapakPaidKey = lapakKey;
      this.save.dailyStats.transportLapakCost += dailyFee;
      if (this.shiftStats) this.shiftStats.transportLapakCost += dailyFee;
    }
    this.save.activeLocation = loc.id;
    this.persist();
    return { ok: true };
  }

  buyHome(homeId) {
    const home = HOMES.find((h) => h.id === homeId);
    if (!home) return false;
    if (this.save.ownedHomes.includes(homeId)) {
      this.save.homeId = homeId;
      this.persist();
      return true;
    }
    const price = this.getScaledCost(home.price, 'property');
    if (!this.spendMoney(price, true, `Properti: ${home.name}`)) return false;
    this.save.dailyStats.shopExpenses += price;
    this.save.ownedHomes.push(homeId);
    this.save.homeId = homeId;
    this.persist();
    return true;
  }

  buyPhone(phoneId) {
    const ph = PHONES.find((p) => p.id === phoneId);
    if (!ph || this.save.ownedPhones.includes(phoneId)) return false;
    const price = this.getScaledCost(ph.price, 'global');
    if (!this.spendMoney(price, true, `Beli ${ph.name}`)) return false;
    this.save.dailyStats.shopExpenses += price;
    this.save.ownedPhones.push(phoneId);
    this.save.phoneId = phoneId;
    this.persist();
    return true;
  }

  buyHousehold(itemId) {
    const item = HOUSEHOLD_ITEMS.find((h) => h.id === itemId);
    if (!item || this.save.ownedHousehold.includes(itemId)) return false;
    const price = this.getScaledCost(item.price, 'global');
    if (!this.spendMoney(price, true, `Beli ${item.name}`)) return false;
    this.save.dailyStats.shopExpenses += price;
    this.save.ownedHousehold.push(itemId);
    this.persist();
    return true;
  }

  buyVehicle(vehId) {
    const veh = VEHICLES.find((v) => v.id === vehId);
    if (!veh || this.save.ownedVehicles.includes(vehId)) return false;
    const price = this.getScaledCost(veh.price, 'global');
    if (!this.spendMoney(price, true, `Beli ${veh.name}`)) return false;
    this.save.dailyStats.shopExpenses += price;
    this.save.ownedVehicles.push(vehId);
    this.save.activeVehicle = vehId;
    this.save.fuelPct = 90;
    this.save.oilPct = 100;
    this.save.servicePct = 100;
    this.persist();
    return true;
  }

  buyFuel(fuelId) {
    if (!this.ownsMotor()) return false;
    const fuel = FUEL_OPTIONS.find((f) => f.id === fuelId);
    if (!fuel || this.save.fuelPct >= 99) return false;
    const price = this.getScaledCost(fuel.price, 'local');
    if (!this.spendMoney(price, true, `SPBU ${fuel.name}`)) return false;
    this.save.dailyStats.shopExpenses += price;
    this.save.fuelPct = Math.min(100, Number((this.save.fuelPct + fuel.fillPct).toFixed(1)));
    this.save.oilPct = Math.min(100, Number((this.save.oilPct + (fuel.oilBonus || 0)).toFixed(1)));
    this.persist();
    return true;
  }

  serviceEngineOil() {
    if (!this.ownsMotor() || this.save.oilPct >= 95) return false;
    const cost = this.getScaledCost(65000, 'local');
    if (!this.spendMoney(cost, false, 'Ganti Oli Kendaraan')) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.oilPct = 100;
    this.persist();
    return true;
  }

  serviceVehicle(serviceId = 'servis_ringan') {
    if (!this.ownsMotor()) return { ok: false, reason: 'Belum punya kendaraan!' };
    const opt = SERVICE_OPTIONS.find((s) => s.id === serviceId) || SERVICE_OPTIONS[0];
    if ((this.save.servicePct ?? 100) >= 95 && (this.save.oilPct ?? 100) >= 95) {
      return { ok: false, reason: 'Mesin kendaraan masih prima!' };
    }
    const cost = this.getScaledCost(opt.cost, 'local');
    if (!this.spendMoney(cost, false, opt.name)) {
      return { ok: false, reason: `Tunai kurang (${this.fmt(cost)})` };
    }
    this.save.dailyStats.shopExpenses += cost;
    this.save.servicePct = Math.min(100, (this.save.servicePct ?? 100) + opt.serviceGain);
    this.save.oilPct = Math.min(100, (this.save.oilPct ?? 100) + opt.oilGain);
    this.persist();
    return { ok: true, opt, cost };
  }

  buyRaincoat() {
    if (this.save.hasRaincoat) return false;
    const cost = this.getScaledCost(55000, 'local');
    if (!this.spendMoney(cost, false, 'Beli Jas Hujan')) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.hasRaincoat = true;
    this.persist();
    return true;
  }

  buyHomeToken(tokenId) {
    const tok = TOKEN_OPTIONS.find((t) => t.id === tokenId);
    if (!tok) return false;
    const cost = this.getScaledCost(tok.cost, 'local');
    if (!this.spendMoney(cost, true, tok.name)) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.homeKwh = Number((this.save.homeKwh + tok.kwhGain).toFixed(1));
    this.persist();
    return true;
  }

  buyDataPlan(planId) {
    const plan = DATA_PLANS.find((d) => d.id === planId);
    if (!plan) return false;
    const cost = this.getScaledCost(plan.cost, 'local');
    if (!this.spendMoney(cost, true, plan.name)) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.dataGb = Number((this.save.dataGb + plan.gbGain).toFixed(1));
    this.persist();
    return true;
  }

  // ==================== ENDGAME v8: MULTI-BRANCH, BANK/KUR/GOLD, RUKO SHM, CATERING, THR & REVIEWS ====================
  _pushReview(author, source, stars, text) {
    this.save.reviews.unshift({ author, source, stars, text, date: this.rt.dateCompact });
    if (this.save.reviews.length > 18) this.save.reviews.pop();
  }

  openBranchAtSpot(spot) {
    if (!spot) return { ok: false, reason: 'Lokasi tidak valid' };
    if (this.save.branches.some((b) => b.id === spot.id)) {
      return { ok: false, reason: `Kamu sudah punya cabang di ${spot.district}!` };
    }
    const cost = spot.branchSetupCost || (spot.isInternational ? 180000000 : 22000000);
    if (!this.spendMoney(cost, true, `Buka Cabang ${spot.district}`)) {
      return { ok: false, reason: `Modal buka cabang butuh ${this.fmt(cost)}` };
    }
    this.save.dailyStats.shopExpenses += cost;
    // Realistic hourly net profit after branch employee UMR 2026 & ingredients (long-term balanced ROI!)
    const hourlyNet = Math.round((spot.isInternational ? 72000 : 22000) * (spot.pricePower || 1.0));
    this.save.branches.push({
      id: spot.id,
      district: spot.district,
      city: spot.city,
      province: spot.province,
      country: spot.country,
      countryCode: spot.countryCode,
      lat: spot.lat,
      lon: spot.lon,
      umr2026: spot.umr2026,
      pricePower: spot.pricePower || 1.0,
      isInternational: !!spot.isInternational,
      stockPct: 100,
      needsService: false,
      pendingIncome: 0,
      totalEarned: 0,
      hourlyNet
    });
    this._pushReview('Media Kuliner', 'Berita Lokal', 5, `Cabang baru Martabak Telor Indonesia resmi dibuka di ${spot.district}, ${spot.province}!`);
    this.persist();
    return { ok: true, cost };
  }

  restockBranch(branchId) {
    const br = this.save.branches.find((b) => b.id === branchId);
    if (!br) return { ok: false, reason: 'Cabang tidak ditemukan' };
    const disc = this.getActiveVehicleObj().branchRestockDisc || 0;
    const baseCost = br.isInternational ? 2200000 : 420000;
    const cost = Math.round(baseCost * (1 - disc));
    if (!this.spendMoney(cost, true, `Kirim Stok Cabang ${br.district}`)) {
      return { ok: false, reason: `Butuh ${this.fmt(cost)} untuk kirim stok` };
    }
    br.stockPct = 100;
    br.needsService = false;
    this.persist();
    return { ok: true, cost };
  }

  claimAllBranchIncome() {
    let total = 0;
    for (const br of this.save.branches) {
      total += Math.round(br.pendingIncome || 0);
      br.pendingIncome = 0;
    }
    if (total <= 0) return 0;
    const econ = this.getEconomy();
    this.save.dana += total;
    // Passive branch profit goes to digital wallet without falsely inflating cart shift sales!
    this.addTransaction(econ.ewalletName, total, `Laba ${this.save.branches.length} Cabang`);
    this.persist();
    return total;
  }

  buyOwnRuko() {
    const ruko = LOCATIONS.find((l) => l.id === 'ruko_milik');
    if (!ruko || this.save.finance.ownedRuko) return false;
    const price = this.getScaledCost(ruko.buyPrice, 'property');
    if (!this.spendMoney(price, true, 'Beli Ruko SHM Sendiri')) return false;
    this.save.dailyStats.shopExpenses += price;
    this.save.finance.ownedRuko = true;
    this.save.activeLocation = 'ruko_milik';
    this.persist();
    return true;
  }

  getTodayGoldPrice() {
    const mult = getDailyMarketMultiplier(this.getCycleKey(), 'antam_gold', 1.0);
    return Math.round((GOLD_BASE_PRICE * (0.94 + (mult - 0.86) * 0.35)) / 5000) * 5000;
  }

  buyGold(grams = 1) {
    if (!Number.isFinite(grams) || grams <= 0) return false;
    const cost = this.getTodayGoldPrice() * grams;
    if (!this.spendMoney(cost, true, `Beli Emas Antam ${grams}g`)) return false;
    this.save.finance.goldGrams = Number(((this.save.finance.goldGrams || 0) + grams).toFixed(2));
    this.persist();
    return true;
  }

  sellGold(grams = 1) {
    if (!Number.isFinite(grams) || grams <= 0) return false;
    if ((this.save.finance.goldGrams || 0) < grams) return false;
    const gain = Math.round(this.getTodayGoldPrice() * grams * 0.97); // 3% realistic buyback spread
    this.save.finance.goldGrams = Number((this.save.finance.goldGrams - grams).toFixed(2));
    this.save.dana += gain;
    this.addTransaction(this.getEconomy().ewalletName, gain, `Jual Emas Antam ${grams}g`);
    this.persist();
    return true;
  }

  takeKurLoan(loanId) {
    const loan = KUR_LOANS.find((l) => l.id === loanId);
    if (!loan) return { ok: false, reason: 'Paket KUR tidak ada' };
    const isBri = !this.getEconomy().isInternational && this.save.finance.bankId === 'bri';
    const maxAllowedKol = (isBri && loan.id === 'kur_mikro') ? 3 : 2;
    if ((this.save.finance.slikKol || 1) > maxAllowedKol) {
      return { ok: false, reason: `SLIK OJK Kol ${this.save.finance.slikKol} — lunasi tunggakan Kartu Kredit / KUR dulu!` };
    }
    if ((this.save.finance.loanDebt || 0) > 350000000) return { ok: false, reason: 'Plafon pinjaman bank sudah penuh!' };
    const nibDisc = this.save.finance.nib ? 0.975 : 1.0; // NIB OSS lowers total interest!
    const briDisc = isBri ? 0.98 : 1.0; // Bank BRI perk: -2% diskon bunga KUR!
    const repay = Math.round(loan.totalRepay * nibDisc * briDisc);
    this.save.finance.bankBalance = (this.save.finance.bankBalance || 0) + loan.principal;
    this.save.finance.loanDebt = (this.save.finance.loanDebt || 0) + repay;
    this.addTransaction('Bank', loan.principal, `Cair ${loan.name} → Rekening Bank`);
    this.persist();
    return { ok: true, loan, repay };
  }

  repayKurLoan(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const debt = this.save.finance.loanDebt || 0;
    const pay = Math.min(debt, Math.round(amount), this.save.cash);
    if (pay <= 0) return false;
    if (!this.spendMoney(pay, true, 'Bayar Cicilan KUR Bank')) return false;
    this.save.finance.loanDebt = Math.max(0, debt - pay);
    if (this.save.finance.loanDebt === 0 && (this.save.finance.creditCard?.used || 0) === 0) {
      this.save.finance.slikKol = 1;
    }
    this.persist();
    return true;
  }

  // ==================== FULL BANKING, TABUNGAN KHUSUS, KARTU KREDIT/SLIK, VALAS, PEGADAIAN, NIB & PASPOR (the-driver-2!) ====================
  selectMainBank(bankId) {
    if (!INDONESIAN_BANKS.some((b) => b.id === bankId)) return false;
    this.save.finance.bankId = bankId;
    this.persist();
    return true;
  }

  getActiveBankName() {
    const econ = this.getEconomy();
    if (econ.isInternational) return econ.bankName;
    const b = INDONESIAN_BANKS.find((x) => x.id === (this.save.finance?.bankId || 'bca')) || INDONESIAN_BANKS[0];
    return b.name;
  }

  depositToMainBank(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal setor tidak valid' };
    const amt = Math.min(this.save.cash || 0, Math.round(amount));
    if (amt <= 0) return { ok: false, reason: 'Uang tunai kosong' };
    if (!this.spendMoney(amt, false, `Setor ATM ${this.getActiveBankName()}`)) return { ok: false, reason: 'Tunai kurang' };
    this.save.finance.bankBalance = (this.save.finance.bankBalance || 0) + amt;
    this.addTransaction('Bank', amt, `Setor Masuk ${this.getActiveBankName()}`);
    this.persist();
    return { ok: true, amount: amt };
  }

  withdrawFromMainBank(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal tarik tidak valid' };
    const bal = this.save.finance.bankBalance || 0;
    const amt = Math.min(bal, Math.round(amount));
    if (amt <= 0) return { ok: false, reason: 'Saldo rekening bank kosong' };
    this.save.finance.bankBalance = bal - amt;
    this.save.cash += amt;
    this.addTransaction('Bank', -amt, `Tarik ATM ${this.getActiveBankName()} (Gratis)`);
    this.addTransaction('Tunai', amt, 'Tarik Tunai ATM Bank');
    this.persist();
    return { ok: true, amount: amt };
  }

  transferEwalletToMainBank(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal transfer tidak valid' };
    const amt = Math.min(this.save.dana || 0, Math.round(amount));
    if (amt <= 0) return { ok: false, reason: `Saldo ${this.getEconomy().ewalletName} kosong` };
    this.save.dana -= amt;
    this.save.finance.bankBalance = (this.save.finance.bankBalance || 0) + amt;
    this.addTransaction(this.getEconomy().ewalletName, -amt, `Transfer ke ${this.getActiveBankName()} (Gratis)`);
    this.addTransaction('Bank', amt, `Masuk dari ${this.getEconomy().ewalletName}`);
    this.persist();
    return { ok: true, amount: amt };
  }

  moveToTabunganKhusus(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal tidak valid' };
    const amt = Math.min(this.save.finance.bankBalance || 0, Math.round(amount));
    if (amt <= 0) return { ok: false, reason: 'Setor dulu ke Rekening Bank utama!' };
    this.save.finance.bankBalance -= amt;
    this.save.finance.tabunganKhusus = (this.save.finance.tabunganKhusus || 0) + amt;
    this.addTransaction('Bank', -amt, 'Kunci ke Tabungan Khusus (Aman)');
    this.persist();
    return { ok: true, amount: amt };
  }

  takeFromTabunganKhusus(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal tidak valid' };
    const amt = Math.min(this.save.finance.tabunganKhusus || 0, Math.round(amount));
    if (amt <= 0) return { ok: false, reason: 'Tabungan Khusus kosong' };
    this.save.finance.tabunganKhusus -= amt;
    this.save.finance.bankBalance = (this.save.finance.bankBalance || 0) + amt;
    this.addTransaction('Bank', amt, 'Cairkan Tabungan Khusus');
    this.persist();
    return { ok: true, amount: amt };
  }

  getCreditCardLimit() {
    const base = 3000000;
    const branchBonus = (this.save.branches?.length || 0) * 5000000;
    const nibBonus = this.save.finance?.nib ? 2500000 : 0;
    const ratingBonus = this.save.rating >= 4.7 ? 2000000 : 0;
    const ci = Math.max(1, this.getCostIndex() * 0.5);
    const kolPenalty = (this.save.finance?.slikKol || 1) >= 4 ? 0 : 1;
    return Math.round((base + branchBonus + nibBonus + ratingBonus) * ci * kolPenalty);
  }

  activateCreditCard() {
    const cc = this.save.finance.creditCard || { active: false, limit: 3000000, used: 0, overdueCycles: 0 };
    if (cc.active) return { ok: false, reason: 'Kartu Kredit sudah aktif!' };
    if ((this.save.finance.slikKol || 1) >= 3) return { ok: false, reason: 'Perbaiki skor SLIK OJK dulu ke Kol 1-2!' };
    cc.active = true;
    cc.limit = this.getCreditCardLimit();
    this.save.finance.creditCard = cc;
    this.persist();
    return { ok: true, limit: cc.limit };
  }

  drawCreditCardCash(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal tidak valid' };
    const cc = this.save.finance.creditCard;
    if (!cc || !cc.active) return { ok: false, reason: 'Aktifkan Kartu Kredit / PayLater dulu!' };
    if ((this.save.finance.slikKol || 1) >= 4) return { ok: false, reason: 'Limit dibekukan (SLIK Kol 4-5)!' };
    cc.limit = this.getCreditCardLimit();
    const avail = Math.max(0, cc.limit - (cc.used || 0));
    const draw = Math.min(avail, Math.round(amount));
    if (draw <= 0) return { ok: false, reason: 'Sisa limit PayLater/CC habis!' };
    const billed = Math.round(draw * 1.03); // 3% cash-advance / PayLater fee
    cc.used = (cc.used || 0) + billed;
    this.save.cash += draw;
    this.addTransaction('Tunai', draw, `Tarik Dana PayLater/CC (+3%: ${this.fmt(billed)})`);
    this.persist();
    return { ok: true, draw, billed };
  }

  repayCreditCard(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, reason: 'Nominal tidak valid' };
    const cc = this.save.finance.creditCard;
    if (!cc || !cc.used) return { ok: false, reason: 'Tidak ada tagihan Kartu Kredit' };
    const pay = Math.min(cc.used, Math.round(amount), this.save.cash);
    if (pay <= 0) return { ok: false, reason: 'Uang tunai kurang untuk bayar tagihan' };
    if (!this.spendMoney(pay, false, 'Bayar Tagihan Kartu Kredit / PayLater')) return { ok: false, reason: 'Tunai kurang' };
    cc.used = Math.max(0, cc.used - pay);
    if (cc.used === 0) {
      cc.overdueCycles = 0;
      this.save.finance.slikKol = Math.max(1, (this.save.finance.slikKol || 1) - 1);
    }
    this.persist();
    return { ok: true, paid: pay };
  }

  _tickCreditCardAndSlik(cycles = 1) {
    const cc = this.save.finance?.creditCard;
    if (!cc || !cc.active || (cc.used || 0) <= 0) return;
    cc.used = Math.round(cc.used * Math.pow(1.015, cycles)); // 1.5% bunga per siklus jika belum lunas
    cc.overdueCycles = (cc.overdueCycles || 0) + cycles;
    if (cc.overdueCycles >= 3) {
      this.save.finance.slikKol = Math.min(5, (this.save.finance.slikKol || 1) + 1);
    }
  }

  _tickOverdueTaxes(cycles = 1) {
    const f = this.save.finance;
    if (!f) return;
    const totalOwed = this.getTotalTaxOwed();
    const threshold = this.getScaledCost(180000, 'local');
    if (totalOwed < threshold) {
      f.taxOverdueCycles = 0;
      return;
    }
    f.taxOverdueCycles = (f.taxOverdueCycles || 0) + cycles;
    if (f.taxOverdueCycles >= 4) {
      // Sanksi bunga keterlambatan setor pajak (2%/siklus pada pajak tertunggak besar) & penurunan skor SLIK
      const penalty = Math.round(totalOwed * 0.02 * cycles);
      f.taxOwed = (f.taxOwed || 0) + penalty;
      f.slikKol = Math.min(5, (f.slikKol || 1) + 1);
    }
  }

  // Money Changer / Tabungan Valas (Daily Fluctuating FX Rates — Live Bank Indonesia Baseline!)
  getValasRate(code) {
    const item = VALAS_CATALOG.find((v) => v.code === code);
    if (!item) return 18495;
    const cycleKey = this.getCycleKey();
    const mult = getDailyMarketMultiplier(cycleKey, `fx_${code}`, 1.0);
    // Gentle realistic daily FX fluctuation (-3% to +4%)
    const rate = item.baseRate * (0.97 + (mult - 0.88) * 0.25);
    return Math.round(rate * 100) / 100;
  }

  getValasSpread() {
    return (!this.getEconomy().isInternational && this.save.finance?.bankId === 'mandiri') ? 0.008 : 0.015;
  }

  buyValas(code, units) {
    const item = VALAS_CATALOG.find((v) => v.code === code);
    if (!item || !Number.isFinite(units) || units <= 0) return { ok: false, reason: 'Valas tidak ditemukan' };
    const rate = this.getValasRate(code);
    const costIdr = Math.round(units * rate * (1 + this.getValasSpread()));
    if (!this.spendMoney(costIdr, false, `Beli Valas ${item.symbol}${units} ${code}`)) {
      return { ok: false, reason: `Tunai kurang (butuh ${this.fmt(costIdr)})` };
    }
    if (!this.save.finance.valas) this.save.finance.valas = {};
    this.save.finance.valas[code] = Number(((this.save.finance.valas[code] || 0) + units).toFixed(2));
    this.persist();
    return { ok: true, costIdr, units, code };
  }

  sellValas(code, units) {
    if (!Number.isFinite(units) || units <= 0) return { ok: false, reason: 'Nominal valas tidak valid' };
    const item = VALAS_CATALOG.find((v) => v.code === code);
    const cur = (this.save.finance.valas && this.save.finance.valas[code]) || 0;
    const sellAmt = Math.min(cur, units);
    if (!item || sellAmt <= 0) return { ok: false, reason: `Saldo valas ${code} kosong` };
    const rate = this.getValasRate(code);
    const gainIdr = Math.round(sellAmt * rate * (1 - this.getValasSpread()));
    this.save.finance.valas[code] = Number(Math.max(0, cur - sellAmt).toFixed(2));
    this.save.cash += gainIdr;
    this.addTransaction('Tunai', gainIdr, `Tukar Valas ${item.symbol}${sellAmt} ${code} → Tunai`);
    this.persist();
    return { ok: true, gainIdr, units: sellAmt, code };
  }

  // Pegadaian Resmi (Gadai Emas Antam atau Yamaha RX-King untuk cairkan tunai cepat!)
  pawnGold(grams = 1) {
    if (!Number.isFinite(grams) || grams <= 0) return { ok: false, reason: 'Nominal gram tidak valid!' };
    if ((this.save.finance.goldGrams || 0) < grams) return { ok: false, reason: 'Emas Antam tidak cukup untuk digadai!' };
    const appraisal = this.getTodayGoldPrice() * grams;
    const loanCash = Math.round(appraisal * 0.78);
    const redeemCost = Math.round(loanCash * 1.05);
    this.save.finance.goldGrams = Number((this.save.finance.goldGrams - grams).toFixed(2));
    if (!Array.isArray(this.save.finance.pawned)) this.save.finance.pawned = [];
    this.save.finance.pawned.push({
      id: `pgd_${Date.now()}`,
      type: 'gold',
      qty: grams,
      label: `Emas Antam ${grams}g`,
      loanCash,
      redeemCost
    });
    this.save.cash += loanCash;
    this.addTransaction('Tunai', loanCash, `Gadai Emas ${grams}g (Pegadaian)`);
    this.persist();
    return { ok: true, loanCash, redeemCost };
  }

  pawnVehicle(vehId = 'rxking') {
    if (!this.save.ownedVehicles.includes(vehId)) return { ok: false, reason: 'Kendaraan belum dimiliki' };
    if (this.employeeDelivery && this.employeeDelivery.vehicleId === vehId) {
      return { ok: false, reason: 'Kendaraan sedang dipakai karyawan mengantar pesanan! Tunggu pulang dulu.' };
    }
    if ((this.save.finance.pawned || []).some((p) => p.type === 'vehicle' && p.vehId === vehId)) {
      return { ok: false, reason: 'Kendaraan sedang digadai!' };
    }
    const veh = VEHICLES.find((v) => v.id === vehId);
    if (!veh || !veh.price) return { ok: false, reason: 'Tidak bisa digadai' };
    const appraisal = this.getScaledCost(veh.price, 'global');
    const loanCash = Math.round(appraisal * 0.65);
    const redeemCost = Math.round(loanCash * 1.06);
    this.save.ownedVehicles = this.save.ownedVehicles.filter((v) => v !== vehId);
    if (this.save.activeVehicle === vehId) this.save.activeVehicle = this.save.ownedVehicles[0] || 'jalan_kaki';
    const rawLoc = LOCATIONS.find((l) => l.id === this.save.activeLocation);
    if (rawLoc?.requiresVehicle && !this.hasMotor()) {
      this.save.activeLocation = 'gang';
    }
    if (!Array.isArray(this.save.finance.pawned)) this.save.finance.pawned = [];
    this.save.finance.pawned.push({
      id: `pgd_${Date.now()}`,
      type: 'vehicle',
      vehId,
      label: veh.name,
      loanCash,
      redeemCost
    });
    this.save.cash += loanCash;
    this.addTransaction('Tunai', loanCash, `Gadai ${veh.name} (Pegadaian)`);
    this.persist();
    return { ok: true, loanCash, redeemCost };
  }

  redeemPawn(pawnId) {
    const list = this.save.finance.pawned || [];
    const idx = list.findIndex((p) => p.id === pawnId);
    if (idx < 0) return { ok: false, reason: 'Surat gadai tidak ditemukan' };
    const item = list[idx];
    if (!this.spendMoney(item.redeemCost, false, `Tebus Gadai: ${item.label}`)) {
      return { ok: false, reason: `Butuh Tunai ${this.fmt(item.redeemCost)} untuk menebus` };
    }
    list.splice(idx, 1);
    if (item.type === 'gold') {
      this.save.finance.goldGrams = Number(((this.save.finance.goldGrams || 0) + item.qty).toFixed(2));
    } else if (item.type === 'vehicle') {
      if (!this.save.ownedVehicles.includes(item.vehId)) this.save.ownedVehicles.push(item.vehId);
      this.save.activeVehicle = item.vehId;
    }
    this.persist();
    return { ok: true, item };
  }

  // NIB (OSS) Legalitas UMKM, Pajak PPh Final 0,5% & E-Paspor RI
  registerNib() {
    if (this.save.finance.nib) return { ok: false, reason: 'NIB OSS sudah terdaftar ✓' };
    const cost = this.getScaledCost(150000, 'local');
    if (!this.spendMoney(cost, false, 'Urus Legalitas NIB OSS & Materai')) {
      return { ok: false, reason: `Butuh Tunai ${this.fmt(cost)}` };
    }
    const num = `NIB-2026-${Math.floor(100000 + Math.random() * 899999)}`;
    this.save.finance.nib = { number: num, issuedAt: this.rt.dateKey };
    this.save.rating = Math.min(5.0, Number((this.save.rating + 0.08).toFixed(2)));
    this.persist();
    return { ok: true, number: num };
  }

  payUmkmTax() {
    const vatOwed = Math.round(this.save.finance.vatOwed || 0);
    const incOwed = Math.round(this.save.finance.taxOwed || 0);
    const owed = vatOwed + incOwed;
    if (owed <= 0) return { ok: false, reason: 'Tidak ada pajak tertunggak ✓' };
    const tax = this.getTaxInfo();
    const txLabel = vatOwed > 0 && incOwed > 0
      ? `Setor Pajak ${tax.taxAuthority} (${tax.vatLabel} + ${tax.incomeTaxName})`
      : vatOwed > 0
        ? `Setor ${tax.vatLabel} (${tax.taxAuthority})`
        : `Setor ${tax.incomeTaxName} (${tax.taxAuthority})`;
    if (!this.spendMoney(owed, false, txLabel)) {
      return { ok: false, reason: `Butuh Tunai ${this.fmt(owed)} (tarik dulu dari ${this.getEconomy().ewalletName}/Bank jika kurang)` };
    }
    this.save.finance.vatOwed = 0;
    this.save.finance.taxOwed = 0;
    this.save.finance.taxOverdueCycles = 0;
    this.save.rating = Math.min(5.0, Number((this.save.rating + 0.05).toFixed(2)));
    this.save.finance.slikKol = Math.max(1, (this.save.finance.slikKol || 1) - 1);
    this.persist();
    return { ok: true, paid: owed, vatPaid: vatOwed, incomePaid: incOwed, authority: tax.taxAuthority, vatLabel: tax.vatLabel };
  }

  buyPassport() {
    if (this.save.finance.hasPassport) return { ok: false, reason: 'E-Paspor sudah aktif ✓' };
    const cost = 650000;
    if (!this.spendMoney(cost, false, 'Pembuatan E-Paspor RI (Imigrasi)')) {
      return { ok: false, reason: `Butuh Tunai ${this.fmt(cost)}` };
    }
    this.save.finance.hasPassport = true;
    this.persist();
    return { ok: true };
  }

  depositToBank(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const amt = Math.min(Math.round(amount), this.save.cash);
    if (amt <= 0) return false;
    if (!this.spendMoney(amt, true, 'Setor Deposito Bank')) return false;
    this.save.finance.depositBalance = (this.save.finance.depositBalance || 0) + amt;
    this.persist();
    return true;
  }

  withdrawFromBank(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return false;
    const bal = this.save.finance.depositBalance || 0;
    const amt = Math.min(bal, Math.round(amount));
    if (amt <= 0) return false;
    this.save.finance.depositBalance = bal - amt;
    this.save.dana += amt;
    this.addTransaction(this.getEconomy().ewalletName, amt, 'Tarik Deposito Bank');
    this.persist();
    return true;
  }

  sendMoneyToKampung(giftId) {
    const g = KAMPUNG_GIFTS.find((x) => x.id === giftId);
    if (!g) return false;
    if (!this.spendMoney(g.cost, true, g.name)) return false;
    this.save.finance.totalKampungSent = (this.save.finance.totalKampungSent || 0) + g.cost;
    this.save.health = Math.min(100, this.save.health + g.healthGain);
    this.save.hunger = Math.min(100, this.save.hunger + 18);
    this.save.rating = Number(Math.min(5.0, this.save.rating + g.ratingGain).toFixed(2));
    this.persist();
    return true;
  }

  // Pre-Order Bukber / Borongan Katering (15 porsi Martabak Telor Sapi — muncul ACAK 3–4× seminggu berdasarkan hari game!)
  acceptCateringOrder() {
    if (!this.isCateringAvailableToday()) {
      return { ok: false, reason: 'Belum ada pesanan borongan hari ini — biasanya masuk acak 3–4× seminggu!' };
    }
    const cycleKey = this.getCycleKey();
    if (this.save.finance.lastCateringDate === cycleKey) {
      return { ok: false, reason: 'Borongan/Pre-Order di hari ini sudah selesai ✓' };
    }
    if ((this.save.stock.buns || 0) < 15 || (this.save.stock.eggs || 0) < 30 || (this.save.stock.beef || 0) < 15 || (this.save.stock.oil || 0) < 10 || (this.save.stock.wrappers || 0) < 15) {
      return { ok: false, reason: 'Butuh minimal 15 kulit, 30 telur, 15 daging sapi, 10 minyak & 15 dus!' };
    }
    this.save.stock.buns -= 15;
    this.save.stock.eggs -= 30;
    this.save.stock.beef -= 15;
    this.save.stock.oil -= 10;
    this.save.stock.wrappers -= 15;

    const perPortion = this.getBaseMenuPrice('beef');
    const subtotal = Math.round(perPortion * 15 * 1.15); // +15% paket lengkap!
    const saleTax = this.computeSaleTaxes(subtotal);
    const totalPay = saleTax.grossWithVat;
    this.save.dana += totalPay;
    this.save.finance.vatOwed = (this.save.finance.vatOwed || 0) + saleTax.vatAmount;
    this.save.finance.taxOwed = (this.save.finance.taxOwed || 0) + saleTax.incomeTax;
    this.save.dailyStats.danaSales += subtotal;
    this.save.dailyStats.vatCollected = (this.save.dailyStats.vatCollected || 0) + saleTax.vatAmount;
    this.save.dailyStats.incomeTaxAccrued = (this.save.dailyStats.incomeTaxAccrued || 0) + saleTax.incomeTax;
    this.save.dailyStats.portionsSold += 15;
    this.save.totalPortionsSold += 15;
    if (this.shiftStats) {
      this.shiftStats.danaSales += subtotal;
      this.shiftStats.vatCollected = (this.shiftStats.vatCollected || 0) + saleTax.vatAmount;
      this.shiftStats.incomeTaxAccrued = (this.shiftStats.incomeTaxAccrued || 0) + saleTax.incomeTax;
      this.shiftStats.portionsSold += 15;
      this.shiftStats.estimatedHpp += 15 * this.estimateBoxHpp({ chickenEggs: 2, duckEggs: 0 });
    }
    this.save.finance.lastCateringDate = cycleKey;
    const label = this.rt.events.isRamadhan ? 'Pre-Order Bukber (15p)' : 'Borongan Katering Kantor (15p)';
    const vatTag = saleTax.vatAmount > 0 ? ` (+${saleTax.vatLabel})` : '';
    this.addTransaction(this.getEconomy().ewalletName, totalPay, `${label}${vatTag}`);
    this._pushReview('Panitia Acara', 'Google Maps', 5, `Pesan 15 porsi ${label} datang hangat semua, top!`);
    this.persist();
    return { ok: true, totalPay, subtotal, vatAmount: saleTax.vatAmount, label };
  }

  payEmployeeThr() {
    const emp = this.save.employee;
    if (!emp.hired) return { ok: false, reason: 'Belum punya karyawan' };
    if (this.save.finance.thrPaidYear === this.rt.year) return { ok: false, reason: 'THR tahun ini sudah dibayar ✓' };
    const thr = emp.monthlySalary;
    if (!this.spendMoney(thr, true, `THR Lebaran ${emp.name}`)) return { ok: false, reason: `Butuh ${this.fmt(thr)} untuk THR` };
    this.save.dailyStats.salaryPaid += thr;
    this.save.finance.thrPaidYear = this.rt.year;
    emp.mood = 100;
    this.save.rating = Number(Math.min(5.0, this.save.rating + 0.15).toFixed(2));
    this.persist();
    return { ok: true, thr };
  }
}
