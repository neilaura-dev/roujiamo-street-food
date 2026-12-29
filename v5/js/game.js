// Main Game Controller v5:
// - Real Photo Food Sprites (Beef, Chicken, Squid, Egg, Tofu, Toasted/Sliced/Stuffed/Packed Roujiamo!)
// - Free Open Hour (00.00-23.00 WIB) & Manual Close ONLY (Never auto-closes!)
// - Property (Beli Rumah), Handphone (Android/Flagship), Kulkas/AC, Sewa Lapak (Harian/Mingguan), RX-King + Bensin
// - Upgradable Cart Props (Spanduk Neon, Rak Botol & Toples Kerupuk, LED & Kipas Atap)
// - Dual Wallet (Tunai + DANA QRIS), Lump-Sum Payment, Screen Wake Lock, v3 & v4 preserved!

import {
  EXTRA_ADDINS,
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
  formatRp
} from './config.js';
import { sound } from './audio.js';
import { sprites } from './sprites.js';
import { ParticleSystem } from './particles.js';
import { FirstPersonHands } from './hands.js';
import { GameState } from './state.js';
import { GameRenderer } from './renderer.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const hudBar = document.getElementById('hud-bar');
const hudDayText = document.getElementById('hud-day-text');
const hudClockText = document.getElementById('hud-clock-text');
const hudWeatherIcon = document.getElementById('hud-weather-icon');
const hudHungerText = document.getElementById('hud-hunger-text');
const hudMoneyText = document.getElementById('hud-money-text');
const shopBadge = document.getElementById('shop-badge');
const eventToast = document.getElementById('event-toast');

const btnEat = document.getElementById('btn-eat');
const btnWallet = document.getElementById('btn-wallet');
const btnShop = document.getElementById('btn-shop');
const btnCloseStore = document.getElementById('btn-close-store');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');

const startOverlay = document.getElementById('start-overlay');
const btnStartPlay = document.getElementById('btn-start-play');
const btnContinuePlay = document.getElementById('btn-continue-play');
const continueDaySpan = document.getElementById('continue-day');
const continueMoneySpan = document.getElementById('continue-money');

// Prep Modal
const prepModal = document.getElementById('prep-modal');
const prepDaySpan = document.getElementById('prep-day');
const prepCashSpan = document.getElementById('prep-cash');
const prepDanaSpan = document.getElementById('prep-dana');
const prepStatusBadge = document.getElementById('prep-status-badge');
const prepOpenHourLabel = document.getElementById('prep-open-hour-label');
const btnOpenHourTxt = document.getElementById('btn-open-hour-txt');
const btnHourMinus = document.getElementById('btn-hour-minus');
const btnHourPlus = document.getElementById('btn-hour-plus');
const prepVeggiesBtn = document.getElementById('prep-veggies');
const prepBrothBtn = document.getElementById('prep-broth');
const prepChiliBtn = document.getElementById('prep-chili');
const prepShopContent = document.getElementById('prep-shop-content');
const prepTabBtns = document.querySelectorAll('.prep-tab-btn');
const btnPrepRestockAll = document.getElementById('btn-prep-restock-all');
const btnOpenCart = document.getElementById('btn-open-cart');

// In-Shift Shop
const shopModal = document.getElementById('shop-modal');
const shopCashSpan = document.getElementById('shop-cash');
const shopDanaSpan = document.getElementById('shop-dana');
const shopContent = document.getElementById('shop-content');
const btnCloseShop = document.getElementById('btn-close-shop');
const btnResumeFromShop = document.getElementById('btn-resume-from-shop');
const btnRestockAll = document.getElementById('btn-restock-all');
const tabBtns = document.querySelectorAll('.tab-btn');

// Eat, Wallet, Close Store, EOD & Help
const eatModal = document.getElementById('eat-modal');
const eatHungerVal = document.getElementById('eat-hunger-val');
const eatContent = document.getElementById('eat-content');
const btnCloseEat = document.getElementById('btn-close-eat');

const walletModal = document.getElementById('wallet-modal');
const walletCashEl = document.getElementById('wallet-cash');
const walletDanaEl = document.getElementById('wallet-dana');
const walletTxList = document.getElementById('wallet-tx-list');
const btnCloseWallet = document.getElementById('btn-close-wallet');
const btnWithdrawDana = document.getElementById('btn-withdraw-dana');

const closeStoreModal = document.getElementById('close-store-modal');
const btnCloseAfterQueue = document.getElementById('btn-close-after-queue');
const btnCloseImmediately = document.getElementById('btn-close-immediately');
const btnCancelClose = document.getElementById('btn-cancel-close');

const eodModal = document.getElementById('eod-modal');
const btnNextDay = document.getElementById('btn-next-day');
const helpModal = document.getElementById('help-modal');
const btnCloseHelp = document.getElementById('btn-close-help');
const btnCloseHelp2 = document.getElementById('btn-close-help-2');
const btnResetSave = document.getElementById('btn-reset-save');

