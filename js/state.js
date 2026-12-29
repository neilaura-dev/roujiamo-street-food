// Roujiamo Kaki Lima Indonesia v5 State:
// - Main Chopped Proteins: Daging Sapi & Daging Ayam (can chop separately or mix together!)
// - Add-ins: Telur Ayam, Cumi Cincin, Tahu Goreng (all 3 available Day 1!)
// - Free Open Hour (player chooses 00.00-23.00 WIB) & Manual Close ONLY (NEVER auto-closes!)
// - Real Life & Business Goals: Sewa Lapak (Harian/Mingguan), Beli Rumah, Beli HP, Kulkas/AC, RX-King + Bensin
// - Upgradable Cart Props (Spanduk Neon, Rak Botol/Toples, Lampu LED/Kipas)
// - Dual Wallet (Tunai + DANA QRIS), Lump-Sum Payment at End of Order, Balanced Daily Living Economy

import {
  MEAT_TYPES,
  EXTRA_ADDINS,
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
  FUEL_OPTIONS,
  TOKEN_OPTIONS,
  CUSTOMER_STYLES,
  OJOL_PLATFORMS,
  SECS_PER_GAME_HOUR,
  FLAME_LEVELS
} from './config.js';

const SAVE_KEY = 'roujiamo_indo_save_v5';

export function createInitialSave() {
  return {
    day: 1,
    cash: 220000,
    dana: 90000,
    rating: 4.8,
    totalServed: 0,
    openHourPref: 15, // Bebas diubah pemain (0..23 WIB)
    upgrades: {
      burner: 1,
      cleaver: 1,
      lpg_tank: 1,
      spanduk: 1,
      pernak_pernik: 1,
      lampu_kipas: 1
    },
    stock: {
      buns: 25,
      beef: 20,
      chicken: 20,
      eggs: 16,
      squid: 12,
      tofu: 16,
      veggies: 35,
      spices: 40,
      wrappers: 30,
      lpg: 2
    },
    lpgPercent: 100,
    hunger: 88,
    homeKwh: 12.0,
    // Tujuan Hidup & Aset Nyata!
    homeId: 'kos_petak',
    ownedHomes: ['kos_petak'],
    phoneId: 'hp_kentang',
    ownedPhones: ['hp_kentang'],
    ownedHousehold: [], // ['kulkas', 'kasur_ac']
    ownedVehicles: ['jalan_kaki'],
    activeVehicle: 'jalan_kaki',
    fuelPct: 85,
    oilPct: 100,
    hasRaincoat: false,
    // Sewa Lapak (bisa harian atau kontrak mingguan)
    activeLocation: 'gang',
    lapakContract: { locationId: null, daysLeft: 0 },
    muted: false
  };
}

