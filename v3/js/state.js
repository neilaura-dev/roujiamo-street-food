// Roujiamo Kaki Lima Indonesia v3 State:
// - Opens 15:00 WIB -> Stops new arrivals at 01:00 WIB, ALWAYS finishes serving queued buyers!
// - Can close early anytime (closeEarly)
// - ZERO tips (pure honest Rupiah pricing)
// - Online Delivery Buyers picked up by Gojek / Grab / ShopeeFood!
// - Local Indonesian ingredients + Eggs unlocked from Day 1!

import {
  MEAT_TYPES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  MEAT_BY_ID,
  STOCK_ITEMS,
  UPGRADES,
  CUSTOMER_STYLES,
  OJOL_PLATFORMS,
  DAY_DURATION_SEC,
  START_HOUR,
  TOTAL_SHIFT_HOURS,
  FLAME_LEVELS
} from './config.js';

const SAVE_KEY = 'roujiamo_indo_save_v3';

export function createInitialSave() {
  return {
    day: 1,
    money: 240000,
    rating: 4.8,
    totalServed: 0,
    unlockedMeats: ['semur_sapi'],
    unlockedExtras: ['telur_ayam'], // Telur ayam langsung tersedia dari Hari 1!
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
    this.closingAnnounced = false; // True once 01:00 WIB reached -> wait until queue is empty!
    this.closedEarly = false;
    this.weather = 'clear';
    this.weatherTimer = 30;
    this.isRushHour = false;
    this.rushAnnounced = false;
    this.rainWarnCooldown = 0;

    // Pre-shift Prep Tasks (13:30 - 15:00 WIB)
    this.prepTasks = {
      veggies: false,
      broth: false,
      chili: false
    };

    this.dayStats = this._emptyDayStats();

    this.activeMeatId = 'semur_sapi';
    this.griddle = {
      flameLevel: 2,
      temp: 88,
      bunTemp: 82
    };

    // Bulk Meat Batch on Hot Aluminum Plate (can mix local veggies, spices & eggs!)
    this.batch = {
      meatId: 'semur_sapi',
      portions: 0,
      chopProgress: 0,
      chopCount: 0,
      temp: 82,
      seasonings: []
    };

    this.grill = {
      readyBuns: 4,
      maxBuns: 5,
      bakeTimer: 0
    };

    this.assembly = this._emptyAssembly();

    this.glass = {
      userTarget: 1.0,
      target: 1.0,
      pos: 1.0,
      autoReturn: false
    };

    this.customers = [];
    this.spawnTimer = 1.6;
    this.customerIdSeq = 1;
    this.screenShake = 0;

    // Bustling background Indonesian night-market street life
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
      sales: 0,
      expenses: 0,
      ratingSum: 0,
      ratingCount: 0
    };
  }

  _emptyAssembly() {
    return {
      stage: 'none', // none | whole | sliced | stuffed | wrapped | delivering
      meatId: null,
      chopQuality: 0,
      serveTemp: 0,
      seasonings: [],
      extras: [],
      deliverAnim: 0,
      deliverTargetCustomerId: null
    };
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
        this.save = {
          ...base,
          ...parsed,
          upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
          stock: { ...base.stock, ...(parsed.stock || {}) },
          unlockedMeats: Array.isArray(parsed.unlockedMeats) && parsed.unlockedMeats.length ? parsed.unlockedMeats : ['semur_sapi'],
          unlockedExtras: mergedExtras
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

  enterPrepPhase() {
    this.mode = 'prep';
    this.dayStats = this._emptyDayStats();
    this.prepTasks = { veggies: false, broth: false, chili: false };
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

    this.griddle.flameLevel = this.save.lpgPercent > 0 ? 2 : 0;
    this.griddle.temp = this.griddle.flameLevel > 0 ? 86 : 32;
    this.griddle.bunTemp = this.griddle.temp - 4;

    this.batch = {
      meatId: this.activeMeatId,
      portions: 0,
      chopProgress: 0,
      chopCount: 0,
      temp: this.griddle.temp,
      seasonings: []
    };

    const startGlass = this.weather === 'rain' ? 0.32 : 1.0;
    this.glass = { userTarget: startGlass, target: startGlass, pos: startGlass, autoReturn: false };

    this.grill = {
      readyBuns: Math.min(5, Math.max(1, this.save.stock.buns)),
      maxBuns: 5,
      bakeTimer: 0
    };
    this.persist();
  }

  // Player can close cart early anytime!
  closeEarly(callbacks = {}) {
    if (this.mode !== 'playing' && this.mode !== 'paused') return;
    this.closedEarly = true;
    this.mode = 'eod';
    this.persist();
    callbacks.onDayEnd?.();
  }

  getClockText() {
    const progress = Math.min(1, this.dayTime / DAY_DURATION_SEC);
    const totalHours = START_HOUR + progress * TOTAL_SHIFT_HOURS; // 15.0 -> 25.0 (01.00 WIB)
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
    return s.buns <= 5 || s.meat <= 6 || s.wrappers <= 5 || (this.save.lpgPercent <= 20 && s.lpg === 0);
  }

  getMaxBatchCapacity() {
    return 10 + (this.save.upgrades.burner - 1) * 3;
  }

  getBatchAddSize() {
    return 5 + (this.save.upgrades.burner - 1);
  }

  // Honest Rupiah selling price (NO tips!)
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

  // Spawn either a patient local Indonesian buyer OR an Ojol driver (Gojek / Grab / ShopeeFood)!
  spawnCustomer() {
    if (this.customers.length >= 4) return;
    const decorLvl = this.save.upgrades.decor || 1;
    const ojolChance = Math.min(0.45, 0.28 + (decorLvl - 1) * 0.04);
    const isOjol = Math.random() < ojolChance;

    if (isOjol) {
      const platform = OJOL_PLATFORMS[Math.floor(Math.random() * OJOL_PLATFORMS.length)];
      const qtyWanted = 2 + Math.floor(Math.random() * 3); // 2-4 porsi pesanan online!
      const skinTones = ['#d5a179', '#c9956e', '#c48f68', '#dfb08c'];
      const skin = skinTones[Math.floor(Math.random() * skinTones.length)];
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
          skin,
          hat: 'helmet',
          helmetColor: platform.helmet,
          helmetStripe: platform.helmetStripe,
          bagColor: platform.bagColor,
          glasses: Math.random() < 0.25,
          gender: 'm'
        },
        qtyWanted,
        qtyReceived: 0,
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
      const qtyWanted = roll < 0.65 ? 1 : (roll < 0.92 ? 2 : 3);
      this.customers.push({
        id: this.customerIdSeq++,
        isOjol: false,
        platform: null,
        style,
        qtyWanted,
        qtyReceived: 0,
        isQRIS: Math.random() < 0.55,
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

  cycleGlassWindow() {
    if (this.glass.userTarget >= 0.8) {
      this.glass.userTarget = 0.32;
    } else if (this.glass.userTarget >= 0.15) {
      this.glass.userTarget = 0.0;
    } else {
      this.glass.userTarget = 1.0;
    }
    if (this.assembly.stage !== 'delivering') {
      this.glass.target = this.glass.userTarget;
    }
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

  update(dt, callbacks = {}) {
    for (const ped of this.pedestrians) {
      ped.x += ped.dir * ped.speed * dt;
      if (ped.x > 1.15) ped.x = -0.15;
      if (ped.x < -0.15) ped.x = 1.15;
    }

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 18);
    }

    this.glass.pos += (this.glass.target - this.glass.pos) * Math.min(1, dt * 8.5);

    if (this.mode !== 'playing') return;

    // Advance shift clock up to 01:00 WIB (DAY_DURATION_SEC), then hold at 01:00 until queue clears!
    if (this.dayTime < DAY_DURATION_SEC) {
      this.dayTime = Math.min(DAY_DURATION_SEC, this.dayTime + dt);
    }
    const reachedClosingTime = this.dayTime >= DAY_DURATION_SEC;
    const hour = this.getCurrentHour();

    if (reachedClosingTime && !this.closingAnnounced) {
      this.closingAnnounced = true;
      const queuedCount = this.customers.filter((c) => !c.leaving).length;
      if (queuedCount > 0) {
        callbacks.onToast?.(`🕐 01.00 WIB — Selesaikan ${queuedCount} pembeli di antrean dulu!`);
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
      const nextWeather = this.weather === 'rain' ? 'clear' : (Math.random() < 0.55 ? 'rain' : 'clear');
      if (nextWeather !== this.weather) {
        this.weather = nextWeather;
        if (this.weather === 'rain') {
          callbacks.onToast?.('🌧️ Hujan turun! Geser kaca etalase');
        }
      }
    }

    // Hot aluminum griddle + LPG dynamics
    const flame = FLAME_LEVELS[this.griddle.flameLevel] || FLAME_LEVELS[0];
    const burnerLvl = this.save.upgrades.burner || 1;
    const lpgLvl = this.save.upgrades.lpg_tank || 1;
    const rainBlowIn = this.weather === 'rain' && this.glass.pos > 0.48;

    if (rainBlowIn) {
      this.rainWarnCooldown -= dt;
      if (this.rainWarnCooldown <= 0) {
        this.rainWarnCooldown = 14;
        callbacks.onToast?.('💦 Hujan masuk! Tutup / buka sedikit kaca');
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
      const rate = activeFlame.heatRate * (1 + (burnerLvl - 1) * 0.14) * dt;
      this.griddle.temp = Math.min(effectiveTarget, this.griddle.temp + rate);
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

    // Stop spawning new arrivals once 01:00 WIB is reached!
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    if (!reachedClosingTime && activeCustomers.length < 4) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer();
        const decorSpeed = Math.max(0.70, 1 - (this.save.upgrades.decor - 1) * 0.08);
        const baseInterval = this.isRushHour ? 6.0 : (hour >= 23.0 ? 11.5 : 9.0);
        this.spawnTimer = (baseInterval + Math.random() * 3.8) * decorSpeed;
      }
    }

    let queuePos = 0;
    for (let i = this.customers.length - 1; i >= 0; i--) {
      const c = this.customers[i];
      if (c.bagBounce > 0) c.bagBounce = Math.max(0, c.bagBounce - dt * 4);

      if (c.leaving) {
        c.leaveTimer += dt;
        c.visualX -= dt * 1.15;
        if (c.leaveTimer > 1.15) {
          this.customers.splice(i, 1);
        }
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

    // RULE #1: After 01:00 WIB, ONLY close once EVERY queued customer has been served & left!
    if (reachedClosingTime && this.customers.length === 0) {
      this.mode = 'eod';
      this.persist();
      callbacks.onDayEnd?.();
    }
  }

  _finishPortionHandover(callbacks) {
    const customer = this.customers.find((c) => c.id === this.assembly.deliverTargetCustomerId) || this.getFrontCustomer();
    if (!customer) {
      this.assembly = this._emptyAssembly();
      return;
    }

    const a = this.assembly;
    const basePrice = this.estimateCurrentPortionPrice(a.meatId, a.seasonings, a.extras);

    // Honest Rupiah pricing — ZERO TIPS!
    const isPipingHot = a.serveTemp >= 70;
    const isWarm = a.serveTemp >= 48;
    const isWellChopped = a.chopQuality >= 68;
    const pay = isWarm ? basePrice : Math.round(basePrice * 0.85);

    this.save.money += pay;
    this.dayStats.portionsSold++;
    this.dayStats.sales += pay;

    const stars = isPipingHot && isWellChopped ? 5.0 : (isWarm ? 4.4 : 3.5);
    this.dayStats.ratingSum += stars;
    this.dayStats.ratingCount++;
    this.save.rating = Number(Math.max(2.0, Math.min(5.0, this.save.rating * 0.88 + stars * 0.12)).toFixed(2));

    customer.qtyReceived++;
    customer.bagBounce = 1.0;

    const finishedAll = customer.qtyReceived >= customer.qtyWanted;
    if (finishedAll) {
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
      pay,
      isPipingHot,
      isOjol: customer.isOjol,
      isQRIS: customer.isQRIS
    });
  }

  buyStock(stockId) {
    const item = STOCK_ITEMS.find((s) => s.id === stockId);
    if (!item) return false;
    const current = this.save.stock[stockId] || 0;
    if (current >= item.max || this.save.money < item.packCost) return false;

    this.save.money -= item.packCost;
    this.dayStats.expenses += item.packCost;
    this.save.stock[stockId] = Math.min(item.max, current + item.packQty);
    this.persist();
    return true;
  }

  restockAllNeeded() {
    let bought = 0;
    for (const item of STOCK_ITEMS) {
      if (item.id === 'extras' && this.save.unlockedExtras.length <= 1) continue;
      const threshold = item.id === 'lpg' ? 2 : item.max * 0.65;
      if ((this.save.stock[item.id] || 0) < threshold && this.save.money >= item.packCost) {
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
    if (this.save.money < cost) return false;

    this.save.money -= cost;
    this.dayStats.expenses += cost;
    this.save.upgrades[upgradeId] = lvl + 1;
    this.persist();
    return true;
  }

  unlockMenuItem(kind, id) {
    const list = kind === 'meat' ? MEAT_TYPES : EXTRA_ADDINS;
    const item = list.find((x) => x.id === id);
    if (!item) return false;
    const targetArr = kind === 'meat' ? this.save.unlockedMeats : this.save.unlockedExtras;
    if (targetArr.includes(id) || this.save.money < item.unlockCost) return false;

    this.save.money -= item.unlockCost;
    this.dayStats.expenses += item.unlockCost;
    targetArr.push(id);
    if (kind === 'extra' && this.save.stock.extras < 8) {
      this.save.stock.extras += 8;
    }
    this.persist();
    return true;
  }
}
