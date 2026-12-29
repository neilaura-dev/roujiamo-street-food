// Main Game Controller: Indonesian Roujiamo Kaki Lima Simulator
// 60fps Loop, Dual-Cleaver Bulk Chopping, Hot Zinc Plate + LPG Controls,
// Pre-Shift Shopping & Bumbu Prep (15:00-17:00 WIB), Selling Shift (17:00-02:00 WIB),
// Auto-Open/Close Rain-Shield Sliding Glass Window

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

// In-Shift Quick Shop Modal
const shopModal = document.getElementById('shop-modal');
const shopMoneySpan = document.getElementById('shop-money');
const shopDaySpan = document.getElementById('shop-day');
const shopContent = document.getElementById('shop-content');
const btnShop = document.getElementById('btn-shop');
const btnCloseShop = document.getElementById('btn-close-shop');
const btnResumeFromShop = document.getElementById('btn-resume-from-shop');
const btnRestockAll = document.getElementById('btn-restock-all');
const tabBtns = document.querySelectorAll('.tab-btn');

// EOD & Help Modals
const eodModal = document.getElementById('eod-modal');
const btnNextDay = document.getElementById('btn-next-day');
const helpModal = document.getElementById('help-modal');
const btnHelp = document.getElementById('btn-help');
const btnCloseHelp = document.getElementById('btn-close-help');
const btnCloseHelp2 = document.getElementById('btn-close-help-2');
const btnResetSave = document.getElementById('btn-reset-save');
const btnSound = document.getElementById('btn-sound');

// Engine Instances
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

// Unified touch/pointer swipe tracking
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
    btnStartPlay.textContent = '🔥 Mulai Persiapan & Jualan';
  }
  sound.setMuted(!!state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
}
syncStartOverlay();

function showToast(msg, durationMs = 2900) {
  eventToast.textContent = msg;
  eventToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    eventToast.classList.add('hidden');
  }, durationMs);
}

function updateHud() {
  hudDayText.textContent = `Hari ${state.save.day}`;
  const clk = state.getClockText();
  if (clk !== lastHudClock) {
    hudClockText.textContent = clk;
    lastHudClock = clk;
  }
  const hr = state.getCurrentHour();
  hudWeatherIcon.textContent = state.weather === 'rain' ? '🌧️' : (hr < 18.6 ? '🌇' : '🌙');
  hudRatingText.textContent = state.save.rating.toFixed(1);
  hudMoneyText.textContent = formatRp(state.save.money);
  shopBadge.classList.toggle('hidden', !state.hasLowStock());
}

// ==================== HIT TESTING & TACTILE ACTIONS ====================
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
  // Allow sliding glass anywhere in upper right window opening
  if (y >= L.eaveY && y <= L.streetH) return { type: 'windowArea' };
  return null;
}

function actionAddMeatBatch() {
  const L = renderer.layout;
  const maxCap = state.getMaxBatchCapacity();
  if (state.batch.portions >= maxCap) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, `Meja seng penuh (${maxCap} porsi)!`, '#fde047', 12);
    return;
  }
  if (state.save.stock.meat <= 0) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Stok daging habis! Beli di 🛒', '#fca5a5', 13);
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
    // Mixing fresh chunks into existing batch lowers chopProgress proportionally so you re-chop nicely
    state.batch.chopProgress = Math.max(0, state.batch.chopProgress * 0.55);
  }

  hands.trigger('addMeatBatch');
  if (state.griddle.temp >= 60) {
    sound.playSizzleBoost(1.15);
    particles.spawnSteam(L.meatZone.cx, L.meatZone.cy - 8, 7, 1.15, 0.32);
    particles.spawnSizzleSparks(L.meatZone.cx, L.meatZone.cy, 10);
  } else {
    sound.playBunPickup();
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 28, 'Api dingin! Besarkan LPG!', '#7dd3fc', 12);
  }
  particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 14, `+${addQty} Porsi Daging!`, '#86efac', 13);
}