export class GameState {
  constructor() {
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.load();

    this.mode = 'title'; // title | prep | playing | paused | eod
    this.shiftElapsedSec = 0;
    this.currentHour = 15.0; // Continuous 24h clock (0..24), NEVER auto-closes!
    this.closingQueueMode = false; // If player chooses "Tutup Setelah Antrean Ini"
    this.weather = 'clear';
    this.weatherTimer = 34;
    this.rainWarnCooldown = 0;
    this.hungryWarnCooldown = 0;

    this.cartLightOn = false;
    this.qrisFlashTimer = 0;
    this.oilDrizzleAnim = 0;
    this.eatingTimer = 0;

    this.prepTasks = { veggies: false, broth: false, chili: false };
    this.dayStats = this._emptyDayStats();
    this.transactions = [];

    this.griddle = { flameLevel: 2, temp: 88, bunTemp: 82 };
    // Batch tracks whether beef, chicken, or mixed beef+chicken is on the hot zinc plate!
    this.batch = {
      hasBeef: false,
      hasChicken: false,
      portions: 0,
      chopProgress: 0,
      chopCount: 0,
      temp: 82,
      seasonings: [] // includes veggies, spices, telur_ayam, cumi_segar, tahu_potong!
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

  _emptyDayStats() {
    const home = this.getHomeObj();
    return {
      served: 0,
      ojolServed: 0,
      portionsSold: 0,
      cashSales: 0,
      danaSales: 0,
      shopExpenses: 0,
      foodExpenses: 0,
      cartElectricCost: 0,
      homeRentCost: home.dailyRent, // Rp 0 kalau sudah beli rumah sendiri!
      livingCost: 14000,
      transportLapakCost: 0,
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
      time: this.mode === 'playing' ? this.getClockText() : 'Persiapan',
      channel,
      amount,
      note
    });
    if (this.transactions.length > 28) this.transactions.pop();
  }

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.day === 'number') {
        const base = createInitialSave();
        this.save = {
          ...base,
          ...parsed,
          upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
          stock: { ...base.stock, ...(parsed.stock || {}) },
          lapakContract: { ...base.lapakContract, ...(parsed.lapakContract || {}) },
          ownedHomes: Array.isArray(parsed.ownedHomes) ? parsed.ownedHomes : ['kos_petak'],
          ownedPhones: Array.isArray(parsed.ownedPhones) ? parsed.ownedPhones : ['hp_kentang'],
          ownedHousehold: Array.isArray(parsed.ownedHousehold) ? parsed.ownedHousehold : [],
          ownedVehicles: Array.isArray(parsed.ownedVehicles) ? parsed.ownedVehicles : ['jalan_kaki']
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
    } catch { /* ignore */ }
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
    return loc;
  }

  getStockMax(item) {
    const homeBonus = this.getHomeObj().stockBonus || 0;
    const fridgeBonus = this.save.ownedHousehold.includes('kulkas') ? 0.55 : 0;
    if (item.id === 'lpg') return item.baseMax;
    return Math.round(item.baseMax * (1 + homeBonus + fridgeBonus));
  }

  getDiscountedStockCost(baseCost) {
    const veh = this.getActiveVehicleObj();
    return Math.round(baseCost * (1 - (veh.marketDiscount || 0)));
  }

  setOpenHour(h) {
    this.save.openHourPref = ((Math.round(h) % 24) + 24) % 24;
    this.persist();
  }

  enterPrepPhase() {
    this.mode = 'prep';
    const home = this.getHomeObj();
    // Morning rest recovery scaled by home quality & AC/Springbed!
    const restBase = this.save.ownedHousehold.includes('kasur_ac') ? 100 : home.startHunger;
    this.save.hunger = Math.max(this.save.hunger, restBase);
    this.dayStats = this._emptyDayStats();
    this.transactions = [];
    this.prepTasks = { veggies: false, broth: false, chili: false };
    if (!this.hasMotor() && this.getActiveLocationObj().requiresVehicle) {
      this.save.activeLocation = 'gang';
    }
    this.persist();
  }

  isPrepAllDone() {
    return this.prepTasks.veggies && this.prepTasks.broth && this.prepTasks.chili;
  }

