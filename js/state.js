// Game state, persistence (localStorage), daily cycle, order generation & scoring

import {
  MEAT_TYPES,
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  MEAT_BY_ID,
  STOCK_ITEMS,
  UPGRADES,
  CUSTOMER_STYLES,
  DAY_DURATION_SEC,
  START_HOUR,
  END_HOUR
} from './config.js';

const SAVE_KEY = 'roujiamo_street_food_save_v1';

export function createInitialSave() {
  return {
    day: 1,
    money: 120,
    rating: 4.8,
    totalServed: 0,
    unlockedMeats: ['pork_braised'],
    unlockedExtras: [],
    upgrades: {
      warmer: 1,
      cleaver: 1,
      grill: 1,
      decor: 1
    },
    stock: {
      buns: 20,
      meat: 24,
      veggies: 45,
      spices: 50,
      wrappers: 25,
      extras: 10
    },
    muted: false
  };
}

export class GameState {
  constructor() {
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.load();

    // Runtime shift state
    this.mode = 'title'; // title | playing | paused | eod
    this.dayTime = 0; // seconds elapsed in current shift
    this.weather = 'clear'; // clear | rain
    this.weatherTimer = 35;
    this.isRushHour = false;
    this.rushAnnounced = false;

    // Daily stats
    this.dayStats = this._emptyDayStats();

    // Cooking station state
    this.activeMeatId = 'pork_braised';
    this.warmer = {
      fill: 85, // 0..100 meat pile in warmer
      heat: 92, // 0..100 temperature
      stirAnim: 0
    };
    this.grill = {
      readyBuns: 4,
      maxBuns: 4,
      bakeTimer: 0
    };

    // Active assembly workspace
    this.prep = this._emptyPrep();

    // Customer queue (max 4 visible in front of cart)
    this.customers = [];
    this.spawnTimer = 1.5;
    this.customerIdSeq = 1;
    this.combo = 0;
    this.screenShake = 0;

    // Ambient pedestrians walking in the background night market
    this.pedestrians = [];
    for (let i = 0; i < 6; i++) {
      this.pedestrians.push({
        x: Math.random(),
        dir: Math.random() > 0.5 ? 1 : -1,
        speed: 0.025 + Math.random() * 0.03,
        scale: 0.65 + Math.random() * 0.35,
        hue: Math.floor(Math.random() * 360)
      });
    }
  }

  _emptyDayStats() {
    return {
      served: 0,
      perfect: 0,
      missed: 0,
      sales: 0,
      tips: 0,
      expenses: 0,
      ratingSum: 0,
      ratingCount: 0
    };
  }