// DUAL CLEAVER BULK CHOPPING (Dua Pisau Kembar Kiri-Kanan!)
function actionDualChopMeat() {
  const L = renderer.layout;
  const b = state.batch;
  if (b.portions <= 0) {
    actionAddMeatBatch();
    return;
  }

  const cleaverLvl = state.save.upgrades.cleaver || 1;
  // Slightly more taps for big batch, sped up by upgraded twin cleavers!
  const stepGain = 14 + (cleaverLvl - 1) * 5;
  b.chopProgress = Math.min(100, b.chopProgress + stepGain);
  b.chopCount++;
  chopHandToggle = 1 - chopHandToggle;
  state.screenShake = 1.0;

  hands.trigger('dualChop', { side: chopHandToggle });
  sound.playDualCleaverChop(chopHandToggle, b.chopCount);

  const meat = MEAT_BY_ID[b.meatId] || MEAT_TYPES[0];
  const burstColors = [meat.color, meat.highlight, meat.fatColor];
  if (b.seasonings.includes('green_chili')) burstColors.push('#44c748');
  if (b.seasonings.includes('cilantro')) burstColors.push('#2ca83c');
  if (b.seasonings.includes('scallion')) burstColors.push('#89e06c');

  particles.spawnChopBurst(L.meatZone.cx, L.meatZone.cy, burstColors, 11);

  if (b.chopProgress >= 100 && b.chopProgress - stepGain < 100) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 24, `✨ ${b.portions} Porsi Halus & Siap!`, '#86efac', 14);
  }
}

function actionAddSeasoning(item, isExtra = false) {
  const L = renderer.layout;
  if (isExtra && !state.save.unlockedExtras.includes(item.id)) {
    particles.spawnPopup(item.cx, item.cy - 10, 'Buka di 🛒 Menu Baru!', '#fde047', 12);
    sound.playError();
    return;
  }

  const stockKey = item.stockKey;
  if ((state.save.stock[stockKey] || 0) <= 0) {
    particles.spawnPopup(item.cx, item.cy, 'Stok habis! Beli di 🛒', '#fca5a5', 13);
    sound.playError();
    return;
  }

  if (isExtra) {
    if (state.assembly.stage !== 'sliced' && state.assembly.stage !== 'stuffed') {
      particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 14, 'Belah/isi roti dulu!', '#fde047', 12);
      return;
    }
    state.save.stock[stockKey]--;
    if (!state.assembly.extras.includes(item.id)) {
      state.assembly.extras.push(item.id);
    }
    sound.playVeggieGrab();
    hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.bunSpot.cx, dy: L.bunSpot.cy, tool: 'tongs', color: item.color });
    particles.spawnChopBurst(L.bunSpot.cx, L.bunSpot.cy, [item.color, item.accent], 8);
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 22, `+${item.short} (+${formatRp(item.priceBonus)})`, '#fde047', 12);
    return;
  }

  // Regular front-counter sayur/bumbu -> mixes directly into the big sizzling meat batch on the hot zinc table!
  if (state.batch.portions <= 0 && state.assembly.stage !== 'stuffed') {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Taruh +Daging di meja seng dulu!', '#fde047', 12);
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
    particles.spawnSplash(destX, destY, item.accent || item.color, false, 15);
  } else if (item.kind === 'powder') {
    tool = 'shaker';
    sound.playSpiceSprinkle();
    particles.spawnSplash(destX, destY, item.accent || item.color, true, 16);
  } else {
    sound.playVeggieGrab();
    particles.spawnChopBurst(destX, destY, [item.color, item.accent], 9);
  }

  hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: destX, dy: destY, tool, color: item.color });
  particles.spawnPopup(destX, destY - 22, `+ ${item.short} (Makin Gurih!)`, '#fff0b8', 12);
}

function actionPickupBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'none') {
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 18, 'Selesaikan roti ini dulu!', '#fde047', 12);
    return;
  }
  if (state.save.stock.buns <= 0) {
    particles.spawnPopup(L.bunWarmZone.cx, L.bunWarmZone.cy, 'Stok roti habis! Beli di 🛒', '#fca5a5', 13);
    sound.playError();
    return;
  }
  if (state.grill.readyBuns <= 0) {
    particles.spawnPopup(L.bunWarmZone.cx, L.bunWarmZone.cy, 'Menghangatkan roti...', '#fde047', 12);
    return;
  }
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
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 20, 'Kress! Roti Terbelah', '#ffe082', 12);
}

// Scoop 1 portion from your pre-chopped hot bulk batch straight into the sliced Baiji Mo!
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
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Cincang +Daging dulu!', '#fde047', 12);
    sound.playError();
    return;
  }

  // Consume 1 portion from bulk ready batch!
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
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 22, `Terisi! (Sisa ${b.portions}p)`, '#86efac', 12);
}

function actionWrapBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'stuffed') {
    particles.spawnPopup(L.wrapper.cx, L.wrapper.cy - 14, 'Isi daging ke roti dulu!', '#fde047', 12);
    return;
  }
  if (state.save.stock.wrappers <= 0) {
    particles.spawnPopup(L.wrapper.cx, L.wrapper.cy, 'Kertas habis! Beli di 🛒', '#fca5a5', 13);
    sound.playError();
    return;
  }
  state.save.stock.wrappers--;
  state.assembly.stage = 'wrapped';
  hands.trigger('wrapBun');
  sound.playPaperWrap();
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 22, 'Siap Serahkan ↑', '#fde047', 13);
}

// Handover into Customer's Plastic Bag (Automatically opens sliding glass, hands over, then closes glass back!)
function actionDeliverToBag() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'wrapped') return;

  const front = state.getFrontCustomer();
  if (!front) {
    particles.spawnPopup(L.bagZone.cx, L.bagZone.cy, 'Tunggu pembeli datang ya!', '#fde047', 13);
    return;
  }

  // If glass window is currently closed or cracked open, slide it open automatically for handover!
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
    particles.spawnPopup(L.lpgTank.cx + 15, L.lpgTank.y - 10, 'Gas LPG habis! Ganti tabung!', '#fca5a5', 13);
    return;
  }
  sound.playStoveKnob(level);
  const fl = FLAME_LEVELS[level];
  particles.spawnPopup(
    L.burnerFlameZone.x + L.burnerFlameZone.w / 2,
    L.burnerFlameZone.y - 8,
    level === 0 ? 'Api Mati (Hemat LPG)' : `Api ${fl.short}!`,
    level === 0 ? '#cbd5e1' : '#fde047',
    12
  );
}

function actionTapLpgTank() {
  const L = renderer.layout;
  if (state.save.lpgPercent > 30) {
    particles.spawnPopup(L.lpgTank.cx + 10, L.lpgTank.y - 10, `LPG masih ${Math.round(state.save.lpgPercent)}%`, '#86efac', 12);
    return;
  }
  if (state.swapLpgTank()) {
    sound.playStoveKnob(2);
    particles.spawnPopup(L.lpgTank.cx + 10, L.lpgTank.y - 12, '🟢 Tabung LPG Baru Terpasang!', '#86efac', 13);
  } else {
    sound.playError();
    particles.spawnPopup(L.lpgTank.cx + 15, L.lpgTank.y - 12, 'Beli LPG 3kg di 🛒!', '#fca5a5', 13);
  }
}

function actionCycleGlass() {
  const L = renderer.layout;
  const prev = state.glass.userTarget;
  const next = state.cycleGlassWindow();
  sound.playGlassSlide(next > prev);
  hands.trigger('slideGlass', { gx: L.glassBtn.x, gy: L.glassBtn.y });
  particles.spawnPopup(L.w * 0.58, L.streetH - 36, `Kaca: ${state.getGlassLabel()}`, '#bae6fd', 13);
}

function actionDiscardBun() {
  const L = renderer.layout;
  if (state.assembly.stage === 'none') return;
  state.assembly = state._emptyAssembly();
  sound.playError();
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy, 'Roti dibuang', '#fca5a5', 12);
}

// ==================== POINTER / TOUCH HANDLERS ====================
function getCanvasPos(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  };
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'playing') return;
  sound.init();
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

  // Swipe horizontally across whole Baiji Mo to slice open
  if (pointer.startZone?.type === 'bunSpot' && state.assembly.stage === 'whole' && Math.abs(dx) > 24) {
    pointer.swipeConsumed = true;
    actionSliceBun();
    return;
  }

  // Swipe DOWN from bulk meat mound into sliced bun to scoop 1 portion!
  if (pointer.startZone?.type === 'meatZone' && state.assembly.stage === 'sliced' && state.batch.portions > 0 && dy > 32) {
    pointer.swipeConsumed = true;
    actionScoopBatchIntoBun();
    return;
  }

  // Swipe UP from wrapped Roujiamo into customer's plastic bag!
  if (pointer.startZone?.type === 'bunSpot' && state.assembly.stage === 'wrapped' && dy < -36) {
    pointer.swipeConsumed = true;
    actionDeliverToBag();
    return;
  }

  // Horizontal swipe on upper window slides the glass open or closed!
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
    particles.spawnPopup(renderer.layout.w * 0.55, renderer.layout.streetH - 36, `Kaca: ${state.getGlassLabel()}`, '#bae6fd', 13);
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
      particles.spawnPopup(renderer.layout.meatZone.cx, renderer.layout.plate.y - 14, MEAT_BY_ID[zone.id].name, '#fde047', 12);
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

