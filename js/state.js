// Indonesian Roujiamo Cart Simulation State:
// Rupiah Economy, 17:00-02:00 WIB, Pre-Shift Shopping & Bumbu Prep, Hot Zinc Plate + LPG Flame,
// Bulk Dual-Cleaver Batch Chopping, Patient Buyers (No Requests!), Sliding Rain Glass

import {
  MEAT_TYPES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  MEAT_BY_ID,
  STOCK_ITEMS,
  UPGRADES,
  CUSTOMER_STYLES,
  CUSTOMER_GREETINGS,
  DAY_DURATION_SEC,
  START_HOUR,
  TOTAL_SHIFT_HOURS,
  FLAME_LEVELS
} from './config.js';

const SAVE_KEY = 'roujiamo_indo_save_v2';

export function createInitialSave() {
  return {
    day: 1,
    money: 220000, // Modal awal Rp 220.000
    rating: 4.8,
    totalServed: 0,
    unlockedMeats: ['semur_klasik'],
    unlockedExtras: [],
    upgrades: {
      burner: 1,
      cleaver: 1,
      lpg_tank: 1,
      decor: 1
    },
    stock: {
      buns: 25,
      meat: 30,
      veggies: 35,
      spices: 40,
      wrappers: 30,
      lpg: 2, // 2 tabung cadangan LPG 3kg
      extras: 10
    },
    lpgPercent: 100, // Tabung yang sedang terpasang di kompor (0..100%)
    muted: false
  };
}

export class GameState {
  constructor() {
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.load();

    // Modes: title | prep (belanja & siapkan bumbu 15:00-17:00) | playing (17:00-02:00) | paused | eod
    this.mode = 'title';
    this.dayTime = 0;
    this.weather = 'clear'; // clear | rain
    this.weatherTimer = 32;
    this.isRushHour = false;
    this.rushAnnounced = false;
    this.rainWarnCooldown = 0;

    // Morning/Afternoon Prep Checklist (before opening at 17:00 WIB)
    this.prepTasks = {
      veggies: false, // Iris cabai, ketumbar & daun bawang
      broth: false,   // Rebus kuah kaldu kecap
      chili: false    // Siapkan minyak cabai & rempah
    };

    this.dayStats = this._emptyDayStats();

    // Hot Aluminum/Zinc Griddle Plate + LPG Gas Burner
    this.activeMeatId = 'semur_klasik';
    this.griddle = {
      flameLevel: 2, // 0=Mati, 1=Kecil, 2=Sedang, 3=Besar
      temp: 88,      // 28°C .. 132°C (cools when flame low/off, heats up when flame raised!)
      bunTemp: 82    // Temperature of buns warming on right side of hot aluminum plate
    };

    // Bulk Meat Batch on the Hot Zinc Plate (chop MANY portions at once!)
    this.batch = {
      meatId: 'semur_klasik',
      portions: 0,      // Total portions piled on hot plate (up to 12..18)
      chopProgress: 0,  // 0..100% minced fineness of the entire batch!
      chopCount: 0,
      temp: 82,         // Tracks griddle temp (cools when flame off, heats back up when flame on!)
      seasonings: []    // Veggies & sauces/spices mixed into the big batch!
    };

    // Warming Baiji Mo buns on the right section of the hot aluminum plate
    this.grill = {
      readyBuns: 4,
      maxBuns: 5,
      bakeTimer: 0
    };

    // Active single-portion assembly (Bun -> Slice -> Scoop from ready batch -> Wrap -> Deliver)
    this.assembly = this._emptyAssembly();

    // Sliding Rain-Shield Glass Window (0 = Tertutup, 0.32 = Buka Sedikit, 1 = Terbuka Penuh)
    this.glass = {
      userTarget: 1.0,  // User-chosen setting (0, 0.32, or 1.0)
      target: 1.0,      // Current target (temporarily opens to 1.0 during handover!)
      pos: 1.0,         // Smoothly animated 0..1 position
      autoReturn: false
    };

    // Patient Customer Queue (No custom requests — they buy whatever we make!)
    this.customers = [];
    this.spawnTimer = 1.6;
    this.customerIdSeq = 1;
    this.screenShake = 0;

    // Background Indonesian night-street pedestrians
    this.pedestrians = [];
    for (let i = 0; i < 6; i++) {
      this.pedestrians.push({
        x: Math.random(),
        dir: Math.random() > 0.5 ? 1 : -1,
        speed: 0.024 + Math.random() * 0.028,
        scale: 0.65 + Math.random() * 0.35,
        hue: Math.floor(Math.random() * 360)
      });
    }
  }

