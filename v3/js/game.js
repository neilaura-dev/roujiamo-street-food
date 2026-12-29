// Main Game Controller v3:
// - Screen Wake Lock API (keeps phone screen awake while playing!)
// - 15:00 WIB -> 01:00 WIB (finishes remaining queue before closing) + Close Early button
// - Dual-cleaver bulk chopping + local Indonesian ingredients + Eggs available Day 1
// - Online Delivery Buyers (Gojek / Grab / ShopeeFood), ZERO tips
// - Photorealistic Rain, Glass Refraction Droplets & Sloped Roof Water Drips

import {
  MEAT_TYPES,
  MEAT_BY_ID,
  EXTRA_ADDINS,
  STOCK_ITEMS,
  UPGRADES,
  FLAME_LEVELS,
  formatRp
} from './config.js';
import { sound } from './audio.js';
import { textures } from './textures.js';
import { ParticleSystem } from './particles.js';
import { FirstPersonHands } from './hands.js';
import { GameState } from './state.js';
import { GameRenderer } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// DOM Elements
const hudBar = document.getElementById('hud-bar');
const hudDayText = document.getElementById('hud-day-text');
const hudClockText = document.getElementById('hud-clock-text');
const hudWeatherIcon = document.getElementById('hud-weather-icon');
const hudRatingText = document.getElementById('hud-rating-text');
const hudMoneyText = document.getElementById('hud-money-text');
const shopBadge = document.getElementById('shop-badge');
const eventToast = document.getElementById('event-toast');

const startOverlay = document.getElementById('start-overlay');
const btnStartPlay = document.getElementById('btn-start-play');
const btnContinuePlay = document.getElementById('btn-continue-play');
const continueDaySpan = document.getElementById('continue-day');
const continueMoneySpan = document.getElementById('continue-money');

// Pre-Shift Prep Modal
const prepModal = document.getElementById('prep-modal');
const prepDaySpan = document.getElementById('prep-day');
const prepMoneySpan = document.getElementById('prep-money');
const prepStatusBadge = document.getElementById('prep-status-badge');
const prepVeggiesBtn = document.getElementById('prep-veggies');
const prepBrothBtn = document.getElementById('prep-broth');
const prepChiliBtn = document.getElementById('prep-chili');
const prepShopContent = document.getElementById('prep-shop-content');
const prepTabBtns = document.querySelectorAll('.prep-tab-btn');
const btnPrepRestockAll = document.getElementById('btn-prep-restock-all');
const btnOpenCart = document.getElementById('btn-open-cart');

// In-Shift Quick Shop
const shopModal = document.getElementById('shop-modal');
const shopMoneySpan = document.getElementById('shop-money');
const shopDaySpan = document.getElementById('shop-day');
const shopContent = document.getElementById('shop-content');
const btnShop = document.getElementById('btn-shop');
const btnCloseShop = document.getElementById('btn-close-shop');
const btnResumeFromShop = document.getElementById('btn-resume-from-shop');
const btnRestockAll = document.getElementById('btn-restock-all');
const tabBtns = document.querySelectorAll('.tab-btn');

// Close Early Modal
const btnCloseEarly = document.getElementById('btn-close-early');
const closeEarlyModal = document.getElementById('close-early-modal');
const btnConfirmCloseEarly = document.getElementById('btn-confirm-close-early');
const btnCancelCloseEarly = document.getElementById('btn-cancel-close-early');

// EOD & Help Modals
const eodModal = document.getElementById('eod-modal');
const btnNextDay = document.getElementById('btn-next-day');
const helpModal = document.getElementById('help-modal');
const btnHelp = document.getElementById('btn-help');
const btnCloseHelp = document.getElementById('btn-close-help');
const btnCloseHelp2 = document.getElementById('btn-close-help-2');
const btnResetSave = document.getElementById('btn-reset-save');
const btnSound = document.getElementById('btn-sound');

// ==================== SCREEN WAKE LOCK (Keep Phone Screen Awake!) ====================
let wakeLockSentinel = null;

async function requestScreenWakeLock() {
  if (!('wakeLock' in navigator)) return;
  try {
    if (wakeLockSentinel && !wakeLockSentinel.released) return;
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener('release', () => {
      wakeLockSentinel = null;
    });
  } catch {
    // Browser may require user gesture or battery saver active; will retry on interaction
  }
}

document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    requestScreenWakeLock();
  }
});
window.addEventListener('pointerdown', () => requestScreenWakeLock(), { passive: true });
requestScreenWakeLock();

