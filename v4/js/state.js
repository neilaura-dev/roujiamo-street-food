// Roujiamo Kaki Lima Indonesia v4 State:
// - Lump-sum payment ONLY when all portions of an order are delivered!
// - Dual Wallet: Cash (Tunai) + DANA (QRIS & Ojol) + Transaction Log + Withdraw DANA -> Tunai
// - Daily Living Costs: Hunger/Eat button, Cart Electricity (Light Switch ON/OFF), Home Electricity Token (kWh)
// - Yamaha RX-King 135 Vehicle + Pertalite/Pertamax Fuel + Engine Oil + Stall Locations + Raincoat

import {
  MEAT_TYPES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  MEAT_BY_ID,
  STOCK_ITEMS,
  UPGRADES,
  VEHICLES,
  LOCATIONS,
  MEAL_OPTIONS,
  FUEL_OPTIONS,
  TOKEN_OPTIONS,
  CUSTOMER_STYLES,
  OJOL_PLATFORMS,
  DAY_DURATION_SEC,
  START_HOUR,
  TOTAL_SHIFT_HOURS,
  FLAME_LEVELS
} from './config.js';

const SAVE_KEY = 'roujiamo_indo_save_v4';

export function createInitialSave() {
  return {
    day: 1,
    cash: 180000,   // Tunai di laci gerobak
    dana: 75000,    // Saldo DANA (QRIS)
    rating: 4.8,
    totalServed: 0,
    unlockedMeats: ['semur_sapi'],
    unlockedExtras: ['telur_ayam'],
    upgrades: {
      burner: 1,
      cleaver: 1,
      lpg_tank: 1,
      decor: 1
    },
    stock: {
      buns: 25,
      meat: 30,
      eggs: 18,
      veggies: 35,
      spices: 40,
      wrappers: 30,
      lpg: 2,
      extras: 10
    },
    lpgPercent: 100,
    // Hidup & Listrik
    hunger: 88,      // 0..100% (Kenyang)
    homeKwh: 12.0,   // Token listrik tempat tinggal / kontrakan (kWh)
    // Kendaraan & Bensin
    ownedVehicles: ['jalan_kaki'],
    activeVehicle: 'jalan_kaki',
    fuelPct: 80,     // % tangki bensin RX-King
    oilPct: 100,     // % kondisi oli mesin
    hasRaincoat: false,
    activeLocation: 'gang',
    muted: false
  };
}