// Screen Wake Lock
let wakeLockSentinel = null;
async function requestScreenWakeLock() {
  if (!('wakeLock' in navigator)) return;
  try {
    if (wakeLockSentinel && !wakeLockSentinel.released) return;
    wakeLockSentinel = await navigator.wakeLock.request('screen');
    wakeLockSentinel.addEventListener('release', () => { wakeLockSentinel = null; });
  } catch { /* ignore */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') requestScreenWakeLock(); });
window.addEventListener('pointerdown', () => requestScreenWakeLock(), { passive: true });
requestScreenWakeLock();

const state = new GameState();
const particles = new ParticleSystem();
const hands = new FirstPersonHands();
const renderer = new GameRenderer();

let viewW = 390, viewH = 844;
let currentShopTab = 'restock';
let currentPrepTab = 'restock';
let toastTimer = null;
let steamTick = 0;
let lastHudClock = '';
let chopHandToggle = 0;

const pointer = { down: false, startX: 0, startY: 0, startZone: null, swipeConsumed: false };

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
sprites.init();

function syncStartOverlay() {
  if (state.hasSavedProgress && (state.save.day > 1 || state.save.totalServed > 0)) {
    btnContinuePlay.classList.remove('hidden');
    continueDaySpan.textContent = state.save.day;
    continueMoneySpan.textContent = formatRp(state.getTotalMoney());
    btnStartPlay.textContent = '✨ Mulai Baru (Hari 1)';
  } else {
    btnContinuePlay.classList.add('hidden');
    btnStartPlay.textContent = '🔥 Mulai Persiapan & Jualan';
  }
  sound.setMuted(!!state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
}
syncStartOverlay();

function showToast(msg, durationMs = 2600) {
  eventToast.textContent = msg;
  eventToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => eventToast.classList.add('hidden'), durationMs);
}

function updateHud() {
  hudDayText.textContent = `H${state.save.day}`;
  const clk = state.getClockText();
  if (clk !== lastHudClock) {
    hudClockText.textContent = clk;
    lastHudClock = clk;
  }
  const hr = state.getCurrentHour();
  hudWeatherIcon.textContent = state.weather === 'rain' ? '🌧️' : (hr >= 6.5 && hr < 17.2 ? '☀️' : hr >= 17.2 && hr < 18.7 ? '🌇' : '🌙');
  const hPct = Math.round(state.save.hunger);
  hudHungerText.textContent = `${hPct}%`;
  btnEat.classList.toggle('low', hPct < 28);
  hudMoneyText.textContent = formatRp(state.getTotalMoney());
  shopBadge.classList.toggle('hidden', !state.hasLowStock());
}

// ==================== HIT TESTING & ACTIONS ====================
function hitRect(x, y, r, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

function detectZone(x, y) {
  const L = renderer.layout;
  if (!L) return null;

  if (hitRect(x, y, L.lightSwitch, 5)) return { type: 'lightSwitch' };
  if (hitRect(x, y, L.glassBtn, 6)) return { type: 'glassBtn' };
  if (hitRect(x, y, L.qrisStand, 4)) return { type: 'wallet' };
  if (hitRect(x, y, L.walletBtn, 4)) return { type: 'wallet' };
  if (hitRect(x, y, L.oilBottles, 4)) return { type: 'oilBottles' };
  if (hitRect(x, y, L.bagZone, 8)) return { type: 'bag' };
  for (const t of L.trays) if (hitRect(x, y, t, 2)) return { type: 'tray', item: t };
  if (hitRect(x, y, L.lpgTank, 3)) return { type: 'lpgTank' };
  for (const fb of L.flameBtns) if (hitRect(x, y, fb, 3)) return { type: 'flameBtn', level: fb.level };
  if (hitRect(x, y, L.addBeefBtn, 3)) return { type: 'addBeef' };
  if (hitRect(x, y, L.addChickenBtn, 3)) return { type: 'addChicken' };
  if (hitRect(x, y, L.trashBtn, 3)) return { type: 'trashBtn' };
  if (hitRect(x, y, L.bunWarmZone, 3)) return { type: 'bunWarmZone' };
  for (const ex of L.extraSlots) if (hitRect(x, y, ex, 2)) return { type: 'extra', item: ex };
  if (hitRect(x, y, L.wrapper, 4)) return { type: 'wrapper' };
  if (hitRect(x, y, L.bunSpot, 4)) return { type: 'bunSpot' };
  if (hitRect(x, y, L.meatZone, 4)) return { type: 'meatZone' };
  if (y >= L.eaveY && y <= L.streetH) return { type: 'windowArea' };
  return null;
}

function actionToggleCartLight() {
  const L = renderer.layout;
  const on = state.toggleCartLight();
  sound.playSwitchClick();
  particles.spawnPopup(L.lightSwitch.x + 42, L.lightSwitch.y + 18, on ? '💡 ON' : '💡 OFF', on ? '#fde047' : '#cbd5e1', 12);
}

function actionDrizzleOil() {
  const L = renderer.layout;
  state.oilDrizzleAnim = 1.0;
  sound.playSizzleBoost(1.0);
  particles.spawnSizzleSparks(L.meatZone.cx, L.meatZone.cy, 12);
  particles.spawnSteam(L.meatZone.cx, L.meatZone.cy - 6, 5, 1.0, 0.28);
}

function actionAddProteinBatch(kind) {
  const L = renderer.layout;
  const maxCap = state.getMaxBatchCapacity();
  const stockKey = kind === 'beef' ? 'beef' : 'chicken';
  if (state.batch.portions >= maxCap) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, `Penuh (${maxCap}p)`, '#fde047', 12);
    return;
  }
  if (state.save.stock[stockKey] <= 0) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, `${kind === 'beef' ? 'Sapi' : 'Ayam'} habis!`, '#fca5a5', 13);
    sound.playError();
    return;
  }

  const addQty = Math.min(state.getBatchAddSize(), state.save.stock[stockKey], maxCap - state.batch.portions);
  state.save.stock[stockKey] -= addQty;

  if (state.batch.portions === 0) {
    state.batch.hasBeef = kind === 'beef';
    state.batch.hasChicken = kind === 'chicken';
    state.batch.portions = addQty;
    state.batch.chopProgress = 0;
    state.batch.chopCount = 0;
    state.batch.seasonings = [];
  } else {
    if (kind === 'beef') state.batch.hasBeef = true;
    if (kind === 'chicken') state.batch.hasChicken = true;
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
  particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 14, `+${addQty}p ${kind === 'beef' ? 'Sapi' : 'Ayam'}`, '#86efac', 13);
}