  // Open Cart at Player's Chosen Free Open Hour! (NEVER auto-closes!)
  openCartShift() {
    this.mode = 'playing';
    this.shiftElapsedSec = 0;
    this.currentHour = this.save.openHourPref;
    this.closingQueueMode = false;
    this.weather = Math.random() < 0.34 ? 'rain' : 'clear';
    this.weatherTimer = 34 + Math.random() * 44;
    this.customers = [];
    this.spawnTimer = 1.5;
    this.assembly = this._emptyAssembly();

    // Auto-match cart light to chosen opening hour (ON if dark, OFF if daytime!)
    this.cartLightOn = (this.currentHour < 6.0 || this.currentHour >= 18.0);

    const veh = this.getActiveVehicleObj();
    const loc = this.getActiveLocationObj();

    if (veh.id === 'jalan_kaki') {
      if (this.spendMoney(veh.marketTransportFee, false, 'Ongkos Angkot Pasar')) {
        this.dayStats.transportLapakCost += veh.marketTransportFee;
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
      if (this.weather === 'rain' && !this.save.hasRaincoat) {
        this.save.hunger = Math.max(15, this.save.hunger - 9);
      }
    }

    // Lapak Fee (Free if active weekly contract matches this location!)
    const finalLoc = this.getActiveLocationObj();
    const hasActiveContract = this.save.lapakContract.locationId === finalLoc.id && this.save.lapakContract.daysLeft > 0;
    if (hasActiveContract) {
      this.save.lapakContract.daysLeft--;
    } else if (finalLoc.dailyFee > 0 && this.spendMoney(finalLoc.dailyFee, false, `Sewa ${finalLoc.name}`)) {
      this.dayStats.transportLapakCost += finalLoc.dailyFee;
    }

    // Daily home kWh consumption
    this.save.homeKwh = Math.max(0, Number((this.save.homeKwh - 2.4).toFixed(1)));

    this.griddle.flameLevel = this.save.lpgPercent > 0 ? 2 : 0;
    this.griddle.temp = this.griddle.flameLevel > 0 ? 86 : 32;
    this.griddle.bunTemp = this.griddle.temp - 4;
    this.batch = { hasBeef: false, hasChicken: false, portions: 0, chopProgress: 0, chopCount: 0, temp: this.griddle.temp, seasonings: [] };

    const startGlass = this.weather === 'rain' ? 0.32 : 1.0;
    this.glass = { userTarget: startGlass, target: startGlass, pos: startGlass, autoReturn: false };
    this.grill = { readyBuns: Math.min(5, Math.max(1, this.save.stock.buns)), maxBuns: 5, bakeTimer: 0 };
    this.persist();
  }

  // Player manually initiates closing: either immediately OR after serving remaining queue!
  requestCloseAfterQueue(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.mode = 'playing';
    this.closingQueueMode = true;
    const rem = this.customers.filter((c) => !c.leaving).length;
    if (rem === 0) {
      this.closeNow(callbacks);
    } else {
      callbacks.onToast?.(`🚪 Menunggu ${rem} antrean selesai lalu tutup toko`);
    }
  }

  closeNow(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    const totalBills = Math.round(this.dayStats.livingCost + this.dayStats.homeRentCost + this.dayStats.cartElectricCost);
    const payable = Math.min(this.getTotalMoney(), totalBills);
    if (payable > 0) {
      this.spendMoney(payable, false, 'Biaya Hidup, Sewa & Listrik');
    }
    this.mode = 'eod';
    this.persist();
    callbacks.onDayEnd?.();
  }

  getClockText() {
    const hr = ((this.currentHour % 24) + 24) % 24;
    const h = Math.floor(hr);
    const m = Math.floor((hr - h) * 60);
    const snapped = Math.floor(m / 5) * 5;
    return `${String(h).padStart(2, '0')}.${String(snapped).padStart(2, '0')}`;
  }

  getCurrentHour() {
    return ((this.currentHour % 24) + 24) % 24;
  }

  hasLowStock() {
    const s = this.save.stock;
    return s.buns <= 5 || (s.beef + s.chicken) <= 6 || s.wrappers <= 5 || (this.save.lpgPercent <= 20 && s.lpg === 0) || this.save.homeKwh <= 2.5;
  }

  getMaxBatchCapacity() {
    return 10 + (this.save.upgrades.burner - 1) * 3;
  }

  getBatchAddSize() {
    return 5 + (this.save.upgrades.burner - 1);
  }

  estimateCurrentPortionPrice(hasBeef, hasChicken, seasonings = [], extras = []) {
    let base = 17000;
    if (hasBeef && hasChicken) base = 21000; // Mix Daging Sapi + Ayam Spesial!
    else if (hasBeef) base = MEAT_BY_ID.daging_sapi.basePrice;
    else if (hasChicken) base = MEAT_BY_ID.daging_ayam.basePrice;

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
    base += Math.min(6000, spiceBonus);
    // Upgradable pernak-pernik cart accessories elevate presentation value!
    base += (this.save.upgrades.pernak_pernik - 1) * 1000;
    if (this.isPrepAllDone()) base += 1000;
    return base;
  }

  // Realistic Indonesian 24-hour customer demand curve
  getHourlyDemandMult() {
    const h = this.getCurrentHour();
    if (h >= 18.5 && h <= 22.5) return 1.55; // Jam malam paling ramai!
    if (h >= 11.5 && h <= 13.5) return 1.30; // Jam makan siang
    if (h >= 15.5 && h < 18.5) return 1.15;  // Sore pulang kerja/kuliah
    if (h >= 7.0 && h <= 10.0) return 1.05;  // Sarapan pagi
    if (h >= 22.5 || h < 2.0) return 0.85;   // Larut malam
    return 0.55; // Subuh dini hari
  }

  spawnCustomer() {
    if (this.customers.length >= 4) return;
    const loc = this.getActiveLocationObj();
    const phone = this.getPhoneObj();
    const ojolChance = Math.min(0.55, 0.25 + (loc.ojolBonus || 0) + (phone.ojolBonus || 0));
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
      const roll = Math.random();
      const qtyWanted = roll < 0.62 ? 1 : (roll < 0.90 ? 2 : 3);
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: false,
        platform: null,
        style,
        qtyWanted,
        qtyReceived: 0,
        pendingTotal: 0,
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
      this.dayStats.foodExpenses += meal.cost;
    }
    this.save.hunger = Math.min(100, this.save.hunger + meal.hungerGain);
    this.eatingTimer = 1.6;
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

    // Continuous 24-hour realistic clock — NEVER auto-closes!
    this.shiftElapsedSec += dt;
    this.currentHour = (this.currentHour + dt / SECS_PER_GAME_HOUR) % 24;
    const hour = this.getCurrentHour();

    // Cart electricity accrues when light is ON (saved by Lampu LED upgrade!)
    if (this.cartLightOn) {
      const ledSave = Math.max(0.55, 1 - (this.save.upgrades.lampu_kipas - 1) * 0.20);
      this.dayStats.cartElectricCost += 52 * ledSave * dt;
    }

    // Hunger drain reduced by Springbed/AC & Roof Exhaust Fan!
    const fatigueSave = (this.save.ownedHousehold.includes('kasur_ac') ? 0.78 : 1.0) * (this.save.upgrades.lampu_kipas >= 3 ? 0.85 : 1.0);
    this.save.hunger = Math.max(0, this.save.hunger - 0.22 * fatigueSave * dt);
    if (this.save.hunger < 22) {
      this.hungryWarnCooldown -= dt;
      if (this.hungryWarnCooldown <= 0) {
        this.hungryWarnCooldown = 26;
        callbacks.onToast?.('🍽️ Perut lapar! Ketuk tombol Makan di atas');
      }
    }

    // Weather cycle
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 40 + Math.random() * 44;
      const nextWeather = this.weather === 'rain' ? 'clear' : (Math.random() < 0.50 ? 'rain' : 'clear');
      if (nextWeather !== this.weather) {
        this.weather = nextWeather;
        if (this.weather === 'rain' && !this.getActiveLocationObj().rainShield) {
          callbacks.onToast?.('🌧️ Hujan turun! Geser kaca etalase');
        }
      }
    }