// ==================== ENGINE INSTANCES ====================
const state = new GameState();
const particles = new ParticleSystem();
const hands = new FirstPersonHands();
const renderer = new GameRenderer();

let viewW = 390;
let viewH = 844;
let currentShopTab = 'restock';
let currentPrepTab = 'restock';
let toastTimer = null;
let steamTick = 0;
let lastHudClock = '';
let chopHandToggle = 0;

const pointer = {
  down: false,
  startX: 0,
  startY: 0,
  startZone: null,
  swipeConsumed: false
};

function resizeCanvas() {
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = Math.max(300, Math.round(rect.width));
  viewH = Math.max(520, Math.round(rect.height));
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  renderer.computeLayout(viewW, viewH);
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();
textures.init();

function syncStartOverlay() {
  if (state.hasSavedProgress && (state.save.day > 1 || state.save.totalServed > 0)) {
    btnContinuePlay.classList.remove('hidden');
    continueDaySpan.textContent = state.save.day;
    continueMoneySpan.textContent = formatRp(state.save.money);
    btnStartPlay.textContent = '✨ Mulai Baru (Hari 1)';
  } else {
    btnContinuePlay.classList.add('hidden');
    btnStartPlay.textContent = '🔥 Buka Persiapan Jualan';
  }
  sound.setMuted(!!state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
}
syncStartOverlay();

function showToast(msg, durationMs = 2400) {
  eventToast.textContent = msg;
  eventToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    eventToast.classList.add('hidden');
  }, durationMs);
}

function updateHud() {
  hudDayText.textContent = `H${state.save.day}`;
  const clk = state.getClockText();
  if (clk !== lastHudClock) {
    hudClockText.textContent = clk;
    lastHudClock = clk;
  }
  const hr = state.getCurrentHour();
  hudWeatherIcon.textContent = state.weather === 'rain' ? '🌧️' : (hr < 17.2 ? '☀️' : hr < 18.7 ? '🌇' : '🌙');
  hudRatingText.textContent = state.save.rating.toFixed(1);
  hudMoneyText.textContent = formatRp(state.save.money);
  shopBadge.classList.toggle('hidden', !state.hasLowStock());
}

// ==================== HIT TESTING & GAMEPLAY ACTIONS ====================
function hitRect(x, y, r, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

function detectZone(x, y) {
  const L = renderer.layout;
  if (!L) return null;

  if (hitRect(x, y, L.glassBtn, 6)) return { type: 'glassBtn' };
  if (hitRect(x, y, L.bagZone, 8)) return { type: 'bag' };
  for (const t of L.trays) {
    if (hitRect(x, y, t, 2)) return { type: 'tray', item: t };
  }
  if (state.save.unlockedMeats.length > 1) {
    for (const tab of L.meatTabs) {
      if (state.save.unlockedMeats.includes(tab.id) && hitRect(x, y, tab, 4)) {
        return { type: 'meatTab', id: tab.id };
      }
    }
  }
  if (hitRect(x, y, L.lpgTank, 3)) return { type: 'lpgTank' };
  for (const fb of L.flameBtns) {
    if (hitRect(x, y, fb, 3)) return { type: 'flameBtn', level: fb.level };
  }
  if (hitRect(x, y, L.addMeatBtn, 3)) return { type: 'addMeatBtn' };
  if (hitRect(x, y, L.trashBtn, 3)) return { type: 'trashBtn' };
  if (hitRect(x, y, L.bunWarmZone, 3)) return { type: 'bunWarmZone' };
  for (const ex of L.extraSlots) {
    if (hitRect(x, y, ex, 2)) return { type: 'extra', item: ex };
  }
  if (hitRect(x, y, L.wrapper, 4)) return { type: 'wrapper' };
  if (hitRect(x, y, L.bunSpot, 4)) return { type: 'bunSpot' };
  if (hitRect(x, y, L.meatZone, 4)) return { type: 'meatZone' };
  if (y >= L.eaveY && y <= L.streetH) return { type: 'windowArea' };
  return null;
}

function actionAddMeatBatch() {
  const L = renderer.layout;
  const maxCap = state.getMaxBatchCapacity();
  if (state.batch.portions >= maxCap) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, `Penuh (${maxCap}p)`, '#fde047', 12);
    return;
  }
  if (state.save.stock.meat <= 0) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Daging habis!', '#fca5a5', 13);
    sound.playError();
    return;
  }

  const addQty = Math.min(state.getBatchAddSize(), state.save.stock.meat, maxCap - state.batch.portions);
  state.save.stock.meat -= addQty;

  if (state.batch.portions === 0 || state.batch.meatId !== state.activeMeatId) {
    state.batch.meatId = state.activeMeatId;
    state.batch.portions = addQty;
    state.batch.chopProgress = 0;
    state.batch.chopCount = 0;
    state.batch.seasonings = [];
  } else {
    state.batch.portions += addQty;
    state.batch.chopProgress = Math.max(0, state.batch.chopProgress * 0.55);
  }

  hands.trigger('addMeatBatch');
  if (state.griddle.temp >= 60) {
    sound.playSizzleBoost(1.15);
    particles.spawnSteam(L.meatZone.cx, L.meatZone.cy - 8, 7, 1.15, 0.32);
    particles.spawnSizzleSparks(L.meatZone.cx, L.meatZone.cy, 10);
  } else {
    sound.playBunPickup();
  }
  particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 14, `+${addQty}p`, '#86efac', 13);
}