function actionDualChopMeat() {
  const L = renderer.layout;
  const b = state.batch;
  if (b.portions <= 0) {
    if (state.save.stock.beef > 0) actionAddProteinBatch('beef');
    else actionAddProteinBatch('chicken');
    return;
  }

  const cleaverLvl = state.save.upgrades.cleaver || 1;
  const hungerMult = state.save.hunger < 20 ? 0.72 : 1.0;
  const stepGain = (14 + (cleaverLvl - 1) * 5) * hungerMult;
  b.chopProgress = Math.min(100, b.chopProgress + stepGain);
  b.chopCount++;
  chopHandToggle = 1 - chopHandToggle;
  state.screenShake = 1.0;
  state.save.hunger = Math.max(0, state.save.hunger - 0.14);

  hands.trigger('dualChop', { side: chopHandToggle });
  sound.playDualCleaverChop(chopHandToggle, b.chopCount);

  const burstColors = b.hasChicken && !b.hasBeef ? ['#c97830', '#f0c486', '#8c4716'] : ['#762913', '#bd5728', '#e6be8f'];
  if (b.seasonings.includes('cabai_rawit')) burstColors.push('#22c55e', '#ef4444');
  if (b.seasonings.includes('telur_ayam')) burstColors.push('#fde047', '#fef3c7');
  if (b.seasonings.includes('cumi_segar')) burstColors.push('#f6efe6', '#b85c74');
  if (b.seasonings.includes('tahu_potong')) burstColors.push('#d9933b', '#f8f0dc');

  particles.spawnChopBurst(L.meatZone.cx, L.meatZone.cy, burstColors, 11);
  if (b.chopProgress >= 100 && b.chopProgress - stepGain < 100) {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 22, `✓ ${b.portions}p Siap`, '#86efac', 14);
  }
}

function actionAddSeasoning(item, isExtra = false) {
  const L = renderer.layout;
  const stockKey = item.stockKey;
  if ((state.save.stock[stockKey] || 0) <= 0) {
    particles.spawnPopup(item.cx, item.cy, 'Stok habis!', '#fca5a5', 12);
    sound.playError();
    return;
  }

  // Telur, Cumi & Tahu can be cooked & chopped right into the sizzling batch OR added to bun!
  if (isExtra) {
    if (state.batch.portions > 0) {
      state.save.stock[stockKey]--;
      if (!state.batch.seasonings.includes(item.id)) state.batch.seasonings.push(item.id);
      sound.playSizzleBoost(0.9);
      hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.meatZone.cx, dy: L.meatZone.cy, tool: 'tongs', color: item.color });
      particles.spawnChopBurst(L.meatZone.cx, L.meatZone.cy, [item.color, item.accent], 10);
      particles.spawnPopup(L.meatZone.cx, L.meatZone.cy - 20, `+${item.short}`, '#fde047', 13);
      return;
    } else if (state.assembly.stage === 'sliced' || state.assembly.stage === 'stuffed') {
      state.save.stock[stockKey]--;
      if (!state.assembly.extras.includes(item.id)) state.assembly.extras.push(item.id);
      sound.playSizzleBoost(0.7);
      hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.bunSpot.cx, dy: L.bunSpot.cy, tool: 'tongs', color: item.color });
      particles.spawnChopBurst(L.bunSpot.cx, L.bunSpot.cy, [item.color, item.accent], 8);
      return;
    } else {
      particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Taruh +Sapi/+Ayam dulu', '#fde047', 12);
      sound.playError();
      return;
    }
  }

  if (state.batch.portions <= 0 && state.assembly.stage !== 'stuffed') {
    particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Taruh +Sapi/+Ayam dulu', '#fde047', 12);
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
  if (item.kind === 'liquid') { tool = 'ladle'; sound.playLiquidPour(); particles.spawnSplash(destX, destY, item.accent || item.color, false, 14); }
  else if (item.kind === 'powder') { tool = 'shaker'; sound.playSpiceSprinkle(); particles.spawnSplash(destX, destY, item.accent || item.color, true, 15); }
  else { sound.playVeggieGrab(); particles.spawnChopBurst(destX, destY, [item.color, item.accent], 9); }

  hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: destX, dy: destY, tool, color: item.color });
}

function actionPickupBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'none') return;
  if (state.save.stock.buns <= 0) { particles.spawnPopup(L.bunWarmZone.cx, L.bunWarmZone.cy, 'Roti habis!', '#fca5a5', 12); sound.playError(); return; }
  if (state.grill.readyBuns <= 0) return;

  state.grill.readyBuns--;
  state.save.stock.buns--;
  state.assembly.stage = 'whole';
  hands.trigger('grabBun');
  sound.playBunPickup();
  if (state.griddle.bunTemp >= 60) particles.spawnSteam(L.bunSpot.cx, L.bunSpot.cy, 3, 0.85);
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
  const a = state.assembly, b = state.batch;
  if (a.stage === 'whole') { actionSliceBun(); return; }
  if (a.stage !== 'sliced') return;
  if (b.portions <= 0) { particles.spawnPopup(L.meatZone.cx, L.meatZone.cy, 'Cincang dulu!', '#fde047', 12); sound.playError(); return; }

  b.portions--;
  a.hasBeef = b.hasBeef;
  a.hasChicken = b.hasChicken;
  a.chopQuality = b.chopProgress;
  a.serveTemp = Math.round((b.temp * 0.65) + (state.griddle.bunTemp * 0.35));
  a.seasonings = [...b.seasonings];
  a.stage = 'stuffed';

  if (b.portions <= 0) { b.hasBeef = false; b.hasChicken = false; b.chopProgress = 0; b.chopCount = 0; b.seasonings = []; }
  hands.trigger('stuffBun');
  sound.playStuffBun();
  if (a.serveTemp >= 60) particles.spawnSteam(L.bunSpot.cx, L.bunSpot.cy - 6, 5, 0.95, 0.28);
}