  _emptyDayStats() {
    return {
      served: 0,
      portionsSold: 0,
      sales: 0,
      tips: 0,
      expenses: 0,
      ratingSum: 0,
      ratingCount: 0
    };
  }

  _emptyAssembly() {
    return {
      // none | whole | sliced | stuffed | wrapped | delivering
      stage: 'none',
      meatId: null,
      chopQuality: 0,
      serveTemp: 0,
      seasonings: [],
      extras: [],
      deliverAnim: 0,
      deliverTargetCustomerId: null,
      handoverOpenedGlass: false
    };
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
          unlockedMeats: Array.isArray(parsed.unlockedMeats) && parsed.unlockedMeats.length ? parsed.unlockedMeats : ['semur_klasik'],
          unlockedExtras: Array.isArray(parsed.unlockedExtras) ? parsed.unlockedExtras : []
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

  // Phase 1 of every day: 15:00 - 17:00 WIB Shopping & Bumbu Preparation
  enterPrepPhase() {
    this.mode = 'prep';
    this.dayStats = this._emptyDayStats();
    this.prepTasks = { veggies: false, broth: false, chili: false };
    this.persist();
  }

  isPrepAllDone() {
    return this.prepTasks.veggies && this.prepTasks.broth && this.prepTasks.chili;
  }

  // Phase 2: Open Street Cart from 17:00 WIB -> 02:00 WIB!
  openCartShift() {
    this.mode = 'playing';
    this.dayTime = 0;
    this.isRushHour = false;
    this.rushAnnounced = false;
    this.weather = Math.random() < 0.32 ? 'rain' : 'clear';
    this.weatherTimer = 34 + Math.random() * 44;
    this.customers = [];
    this.spawnTimer = 1.8;
    this.assembly = this._emptyAssembly();
    this.activeMeatId = this.save.unlockedMeats[0] || 'semur_klasik';

    // Start flame on Sedang if LPG has gas, else Mati
    this.griddle.flameLevel = this.save.lpgPercent > 0 ? 2 : 0;
    this.griddle.temp = this.griddle.flameLevel > 0 ? 86 : 32;
    this.griddle.bunTemp = this.griddle.temp - 4;

    // Start with a fresh empty plate ready for player's first bulk batch!
    this.batch = {
      meatId: this.activeMeatId,
      portions: 0,
      chopProgress: 0,
      chopCount: 0,
      temp: this.griddle.temp,
      seasonings: []
    };

    // If rainy at start, default glass slightly cracked open; if clear, wide open
    const startGlass = this.weather === 'rain' ? 0.32 : 1.0;
    this.glass = { userTarget: startGlass, target: startGlass, pos: startGlass, autoReturn: false };

    this.grill = {
      readyBuns: Math.min(5, Math.max(1, this.save.stock.buns)),
      maxBuns: 5,
      bakeTimer: 0
    };
    this.persist();
  }

  getClockText() {
    const progress = Math.min(1, this.dayTime / DAY_DURATION_SEC);
    const totalHours = START_HOUR + progress * TOTAL_SHIFT_HOURS; // 17.0 -> 26.0
    const wrappedHour = Math.floor(totalHours) % 24;
    const mins = Math.floor((totalHours - Math.floor(totalHours)) * 60);
    const snappedMins = Math.floor(mins / 5) * 5;
    return `${String(wrappedHour).padStart(2, '0')}.${String(snappedMins).padStart(2, '0')} WIB`;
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

  // Max portions per batch scales with Burner/Plate upgrade
  getMaxBatchCapacity() {
    return 10 + (this.save.upgrades.burner - 1) * 3;
  }

  getBatchAddSize() {
    return 5 + (this.save.upgrades.burner - 1);
  }

  // Calculate current Roujiamo selling price based on what YOU cooked & mixed!
  estimateCurrentPortionPrice(meatId, seasonings = [], extras = []) {
    const meat = MEAT_BY_ID[meatId] || MEAT_TYPES[0];
    let price = meat.basePrice;
    // Richer bumbu/sayur mixed into your batch adds authentic flavor value (up to +Rp 6.000)
    let spiceBonus = 0;
    for (const id of seasonings) {
      const ing = INGREDIENT_BY_ID[id];
      if (ing && ing.flavorValue) spiceBonus += ing.flavorValue;
    }
    price += Math.min(6000, spiceBonus);
    for (const exId of extras) {
      const ex = INGREDIENT_BY_ID[exId];
      if (ex && ex.priceBonus) price += ex.priceBonus;
    }
    // Prep phase freshness bonus (+Rp 1.000)
    if (this.isPrepAllDone()) price += 1000;
    return price;
  }

  // Spawn patient Indonesian street-food buyer (NO custom requests!)
  spawnCustomer() {
    if (this.customers.length >= 4) return;
    const style = CUSTOMER_STYLES[Math.floor(Math.random() * CUSTOMER_STYLES.length)];
    // Most buy 1 portion, some buy 2 or 3 for family/friends!
    const roll = Math.random();
    const qtyWanted = roll < 0.62 ? 1 : (roll < 0.90 ? 2 : 3);
    const tmpl = CUSTOMER_GREETINGS[Math.floor(Math.random() * CUSTOMER_GREETINGS.length)];

    this.customers.push({
      id: this.customerIdSeq++,
      style,
      qtyWanted,
      qtyReceived: 0,
      greeting: tmpl.replace('{n}', String(qtyWanted)),
      isQRIS: Math.random() < 0.58,
      waitTime: 0,
      slotIndex: this.customers.length,
      visualX: 1.15,
      bagBounce: 0,
      mood: 'happy', // always patient! happy -> calm -> delighted
      leaving: false,
      leaveTimer: 0
    });
  }

  getFrontCustomer() {
    return this.customers.find((c) => !c.leaving) || null;
  }

  // Cycle sliding glass: Tertutup (0) -> Buka Sedikit (0.32) -> Terbuka (1.0)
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
    if (this.glass.userTarget <= 0.05) return 'Tertutup';
    if (this.glass.userTarget <= 0.5) return 'Buka Sedikit';
    return 'Terbuka';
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

    // Smooth sliding glass animation (always updates cleanly)
    this.glass.pos += (this.glass.target - this.glass.pos) * Math.min(1, dt * 8.5);

    if (this.mode !== 'playing') return;

    this.dayTime += dt;
    const progress = this.getDayProgress();
    const hour = this.getCurrentHour();

    // Rush hour: 19:30 - 23:00 WIB
    const nowRush = hour >= 19.5 && hour <= 23.0;
    if (nowRush && !this.rushAnnounced) {
      this.rushAnnounced = true;
      this.isRushHour = true;
      callbacks.onToast?.('🔥 JAM RAMAI MALAM! Enak banget kalau cincangan sudah siap banyak!');
    } else if (!nowRush && this.isRushHour) {
      this.isRushHour = false;
      callbacks.onToast?.('🌙 Larut malam — bisa kecilkan api LPG biar hemat gas!');
    }

    // Realistic weather transitions (clear <-> rain)
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 38 + Math.random() * 44;
      const nextWeather = this.weather === 'rain' ? 'clear' : (Math.random() < 0.52 ? 'rain' : 'clear');
      if (nextWeather !== this.weather) {
        this.weather = nextWeather;
        if (this.weather === 'rain') {
          callbacks.onToast?.('🌧️ Hujan turun! Geser kaca etalase (Tutup / Buka Sedikit) biar tidak kena bias!');
        } else {
          callbacks.onToast?.('✨ Hujan reda, udara malam jadi sejuk');
        }
      }
    }

    // ===== HOT ALUMINUM GRIDDLE TEMPERATURE & LPG GAS CONSUMPTION =====
    const flame = FLAME_LEVELS[this.griddle.flameLevel] || FLAME_LEVELS[0];
    const burnerLvl = this.save.upgrades.burner || 1;
    const lpgLvl = this.save.upgrades.lpg_tank || 1;

    // Rain spray penalty if glass window is left wide open during rain!
    const rainBlowIn = this.weather === 'rain' && this.glass.pos > 0.48;
    if (rainBlowIn) {
      this.rainWarnCooldown -= dt;
      if (this.rainWarnCooldown <= 0) {
        this.rainWarnCooldown = 12;
        callbacks.onToast?.('💦 Bias hujan masuk! Tutup atau buka sedikit kaca etalase!');
      }
    }

    if (this.griddle.flameLevel > 0 && this.save.lpgPercent > 0) {
      const efficiency = Math.max(0.45, 1 - (lpgLvl - 1) * 0.16 - (burnerLvl - 1) * 0.05);
      this.save.lpgPercent = Math.max(0, this.save.lpgPercent - flame.gasPerSec * efficiency * dt);

      if (this.save.lpgPercent <= 0) {
        this.griddle.flameLevel = 0;
        callbacks.onToast?.('⚠️ GAS LPG HABIS! Ketuk tabung LPG hijau untuk ganti tabung!');
      }
    }

    // Plate thermal dynamics: heats up when flame > target, cools down naturally when flame off/low!
    const activeFlame = FLAME_LEVELS[this.griddle.flameLevel];
    const effectiveTarget = activeFlame.targetTemp - (rainBlowIn ? 22 : 0);
    const coolInsulation = Math.max(0.55, 1 - (burnerLvl - 1) * 0.12);

    if (this.griddle.temp < effectiveTarget) {
      const rate = (activeFlame.heatRate * (1 + (burnerLvl - 1) * 0.14)) * dt;
      this.griddle.temp = Math.min(effectiveTarget, this.griddle.temp + rate);
    } else {
      const coolSpeed = (this.griddle.flameLevel === 0 ? 4.8 : 2.6) * coolInsulation + (rainBlowIn ? 5.5 : 0);
      this.griddle.temp = Math.max(effectiveTarget, this.griddle.temp - coolSpeed * dt);
    }

    // Both the meat batch AND warming buns on the hot aluminum surface track the plate temp!
    const foodFollow = dt * 0.42;
    this.batch.temp += (this.griddle.temp - this.batch.temp) * Math.min(1, foodFollow);
    this.griddle.bunTemp += (this.griddle.temp - 4 - this.griddle.bunTemp) * Math.min(1, foodFollow * 0.9);

    // Warm Baiji Mo buns replenish onto the right side of the hot aluminum plate
    if (this.grill.readyBuns < this.grill.maxBuns && this.save.stock.buns > this.grill.readyBuns) {
      // Bakes faster when griddle is hot, very slow if flame is off!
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

    // Spawn patient customers until 01:40 WIB (progress ~0.96)
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    if (progress < 0.96 && activeCustomers.length < 4) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer();
        const decorSpeed = Math.max(0.70, 1 - (this.save.upgrades.decor - 1) * 0.08);
        const baseInterval = this.isRushHour ? 6.2 : (hour >= 23.5 ? 12.5 : 9.5);
        this.spawnTimer = (baseInterval + Math.random() * 4.0) * decorSpeed;
      }
    }

