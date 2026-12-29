// Main Game Controller v6:
// - 100% Real-Time WIB Clock, Calendar & Live Weather (Open-Meteo + Offline Fallback)
// - Automatic Calendar Events: New Year 2027 (Fireworks + Crowd!), Ramadhan, Jumat Berkah, Malam Minggu, Tanggal Muda
// - Display Food Warming Rack on Hot Aluminum Griddle (Kuotie, Martabak Mini, Sosis/Bakso Bakar, Es Teh) + Custom Pricing
// - 1 Employee with Customizable Salary vs UMR 2026 (Assists Online & Runs Real-Time Offline Sales while Logged Out!)
// - All 6 Upgrades Expanded to Level 10 (NO cleaver speed upgrade — manual dual-chop stays crisp & tactile!)
// - Real-Life Economy: Ojol 18% Commission, Daily Fluctuating Market Prices, Spoilage vs Freezer Lv1-10, Data Quota, Hygiene, Health/Medicine

import {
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
  PROMO_CAMPAIGNS,
  SECRET_RECIPES,
  PACKAGING_TIERS,
  DAILY_MISSIONS,
  KUR_LOANS,
  KAMPUNG_GIFTS,
  formatRp,
  formatRpShort,
  formatHudRp
} from './config.js';
import { sound } from './audio.js';
import { sprites } from './sprites.js';
import { ParticleSystem } from './particles.js';
import { FirstPersonHands } from './hands.js';
import { GameState } from './state.js';
import { GameRenderer } from './renderer.js';
import { searchCatalog, loadRegionData, renderWorldMapCanvas, haversineKm } from './world_map.js';
import { resolveStreetBiome } from './world_biomes.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

const hudBar = document.getElementById('hud-bar');
const appShell = document.getElementById('app-shell');
const safeBottomProbe = document.getElementById('safe-bottom-probe');
const hudRealtimePill = document.getElementById('hud-realtime-pill');
const hudDayText = document.getElementById('hud-day-text');
const hudClockText = document.getElementById('hud-clock-text');
const hudWeatherIcon = document.getElementById('hud-weather-icon');
const hudTempText = document.getElementById('hud-temp-text');
const hudEatIcon = document.getElementById('hud-eat-icon');
const hudHungerText = document.getElementById('hud-hunger-text');
const hudCashText = document.getElementById('hud-cash-text');
const hudDanaText = document.getElementById('hud-dana-text');
const shopBadge = document.getElementById('shop-badge');
const eventBanner = document.getElementById('event-banner');
const eventToast = document.getElementById('event-toast');
const eventModal = document.getElementById('event-modal');
const eventModalSub = document.getElementById('event-modal-sub');
const eventModalContent = document.getElementById('event-modal-content');
const btnCloseEvent = document.getElementById('btn-close-event');

const btnEat = document.getElementById('btn-eat');
const btnWallet = document.getElementById('btn-wallet');
const btnWalletDana = document.getElementById('btn-wallet-dana');
const btnMap = document.getElementById('btn-map');
const btnEmpire = document.getElementById('btn-empire');
const btnShop = document.getElementById('btn-shop');
const btnCloseStore = document.getElementById('btn-close-store');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');

const startOverlay = document.getElementById('start-overlay');
const startRtInfo = document.getElementById('start-rt-info');
const btnStartPlay = document.getElementById('btn-start-play');
const btnContinuePlay = document.getElementById('btn-continue-play');
const continueMoneySpan = document.getElementById('continue-money');

// Prep Modal
const prepModal = document.getElementById('prep-modal');
const prepDateTitle = document.getElementById('prep-date-title');
const prepCashSpan = document.getElementById('prep-cash');
const prepDanaSpan = document.getElementById('prep-dana');
const prepStatusBadge = document.getElementById('prep-status-badge');
const prepRtClock = document.getElementById('prep-rt-clock');
const prepRtWeather = document.getElementById('prep-rt-weather');
const prepCityLabel = document.getElementById('prep-city-label');
const btnHourMinus = document.getElementById('btn-hour-minus');
const btnHourPlus = document.getElementById('btn-hour-plus');
const btnPrepWorldmap = document.getElementById('btn-prep-worldmap');
const btnPrepEmpire = document.getElementById('btn-prep-empire');
const prepEventStrip = document.getElementById('prep-event-strip');

// Business Empire, Bank/Gold & Reviews Modal
const empireModal = document.getElementById('empire-modal');
const empireSub = document.getElementById('empire-sub');
const empireContent = document.getElementById('empire-content');
const btnCloseEmpire = document.getElementById('btn-close-empire');
const empTabBtns = document.querySelectorAll('.emp-tab-btn');

// World Map Modal (451+ Regions from the-driver-2!)
const worldMapModal = document.getElementById('world-map-modal');
const worldActiveSub = document.getElementById('world-active-sub');
const worldMapCanvas = document.getElementById('world-map-canvas');
const btnCloseWorld = document.getElementById('btn-close-world');
const btnWmId = document.getElementById('btn-wm-id');
const btnWmIntl = document.getElementById('btn-wm-intl');
const btnWmPasar = document.getElementById('btn-wm-pasar');
const worldSearchInput = document.getElementById('world-search-input');
const btnWmBack = document.getElementById('btn-wm-back');
const worldListContent = document.getElementById('world-list-content');
const btnOpenHourTxt = document.getElementById('btn-open-hour-txt');
const prepVeggiesBtn = document.getElementById('prep-veggies');
const prepBrothBtn = document.getElementById('prep-broth');
const prepChiliBtn = document.getElementById('prep-chili');
const prepShopContent = document.getElementById('prep-shop-content');
const prepTabBtns = document.querySelectorAll('.prep-tab-btn');
const btnPrepRestockAll = document.getElementById('btn-prep-restock-all');
const btnOpenCartCook = document.getElementById('btn-open-cart-cook');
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

// Offline Report Modal
const offlineReportModal = document.getElementById('offline-report-modal');
const offEmpName = document.getElementById('off-emp-name');
const offlineReportBody = document.getElementById('offline-report-body');
const btnCloseOfflineReport = document.getElementById('btn-close-offline-report');

// Eat, Wallet, Close Store, EOD & Help
const eatModal = document.getElementById('eat-modal');
const eatHungerVal = document.getElementById('eat-hunger-val');
const eatHealthVal = document.getElementById('eat-health-val');
const eatContent = document.getElementById('eat-content');
const btnCloseEat = document.getElementById('btn-close-eat');

const walletModal = document.getElementById('wallet-modal');
const walletFeeNote = document.getElementById('wallet-fee-note');
const walletCashEl = document.getElementById('wallet-cash');
const walletDanaEl = document.getElementById('wallet-dana');
const walletTxList = document.getElementById('wallet-tx-list');
const btnCloseWallet = document.getElementById('btn-close-wallet');
const btnWithdrawDana = document.getElementById('btn-withdraw-dana');
const btnWd100 = document.getElementById('btn-wd-100');
const btnWd500 = document.getElementById('btn-wd-500');
const btnWd1m = document.getElementById('btn-wd-1m');
const btnDep500 = document.getElementById('btn-dep-500');

const closeStoreModal = document.getElementById('close-store-modal');
const btnTogglePrepClose = document.getElementById('btn-toggle-prep-close');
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
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    requestScreenWakeLock();
    // Returning from background/sleep -> process any offline employee sales!
    if (state.mode === 'playing' || state.mode === 'prep') {
      const rep = state.processOfflineEmployeeShift();
      if (rep) showOfflineReportModal(rep);
    }
  } else {
    state.persist();
  }
});
window.addEventListener('beforeunload', () => state.persist());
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
let draftHireSalary = state.getUmr2026();
let worldFilterMode = 'id'; // id | intl
let selectedWorldRegion = null;
let loadedRegionSpots = [];
let worldReturnMode = 'playing';
let currentEmpireTab = 'branches';
let empireReturnMode = 'playing';

const pointer = { down: false, startX: 0, startY: 0, startZone: null, swipeConsumed: false };

function syncHudClearance() {
  if (!hudBar || hudBar.classList.contains('hidden')) return;
  const shellRect = canvas.parentElement.getBoundingClientRect();
  const hudRect = hudBar.getBoundingClientRect();
  const clearPx = Math.max(58, Math.round(hudRect.bottom - shellRect.top + 4));
  if (Math.abs((renderer.safeTop || 64) - clearPx) > 1) {
    renderer.setSafeTop(clearPx);
    renderer.computeLayout(viewW, viewH);
  }
}

if (typeof ResizeObserver !== 'undefined' && hudBar) {
  new ResizeObserver(() => syncHudClearance()).observe(hudBar);
}

function resizeCanvas() {
  // Lock #app-shell height strictly to real visible viewport (prevents bottom bar from hiding under Chrome/Safari URL or gesture bars!)
  if (appShell) {
    const vvH = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const realH = Math.max(460, Math.floor(Math.min(window.innerHeight || vvH, vvH)));
    appShell.style.height = `${realH}px`;
  }
  const safeBot = safeBottomProbe ? Math.round(safeBottomProbe.getBoundingClientRect().height || 0) : 0;
  renderer.setSafeBottom(safeBot);
  const rect = canvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewW = Math.max(300, Math.round(rect.width));
  viewH = Math.max(460, Math.round(rect.height));
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  syncHudClearance();
  renderer.computeLayout(viewW, viewH);
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 180));
if (window.visualViewport) window.visualViewport.addEventListener('resize', resizeCanvas);
resizeCanvas();
sprites.init();
state.syncLiveWeather(true).then(() => {
  syncStartOverlay();
  if (state.mode === 'playing') updateHud();
  if (state.mode === 'prep') renderPrepModal();
});