function actionWrapBun() {
  const L = renderer.layout;
  if (state.assembly.stage !== 'stuffed') return;
  if (state.save.stock.wrappers <= 0) { particles.spawnPopup(L.wrapper.cx, L.wrapper.cy, 'Kertas habis!', '#fca5a5', 12); sound.playError(); return; }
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

  if (state.glass.pos < 0.82) { state.glass.target = 1.0; state.glass.autoReturn = true; sound.playGlassSlide(true); }
  state.assembly.stage = 'delivering';
  state.assembly.deliverAnim = 0;
  state.assembly.deliverTargetCustomerId = front.id;

  hands.trigger('deliverToBag', { bagX: front.visualX * L.w, bagY: L.streetH - 8 });
  setTimeout(() => { if (state.mode === 'playing') sound.playPlasticBag(); }, 180);
}

function actionSetFlame(level) {
  const L = renderer.layout;
  if (!state.setFlameLevel(level)) { sound.playError(); particles.spawnPopup(L.lpgTank.cx + 15, L.lpgTank.y - 10, 'LPG habis!', '#fca5a5', 12); return; }
  sound.playStoveKnob(level);
}

function actionTapLpgTank() {
  const L = renderer.layout;
  if (state.save.lpgPercent > 30) return;
  if (state.swapLpgTank()) { sound.playStoveKnob(2); particles.spawnPopup(L.lpgTank.cx + 10, L.lpgTank.y - 12, 'LPG 100%', '#86efac', 13); }
  else { sound.playError(); particles.spawnPopup(L.lpgTank.cx + 15, L.lpgTank.y - 12, 'Beli LPG di 🛒', '#fca5a5', 12); }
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

// ==================== POINTER INPUT ====================
function getCanvasPos(e) { const r = canvas.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'playing') return;
  sound.init(); requestScreenWakeLock();
  const pos = getCanvasPos(e);
  pointer.down = true; pointer.startX = pos.x; pointer.startY = pos.y;
  pointer.startZone = detectZone(pos.x, pos.y); pointer.swipeConsumed = false;
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointer.down || state.mode !== 'playing' || pointer.swipeConsumed) return;
  const pos = getCanvasPos(e), dx = pos.x - pointer.startX, dy = pos.y - pointer.startY;

  if (pointer.startZone?.type === 'bunSpot' && state.assembly.stage === 'whole' && Math.abs(dx) > 24) { pointer.swipeConsumed = true; actionSliceBun(); return; }
  if (pointer.startZone?.type === 'meatZone' && state.assembly.stage === 'sliced' && state.batch.portions > 0 && dy > 32) { pointer.swipeConsumed = true; actionScoopBatchIntoBun(); return; }
  if (pointer.startZone?.type === 'bunSpot' && state.assembly.stage === 'wrapped' && dy < -36) { pointer.swipeConsumed = true; actionDeliverToBag(); return; }
  if ((pointer.startZone?.type === 'windowArea' || pointer.startZone?.type === 'glassBtn') && Math.abs(dx) > 36) {
    pointer.swipeConsumed = true;
    const opening = dx > 0;
    state.glass.userTarget = opening ? (state.glass.userTarget < 0.15 ? 0.32 : 1.0) : (state.glass.userTarget > 0.6 ? 0.32 : 0.0);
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
    case 'lightSwitch': actionToggleCartLight(); break;
    case 'glassBtn': actionCycleGlass(); break;
    case 'wallet': openWalletModal(); break;
    case 'oilBottles': actionDrizzleOil(); break;
    case 'bag': if (state.assembly.stage === 'wrapped') actionDeliverToBag(); break;
    case 'tray': actionAddSeasoning(zone.item, false); break;
    case 'extra': actionAddSeasoning(zone.item, true); break;
    case 'addBeef': actionAddProteinBatch('beef'); break;
    case 'addChicken': actionAddProteinBatch('chicken'); break;
    case 'trashBtn': actionDiscardBun(); break;
    case 'meatZone': actionDualChopMeat(); break;
    case 'bunWarmZone': actionPickupBun(); break;
    case 'wrapper': actionWrapBun(); break;
    case 'bunSpot':
      if (state.assembly.stage === 'none') actionPickupBun();
      else if (state.assembly.stage === 'whole') actionSliceBun();
      else if (state.assembly.stage === 'sliced') actionScoopBatchIntoBun();
      else if (state.assembly.stage === 'stuffed') actionWrapBun();
      else if (state.assembly.stage === 'wrapped') actionDeliverToBag();
      break;
    case 'flameBtn': actionSetFlame(zone.level); break;
    case 'lpgTank': actionTapLpgTank(); break;
  }
});

// ==================== MODALS: FREE OPEN HOURS, SHOP, LAPAK, RUMAH/HP, CLOSE STORE ====================
function openPrepPhase(resetToDayOne = false) {
  sound.init(); requestScreenWakeLock();
  startOverlay.classList.add('hidden');
  eodModal.classList.add('hidden');
  shopModal.classList.add('hidden');
  eatModal.classList.add('hidden');
  walletModal.classList.add('hidden');
  closeStoreModal.classList.add('hidden');
  hudBar.classList.add('hidden');

  if (resetToDayOne) state.resetAll();
  else state.enterPrepPhase();

  prepModal.classList.remove('hidden');
  renderPrepModal();

  if (state.save.homeKwh <= 3.0) {
    sound.playTokenBeep();
    showToast('⚡ Token listrik rumah hampir habis!');
  }
}