    // Update customer queue positions (PATIENT WAIT — never rage-quit!)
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

    // Handover animation with automatic sliding glass open -> deliver -> close!
    if (this.assembly.stage === 'delivering') {
      this.assembly.deliverAnim += dt * 1.48;
      if (this.assembly.deliverAnim >= 0.72 && this.glass.autoReturn) {
        // Close glass back smoothly after hand retracts from plastic bag!
        this.glass.target = this.glass.userTarget;
        this.glass.autoReturn = false;
        callbacks.onGlassAutoClose?.();
      }
      if (this.assembly.deliverAnim >= 1) {
        this._finishPortionHandover(callbacks);
      }
    }

    // End of shift at 02:00 WIB once queue is clear (or shortly after closing)
    if ((progress >= 1 && this.customers.filter((c) => !c.leaving).length === 0) || this.dayTime >= DAY_DURATION_SEC + 20) {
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

    // Quality evaluation: hot aluminum plate temperature & well-chopped batch!
    const isPipingHot = a.serveTemp >= 72;
    const isWarm = a.serveTemp >= 50;
    const isWellChopped = a.chopQuality >= 70;

    let pay = basePrice;
    let tip = 0;
    let remark = 'Mantap banget, Bang!';

    if (isPipingHot && isWellChopped) {
      tip = 2000 + (a.seasonings.length >= 3 ? 2000 : 0) + (this.weather === 'rain' ? 2000 : 0);
      remark = this.weather === 'rain' ? 'Hujan-hujan makan panas, nikmat!' : 'Panas & bumbunya meresap!';
    } else if (isWarm) {
      tip = 1000;
      remark = isWellChopped ? 'Enak, hangat pas!' : 'Dagingnya agak kasar, tapi enak';
    } else {
      pay = Math.round(basePrice * 0.85);
      tip = 0;
      remark = 'Agak dingin nih, nyalain apinya Bang!';
    }

    const total = pay + tip;
    this.save.money += total;
    this.dayStats.portionsSold++;
    this.dayStats.sales += pay;
    this.dayStats.tips += tip;

    const stars = isPipingHot && isWellChopped ? 5.0 : (isWarm ? 4.4 : 3.4);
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
    }

    this.assembly = this._emptyAssembly();
    this.persist();

    callbacks.onHandoverComplete?.({
      customer,
      finishedAll,
      pay,
      tip,
      total,
      isPipingHot,
      remark,
      isQRIS: customer.isQRIS
    });
  }

  // Shop Actions (Rupiah)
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
      if (item.id === 'extras' && this.save.unlockedExtras.length === 0) continue;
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