// ==================== START, PRE-SHIFT PREP PHASE, SHOP, EOD & HELP MODALS ====================
function openPrepPhase(resetToDayOne = false) {
  sound.init();
  startOverlay.classList.add('hidden');
  eodModal.classList.add('hidden');
  shopModal.classList.add('hidden');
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
  prepStatusBadge.textContent = doneCount === 3 ? '✓ Bumbu Lengkap!' : `${doneCount}/3 Bumbu`;
  prepStatusBadge.classList.toggle('done', doneCount === 3);

  prepVeggiesBtn.classList.toggle('done', state.prepTasks.veggies);
  prepVeggiesBtn.textContent = state.prepTasks.veggies ? '✓ Sayur Siap' : '🔪 Iris Sayur Segar';

  prepBrothBtn.classList.toggle('done', state.prepTasks.broth);
  prepBrothBtn.textContent = state.prepTasks.broth ? '✓ Kaldu Panas' : '🍲 Rebus Kuah Kaldu';

  prepChiliBtn.classList.toggle('done', state.prepTasks.chili);
  prepChiliBtn.textContent = state.prepTasks.chili ? '✓ Chili Oil Siap' : '🌶️ Racik Chili Oil';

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
    showToast(`📦 ${count} paket bahan & LPG berhasil dibeli!`);
  } else {
    sound.playError();
    showToast('Stok sudah cukup atau saldo kurang');
  }
  renderPrepModal();
});

btnOpenCart.addEventListener('click', () => {
  sound.init();
  prepModal.classList.add('hidden');
  hudBar.classList.remove('hidden');
  state.openCartShift();
  updateHud();
  const bonusTxt = state.isPrepAllDone() ? ' Bumbu lengkap (+Rp 1.000/porsi)!' : '';
  showToast(`🔥 Gerobak buka 17.00 WIB!${bonusTxt} Cincang banyak daging dulu yuk!`);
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

// Shared Shop Renderer (used by both Pre-Shift Prep Modal and In-Shift Quick Shop!)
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
          showToast(`🔧 ${upg.name} naik ke Lv.${state.save.upgrades[upg.id]}!`);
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
        desc: `${m.desc} • Harga jual ${formatRp(m.basePrice)}`,
        cost: m.unlockCost,
        owned: state.save.unlockedMeats.includes(m.id)
      })),
      ...EXTRA_ADDINS.map((ex) => ({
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
          showToast(`🎉 Menu baru dibuka: ${entry.name}!`);
          onRefresh();
          updateHud();
        }
      });
      container.appendChild(card);
    });
  }
}

// In-Shift Quick Shop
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
  if (count > 0) {
    sound.playUpgrade();
    showToast(`📦 ${count} paket bahan & LPG berhasil dibeli!`);
  } else {
    sound.playError();
    showToast('Stok sudah cukup atau saldo kurang');
  }
  renderInShiftShop();
  updateHud();
});

// End of Day Profit Report (02:00 WIB) -> Next Day goes to Pre-Shift Prep & Shopping!
function showEndOfDayModal() {
  const s = state.dayStats;
  const profit = s.sales + s.tips - s.expenses;
  const avgStar = s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : state.save.rating.toFixed(1);

  document.getElementById('eod-day').textContent = state.save.day;
  document.getElementById('eod-served').textContent = `${s.served} orang`;
  document.getElementById('eod-portions').textContent = `${s.portionsSold} porsi`;
  document.getElementById('eod-rating').textContent = `★ ${avgStar}`;
  document.getElementById('eod-sales').textContent = formatRp(s.sales);
  document.getElementById('eod-tips').textContent = formatRp(s.tips);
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

// Help Modal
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
      const py = L.streetH * 0.56;
      const payLabel = `${res.isQRIS ? 'QRIS' : 'Tunai'} +${formatRp(res.total)}`;
      particles.spawnPopup(px, py, payLabel, '#86efac', 15);
      if (res.tip > 0) {
        particles.spawnPopup(px, py - 22, `${res.remark} (Tip +${formatRp(res.tip)})`, '#fde047', 11.5);
      } else {
        particles.spawnPopup(px, py - 22, res.remark, '#fed7aa', 11.5);
      }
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

  // Ambient rising steam & sizzling sparks driven by ACTUAL hot aluminum plate temperature!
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