function renderPrepModal() {
  prepDaySpan.textContent = state.save.day;
  prepCashSpan.textContent = formatRp(state.save.cash);
  prepDanaSpan.textContent = formatRp(state.save.dana);

  const hh = `${String(state.save.openHourPref).padStart(2, '0')}.00`;
  prepOpenHourLabel.textContent = `${hh} WIB`;
  btnOpenHourTxt.textContent = hh;

  const doneCount = [state.prepTasks.veggies, state.prepTasks.broth, state.prepTasks.chili].filter(Boolean).length;
  prepStatusBadge.textContent = doneCount === 3 ? '✓ Siap' : `${doneCount}/3`;
  prepStatusBadge.classList.toggle('done', doneCount === 3);

  prepVeggiesBtn.classList.toggle('done', state.prepTasks.veggies);
  prepVeggiesBtn.textContent = state.prepTasks.veggies ? '✓ Sayur Siap' : '🔪 Iris Sayur';
  prepBrothBtn.classList.toggle('done', state.prepTasks.broth);
  prepBrothBtn.textContent = state.prepTasks.broth ? '✓ Kaldu Siap' : '🍲 Rebus Kaldu';
  prepChiliBtn.classList.toggle('done', state.prepTasks.chili);
  prepChiliBtn.textContent = state.prepTasks.chili ? '✓ Sambal Siap' : '🌶️ Racik Sambal';

  renderShopTabInto(prepShopContent, currentPrepTab, () => renderPrepModal(), true);
}

btnHourMinus.addEventListener('click', () => { state.setOpenHour(state.save.openHourPref - 1); sound.playBunPickup(); renderPrepModal(); });
btnHourPlus.addEventListener('click', () => { state.setOpenHour(state.save.openHourPref + 1); sound.playBunPickup(); renderPrepModal(); });
prepVeggiesBtn.addEventListener('click', () => { sound.init(); state.prepTasks.veggies = true; sound.playDualCleaverChop(0, 1); setTimeout(() => sound.playDualCleaverChop(1, 2), 95); renderPrepModal(); });
prepBrothBtn.addEventListener('click', () => { sound.init(); state.prepTasks.broth = true; sound.playLiquidPour(); renderPrepModal(); });
prepChiliBtn.addEventListener('click', () => { sound.init(); state.prepTasks.chili = true; sound.playSpiceSprinkle(); sound.playSizzleBoost(0.7); renderPrepModal(); });

prepTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentPrepTab = btn.dataset.tab;
    prepTabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderPrepModal();
  });
});

btnPrepRestockAll.addEventListener('click', () => {
  const count = state.restockAllNeeded();
  if (count > 0) { sound.playUpgrade(); showToast(`📦 ${count} paket dibeli`); }
  else sound.playError();
  renderPrepModal();
});

btnOpenCart.addEventListener('click', () => {
  sound.init(); requestScreenWakeLock();
  prepModal.classList.add('hidden');
  hudBar.classList.remove('hidden');
  state.openCartShift();
  updateHud();
});

btnStartPlay.addEventListener('click', () => openPrepPhase(true));
btnContinuePlay.addEventListener('click', () => openPrepPhase(false));