function actionDualChopMeat() {
  const L = renderer.layout;
  const b = state.batch;
  if (b.portions <= 0) {
    actionAddMeatBatch();
    return;
  }

  const cleaverLvl = state.save.upgrades.cleaver || 1;
  const stepGain = 14 + (cleaverLvl - 1) * 5;
  b.chopProgress = Math.min(100, b.chopProgress + stepGain);
  b.chopCount++;
  chopHandToggle = 1 - chopHandToggle;
  state.screenShake = 1.0;

  hands.trigger('dualChop', { side: chopHandToggle });
  sound.playDualCleaverChop(chopHandToggle, b.chopCount);

  const meat = MEAT_BY_ID[b.meatId] || MEAT_TYPES[0];
  const burstColors = [meat.color, meat.highlight, meat.fatColor];
  if (b.seasonings.includes('cabai_rawit')) burstColors.push('#44c748', '#ef4444');
  if (b.seasonings.includes('daun_bawang') || b.seasonings.includes('seledri')) burstColors.push('#2ca83c');
  if (b.seasonings.includes('telur_ayam')) burstColors.push('#fde047', '#fef3c7');

  particles.spawnChopBurst(L.meatZone.cx, L.meatZone.cy, burstColors, 11);

  if (b.chopProgress >= 100 && b.chopProgress - stepGain < 100) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 22, `✓ ${b.portions}p Siap`, '#86efac', 14);
  }
}

function actionAddSeasoning(item, isExtra = false) {
  const L = renderer.layout;
  if (isExtra && !state.save.unlockedExtras.includes(item.id)) {
    particles.spawnPopup(item.cx, item.cy - 10, 'Buka di 🛒', '#fde047', 12);
    sound.playError();
    return;
  }

  const stockKey = item.stockKey;
  if ((state.save.stock[stockKey] || 0) <= 0) {
    particles.spawnPopup(item.cx, item.cy, 'Stok habis!', '#fca5a5', 12);
    sound.playError();
    return;
  }

  // Eggs (Telur Ayam) can be cracked right onto the sizzling meat batch OR added to sliced/stuffed bun!
  if (item.id === 'telur_ayam') {
    if (state.batch.portions > 0) {
      state.save.stock[stockKey]--;
      if (!state.batch.seasonings.includes('telur_ayam')) {
        state.batch.seasonings.push('telur_ayam');
      }
      sound.playSizzleBoost(0.95);
      hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.meatZone.cx, dy: L.meatZone.cy, tool: 'tongs', color: '#fde047' });
      particles.spawnChopBurst(L.meatZone.cx, L.meatZone.cy, ['#fef3c7', '#fde047', '#f59e0b'], 10);
      particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 20, '+Telur', '#fde047', 13);
      return;
    } else if (state.assembly.stage === 'sliced' || state.assembly.stage === 'stuffed') {
      state.save.stock[stockKey]--;
      if (!state.assembly.extras.includes('telur_ayam')) state.assembly.extras.push('telur_ayam');
      sound.playSizzleBoost(0.7);
      hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.bunSpot.cx, dy: L.bunSpot.cy, tool: 'tongs', color: '#fde047' });
      particles.spawnChopBurst(L.bunSpot.cx, L.bunSpot.cy, ['#fef3c7', '#fde047'], 8);
      particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 20, '+Telur', '#fde047', 12);
      return;
    } else {
      particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Taruh +Daging dulu', '#fde047', 12);
      sound.playError();
      return;
    }
  }

  if (isExtra) {
    if (state.assembly.stage !== 'sliced' && state.assembly.stage !== 'stuffed') {
      particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 14, 'Siapkan roti dulu', '#fde047', 12);
      return;
    }
    state.save.stock[stockKey]--;
    if (!state.assembly.extras.includes(item.id)) state.assembly.extras.push(item.id);
    sound.playVeggieGrab();
    hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.bunSpot.cx, dy: L.bunSpot.cy, tool: 'tongs', color: item.color });
    particles.spawnChopBurst(L.bunSpot.cx, L.bunSpot.cy, [item.color, item.accent], 8);
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 20, `+${item.short}`, '#fde047', 12);
    return;
  }

  if (state.batch.portions <= 0 && state.assembly.stage !== 'stuffed') {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Taruh +Daging dulu', '#fde047', 12);
    sound.playError();
    return;
  }

  state.save.stock[stockKey]--;
  const targetBatch = state.batch.portions > 0;
  const destX = targetBatch ? L.meatZone.cx : L.bunSpot.cx;
  const destY = targetBatch ? L.meatZone.cy : L.bunSpot.cy;

  if (targetBatch) {
    if (!state.batch.seasonings.includes(item.id)) state.batch.seasonings.push(item.id);
  } else {
    if (!state.assembly.seasonings.includes(item.id)) state.assembly.seasonings.push(item.id);
  }

  let tool = 'tongs';
  if (item.kind === 'liquid') {
    tool = 'ladle';
    sound.playLiquidPour();
    particles.spawnSplash(destX, destY, item.accent || item.color, false, 14);
  } else if (item.kind === 'powder') {
    tool = 'shaker';
    sound.playSpiceSprinkle();
    particles.spawnSplash(destX, destY, item.accent || item.color, true, 15);
  } else {
    sound.playVeggieGrab();
    particles.spawnChopBurst(destX, destY, [item.color, item.accent], 9);
  }

  hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: destX, dy: destY, tool, color: item.color });
}

function actionPickupBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'none') return;
  if (state.save.stock.buns <= 0) {
    particles.spawnPopup(L.bunWarmZone.cx, L.bunWarmZone.cy, 'Roti habis!', '#fca5a5', 12);
    sound.playError();
    return;
  }
  if (state.grill.readyBuns <= 0) return;

  state.grill.readyBuns--;
  state.save.stock.buns--;
  state.assembly.stage = 'whole';
  hands.trigger('grabBun');
  sound.playBunPickup();
  if (state.griddle.bunTemp >= 60) {
    particles.spawnSteam(L.bunSpot.cx, L.bunSpot.cy, 3, 0.85);
  }
}

function actionSliceBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'whole') return;
  state.assembly.stage = 'sliced';
  hands.trigger('sliceBun');
  sound.playBreadSlice();
  particles.spawnCrumbs(L.bunSpot.cx, L.bunSpot.cy);
}

function actionScoopBatchIntoBun() {
  const L = renderer.layout;
  const a = state.assembly;
  const b = state.batch;

  if (a.stage === 'whole') {
    actionSliceBun();
    return;
  }
  if (a.stage !== 'sliced') return;
  if (b.portions <= 0) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Cincang +Daging dulu', '#fde047', 12);
    sound.playError();
    return;
  }

  b.portions--;
  a.meatId = b.meatId;
  a.chopQuality = b.chopProgress;
  a.serveTemp = Math.round((b.temp * 0.65) + (state.griddle.bunTemp * 0.35));
  a.seasonings = [...b.seasonings];
  a.stage = 'stuffed';

  if (b.portions <= 0) {
    b.chopProgress = 0;
    b.chopCount = 0;
    b.seasonings = [];
  }

  hands.trigger('stuffBun');
  sound.playStuffBun();
  if (a.serveTemp >= 60) {
    particles.spawnSteam(L.bunSpot.cx, L.bunSpot.cy - 6, 5, 0.95, 0.28);
  }
}

function actionWrapBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'stuffed') return;
  if (state.save.stock.wrappers <= 0) {
    particles.spawnPopup(L.wrapper.cx, L.wrapper.cy, 'Kertas habis!', '#fca5a5', 12);
    sound.playError();
    return;
  }
  state.save.stock.wrappers--;
  state.assembly.stage = 'wrapped';
  hands.trigger('wrapBun');
  sound.playPaperWrap();
}