  _emptyPrep() {
    return {
      // Flatbread stage: none | whole | sliced | stuffed | wrapped | delivering
      bunStage: 'none',
      // Meat & veggies currently on the chopping board
      boardMeatId: null,
      boardMeatPortions: 0, // 0, 1 (normal), 2 (extra)
      boardMeatHeat: 90,
      chopProgress: 0, // 0..100
      chopCount: 0,
      // Ingredients applied (either chopped on board or added to bun)
      ingredients: [], // array of ingredient IDs
      stuffedMeatId: null,
      stuffedPortions: 0,
      stuffedChop: 0,
      stuffedHeat: 0,
      // Delivery flight state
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
        this.save = {
          ...base,
          ...parsed,
          upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
          stock: { ...base.stock, ...(parsed.stock || {}) },
          unlockedMeats: Array.isArray(parsed.unlockedMeats) && parsed.unlockedMeats.length ? parsed.unlockedMeats : ['pork_braised'],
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
      // Ignore storage quota errors
    }
  }

  resetAll() {
    localStorage.removeItem(SAVE_KEY);
    this.save = createInitialSave();
    this.hasSavedProgress = false;
    this.startDay(true);
  }

  startDay(resetToDayOne = false) {
    if (resetToDayOne) {
      this.save = createInitialSave();
    }
    this.mode = 'playing';
    this.dayTime = 0;
    this.isRushHour = false;
    this.rushAnnounced = false;
    this.weather = Math.random() < 0.28 && this.save.day >= 2 ? 'rain' : 'clear';
    this.weatherTimer = 38 + Math.random() * 45;
    this.dayStats = this._emptyDayStats();
    this.customers = [];
    this.spawnTimer = 0.8;
    this.combo = 0;
    this.prep = this._emptyPrep();
    this.activeMeatId = this.save.unlockedMeats[0] || 'pork_braised';
    this.warmer = {
      fill: Math.min(100, 65 + this.save.upgrades.warmer * 10),
      heat: 94,
      stirAnim: 0
    };
    this.grill = {
      readyBuns: Math.min(4, Math.max(1, this.save.stock.buns)),
      maxBuns: 4,
      bakeTimer: 0
    };
    this.persist();
  }

  getClockText() {
    const progress = Math.min(1, this.dayTime / DAY_DURATION_SEC);
    const totalHours = START_HOUR + progress * (END_HOUR - START_HOUR);
    const h = Math.floor(totalHours);
    const m = Math.floor((totalHours - h) * 60);
    return `${String(h).padStart(2, '0')}:${String(Math.floor(m / 5) * 5).padStart(2, '0')}`;
  }

  getDayProgress() {
    return Math.min(1, this.dayTime / DAY_DURATION_SEC);
  }

  hasLowStock() {
    const s = this.save.stock;
    return s.buns <= 4 || s.meat <= 5 || s.veggies <= 6 || s.spices <= 6 || s.wrappers <= 4;
  }

  // Generate authentic Chinese street-food Roujiamo order
  createOrder() {
    const day = this.save.day;
    const meats = this.save.unlockedMeats;
    const meatId = meats[Math.floor(Math.random() * meats.length)];
    const extraMeat = Math.random() < (day === 1 ? 0.25 : 0.38);

    // Choose 1-3 veggies
    const veggiePool = [...VEGGIE_TOPPINGS];
    const veggieCount = day === 1 ? (1 + Math.floor(Math.random() * 2)) : (2 + Math.floor(Math.random() * 2));
    const chosenVeggies = [];
    for (let i = 0; i < veggieCount && veggiePool.length; i++) {
      const idx = Math.floor(Math.random() * veggiePool.length);
      chosenVeggies.push(veggiePool.splice(idx, 1)[0].id);
    }

    // Optional explicit "tanpa ..." exclusion from remaining veggies for realism!
    let excluded = null;
    if (veggiePool.length && Math.random() < 0.55) {
      // Pick common street food exclusions (bawang / ketumbar / cabai)
      const pref = veggiePool.find((v) => v.id === 'garlic' || v.id === 'scallion' || v.id === 'cilantro');
      excluded = (pref || veggiePool[0]).id;
    }

    // Choose 1-3 sauces/spices (always authentic lu shui or chili oil / cumin / mala / sesame)
    const saucePool = [...SAUCE_SPICES];
    const sauceCount = day === 1 ? (1 + Math.floor(Math.random() * 2)) : (2 + Math.floor(Math.random() * 2));
    const chosenSauces = [];
    // High chance of lu shui or chili oil
    if (Math.random() < 0.72) {
      const idx = saucePool.findIndex((s) => s.id === 'lushui');
      if (idx >= 0) chosenSauces.push(saucePool.splice(idx, 1)[0].id);
    }
    while (chosenSauces.length < sauceCount && saucePool.length) {
      const idx = Math.floor(Math.random() * saucePool.length);
      chosenSauces.push(saucePool.splice(idx, 1)[0].id);
    }

    // Unlockable extra add-in (egg, tofu, cheese)
    const chosenExtras = [];
    if (this.save.unlockedExtras.length && this.save.stock.extras > 0 && Math.random() < 0.52) {
      const exId = this.save.unlockedExtras[Math.floor(Math.random() * this.save.unlockedExtras.length)];
      chosenExtras.push(exId);
    }

    const required = [...chosenVeggies, ...chosenSauces, ...chosenExtras];
    const meatObj = MEAT_BY_ID[meatId];

    // Calculate fair street-food price in Yuan (¥)
    let price = meatObj.basePrice + (extraMeat ? 5 : 0);
    for (const exId of chosenExtras) {
      const ex = INGREDIENT_BY_ID[exId];
      if (ex && ex.priceBonus) price += ex.priceBonus;
    }

    // Build concise natural Indonesian speech text
    const parts = [];
    parts.push(extraMeat ? `${meatObj.short} Ekstra` : meatObj.short);
    const shortNames = required.map((id) => INGREDIENT_BY_ID[id]?.short || id);
    const labelText = `${parts[0]} + ${shortNames.join(', ')}${excluded ? `, tanpa ${INGREDIENT_BY_ID[excluded].short.toLowerCase()}` : ''}`;

    return {
      meatId,
      extraMeat,
      required,
      excluded,
      price,
      isQR: Math.random() < 0.62, // China street food loves QR Pay + Cash!
      text: labelText
    };
  }

  spawnCustomer() {
    if (this.customers.length >= 4) return;
    const style = CUSTOMER_STYLES[Math.floor(Math.random() * CUSTOMER_STYLES.length)];
    const decorBonus = (this.save.upgrades.decor - 1) * 7;
    const maxPatience = 54 + decorBonus + Math.random() * 14 - Math.min(10, (this.save.day - 1) * 1.6);

    const slotIndex = this.customers.length;
    this.customers.push({
      id: this.customerIdSeq++,
      style,
      order: this.createOrder(),
      patience: maxPatience,
      maxPatience,
      slotIndex,
      visualX: 1.15, // slides in smoothly from right
      bagBounce: 0,
      bagFilled: false,
      mood: 'happy', // happy | neutral | impatient | delighted | angry
      leaving: false,
      leaveTimer: 0
    });
  }

  getFrontCustomer() {
    return this.customers.find((c) => !c.leaving) || null;
  }

  update(dt, callbacks = {}) {
    // Animate pedestrians always for living night market atmosphere
    for (const ped of this.pedestrians) {
      ped.x += ped.dir * ped.speed * dt;
      if (ped.x > 1.15) ped.x = -0.15;
      if (ped.x < -0.15) ped.x = 1.15;
    }

    if (this.screenShake > 0) {
      this.screenShake = Math.max(0, this.screenShake - dt * 18);
    }

    if (this.mode !== 'playing') return;

    this.dayTime += dt;
    const progress = this.getDayProgress();

    // Rush hour between 19:00 and 21:30 (progress 0.30..0.72)
    const nowRush = progress >= 0.30 && progress <= 0.72;
    if (nowRush && !this.rushAnnounced) {
      this.rushAnnounced = true;
      this.isRushHour = true;
      callbacks.onToast?.('🔥 JAM RAMAI PASAR MALAM! Pelanggan berdatangan!');
    } else if (!nowRush && this.isRushHour) {
      this.isRushHour = false;
      callbacks.onToast?.('🌙 Malam makin larut, suasana mulai santai');
    }

    // Occasional night rain cycle
    this.weatherTimer -= dt;
    if (this.weatherTimer <= 0) {
      this.weatherTimer = 42 + Math.random() * 48;
      const nextWeather = this.weather === 'rain' ? 'clear' : (Math.random() < 0.45 ? 'rain' : 'clear');
      if (nextWeather !== this.weather) {
        this.weather = nextWeather;
        if (this.weather === 'rain') {
          callbacks.onToast?.('🌧️ Hujan rintik turun! Pembeli suka Roujiamo hangat!');
        } else {
          callbacks.onToast?.('✨ Hujan reda, lampion pasar malam bersinar cerah');
        }
      }
    }

    // Meat warmer heat decay (slower with warmer upgrade)
    const heatDecay = Math.max(0.75, 2.35 - (this.save.upgrades.warmer - 1) * 0.42);
    this.warmer.heat = Math.max(20, this.warmer.heat - heatDecay * dt);
    if (this.warmer.stirAnim > 0) {
      this.warmer.stirAnim = Math.max(0, this.warmer.stirAnim - dt * 2.5);
    }

    // Bread grill auto-warming freshly toasted Baiji Mo from bun stock
    if (this.grill.readyBuns < this.grill.maxBuns && this.save.stock.buns > this.grill.readyBuns) {
      const bakeDuration = Math.max(1.4, 3.6 - (this.save.upgrades.grill - 1) * 0.65);
      this.grill.bakeTimer += dt;
      if (this.grill.bakeTimer >= bakeDuration) {
        this.grill.bakeTimer = 0;
        this.grill.readyBuns++;
      }
    } else {
      this.grill.bakeTimer = 0;
    }

    // Customer spawning (stops near closing 95%)
    const activeCustomers = this.customers.filter((c) => !c.leaving);
    if (progress < 0.94 && activeCustomers.length < 4) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnCustomer();
        const decorSpeed = Math.max(0.72, 1 - (this.save.upgrades.decor - 1) * 0.08);
        const baseInterval = this.isRushHour ? 6.5 : 10.5;
        this.spawnTimer = (baseInterval + Math.random() * 4.5) * decorSpeed;
      }
    }