function renderShopTabInto(container, tabName, onRefresh, isPrepPhase) {
  container.innerHTML = '';
  const totalWallet = state.getTotalMoney();

  if (tabName === 'restock') {
    if ((state.getActiveVehicleObj().marketDiscount || 0) > 0) {
      const b = document.createElement('div');
      b.className = 'shop-item';
      b.style.borderColor = 'rgba(105,224,131,0.5)';
      b.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">🏍️ Diskon Pasar Induk RX-King (-15%) Aktif!</div><div class="shop-item-desc">Semua bahan & LPG otomatis lebih murah & gratis ongkos angkot</div></div>`;
      container.appendChild(b);
    }
    STOCK_ITEMS.forEach((item) => {
      const maxCap = state.getStockMax(item);
      const qty = state.save.stock[item.id] || 0;
      const pct = Math.min(100, Math.round((qty / maxCap) * 100));
      const cost = state.getDiscountedStockCost(item.packCost);
      const full = qty >= maxCap;
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${item.icon} ${item.name} <span class="gold-text">(${qty}/${maxCap})</span></div>
          <div class="shop-item-desc">${item.desc}</div>
          <div class="stock-bar-wrap"><div class="stock-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="shop-buy-btn" ${full || totalWallet < cost ? 'disabled' : ''}>
          ${full ? 'Penuh' : `+${item.packQty} • ${formatRp(cost)}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyStock(item.id)) { sound.playPayment(false, true); onRefresh(); updateHud(); }
      });
      container.appendChild(card);
    });
  } else if (tabName === 'lapak_motor') {
    const ownsRx = state.save.ownedVehicles.includes('rxking');
    // 1. Sewa Lapak (Harian & Kontrak Mingguan Hemat!)
    if (isPrepPhase) {
      LOCATIONS.forEach((loc) => {
        const locked = loc.requiresVehicle && !ownsRx;
        const active = state.save.activeLocation === loc.id;
        const hasContract = state.save.lapakContract.locationId === loc.id && state.save.lapakContract.daysLeft > 0;
        const lc = document.createElement('div');
        lc.className = 'shop-item';
        lc.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-title">📍 ${loc.name} ${hasContract ? `<span class="green-text">(Kontrak ${state.save.lapakContract.daysLeft}hr)</span>` : ''}</div>
            <div class="shop-item-desc">${loc.desc}${loc.dailyFee ? ` • Harian ${formatRp(loc.dailyFee)}` : ''}</div>
          </div>
          <div style="display:flex; flex-direction:column; gap:4px;">
            <button class="shop-buy-btn btn-pick-loc ${active ? 'owned' : ''}" ${locked || active ? 'disabled' : ''}>
              ${active ? 'Dipilih ✓' : locked ? 'Butuh RX-King' : 'Pilih'}
            </button>
            ${loc.weeklyFee > 0 && !locked && !hasContract ? `<button class="shop-buy-btn btn-week-loc" ${totalWallet < loc.weeklyFee ? 'disabled' : ''}>7Hr ${formatRp(loc.weeklyFee)}</button>` : ''}
          </div>
        `;
        lc.querySelector('.btn-pick-loc').addEventListener('click', () => {
          if (!locked) { state.save.activeLocation = loc.id; state.persist(); sound.playBunPickup(); onRefresh(); }
        });
        const wkBtn = lc.querySelector('.btn-week-loc');
        if (wkBtn) {
          wkBtn.addEventListener('click', () => {
            if (state.rentWeeklyLapak(loc.id)) { sound.playUpgrade(); showToast(`📍 Kontrak 7 hari ${loc.name} aktif!`); onRefresh(); updateHud(); }
          });
        }
        container.appendChild(lc);
      });
    }

    // 2. Yamaha RX-King 135 (Real Sprite!) + SPBU Bensin + Oli
    const rx = VEHICLES.find((v) => v.id === 'rxking');
    const rxCard = document.createElement('div');
    rxCard.className = 'shop-item';
    rxCard.innerHTML = `
      <img src="./img/kendaraan/rxking.webp" alt="Yamaha RX-King" class="veh-preview-img" />
      <div class="shop-item-info">
        <div class="shop-item-title">${rx.name}</div>
        <div class="shop-item-desc">${rx.desc}</div>
      </div>
      <button class="shop-buy-btn ${ownsRx ? 'owned' : ''}" ${ownsRx || totalWallet < rx.price ? 'disabled' : ''}>
        ${ownsRx ? 'Dimiliki ✓' : formatRp(rx.price)}
      </button>
    `;
    rxCard.querySelector('button').addEventListener('click', () => {
      if (state.buyVehicle('rxking')) { sound.playUpgrade(); showToast('🏍️ Yamaha RX-King 135 terparkir!'); onRefresh(); updateHud(); }
    });
    container.appendChild(rxCard);

    if (ownsRx) {
      const stc = document.createElement('div');
      stc.className = 'shop-item';
      stc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">⛽ Bensin ${Math.round(state.save.fuelPct)}% • 🛢️ Oli ${Math.round(state.save.oilPct)}%</div>
          <div class="shop-item-desc">Rawat RX-King biar bensin tetap irit</div>
        </div>
        <button class="shop-buy-btn" ${state.save.oilPct >= 95 || totalWallet < 45000 ? 'disabled' : ''}>Oli ${formatRp(45000)}</button>
      `;
      stc.querySelector('button').addEventListener('click', () => { if (state.serviceEngineOil()) { sound.playUpgrade(); onRefresh(); updateHud(); } });
      container.appendChild(stc);

      FUEL_OPTIONS.forEach((fl) => {
        const fc = document.createElement('div');
        fc.className = 'shop-item';
        fc.innerHTML = `
          <div class="shop-item-info"><div class="shop-item-title">⛽ SPBU ${fl.name}</div><div class="shop-item-desc">${fl.desc}</div></div>
          <button class="shop-buy-btn" ${state.save.fuelPct >= 99 || totalWallet < fl.price ? 'disabled' : ''}>${state.save.fuelPct >= 99 ? 'Penuh' : formatRp(fl.price)}</button>
        `;
        fc.querySelector('button').addEventListener('click', () => { if (state.buyFuel(fl.id)) { sound.playLiquidPour(); onRefresh(); updateHud(); } });
        container.appendChild(fc);
      });

      const rc = document.createElement('div');
      rc.className = 'shop-item';
      rc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">🧥 Jas Hujan</div><div class="shop-item-desc">Anti capek saat belanja hujan</div></div>
        <button class="shop-buy-btn ${state.save.hasRaincoat ? 'owned' : ''}" ${state.save.hasRaincoat || totalWallet < 35000 ? 'disabled' : ''}>${state.save.hasRaincoat ? 'Punya ✓' : formatRp(35000)}</button>
      `;
      rc.querySelector('button').addEventListener('click', () => { if (state.buyRaincoat()) { sound.playUpgrade(); onRefresh(); updateHud(); } });
      container.appendChild(rc);
    }
  } else if (tabName === 'aset') {
    // 1. Token Listrik Rumah (kWh)
    const kwhCard = document.createElement('div');
    kwhCard.className = 'shop-item';
    kwhCard.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">⚡ Listrik Rumah: <span class="${state.save.homeKwh <= 3 ? 'red-text' : 'gold-text'}">${state.save.homeKwh.toFixed(1)} kWh</span></div><div class="shop-item-desc">Pakai Saldo DANA untuk isi token listrik</div></div>`;
    container.appendChild(kwhCard);

    TOKEN_OPTIONS.forEach((tok) => {
      const tc = document.createElement('div');
      tc.className = 'shop-item';
      tc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">⚡ ${tok.name}</div><div class="shop-item-desc">+${tok.kwhGain} kWh listrik tempat tinggal</div></div>
        <button class="shop-buy-btn" ${totalWallet < tok.cost ? 'disabled' : ''}>${formatRp(tok.cost)}</button>
      `;
      tc.querySelector('button').addEventListener('click', () => { if (state.buyHomeToken(tok.id)) { sound.playDanaQris(); onRefresh(); updateHud(); } });
      container.appendChild(tc);
    });

    // 2. Beli Rumah / Properti (Tujuan Utama Mengurangi Biaya Sewa Harian!)
    HOMES.forEach((hm) => {
      const owned = state.save.ownedHomes.includes(hm.id);
      const active = state.save.homeId === hm.id;
      const hc = document.createElement('div');
      hc.className = 'shop-item';
      hc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🏠 ${hm.name}</div>
          <div class="shop-item-desc">${hm.desc}</div>
        </div>
        <button class="shop-buy-btn ${active ? 'owned' : ''}" ${active || (!owned && totalWallet < hm.price) ? 'disabled' : ''}>
          ${active ? 'Ditempati ✓' : owned ? 'Pindah' : formatRp(hm.price)}
        </button>
      `;
      hc.querySelector('button').addEventListener('click', () => {
        if (state.buyHome(hm.id)) { sound.playUpgrade(); showToast(`🏠 Pindah ke ${hm.name}!`); onRefresh(); updateHud(); }
      });
      container.appendChild(hc);
    });

    // 3. Beli Handphone (Ramai Ojol & Konten Promosi!)
    PHONES.filter((p) => p.price > 0).forEach((ph) => {
      const owned = state.save.ownedPhones.includes(ph.id);
      const pc = document.createElement('div');
      pc.className = 'shop-item';
      pc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">📱 ${ph.name}</div><div class="shop-item-desc">${ph.desc}</div></div>
        <button class="shop-buy-btn ${owned ? 'owned' : ''}" ${owned || totalWallet < ph.price ? 'disabled' : ''}>${owned ? 'Punya ✓' : formatRp(ph.price)}</button>
      `;
      pc.querySelector('button').addEventListener('click', () => {
        if (state.buyPhone(ph.id)) { sound.playUpgrade(); showToast(`📱 ${ph.name} aktif!`); onRefresh(); updateHud(); }
      });
      container.appendChild(pc);
    });

    // 4. Perabot Rumah (Kulkas 2 Pintu & Springbed/AC)
    HOUSEHOLD_ITEMS.forEach((hi) => {
      const owned = state.save.ownedHousehold.includes(hi.id);
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">${hi.icon} ${hi.name}</div><div class="shop-item-desc">${hi.desc}</div></div>
        <button class="shop-buy-btn ${owned ? 'owned' : ''}" ${owned || totalWallet < hi.price ? 'disabled' : ''}>${owned ? 'Punya ✓' : formatRp(hi.price)}</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyHousehold(hi.id)) { sound.playUpgrade(); onRefresh(); updateHud(); }
      });
      container.appendChild(card);
    });
  } else {
    // Upgrades Dapur & Pernak-Pernik Gerobak
    UPGRADES.forEach((upg) => {
      const lvl = state.save.upgrades[upg.id] || 1;
      const isMax = lvl >= upg.maxLevel;
      const cost = isMax ? 0 : upg.costs[lvl - 1];
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${upg.icon} ${upg.name} <span class="gold-text">Lv.${lvl}/${upg.maxLevel}</span></div>
          <div class="shop-item-desc">${upg.desc}</div>
        </div>
        <button class="shop-buy-btn ${isMax ? 'owned' : ''}" ${isMax || totalWallet < cost ? 'disabled' : ''}>${isMax ? 'MAX ✓' : formatRp(cost)}</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyUpgrade(upg.id)) { sound.playUpgrade(); onRefresh(); updateHud(); }
      });
      container.appendChild(card);
    });
  }
}

// In-Shift Quick Shop
function openInShiftShop() { if (state.mode === 'playing') state.mode = 'paused'; shopModal.classList.remove('hidden'); renderInShiftShop(); }
function renderInShiftShop() {
  shopCashSpan.textContent = formatRp(state.save.cash);
  shopDanaSpan.textContent = formatRp(state.save.dana);
  renderShopTabInto(shopContent, currentShopTab, () => renderInShiftShop(), false);
}
function closeInShiftShop() { shopModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; updateHud(); }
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
btnRestockAll.addEventListener('click', () => { if (state.restockAllNeeded() > 0) sound.playUpgrade(); else sound.playError(); renderInShiftShop(); updateHud(); });

// Eat Modal
function openEatModal() { if (state.mode === 'playing') state.mode = 'paused'; eatModal.classList.remove('hidden'); renderEatModal(); }
function renderEatModal() {
  eatHungerVal.textContent = `${Math.round(state.save.hunger)}%`;
  eatContent.innerHTML = '';
  const totalWallet = state.getTotalMoney();
  MEAL_OPTIONS.forEach((meal) => {
    const mc = document.createElement('div');
    mc.className = 'shop-item';
    mc.innerHTML = `
      <div class="shop-item-info"><div class="shop-item-title">🍽️ ${meal.name} (+${meal.hungerGain}%)</div><div class="shop-item-desc">${meal.desc}</div></div>
      <button class="shop-buy-btn" ${(!meal.usesOwnStock && totalWallet < meal.cost) ? 'disabled' : ''}>${meal.cost === 0 ? 'Makan' : formatRp(meal.cost)}</button>
    `;
    mc.querySelector('button').addEventListener('click', () => {
      const res = state.eatMeal(meal.id);
      if (res.ok) { sound.playEatMeal(); closeEatModal(); showToast(`🍽️ Kenyang ${Math.round(state.save.hunger)}%!`); }
      else { sound.playError(); showToast(res.reason); }
    });
    eatContent.appendChild(mc);
  });
}
function closeEatModal() { eatModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; updateHud(); }
btnEat.addEventListener('click', openEatModal);
btnCloseEat.addEventListener('click', closeEatModal);

// Dual Wallet & DANA Modal
function openWalletModal() { if (state.mode === 'playing') state.mode = 'paused'; walletModal.classList.remove('hidden'); renderWalletModal(); }
function renderWalletModal() {
  walletCashEl.textContent = formatRp(state.save.cash);
  walletDanaEl.textContent = formatRp(state.save.dana);
  btnWithdrawDana.disabled = state.save.dana <= 0;
  walletTxList.innerHTML = '';
  if (!state.transactions.length) {
    walletTxList.innerHTML = '<div style="font-size:12px;color:var(--muted);text-align:center;padding:12px;">Belum ada transaksi hari ini</div>';
    return;
  }
  state.transactions.forEach((tx) => {
    const row = document.createElement('div');
    row.className = 'tx-row';
    const isPlus = tx.amount >= 0;
    const chColor = tx.channel === 'DANA' ? 'dana-text' : 'green-text';
    row.innerHTML = `
      <div class="tx-left"><strong>${tx.note}</strong><span class="tx-time">${tx.time} • ${tx.channel}</span></div>
      <strong class="${isPlus ? chColor : 'red-text'}">${isPlus ? '+' : ''}${formatRp(tx.amount)}</strong>
    `;
    walletTxList.appendChild(row);
  });
}
function closeWalletModal() { walletModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; updateHud(); }
btnWallet.addEventListener('click', openWalletModal);
btnCloseWallet.addEventListener('click', closeWalletModal);
btnWithdrawDana.addEventListener('click', () => {
  if (state.withdrawDanaToCash(state.save.dana)) { sound.playPayment(false, true); renderWalletModal(); updateHud(); }
});

// Manual Close Store Controls (Tutup TIDAK OTOMATIS!)
btnCloseStore.addEventListener('click', () => {
  if (state.mode === 'playing') state.mode = 'paused';
  closeStoreModal.classList.remove('hidden');
});
btnCancelClose.addEventListener('click', () => { closeStoreModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; });
btnCloseAfterQueue.addEventListener('click', () => { closeStoreModal.classList.add('hidden'); state.requestCloseAfterQueue(stateCallbacks); });
btnCloseImmediately.addEventListener('click', () => { closeStoreModal.classList.add('hidden'); state.closeNow(stateCallbacks); });

btnSound.addEventListener('click', () => {
  sound.init();
  state.save.muted = !state.save.muted;
  sound.setMuted(state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
  state.persist();
});

function showEndOfDayModal() {
  const s = state.dayStats;
  const totalSales = s.cashSales + s.danaSales;
  const livingAndRent = s.livingCost + s.homeRentCost + s.foodExpenses;
  const elecAndLapak = Math.round(s.cartElectricCost) + s.transportLapakCost;
  const profit = totalSales - (s.shopExpenses + livingAndRent + elecAndLapak);
  const avgStar = s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : state.save.rating.toFixed(1);

  document.getElementById('eod-subtitle').textContent = `TUTUP TOKO • ${state.getClockText()} WIB`;
  document.getElementById('eod-day').textContent = state.save.day;
  document.getElementById('eod-served').textContent = `${s.served} orang`;
  document.getElementById('eod-ojol').textContent = s.ojolServed;
  document.getElementById('eod-portions').textContent = `${s.portionsSold}p`;
  document.getElementById('eod-rating').textContent = `★ ${avgStar}`;
  document.getElementById('eod-cash-sales').textContent = formatRp(s.cashSales);
  document.getElementById('eod-dana-sales').textContent = formatRp(s.danaSales);
  document.getElementById('eod-shop-exp').textContent = formatRp(s.shopExpenses);
  document.getElementById('eod-living-exp').textContent = formatRp(livingAndRent);
  document.getElementById('eod-elec-exp').textContent = formatRp(elecAndLapak);

  const profitEl = document.getElementById('eod-profit');
  profitEl.textContent = `${profit >= 0 ? '+' : ''}${formatRp(profit)}`;
  profitEl.className = profit >= 0 ? 'green-text' : 'red-text';
  document.getElementById('eod-cash-bal').textContent = formatRp(state.save.cash);
  document.getElementById('eod-dana-bal').textContent = formatRp(state.save.dana);
  eodModal.classList.remove('hidden');
}

btnNextDay.addEventListener('click', () => { state.save.day++; openPrepPhase(false); });
btnHelp.addEventListener('click', () => { if (state.mode === 'playing') state.mode = 'paused'; helpModal.classList.remove('hidden'); });
function closeHelp() { helpModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; }
btnCloseHelp.addEventListener('click', closeHelp);
btnCloseHelp2.addEventListener('click', closeHelp);
btnResetSave.addEventListener('click', () => { helpModal.classList.add('hidden'); openPrepPhase(true); });

const stateCallbacks = {
  onToast: (msg) => showToast(msg),
  onGlassAutoClose: () => sound.playGlassSlide(false),
  onHandoverComplete: (res) => {
    const L = renderer.layout;
    const px = L ? res.customer.visualX * L.w : 180;
    const py = L ? L.streetH * 0.54 : 150;
    if (!res.finishedAll) {
      particles.spawnPopup(px, py, `${res.customer.qtyReceived}/${res.customer.qtyWanted} masuk`, '#fde047', 13);
      return;
    }
    if (res.isQRIS) {
      sound.playDanaQris();
      const label = res.isOjol ? `${res.customer.platform.brand} → DANA +${formatRp(res.paidTotal)}` : `DANA +${formatRp(res.paidTotal)}`;
      particles.spawnPopup(px, py, label, '#7dd3fc', 14);
      showToast(`💙 DANA: ${formatRp(res.paidTotal)} diterima!`, 2200);
    } else {
      sound.playPayment(false, res.isPipingHot);
      particles.spawnPopup(px, py, `Tunai +${formatRp(res.paidTotal)}`, '#86efac', 15);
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
  sound.updateAmbience(state.griddle.temp, state.batch.portions > 0, state.griddle.flameLevel, state.weather === 'rain', state.glass.pos, state.mode === 'playing');

  steamTick += dt;
  if (steamTick >= 0.20) {
    steamTick = 0;
    const hotFactor = Math.max(0, (state.griddle.temp - 55) / 75);
    if (state.batch.portions > 0 && hotFactor > 0.08) {
      particles.spawnSteam(L.meatZone.cx, L.meatZone.cy - 10, 1, 0.95 + hotFactor * 0.35, 0.25 * hotFactor);
      if (hotFactor > 0.45 && Math.random() < 0.45) particles.spawnSizzleSparks(L.meatZone.cx, L.meatZone.cy, 1);
    }
    if (state.grill.readyBuns > 0 && state.griddle.bunTemp > 58 && Math.random() < 0.45) {
      particles.spawnSteam(L.bunWarmZone.cx, L.bunWarmZone.cy - 6, 1, 0.72, 0.16 * hotFactor);
    }
  }

  renderer.render(ctx, viewW, viewH, state, particles, hands, dt);
  if (state.mode === 'playing') updateHud();
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
