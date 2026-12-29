// Roujiamo Kaki Lima Indonesia v6 State:
// - 100% Real-Time WIB Clock & Calendar (No "Hari ke-1" — real dates, real sun, live Open-Meteo weather!)
// - Automatic Real-Time Calendar Events: New Year 2027 (29 Dec - 2 Jan), Ramadhan (War Takjil/Sahur/THR), Jumat Berkah, Malam Minggu, Tanggal Muda
// - All 6 Upgrades Expanded to Level 10 (NO cleaver speed upgrade!) with realistic high pricing
// - 4 Display Food Items cooked & showcased on the hot griddle (Kuotie, Martabak Mini, Sosis/Bakso Bakar, Es Teh) + Customizable Selling Prices
// - 1 Employee with Customizable Monthly Salary (UMR 2026 benchmark) who assists online & runs REAL-TIME OFFLINE SALES while you logout!
// - Balanced Real-Life Economy: Ojol 18% commission, Daily Fluctuating Market Prices, Perishable Spoilage vs Freezer Lv1-10, Data Quota, Hygiene, Health/Medicine

import {
  MEAT_TYPES,
  EXTRA_ADDINS,
  DISPLAY_ITEMS,
  DISPLAY_BY_ID,
  INGREDIENT_BY_ID,
  MEAT_BY_ID,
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
  TOKEN_OPTIONS,
  DATA_PLANS,
  EMPLOYEE_CANDIDATES,
  KUR_LOANS,
  KAMPUNG_GIFTS,
  GOLD_BASE_PRICE,
  CUSTOMER_STYLES,
  OJOL_PLATFORMS,
  FLAME_LEVELS,
  OJOL_COMMISSION_RATE,
  formatRp
} from './config.js';
import {
  DEFAULT_GEO,
  getRealTimeInfo,
  getDailyMarketMultiplier,
  getOfflineSeasonalWeather,
  fetchLiveWeather
} from './realtime.js';
import { haversineKm } from './world_map.js';

const SAVE_KEY = 'roujiamo_indo_save_v6';