function actionDeliverToBag() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'wrapped') return;

  const front = state.getFrontCustomer();
  if (!front) return;

  if (state.glass.pos < 0.82) {
    state.glass.target = 1.0;
    state.glass.autoReturn = true;
    sound.playGlassSlide(true);
  }

  state.assembly.stage = 'delivering';
  state.assembly.deliverAnim = 0;
  state.assembly.deliverTargetCustomerId = front.id;

  const bagX = front.visualX * L.w;
  const bagY = L.streetH - 8;
  hands.trigger('deliverToBag', { bagX, bagY });
  setTimeout(() => {
    if (state.mode === 'playing') sound.playPlasticBag();
  }, 180);
}

function actionSetFlame(level) {
  const L = renderer.layout;
  const ok = state.setFlameLevel(level);
  if (!ok) {
    sound.playError();
    particles.spawnPopup(L.lpgTank.cx + 15, L.lpgTank.y - 10, 'LPG habis!', '#fca5a5', 12);
    return;
  }
  sound.playStoveKnob(level);
}

function actionTapLpgTank() {
  const L = renderer.layout;
  if (state.save.lpgPercent > 30) return;
  if (state.swapLpgTank()) {
    sound.playStoveKnob(2);
    particles.spawnPopup(L.lpgTank.cx + 10, L.lpgTank.y - 12, 'LPG 100%', '#86efac', 13);
  } else {
    sound.playError();
    particles.spawnPopup(L.lpgTank.cx + 15, L.lpgTank.y - 12, 'Beli LPG di 🛒', '#fca5a5', 12);
  }
}

function actionCycleGlass() {
  const L = renderer.layout;
  const prev = state.glass.userTarget;
  const next = state.cycleGlassWindow();
  sound.playGlassSlide(next > prev);
  hands.trigger('slideGlass', { gx: L.glassBtn.x, gy: L.glassBtn.y });
}

function actionDiscardBun() {
  if (state.assembly.stage === 'none') return;
  state.assembly = state._emptyAssembly();
  sound.playError();
}

// ==================== POINTER / TOUCH HANDLERS ====================
function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return { x: e.clientX - rect.left, y: e.clientY - rect.top };
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'playing') return;
  sound.init();
  requestScreenWakeLock();
  const pos = getCanvasPos(e);
  pointer.down = true;
  pointer.startX = pos.x;
  pointer.startY = pos.y;
  pointer.startZone = detectZone(pos.x, pos.y);
  pointer.swipeConsumed = false;
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointer.down || state.mode !== 'playing' || pointer.swipeConsumed) return;
  const pos = getCanvasPos(e);
  const dx = pos.x - pointer.startX;
  const dy = pos.y - pointer.startY;

  if (pointer.startZone?.type === 'bunSpot' && state.assembly.stage === 'whole' && Math.abs(dx) > 24) {
    pointer.swipeConsumed = true;
    actionSliceBun();
    return;
  }

  if (pointer.startZone?.type === 'meatZone' && state.assembly.stage === 'sliced' && state.batch.portions > 0 && dy > 32) {
    pointer.swipeConsumed = true;
    actionScoopBatchIntoBun();
    return;
  }

  if (pointer.startZone?.type === 'bunSpot' && state.assembly.stage === 'wrapped' && dy < -36) {
    pointer.swipeConsumed = true;
    actionDeliverToBag();
    return;
  }

  if ((pointer.startZone?.type === 'windowArea' || pointer.startZone?.type === 'glassBtn') && Math.abs(dx) > 36) {
    pointer.swipeConsumed = true;
    const opening = dx > 0;
    if (opening) {
      state.glass.userTarget = state.glass.userTarget < 0.15 ? 0.32 : 1.0;
    } else {
      state.glass.userTarget = state.glass.userTarget > 0.6 ? 0.32 : 0.0;
    }
    state.glass.target = state.glass.userTarget;
    sound.playGlassSlide(opening);
  }
});