    // Hot aluminum griddle + LPG
    const flame = FLAME_LEVELS[this.griddle.flameLevel] || FLAME_LEVELS[0];
    const burnerLvl = this.save.upgrades.burner || 1;
    const lpgLvl = this.save.upgrades.lpg_tank || 1;
    const loc = this.getActiveLocationObj();
    const rainBlowIn = this.weather === 'rain' && !loc.rainShield && this.glass.pos > 0.48;

    if (rainBlowIn) {
      this.rainWarnCooldown -= dt;
      if (this.rainWarnCooldown <= 0) {
        this.rainWarnCooldown = 14;
        callbacks.onToast?.('💦 Hujan masuk! Geser kaca etalase');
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

    // Spawn customers unless player chose "Tutup Setelah Antrean Ini"
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    if (!this.closingQueueMode && activeCustomers.length < 4) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer();
        const isDark = (hour >= 18.2 || hour < 5.5);
        const darkPenalty = (isDark && !this.cartLightOn) ? 1.65 : 1.0;
        const spandukBonus = 1 + (this.save.upgrades.spanduk - 1) * 0.16;
        const phoneBonus = 1 + (this.getPhoneObj().crowdBonus || 0);
        const demand = this.getHourlyDemandMult() * loc.crowdMult * spandukBonus * phoneBonus;
        this.spawnTimer = ((9.5 + Math.random() * 3.8) * darkPenalty) / demand;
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

    // Only closes when player manually clicked "Tutup Setelah Antrean Ini" and queue is now empty!
    if (this.closingQueueMode && this.customers.length === 0) {
      this.closeNow(callbacks);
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
        this.save.dana += paidTotal;
        this.dayStats.danaSales += paidTotal;
        this.qrisFlashTimer = 1.0;
        const srcName = customer.isOjol ? `${customer.platform.brand} (${customer.qtyWanted}p)` : `QRIS ${customer.style.name} (${customer.qtyWanted}p)`;
        this.addTransaction('DANA', paidTotal, srcName);
      } else {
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

  // ==================== SHOP, LAPAK, PROPERTY, PHONE, HOUSEHOLD & VEHICLE ACTIONS ====================
  buyStock(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return false;
    const maxCap = this.getStockMax(item);
    const current = this.save.stock[stockId] || 0;
    const cost = this.getDiscountedStockCost(item.packCost);
    if (current >= maxCap || !this.spendMoney(cost, false, `Belanja ${item.name}`)) return false;

    this.dayStats.shopExpenses += cost;
    this.save.stock[stockId] = Math.min(maxCap, current + item.packQty);
    this.persist();
    return true;
  }

  restockAllNeeded() {
    let bought = 0;
    for (const item of STOCK_ITEMS) {
      const maxCap = this.getStockMax(item);
      const threshold = item.id === 'lpg' ? 2 : maxCap * 0.62;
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

  rentWeeklyLapak(locId) {
    const loc = LOCATIONS.find((l) => l.id === locId);
    if (!loc || loc.weeklyFee <= 0) return false;
    if (loc.requiresVehicle && !this.hasMotor()) return false;
    if (!this.spendMoney(loc.weeklyFee, true, `Kontrak 7Hr ${loc.name}`)) return false;

    this.dayStats.transportLapakCost += loc.weeklyFee;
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
    this.dayStats.shopExpenses += home.price;
    this.save.ownedHomes.push(homeId);
    this.save.homeId = homeId;
    this.persist();
    return true;
  }

  buyPhone(phoneId) {
    const ph = PHONES.find((p) => p.id === phoneId);
    if (!ph || this.save.ownedPhones.includes(phoneId)) return false;
    if (!this.spendMoney(ph.price, true, `Beli ${ph.name}`)) return false;
    this.dayStats.shopExpenses += ph.price;
    this.save.ownedPhones.push(phoneId);
    this.save.phoneId = phoneId;
    this.persist();
    return true;
  }

  buyHousehold(itemId) {
    const item = HOUSEHOLD_ITEMS.find((h) => h.id === itemId);
    if (!item || this.save.ownedHousehold.includes(itemId)) return false;
    if (!this.spendMoney(item.price, true, `Beli ${item.name}`)) return false;
    this.dayStats.shopExpenses += item.price;
    this.save.ownedHousehold.push(itemId);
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
    if (!this.spendMoney(tok.cost, true, tok.name)) return false;
    this.dayStats.shopExpenses += tok.cost;
    this.save.homeKwh = Number((this.save.homeKwh + tok.kwhGain).toFixed(1));
    this.persist();
    return true;
  }
}