export class GameState {
  constructor() {
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.load();

    this.mode = 'title'; // title | prep | playing | paused | eod
    this.dayTime = 0;
    this.closingAnnounced = false;
    this.closedEarly = false;
    this.weather = 'clear';
    this.weatherTimer = 30;
    this.isRushHour = false;
    this.rushAnnounced = false;
    this.rainWarnCooldown = 0;
    this.hungryWarnCooldown = 0;

    // Interactive Cart Equipment states
    this.cartLightOn = false;     // Sakelar lampu gerobak (hemat listrik saat sore 15.00-17.30!)
    this.qrisFlashTimer = 0;      // Animasi kilau biru di stand QRIS DANA saat pembayaran masuk!
    this.oilDrizzleAnim = 0;      // Efek tuang minyak goreng ke meja seng
    this.eatingTimer = 0;         // Brief eating animation feedback

    this.prepTasks = { veggies: false, broth: false, chili: false };
    this.dayStats = this._emptyDayStats();
    this.transactions = []; // Mutasi hari ini (Tunai & DANA QRIS)

    this.activeMeatId = 'semur_sapi';
    this.griddle = { flameLevel: 2, temp: 88, bunTemp: 82 };
    this.batch = { meatId: 'semur_sapi', portions: 0, chopProgress: 0, chopCount: 0, temp: 82, seasonings: [] };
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

  _emptyDayStats() {
    return {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      cashSales: 0,
      danaSales: 0,
      shopExpenses: 0,
      foodExpenses: 0,
      cartElectricCost: 0,
      homeElectricCost: 0,
      livingCost: 15000, // Kebutuhan harian kontrakan/air/sabun
      transportLapakCost: 0,
      ratingSum: 0,
      ratingCount: 0
    };
  }

  _emptyAssembly() {
    return {
      stage: 'none',
      meatId: null,
      chopQuality: 0,
      serveTemp: 0,
      seasonings: [],
      extras: [],
      deliverAnim: 0,
      deliverTargetCustomerId: null
    };
  }

  getTotalMoney() {
    return (this.save.cash || 0) + (this.save.dana || 0);
  }

  // Spend smartly from preferred wallet, falling back across Cash + DANA!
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
      time: this.mode === 'playing' ? this.getClockText() : 'Persiapan',
      channel,
      amount,
      note
    });
    if (this.transactions.length > 24) this.transactions.pop();
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.day === 'number') {
        const base = createInitialSave();
        const mergedExtras = Array.isArray(parsed.unlockedExtras) ? [...parsed.unlockedExtras] : [];
        if (!mergedExtras.includes('telur_ayam')) mergedExtras.unshift('telur_ayam');
        const mergedVeh = Array.isArray(parsed.ownedVehicles) ? [...parsed.ownedVehicles] : ['jalan_kaki'];
        if (!mergedVeh.includes('jalan_kaki')) mergedVeh.unshift('jalan_kaki');
        this.save = {
          ...base,
          ...parsed,
          upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
          stock: { ...base.stock, ...(parsed.stock || {}) },
          unlockedMeats: Array.isArray(parsed.unlockedMeats) && parsed.unlockedMeats.length ? parsed.unlockedMeats : ['semur_sapi'],
          unlockedExtras: mergedExtras,
          ownedVehicles: mergedVeh
        };
        this.hasSavedProgress = true;
      }
    } catch {
      this.save = createInitialSave();
    }
  }

  persist() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(this.save));
      this.hasSavedProgress = true;
    } catch {
      // ignore
    }
  }

  resetAll() {
    localStorage.removeItem(SAVE_KEY);
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.enterPrepPhase();
  }

  hasMotor() {
    return this.save.ownedVehicles.includes('rxking') && this.save.activeVehicle === 'rxking';
  }

  getActiveVehicleObj() {
    return VEHICLES.find((v) => v.id === this.save.activeVehicle) || VEHICLES[0];
  }

  getActiveLocationObj() {
    const loc = LOCATIONS.find((l) => l.id === this.save.activeLocation) || LOCATIONS[0];
    if (loc.requiresVehicle && !this.hasMotor()) return LOCATIONS[0];
    return loc;
  }

  getDiscountedStockCost(baseCost) {
    const veh = this.getActiveVehicleObj();
    return Math.round(baseCost * (1 - (veh.marketDiscount || 0)));
  }

  enterPrepPhase() {
    this.mode = 'prep';
    this.dayStats = this._emptyDayStats();
    this.transactions = [];
    this.prepTasks = { veggies: false, broth: false, chili: false };
    // Ensure valid location
    if (!this.hasMotor()) this.save.activeLocation = 'gang';
    this.persist();
  }

  isPrepAllDone() {
    return this.prepTasks.veggies && this.prepTasks.broth && this.prepTasks.chili;
  }

  openCartShift() {
    this.mode = 'playing';
    this.dayTime = 0;
    this.closingAnnounced = false;
    this.closedEarly = false;
    this.isRushHour = false;
    this.rushAnnounced = false;
    this.weather = Math.random() < 0.35 ? 'rain' : 'clear';
    this.weatherTimer = 32 + Math.random() * 40;
    this.customers = [];
    this.spawnTimer = 1.6;
    this.assembly = this._emptyAssembly();
    this.activeMeatId = this.save.unlockedMeats[0] || 'semur_sapi';

    // Bright afternoon at 15.00 WIB -> cart light starts OFF so player saves cart electricity!
    this.cartLightOn = false;

    // Apply market transport fee OR RX-King fuel + lapak fee!
    const veh = this.getActiveVehicleObj();
    const loc = this.getActiveLocationObj();

    if (veh.id === 'jalan_kaki') {
      if (this.spendMoney(veh.marketTransportFee, false, 'Ongkos Angkot Pasar')) {
        this.dayStats.transportLapakCost += veh.marketTransportFee;
      }
    } else {
      // Uses RX-King fuel to go to market & stall location
      const oilPenalty = this.save.oilPct < 25 ? 1.35 : 1.0;
      const fuelNeed = Math.round((8 + loc.fuelCostPct) * oilPenalty);
      if (this.save.fuelPct >= fuelNeed) {
        this.save.fuelPct = Math.max(0, this.save.fuelPct - fuelNeed);
        this.save.oilPct = Math.max(0, this.save.oilPct - 8);
      } else {
        // Out of petrol -> fallback to nearby Gang location on foot!
        this.save.activeLocation = 'gang';
      }
      if (this.weather === 'rain' && !this.save.hasRaincoat) {
        this.save.hunger = Math.max(15, this.save.hunger - 10);
      }
    }

    const finalLoc = this.getActiveLocationObj();
    if (finalLoc.lapakFee > 0 && this.spendMoney(finalLoc.lapakFee, false, `Lapak ${finalLoc.name}`)) {
      this.dayStats.transportLapakCost += finalLoc.lapakFee;
    }

    // Home daily electricity usage (kontrakan)
    this.save.homeKwh = Math.max(0, Number((this.save.homeKwh - 2.4).toFixed(1)));
    this.dayStats.homeElectricCost = 4000;

    this.griddle.flameLevel = this.save.lpgPercent > 0 ? 2 : 0;
    this.griddle.temp = this.griddle.flameLevel > 0 ? 86 : 32;
    this.griddle.bunTemp = this.griddle.temp - 4;
    this.batch = { meatId: this.activeMeatId, portions: 0, chopProgress: 0, chopCount: 0, temp: this.griddle.temp, seasonings: [] };

    const startGlass = this.weather === 'rain' ? 0.32 : 1.0;
    this.glass = { userTarget: startGlass, target: startGlass, pos: startGlass, autoReturn: false };
    this.grill = { readyBuns: Math.min(5, Math.max(1, this.save.stock.buns)), maxBuns: 5, bakeTimer: 0 };
    this.persist();
  }

  closeEarly(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.closedEarly = true;
    this._finalizeDailyCosts();
    this.mode = 'eod';
    this.persist();
    callbacks.onDayEnd?.();
  }

  _finalizeDailyCosts() {
    // Deduct daily living cost + accumulated cart electricity at end of shift
    const totalBills = Math.round(this.dayStats.livingCost + this.dayStats.cartElectricCost);
    const payable = Math.min(this.getTotalMoney(), totalBills);
    if (payable > 0) {
      this.spendMoney(payable, false, 'Biaya Hidup & Listrik Gerobak');
    }
  }

  getClockText() {
    const progress = Math.min(1, this.dayTime / DAY_DURATION_SEC);
    const totalHours = START_HOUR + progress * TOTAL_SHIFT_HOURS;
    const wrappedHour = Math.floor(totalHours) % 24;
    const mins = Math.floor((totalHours - Math.floor(totalHours)) * 60);
    const snappedMins = Math.floor(mins / 5) * 5;
    return `${String(wrappedHour).padStart(2, '0')}.${String(snappedMins).padStart(2, '0')}`;
  }

  getDayProgress() {
    return Math.min(1, this.dayTime / DAY_DURATION_SEC);
  }

  getCurrentHour() {
    return START_HOUR + this.getDayProgress() * TOTAL_SHIFT_HOURS;
  }

  hasLowStock() {
    const s = this.save.stock;
    return s.buns <= 5 || s.meat <= 6 || s.wrappers <= 5 || (this.save.lpgPercent <= 20 && s.lpg === 0) || this.save.homeKwh <= 2.5;
  }

  getMaxBatchCapacity() {
    return 10 + (this.save.upgrades.burner - 1) * 3;
  }

  getBatchAddSize() {
    return 5 + (this.save.upgrades.burner - 1);
  }

  estimateCurrentPortionPrice(meatId, seasonings = [], extras = []) {
    const meat = MEAT_BY_ID[meatId] || MEAT_TYPES[0];
    let price = meat.basePrice;
    let spiceBonus = 0;
    const counted = new Set();
    for (const id of [...seasonings, ...extras]) {
      if (counted.has(id)) continue;
      counted.add(id);
      const ing = INGREDIENT_BY_ID[id];
      if (!ing) continue;
      if (ing.flavorValue) spiceBonus += ing.flavorValue;
      if (ing.priceBonus) price += ing.priceBonus;
    }
    price += Math.min(6000, spiceBonus);
    if (this.isPrepAllDone()) price += 1000;
    return price;
  }

  spawnCustomer() {
    if (this.customers.length >= 4) return;
    const decorLvl = this.save.upgrades.decor || 1;
    const loc = this.getActiveLocationObj();
    const ojolChance = Math.min(0.50, 0.28 + (decorLvl - 1) * 0.04 + (loc.ojolBonus || 0));
    const isOjol = Math.random() < ojolChance;

    if (isOjol) {
      const platform = OJOL_PLATFORMS[Math.floor(Math.random() * OJOL_PLATFORMS.length)];
      const qtyWanted = 2 + Math.floor(Math.random() * 3);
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
        pendingTotal: 0, // Ditotal saat SEMUA pesanan diberikan!
        isQRIS: true,    // Langsung masuk Saldo DANA!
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
      const roll = Math.random();
      const qtyWanted = roll < 0.62 ? 1 : (roll < 0.90 ? 2 : 3);
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: false,
        platform: null,
        style,
        qtyWanted,
        qtyReceived: 0,
        pendingTotal: 0, // Ditotal saat semua porsi sudah di kantong!
        isQRIS: Math.random() < 0.56,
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
      if (this.save.stock.buns <= 0 || (this.batch.portions <= 0 && this.save.stock.meat <= 0)) {
        return { ok: false, reason: 'Stok roti/daging tidak cukup!' };
      }
      this.save.stock.buns--;
      if (this.batch.portions > 0) this.batch.portions--;
      else this.save.stock.meat--;
    } else {
      if (!this.spendMoney(meal.cost, false, `Makan: ${meal.name}`)) {
        return { ok: false, reason: 'Saldo tidak cukup!' };
      }
      this.dayStats.foodExpenses += meal.cost;
    }

    this.save.hunger = Math.min(100, this.save.hunger + meal.hungerGain);
    this.eatingTimer = 1.8;
    this.persist();
    return { ok: true, meal };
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

    this.glass.pos += (this.glass.target - this.glass.pos) * Math.min(1, dt * 8.5);
    if (this.mode !== 'playing') return;

    if (this.dayTime < DAY_DURATION_SEC) {
      this.dayTime = Math.min(DAY_DURATION_SEC, this.dayTime + dt);
    }
    const reachedClosingTime = this.dayTime >= DAY_DURATION_SEC;
    const hour = this.getCurrentHour();

    if (reachedClosingTime && !this.closingAnnounced) {
      this.closingAnnounced = true;
      const queuedCount = this.customers.filter((c) => !c.leaving).length;
      if (queuedCount > 0) {
        callbacks.onToast?.(`🕐 01.00 WIB — Selesaikan ${queuedCount} antrean dulu`);
      }
    }

    // Cart electricity cost accrues ONLY while cart light is ON!
    if (this.cartLightOn) {
      const ledSave = Math.max(0.55, 1 - (this.save.upgrades.decor - 1) * 0.14);
      this.dayStats.cartElectricCost += 55 * ledSave * dt; // ~Rp 7.000-11.000 for evening shift
    }

    // Remind player softly at dusk if cart light is still OFF
    if (hour >= 17.85 && hour < 18.0 && !this.cartLightOn && !this.rushAnnounced) {
      callbacks.onToast?.('💡 Hari mulai gelap — nyalakan sakelar lampu gerobak!');
    }

    // Hunger gradually drains while working
    this.save.hunger = Math.max(0, this.save.hunger - 0.24 * dt);
    if (this.save.hunger < 22) {
      this.hungryWarnCooldown -= dt;
      if (this.hungryWarnCooldown <= 0) {
        this.hungryWarnCooldown = 25;
        callbacks.onToast?.('🍽️ Perut keroncongan! Ketuk tombol Makan biar bertenaga');
      }
    }

    // Rush hour: 19.00 - 22.30 WIB
    const nowRush = hour >= 19.0 && hour <= 22.5;
    if (nowRush && !this.rushAnnounced) {
      this.rushAnnounced = true;
      this.isRushHour = true;
      callbacks.onToast?.('🔥 Jam ramai malam!');
    } else if (!nowRush && this.isRushHour) {
      this.isRushHour = false;
    }

    // Weather cycle
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 38 + Math.random() * 44;
      const nextWeather = this.weather === 'rain' ? 'clear' : (Math.random() < 0.52 ? 'rain' : 'clear');
      if (nextWeather !== this.weather) {
        this.weather = nextWeather;
        if (this.weather === 'rain') callbacks.onToast?.('🌧️ Hujan turun! Geser kaca etalase');
      }
    }

    // Griddle + LPG thermal simulation
    const flame = FLAME_LEVELS[this.griddle.flameLevel] || FLAME_LEVELS[0];
    const burnerLvl = this.save.upgrades.burner || 1;
    const lpgLvl = this.save.upgrades.lpg_tank || 1;
    const rainBlowIn = this.weather === 'rain' && this.glass.pos > 0.48;

    if (rainBlowIn) {
      this.rainWarnCooldown -= dt;
      if (this.rainWarnCooldown <= 0) {
        this.rainWarnCooldown = 14;
        callbacks.onToast?.('💦 Bias hujan masuk! Geser kaca etalase');
      }
    }

    if (this.griddle.flameLevel > 0 && this.save.lpgPercent > 0) {
      const efficiency = Math.max(0.45, 1 - (lpgLvl - 1) * 0.16 - (burnerLvl - 1) * 0.05);
      this.save.lpgPercent = Math.max(0, this.save.lpgPercent - flame.gasPerSec * efficiency * dt);
      if (this.save.lpgPercent <= 0) {
        this.griddle.flameLevel = 0;
        callbacks.onToast?.('⚠️ LPG habis! Ketuk tabung hijau');
      }
    }

    const activeFlame = FLAME_LEVELS[this.griddle.flameLevel];
    const effectiveTarget = activeFlame.targetTemp - (rainBlowIn ? 22 : 0);
    const coolInsulation = Math.max(0.55, 1 - (burnerLvl - 1) * 0.12);

    if (this.griddle.temp < effectiveTarget) {
      this.griddle.temp = Math.min(effectiveTarget, this.griddle.temp + activeFlame.heatRate * (1 + (burnerLvl - 1) * 0.14) * dt);
    } else {
      const coolSpeed = (this.griddle.flameLevel === 0 ? 4.8 : 2.6) * coolInsulation + (rainBlowIn ? 5.5 : 0);
      this.griddle.temp = Math.max(effectiveTarget, this.griddle.temp - coolSpeed * dt);
    }

    const foodFollow = dt * 0.42;
    this.batch.temp += (this.griddle.temp - this.batch.temp) * Math.min(1, foodFollow);
    this.griddle.bunTemp += (this.griddle.temp - 4 - this.griddle.bunTemp) * Math.min(1, foodFollow * 0.9);

    if (this.grill.readyBuns < this.grill.maxBuns && this.save.stock.buns > this.grill.readyBuns) {
      const heatFactor = this.griddle.temp >= 65 ? 1.0 : (this.griddle.temp >= 45 ? 0.5 : 0.18);
      const bakeDuration = Math.max(1.3, 3.2 - (burnerLvl - 1) * 0.45);
      this.grill.bakeTimer += dt * heatFactor;
      if (this.grill.bakeTimer >= bakeDuration) {
        this.grill.bakeTimer = 0;
        this.grill.readyBuns++;
      }
    } else {
      this.grill.bakeTimer = 0;
    }

    // Spawn customers scaled by location crowd & whether night lamp is turned on!
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    if (!reachedClosingTime && activeCustomers.length < 4) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer();
        const loc = this.getActiveLocationObj();
        const darkPenalty = (hour >= 18.2 && !this.cartLightOn) ? 1.65 : 1.0;
        const decorSpeed = Math.max(0.70, 1 - (this.save.upgrades.decor - 1) * 0.08);
        const baseInterval = this.isRushHour ? 6.0 : (hour >= 23.0 ? 11.5 : 9.0);
        this.spawnTimer = ((baseInterval + Math.random() * 3.6) * decorSpeed * darkPenalty) / loc.crowdMult;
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
        c.mood = c.waitTime < 35 ? 'happy' : 'calm';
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

    // At 01:00 WIB -> close ONLY once every queued customer is served!
    if (reachedClosingTime && this.customers.length === 0) {
      this._finalizeDailyCosts();
      this.mode = 'eod';
      this.persist();
      callbacks.onDayEnd?.();
    }
  }

  // RULE #2 & #3: Accumulate portion prices into customer.pendingTotal; PAY ALL AT ONCE when final portion is delivered!
  _finishPortionHandover(callbacks) {
    const customer = this.customers.find((c) => c.id === this.assembly.deliverTargetCustomerId) || this.getFrontCustomer();
    if (!customer) {
      this.assembly = this._emptyAssembly();
      return;
    }

    const a = this.assembly;
    const basePrice = this.estimateCurrentPortionPrice(a.meatId, a.seasonings, a.extras);
    const isPipingHot = a.serveTemp >= 70;
    const isWarm = a.serveTemp >= 48;
    const isWellChopped = a.chopQuality >= 68;
    const portionPrice = isWarm ? basePrice : Math.round(basePrice * 0.85);

    customer.qtyReceived++;
    customer.pendingTotal += portionPrice;
    customer.bagBounce = 1.0;
    this.dayStats.portionsSold++;

    const stars = isPipingHot && isWellChopped ? 5.0 : (isWarm ? 4.4 : 3.5);
    this.dayStats.ratingSum += stars;
    this.dayStats.ratingCount++;
    this.save.rating = Number(Math.max(2.0, Math.min(5.0, this.save.rating * 0.88 + stars * 0.12)).toFixed(2));

    const finishedAll = customer.qtyReceived >= customer.qtyWanted;
    let paidTotal = 0;

    if (finishedAll) {
      paidTotal = customer.pendingTotal;
      if (customer.isQRIS) {
        // Direct to DANA Balance via QRIS!
        this.save.dana += paidTotal;
        this.dayStats.danaSales += paidTotal;
        this.qrisFlashTimer = 1.0;
        const srcName = customer.isOjol ? `${customer.platform.brand} (${customer.qtyWanted}p)` : `QRIS ${customer.style.name} (${customer.qtyWanted}p)`;
        this.addTransaction('DANA', paidTotal, srcName);
      } else {
        // Cash straight to Cart Drawer!
        this.save.cash += paidTotal;
        this.dayStats.cashSales += paidTotal;
        this.addTransaction('Tunai', paidTotal, `${customer.style.name} (${customer.qtyWanted}p)`);
      }

      customer.mood = isPipingHot ? 'delighted' : 'happy';
      customer.leaving = true;
      customer.leaveTimer = 0;
      this.save.totalServed++;
      this.dayStats.served++;
      if (customer.isOjol) this.dayStats.ojolServed++;
    }

    this.assembly = this._emptyAssembly();
    this.persist();

    callbacks.onHandoverComplete?.({
      customer,
      finishedAll,
      paidTotal,
      isPipingHot,
      isOjol: customer.isOjol,
      isQRIS: customer.isQRIS
    });
  }

  // Shop, Fuel, Token, Vehicle & Upgrade Actions
  buyStock(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return false;
    const current = this.save.stock[stockId] || 0;
    const cost = this.getDiscountedStockCost(item.packCost);
    if (current >= item.max || !this.spendMoney(cost, false, `Belanja ${item.name}`)) return false;

    this.dayStats.shopExpenses += cost;
    this.save.stock[stockId] = Math.min(item.max, current + item.packQty);
    this.persist();
    return true;
  }

  restockAllNeeded() {
    let bought = 0;
    for (const item of STOCK_ITEMS) {
      if (item.id === 'extras' && this.save.unlockedExtras.length <= 1) continue;
      const threshold = item.id === 'lpg' ? 2 : item.max * 0.65;
      const cost = this.getDiscountedStockCost(item.packCost);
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
    if (!this.spendMoney(cost, false, `Upgrade ${upg.name}`)) return false;

    this.dayStats.shopExpenses += cost;
    this.save.upgrades[upgradeId] = lvl + 1;
    this.persist();
    return true;
  }

  unlockMenuItem(kind, id) {
    const list = kind === 'meat' ? MEAT_TYPES : EXTRA_ADDINS;
    const item = list.find((x) => x.id === id);
    if (!item) return false;
    const targetArr = kind === 'meat' ? this.save.unlockedMeats : this.save.unlockedExtras;
    if (targetArr.includes(id) || !this.spendMoney(item.unlockCost, false, `Menu ${item.name}`)) return false;

    this.dayStats.shopExpenses += item.unlockCost;
    targetArr.push(id);
    if (kind === 'extra' && this.save.stock.extras < 8) this.save.stock.extras += 8;
    this.persist();
    return true;
  }

  buyVehicle(vehId) {
    const veh = VEHICLES.find((v) => v.id === vehId);
    if (!veh || this.save.ownedVehicles.includes(vehId)) return false;
    if (!this.spendMoney(veh.price, true, `Beli ${veh.name}`)) return false;

    this.dayStats.shopExpenses += veh.price;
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

    this.dayStats.shopExpenses += fuel.price;
    this.save.fuelPct = Math.min(100, this.save.fuelPct + fuel.fillPct);
    this.save.oilPct = Math.min(100, this.save.oilPct + (fuel.oilBonus || 0));
    this.persist();
    return true;
  }

  serviceEngineOil() {
    if (!this.hasMotor() || this.save.oilPct >= 95) return false;
    const cost = 45000;
    if (!this.spendMoney(cost, false, 'Ganti Oli RX-King')) return false;
    this.dayStats.shopExpenses += cost;
    this.save.oilPct = 100;
    this.persist();
    return true;
  }

  buyRaincoat() {
    if (this.save.hasRaincoat) return false;
    const cost = 35000;
    if (!this.spendMoney(cost, false, 'Beli Jas Hujan')) return false;
    this.dayStats.shopExpenses += cost;
    this.save.hasRaincoat = true;
    this.persist();
    return true;
  }

  buyHomeToken(tokenId) {
    const tok = TOKEN_OPTIONS.find((t) => t.id === tokenId);
    if (!tok) return false;
    // Prefer paying prepaid electricity token via DANA!
    if (!this.spendMoney(tok.cost, true, tok.name)) return false;
    this.dayStats.homeElectricCost += tok.cost;
    this.save.homeKwh = Number((this.save.homeKwh + tok.kwhGain).toFixed(1));
    this.persist();
    return true;
  }
}