canvas.addEventListener('pointerup', (e) => {
  if (!pointer.down || state.mode !== 'playing') return;
  pointer.down = false;
  if (pointer.swipeConsumed) return;

  const pos = getCanvasPos(e);
  const zone = detectZone(pos.x, pos.y) || pointer.startZone;
  if (!zone) return;

  switch (zone.type) {
    case 'glassBtn':
      actionCycleGlass();
      break;
    case 'bag':
      if (state.assembly.stage === 'wrapped') actionDeliverToBag();
      break;
    case 'tray':
      actionAddSeasoning(zone.item, false);
      break;
    case 'extra':
      actionAddSeasoning(zone.item, true);
      break;
    case 'meatTab':
      state.activeMeatId = zone.id;
      sound.playBunPickup();
      break;
    case 'addMeatBtn':
      actionAddMeatBatch();
      break;
    case 'trashBtn':
      actionDiscardBun();
      break;
    case 'meatZone':
      actionDualChopMeat();
      break;
    case 'bunWarmZone':
      actionPickupBun();
      break;
    case 'wrapper':
      actionWrapBun();
      break;
    case 'bunSpot':
      if (state.assembly.stage === 'none') actionPickupBun();
      else if (state.assembly.stage === 'whole') actionSliceBun();
      else if (state.assembly.stage === 'sliced') actionScoopBatchIntoBun();
      else if (state.assembly.stage === 'stuffed') actionWrapBun();
      else if (state.assembly.stage === 'wrapped') actionDeliverToBag();
      break;
    case 'flameBtn':
      actionSetFlame(zone.level);
      break;
    case 'lpgTank':
      actionTapLpgTank();
      break;
  }
});

// ==================== MODALS: START, PREP, SHOP, CLOSE EARLY, EOD, HELP ====================
function openPrepPhase(resetToDayOne = false) {
  sound.init();
  requestScreenWakeLock();
  startOverlay.classList.add('hidden');
  eodModal.classList.add('hidden');
  shopModal.classList.add('hidden');
  closeEarlyModal.classList.add('hidden');
  hudBar.classList.add('hidden');

  if (resetToDayOne) {
    state.resetAll();
  } else {
    state.enterPrepPhase();
  }
  prepModal.classList.remove('hidden');
  renderPrepModal();
}

function renderPrepModal() {
  prepDaySpan.textContent = state.save.day;
  prepMoneySpan.textContent = formatRp(state.save.money);

  const doneCount = [state.prepTasks.veggies, state.prepTasks.broth, state.prepTasks.chili].filter(Boolean).length;
  prepStatusBadge.textContent = doneCount === 3 ? '✓ Siap' : `${doneCount}/3`;
  prepStatusBadge.classList.toggle('done', doneCount === 3);

  prepVeggiesBtn.classList.toggle('done', state.prepTasks.veggies);
  prepVeggiesBtn.textContent = state.prepTasks.veggies ? '✓ Sayur Siap' : '🔪 Iris Sayur';

  prepBrothBtn.classList.toggle('done', state.prepTasks.broth);
  prepBrothBtn.textContent = state.prepTasks.broth ? '✓ Kaldu Siap' : '🍲 Rebus Kaldu';

  prepChiliBtn.classList.toggle('done', state.prepTasks.chili);
  prepChiliBtn.textContent = state.prepTasks.chili ? '✓ Sambal Siap' : '🌶️ Racik Sambal';

  renderShopListInto(prepShopContent, currentPrepTab, () => renderPrepModal());
}

prepVeggiesBtn.addEventListener('click', () => {
  sound.init();
  state.prepTasks.veggies = true;
  sound.playDualCleaverChop(0, 1);
  setTimeout(() => sound.playDualCleaverChop(1, 2), 95);
  renderPrepModal();
});
prepBrothBtn.addEventListener('click', () => {
  sound.init();
  state.prepTasks.broth = true;
  sound.playLiquidPour();
  renderPrepModal();
});
prepChiliBtn.addEventListener('click', () => {
  sound.init();
  state.prepTasks.chili = true;
  sound.playSpiceSprinkle();
  sound.playSizzleBoost(0.7);
  renderPrepModal();
});

prepTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentPrepTab = btn.dataset.tab;
    prepTabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderPrepModal();
  });
});

btnPrepRestockAll.addEventListener('click', () => {
  const count = state.restockAllNeeded();
  if (count > 0) {
    sound.playUpgrade();
    showToast(`📦 ${count} paket dibeli`);
  } else {
    sound.playError();
  }
  renderPrepModal();
});

btnOpenCart.addEventListener('click', () => {
  sound.init();
  requestScreenWakeLock();
  prepModal.classList.add('hidden');
  hudBar.classList.remove('hidden');
  state.openCartShift();
  updateHud();
});

btnStartPlay.addEventListener('click', () => openPrepPhase(true));
btnContinuePlay.addEventListener('click', () => openPrepPhase(false));