export function createInitialSave() {
  const now = Date.now();
  const rt = getRealTimeInfo(new Date(now), DEFAULT_GEO);
  return {
    version: 6,
    createdAtMs: now,
    lastActiveMs: now,
    lastDateKey: rt.dateKey,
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
      buns: 24,
      beef: 18,
      chicken: 18,
      eggs: 16,
      squid: 10,
      tofu: 16,
      skewers: 20,
      drinks: 24,
      veggies: 32,
      spices: 38,
      wrappers: 32,
      lpg: 2
    },
    // Display items currently cooked & ready on the hot griddle / drink dispenser
    displayStock: {
      kuotie: 4,
      martabak_mini: 0,
      sate_bakar: 5,
      es_teh: 6
    },
    // Player-customizable selling prices
    prices: {
      roujiamo: 20000,
      kuotie: 15000,
      martabak_mini: 12000,
      sate_bakar: 10000,
      es_teh: 5000
    },
    lpgPercent: 100,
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
    ownedVehicles: ['jalan_kaki'],
    activeVehicle: 'jalan_kaki',
    fuelPct: 85,
    oilPct: 100,
    hasRaincoat: false,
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
      unpaidSalary: 0,
      totalOfflineSales: 0,
      daysWorked: 0
    },
    jumatBerkahDoneDate: null,
    // Endgame v8: Multi-Branches (Indonesia & Go International), Bank/KUR/Gold/Deposit, & Google Maps Reviews!
    branches: [],
    finance: {
      loanDebt: 0,
      goldGrams: 0,
      depositBalance: 0,
      totalKampungSent: 0,
      ownedRuko: false,
      thrPaidYear: null,
      lastCateringDate: null
    },
    reviews: [
      { author: 'Mas Hendra', source: 'Google Maps', stars: 5, text: 'Daging cincangnya wangi banget, roti garing hangat pas malam!', date: rt.dateCompact }
    ],
    // Session summary stats (persisted across refreshes for current real date!)
    dailyLogDate: rt.dateKey,
    dailyStats: {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      displaySold: 0,
      cashSales: 0,
      danaSales: 0,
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

    this.mode = 'title'; // title | prep | playing | paused | eod
    this.rt = getRealTimeInfo(new Date(), this.save.geo);
    this.rtTimer = 0;

    // Live weather (starts with offline seasonal fallback, immediately upgraded via Open-Meteo!)
    this.liveWeather = getOfflineSeasonalWeather(this.save.geo.lat, this.rt.month, this.rt.hourFloat);
    this.weather = this.liveWeather.condition; // clear | cloudy | rain | storm | snow
    this.weatherFetchCooldown = 0;

    this.closingQueueMode = false;
    this.rainWarnCooldown = 0;
    this.hungryWarnCooldown = 0;
    this.hygieneWarnCooldown = 0;
    this.persistTimer = 0;

    this.cartLightOn = this.rt.sun.isDark;
    this.qrisFlashTimer = 0;
    this.oilDrizzleAnim = 0;
    this.eatingTimer = 0;
    this.employeeActionTimer = 1.6;
    this.employeeBubble = null; // { text, timer }
    this.employeeStove = { frying: false, itemShort: '', timer: 0 };
    this.worldEventTimer = 75 + Math.random() * 55;
    this.blackoutTimer = 0; // PLN blackout event (Genset protects!)
    this.vloggerBoostTimer = 0; // Viral Food Vlogger boost!
    this.branchTickTimer = 0;

    this.prepTasks = { veggies: false, broth: false, chili: false };
    this.transactions = [];
    this.offlineReport = null; // Populated when returning after employee ran offline sales or date changed!
    this.spoilageNotice = null;

    this.griddle = { flameLevel: 2, temp: 88, bunTemp: 82 };
    this.batch = {
      hasBeef: false,
      hasChicken: false,
      portions: 0,
      chopProgress: 0,
      chopCount: 0,
      temp: 82,
      seasonings: []
    };
    this.grill = { readyBuns: 4, maxBuns: 5, bakeTimer: 0 };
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
  }

  _emptyDailyStats() {
    return {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      displaySold: 0,
      cashSales: 0,
      danaSales: 0,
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
    return (this.save.cash || 0) + (this.save.dana || 0);
  }

  spendMoney(amount, preferDana = false, label = '') {
    const cost = Math.round(amount);
    if (cost <= 0) return true;
    if (this.getTotalMoney() < cost) return false;

    if (preferDana) {
      const fromDana = Math.min(this.save.dana, cost);
      this.save.dana -= fromDana;
      this.save.cash -= (cost - fromDana);
    } else {
      const fromCash = Math.min(this.save.cash, cost);
      this.save.cash -= fromCash;
      this.save.dana -= (cost - fromCash);
    }

    if (label) {
      this.addTransaction(preferDana ? 'DANA' : 'Tunai', -cost, label);
    }
    this.persist();
    return true;
  }

  withdrawDanaToCash(amount) {
    const amt = Math.min(this.save.dana, Math.round(amount));
    if (amt <= 0) return false;
    this.save.dana -= amt;
    this.save.cash += amt;
    this.addTransaction('DANA', -amt, 'Tarik Saldo ke Tunai');
    this.persist();
    return true;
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

  load() {
    try {
      let raw = localStorage.getItem(SAVE_KEY);
      let migratedFromOld = false;
      // Protect existing players: auto-migrate from older save keys (v5/v4) if v6 key not yet created!
      if (!raw) {
        const legacy = localStorage.getItem('roujiamo_indo_save_v5') || localStorage.getItem('roujiamo_indo_save_v4');
        if (legacy) {
          raw = legacy;
          migratedFromOld = true;
        }
      }
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.cash === 'number') {
        const base = createInitialSave();
        const mergedUpgrades = { ...base.upgrades, ...(parsed.upgrades || {}) };
        delete mergedUpgrades.cleaver; // Removed chop-speed upgrade
        this.save = {
          ...base,
          ...parsed,
          geo: { ...base.geo, ...(parsed.geo || {}) },
          upgrades: mergedUpgrades,
          stock: { ...base.stock, ...(parsed.stock || {}) },
          displayStock: { ...base.displayStock, ...(parsed.displayStock || {}) },
          prices: { ...base.prices, ...(parsed.prices || {}) },
          lapakContract: { ...base.lapakContract, ...(parsed.lapakContract || {}) },
          employee: { ...base.employee, ...(parsed.employee || {}) },
          finance: { ...base.finance, ...(parsed.finance || {}) },
          branches: Array.isArray(parsed.branches) ? parsed.branches : [],
          reviews: Array.isArray(parsed.reviews) && parsed.reviews.length ? parsed.reviews : base.reviews,
          dailyStats: { ...base.dailyStats, ...(parsed.dailyStats || {}) },
          ownedHomes: Array.isArray(parsed.ownedHomes) ? parsed.ownedHomes : ['kos_petak'],
          ownedPhones: Array.isArray(parsed.ownedPhones) ? parsed.ownedPhones : ['hp_kentang'],
          ownedHousehold: Array.isArray(parsed.ownedHousehold) ? parsed.ownedHousehold : [],
          ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : ['jalan_kaki']
        };
        this.hasSavedProgress = true;
        if (migratedFromOld) this.persist();
      }
    } catch {
      this.save = createInitialSave();
    }
  }

  persist() {
    try {
      this.save.lastActiveMs = Date.now();
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      this.hasSavedProgress = true;
    } catch { /* ignore */ }
  }

  resetAll() {
    localStorage.removeItem(SAVE_KEY);
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.offlineReport = null;
    this.spoilageNotice = null;
    this.transactions = [];
    this.refreshRealTime();
    this.enterPrepPhase();
  }

  refreshRealTime(nowDate = new Date()) {
    this.rt = getRealTimeInfo(nowDate, this.save.geo);
    return this.rt;
  }

  async syncLiveWeather(force = false) {
    if (!force && this.weatherFetchCooldown > 0) return this.liveWeather;
    this.weatherFetchCooldown = 900; // Refresh every 15 minutes
    const live = await fetchLiveWeather(this.save.geo.lat, this.save.geo.lon);
    if (live) {
      this.liveWeather = live;
      this.weather = live.condition;
    } else {
      this.liveWeather = getOfflineSeasonalWeather(this.save.geo.lat, this.rt.month, this.rt.hourFloat);
      this.weather = this.liveWeather.condition;
    }
    return this.liveWeather;
  }

  isPrecipitating() {
    return this.weather === 'rain' || this.weather === 'storm';
  }

  isSnowing() {
    return this.weather === 'snow';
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
    return this.save.geo.umr2026 || DEFAULT_GEO.umr2026;
  }

  hasMotor() {
    return (this.save.ownedVehicles.includes('rxking') && this.save.activeVehicle === 'rxking')
      || (this.save.ownedVehicles.includes('pickup') && this.save.activeVehicle === 'pickup');
  }

  hasPickup() {
    return this.save.ownedVehicles.includes('pickup') && this.save.activeVehicle === 'pickup';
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
    // Lv 1 keeps ~35% safe; Lv 10 keeps 100% safe from overnight spoilage!
    const ratio = Math.min(1.0, 0.32 + (freezerLvl - 1) * 0.08);
    return Math.round(this.getStockMax(item) * ratio);
  }

  // Dynamic daily market price (fluctuates per real date + event multiplier + RX-King + Pasar Induk wholesale!)
  getStockMarketInfo(item) {
    const mult = getDailyMarketMultiplier(this.rt.dateKey, item.id, this.rt.events.marketPriceMult);
    const vehDisc = this.getActiveVehicleObj().marketDiscount || 0;
    const wholesaleDisc = this.save.wholesalePassDate === this.rt.dateKey ? 0.16 : 0;
    const totalDisc = Math.min(0.36, vehDisc + wholesaleDisc);
    const finalCost = Math.round((item.packCost * mult * (1 - totalDisc)) / 500) * 500;
    const trend = mult >= 1.10 ? 'up' : mult <= 0.93 ? 'down' : 'flat';
    return { cost: Math.max(5000, finalCost), mult, trend, isWholesale: wholesaleDisc > 0 };
  }

  // Visit Pasar Induk using RX-King fuel or transport fare to unlock wholesale discount for today!
  visitPasarInduk() {
    if (this.save.wholesalePassDate === this.rt.dateKey) {
      return { ok: false, reason: 'Diskon Grosir Pasar Induk sudah aktif hari ini!' };
    }
    if (this.hasMotor()) {
      const fuelNeed = 18;
      if (this.save.fuelPct < fuelNeed) return { ok: false, reason: 'Bensin RX-King kurang! Isi di SPBU dulu' };
      this.save.fuelPct = Math.max(0, this.save.fuelPct - fuelNeed);
      this.save.oilPct = Math.max(0, this.save.oilPct - 4);
    } else {
      const fare = 28000;
      if (!this.spendMoney(fare, false, 'Ongkos ke Pasar Induk')) return { ok: false, reason: 'Uang tidak cukup (Rp 28.000)' };
      this.save.dailyStats.transportLapakCost += fare;
    }
    this.save.wholesalePassDate = this.rt.dateKey;
    this.persist();
    return { ok: true };
  }

  // Relocate main cart to ANY spot from the 451+ territory World Map!
  relocateToWorldSpot(spot) {
    if (!spot) return { ok: false, reason: 'Lokasi tidak valid' };
    const distKm = Math.round(haversineKm(this.save.geo.lat, this.save.geo.lon, spot.lat, spot.lon));
    const isFreeFirstIndo = !this.save.freeFirstRelocateUsed && !spot.isInternational;
    let cost = 0;
    if (!isFreeFirstIndo) {
      if (distKm <= 35 && !spot.isInternational) {
        cost = this.hasMotor() ? 0 : 25000;
      } else {
        cost = spot.relocateCost || (spot.isInternational ? 12000000 : 250000);
      }
    }
    if (cost > 0 && !this.spendMoney(cost, true, `Pindah Lapak ke ${spot.district}`)) {
      return { ok: false, reason: `Butuh ${formatRp(cost)} untuk pindah ke ${spot.district}` };
    }
    if (cost === 0 && distKm <= 35 && this.hasMotor() && !isFreeFirstIndo) {
      const fuelNeed = Math.max(6, Math.min(28, Math.round(distKm * 0.8)));
      if (this.save.fuelPct < fuelNeed) return { ok: false, reason: `Bensin RX-King kurang (${fuelNeed}%)` };
      this.save.fuelPct = Math.max(0, this.save.fuelPct - fuelNeed);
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
      pricePower: spot.pricePower || 1.0,
      isInternational: !!spot.isInternational
    };

    // Refresh real-time sun/clock & live Open-Meteo weather at the new coordinates!
    this.refreshRealTime();
    this.cartLightOn = this.rt.sun.isDark;
    this.syncLiveWeather(true);
    this.persist();
    return { ok: true, distKm, cost, geo: this.save.geo };
  }

  getMaxBatchCapacity() {
    return 10 + (this.save.upgrades.burner - 1) * 2;
  }

  getBatchAddSize() {
    return 5 + Math.floor((this.save.upgrades.burner - 1) / 2);
  }

  getDisplayMax(displayItem) {
    const extra = Math.floor(((this.save.upgrades.burner - 1) + (this.save.upgrades.pernak_pernik - 1)) / 3);
    return displayItem.maxDisplay + extra * 2;
  }

  // Check if calendar date changed since last session -> settle daily bills, spoilage & accumulate employee salary!
  checkCalendarDayRollover(nowMs = Date.now()) {
    this.refreshRealTime(new Date(nowMs));
    const curKey = this.rt.dateKey;
    const prevKey = this.save.lastDateKey || curKey;

    if (prevKey !== curKey) {
      const prevDate = new Date(`${prevKey}T00:00:00Z`);
      const curDate = new Date(`${curKey}T00:00:00Z`);
      const daysPassed = Math.max(1, Math.min(7, Math.round((curDate - prevDate) / 86400000)));

      // 1. Perishable food spoilage if stored above Kulkas/Freezer safe capacity!
      const spoiledItems = [];
      for (const item of STOCK_ITEMS) {
        if (!item.perishable) continue;
        const qty = this.save.stock[item.id] || 0;
        const safeCap = this.getSafeColdCapacity(item);
        if (qty > safeCap) {
          const excess = qty - safeCap;
          const lost = Math.max(1, Math.round(excess * Math.min(0.85, 0.35 * daysPassed)));
          this.save.stock[item.id] = Math.max(safeCap, qty - lost);
          spoiledItems.push(`${item.name} -${lost}`);
        }
      }
      if (spoiledItems.length > 0) {
        this.spoilageNotice = `Bahan melebihi kulkas basi: ${spoiledItems.slice(0, 3).join(', ')}`;
      }

      // 2. Daily living, home rent & employee salary accrual
      const home = this.getHomeObj();
      const loc = this.getActiveLocationObj();
      const dailyRent = home.dailyRent;
      const dailyLiving = 24000;
      const dailyRetribusi = loc.retribusi || 5000;
      const totalDayBills = (dailyRent + dailyLiving + dailyRetribusi) * Math.min(2, daysPassed);
      if (totalDayBills > 0 && this.getTotalMoney() > 0) {
        const paid = Math.min(this.getTotalMoney(), totalDayBills);
        this.spendMoney(paid, false, 'Sewa Kamar, Retribusi & Hidup Harian');
      }

      // 3. Employee salary accrual (prorated monthly UMR 2026) & Bank Deposit Interest + KUR daily installment!
      if (this.save.employee.hired) {
        const dailyWage = Math.round(this.save.employee.monthlySalary / 30);
        this.save.employee.unpaidSalary += dailyWage * daysPassed;
        this.save.employee.daysWorked += daysPassed;
      }
      if ((this.save.finance.depositBalance || 0) > 0) {
        const interest = Math.round(this.save.finance.depositBalance * 0.0025 * daysPassed);
        this.save.finance.depositBalance += interest;
      }
      if ((this.save.finance.loanDebt || 0) > 0) {
        const autoInst = Math.min(this.save.finance.loanDebt, Math.round(this.save.finance.loanDebt * 0.03 * daysPassed));
        if (autoInst > 0 && this.getTotalMoney() >= autoInst) {
          this.spendMoney(autoInst, true, 'Cicilan KUR Bank');
          this.save.finance.loanDebt = Math.max(0, this.save.finance.loanDebt - autoInst);
        }
      }

      // 4. Morning rest & home kWh
      this.save.homeKwh = Math.max(0, Number((this.save.homeKwh - 2.2 * Math.min(2, daysPassed)).toFixed(1)));
      const restBase = this.save.ownedHousehold.includes('kasur_ac') ? 100 : home.startHunger;
      this.save.hunger = Math.max(this.save.hunger, restBase);
      if (this.save.lapakContract.daysLeft > 0) {
        this.save.lapakContract.daysLeft = Math.max(0, this.save.lapakContract.daysLeft - daysPassed);
      }

      // Reset daily stats for the new real calendar date
      this.save.dailyStats = this._emptyDailyStats();
      this.save.dailyStats.homeRentCost = dailyRent;
      this.save.dailyStats.livingCost = dailyLiving;
      this.save.dailyLogDate = curKey;
      this.save.lastDateKey = curKey;
      this.persist();
    }
  }

  // ==================== REAL-TIME OFFLINE EMPLOYEE SALES SIMULATION ====================
  processOfflineEmployeeShift(nowMs = Date.now()) {
    const emp = this.save.employee;
    const elapsedSec = Math.max(0, (nowMs - (this.save.lastActiveMs || nowMs)) / 1000);

    // First handle any calendar rollover
    this.checkCalendarDayRollover(nowMs);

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

    // Realistic hourly portions employee can sell while you're offline (balanced so you don't get rich too fast!)
    const baseRatePerHour = 2.1 * Math.min(1.8, loc.crowdMult) * Math.min(1.5, spandukMult) * priceFactor * moodEff * Math.min(1.6, this.rt.events.crowdMult);
    const desiredPortions = Math.max(1, Math.floor(simHours * baseRatePerHour));

    let soldRoujiamo = 0;
    let soldDisplay = 0;
    let grossCash = 0;
    let grossDana = 0;
    let ojolComm = 0;
    let stopReason = null;

    const lpgPerPortion = Math.max(0.45, 1.35 - (this.save.upgrades.lpg_tank - 1) * 0.09);

    for (let i = 0; i < desiredPortions; i++) {
      // Check LPG
      if (this.save.lpgPercent < lpgPerPortion) {
        if (this.save.stock.lpg > 0) {
          this.save.stock.lpg--;
          this.save.lpgPercent = 100;
        } else {
          stopReason = 'Gas LPG habis saat kamu offline';
          break;
        }
      }
      // Check Roujiamo stock
      const hasProtein = this.save.stock.beef > 0 || this.save.stock.chicken > 0;
      if (this.save.stock.buns > 0 && hasProtein && this.save.stock.wrappers > 0) {
        this.save.stock.buns--;
        this.save.stock.wrappers--;
        if (this.save.stock.chicken >= this.save.stock.beef && this.save.stock.chicken > 0) this.save.stock.chicken--;
        else this.save.stock.beef--;
        if (this.save.stock.veggies > 0) this.save.stock.veggies--;
        if (this.save.stock.spices > 0) this.save.stock.spices--;
        this.save.lpgPercent = Math.max(0, this.save.lpgPercent - lpgPerPortion);

        const power = this.save.geo?.pricePower || 1.0;
        const price = Math.round(((this.save.prices.roujiamo || 20000) * power) / 500) * 500;
        const canOnline = this.save.dataGb > 0.05;
        const isOjol = canOnline && Math.random() < 0.34;
        const isQris = canOnline && (isOjol || Math.random() < 0.45);

        if (isOjol) {
          const comm = Math.round(price * OJOL_COMMISSION_RATE);
          ojolComm += comm;
          grossDana += (price - comm);
          this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.03).toFixed(2)));
        } else if (isQris) {
          grossDana += price;
          this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.01).toFixed(2)));
        } else {
          grossCash += price;
        }
        soldRoujiamo++;
      } else {
        stopReason = 'Stok roti / daging / kertas bungkus habis';
        break;
      }

      // Bonus display item sales while offline
      if (Math.random() < 0.55) {
        const availDisp = DISPLAY_ITEMS.find((d) => (this.save.displayStock[d.id] || 0) > 0);
        if (availDisp) {
          this.save.displayStock[availDisp.id]--;
          const power = this.save.geo?.pricePower || 1.0;
          const dp = Math.round(((this.save.prices[availDisp.id] || availDisp.defaultPrice) * power) / 500) * 500;
          grossCash += dp;
          soldDisplay++;
        }
      }
    }

    // Drama if salary is below UMR 2026!
    let cashLeak = 0;
    let resigned = false;
    let dramaNote = '';
    if (umrRatio < 0.75) {
      emp.mood = Math.max(10, emp.mood - Math.round(simHours * 4));
      if (grossCash > 20000 && Math.random() < 0.55) {
        cashLeak = Math.round(grossCash * (0.12 + Math.random() * 0.14));
        grossCash -= cashLeak;
        dramaNote = `⚠️ Gaji di bawah UMR 2026! Terjadi selisih laci tunai ${formatRp(cashLeak)}.`;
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
    this.save.totalServed += Math.max(1, Math.round(soldRoujiamo * 0.7));
    this.save.totalPortionsSold += soldRoujiamo + soldDisplay;
    this.save.dailyStats.cashSales += grossCash;
    this.save.dailyStats.danaSales += grossDana;
    this.save.dailyStats.ojolCommission += ojolComm;
    this.save.dailyStats.portionsSold += soldRoujiamo;
    this.save.dailyStats.displaySold += soldDisplay;
    emp.totalOfflineSales += (grossCash + grossDana);
    this.save.hygiene = Math.max(25, this.save.hygiene - Math.round(soldRoujiamo * 0.55));
    if (umrRatio >= 1.0) this.save.hygiene = Math.min(95, this.save.hygiene + 18);

    if (grossCash > 0) this.addTransaction('Tunai', grossCash, `Jaga Offline ${emp.name}`);
    if (grossDana > 0) this.addTransaction('DANA', grossDana, `Offline QRIS/Ojol ${emp.name}`);

    const mins = Math.round(elapsedSec / 60);
    const durLabel = mins >= 60 ? `${Math.floor(mins / 60)}j ${mins % 60}m` : `${mins} menit`;

    this.offlineReport = {
      employeeName: emp.name || 'Karyawan',
      durationLabel: durLabel,
      soldRoujiamo,
      soldDisplay,
      grossCash,
      grossDana,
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

  enterPrepPhase() {
    this.mode = 'prep';
    this.refreshRealTime();
    this.checkCalendarDayRollover();
    this.prepTasks = { veggies: false, broth: false, chili: false };
    if (!this.hasMotor() && this.getActiveLocationObj().requiresVehicle) {
      this.save.activeLocation = 'gang';
    }
    this.syncLiveWeather(false);
    this.persist();
  }

  isPrepAllDone() {
    return this.prepTasks.veggies && this.prepTasks.broth && this.prepTasks.chili;
  }

  // Open Cart immediately at CURRENT REAL-TIME WIB!
  openCartShift() {
    this.refreshRealTime();
    this.mode = 'playing';
    this.closingQueueMode = false;
    this.customers = [];
    this.spawnTimer = 3.8;
    this.assembly = this._emptyAssembly();

    this.cartLightOn = this.rt.sun.isDark;
    this.syncLiveWeather(false);

    const veh = this.getActiveVehicleObj();
    const loc = this.getActiveLocationObj();

    // Only charge daily transport/lapak once per opening if not yet charged today
    if (this.save.dailyStats.transportLapakCost === 0) {
      if (veh.id === 'jalan_kaki') {
        if (this.spendMoney(veh.marketTransportFee, false, 'Ongkos Angkot Pasar')) {
          this.save.dailyStats.transportLapakCost += veh.marketTransportFee;
        }
      } else {
        const oilPenalty = this.save.oilPct < 25 ? 1.35 : 1.0;
        const fuelNeed = Math.round((8 + loc.fuelCostPct) * oilPenalty);
        if (this.save.fuelPct >= fuelNeed) {
          this.save.fuelPct = Math.max(0, this.save.fuelPct - fuelNeed);
          this.save.oilPct = Math.max(0, this.save.oilPct - 8);
        } else {
          this.save.activeLocation = 'gang';
        }
        if (this.isPrecipitating() && !this.save.hasRaincoat) {
          this.save.health = Math.max(25, this.save.health - 8);
        }
      }

      const finalLoc = this.getActiveLocationObj();
      const hasContract = this.save.lapakContract.locationId === finalLoc.id && this.save.lapakContract.daysLeft > 0;
      if (!hasContract && finalLoc.dailyFee > 0) {
        if (this.spendMoney(finalLoc.dailyFee, false, `Sewa ${finalLoc.name}`)) {
          this.save.dailyStats.transportLapakCost += finalLoc.dailyFee;
        }
      }
    }

    this.griddle.flameLevel = this.save.lpgPercent > 0 ? 2 : 0;
    this.griddle.temp = this.griddle.flameLevel > 0 ? 86 : 32;
    this.griddle.bunTemp = this.griddle.temp - 4;
    this.batch = { hasBeef: false, hasChicken: false, portions: 0, chopProgress: 0, chopCount: 0, temp: this.griddle.temp, seasonings: [] };

    const startGlass = this.isPrecipitating() ? 0.32 : 1.0;
    this.glass = { userTarget: startGlass, target: startGlass, pos: startGlass, autoReturn: false };
    this.grill = { readyBuns: Math.min(5, Math.max(1, this.save.stock.buns)), maxBuns: 5, bakeTimer: 0 };
    this.persist();
  }

  requestCloseAfterQueue(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.mode = 'playing';
    this.closingQueueMode = true;
    const rem = this.customers.filter((c) => !c.leaving).length;
    if (rem === 0) this.closeNow(callbacks);
    else callbacks.onToast?.(`🚪 Menunggu ${rem} antrean selesai lalu tutup toko`);
  }

  closeNow(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    const elecBill = Math.round(this.save.dailyStats.cartElectricCost);
    if (elecBill > 0) {
      const paid = Math.min(this.getTotalMoney(), elecBill);
      if (paid > 0) this.spendMoney(paid, false, 'Listrik Gerobak Sesi Ini');
    }
    this.mode = 'eod';
    this.persist();
    callbacks.onDayEnd?.();
  }

  hasLowStock() {
    const s = this.save.stock;
    return s.buns <= 5 || (s.beef + s.chicken) <= 6 || s.wrappers <= 5 || (this.save.lpgPercent <= 20 && s.lpg === 0) || this.save.homeKwh <= 2.5 || this.save.dataGb <= 0.5;
  }

  // Player-adjustable menu pricing & fair-price demand calculation
  setMenuPrice(menuId, delta) {
    if (menuId === 'roujiamo') {
      const cur = this.save.prices.roujiamo || 20000;
      this.save.prices.roujiamo = Math.max(12000, Math.min(55000, cur + delta));
      this.persist();
      return this.save.prices.roujiamo;
    }
    const disp = DISPLAY_BY_ID[menuId];
    if (!disp) return 0;
    const cur = this.save.prices[menuId] || disp.defaultPrice;
    this.save.prices[menuId] = Math.max(disp.minPrice, Math.min(disp.maxPrice, cur + delta));
    this.persist();
    return this.save.prices[menuId];
  }

  getFairRoujiamoPrice() {
    const propBonus = (this.save.upgrades.pernak_pernik - 1) * 1200;
    const ratingBonus = Math.max(0, (this.save.rating - 4.5) * 3000);
    const power = this.save.geo?.pricePower || 1.0;
    return Math.round((20000 + propBonus + ratingBonus) * power);
  }

  getPriceDemandFactor() {
    const fair = this.getFairRoujiamoPrice();
    const cur = (this.save.prices.roujiamo || 20000) * (this.save.geo?.pricePower || 1.0);
    const ratio = cur / Math.max(12000, fair);
    if (ratio <= 0.85) return 1.28;
    if (ratio <= 1.05) return 1.06;
    if (ratio <= 1.22) return 0.85;
    if (ratio <= 1.45) return 0.58;
    return 0.34;
  }

  estimateCurrentPortionPrice(hasBeef, hasChicken, seasonings = [], extras = []) {
    const power = this.save.geo?.pricePower || 1.0;
    let base = this.save.prices.roujiamo || 20000;
    if (hasBeef && hasChicken) base += 3000;
    else if (!hasBeef && hasChicken) base = Math.max(12000, base - 2000);

    let spiceBonus = 0;
    const counted = new Set();
    for (const id of [...seasonings, ...extras]) {
      if (counted.has(id)) continue;
      counted.add(id);
      const ing = INGREDIENT_BY_ID[id];
      if (!ing) continue;
      if (ing.flavorValue) spiceBonus += ing.flavorValue;
      if (ing.priceBonus) base += ing.priceBonus;
    }
    base += Math.min(5000, spiceBonus);
    if (this.isPrepAllDone()) base += 1000;
    return Math.round((base * power) / 500) * 500;
  }

  // Cook/Restock a Display Food item directly onto the hot griddle / employee side frying stove / drink dispenser!
  cookDisplayItem(displayId, useEmployeeStove = false) {
    const item = DISPLAY_BY_ID[displayId];
    if (!item) return { ok: false, reason: 'Menu tidak ada' };
    const maxCap = this.getDisplayMax(item);
    const cur = this.save.displayStock[displayId] || 0;
    if (cur >= maxCap) return { ok: false, reason: `Rak ${item.short} penuh (${maxCap}p)` };
    if (item.needsHeat && !useEmployeeStove && this.griddle.temp < 56) {
      return { ok: false, reason: 'Nyalakan api kompor dulu!' };
    }
    if (item.needsHeat && useEmployeeStove && this.save.lpgPercent <= 1) {
      return { ok: false, reason: 'Gas LPG habis!' };
    }

    for (const [key, need] of Object.entries(item.ingredients)) {
      if ((this.save.stock[key] || 0) < need) {
        return { ok: false, reason: `Stok bahan ${item.short} kurang!` };
      }
    }
    for (const [key, need] of Object.entries(item.ingredients)) {
      this.save.stock[key] -= need;
    }

    if (item.needsHeat && useEmployeeStove) {
      this.save.lpgPercent = Math.max(0, this.save.lpgPercent - 0.8);
    }

    const added = Math.min(item.cookBatchQty, maxCap - cur);
    this.save.displayStock[displayId] = cur + added;
    if (item.needsHeat && !useEmployeeStove) this.save.hygiene = Math.max(0, this.save.hygiene - 1.2);
    this.persist();
    return { ok: true, item, added };
  }

  // Serve 1 ready display item immediately to the front customer (NO WAITING TO CHOP!)
  serveDisplayToCustomer(displayId, callbacks = {}, byEmployee = false) {
    const front = this.getFrontCustomer();
    const item = DISPLAY_BY_ID[displayId];
    if (!front || !item) return { ok: false };
    const wanted = front.displayWanted?.[displayId] || 0;
    const received = front.displayReceived?.[displayId] || 0;
    if (wanted <= received) return { ok: false, reason: 'Pembeli tidak pesan ini' };
    if ((this.save.displayStock[displayId] || 0) <= 0) return { ok: false, reason: `Masak ${item.short} dulu!` };
    if (this.save.stock.wrappers <= 0) return { ok: false, reason: 'Kertas bungkus/gelas habis!' };

    this.save.displayStock[displayId]--;
    this.save.stock.wrappers--;
    front.displayReceived[displayId] = received + 1;
    const power = this.save.geo?.pricePower || 1.0;
    const price = Math.round(((this.save.prices[displayId] || item.defaultPrice) * power) / 500) * 500;
    front.pendingTotal += price;
    front.bagBounce = 1.0;
    this.save.dailyStats.displaySold++;
    this.save.totalPortionsSold++;

    const done = this._checkCustomerOrderComplete(front, true, true, callbacks, byEmployee);
    return { ok: true, item, price, done, customer: front };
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

  spawnCustomer() {
    if (this.customers.length >= 4) return;
    const loc = this.getActiveLocationObj();
    const phone = this.getPhoneObj();
    const canOnline = this.save.dataGb > 0.05;
    const ojolChance = canOnline
      ? Math.min(0.55, (0.24 + (loc.ojolBonus || 0) + (phone.ojolBonus || 0)) * this.rt.events.ojolMult)
      : 0;
    const isOjol = Math.random() < ojolChance;

    // Decide order mix: Roujiamo + Display Items (some customers buy ONLY display items so they don't wait!)
    const displayWanted = {};
    const displayReceived = {};
    let qtyWanted = 1;
    const hasAnyDisplay = DISPLAY_ITEMS.some((d) => (this.save.displayStock[d.id] || 0) > 0);
    const displayBias = this.rt.events.displayBonusMult;

    if (isOjol) {
      qtyWanted = Math.random() < 0.65 ? 1 : 2;
      if (Math.random() < 0.52 * Math.min(1.4, displayBias)) {
        const pick = this._pickPreferredDisplayItem();
        displayWanted[pick.id] = 1;
        displayReceived[pick.id] = 0;
      }
      if (Math.random() < 0.42) {
        displayWanted.es_teh = (displayWanted.es_teh || 0) + 1;
        displayReceived.es_teh = 0;
      }
    } else {
      // 25% chance walk-in customer ONLY buys fast display food/drink!
      const displayOnly = hasAnyDisplay && Math.random() < Math.min(0.32, 0.22 * displayBias);
      if (displayOnly) {
        qtyWanted = 0;
        const pick = this._pickPreferredDisplayItem();
        displayWanted[pick.id] = 1;
        displayReceived[pick.id] = 0;
        if (pick.id !== 'es_teh' && Math.random() < 0.45) {
          displayWanted.es_teh = 1;
          displayReceived.es_teh = 0;
        }
      } else {
        const roll = Math.random();
        qtyWanted = roll < 0.76 ? 1 : (roll < 0.96 ? 2 : 3);
        if (Math.random() < Math.min(0.65, 0.42 * displayBias)) {
          const pick = this._pickPreferredDisplayItem();
          displayWanted[pick.id] = 1;
          displayReceived[pick.id] = 0;
        }
      }
    }

    if (isOjol) {
      const platform = OJOL_PLATFORMS[Math.floor(Math.random() * OJOL_PLATFORMS.length)];
      const skins = ['#d5a179', '#c9956e', '#c48f68', '#dfb08c'];
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: true,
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
        displayWanted,
        displayReceived,
        pendingTotal: 0,
        isQRIS: true,
        waitTime: 0,
        slotIndex: this.customers.length,
        visualX: 1.15,
        bagBounce: 0,
        mood: 'happy',
        leaving: false,
        leaveTimer: 0
      });
    } else {
      const style = CUSTOMER_STYLES[Math.floor(Math.random() * CUSTOMER_STYLES.length)];
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: false,
        platform: null,
        style,
        qtyWanted,
        qtyReceived: 0,
        displayWanted,
        displayReceived,
        pendingTotal: 0,
        isQRIS: canOnline && Math.random() < 0.54,
        waitTime: 0,
        slotIndex: this.customers.length,
        visualX: 1.15,
        bagBounce: 0,
        mood: 'happy',
        leaving: false,
        leaveTimer: 0
      });
    }
  }

  _pickPreferredDisplayItem() {
    // New Year 2027 favors Sosis/Bakso Bakar; Ramadhan Takjil favors Kuotie/Martabak/Es Teh!
    if (this.rt.events.fireworksActive && Math.random() < 0.52) return DISPLAY_BY_ID.sate_bakar;
    if (this.rt.events.isWarTakjil && Math.random() < 0.45) return DISPLAY_BY_ID.es_teh;
    return DISPLAY_ITEMS[Math.floor(Math.random() * DISPLAY_ITEMS.length)];
  }

  getFrontCustomer() {
    return this.customers.find((c) => !c.leaving) || null;
  }

  getCustomerRemainingDisplay(customer) {
    if (!customer || !customer.displayWanted) return [];
    const rem = [];
    for (const [id, want] of Object.entries(customer.displayWanted)) {
      const got = customer.displayReceived?.[id] || 0;
      if (want > got) rem.push({ id, left: want - got, item: DISPLAY_BY_ID[id] });
    }
    return rem;
  }

  toggleCartLight() {
    this.cartLightOn = !this.cartLightOn;
    return this.cartLightOn;
  }

  cycleGlassWindow() {
    if (this.glass.userTarget >= 0.8) this.glass.userTarget = 0.32;
    else if (this.glass.userTarget >= 0.15) this.glass.userTarget = 0.0;
    else this.glass.userTarget = 1.0;
    if (this.assembly.stage !== 'delivering') this.glass.target = this.glass.userTarget;
    return this.glass.userTarget;
  }

  getGlassLabel() {
    if (this.glass.userTarget <= 0.05) return 'Tutup';
    if (this.glass.userTarget <= 0.5) return 'Sedikit';
    return 'Buka';
  }

  setFlameLevel(lvl) {
    const clamped = Math.max(0, Math.min(3, lvl));
    if (clamped > 0 && this.save.lpgPercent <= 0) {
      this.griddle.flameLevel = 0;
      return false;
    }
    this.griddle.flameLevel = clamped;
    return true;
  }

  swapLpgTank() {
    if (this.save.stock.lpg <= 0) return false;
    this.save.stock.lpg--;
    this.save.lpgPercent = 100;
    if (this.griddle.flameLevel === 0) this.griddle.flameLevel = 2;
    this.persist();
    return true;
  }

  eatMeal(mealId) {
    const meal = MEAL_OPTIONS.find((m) => m.id === mealId);
    if (!meal) return { ok: false, reason: 'Menu tidak ada' };
    if (meal.usesOwnStock) {
      if (this.save.stock.buns <= 0 || (this.batch.portions <= 0 && (this.save.stock.beef + this.save.stock.chicken) <= 0)) {
        return { ok: false, reason: 'Stok roti/daging tidak cukup!' };
      }
      this.save.stock.buns--;
      if (this.batch.portions > 0) this.batch.portions--;
      else if (this.save.stock.chicken > 0) this.save.stock.chicken--;
      else this.save.stock.beef--;
    } else {
      if (!this.spendMoney(meal.cost, false, `Makan: ${meal.name}`)) {
        return { ok: false, reason: 'Saldo tidak cukup!' };
      }
      this.save.dailyStats.foodExpenses += meal.cost;
    }
    this.save.hunger = Math.min(100, this.save.hunger + meal.hungerGain);
    this.save.health = Math.min(100, this.save.health + (meal.healthGain || 5));
    this.eatingTimer = 1.6;
    this.persist();
    return { ok: true, meal };
  }

  buyMedicine(medId) {
    const med = MEDICINE_OPTIONS.find((m) => m.id === medId);
    if (!med) return { ok: false, reason: 'Obat tidak ditemukan' };
    if (!this.spendMoney(med.cost, false, med.name)) return { ok: false, reason: 'Saldo tidak cukup!' };
    this.save.dailyStats.foodExpenses += med.cost;
    this.save.health = Math.min(100, this.save.health + med.healthGain);
    if (med.curesSick) this.save.isSick = false;
    this.persist();
    return { ok: true, med };
  }

  giveJumatBerkah() {
    if (this.rt.dow !== 5) return { ok: false, reason: 'Khusus hari Jumat!' };
    if (this.save.jumatBerkahDoneDate === this.rt.dateKey) return { ok: false, reason: 'Sudah berbagi Jumat Berkah hari ini ✓' };
    if (this.save.stock.buns < 5 || (this.save.stock.beef + this.save.stock.chicken) < 5 || this.save.stock.wrappers < 5) {
      return { ok: false, reason: 'Butuh minimal 5 roti, 5 daging & 5 bungkus' };
    }
    this.save.stock.buns -= 5;
    this.save.stock.wrappers -= 5;
    let left = 5;
    const takeCh = Math.min(left, this.save.stock.chicken);
    this.save.stock.chicken -= takeCh;
    left -= takeCh;
    this.save.stock.beef = Math.max(0, this.save.stock.beef - left);
    this.save.jumatBerkahDoneDate = this.rt.dateKey;
    this.save.rating = Number(Math.min(5.0, this.save.rating + 0.15).toFixed(2));
    this.addTransaction('Tunai', 0, '🤲 Jumat Berkah (5 porsi sedekah)');
    this.persist();
    return { ok: true };
  }

  // ==================== EMPLOYEE MANAGEMENT (UMR 2026!) ====================
  hireEmployee(candidateId, monthlySalary) {
    const cand = EMPLOYEE_CANDIDATES.find((c) => c.id === candidateId) || EMPLOYEE_CANDIDATES[0];
    const salary = Math.max(1000000, Math.round((monthlySalary || this.getUmr2026()) / 10000) * 10000);
    const ratio = salary / this.getUmr2026();
    this.save.employee = {
      hired: true,
      id: cand.id,
      name: cand.name,
      avatar: cand.avatar,
      monthlySalary: salary,
      standbyOffline: true,
      mood: ratio >= 0.98 ? 94 : ratio >= 0.8 ? 72 : 48,
      unpaidSalary: 0,
      totalOfflineSales: 0,
      daysWorked: 0
    };
    this.employeeActionTimer = 0.8; // Start helping right away!
    this.persist();
    return true;
  }

  setEmployeeSalary(newSalary) {
    if (!this.save.employee.hired) return false;
    const salary = Math.max(1000000, Math.min(25000000, Math.round(newSalary / 10000) * 10000));
    this.save.employee.monthlySalary = salary;
    const ratio = salary / this.getUmr2026();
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
    const payAmt = Math.min(this.getTotalMoney(), emp.unpaidSalary);
    if (payAmt <= 0) return false;
    if (!this.spendMoney(payAmt, true, `Gaji ${emp.name}`)) return false;
    emp.unpaidSalary = Math.max(0, emp.unpaidSalary - payAmt);
    this.save.dailyStats.salaryPaid += payAmt;
    emp.mood = Math.min(100, emp.mood + 12);
    this.persist();
    return true;
  }

  fireEmployee() {
    if (!this.save.employee.hired) return false;
    this.save.employee.hired = false;
    this.save.employee.id = null;
    this.persist();
    return true;
  }

  update(dt, callbacks = {}) {
    for (const ped of this.pedestrians) {
      ped.x += ped.dir * ped.speed * dt;
      if (ped.x > 1.15) ped.x = -0.15;
      if (ped.x < -0.15) ped.x = 1.15;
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

    // Keep real-time WIB clock & calendar synced every 1 second!
    this.rtTimer += dt;
    if (this.rtTimer >= 1.0) {
      this.rtTimer = 0;
      const prevDate = this.rt.dateKey;
      this.refreshRealTime();
      if (this.rt.dateKey !== prevDate) {
        this.checkCalendarDayRollover();
        callbacks.onToast?.(`📅 Ganti tanggal: ${this.rt.dateShort}!`);
      }
      if (this.weatherFetchCooldown > 0) this.weatherFetchCooldown -= 1;
      else this.syncLiveWeather(false);
    }

    this.glass.pos += (this.glass.target - this.glass.pos) * Math.min(1, dt * 8.5);
    if (this.mode !== 'playing') return;

    // Periodic auto-save every 12s so offline employee timestamp is always fresh!
    this.persistTimer += dt;
    if (this.persistTimer >= 12) {
      this.persistTimer = 0;
      this.persist();
    }

    // Cart electricity (Lampu LED Lv1-10 & Genset reduce cost!)
    if (this.cartLightOn) {
      const ledSave = Math.max(0.35, 1 - (this.save.upgrades.lampu_kipas - 1) * 0.065);
      const genSave = this.save.ownedHousehold.includes('genset') ? 0.75 : 1.0;
      this.save.dailyStats.cartElectricCost += 56 * ledSave * genSave * dt;
    }

    // Hunger & Health / Masuk Angin
    const fatigueSave = (this.save.ownedHousehold.includes('kasur_ac') ? 0.75 : 1.0) * Math.max(0.65, 1 - (this.save.upgrades.lampu_kipas - 1) * 0.04);
    this.save.hunger = Math.max(0, this.save.hunger - 0.16 * fatigueSave * dt);
    if (this.save.hunger < 16) {
      this.save.health = Math.max(15, this.save.health - 0.35 * dt);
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
        callbacks.onToast?.('💦 Hujan masuk! Geser kaca etalase');
      }
    }

    if (this.griddle.flameLevel > 0 && this.save.lpgPercent > 0) {
      const efficiency = Math.max(0.36, 1 - (lpgLvl - 1) * 0.068 - (burnerLvl - 1) * 0.015);
      this.save.lpgPercent = Math.max(0, this.save.lpgPercent - flame.gasPerSec * efficiency * dt);
      if (this.save.lpgPercent <= 0) {
        this.griddle.flameLevel = 0;
        callbacks.onToast?.('⚠️ LPG habis! Ketuk tabung hijau');
      }
    }

    const activeFlame = FLAME_LEVELS[this.griddle.flameLevel];
    const effectiveTarget = activeFlame.targetTemp - (rainBlowIn ? 22 : 0);
    const coolInsulation = Math.max(0.38, 1 - (burnerLvl - 1) * 0.065);

    if (this.griddle.temp < effectiveTarget) {
      this.griddle.temp = Math.min(effectiveTarget, this.griddle.temp + activeFlame.heatRate * (1 + (burnerLvl - 1) * 0.08) * dt);
    } else {
      const coolSpeed = (this.griddle.flameLevel === 0 ? 4.8 : 2.6) * coolInsulation + (rainBlowIn ? 5.5 : 0);
      this.griddle.temp = Math.max(effectiveTarget, this.griddle.temp - coolSpeed * dt);
    }

    const foodFollow = dt * 0.42;
    this.batch.temp += (this.griddle.temp - this.batch.temp) * Math.min(1, foodFollow);
    this.griddle.bunTemp += (this.griddle.temp - 4 - this.griddle.bunTemp) * Math.min(1, foodFollow * 0.9);

    if (this.grill.readyBuns < this.grill.maxBuns && this.save.stock.buns > this.grill.readyBuns) {
      const heatFactor = this.griddle.temp >= 65 ? 1.0 : (this.griddle.temp >= 45 ? 0.5 : 0.18);
      const bakeDuration = Math.max(1.2, 3.2 - (burnerLvl - 1) * 0.22);
      this.grill.bakeTimer += dt * heatFactor;
      if (this.grill.bakeTimer >= bakeDuration) {
        this.grill.bakeTimer = 0;
        this.grill.readyBuns++;
      }
    } else {
      this.grill.bakeTimer = 0;
    }

    // Hygiene warning if plate gets greasy/dirty
    if (this.save.hygiene < 35) {
      this.hygieneWarnCooldown -= dt;
      if (this.hygieneWarnCooldown <= 0) {
        this.hygieneWarnCooldown = 28;
        callbacks.onToast?.('🧹 Plat seng kotor! Ketuk tombol Bersih');
      }
    }

    // Fast & Proactive Online Employee Assistant (serves display swiftly + FRIES display food on side stove!)
    if (this.save.employee.hired) {
      const umrRatio = this.save.employee.monthlySalary / this.getUmr2026();
      const speedMult = umrRatio >= 1.15 ? 1.25 : umrRatio >= 0.98 ? 1.0 : umrRatio >= 0.8 ? 0.65 : 0.40;
      this.employeeActionTimer -= dt * speedMult;
      if (this.employeeActionTimer <= 0) {
        this.employeeActionTimer = 1.35 + Math.random() * 0.55; // Snappy 1.35-1.9s reaction at UMR 2026!
        this._runOnlineEmployeeAssist(callbacks, umrRatio);
      }
    }

    // Dynamic World Events: PLN Blackout, Satpol PP (only on illegal sidewalk 'gang'), Food Vlogger!
    this.worldEventTimer -= dt;
    if (this.worldEventTimer <= 0) {
      this.worldEventTimer = 110 + Math.random() * 85;
      const roll = Math.random();
      if (roll < 0.34 && this.rt.sun.isDark) {
        this.blackoutTimer = 28;
        if (this.save.ownedHousehold.includes('genset')) {
          callbacks.onToast?.('🔋 Mati lampu PLN! Gensetmu menyala terang — pembeli merapat!', 3600);
        } else {
          callbacks.onToast?.('⚡ Mati lampu PLN 28 detik! Beli Genset di Aset biar tetap terang', 3600);
        }
      } else if (roll < 0.66 && loc.isTrotoarLiar) {
        const fine = Math.min(this.getTotalMoney(), 35000);
        if (fine > 0) this.spendMoney(fine, false, 'Penertiban Satpol PP (Trotoar)');
        callbacks.onToast?.('🚨 Razia Satpol PP di trotoar! Sewa lapak resmi / Ruko biar aman!', 3800);
      } else {
        this.vloggerBoostTimer = 75;
        this._pushReview('Food Vlogger Lokal', 'TikTok / Maps', 5, `Lagi viral di ${this.save.geo.district || this.save.geo.city}! Daging cincangnya juara!`);
        callbacks.onToast?.('🎥 Food Vlogger mampir review! Antrean makin ramai!', 3500);
      }
    }

    // Realistic Real-Time Customer Pacing (balanced so real-time WIB doesn't print money too fast!)
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    if (!this.closingQueueMode && activeCustomers.length < 4) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer();
        const isBlackoutDark = this.blackoutTimer > 0 && !this.save.ownedHousehold.includes('genset');
        const darkPenalty = ((this.rt.sun.isDark && !this.cartLightOn) || isBlackoutDark) ? 1.70 : 1.0;
        const spandukBonus = 1 + (this.save.upgrades.spanduk - 1) * 0.055;
        const phoneBonus = 1 + (this.getPhoneObj().crowdBonus || 0) * 0.65;
        const hygieneMult = this.save.hygiene < 30 ? 0.70 : 1.0;
        const vloggerMult = this.vloggerBoostTimer > 0 ? 1.55 : 1.0;
        const weatherMult = this.weather === 'storm' && !loc.rainShield ? 0.75 : 1.0;
        const rawDemand = this.getHourlyDemandMult() * Math.min(1.85, loc.crowdMult) * spandukBonus * phoneBonus * hygieneMult * weatherMult * vloggerMult;
        const demand = Math.max(0.35, Math.min(2.6, rawDemand));
        // Real-time balanced interval: ~24-38s normal, ~12-18s at peak/events (never spams every 3 seconds!)
        this.spawnTimer = Math.max(11.0, ((26.0 + Math.random() * 14.0) * darkPenalty) / demand);
      }
    }

    let queuePos = 0;
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.bagBounce > 0) c.bagBounce = Math.max(0, c.bagBounce - dt * 4);
      if (c.leaving) {
        c.leaveTimer += dt;
        c.visualX -= dt * 1.15;
        if (c.leaveTimer > 1.15) this.customers.splice(i, 1);
        continue;
      }
      const targetX = queuePos === 0 ? 0.34 : 0.61 + (queuePos - 1) * 0.155;
      c.slotIndex = queuePos;
      c.visualX += (targetX - c.visualX) * Math.min(1, dt * 6.5);
      if (queuePos === 0) {
        c.waitTime += dt;
        c.mood = c.waitTime < 38 ? 'happy' : 'calm';
      }
      queuePos++;
    }

    if (this.assembly.stage === 'delivering') {
      this.assembly.deliverAnim += dt * 1.48;
      if (this.assembly.deliverAnim >= 0.72 && this.glass.autoReturn) {
        this.glass.target = this.glass.userTarget;
        this.glass.autoReturn = false;
        callbacks.onGlassAutoClose?.();
      }
      if (this.assembly.deliverAnim >= 1) {
        this._finishPortionHandover(callbacks);
      }
    }

    if (this.closingQueueMode && this.customers.length === 0) {
      this.closeNow(callbacks);
    }
  }

  _runOnlineEmployeeAssist(callbacks, umrRatio) {
    const front = this.getFrontCustomer();
    // 1. Instantly serve any requested display item that is in stock!
    if (front) {
      const remDisp = this.getCustomerRemainingDisplay(front);
      for (const req of remDisp) {
        if ((this.save.displayStock[req.id] || 0) > 0 && this.save.stock.wrappers > 0) {
          const res = this.serveDisplayToCustomer(req.id, callbacks, true);
          if (res.ok) {
            this.employeeBubble = { text: `✓ ${req.item.short}`, timer: 1.8 };
            callbacks.onEmployeeAssist?.(req.item.short, false);
            return;
          }
        }
      }
      // 2. If customer wants a display item that is OUT OF STOCK -> employee immediately FRIES/COOKS it on the side stove!
      for (const req of remDisp) {
        if ((this.save.displayStock[req.id] || 0) <= 0) {
          const cook = this.cookDisplayItem(req.id, true);
          if (cook.ok) {
            if (req.item.needsHeat) {
              this.employeeStove = { frying: true, itemShort: req.item.short, timer: 2.6 };
              this.employeeBubble = { text: `🍳 Goreng ${req.item.short}`, timer: 2.2 };
            } else {
              this.employeeBubble = { text: `🧋 Isi ${req.item.short}`, timer: 2.0 };
            }
            callbacks.onEmployeeAssist?.(req.item.short, req.item.needsHeat);
            return;
          }
        }
      }
    }

    // 3. Proactive frying on the side stove whenever any display item drops below 4 portions!
    const fryPriority = ['kuotie', 'martabak_mini', 'sate_bakar', 'es_teh'];
    for (const id of fryPriority) {
      const item = DISPLAY_BY_ID[id];
      if (!item) continue;
      if ((this.save.displayStock[id] || 0) < 4) {
        const cook = this.cookDisplayItem(id, true);
        if (cook.ok) {
          if (item.needsHeat) {
            this.employeeStove = { frying: true, itemShort: item.short, timer: 2.8 };
            this.employeeBubble = { text: `🍳 Goreng ${item.short}`, timer: 2.2 };
          } else {
            this.employeeBubble = { text: `🧋 Isi ${item.short}`, timer: 2.0 };
          }
          callbacks.onEmployeeAssist?.(item.short, item.needsHeat);
          return;
        }
      }
    }

    // 4. Clean griddle when UMR-compliant employee has free hands!
    if (umrRatio >= 0.9 && this.save.hygiene < 78) {
      this.save.hygiene = Math.min(100, this.save.hygiene + 26);
      this.employeeBubble = { text: '🧹 Bersihkan plat', timer: 1.9 };
    }
  }

  _finishPortionHandover(callbacks) {
    const customer = this.customers.find((c) => c.id === this.assembly.deliverTargetCustomerId) || this.getFrontCustomer();
    if (!customer) {
      this.assembly = this._emptyAssembly();
      return;
    }

    const a = this.assembly;
    const basePrice = this.estimateCurrentPortionPrice(a.hasBeef, a.hasChicken, a.seasonings, a.extras);
    const isPipingHot = a.serveTemp >= 68;
    const isWarm = a.serveTemp >= 46;
    const isWellChopped = a.chopQuality >= 68;
    const portionPrice = isWarm ? basePrice : Math.round(basePrice * 0.85);

    customer.qtyReceived++;
    customer.pendingTotal += portionPrice;
    customer.bagBounce = 1.0;
    this.save.dailyStats.portionsSold++;
    this.save.totalPortionsSold++;

    this.assembly = this._emptyAssembly();
    this._checkCustomerOrderComplete(customer, isPipingHot, isWellChopped, callbacks, false);
  }

  _checkCustomerOrderComplete(customer, isPipingHot, isWellChopped, callbacks, byEmployee = false) {
    const remDisp = this.getCustomerRemainingDisplay(customer);
    const finishedAll = customer.qtyReceived >= customer.qtyWanted && remDisp.length === 0;

    let stars = isPipingHot && isWellChopped ? 5.0 : 4.3;
    if (this.save.hygiene < 35) stars -= 0.7;
    if (this.getPriceDemandFactor() < 0.7) stars -= 0.5;
    stars = Math.max(2.5, Math.min(5.0, stars));

    let paidTotal = 0;
    let commissionCut = 0;

    if (finishedAll) {
      this.save.dailyStats.ratingSum += stars;
      this.save.dailyStats.ratingCount++;
      this.save.rating = Number(Math.max(2.0, Math.min(5.0, this.save.rating * 0.90 + stars * 0.10)).toFixed(2));

      const grossTotal = customer.pendingTotal;
      if (customer.isOjol) {
        // Real 18% Ojol platform commission!
        commissionCut = Math.round(grossTotal * OJOL_COMMISSION_RATE);
        paidTotal = Math.max(0, grossTotal - commissionCut);
        this.save.dana += paidTotal;
        this.save.dailyStats.danaSales += paidTotal;
        this.save.dailyStats.ojolCommission += commissionCut;
        this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.04).toFixed(2)));
        this.qrisFlashTimer = 1.0;
        this.addTransaction('DANA', paidTotal, `${customer.platform.brand} (Potong 18%: -${formatRp(commissionCut)})`);
      } else if (customer.isQRIS) {
        paidTotal = grossTotal;
        this.save.dana += paidTotal;
        this.save.dailyStats.danaSales += paidTotal;
        this.save.dataGb = Math.max(0, Number((this.save.dataGb - 0.01).toFixed(2)));
        this.qrisFlashTimer = 1.0;
        this.addTransaction('DANA', paidTotal, `QRIS ${customer.style.name}`);
      } else {
        paidTotal = grossTotal;
        this.save.cash += paidTotal;
        this.save.dailyStats.cashSales += paidTotal;
        this.addTransaction('Tunai', paidTotal, `${customer.style.name}`);
      }

      customer.mood = isPipingHot ? 'delighted' : 'happy';
      customer.leaving = true;
      customer.leaveTimer = 0;
      this.save.totalServed++;
      this.save.dailyStats.served++;
      if (customer.isOjol) this.save.dailyStats.ojolServed++;

      // Authentic Google Maps / GoFood / GrabFood Customer Reviews!
      if (Math.random() < 0.42) {
        const src = customer.isOjol ? customer.platform.brand : 'Google Maps';
        const locName = this.save.geo.district || this.save.geo.city || 'sini';
        const msg = stars >= 4.7
          ? (customer.isOjol ? `Orderan cepat siap di ${locName}, packing rapi & panas!` : `Mantap banget Roujiamo & display di ${locName}, pasti balik lagi!`)
          : (this.save.hygiene < 40 ? `Enak sih tapi platnya agak kotor, tolong sering dibersihkan ya.` : `Porsinya oke, lumayan buat ganjal lapar di ${locName}.`);
        this._pushReview(customer.style.name, src, Math.round(stars), msg);
      }
    }

    this.persist();
    callbacks.onHandoverComplete?.({
      customer,
      finishedAll,
      paidTotal,
      commissionCut,
      isPipingHot,
      isOjol: customer.isOjol,
      isQRIS: customer.isQRIS,
      byEmployee
    });
    return finishedAll;
  }

  // ==================== SHOP, LAPAK, PROPERTY, PHONE, DATA, UPGRADE LV10 & VEHICLE ACTIONS ====================
  buyStock(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return false;
    const maxCap = this.getStockMax(item);
    const current = this.save.stock[stockId] || 0;
    const { cost } = this.getStockMarketInfo(item);
    if (current >= maxCap || !this.spendMoney(cost, false, `Belanja ${item.name}`)) return false;

    this.save.dailyStats.shopExpenses += cost;
    this.save.stock[stockId] = Math.min(maxCap, current + item.packQty);
    this.persist();
    return true;
  }

  restockAllNeeded() {
    let bought = 0;
    for (const item of STOCK_ITEMS) {
      const maxCap = this.getStockMax(item);
      const safeCap = this.getSafeColdCapacity(item);
      const targetCap = item.perishable ? Math.min(maxCap, Math.max(20, safeCap)) : maxCap;
      const threshold = item.id === 'lpg' ? 2 : targetCap * 0.60;
      const { cost } = this.getStockMarketInfo(item);
      if ((this.save.stock[item.id] || 0) < threshold && this.getTotalMoney() >= cost) {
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
    const cost = upg.costs[lvl - 1];
    if (!this.spendMoney(cost, true, `Upgrade ${upg.name} Lv.${lvl + 1}`)) return false;

    this.save.dailyStats.shopExpenses += cost;
    this.save.upgrades[upgradeId] = lvl + 1;
    this.persist();
    return true;
  }

  rentWeeklyLapak(locId) {
    const loc = LOCATIONS.find((l) => l.id === locId);
    if (!loc || loc.weeklyFee <= 0) return false;
    if (loc.requiresVehicle && !this.hasMotor()) return false;
    if (!this.spendMoney(loc.weeklyFee, true, `Kontrak 7Hr ${loc.name}`)) return false;

    this.save.dailyStats.transportLapakCost += loc.weeklyFee;
    this.save.activeLocation = loc.id;
    this.save.lapakContract = { locationId: loc.id, daysLeft: 7 };
    this.persist();
    return true;
  }

  buyHome(homeId) {
    const home = HOMES.find((h) => h.id === homeId);
    if (!home) return false;
    if (this.save.ownedHomes.includes(homeId)) {
      this.save.homeId = homeId;
      this.persist();
      return true;
    }
    if (!this.spendMoney(home.price, true, `Properti: ${home.name}`)) return false;
    this.save.dailyStats.shopExpenses += home.price;
    this.save.ownedHomes.push(homeId);
    this.save.homeId = homeId;
    this.persist();
    return true;
  }

  buyPhone(phoneId) {
    const ph = PHONES.find((p) => p.id === phoneId);
    if (!ph || this.save.ownedPhones.includes(phoneId)) return false;
    if (!this.spendMoney(ph.price, true, `Beli ${ph.name}`)) return false;
    this.save.dailyStats.shopExpenses += ph.price;
    this.save.ownedPhones.push(phoneId);
    this.save.phoneId = phoneId;
    this.persist();
    return true;
  }

  buyHousehold(itemId) {
    const item = HOUSEHOLD_ITEMS.find((h) => h.id === itemId);
    if (!item || this.save.ownedHousehold.includes(itemId)) return false;
    if (!this.spendMoney(item.price, true, `Beli ${item.name}`)) return false;
    this.save.dailyStats.shopExpenses += item.price;
    this.save.ownedHousehold.push(itemId);
    this.persist();
    return true;
  }

  buyVehicle(vehId) {
    const veh = VEHICLES.find((v) => v.id === vehId);
    if (!veh || this.save.ownedVehicles.includes(vehId)) return false;
    if (!this.spendMoney(veh.price, true, `Beli ${veh.name}`)) return false;
    this.save.dailyStats.shopExpenses += veh.price;
    this.save.ownedVehicles.push(vehId);
    this.save.activeVehicle = vehId;
    this.save.fuelPct = 90;
    this.save.oilPct = 100;
    this.persist();
    return true;
  }

  buyFuel(fuelId) {
    if (!this.hasMotor()) return false;
    const fuel = FUEL_OPTIONS.find((f) => f.id === fuelId);
    if (!fuel || this.save.fuelPct >= 99) return false;
    if (!this.spendMoney(fuel.price, true, `SPBU ${fuel.name}`)) return false;
    this.save.dailyStats.shopExpenses += fuel.price;
    this.save.fuelPct = Math.min(100, this.save.fuelPct + fuel.fillPct);
    this.save.oilPct = Math.min(100, this.save.oilPct + (fuel.oilBonus || 0));
    this.persist();
    return true;
  }

  serviceEngineOil() {
    if (!this.hasMotor() || this.save.oilPct >= 95) return false;
    const cost = 65000;
    if (!this.spendMoney(cost, false, 'Ganti Oli RX-King')) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.oilPct = 100;
    this.persist();
    return true;
  }

  buyRaincoat() {
    if (this.save.hasRaincoat) return false;
    const cost = 55000;
    if (!this.spendMoney(cost, false, 'Beli Jas Hujan')) return false;
    this.save.dailyStats.shopExpenses += cost;
    this.save.hasRaincoat = true;
    this.persist();
    return true;
  }

  buyHomeToken(tokenId) {
    const tok = TOKEN_OPTIONS.find((t) => t.id === tokenId);
    if (!tok) return false;
    if (!this.spendMoney(tok.cost, true, tok.name)) return false;
    this.save.dailyStats.shopExpenses += tok.cost;
    this.save.homeKwh = Number((this.save.homeKwh + tok.kwhGain).toFixed(1));
    this.persist();
    return true;
  }

  buyDataPlan(planId) {
    const plan = DATA_PLANS.find((d) => d.id === planId);
    if (!plan) return false;
    if (!this.spendMoney(plan.cost, true, plan.name)) return false;
    this.save.dailyStats.shopExpenses += plan.cost;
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
      return { ok: false, reason: `Modal buka cabang butuh ${formatRp(cost)}` };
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
    this._pushReview('Media Kuliner', 'Berita Lokal', 5, `Cabang baru Roujiamo resmi dibuka di ${spot.district}, ${spot.province}!`);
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
      return { ok: false, reason: `Butuh ${formatRp(cost)} untuk kirim stok` };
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
    this.save.dana += total;
    this.save.dailyStats.danaSales += total;
    this.addTransaction('DANA', total, `Laba ${this.save.branches.length} Cabang`);
    this.persist();
    return total;
  }

  buyOwnRuko() {
    const ruko = LOCATIONS.find((l) => l.id === 'ruko_milik');
    if (!ruko || this.save.finance.ownedRuko) return false;
    if (!this.spendMoney(ruko.buyPrice, true, 'Beli Ruko SHM Sendiri')) return false;
    this.save.dailyStats.shopExpenses += ruko.buyPrice;
    this.save.finance.ownedRuko = true;
    this.save.activeLocation = 'ruko_milik';
    this.persist();
    return true;
  }

  getTodayGoldPrice() {
    const mult = getDailyMarketMultiplier(this.rt.dateKey, 'antam_gold', 1.0);
    return Math.round((GOLD_BASE_PRICE * (0.94 + (mult - 0.86) * 0.35)) / 5000) * 5000;
  }

  buyGold(grams = 1) {
    const cost = this.getTodayGoldPrice() * grams;
    if (!this.spendMoney(cost, true, `Beli Emas Antam ${grams}g`)) return false;
    this.save.finance.goldGrams = Number(((this.save.finance.goldGrams || 0) + grams).toFixed(2));
    this.persist();
    return true;
  }

  sellGold(grams = 1) {
    if ((this.save.finance.goldGrams || 0) < grams) return false;
    const gain = Math.round(this.getTodayGoldPrice() * grams * 0.97); // 3% realistic buyback spread
    this.save.finance.goldGrams = Number((this.save.finance.goldGrams - grams).toFixed(2));
    this.save.dana += gain;
    this.addTransaction('DANA', gain, `Jual Emas Antam ${grams}g`);
    this.persist();
    return true;
  }

  takeKurLoan(loanId) {
    const loan = KUR_LOANS.find((l) => l.id === loanId);
    if (!loan) return { ok: false, reason: 'Paket KUR tidak ada' };
    if ((this.save.finance.loanDebt || 0) > 350000000) return { ok: false, reason: 'Plafon pinjaman bank sudah penuh!' };
    this.save.dana += loan.principal;
    this.save.finance.loanDebt = (this.save.finance.loanDebt || 0) + loan.totalRepay;
    this.addTransaction('DANA', loan.principal, `Cair ${loan.name}`);
    this.persist();
    return { ok: true, loan };
  }

  repayKurLoan(amount) {
    const debt = this.save.finance.loanDebt || 0;
    const pay = Math.min(debt, Math.round(amount), this.getTotalMoney());
    if (pay <= 0) return false;
    if (!this.spendMoney(pay, true, 'Bayar Cicilan KUR Bank')) return false;
    this.save.finance.loanDebt = Math.max(0, debt - pay);
    this.persist();
    return true;
  }

  depositToBank(amount) {
    const amt = Math.min(Math.round(amount), this.getTotalMoney());
    if (amt <= 0) return false;
    if (!this.spendMoney(amt, true, 'Setor Deposito Bank')) return false;
    this.save.finance.depositBalance = (this.save.finance.depositBalance || 0) + amt;
    this.persist();
    return true;
  }

  withdrawFromBank(amount) {
    const bal = this.save.finance.depositBalance || 0;
    const amt = Math.min(bal, Math.round(amount));
    if (amt <= 0) return false;
    this.save.finance.depositBalance = bal - amt;
    this.save.dana += amt;
    this.addTransaction('DANA', amt, 'Tarik Deposito Bank');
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

  // Pre-Order Bukber / Borongan Katering (15 porsi sekaligus!)
  acceptCateringOrder() {
    if (this.save.finance.lastCateringDate === this.rt.dateKey) {
      return { ok: false, reason: 'Borongan/Pre-Order hari ini sudah selesai ✓' };
    }
    if (this.save.stock.buns < 15 || (this.save.stock.beef + this.save.stock.chicken) < 15 || this.save.stock.wrappers < 15) {
      return { ok: false, reason: 'Butuh minimal 15 roti, 15 daging & 15 bungkus!' };
    }
    this.save.stock.buns -= 15;
    this.save.stock.wrappers -= 15;
    let left = 15;
    const ch = Math.min(left, this.save.stock.chicken);
    this.save.stock.chicken -= ch;
    left -= ch;
    this.save.stock.beef = Math.max(0, this.save.stock.beef - left);

    const perPortion = Math.round((this.save.prices.roujiamo || 20000) * (this.save.geo.pricePower || 1.0));
    const totalPay = Math.round(perPortion * 15 * 1.15); // +15% paket lengkap!
    this.save.dana += totalPay;
    this.save.dailyStats.danaSales += totalPay;
    this.save.dailyStats.portionsSold += 15;
    this.save.totalPortionsSold += 15;
    this.save.finance.lastCateringDate = this.rt.dateKey;
    const label = this.rt.events.isRamadhan ? 'Pre-Order Bukber (15p)' : 'Borongan Katering Kantor (15p)';
    this.addTransaction('DANA', totalPay, label);
    this._pushReview('Panitia Acara', 'Google Maps', 5, `Pesan 15 porsi ${label} datang hangat semua, top!`);
    this.persist();
    return { ok: true, totalPay, label };
  }

  payEmployeeThr() {
    const emp = this.save.employee;
    if (!emp.hired) return { ok: false, reason: 'Belum punya karyawan' };
    if (this.save.finance.thrPaidYear === this.rt.year) return { ok: false, reason: 'THR tahun ini sudah dibayar ✓' };
    const thr = emp.monthlySalary;
    if (!this.spendMoney(thr, true, `THR Lebaran ${emp.name}`)) return { ok: false, reason: `Butuh ${formatRp(thr)} untuk THR` };
    this.save.dailyStats.salaryPaid += thr;
    this.save.finance.thrPaidYear = this.rt.year;
    emp.mood = 100;
    this.save.rating = Number(Math.min(5.0, this.save.rating + 0.15).toFixed(2));
    this.persist();
    return { ok: true, thr };
  }
}