    // Update customer queue positions & patience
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

      // Target horizontal position: front customer centered at 0.34, others queued to the right
      const targetX = queuePos === 0 ? 0.33 : 0.60 + (queuePos - 1) * 0.165;
      c.slotIndex = queuePos;
      c.visualX += (targetX - c.visualX) * Math.min(1, dt * 6.5);

      // Front customer loses patience faster than those further back
      const drainRate = queuePos === 0 ? 1.0 : 0.25;
      c.patience -= drainRate * dt;
      const ratio = c.patience / c.maxPatience;
      if (ratio > 0.55) c.mood = 'happy';
      else if (ratio > 0.25) c.mood = 'neutral';
      else c.mood = 'impatient';

      if (c.patience <= 0) {
        c.leaving = true;
        c.mood = 'angry';
        this.combo = 0;
        this.dayStats.missed++;
        this.save.rating = Math.max(1.5, Number((this.save.rating - 0.12).toFixed(2)));
        callbacks.onCustomerLeftAngry?.(c);
      }
      queuePos++;
    }

    // Delivery animation progress
    if (this.prep.bunStage === 'delivering') {
      this.prep.deliverAnim += dt * 1.85;
      if (this.prep.deliverAnim >= 1) {
        this._finishDelivery(callbacks);
      }
    }

    // End of shift when clock reaches 23:30 and queue clears (or past 108% overtime)
    if ((progress >= 1 && this.customers.filter((c) => !c.leaving).length === 0) || this.dayTime >= DAY_DURATION_SEC + 18) {
      this.mode = 'eod';
      this.persist();
      callbacks.onDayEnd?.();
    }
  }

  // Evaluate completed Roujiamo against front customer's order!
  _finishDelivery(callbacks) {
    const customer = this.customers.find((c) => c.id === this.prep.deliverTargetCustomerId) || this.getFrontCustomer();
    if (!customer) {
      this.prep = this._emptyPrep();
      return;
    }

    const order = customer.order;
    const p = this.prep;
    let score = 100;
    const notes = [];

    // 1. Meat match
    if (p.stuffedMeatId !== order.meatId) {
      score -= 34;
      notes.push('Salah daging');
    }

    // 2. Extra meat request
    if (order.extraMeat && p.stuffedPortions < 2) {
      score -= 16;
      notes.push('Kurang daging');
    }

    // 3. Chop fineness
    if (p.stuffedChop < 65) {
      score -= 16;
      notes.push('Kurang halus');
    }

    // 4. Meat temperature (especially valued on rainy nights!)
    if (p.stuffedHeat < 50) {
      score -= 14;
      notes.push('Agak dingin');
    }

    // 5. Required ingredients
    const haveSet = new Set(p.ingredients);
    let missingCount = 0;
    for (const req of order.required) {
      if (!haveSet.has(req)) missingCount++;
    }
    if (missingCount > 0) {
      score -= missingCount * 16;
      notes.push(`Kurang ${missingCount} bumbu`);
    }

    // 6. Explicit exclusion ("tanpa ...")
    if (order.excluded && haveSet.has(order.excluded)) {
      score -= 22;
      notes.push(`Minta tanpa ${INGREDIENT_BY_ID[order.excluded].short}`);
    }

    score = Math.max(20, Math.min(100, score));

    const patienceRatio = Math.max(0, customer.patience / customer.maxPatience);
    const isPerfect = score >= 94;
    const isGood = score >= 74;

    // Revenue & tips
    const basePay = Math.round(order.price * (score >= 70 ? 1 : 0.65));
    let tip = 0;
    if (isPerfect) {
      this.combo++;
      tip = 3 + Math.round(patienceRatio * 4) + (this.save.upgrades.grill - 1) + Math.min(4, this.combo - 1);
      if (this.weather === 'rain' && p.stuffedHeat >= 75) tip += 2; // Rainy warm bonus!
      this.dayStats.perfect++;
    } else if (isGood) {
      this.combo = Math.max(0, this.combo);
      tip = 1 + Math.round(patienceRatio * 2);
    } else {
      this.combo = 0;
      tip = 0;
    }

    const totalEarned = basePay + tip;
    this.save.money += totalEarned;
    this.save.totalServed++;
    this.dayStats.served++;
    this.dayStats.sales += basePay;
    this.dayStats.tips += tip;

    const orderStars = isPerfect ? 5.0 : isGood ? 4.3 : score >= 50 ? 3.2 : 2.2;
    this.dayStats.ratingSum += orderStars;
    this.dayStats.ratingCount++;
    this.save.rating = Number(Math.max(1.5, Math.min(5.0, this.save.rating * 0.88 + orderStars * 0.12)).toFixed(2));

    customer.bagFilled = true;
    customer.bagBounce = 1.0;
    customer.mood = isPerfect ? 'delighted' : isGood ? 'happy' : 'impatient';
    customer.leaving = true;
    customer.leaveTimer = 0;

    this.prep = this._emptyPrep();
    this.persist();

    callbacks.onOrderComplete?.({
      customer,
      order,
      score,
      isPerfect,
      isGood,
      basePay,
      tip,
      totalEarned,
      notes,
      combo: this.combo
    });
  }

  // Shop Actions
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
      if ((this.save.stock[item.id] || 0) < item.max * 0.72 && this.save.money >= item.packCost) {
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