btnSound.addEventListener('click', () => {
  sound.init();
  state.save.muted = !state.save.muted;
  sound.setMuted(state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
  state.persist();
});

// Close Early Controls
btnCloseEarly.addEventListener('click', () => {
  if (state.mode === 'playing') state.mode = 'paused';
  closeEarlyModal.classList.remove('hidden');
});
btnCancelCloseEarly.addEventListener('click', () => {
  closeEarlyModal.classList.add('hidden');
  if (state.mode === 'paused') state.mode = 'playing';
});
btnConfirmCloseEarly.addEventListener('click', () => {
  closeEarlyModal.classList.add('hidden');
  state.closeEarly(stateCallbacks);
});

function renderShopListInto(container, tabName, onRefresh) {
  container.innerHTML = '';

  if (tabName === 'restock') {
    STOCK_ITEMS.forEach((item) => {
      const qty = state.save.stock[item.id] || 0;
      const pct = Math.min(100, Math.round((qty / item.max) * 100));
      const full = qty >= item.max;
      const canAfford = state.save.money >= item.packCost;

      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${item.icon} ${item.name} <span class="gold-text">(${qty}/${item.max})</span></div>
          <div class="shop-item-desc">${item.desc}</div>
          <div class="stock-bar-wrap"><div class="stock-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="shop-buy-btn" ${full || !canAfford ? 'disabled' : ''}>
          ${full ? 'Penuh' : `+${item.packQty} • ${formatRp(item.packCost)}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyStock(item.id)) {
          sound.playPayment(false, true);
          onRefresh();
          updateHud();
        }
      });
      container.appendChild(card);
    });
  } else if (tabName === 'upgrades') {
    UPGRADES.forEach((upg) => {
      const lvl = state.save.upgrades[upg.id] || 1;
      const isMax = lvl >= upg.maxLevel;
      const cost = isMax ? 0 : upg.costs[lvl - 1];
      const canAfford = !isMax && state.save.money >= cost;

      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${upg.icon} ${upg.name} <span class="gold-text">Lv.${lvl}/${upg.maxLevel}</span></div>
          <div class="shop-item-desc">${upg.desc}</div>
        </div>
        <button class="shop-buy-btn ${isMax ? 'owned' : ''}" ${isMax || !canAfford ? 'disabled' : ''}>
          ${isMax ? 'MAX ✓' : formatRp(cost)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyUpgrade(upg.id)) {
          sound.playUpgrade();
          onRefresh();
          updateHud();
        }
      });
      container.appendChild(card);
    });
  } else {
    const sections = [
      ...MEAT_TYPES.filter((m) => m.unlockCost > 0).map((m) => ({
        kind: 'meat',
        id: m.id,
        icon: '🥩',
        name: m.name,
        desc: `${m.desc} • ${formatRp(m.basePrice)}`,
        cost: m.unlockCost,
        owned: state.save.unlockedMeats.includes(m.id)
      })),
      ...EXTRA_ADDINS.filter((ex) => ex.unlockCost > 0).map((ex) => ({
        kind: 'extra',
        id: ex.id,
        icon: '✨',
        name: ex.name,
        desc: ex.desc,
        cost: ex.unlockCost,
        owned: state.save.unlockedExtras.includes(ex.id)
      }))
    ];

    sections.forEach((entry) => {
      const canAfford = !entry.owned && state.save.money >= entry.cost;
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${entry.icon} ${entry.name}</div>
          <div class="shop-item-desc">${entry.desc}</div>
        </div>
        <button class="shop-buy-btn ${entry.owned ? 'owned' : ''}" ${entry.owned || !canAfford ? 'disabled' : ''}>
          ${entry.owned ? 'Terbuka ✓' : formatRp(entry.cost)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.unlockMenuItem(entry.kind, entry.id)) {
          sound.playUpgrade();
          onRefresh();
          updateHud();
        }
      });
      container.appendChild(card);
    });
  }
}

function openInShiftShop() {
  if (state.mode === 'playing') state.mode = 'paused';
  shopModal.classList.remove('hidden');
  renderInShiftShop();
}

function renderInShiftShop() {
  shopMoneySpan.textContent = formatRp(state.save.money);
  shopDaySpan.textContent = state.save.day;
  renderShopListInto(shopContent, currentShopTab, () => renderInShiftShop());
}

function closeInShiftShop() {
  shopModal.classList.add('hidden');
  if (state.mode === 'paused') state.mode = 'playing';
  updateHud();
}

btnShop.addEventListener('click', openInShiftShop);
btnCloseShop.addEventListener('click', closeInShiftShop);
btnResumeFromShop.addEventListener('click', closeInShiftShop);

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentShopTab = btn.dataset.tab;
    tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderInShiftShop();
  });
});

btnRestockAll.addEventListener('click', () => {
  const count = state.restockAllNeeded();
  if (count > 0) sound.playUpgrade();
  else sound.playError();
  renderInShiftShop();
  updateHud();
});

function showEndOfDayModal() {
  const s = state.dayStats;
  const profit = s.sales - s.expenses;
  const avgStar = s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : state.save.rating.toFixed(1);

  document.getElementById('eod-subtitle').textContent = state.closedEarly ? 'TUTUP LEBIH AWAL' : '01.00 WIB • ANTREAN SELESAI';
  document.getElementById('eod-day').textContent = state.save.day;
  document.getElementById('eod-served').textContent = `${s.served} orang`;
  document.getElementById('eod-ojol').textContent = `${s.ojolServed} driver`;
  document.getElementById('eod-portions').textContent = `${s.portionsSold} porsi`;
  document.getElementById('eod-rating').textContent = `★ ${avgStar}`;
  document.getElementById('eod-sales').textContent = formatRp(s.sales);
  document.getElementById('eod-expenses').textContent = formatRp(s.expenses);

  const profitEl = document.getElementById('eod-profit');
  profitEl.textContent = `${profit >= 0 ? '+' : ''}${formatRp(profit)}`;
  profitEl.className = profit >= 0 ? 'green-text' : 'red-text';
  document.getElementById('eod-balance').textContent = formatRp(state.save.money);

  eodModal.classList.remove('hidden');
}

btnNextDay.addEventListener('click', () => {
  state.save.day++;
  openPrepPhase(false);
});

btnHelp.addEventListener('click', () => {
  if (state.mode === 'playing') state.mode = 'paused';
  helpModal.classList.remove('hidden');
});
function closeHelp() {
  helpModal.classList.add('hidden');
  if (state.mode === 'paused') state.mode = 'playing';
}
btnCloseHelp.addEventListener('click', closeHelp);
btnCloseHelp2.addEventListener('click', closeHelp);
btnResetSave.addEventListener('click', () => {
  helpModal.classList.add('hidden');
  openPrepPhase(true);
});

// ==================== 60FPS MAIN LOOP ====================
const stateCallbacks = {
  onToast: (msg) => showToast(msg),
  onGlassAutoClose: () => {
    sound.playGlassSlide(false);
  },
  onHandoverComplete: (res) => {
    sound.playPayment(res.isQRIS, res.isPipingHot);
    const L = renderer.layout;
    if (L) {
      const px = res.customer.visualX * L.w;
      const py = L.streetH * 0.54;
      const label = res.isOjol ? `${res.customer.platform.brand} +${formatRp(res.pay)}` : `+${formatRp(res.pay)}`;
      particles.spawnPopup(px, py, label, '#86efac', 15);
    }
    updateHud();
  },
  onDayEnd: () => {
    sound.playUpgrade();
    showEndOfDayModal();
  }
};

let lastTs = performance.now();
function loop(ts) {
  const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;

  state.update(dt, stateCallbacks);

  const L = renderer.layout || renderer.computeLayout(viewW, viewH);
  hands.update(dt, L, state.save.upgrades.cleaver || 1);
  particles.update(dt, viewW, L.streetH, L.eaveY, state.weather === 'rain');
  sound.updateAmbience(
    state.griddle.temp,
    state.batch.portions > 0,
    state.griddle.flameLevel,
    state.weather === 'rain',
    state.glass.pos,
    state.mode === 'playing'
  );

  steamTick += dt;
  if (steamTick >= 0.20) {
    steamTick = 0;
    const hotFactor = Math.max(0, (state.griddle.temp - 55) / 75);
    if (state.batch.portions > 0 && hotFactor > 0.08) {
      particles.spawnSteam(L.meatZone.cx, L.meatZone.cy - 10, 1, 0.95 + hotFactor * 0.35, 0.25 * hotFactor);
      if (hotFactor > 0.45 && Math.random() < 0.45) {
        particles.spawnSizzleSparks(L.meatZone.cx, L.meatZone.cy, 1);
      }
    }
    if (state.grill.readyBuns > 0 && state.griddle.bunTemp > 58 && Math.random() < 0.45) {
      particles.spawnSteam(L.bunWarmZone.cx, L.bunWarmZone.cy - 6, 1, 0.72, 0.16 * hotFactor);
    }
  }

  renderer.render(ctx, viewW, viewH, state, particles, hands, dt);

  if (state.mode === 'playing') {
    updateHud();
  }

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