function syncStartOverlay() {
  state.refreshRealTime();
  const ev = state.rt.events.primary;
  const evLine = ev ? `<br/><strong style="color:#fde047;">${ev.icon} ${ev.title}</strong>` : '';
  startRtInfo.innerHTML = `
    <strong>📅 ${state.rt.dayName} • ${state.rt.clockText} ${state.rt.tzLabel}</strong> • ${state.liveWeather.icon} ${state.liveWeather.label} ${state.liveWeather.tempC}°C${evLine}<br/>
    Waktu berjalan <strong>1 menit/detik</strong> (Senin–Minggu) dengan cuaca dinamis &amp; <strong>Event Dunia Nyata</strong> aktif otomatis!
  `;
  // Protect player save: if save exists, ONLY show "Lanjut Jualan" so players never accidentally start over!
  if (state.hasSavedProgress) {
    btnContinuePlay.classList.remove('hidden');
    continueMoneySpan.textContent = formatRp(state.getTotalMoney());
    btnStartPlay.classList.add('hidden');
  } else {
    btnContinuePlay.classList.add('hidden');
    btnStartPlay.classList.remove('hidden');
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
  if (hudDayText) hudDayText.textContent = state.rt.dayShort || 'Sen';
  const clk = state.getClockText();
  if (clk !== lastHudClock) {
    hudClockText.textContent = clk;
    lastHudClock = clk;
  }
  hudWeatherIcon.textContent = state.liveWeather.icon;
  hudTempText.textContent = `${state.liveWeather.tempC}°`;

  const hPct = Math.round(state.save.hunger);
  hudEatIcon.textContent = state.save.isSick ? '🤒' : '🍽️';
  hudHungerText.textContent = `${hPct}%`;
  btnEat.classList.toggle('low', hPct < 28 || state.save.isSick);
  if (hudCashText) hudCashText.textContent = formatHudRp(state.save.cash);
  if (hudDanaText) hudDanaText.textContent = formatHudRp(state.save.dana);
  shopBadge.classList.toggle('hidden', !state.hasLowStock());

  const ev = state.rt.events.primary;
  if (ev && state.mode === 'playing') {
    eventBanner.textContent = `${ev.icon} ${ev.title} ▸`;
    eventBanner.classList.remove('hidden');
  } else {
    eventBanner.classList.add('hidden');
  }
  syncHudClearance();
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
  if (hitRect(x, y, L.cleanBtn, 4)) return { type: 'cleanBtn' };
  if (hitRect(x, y, L.oilBottles, 4)) return { type: 'oilBottles' };
  if (hitRect(x, y, L.bagZone, 8)) return { type: 'bag' };
  for (const t of L.trays) if (hitRect(x, y, t, 2)) return { type: 'tray', item: t };
  if (L.storeToggleBtn && hitRect(x, y, L.storeToggleBtn, 3)) return { type: 'storeToggle' };
  if (L.displayBeefRack && hitRect(x, y, L.displayBeefRack, 3)) return { type: 'displayBeef' };
  if (L.displayChickenRack && hitRect(x, y, L.displayChickenRack, 3)) return { type: 'displayChicken' };
  if (L.displayLambRack && hitRect(x, y, L.displayLambRack, 3)) return { type: 'displayLamb' };
  if (hitRect(x, y, L.displayRack, 3)) return { type: 'displayBeef' };
  if (hitRect(x, y, L.lpgTank, 3)) return { type: 'lpgTank' };
  for (const fb of L.flameBtns) if (hitRect(x, y, fb, 3)) return { type: 'flameBtn', level: fb.level };
  if (hitRect(x, y, L.addBeefBtn, 3)) return { type: 'addBeef' };
  if (hitRect(x, y, L.addChickenBtn, 3)) return { type: 'addChicken' };
  if (L.addLambBtn && hitRect(x, y, L.addLambBtn, 3)) return { type: 'addLamb' };
  if (hitRect(x, y, L.trashBtn, 3)) return { type: 'trashBtn' };
  if (hitRect(x, y, L.bunWarmZone, 3)) return { type: 'bunWarmZone' };
  for (const ex of L.extraSlots) if (hitRect(x, y, ex, 2)) return { type: 'extra', item: ex };
  if (hitRect(x, y, L.wrapper, 4)) return { type: 'wrapper' };
  if (hitRect(x, y, L.bunSpot, 4)) return { type: 'bunSpot' };
  if (L.meatZones) {
    for (const pk of ['beef', 'chicken', 'lamb']) {
      if (L.meatZones[pk] && hitRect(x, y, L.meatZones[pk], 3)) return { type: 'meatPan', panKey: pk };
    }
  }
  if (hitRect(x, y, L.meatZone, 4)) return { type: 'meatPan', panKey: 'beef' };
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

function actionCleanGriddle() {
  const L = renderer.layout;
  if (state.cleanGriddle()) {
    sound.playScrapeClean();
    particles.spawnSteam(L.meatZone.cx, L.meatZone.cy, 4, 0.8, 0.22);
    particles.spawnPopup(L.cleanBtn.x + 44, L.cleanBtn.y + 12, `🧹 ${Math.round(state.save.hygiene)}%`, '#5eead4', 12);
  } else {
    particles.spawnPopup(L.cleanBtn.x + 44, L.cleanBtn.y + 12, 'Sudah bersih ✓', '#86efac', 11);
  }
}

// Tap Sapi / Ayam / Kambing section of the 3-section Warm Roujiamo Display Rack!
function actionTapDisplayRack(variant = 'beef') {
  const L = renderer.layout;
  const rack = (L.displayRacks && L.displayRacks[variant]) || L.displayRack;

  if (state.assembly.stage === 'wrapped') {
    const put = state.putWrappedIntoDisplay();
    if (put.ok) {
      sound.playPaperWrap();
      const targetRack = (L.displayRacks && L.displayRacks[put.variant]) || L.displayRack;
      const ic = put.variant === 'lamb' ? '🐐' : put.variant === 'chicken' ? '🍗' : '🥩';
      particles.spawnPopup(targetRack.cx, targetRack.y - 4, `${ic} ${put.count}/${state.getDisplaySlotCap()} • ${formatRpShort(put.price)}`, '#fde047', 11.5);
    } else {
      sound.playError();
      particles.spawnPopup(rack.cx, rack.y - 4, put.reason, '#fca5a5', 11);
    }
    return;
  }

  const slotItems = state.getDisplayItems(variant);
  const front = state.getFrontCustomer();
  if (front && front.qtyReceived < front.qtyWanted && slotItems.length > 0) {
    if (state.glass.pos < 0.72) {
      state.glass.target = 1.0;
      state.glass.autoReturn = true;
      sound.playGlassSlide(true);
      setTimeout(() => {
        if (state.glass.autoReturn) {
          state.glass.target = state.glass.userTarget;
          state.glass.autoReturn = false;
          sound.playGlassSlide(false);
        }
      }, 600);
    }
    const res = state.serveDisplayRoujiamo(stateCallbacks, false, variant);
    if (res.ok) {
      sound.playPlasticBag();
      hands.trigger('deliverToBag', { bagX: front.visualX * L.w, bagY: L.streetH - 8 });
      particles.spawnPopup(rack.cx, rack.y - 4, res.matchedVariant ? `⚡ Pas ${res.label}!` : `⚡ Saji ${res.label}`, res.matchedVariant ? '#86efac' : '#fde047', 12);
      return;
    }
  }

  const vName = variant === 'lamb' ? 'Kambing' : variant === 'chicken' ? 'Ayam' : 'Sapi';
  if (slotItems.length === 0) {
    particles.spawnPopup(rack.cx, rack.y - 4, `Etalase ${vName} kosong`, '#fde047', 11);
  } else {
    particles.spawnPopup(rack.cx, rack.y - 4, `Etalase ${vName}: ${slotItems.length}/${state.getDisplaySlotCap()}`, '#86efac', 11);
  }
}

function actionAddProteinBatch(kind) {
  const L = renderer.layout;
  const panZone = (L.meatZones && L.meatZones[kind]) || L.meatZone;
  const pan = state.batches[kind];
  if (!pan) return;
  state.activeMeat = kind;
  const maxCap = state.getMaxBatchCapacity();
  const labelName = kind === 'lamb' ? 'Kambing' : kind === 'chicken' ? 'Ayam' : 'Sapi';

  if (pan.portions >= maxCap) {
    particles.spawnPopup(panZone.cx, panZone.cy, `Wajan ${labelName} penuh (${maxCap}p)`, '#fde047', 11);
    return;
  }
  if ((state.save.stock[kind] || 0) <= 0) {
    particles.spawnPopup(panZone.cx, panZone.cy, `${labelName} habis! Belanja di 🛒`, '#fca5a5', 12);
    sound.playError();
    return;
  }

  const addQty = Math.min(state.getBatchAddSize(), state.save.stock[kind], maxCap - pan.portions);
  state.save.stock[kind] -= addQty;

  if (pan.portions === 0) {
    pan.meatType = kind;
    pan.hasBeef = kind === 'beef';
    pan.hasChicken = kind === 'chicken';
    pan.hasLamb = kind === 'lamb';
    pan.portions = addQty;
    pan.cookProgress = 0;
    pan.chopProgress = 0;
    pan.chopCount = 0;
    pan.seasonings = [];
  } else {
    const oldQty = pan.portions;
    pan.portions += addQty;
    pan.cookProgress = Math.round((pan.cookProgress * oldQty) / pan.portions);
    pan.chopProgress = Math.max(0, pan.chopProgress * 0.52);
  }

  hands.trigger('addMeatBatch', { panKey: kind });
  if (state.griddle.temp >= 60) {
    sound.playSizzleBoost(1.15);
    particles.spawnSteam(panZone.cx, panZone.cy - 6, 6, 1.0, 0.30);
    particles.spawnSizzleSparks(panZone.cx, panZone.cy, 8);
  } else {
    sound.playBunPickup();
  }
  particles.spawnPopup(panZone.cx, panZone.cy - 12, `+${addQty}p ${labelName}`, '#86efac', 12);
}

// Manual Realistic Dual-Cleaver Chop on one of the 3 separate frying pans (Sapi, Ayam, Kambing!)
function actionDualChopMeat(panKey = null) {
  const L = renderer.layout;
  const key = panKey || state.activeMeat || 'beef';
  state.activeMeat = key;
  const b = state.batches[key];
  const panZone = (L.meatZones && L.meatZones[key]) || L.meatZone;

  if (b.portions <= 0) {
    actionAddProteinBatch(key);
    return;
  }

  // Convenience: if a sliced bun is ready in bunSpot AND this pan is cooked & finely chopped, 1 tap scoops straight in!
  if (state.assembly.stage === 'sliced' && (b.cookProgress || 0) >= 85 && b.chopProgress >= 85) {
    actionScoopBatchIntoBun(key);
    return;
  }

  const fatigueMult = (state.save.hunger < 20 || state.save.isSick) ? 0.72 : 1.0;
  const sizeScale = Math.max(3.6, 8.2 - b.portions * 0.34);
  const stepGain = sizeScale * fatigueMult;
  b.chopProgress = Math.min(100, b.chopProgress + stepGain);
  if (state.griddle.temp >= 72 && b.cookProgress < 100) {
    b.cookProgress = Math.min(100, b.cookProgress + 1.6);
  }
  b.chopCount++;
  chopHandToggle = 1 - chopHandToggle;
  state.screenShake = 1.0;
  state.save.hunger = Math.max(0, state.save.hunger - 0.10);
  state.save.hygiene = Math.max(0, state.save.hygiene - 0.16);

  hands.trigger('dualChop', { side: chopHandToggle, panKey: key });
  sound.playDualCleaverChop(chopHandToggle, b.chopCount);

  const burstColors = key === 'chicken'
    ? ['#c97830', '#f0c486', '#8c4716']
    : key === 'lamb'
      ? ['#5a1e16', '#9c3e24', '#86efac']
      : ['#762913', '#bd5728', '#e6be8f'];
  if (b.seasonings.includes('cabai_rawit')) burstColors.push('#22c55e', '#ef4444');
  if (b.seasonings.includes('telur_ayam')) burstColors.push('#fde047', '#fef3c7');
  if (b.seasonings.includes('keju_leleh')) burstColors.push('#facc15', '#fef08a');
  if (b.seasonings.includes('cumi_segar')) burstColors.push('#f6efe6', '#b85c74');
  if (b.seasonings.includes('tahu_potong')) burstColors.push('#d9933b', '#f8f0dc');

  particles.spawnChopBurst(panZone.cx, panZone.cy, burstColors, 10);
  if (b.chopProgress >= 100 && b.chopProgress - stepGain < 100) {
    const lbl = key === 'lamb' ? 'Kambing' : key === 'chicken' ? 'Ayam' : 'Sapi';
    const msg = b.cookProgress >= 85 ? `✓ ${lbl} ${b.portions}p Siap Isi!` : `🔪 Halus! Tunggu matang (${Math.round(b.cookProgress)}%)`;
    particles.spawnPopup(panZone.cx, panZone.cy - 18, msg, b.cookProgress >= 85 ? '#86efac' : '#fed7aa', 12);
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

  // Find active frying pan with meat (or fallback to any non-empty pan)
  let targetKey = state.activeMeat || 'beef';
  if (state.batches[targetKey].portions <= 0) {
    const found = ['beef', 'chicken', 'lamb'].find((k) => state.batches[k].portions > 0);
    if (found) { targetKey = found; state.activeMeat = found; }
  }
  const pan = state.batches[targetKey];
  const panZone = (L.meatZones && L.meatZones[targetKey]) || L.meatZone;

  if (isExtra) {
    if (pan.portions > 0) {
      state.save.stock[stockKey]--;
      if (!pan.seasonings.includes(item.id)) pan.seasonings.push(item.id);
      sound.playSizzleBoost(0.9);
      hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: panZone.cx, dy: panZone.cy, tool: 'tongs', color: item.color });
      particles.spawnChopBurst(panZone.cx, panZone.cy, [item.color, item.accent], 9);
      particles.spawnPopup(panZone.cx, panZone.cy - 16, `+${item.short}`, '#fde047', 12);
      return;
    } else if (state.assembly.stage === 'sliced' || state.assembly.stage === 'stuffed') {
      state.save.stock[stockKey]--;
      if (!state.assembly.extras.includes(item.id)) state.assembly.extras.push(item.id);
      sound.playSizzleBoost(0.7);
      hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: L.bunSpot.cx, dy: L.bunSpot.cy, tool: 'tongs', color: item.color });
      particles.spawnChopBurst(L.bunSpot.cx, L.bunSpot.cy, [item.color, item.accent], 8);
      return;
    } else {
      particles.spawnPopup(panZone.cx, panZone.cy, 'Taruh daging di wajan dulu', '#fde047', 11);
      sound.playError();
      return;
    }
  }

  if (pan.portions <= 0 && state.assembly.stage !== 'stuffed') {
    particles.spawnPopup(panZone.cx, panZone.cy, 'Taruh daging di wajan dulu', '#fde047', 11);
    sound.playError();
    return;
  }

  state.save.stock[stockKey]--;
  const targetBatch = pan.portions > 0;
  const destX = targetBatch ? panZone.cx : L.bunSpot.cx;
  const destY = targetBatch ? panZone.cy : L.bunSpot.cy;

  if (targetBatch) {
    if (!pan.seasonings.includes(item.id)) pan.seasonings.push(item.id);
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

function actionScoopBatchIntoBun(panKey = null) {
  const L = renderer.layout;
  const a = state.assembly;
  if (a.stage === 'whole') { actionSliceBun(); return; }
  if (a.stage !== 'sliced') return;

  let key = panKey || state.activeMeat || 'beef';
  if (!panKey && state.batches[key].portions <= 0) {
    const readyPan = ['beef', 'chicken', 'lamb'].find((k) => state.batches[k].portions > 0 && (state.batches[k].cookProgress || 0) >= 85 && state.batches[k].chopProgress >= 80);
    const anyPan = readyPan || ['beef', 'chicken', 'lamb'].find((k) => state.batches[k].portions > 0);
    if (anyPan) key = anyPan;
  }
  state.activeMeat = key;
  const b = state.batches[key];
  const panZone = (L.meatZones && L.meatZones[key]) || L.meatZone;

  if (b.portions <= 0) { particles.spawnPopup(panZone.cx, panZone.cy, 'Taruh daging dulu!', '#fde047', 12); sound.playError(); return; }
  if ((b.cookProgress || 0) < 85) {
    particles.spawnPopup(panZone.cx, panZone.cy - 10, `Belum matang (${Math.round(b.cookProgress || 0)}%)!`, '#fed7aa', 11.5);
    sound.playError();
    return;
  }
  if (b.chopProgress < 80) {
    particles.spawnPopup(panZone.cx, panZone.cy - 10, `Cincang lagi (${Math.round(b.chopProgress)}%)!`, '#fde047', 11.5);
    sound.playError();
    return;
  }

  b.portions--;
  a.meatType = key;
  a.hasBeef = key === 'beef';
  a.hasChicken = key === 'chicken';
  a.hasLamb = key === 'lamb';
  a.chopQuality = b.chopProgress;
  a.serveTemp = Math.round((b.temp * 0.65) + (state.griddle.bunTemp * 0.35));
  a.seasonings = [...b.seasonings];
  a.stage = 'stuffed';

  if (b.portions <= 0) {
    state.batches[key] = state._emptyMeatPan(key);
  }
  hands.trigger('stuffBun', { panKey: key });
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
  if (front.qtyWanted <= front.qtyReceived) {
    return;
  }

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
  const L = renderer.layout;
  if (state.assembly.stage !== 'none') {
    state.assembly = state._emptyAssembly();
    sound.playError();
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy, 'Roti dibuang', '#fca5a5', 11);
    return;
  }
  const key = state.activeMeat || 'beef';
  const pan = state.batches[key];
  if (pan && pan.portions > 0) {
    const oldName = key === 'lamb' ? 'Kambing' : key === 'chicken' ? 'Ayam' : 'Sapi';
    const pz = (L.meatZones && L.meatZones[key]) || L.meatZone;
    state.batches[key] = state._emptyMeatPan(key);
    sound.playError();
    particles.spawnPopup(pz.cx, pz.cy, `Wajan ${oldName} dikosongkan`, '#fca5a5', 11);
  }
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
  if (pointer.startZone?.type === 'meatPan' && state.assembly.stage === 'sliced' && state.batches[pointer.startZone.panKey]?.portions > 0 && dy > 28) { pointer.swipeConsumed = true; actionScoopBatchIntoBun(pointer.startZone.panKey); return; }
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
    case 'cleanBtn': actionCleanGriddle(); break;
    case 'oilBottles': actionDrizzleOil(); break;
    case 'storeToggle':
      sound.playSwitchClick();
      state.setStoreOpenMode(!state.storeOpen, stateCallbacks);
      break;
    case 'displayBeef': actionTapDisplayRack('beef'); break;
    case 'displayChicken': actionTapDisplayRack('chicken'); break;
    case 'displayLamb': actionTapDisplayRack('lamb'); break;
    case 'bag': if (state.assembly.stage === 'wrapped') actionDeliverToBag(); break;
    case 'tray': actionAddSeasoning(zone.item, false); break;
    case 'extra': actionAddSeasoning(zone.item, true); break;
    case 'addBeef': actionAddProteinBatch('beef'); break;
    case 'addChicken': actionAddProteinBatch('chicken'); break;
    case 'addLamb': actionAddProteinBatch('lamb'); break;
    case 'trashBtn': actionDiscardBun(); break;
    case 'meatPan': actionDualChopMeat(zone.panKey); break;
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

// ==================== MODALS: REAL-TIME PREP, MENU, STAFF UMR 2026, OFFLINE REPORT, LV10 ====================
function showOfflineReportModal(rep) {
  offEmpName.textContent = rep.employeeName;
  const totalSales = rep.grossCash + rep.grossDana;
  offlineReportBody.innerHTML = `
    <div class="eod-row"><span>Durasi Offline</span><strong>${rep.durationLabel}</strong></div>
    <div class="eod-row"><span>Terjual (Roujiamo • Display)</span><strong>${rep.soldRoujiamo}p • ${rep.soldDisplay}p</strong></div>
    <div class="eod-row"><span>💵 Setoran Tunai</span><strong class="green-text">+${formatRp(rep.grossCash)}</strong></div>
    <div class="eod-row"><span>💙 Masuk DANA (QRIS/Ojol)</span><strong class="dana-text">+${formatRp(rep.grossDana)}</strong></div>
    <div class="eod-row"><span>Potongan Ojol (18%)</span><strong class="red-text">-${formatRp(rep.ojolComm)}</strong></div>
    <div class="eod-row eod-total"><span>Total Pemasukan</span><strong class="green-text">+${formatRp(totalSales)}</strong></div>
    ${rep.stopReason ? `<p style="font-size:11.5px;color:#fde047;margin-top:6px;">📌 ${rep.stopReason}</p>` : ''}
    ${rep.dramaNote ? `<p style="font-size:11.5px;color:#fca5a5;margin-top:6px;">${rep.dramaNote}</p>` : ''}
    ${rep.spoilageNotice ? `<p style="font-size:11.5px;color:#fdba74;margin-top:6px;">🧊 ${rep.spoilageNotice}</p>` : ''}
  `;
  offlineReportModal.classList.remove('hidden');
}

btnCloseOfflineReport.addEventListener('click', () => {
  offlineReportModal.classList.add('hidden');
  state.offlineReport = null;
  if (state.mode === 'prep') renderPrepModal();
  updateHud();
});

function openPrepPhase(resetAll = false) {
  sound.init(); requestScreenWakeLock();
  startOverlay.classList.add('hidden');
  eodModal.classList.add('hidden');
  shopModal.classList.add('hidden');
  eatModal.classList.add('hidden');
  walletModal.classList.add('hidden');
  closeStoreModal.classList.add('hidden');
  hudBar.classList.add('hidden');
  eventBanner.classList.add('hidden');

  let offlineRep = null;
  if (resetAll) {
    state.resetAll();
  } else {
    offlineRep = state.processOfflineEmployeeShift();
    state.enterPrepPhase();
  }

  prepModal.classList.remove('hidden');
  renderPrepModal();

  if (offlineRep) {
    showOfflineReportModal(offlineRep);
  } else if (state.spoilageNotice) {
    showToast(`🧊 ${state.spoilageNotice}`, 3800);
    state.spoilageNotice = null;
  } else if (state.save.homeKwh <= 3.0) {
    sound.playTokenBeep();
    showToast('⚡ Token listrik rumah hampir habis!');
  }
}

function renderPrepModal() {
  state.refreshRealTime();
  const cityLabel = state.save.geo.district || state.save.geo.city || 'Jakarta';
  prepDateTitle.textContent = `🌅 ${state.rt.dayName} • ${cityLabel}`;
  prepCashSpan.textContent = formatRp(state.save.cash);
  prepDanaSpan.textContent = formatRp(state.save.dana);
  prepRtClock.textContent = `${state.rt.dayShort} ${state.rt.clockText} ${state.rt.tzLabel}`;
  prepRtWeather.textContent = `${state.liveWeather.icon} ${state.liveWeather.label} ${state.liveWeather.tempC}°C`;
  if (prepCityLabel) prepCityLabel.textContent = cityLabel.slice(0, 14);
  btnOpenHourTxt.textContent = state.rt.clockText;

  const ev = state.rt.events.primary;
  if (ev) {
    prepEventStrip.textContent = `${ev.icon} ${ev.title} — ${ev.desc}`;
    prepEventStrip.style.cursor = 'pointer';
    prepEventStrip.classList.remove('hidden');
  } else {
    prepEventStrip.classList.add('hidden');
  }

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

prepVeggiesBtn.addEventListener('click', () => { sound.init(); state.prepTasks.veggies = true; sound.playDualCleaverChop(0, 1); setTimeout(() => sound.playDualCleaverChop(1, 2), 95); renderPrepModal(); });
prepBrothBtn.addEventListener('click', () => { sound.init(); state.prepTasks.broth = true; sound.playLiquidPour(); renderPrepModal(); });
prepChiliBtn.addEventListener('click', () => { sound.init(); state.prepTasks.chili = true; sound.playSpiceSprinkle(); sound.playSizzleBoost(0.7); renderPrepModal(); });
if (btnHourMinus) btnHourMinus.addEventListener('click', () => { sound.init(); state.adjustStartHour(-1); sound.playBunPickup(); renderPrepModal(); });
if (btnHourPlus) btnHourPlus.addEventListener('click', () => { sound.init(); state.adjustStartHour(1); sound.playBunPickup(); renderPrepModal(); });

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

if (btnOpenCartCook) {
  btnOpenCartCook.addEventListener('click', () => {
    sound.init(); requestScreenWakeLock();
    prepModal.classList.add('hidden');
    hudBar.classList.remove('hidden');
    state.openCartShift();
    state.setStoreOpenMode(false, stateCallbacks);
    updateHud();
  });
}

btnStartPlay.addEventListener('click', () => openPrepPhase(true));
btnContinuePlay.addEventListener('click', () => openPrepPhase(false));

function renderShopTabInto(container, tabName, onRefresh, isPrepPhase) {
  container.innerHTML = '';
  // ALL purchases MUST be paid with Cash (Tunai)! Money in DANA must be withdrawn first.
  const totalWallet = state.save.cash || 0;

  if (state.save.dana > state.getDanaWithdrawFee()) {
    const cashBanner = document.createElement('div');
    cashBanner.className = 'shop-item';
    cashBanner.style.borderColor = 'rgba(56,189,248,0.52)';
    cashBanner.style.background = 'rgba(2, 100, 200, 0.16)';
    cashBanner.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">💵 Belanja Wajib Tunai • <span class="dana-text">DANA ${formatRp(state.save.dana)}</span></div>
        <div class="shop-item-desc">Tarik dulu saldo DANA ke Tunai sebelum belanja! ${state.getDanaWithdrawFee() === 0 ? '(Gratis ATM Bank)' : `(Admin Agen ${formatRp(state.getDanaWithdrawFee())})`}</div>
      </div>
      <button class="shop-buy-btn" style="background:linear-gradient(180deg,#0284c7,#0369a1);border-color:#7dd3fc;">💸 Tarik DANA</button>
    `;
    cashBanner.querySelector('button').addEventListener('click', () => {
      openWalletModal(onRefresh);
    });
    container.appendChild(cashBanner);
  }

  if (tabName === 'restock') {
    const cycleKey = `${state.rt.dateKey}#c${state.save.cycleDay || 1}`;
    const hasWholesale = state.save.wholesalePassDate === cycleKey;
    const info = document.createElement('div');
    info.className = 'shop-item';
    info.style.borderColor = 'rgba(105,224,131,0.45)';
    const rxText = (state.getActiveVehicleObj().marketDiscount || 0) > 0 ? ' • 🏍️ Diskon Kendaraan Aktif!' : '';
    info.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🏪 Pasar Induk &amp; Harga Bahan${rxText}</div>
        <div class="shop-item-desc">${hasWholesale ? '✅ Diskon Grosir -16% aktif! ' : 'Pergi ke Pasar Induk untuk diskon grosir -16%! '}Batas Kulkas Lv.${state.save.upgrades.kulkas_freezer}.</div>
      </div>
      <button class="shop-buy-btn ${hasWholesale ? 'owned' : ''}" ${hasWholesale ? 'disabled' : ''}>${hasWholesale ? 'Grosir ✓' : '🏪 Grosir'}</button>
    `;
    info.querySelector('button').addEventListener('click', () => {
      const r = state.visitPasarInduk();
      if (r.ok) { sound.playUpgrade(); showToast('🏪 Diskon Grosir Pasar Induk -16% aktif!'); onRefresh(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    container.appendChild(info);

    STOCK_ITEMS.forEach((item) => {
      const maxCap = state.getStockMax(item);
      const safeCap = state.getSafeColdCapacity(item);
      const qty = state.save.stock[item.id] || 0;
      const pct = Math.min(100, Math.round((qty / maxCap) * 100));
      const { cost, trend } = state.getStockMarketInfo(item);
      const trendBadge = trend === 'up' ? '<span class="red-text">🔺Mahal</span>' : trend === 'down' ? '<span class="green-text">🔻Murah</span>' : '';
      const full = qty >= maxCap;
      const safeInfo = item.perishable ? ` • Aman kulkas: ${safeCap}` : '';
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${item.icon} ${item.name} <span class="gold-text">(${qty}/${maxCap})</span> ${trendBadge}</div>
          <div class="shop-item-desc">${item.desc}${safeInfo}</div>
          <div class="stock-bar-wrap"><div class="stock-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
          <button class="shop-buy-btn btn-buy-one" ${full || totalWallet < cost ? 'disabled' : ''}>
            ${full ? 'Penuh' : `+${item.packQty} • ${formatRpShort(cost)}`}
          </button>
          ${!full && (maxCap - qty) > item.packQty ? `<button class="price-step-btn btn-buy-fill" style="font-size:10px;padding:3px 6px;" ${totalWallet < cost ? 'disabled' : ''}>⚡ Penuhi</button>` : ''}
        </div>
      `;
      card.querySelector('.btn-buy-one').addEventListener('click', () => {
        if (state.buyStock(item.id)) { sound.playPayment(false, true); onRefresh(); updateHud(); }
      });
      const fillBtn = card.querySelector('.btn-buy-fill');
      if (fillBtn) {
        fillBtn.addEventListener('click', () => {
          const n = state.buyStockFill(item.id);
          if (n > 0) { sound.playUpgrade(); showToast(`📦 Beli ${n} paket ${item.name}`); onRefresh(); updateHud(); }
          else sound.playError();
        });
      }
      container.appendChild(card);
    });
  } else if (tabName === 'lapak') {
    // SEWA LAPAK & TEMPAT USAHA (Selalu tersedia saat persiapan maupun saat jualan!)
    const curLoc = state.getActiveLocationObj();
    const ownsRx = state.save.ownedVehicles.includes('rxking');
    const ownsPickup = state.save.ownedVehicles.includes('pickup');
    const ownsAnyMotor = ownsRx || ownsPickup;
    const statusBanner = document.createElement('div');
    statusBanner.className = 'shop-item';
    statusBanner.style.borderColor = 'rgba(245,193,86,0.5)';
    const activeCont = state.save.lapakContract.locationId === curLoc.id && state.save.lapakContract.daysLeft > 0;
    statusBanner.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📍 Tempat Aktif: <strong class="gold-text">${curLoc.name}</strong></div>
        <div class="shop-item-desc">Keramaian: <strong>${curLoc.crowdMult}x</strong> • ${curLoc.rainShield ? '☔ Anti Hujan' : '🌦️ Terbuka'} • ${activeCont ? `<span class="green-text">Kontrak sisa ${state.save.lapakContract.daysLeft} siklus</span>` : (curLoc.dailyFee ? `Sewa ${formatRp(curLoc.dailyFee)}/siklus` : 'Bebas Sewa!')}</div>
      </div>
    `;
    container.appendChild(statusBanner);

    LOCATIONS.forEach((loc) => {
      const isRukoBuy = loc.id === 'ruko_milik';
      const ownedRuko = state.save.finance.ownedRuko;
      const locked = (loc.requiresVehicle && !ownsAnyMotor) || (isRukoBuy && !ownedRuko);
      const active = state.save.activeLocation === loc.id;
      const hasContract = state.save.lapakContract.locationId === loc.id && state.save.lapakContract.daysLeft > 0;
      const lc = document.createElement('div');
      lc.className = 'shop-item';
      if (active) lc.style.borderColor = 'rgba(105,224,131,0.55)';
      lc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🏪 ${loc.name} ${hasContract ? `<span class="green-text">(Kontrak ${state.save.lapakContract.daysLeft}x)</span>` : ''}</div>
          <div class="shop-item-desc">${loc.desc}${loc.dailyFee ? ` • Harian ${formatRp(loc.dailyFee)}` : ''}</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
          ${isRukoBuy && !ownedRuko
            ? `<button class="shop-buy-btn btn-buy-ruko" ${totalWallet < loc.buyPrice ? 'disabled' : ''}>Beli ${formatRpShort(loc.buyPrice)}</button>`
            : `<button class="shop-buy-btn btn-pick-loc ${active ? 'owned' : ''}" ${locked || active ? 'disabled' : ''}>${active ? 'Aktif ✓' : locked ? 'Butuh Motor' : (loc.dailyFee ? `Sewa ${formatRpShort(loc.dailyFee)}` : 'Pilih')}</button>`}
          ${loc.weeklyFee > 0 && !locked && !hasContract ? `<button class="price-step-btn btn-week-loc" style="font-size:10px;padding:3px 6px;" ${totalWallet < loc.weeklyFee ? 'disabled' : ''}>7x ${formatRpShort(loc.weeklyFee)}</button>` : ''}
          ${loc.monthlyFee > 0 && !locked && !hasContract ? `<button class="price-step-btn btn-month-loc" style="font-size:10px;padding:3px 6px;" ${totalWallet < loc.monthlyFee ? 'disabled' : ''}>30x ${formatRpShort(loc.monthlyFee)}</button>` : ''}
        </div>
      `;
      const buyRukoBtn = lc.querySelector('.btn-buy-ruko');
      if (buyRukoBtn) {
        buyRukoBtn.addEventListener('click', () => {
          if (state.buyOwnRuko()) { sound.playUpgrade(); showToast('🏢 Selamat! Ruko SHM Milik Sendiri aktif!'); onRefresh(); updateHud(); }
        });
      }
      const pickBtn = lc.querySelector('.btn-pick-loc');
      if (pickBtn) {
        pickBtn.addEventListener('click', () => {
          const r = state.selectLapakDaily(loc.id);
          if (r.ok) { sound.playUpgrade(); showToast(`📍 Pindah jualan ke ${loc.name}!`); onRefresh(); updateHud(); }
          else { sound.playError(); showToast(r.reason); }
        });
      }
      const wkBtn = lc.querySelector('.btn-week-loc');
      if (wkBtn) {
        wkBtn.addEventListener('click', () => {
          if (state.rentWeeklyLapak(loc.id, 7)) { sound.playUpgrade(); showToast(`📍 Kontrak 7x ${loc.name} aktif!`); onRefresh(); updateHud(); }
        });
      }
      const moBtn = lc.querySelector('.btn-month-loc');
      if (moBtn) {
        moBtn.addEventListener('click', () => {
          if (state.rentWeeklyLapak(loc.id, 30)) { sound.playUpgrade(); showToast(`📍 Kontrak 30x ${loc.name} aktif!`); onRefresh(); updateHud(); }
        });
      }
      container.appendChild(lc);
    });
  } else if (tabName === 'promo') {
    const pHead = document.createElement('div');
    pHead.className = 'shop-item';
    pHead.style.borderColor = 'rgba(253,224,71,0.45)';
    const act = state.activePromo;
    pHead.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📣 Promosi &amp; Iklan Gerobak</div>
        <div class="shop-item-desc">${act ? `<strong class="green-text">AKTIF: ${act.icon} ${act.name} (sisa ${Math.ceil(act.timer)} menit game)</strong>` : 'Jalankan brosur, iklan Ojol, atau endorse Food Vlogger biar antrean makin ramai!'}</div>
      </div>
    `;
    container.appendChild(pHead);

    PROMO_CAMPAIGNS.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'shop-item';
      const isActive = state.activePromo && state.activePromo.id === p.id;
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${p.icon} ${p.name}</div>
          <div class="shop-item-desc">${p.desc}</div>
        </div>
        <button class="shop-buy-btn ${isActive ? 'owned' : ''}" ${isActive || totalWallet < p.cost ? 'disabled' : ''}>
          ${isActive ? 'Aktif ✓' : formatRp(p.cost)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        const r = state.buyPromoCampaign(p.id);
        if (r.ok) { sound.playUpgrade(); showToast(r.msg); onRefresh(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      container.appendChild(card);
    });

    // 🎯 Target / Misi Harian Berhadiah Tunai & Rating!
    const mHead = document.createElement('div');
    mHead.className = 'shop-item';
    mHead.style.borderColor = 'rgba(105,224,131,0.45)';
    mHead.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🎯 Misi Target Penjualan (Bonus Tunai!)</div>
        <div class="shop-item-desc">Selesaikan target untuk klaim hadiah uang tunai &amp; naikkan rating lapak!</div>
      </div>
    `;
    container.appendChild(mHead);

    DAILY_MISSIONS.forEach((m) => {
      const curVal = state.save.dailyStats[m.statKey] || 0;
      const claimed = (state.save.claimedMissions || []).includes(m.id);
      const ready = !claimed && curVal >= m.target;
      const pct = Math.min(100, Math.round((curVal / m.target) * 100));
      const mc = document.createElement('div');
      mc.className = 'shop-item';
      mc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${m.icon} ${m.title} <span class="gold-text">(${Math.min(curVal, m.target)}/${m.target})</span></div>
          <div class="shop-item-desc">Hadiah: <strong class="green-text">+${formatRp(m.rewardCash)} Tunai</strong> &amp; +★${m.rewardRating}</div>
          <div class="stock-bar-wrap"><div class="stock-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="shop-buy-btn ${claimed ? 'owned' : ''}" ${!ready ? 'disabled' : ''}>
          ${claimed ? 'Diklaim ✓' : ready ? '🎁 Klaim!' : `${pct}%`}
        </button>
      `;
      mc.querySelector('button').addEventListener('click', () => {
        const r = state.claimDailyMission(m.id);
        if (r.ok) { sound.playPayment(false, true); showToast(`🎁 Misi selesai! +${formatRp(r.rewardCash)} Tunai!`); onRefresh(); updateHud(); }
      });
      container.appendChild(mc);
    });
  } else if (tabName === 'menu') {
    // 1. Atur Harga Jual Roujiamo Sapi & Ayam secara terpisah!
    const fairB = state.getFairRoujiamoPrice('beef');
    const curB = state.save.prices.beef || 22000;
    const demB = Math.round(state.getPriceDemandFactor('beef') * 100);
    const bCard = document.createElement('div');
    bCard.className = 'shop-item';
    bCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🥩 Roujiamo Sapi: <strong class="gold-text">${formatRp(curB)}</strong></div>
        <div class="shop-item-desc">Wajar ~${formatRp(fairB)} • Minat: <strong>${demB}%</strong></div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-minus">-1rb</button>
        <button class="price-step-btn btn-plus">+1rb</button>
      </div>
    `;
    bCard.querySelector('.btn-minus').addEventListener('click', () => { state.setMenuPrice('beef', -1000); sound.playBunPickup(); onRefresh(); });
    bCard.querySelector('.btn-plus').addEventListener('click', () => { state.setMenuPrice('beef', 1000); sound.playBunPickup(); onRefresh(); });
    container.appendChild(bCard);

    const fairC = state.getFairRoujiamoPrice('chicken');
    const curC = state.save.prices.chicken || 18000;
    const demC = Math.round(state.getPriceDemandFactor('chicken') * 100);
    const cCard = document.createElement('div');
    cCard.className = 'shop-item';
    cCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🍗 Roujiamo Ayam: <strong class="gold-text">${formatRp(curC)}</strong></div>
        <div class="shop-item-desc">Wajar ~${formatRp(fairC)} • Minat: <strong>${demC}%</strong></div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-minus">-1rb</button>
        <button class="price-step-btn btn-plus">+1rb</button>
      </div>
    `;
    cCard.querySelector('.btn-minus').addEventListener('click', () => { state.setMenuPrice('chicken', -1000); sound.playBunPickup(); onRefresh(); });
    cCard.querySelector('.btn-plus').addEventListener('click', () => { state.setMenuPrice('chicken', 1000); sound.playBunPickup(); onRefresh(); });
    container.appendChild(cCard);

    const fairL = state.getFairRoujiamoPrice('lamb');
    const curL = state.save.prices.lamb || 26000;
    const demL = Math.round(state.getPriceDemandFactor('lamb') * 100);
    const lCard = document.createElement('div');
    lCard.className = 'shop-item';
    lCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🐐 Roujiamo Kambing: <strong class="gold-text">${formatRp(curL)}</strong></div>
        <div class="shop-item-desc">Wajar ~${formatRp(fairL)} • Minat: <strong>${demL}%</strong> (Spesial premium!)</div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-minus">-1rb</button>
        <button class="price-step-btn btn-plus">+1rb</button>
      </div>
    `;
    lCard.querySelector('.btn-minus').addEventListener('click', () => { state.setMenuPrice('lamb', -1000); sound.playBunPickup(); onRefresh(); });
    lCard.querySelector('.btn-plus').addEventListener('click', () => { state.setMenuPrice('lamb', 1000); sound.playBunPickup(); onRefresh(); });
    container.appendChild(lCard);

    // 2. Status Rak Display 3 Sekat (Sapi | Ayam | Kambing) & Langganan Tetap
    const sCap = state.getDisplaySlotCap();
    const regCount = Object.values(state.save.regularCustomers || {}).filter((v) => v >= 2).length;
    const dispCard = document.createElement('div');
    dispCard.className = 'shop-item';
    dispCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🔥 Etalase: <strong class="green-text">🥩${state.getDisplayItems('beef').length}/${sCap}</strong> • <strong class="gold-text">🍗${state.getDisplayItems('chicken').length}/${sCap}</strong> • <strong style="color:#f0abfc;">🐐${state.getDisplayItems('lamb').length}/${sCap}</strong></div>
        <div class="shop-item-desc">3 wajan &amp; 3 etalase terpisah! ❤️ Langganan Tetap: <strong>${regCount} orang</strong></div>
      </div>
    `;
    container.appendChild(dispCard);

    // 2b. Kemasan Premium & Resep Rahasia Nusantara (Naikkan Harga Jual Wajar!)
    PACKAGING_TIERS.filter((pk) => pk.price > 0).forEach((pk) => {
      const owned = (state.save.ownedPackaging || []).includes(pk.id);
      const equipped = state.save.packagingId === pk.id;
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📦 ${pk.name}</div>
          <div class="shop-item-desc">${pk.desc}</div>
        </div>
        <button class="shop-buy-btn ${equipped ? 'owned' : ''}" ${equipped || (!owned && totalWallet < pk.price) ? 'disabled' : ''}>
          ${equipped ? 'Dipakai ✓' : owned ? 'Pakai' : formatRp(pk.price)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyOrEquipPackaging(pk.id)) { sound.playUpgrade(); showToast(`📦 ${pk.name} aktif!`); onRefresh(); updateHud(); }
      });
      container.appendChild(card);
    });

    SECRET_RECIPES.forEach((rec) => {
      const owned = (state.save.ownedRecipes || []).includes(rec.id);
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${rec.icon} ${rec.name}</div>
          <div class="shop-item-desc">${rec.desc}</div>
        </div>
        <button class="shop-buy-btn ${owned ? 'owned' : ''}" ${owned || totalWallet < rec.price ? 'disabled' : ''}>
          ${owned ? 'Dikuasai ✓' : formatRp(rec.price)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buySecretRecipe(rec.id)) { sound.playUpgrade(); showToast(`${rec.icon} ${rec.name} dikuasai!`); onRefresh(); updateHud(); }
      });
      container.appendChild(card);
    });

    // 3. Jumat Berkah Sedekah (aktif setiap hari Jumat!)
    const isFri = state.rt.dow === 5;
    const doneFri = state.save.jumatBerkahDoneDate === state.rt.dateKey;
    const jbCard = document.createElement('div');
    jbCard.className = 'shop-item';
    jbCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🤲 Jumat Berkah (5 Porsi Sedekah)</div>
        <div class="shop-item-desc">${isFri ? 'Hari Jumat! Bagikan 5 Roujiamo gratis untuk naikkan rating & berkah' : 'Aktif otomatis setiap hari Jumat sesuai kalender WIB'}</div>
      </div>
      <button class="shop-buy-btn ${doneFri ? 'owned' : ''}" ${!isFri || doneFri ? 'disabled' : ''}>${doneFri ? 'Selesai ✓' : 'Bagikan'}</button>
    `;
    jbCard.querySelector('button').addEventListener('click', () => {
      const r = state.giveJumatBerkah();
      if (r.ok) { sound.playUpgrade(); showToast('🤲 Jumat Berkah dibagikan! Rating naik ★'); onRefresh(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    container.appendChild(jbCard);
  } else if (tabName === 'staff') {
    const emp = state.save.employee;
    const umr = state.getUmr2026();
    const umrBox = document.createElement('div');
    umrBox.className = 'shop-item';
    umrBox.style.borderColor = 'rgba(56,189,248,0.45)';
    umrBox.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📋 Acuan UMR 2026 (${state.save.geo.city}): <strong class="dana-text">${formatRp(umr)}/bln</strong></div>
        <div class="shop-item-desc">Gaji ≥ UMR = rajin, bantu display &amp; jaga lapak saat kamu logout. Gaji &lt; UMR rawan resign / selisih kas!</div>
      </div>
    `;
    container.appendChild(umrBox);

    if (!emp.hired) {
      const salBox = document.createElement('div');
      salBox.className = 'shop-item';
      const pctUmr = Math.round((draftHireSalary / umr) * 100);
      salBox.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">💵 Tentukan Gaji Bulanan: <strong class="${pctUmr >= 100 ? 'green-text' : 'red-text'}">${formatRp(draftHireSalary)}</strong></div>
          <div class="shop-item-desc">${pctUmr}% dari UMR 2026 (~${formatRp(Math.round(draftHireSalary / 30))}/hari)</div>
        </div>
        <div class="price-ctrl">
          <button class="price-step-btn btn-s-min">-250rb</button>
          <button class="price-step-btn btn-s-plus">+250rb</button>
        </div>
      `;
      salBox.querySelector('.btn-s-min').addEventListener('click', () => { draftHireSalary = Math.max(1500000, draftHireSalary - 250000); sound.playBunPickup(); onRefresh(); });
      salBox.querySelector('.btn-s-plus').addEventListener('click', () => { draftHireSalary = Math.min(20000000, draftHireSalary + 250000); sound.playBunPickup(); onRefresh(); });
      container.appendChild(salBox);

      EMPLOYEE_CANDIDATES.forEach((cand) => {
        const c = document.createElement('div');
        c.className = 'shop-item';
        c.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-title">${cand.avatar} ${cand.name}</div>
            <div class="shop-item-desc">${cand.trait}</div>
          </div>
          <button class="shop-buy-btn">Rekrut</button>
        `;
        c.querySelector('button').addEventListener('click', () => {
          state.hireEmployee(cand.id, draftHireSalary);
          sound.playUpgrade();
          showToast(`👷 ${cand.name} bergabung menjaga gerobak!`);
          onRefresh();
        });
        container.appendChild(c);
      });
    } else {
      const pctUmr = Math.round((emp.monthlySalary / umr) * 100);
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${emp.avatar} ${emp.name} • Mood <strong class="${emp.mood >= 70 ? 'green-text' : 'red-text'}">${emp.mood}%</strong></div>
          <div class="shop-item-desc">Gaji: <strong>${formatRp(emp.monthlySalary)}/bln</strong> (${pctUmr}% UMR) • Total jual offline: ${formatRp(emp.totalOfflineSales)}</div>
        </div>
        <div class="price-ctrl">
          <button class="price-step-btn btn-sal-m">-250rb</button>
          <button class="price-step-btn btn-sal-p">+250rb</button>
        </div>
      `;
      card.querySelector('.btn-sal-m').addEventListener('click', () => { state.setEmployeeSalary(emp.monthlySalary - 250000); sound.playBunPickup(); onRefresh(); });
      card.querySelector('.btn-sal-p').addEventListener('click', () => { state.setEmployeeSalary(emp.monthlySalary + 250000); sound.playBunPickup(); onRefresh(); });
      container.appendChild(card);

      // Offline Standby Toggle
      const stToggle = document.createElement('div');
      stToggle.className = 'shop-item';
      stToggle.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🌙 Jualan Real-Time Saat Logout</div>
          <div class="shop-item-desc">${emp.standbyOffline ? 'AKTIF — Karyawan tetap buka lapak pakai stok &amp; gas saat kamu tutup HP!' : 'NONAKTIF — Lapak ikut tutup saat kamu keluar'}</div>
        </div>
        <button class="shop-buy-btn ${emp.standbyOffline ? 'owned' : ''}">${emp.standbyOffline ? 'AKTIF ✓' : 'OFF'}</button>
      `;
      stToggle.querySelector('button').addEventListener('click', () => { state.toggleEmployeeOfflineStandby(); sound.playSwitchClick(); onRefresh(); });
      container.appendChild(stToggle);

      // Pelatihan Karyawan Lv.1-5
      const tLvl = emp.trainLevel || 1;
      const tCost = 450000 * tLvl;
      const trainCard = document.createElement('div');
      trainCard.className = 'shop-item';
      trainCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🎓 Pelatihan Karyawan <span class="gold-text">Lv.${tLvl}/5</span></div>
          <div class="shop-item-desc">Karyawan makin cekatan goreng kompor sebelah &amp; layani pembeli (+14%/Lv)</div>
        </div>
        <button class="shop-buy-btn ${tLvl >= 5 ? 'owned' : ''}" ${tLvl >= 5 || totalWallet < tCost ? 'disabled' : ''}>${tLvl >= 5 ? 'MAX ✓' : formatRpShort(tCost)}</button>
      `;
      trainCard.querySelector('button').addEventListener('click', () => {
        const r = state.trainEmployee();
        if (r.ok) { sound.playUpgrade(); showToast(`🎓 ${emp.name} naik ke Pelatihan Lv.${r.lvl}!`); onRefresh(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      container.appendChild(trainCard);

      // Pay Accrued Salary + Fire option
      const payCard = document.createElement('div');
      payCard.className = 'shop-item';
      payCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">💸 Gaji Terutang: <strong class="${emp.unpaidSalary > 0 ? 'red-text' : 'green-text'}">${formatRp(emp.unpaidSalary)}</strong></div>
          <div class="shop-item-desc">Terakumulasi otomatis tiap ganti tanggal (${formatRp(Math.round(emp.monthlySalary / 30))}/hr)</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px;">
          <button class="shop-buy-btn btn-pay" ${emp.unpaidSalary <= 0 || totalWallet <= 0 ? 'disabled' : ''}>Bayar</button>
          <button class="btn-danger-outline btn-fire" style="padding:4px 8px;font-size:10px;">Berhentikan</button>
        </div>
      `;
      payCard.querySelector('.btn-pay').addEventListener('click', () => {
        if (state.payEmployeeSalary()) { sound.playDanaQris(); showToast(`💸 Gaji ${emp.name} dibayar!`); onRefresh(); updateHud(); }
      });
      payCard.querySelector('.btn-fire').addEventListener('click', () => {
        state.fireEmployee(); sound.playError(); showToast('Karyawan diberhentikan'); onRefresh();
      });
      container.appendChild(payCard);
    }
  } else if (tabName === 'motor') {
    const ownsRx = state.save.ownedVehicles.includes('rxking');
    const ownsPickup = state.save.ownedVehicles.includes('pickup');
    const ownsAnyMotor = ownsRx || ownsPickup;

    const rx = VEHICLES.find((v) => v.id === 'rxking');
    const rxCard = document.createElement('div');
    rxCard.className = 'shop-item';
    rxCard.innerHTML = `
      <img src="./img/kendaraan/rxking.webp" alt="Yamaha RX-King" class="veh-preview-img" />
      <div class="shop-item-info">
        <div class="shop-item-title">${rx.name}</div>
        <div class="shop-item-desc">${rx.desc}</div>
      </div>
      <button class="shop-buy-btn ${ownsRx ? 'owned' : ''}" ${(ownsRx && state.save.activeVehicle === 'rxking') || (!ownsRx && totalWallet < rx.price) ? 'disabled' : ''}>
        ${ownsRx ? (state.save.activeVehicle === 'rxking' ? 'Dipakai ✓' : 'Pakai') : formatRpShort(rx.price)}
      </button>
    `;
    rxCard.querySelector('button').addEventListener('click', () => {
      if (ownsRx) { state.save.activeVehicle = 'rxking'; state.persist(); sound.playBunPickup(); onRefresh(); }
      else if (state.buyVehicle('rxking')) { sound.playUpgrade(); showToast('🏍️ Yamaha RX-King 135 terparkir!'); onRefresh(); updateHud(); }
    });
    container.appendChild(rxCard);

    // Mobil Pick-Up Operasional (Endgame Logistic Vehicle!)
    const pu = VEHICLES.find((v) => v.id === 'pickup');
    if (pu) {
      const puCard = document.createElement('div');
      puCard.className = 'shop-item';
      puCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🛻 ${pu.name}</div>
          <div class="shop-item-desc">${pu.desc}</div>
        </div>
        <button class="shop-buy-btn ${ownsPickup ? 'owned' : ''}" ${(ownsPickup && state.save.activeVehicle === 'pickup') || (!ownsPickup && totalWallet < pu.price) ? 'disabled' : ''}>
          ${ownsPickup ? (state.save.activeVehicle === 'pickup' ? 'Dipakai ✓' : 'Pakai') : formatRpShort(pu.price)}
        </button>
      `;
      puCard.querySelector('button').addEventListener('click', () => {
        if (ownsPickup) { state.save.activeVehicle = 'pickup'; state.persist(); sound.playBunPickup(); onRefresh(); }
        else if (state.buyVehicle('pickup')) { sound.playUpgrade(); showToast('🛻 Mobil Pick-Up Operasional siap angkut stok & cabang!'); onRefresh(); updateHud(); }
      });
      container.appendChild(puCard);
    }

    if (ownsAnyMotor) {
      const stc = document.createElement('div');
      stc.className = 'shop-item';
      stc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">⛽ Bensin ${Math.round(state.save.fuelPct)}% • 🛢️ Oli ${Math.round(state.save.oilPct)}%</div>
          <div class="shop-item-desc">Rawat kendaraan biar bensin tetap irit</div>
        </div>
        <button class="shop-buy-btn" ${state.save.oilPct >= 95 || totalWallet < 65000 ? 'disabled' : ''}>Oli ${formatRp(65000)}</button>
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
        <div class="shop-item-info"><div class="shop-item-title">🧥 Jas Hujan</div><div class="shop-item-desc">Anti masuk angin saat belanja hujan</div></div>
        <button class="shop-buy-btn ${state.save.hasRaincoat ? 'owned' : ''}" ${state.save.hasRaincoat || totalWallet < 55000 ? 'disabled' : ''}>${state.save.hasRaincoat ? 'Punya ✓' : formatRp(55000)}</button>
      `;
      rc.querySelector('button').addEventListener('click', () => { if (state.buyRaincoat()) { sound.playUpgrade(); onRefresh(); updateHud(); } });
      container.appendChild(rc);
    }
  } else if (tabName === 'aset') {
    // 1. Kuota Internet HP (Wajib untuk Ojol & QRIS!)
    const dataCard = document.createElement('div');
    dataCard.className = 'shop-item';
    dataCard.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">📶 Kuota Internet HP: <span class="${state.save.dataGb <= 0.5 ? 'red-text' : 'dana-text'}">${state.save.dataGb.toFixed(1)} GB</span></div><div class="shop-item-desc">Dipakai orderan Gojek/Grab/ShopeeFood &amp; QRIS DANA</div></div>`;
    container.appendChild(dataCard);

    DATA_PLANS.forEach((plan) => {
      const dc = document.createElement('div');
      dc.className = 'shop-item';
      dc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">📶 ${plan.name}</div><div class="shop-item-desc">${plan.desc}</div></div>
        <button class="shop-buy-btn" ${totalWallet < plan.cost ? 'disabled' : ''}>${formatRp(plan.cost)}</button>
      `;
      dc.querySelector('button').addEventListener('click', () => { if (state.buyDataPlan(plan.id)) { sound.playDanaQris(); onRefresh(); updateHud(); } });
      container.appendChild(dc);
    });

    // 2. Token Listrik Rumah
    const kwhCard = document.createElement('div');
    kwhCard.className = 'shop-item';
    kwhCard.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">⚡ Listrik Rumah: <span class="${state.save.homeKwh <= 3 ? 'red-text' : 'gold-text'}">${state.save.homeKwh.toFixed(1)} kWh</span></div><div class="shop-item-desc">Isi token listrik tempat tinggal pakai DANA</div></div>`;
    container.appendChild(kwhCard);

    TOKEN_OPTIONS.forEach((tok) => {
      const tc = document.createElement('div');
      tc.className = 'shop-item';
      tc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">⚡ ${tok.name}</div><div class="shop-item-desc">+${tok.kwhGain} kWh listrik rumah</div></div>
        <button class="shop-buy-btn" ${totalWallet < tok.cost ? 'disabled' : ''}>${formatRp(tok.cost)}</button>
      `;
      tc.querySelector('button').addEventListener('click', () => { if (state.buyHomeToken(tok.id)) { sound.playDanaQris(); onRefresh(); updateHud(); } });
      container.appendChild(tc);
    });

    // 3. Properti & Rumah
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

    // 4. Handphone & Perabot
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
    // 6 Upgrades Lv 1-10 (NO cleaver speed upgrade!)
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

// ==================== INTERACTIVE WORLD MAP MODAL (451+ Regions from the-driver-2!) ====================
function openWorldMapModal() {
  worldReturnMode = state.mode;
  if (state.mode === 'playing') state.mode = 'paused';
  selectedWorldRegion = null;
  loadedRegionSpots = [];
  worldSearchInput.value = '';
  worldMapModal.classList.remove('hidden');
  renderWorldMapModal();
}

function closeWorldMapModal() {
  worldMapModal.classList.add('hidden');
  if (worldReturnMode === 'playing' && state.mode === 'paused') state.mode = 'playing';
  if (state.mode === 'prep') renderPrepModal();
  updateHud();
}

function renderWorldMapModal() {
  const g = state.save.geo;
  const biome = resolveStreetBiome(g, state.rt.month, state.weather);
  worldActiveSub.textContent = `📍 ${g.district || g.city}, ${g.province} • ${state.rt.tzLabel} • ${biome.seasonLabel}`;
  btnWmId.classList.toggle('active-filter', worldFilterMode === 'id');
  btnWmIntl.classList.toggle('active-filter', worldFilterMode === 'intl');
  btnWmBack.classList.toggle('hidden', !selectedWorldRegion);

  const pasarDone = state.save.wholesalePassDate === state.rt.dateKey;
  btnWmPasar.textContent = pasarDone ? '🏪 Grosir Aktif ✓' : '🏪 Pasar Induk (-16%)';

  renderWorldMapCanvas(worldMapCanvas, g, worldFilterMode, state.save.branches || [], selectedWorldRegion);

  worldListContent.innerHTML = '';
  const q = worldSearchInput.value.trim().toLowerCase();

  if (!selectedWorldRegion) {
    const regions = searchCatalog(q, worldFilterMode).slice(0, 80);
    if (!regions.length) {
      worldListContent.innerHTML = '<div style="font-size:12px;color:var(--muted);text-align:center;padding:14px;">Wilayah tidak ditemukan. Coba ganti tab Indonesia / Dunia.</div>';
      return;
    }
    regions.forEach((reg) => {
      const distKm = Math.round(haversineKm(g.lat, g.lon, reg.lat, reg.lon));
      const isHere = g.provId === reg.id;
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${reg.intl ? '🌍' : '🇮🇩'} ${reg.name} ${isHere ? '<span class="green-text">(Di Sini)</span>' : ''}</div>
          <div class="shop-item-desc">${reg.spots} titik lokasi • Contoh: ${reg.sample} • ~${distKm.toLocaleString('id-ID')} km</div>
        </div>
        <button class="shop-buy-btn">Buka →</button>
      `;
      card.querySelector('button').addEventListener('click', async () => {
        selectedWorldRegion = reg;
        worldListContent.innerHTML = '<div style="font-size:12px;color:var(--gold);text-align:center;padding:16px;">🗺️ Memuat titik peta ' + reg.name + '...</div>';
        loadedRegionSpots = await loadRegionData(reg);
        worldSearchInput.value = '';
        renderWorldMapModal();
      });
      worldListContent.appendChild(card);
    });
  } else {
    const filtered = loadedRegionSpots.filter((s) => !q || s.district.toLowerCase().includes(q) || s.city.toLowerCase().includes(q) || (s.streetName || '').toLowerCase().includes(q)).slice(0, 90);
    filtered.forEach((spot) => {
      const distKm = Math.round(haversineKm(g.lat, g.lon, spot.lat, spot.lon));
      const isCurrent = g.id === spot.id || (g.district === spot.district && g.provId === spot.provId);
      const hasBranch = (state.save.branches || []).some((b) => b.id === spot.id);
      const isFreeFirst = !state.save.freeFirstRelocateUsed && !spot.isInternational;
      const moveCost = isFreeFirst ? 0 : (distKm <= 35 && !spot.isInternational ? (state.hasMotor() ? 0 : 25000) : spot.relocateCost);
      const brCost = spot.branchSetupCost || (spot.isInternational ? 180000000 : 22000000);
      const sb = resolveStreetBiome(spot, state.rt.month, state.weather);

      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📍 ${spot.district} <span class="gold-text">(${spot.city})</span></div>
          <div class="shop-item-desc">UMR: ${formatRpShort(spot.umr2026)} • Daya beli ${spot.pricePower}x • ${sb.style.replace(/_/g, ' ')} • ${distKm.toLocaleString('id-ID')} km</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px;">
          <button class="shop-buy-btn btn-move ${isCurrent ? 'owned' : ''}" ${isCurrent ? 'disabled' : ''}>
            ${isCurrent ? 'Di Sini ✓' : (moveCost === 0 ? 'Pindah Gratis' : `Pindah ${formatRpShort(moveCost)}`)}
          </button>
          <button class="shop-buy-btn btn-branch ${hasBranch ? 'owned' : ''}" ${hasBranch || state.save.cash < brCost ? 'disabled' : ''}>
            ${hasBranch ? 'Cabang ✓' : `🏢 ${formatRpShort(brCost)}`}
          </button>
        </div>
      `;
      card.querySelector('.btn-move').addEventListener('click', () => {
        const res = state.relocateToWorldSpot(spot);
        if (res.ok) {
          sound.playUpgrade();
          showToast(`🗺️ Pindah lapak ke ${spot.district}, ${spot.province}!`, 3200);
          renderWorldMapModal();
          updateHud();
        } else {
          sound.playError();
          showToast(res.reason);
        }
      });
      card.querySelector('.btn-branch').addEventListener('click', () => {
        const res = state.openBranchAtSpot(spot);
        if (res.ok) {
          sound.playUpgrade();
          showToast(`🏢 Cabang baru dibuka di ${spot.district}, ${spot.province}!`, 3400);
          renderWorldMapModal();
          updateHud();
        } else {
          sound.playError();
          showToast(res.reason);
        }
      });
      worldListContent.appendChild(card);
    });
  }
}

btnMap.addEventListener('click', openWorldMapModal);
btnPrepWorldmap.addEventListener('click', openWorldMapModal);
btnCloseWorld.addEventListener('click', closeWorldMapModal);
btnWmId.addEventListener('click', () => { worldFilterMode = 'id'; selectedWorldRegion = null; renderWorldMapModal(); });
btnWmIntl.addEventListener('click', () => { worldFilterMode = 'intl'; selectedWorldRegion = null; renderWorldMapModal(); });
btnWmBack.addEventListener('click', () => { selectedWorldRegion = null; worldSearchInput.value = ''; renderWorldMapModal(); });
worldSearchInput.addEventListener('input', () => renderWorldMapModal());
btnWmPasar.addEventListener('click', () => {
  const res = state.visitPasarInduk();
  if (res.ok) {
    sound.playUpgrade();
    showToast('🏪 Tiba di Pasar Induk! Semua bahan diskon grosir -16% hari ini!', 3000);
    renderWorldMapModal();
    updateHud();
  } else {
    sound.playError();
    showToast(res.reason);
  }
});

// ==================== BUSINESS EMPIRE, BANK/KUR/GOLD & REVIEWS MODAL (v8) ====================
function openEmpireModal() {
  empireReturnMode = state.mode;
  if (state.mode === 'playing') state.mode = 'paused';
  empireModal.classList.remove('hidden');
  renderEmpireModal();
}

function closeEmpireModal() {
  empireModal.classList.add('hidden');
  if (empireReturnMode === 'playing' && state.mode === 'paused') state.mode = 'playing';
  if (state.mode === 'prep') renderPrepModal();
  updateHud();
}

function renderEmpireModal() {
  const f = state.save.finance;
  const brs = state.save.branches || [];
  empireSub.textContent = `Cabang: ${brs.length} • ★ ${state.save.rating.toFixed(1)} • Hutang KUR: ${formatRpShort(f.loanDebt || 0)}`;
  empireContent.innerHTML = '';
  const totalWallet = state.save.cash || 0;

  if (currentEmpireTab === 'branches') {
    // 1. Pre-Order Bukber / Borongan Katering 15 porsi!
    const catDone = f.lastCateringDate === state.rt.dateKey;
    const catLabel = state.rt.events.isRamadhan ? '🌙 Pre-Order Bukber (15 Porsi)' : '📦 Borongan Katering Kantor (15 Porsi)';
    const catCard = document.createElement('div');
    catCard.className = 'shop-item';
    catCard.style.borderColor = 'rgba(253,224,71,0.5)';
    catCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">${catLabel}</div>
        <div class="shop-item-desc">Pakai 15 roti, 15 daging &amp; 15 bungkus → bayar langsung +15% ke DANA!</div>
      </div>
      <button class="shop-buy-btn ${catDone ? 'owned' : ''}" ${catDone ? 'disabled' : ''}>${catDone ? 'Selesai ✓' : 'Terima'}</button>
    `;
    catCard.querySelector('button').addEventListener('click', () => {
      const r = state.acceptCateringOrder();
      if (r.ok) { sound.playDanaQris(); showToast(`📦 ${r.label} cair +${formatRp(r.totalPay)} ke DANA!`); renderEmpireModal(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    empireContent.appendChild(catCard);

    // 2. Claim All Branch Passive Income
    const totalPending = brs.reduce((s, b) => s + Math.round(b.pendingIncome || 0), 0);
    const sumCard = document.createElement('div');
    sumCard.className = 'shop-item';
    sumCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🏢 Total ${brs.length} Cabang Aktif</div>
        <div class="shop-item-desc">Laba siap klaim: <strong class="green-text">${formatRp(totalPending)}</strong> • Buka cabang baru di 🗺️ Peta Dunia!</div>
      </div>
      <button class="shop-buy-btn" ${totalPending <= 0 ? 'disabled' : ''}>Klaim DANA</button>
    `;
    sumCard.querySelector('button').addEventListener('click', () => {
      const got = state.claimAllBranchIncome();
      if (got > 0) { sound.playDanaQris(); showToast(`💙 Laba cabang +${formatRp(got)} masuk DANA!`); renderEmpireModal(); updateHud(); }
    });
    empireContent.appendChild(sumCard);

    if (!brs.length) {
      const empty = document.createElement('div');
      empty.style.cssText = 'font-size:12px;color:var(--muted);text-align:center;padding:12px;';
      empty.textContent = 'Belum punya cabang. Buka 🗺️ Peta Dunia lalu ketuk tombol 🏢 di kota/negara tujuan untuk ekspansi!';
      empireContent.appendChild(empty);
    } else {
      brs.forEach((br) => {
        const bc = document.createElement('div');
        bc.className = 'shop-item';
        const disc = state.getActiveVehicleObj().branchRestockDisc || 0;
        const restockCost = Math.round((br.isInternational ? 2200000 : 420000) * (1 - disc));
        bc.innerHTML = `
          <div class="shop-item-info">
            <div class="shop-item-title">${br.isInternational ? '🌍' : '🇮🇩'} ${br.district}, ${br.province}</div>
            <div class="shop-item-desc">Stok: <strong class="${br.stockPct <= 20 ? 'red-text' : 'gold-text'}">${Math.round(br.stockPct)}%</strong> • Laba ~${formatRpShort(br.hourlyNet)}/jam • Siap: ${formatRpShort(br.pendingIncome || 0)}</div>
          </div>
          <button class="shop-buy-btn" ${br.stockPct >= 95 || totalWallet < restockCost ? 'disabled' : ''}>Stok ${formatRpShort(restockCost)}</button>
        `;
        bc.querySelector('button').addEventListener('click', () => {
          const r = state.restockBranch(br.id);
          if (r.ok) { sound.playUpgrade(); showToast(`🚚 Stok cabang ${br.district} terisi 100%!`); renderEmpireModal(); updateHud(); }
          else { sound.playError(); showToast(r.reason); }
        });
        empireContent.appendChild(bc);
      });
    }
  } else if (currentEmpireTab === 'bank') {
    // 1. Gold Antam Investment (Daily Fluctuating Price!)
    const goldPrice = state.getTodayGoldPrice();
    const gCard = document.createElement('div');
    gCard.className = 'shop-item';
    gCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🪙 Emas Antam: <strong class="gold-text">${(f.goldGrams || 0).toFixed(1)} gram</strong></div>
        <div class="shop-item-desc">Harga hari ini: <strong>${formatRp(goldPrice)}/g</strong> (Simpanan aman dana darurat)</div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-buy-g" ${totalWallet < goldPrice ? 'disabled' : ''}>Beli 1g</button>
        <button class="price-step-btn btn-sell-g" ${(f.goldGrams || 0) < 1 ? 'disabled' : ''}>Jual 1g</button>
      </div>
    `;
    gCard.querySelector('.btn-buy-g').addEventListener('click', () => { if (state.buyGold(1)) { sound.playUpgrade(); renderEmpireModal(); updateHud(); } });
    gCard.querySelector('.btn-sell-g').addEventListener('click', () => { if (state.sellGold(1)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
    empireContent.appendChild(gCard);

    // 2. Bank Deposit (0.25% daily interest!)
    const dCard = document.createElement('div');
    dCard.className = 'shop-item';
    dCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🏦 Deposito Bank: <strong class="dana-text">${formatRp(f.depositBalance || 0)}</strong></div>
        <div class="shop-item-desc">Bunga 0.25% tiap ganti tanggal (~7.5%/bulan)</div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-dep" ${totalWallet < 500000 ? 'disabled' : ''}>+500rb</button>
        <button class="price-step-btn btn-wd" ${(f.depositBalance || 0) <= 0 ? 'disabled' : ''}>Tarik</button>
      </div>
    `;
    dCard.querySelector('.btn-dep').addEventListener('click', () => { if (state.depositToBank(500000)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
    dCard.querySelector('.btn-wd').addEventListener('click', () => { if (state.withdrawFromBank(f.depositBalance)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
    empireContent.appendChild(dCard);

    // 3. KUR Bank Loans & Repay
    if ((f.loanDebt || 0) > 0) {
      const repCard = document.createElement('div');
      repCard.className = 'shop-item';
      repCard.style.borderColor = 'rgba(255,124,124,0.5)';
      repCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📑 Sisa Hutang KUR: <strong class="red-text">${formatRp(f.loanDebt)}</strong></div>
          <div class="shop-item-desc">Cicilan otomatis tiap ganti tanggal atau bayar manual kapan saja</div>
        </div>
        <button class="shop-buy-btn" ${totalWallet < 500000 ? 'disabled' : ''}>Bayar 1jt</button>
      `;
      repCard.querySelector('button').addEventListener('click', () => { if (state.repayKurLoan(1000000)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
      empireContent.appendChild(repCard);
    }
    KUR_LOANS.forEach((loan) => {
      const lc = document.createElement('div');
      lc.className = 'shop-item';
      lc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">🏛️ ${loan.name}</div><div class="shop-item-desc">${loan.desc}</div></div>
        <button class="shop-buy-btn">Ajukan</button>
      `;
      lc.querySelector('button').addEventListener('click', () => {
        const r = state.takeKurLoan(loan.id);
        if (r.ok) { sound.playDanaQris(); showToast(`🏛️ ${loan.name} cair ke DANA!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      empireContent.appendChild(lc);
    });

    // 4. THR Karyawan (Ramadhan / Lebaran!)
    if (state.save.employee.hired) {
      const thrDone = f.thrPaidYear === state.rt.year;
      const thrCard = document.createElement('div');
      thrCard.className = 'shop-item';
      thrCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🕌 THR Karyawan (${state.save.employee.name})</div>
          <div class="shop-item-desc">1x Gaji Bulanan UMR (${formatRp(state.save.employee.monthlySalary)}) — Mood 100% &amp; Rating naik!</div>
        </div>
        <button class="shop-buy-btn ${thrDone ? 'owned' : ''}" ${thrDone || totalWallet < state.save.employee.monthlySalary ? 'disabled' : ''}>${thrDone ? 'Lunas ✓' : 'Bayar THR'}</button>
      `;
      thrCard.querySelector('button').addEventListener('click', () => {
        const r = state.payEmployeeThr();
        if (r.ok) { sound.playUpgrade(); showToast(`🕌 THR ${state.save.employee.name} dibayar! Berkah Lebaran!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      empireContent.appendChild(thrCard);
    }

    // 5. Kirim Uang ke Orang Tua di Kampung
    KAMPUNG_GIFTS.forEach((kg) => {
      const kc = document.createElement('div');
      kc.className = 'shop-item';
      kc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">💌 ${kg.name}</div><div class="shop-item-desc">${kg.desc}</div></div>
        <button class="shop-buy-btn" ${totalWallet < kg.cost ? 'disabled' : ''}>Kirim</button>
      `;
      kc.querySelector('button').addEventListener('click', () => {
        if (state.sendMoneyToKampung(kg.id)) { sound.playUpgrade(); showToast('💌 Uang terkirim ke kampung! Stamina & rating naik'); renderEmpireModal(); updateHud(); }
      });
      empireContent.appendChild(kc);
    });
  } else {
    // Google Maps / GoFood / GrabFood Reviews!
    const revs = state.save.reviews || [];
    revs.forEach((rv) => {
      const rc = document.createElement('div');
      rc.className = 'shop-item';
      rc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${'★'.repeat(rv.stars)} ${rv.author} <span class="dana-text">(${rv.source} • ${rv.date})</span></div>
          <div class="shop-item-desc">"${rv.text}"</div>
        </div>
      `;
      empireContent.appendChild(rc);
    });
  }
}

btnEmpire.addEventListener('click', openEmpireModal);
btnPrepEmpire.addEventListener('click', openEmpireModal);
btnCloseEmpire.addEventListener('click', closeEmpireModal);
empTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentEmpireTab = btn.dataset.tab;
    empTabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderEmpireModal();
  });
});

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

// Eat & Health Modal
function openEatModal() { if (state.mode === 'playing') state.mode = 'paused'; eatModal.classList.remove('hidden'); renderEatModal(); }
function renderEatModal() {
  eatHungerVal.textContent = `${Math.round(state.save.hunger)}%`;
  eatHealthVal.textContent = state.save.isSick ? `${Math.round(state.save.health)}% (Masuk Angin!)` : `${Math.round(state.save.health)}%`;
  eatHealthVal.className = state.save.isSick ? 'red-text' : 'green-text';
  eatContent.innerHTML = '';
  const totalWallet = state.save.cash || 0;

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

  MEDICINE_OPTIONS.forEach((med) => {
    const mc = document.createElement('div');
    mc.className = 'shop-item';
    mc.innerHTML = `
      <div class="shop-item-info"><div class="shop-item-title">💊 ${med.name} (+${med.healthGain}% Sehat)</div><div class="shop-item-desc">${med.desc}</div></div>
      <button class="shop-buy-btn" ${totalWallet < med.cost || (state.save.health >= 99 && !state.save.isSick) ? 'disabled' : ''}>${formatRp(med.cost)}</button>
    `;
    mc.querySelector('button').addEventListener('click', () => {
      const res = state.buyMedicine(med.id);
      if (res.ok) { sound.playUpgrade(); closeEatModal(); showToast(`💊 Badan kembali bugar (${Math.round(state.save.health)}%)!`); }
      else { sound.playError(); showToast(res.reason); }
    });
    eatContent.appendChild(mc);
  });
}
function closeEatModal() { eatModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; updateHud(); }
btnEat.addEventListener('click', openEatModal);
btnCloseEat.addEventListener('click', closeEatModal);

// Dual Wallet & DANA Modal (Cash-only purchasing: withdraw DANA -> Tunai with real admin fee / free Bank ATM!)
let walletOnCloseCb = null;
function openWalletModal(onCloseCb = null) {
  walletOnCloseCb = typeof onCloseCb === 'function' ? onCloseCb : null;
  if (state.mode === 'playing') state.mode = 'paused';
  walletModal.classList.remove('hidden');
  renderWalletModal();
}
function renderWalletModal() {
  const fee = state.getDanaWithdrawFee();
  if (walletFeeNote) {
    walletFeeNote.textContent = fee === 0
      ? 'Belanja wajib 💵 Tunai • Tarik Tunai ATM Bank GRATIS (punya Deposito)'
      : `Belanja wajib 💵 Tunai • Tarik DANA via Agen/Indomaret (Admin ${formatRp(fee)})`;
  }
  walletCashEl.textContent = formatRp(state.save.cash);
  walletDanaEl.textContent = formatRp(state.save.dana);
  const canWd = state.save.dana > fee;
  btnWithdrawDana.disabled = !canWd;
  if (btnWd100) btnWd100.disabled = state.save.dana < 100000;
  if (btnWd500) btnWd500.disabled = state.save.dana < 500000;
  if (btnWd1m) btnWd1m.disabled = state.save.dana < 1000000;
  if (btnDep500) btnDep500.disabled = state.save.cash < 500000;
  walletTxList.innerHTML = '';
  if (!state.transactions.length) {
    walletTxList.innerHTML = '<div style="font-size:12px;color:var(--muted);text-align:center;padding:12px;">Belum ada transaksi</div>';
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
function handleWithdraw(amount) {
  const res = state.withdrawDanaToCash(amount);
  if (res.ok) {
    sound.playPayment(false, true);
    showToast(`💵 Tunai +${formatRp(res.netCash)}${res.fee > 0 ? ` (Admin ${formatRp(res.fee)})` : ' (Gratis ATM!)'}`);
    renderWalletModal();
    updateHud();
    if (walletOnCloseCb) walletOnCloseCb();
  } else {
    sound.playError();
    showToast(res.reason);
  }
}
function closeWalletModal() {
  walletModal.classList.add('hidden');
  const cb = walletOnCloseCb;
  walletOnCloseCb = null;
  if (cb) cb();
  if (state.mode === 'paused' && shopModal.classList.contains('hidden') && empireModal.classList.contains('hidden') && eatModal.classList.contains('hidden')) {
    state.mode = 'playing';
  }
  updateHud();
}
btnWallet.addEventListener('click', () => openWalletModal());
if (btnWalletDana) btnWalletDana.addEventListener('click', () => openWalletModal());
btnCloseWallet.addEventListener('click', closeWalletModal);
btnWithdrawDana.addEventListener('click', () => handleWithdraw(state.save.dana));
if (btnWd100) btnWd100.addEventListener('click', () => handleWithdraw(100000));
if (btnWd500) btnWd500.addEventListener('click', () => handleWithdraw(500000));
if (btnWd1m) btnWd1m.addEventListener('click', () => handleWithdraw(1000000));
if (btnDep500) btnDep500.addEventListener('click', () => {
  const res = state.depositCashToDana(500000);
  if (res.ok) { sound.playDanaQris(); showToast('🏦 Rp 500.000 tunai disimpan aman ke DANA!'); renderWalletModal(); updateHud(); if (walletOnCloseCb) walletOnCloseCb(); }
  else { sound.playError(); showToast(res.reason); }
});

// Manual Close Store Controls (Includes 1-tap "Tutup Sementara — Masak & Isi Etalase" mode!)
btnCloseStore.addEventListener('click', () => {
  if (state.mode === 'playing') state.mode = 'paused';
  if (btnTogglePrepClose) {
    btnTogglePrepClose.textContent = state.storeOpen
      ? '🔒 Tutup Sementara (Masak & Isi Etalase)'
      : '🔥 Buka Toko Sekarang (Terima Pembeli)';
  }
  closeStoreModal.classList.remove('hidden');
});
if (btnTogglePrepClose) {
  btnTogglePrepClose.addEventListener('click', () => {
    closeStoreModal.classList.add('hidden');
    if (state.mode === 'paused') state.mode = 'playing';
    sound.playSwitchClick();
    state.setStoreOpenMode(!state.storeOpen, stateCallbacks);
  });
}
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
  const s = state.save.dailyStats;
  const totalSales = s.cashSales + s.danaSales;
  const shopAndSalary = s.shopExpenses + s.salaryPaid;
  const livingAndElec = s.livingCost + s.homeRentCost + s.foodExpenses + Math.round(s.cartElectricCost) + s.transportLapakCost;
  const profit = totalSales - (shopAndSalary + livingAndElec);
  const avgStar = s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : state.save.rating.toFixed(1);

  const openStr = state.shiftOpenClock || state.getClockText();
  const closeStr = state.shiftCloseClock || state.getClockText();
  document.getElementById('eod-subtitle').textContent = `JAM USAHA (${state.rt.dayName}): ${openStr} – ${closeStr} ${state.rt.tzLabel}`;
  document.getElementById('eod-date-title').textContent = `Rekap Lapak • ${state.save.geo.district || state.save.geo.city || 'Jakarta'}`;
  document.getElementById('eod-served').textContent = `${s.served} orang`;
  document.getElementById('eod-ojol').textContent = s.ojolServed;
  document.getElementById('eod-portions').textContent = `${s.portionsSold}p`;
  document.getElementById('eod-display').textContent = `${s.displaySold}p`;
  document.getElementById('eod-rating').textContent = `★ ${avgStar}`;
  document.getElementById('eod-cash-sales').textContent = formatRp(s.cashSales);
  document.getElementById('eod-dana-sales').textContent = formatRp(s.danaSales);
  document.getElementById('eod-ojol-comm').textContent = formatRp(s.ojolCommission);
  document.getElementById('eod-shop-exp').textContent = formatRp(shopAndSalary);
  document.getElementById('eod-elec-exp').textContent = formatRp(livingAndElec);

  const profitEl = document.getElementById('eod-profit');
  profitEl.textContent = `${profit >= 0 ? '+' : ''}${formatRp(profit)}`;
  profitEl.className = profit >= 0 ? 'green-text' : 'red-text';
  document.getElementById('eod-cash-bal').textContent = formatRp(state.save.cash);
  document.getElementById('eod-dana-bal').textContent = formatRp(state.save.dana);
  eodModal.classList.remove('hidden');
}

// Active Real-World Event Info Modal (tapping HUD event banner, clock/weather pill, or prep event strip!)
let eventReturnMode = 'playing';
function openEventModal() {
  eventReturnMode = state.mode === 'prep' ? 'prep' : 'playing';
  if (state.mode === 'playing') state.mode = 'paused';
  eventModal.classList.remove('hidden');
  const ev = state.rt.events;
  const loc = state.save.geo.district || state.save.geo.city || 'Jakarta';
  eventModalSub.textContent = `📅 ${state.rt.dayName} • ${state.rt.clockText} ${state.rt.tzLabel} • ${state.liveWeather.icon} ${state.liveWeather.label} ${state.liveWeather.tempC}°C (${loc})`;
  eventModalContent.innerHTML = '';

  const infoCard = document.createElement('div');
  infoCard.className = 'shop-item';
  infoCard.style.borderColor = 'rgba(253, 224, 71, 0.45)';
  infoCard.innerHTML = `
    <div class="shop-item-info">
      <div class="shop-item-title">⚡ Jam 1 Menit/Detik &amp; Cuaca Dinamis</div>
      <div class="shop-item-desc">Waktu game berjalan 1 menit tiap detik (tanpa tanggal) dengan cuaca berganti dinamis, sementara <strong>Event Dunia Nyata</strong> aktif otomatis di balik layar!</div>
    </div>
  `;
  eventModalContent.appendChild(infoCard);

  if (ev.list && ev.list.length > 0) {
    ev.list.forEach((item) => {
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.style.borderColor = 'rgba(105, 224, 131, 0.5)';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${item.icon} ${item.title} <span class="green-text">• AKTIF</span></div>
          <div class="shop-item-desc">${item.desc}</div>
        </div>
      `;
      eventModalContent.appendChild(card);
    });
    const bonusCard = document.createElement('div');
    bonusCard.className = 'shop-item';
    bonusCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📊 Efek Bonus Event Saat Ini</div>
        <div class="shop-item-desc">Keramaian: <strong class="gold-text">${ev.crowdMult.toFixed(2)}x</strong> • Ojol: <strong class="dana-text">${ev.ojolMult.toFixed(2)}x</strong> • Kembang Api: <strong>${ev.fireworksActive ? '🎆 Menyala' : 'Malam Hari'}</strong></div>
      </div>
    `;
    eventModalContent.appendChild(bonusCard);
  } else {
    const emptyCard = document.createElement('div');
    emptyCard.className = 'shop-item';
    emptyCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">✨ Hari Normal — Siap Event Berikutnya</div>
        <div class="shop-item-desc">Event dunia nyata seperti <strong>Tahun Baru</strong>, <strong>Ramadhan (War Takjil/Sahur)</strong>, <strong>Idul Fitri</strong>, <strong>HUT RI 17 Agustus</strong>, <strong>Jumat Berkah</strong>, &amp; <strong>Malam Minggu</strong> akan aktif otomatis tanpa perlu ubah tanggal!</div>
      </div>
    `;
    eventModalContent.appendChild(emptyCard);
  }
}
function closeEventModal() {
  eventModal.classList.add('hidden');
  if (eventReturnMode === 'playing' && state.mode === 'paused') state.mode = 'playing';
}
if (eventBanner) eventBanner.addEventListener('click', openEventModal);
if (hudRealtimePill) hudRealtimePill.addEventListener('click', openEventModal);
if (prepEventStrip) prepEventStrip.addEventListener('click', openEventModal);
if (btnCloseEvent) btnCloseEvent.addEventListener('click', closeEventModal);

btnNextDay.addEventListener('click', () => openPrepPhase(false));
btnHelp.addEventListener('click', () => { if (state.mode === 'playing') state.mode = 'paused'; helpModal.classList.remove('hidden'); });
function closeHelp() { helpModal.classList.add('hidden'); if (state.mode === 'paused') state.mode = 'playing'; }
btnCloseHelp.addEventListener('click', closeHelp);
btnCloseHelp2.addEventListener('click', closeHelp);
let resetConfirmArmed = false;
btnResetSave.addEventListener('click', () => {
  if (!resetConfirmArmed) {
    resetConfirmArmed = true;
    btnResetSave.textContent = '⚠️ Yakin Reset? Ketuk Lagi';
    setTimeout(() => { resetConfirmArmed = false; btnResetSave.textContent = '🗑️ Reset'; }, 4000);
    return;
  }
  resetConfirmArmed = false;
  btnResetSave.textContent = '🗑️ Reset';
  helpModal.classList.add('hidden');
  openPrepPhase(true);
});

const stateCallbacks = {
  onToast: (msg) => showToast(msg),
  onGlassAutoClose: () => sound.playGlassSlide(false),
  onEmployeeAssist: (itemName, isFrying = false) => {
    if (isFrying) {
      sound.playSizzleBoost(0.65);
    } else {
      sound.playDrinkServe();
      showToast(`👷 ${state.save.employee.name} cepat sajikan ${itemName}!`, 1500);
    }
  },
  onHandoverComplete: (res) => {
    const L = renderer.layout;
    const px = L ? res.customer.visualX * L.w : 180;
    const py = L ? L.streetH * 0.54 : 150;
    if (!res.finishedAll) {
      particles.spawnPopup(px, py, `${res.customer.qtyReceived}/${res.customer.qtyWanted} masuk`, '#fde047', 12);
      return;
    }
    const qTag = `${res.customer.qtyWanted}p`;
    if (res.isQRIS) {
      sound.playDanaQris();
      const label = res.isOjol ? `${res.customer.platform.brand} (${qTag}) → DANA +${formatRp(res.paidTotal)}` : `DANA +${formatRp(res.paidTotal)} (${qTag})`;
      particles.spawnPopup(px, py, label, '#7dd3fc', 13.5);
      showToast(`💙 DANA (${qTag}): ${formatRp(res.paidTotal)}${res.commissionCut > 0 ? ` (-18% Ojol)` : ''}`, 2300);
    } else {
      sound.playPayment(false, res.isPipingHot);
      particles.spawnPopup(px, py, `Tunai +${formatRp(res.paidTotal)} (${qTag})`, '#86efac', 14.5);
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
  hands.update(dt, L, 1); // Fixed natural dual-chop animation speed (no speed upgrade!)
  particles.update(dt, viewW, L.streetH, L.eaveY, state.isPrecipitating(), {
    isSnowing: state.isSnowing(),
    fireworksActive: !!state.rt.events.fireworksActive && state.mode === 'playing',
    onFirework: () => sound.playFirework()
  });
  sound.updateAmbience(state.griddle.temp, state.hasAnyMeatOnGriddle(), state.griddle.flameLevel, state.isPrecipitating(), state.glass.pos, state.mode === 'playing');

  steamTick += dt;
  if (steamTick >= 0.20) {
    steamTick = 0;
    const hotFactor = Math.max(0, (state.griddle.temp - 55) / 75);
    if (hotFactor > 0.08 && L.meatZones) {
      for (const pk of ['beef', 'chicken', 'lamb']) {
        if (state.batches[pk].portions > 0) {
          const pz = L.meatZones[pk];
          particles.spawnSteam(pz.cx, pz.cy - 6, 1, 0.72 + hotFactor * 0.25, 0.22 * hotFactor);
          if (hotFactor > 0.45 && Math.random() < 0.35) particles.spawnSizzleSparks(pz.cx, pz.cy, 1);
        }
      }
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
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!reloaded) {
        reloaded = true;
        window.location.reload();
      }
    });
    navigator.serviceWorker.register('./sw.js?v=24').then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}
