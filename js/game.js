// Main Game Controller v6:
// - 100% Real-Time WIB Clock, Calendar & Live Weather (Open-Meteo + Offline Fallback)
// - Automatic Calendar Events: New Year 2027 (Fireworks + Crowd!), Ramadhan, Jumat Berkah, Malam Minggu, Tanggal Muda
// - Display Food Warming Rack on Hot Aluminum Griddle (Kuotie, Martabak Mini, Sosis/Bakso Bakar, Es Teh) + Custom Pricing
// - 1 Employee with Customizable Salary vs UMR 2026 (Assists Online & Runs Real-Time Offline Sales while Logged Out!)
// - All 6 Upgrades Expanded to Level 10 (NO cleaver speed upgrade — manual dual-chop stays crisp & tactile!)
// - Real-Life Economy: Ojol 18% Commission, Daily Fluctuating Market Prices, Spoilage vs Freezer Lv1-10, Data Quota, Hygiene, Health/Medicine

import {
  CUP_INGREDIENTS,
  BOX_CONDIMENTS,
  STOCK_ITEMS,
  UPGRADES,
  VEHICLES,
  LOCATIONS,
  HOMES,
  PHONES,
  HOUSEHOLD_ITEMS,
  WAITING_CHAIRS,
  MARTABAK_SIZES,
  getBurnerPeakTemp,
  FLAME_LEVELS,
  MEAL_OPTIONS,
  MEDICINE_OPTIONS,
  FUEL_OPTIONS,
  SERVICE_OPTIONS,
  TOKEN_OPTIONS,
  DATA_PLANS,
  EMPLOYEE_CANDIDATES,
  PROMO_CAMPAIGNS,
  SECRET_RECIPES,
  PACKAGING_TIERS,
  DAILY_MISSIONS,
  KUR_LOANS,
  KAMPUNG_GIFTS
} from './config.js';
import {
  INDONESIAN_BANKS,
  VALAS_CATALOG,
  SLIK_LABELS,
  formatMoney,
  formatMoneyShort
} from './world_economy.js';
import { sound } from './audio.js';
import { sprites } from './sprites.js';
import { ParticleSystem } from './particles.js';
import { FirstPersonHands } from './hands.js';
import { GameState } from './state.js';
import { GameRenderer } from './renderer.js';
import { searchCatalog, loadRegionData, renderWorldMapCanvas, haversineKm } from './world_map.js';
import { resolveStreetBiome } from './world_biomes.js';
import { cloudSave } from './cloud_save.js';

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
const hudCashIcon = document.getElementById('hud-cash-icon');
const hudCashText = document.getElementById('hud-cash-text');
const hudDanaIcon = document.getElementById('hud-dana-icon');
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
const btnOnlineToggle = document.getElementById('btn-online-toggle');
const hudOnlineLabel = document.getElementById('hud-online-label');
const btnMap = document.getElementById('btn-map');
const btnEmpire = document.getElementById('btn-empire');
const btnShop = document.getElementById('btn-shop');
const btnCloseStore = document.getElementById('btn-close-store');
const btnBgm = document.getElementById('btn-bgm');
const btnSound = document.getElementById('btn-sound');
const btnHelp = document.getElementById('btn-help');

const startOverlay = document.getElementById('start-overlay');
const startRtInfo = document.getElementById('start-rt-info');
const btnStartPlay = document.getElementById('btn-start-play');
const btnContinuePlay = document.getElementById('btn-continue-play');
const btnStartCloud = document.getElementById('btn-start-cloud');
const continueMoneySpan = document.getElementById('continue-money');

// Home / Menu Hub Modal
const prepModal = document.getElementById('prep-modal');
const prepDateTitle = document.getElementById('prep-date-title');
const prepCashIcon = document.getElementById('prep-cash-icon');
const prepCashSpan = document.getElementById('prep-cash');
const prepDanaLbl = document.getElementById('prep-dana-lbl');
const prepDanaSpan = document.getElementById('prep-dana');
const prepStatusBadge = document.getElementById('prep-status-badge');
const prepHomeName = document.getElementById('prep-home-name');
const btnPrepCloud = document.getElementById('btn-prep-cloud');
const btnPrepWallet = document.getElementById('btn-prep-wallet');
const prepRtClock = document.getElementById('prep-rt-clock');
const prepRtWeather = document.getElementById('prep-rt-weather');
const prepCityLabel = document.getElementById('prep-city-label');
const btnHourMinus = document.getElementById('btn-hour-minus');
const btnHourPlus = document.getElementById('btn-hour-plus');
const btnPrepWorldmap = document.getElementById('btn-prep-worldmap');
const btnPrepEmpire = document.getElementById('btn-prep-empire');
const prepEventStrip = document.getElementById('prep-event-strip');

// Cloud Firestore Save Modal
const cloudModal = document.getElementById('cloud-modal');
const cloudStatusSub = document.getElementById('cloud-status-sub');
const cloudMyIdInput = document.getElementById('cloud-my-id');
const cloudLastSyncTxt = document.getElementById('cloud-last-sync-txt');
const cloudRestoreInput = document.getElementById('cloud-restore-input');
const btnCloseCloud = document.getElementById('btn-close-cloud');
const btnCopyCloudId = document.getElementById('btn-copy-cloud-id');
const btnCloudPush = document.getElementById('btn-cloud-push');
const btnCloudPull = document.getElementById('btn-cloud-pull');
const btnExportOfflineCode = document.getElementById('btn-export-offline-code');
const btnHelpCloud = document.getElementById('btn-help-cloud');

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
const btnOpenCart = document.getElementById('btn-open-cart');

// In-Shift Shop
const shopModal = document.getElementById('shop-modal');
const shopCashIcon = document.getElementById('shop-cash-icon');
const shopCashSpan = document.getElementById('shop-cash');
const shopDanaLbl = document.getElementById('shop-dana-lbl');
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
const walletModalTitle = document.getElementById('wallet-modal-title');
const walletFeeNote = document.getElementById('wallet-fee-note');
const walletCashLbl = document.getElementById('wallet-cash-lbl');
const walletCashEl = document.getElementById('wallet-cash');
const walletDanaLbl = document.getElementById('wallet-dana-lbl');
const walletDanaEl = document.getElementById('wallet-dana');
const walletTxList = document.getElementById('wallet-tx-list');
const btnCloseWallet = document.getElementById('btn-close-wallet');
const btnWithdrawDana = document.getElementById('btn-withdraw-dana');
const btnWd100 = document.getElementById('btn-wd-100');
const btnWd500 = document.getElementById('btn-wd-500');
const btnWd1m = document.getElementById('btn-wd-1m');
const btnDep500 = document.getElementById('btn-dep-500');
const btnOpenBankFromWallet = document.getElementById('btn-open-bank-from-wallet');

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
    sound.pauseBgm(false);
    if (state.mode === 'playing' || state.mode === 'paused' || state.mode === 'home') {
      const rep = state.processOfflineEmployeeShift();
      if (state.mode === 'home') renderPrepModal();
      else updateHud(true);
      if (rep) showOfflineReportModal(rep);
    }
  } else {
    sound.pauseBgm(true);
    state.persist(true);
  }
});
window.addEventListener('pagehide', () => state.persist(true));
window.addEventListener('beforeunload', () => state.persist(true));
window.addEventListener('pointerdown', () => requestScreenWakeLock(), { passive: true });
requestScreenWakeLock();

const state = new GameState();
state.onPersistCallback = (saveObj, immediate) => cloudSave.scheduleSave(saveObj, immediate);
const particles = new ParticleSystem();
const hands = new FirstPersonHands();
const renderer = new GameRenderer();

// Active-country currency formatters (Rp in Indonesia, € in Germany/EU, $ in USA, ¥ in Japan, etc.!)
const fmt = (idr) => state.fmt(idr);
const fmtShort = (idr) => state.fmtShort(idr);
const fmtHud = (idr) => state.fmtHud(idr);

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
let currentEmpireTab = 'branches';

const pointer = { down: false, startX: 0, startY: 0, startZone: null, swipeConsumed: false };

let isForceLandscape = false;
let userPrefersPortrait = false;

function syncHudClearance() {
  if (!hudBar || hudBar.classList.contains('hidden')) return;
  // Use pre-transform local DOM offsets so clearance stays exact even in 90deg CSS Virtual Landscape!
  const clearPx = Math.max(24, Math.round((hudBar.offsetTop || 3) + (hudBar.offsetHeight || 24) + 3));
  if (Math.abs((renderer.safeTop || 36) - clearPx) > 1) {
    renderer.setSafeTop(clearPx);
    renderer.computeLayout(viewW, viewH);
  }
}

if (typeof ResizeObserver !== 'undefined' && hudBar) {
  new ResizeObserver(() => syncHudClearance()).observe(hudBar);
}

// Otomatis Horizontal (Native Hardware Landscape + Fallback 90deg Virtual Landscape untuk HP dengan Auto-Rotate OFF / iOS!)
const dokEl = document.getElementById('dok-bahan');
const quickMenuPopover = document.getElementById('quick-menu-popover');
const qmpMixBar = document.getElementById('qmp-mix-bar');
const qmpList = document.getElementById('qmp-list');
const qmpMixFoot = document.getElementById('qmp-mix-foot');
const btnQmpMatchOrder = document.getElementById('btn-qmp-match-order');
const btnQmpStartMix = document.getElementById('btn-qmp-start-mix');
const qmpQtyLbl = document.getElementById('qmp-qty-lbl');
const btnQmpClose = document.getElementById('btn-qmp-close');
const btnQmpEdit = document.getElementById('btn-qmp-edit');
const btnRotateScreen = document.getElementById('btn-rotate-screen');
let qmpSelectedMenuIds = [];

async function tryEnterNativeLandscape() {
  if (userPrefersPortrait) return;
  try {
    if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
      await document.documentElement.requestFullscreen();
    }
    if (screen.orientation && typeof screen.orientation.lock === 'function') {
      await screen.orientation.lock('landscape');
    }
  } catch { /* fallback seamlessly to 90deg CSS Virtual Landscape! */ }
  setTimeout(resizeCanvas, 160);
}

if (btnRotateScreen) {
  btnRotateScreen.addEventListener('click', async () => {
    sound.init();
    const currentlyLandscape = isForceLandscape || ((window.innerWidth || 0) >= (window.innerHeight || 0));
    if (currentlyLandscape) {
      userPrefersPortrait = true;
      try {
        if (screen.orientation && typeof screen.orientation.unlock === 'function') screen.orientation.unlock();
        if (document.fullscreenElement && document.exitFullscreen) await document.exitFullscreen();
      } catch { /* ignore */ }
      resizeCanvas();
      showToast('📱 Mode Portrait', 1800);
    } else {
      userPrefersPortrait = false;
      resizeCanvas();
      await tryEnterNativeLandscape();
      showToast('📱 Mode Horizontal!', 1800);
    }
  });
}

function resizeCanvas() {
  const isPlaying = state.mode === 'playing';
  if (appShell) appShell.classList.toggle('dok-on', isPlaying); /* dok bahan di bawah saat main */
  if (!isPlaying) closeQuickMenuPopover();

  // Measure EXACT true visible viewport (immune to Chrome Android URL bar & bottom nav bar clipping!)
  const vv = window.visualViewport;
  const vpLeft = vv ? Math.round(vv.offsetLeft || 0) : 0;
  const vpTop = vv ? Math.round(vv.offsetTop || 0) : 0;
  const realW = Math.max(280, Math.floor(Math.min(
    document.documentElement.clientWidth || Infinity,
    window.innerWidth || Infinity,
    vv ? vv.width : Infinity
  )));
  const realH = Math.max(240, Math.floor(Math.min(
    document.documentElement.clientHeight || Infinity,
    window.innerHeight || Infinity,
    vv ? vv.height : Infinity
  )));
  const nativeLandscape = realW >= realH;

  // Jika HP tegak (portrait) & pemain tidak memilih portrait -> otomatis putar 90deg Horizontal presisi di tengah visualViewport!
  // Begitu HP miring secara hardware (nativeLandscape) -> matikan CSS rotate & pakai layar lebar asli!
  isForceLandscape = !nativeLandscape && !userPrefersPortrait;
  const effectiveLandscape = nativeLandscape || isForceLandscape;

  document.body.classList.toggle('force-landscape', isForceLandscape);
  let shellW, shellH;
  if (isForceLandscape) {
    shellW = realH;
    shellH = realW;
    if (appShell) {
      appShell.classList.add('is-landscape');
      appShell.style.left = `${vpLeft + realW / 2}px`;
      appShell.style.top = `${vpTop + realH / 2}px`;
      appShell.style.width = `${shellW}px`;
      appShell.style.height = `${shellH}px`;
    }
  } else {
    shellW = effectiveLandscape ? Math.min(980, realW) : Math.min(520, realW);
    shellH = realH;
    if (appShell) {
      appShell.classList.toggle('is-landscape', effectiveLandscape);
      appShell.style.left = '';
      appShell.style.top = '';
      appShell.style.width = '';
      appShell.style.height = `${shellH}px`;
    }
  }

  // Exact canvas dimensions matching shellH - dokH with ZERO bottom clipping!
  const dokH = isPlaying ? (effectiveLandscape ? 44 : 62) : 0;
  const exactCanvasW = Math.max(280, Math.round(shellW));
  const exactCanvasH = Math.max(180, Math.round(shellH - dokH));
  canvas.style.width = `${exactCanvasW}px`;
  canvas.style.height = `${exactCanvasH}px`;

  const safeBot = (isForceLandscape || isPlaying) ? 0 : (safeBottomProbe ? Math.round(safeBottomProbe.getBoundingClientRect().height || 0) : 0);
  renderer.setSafeBottom(safeBot);
  // Cap DPR to 1.5 on phones (cuts GPU pixel fill work by 44% -> keeps phone cool while razor-sharp!)
  const maxDpr = Math.min(realW, realH) <= 900 ? 1.5 : 2;
  const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
  viewW = exactCanvasW;
  viewH = exactCanvasH;
  canvas.width = Math.round(viewW * dpr);
  canvas.height = Math.round(viewH * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  syncHudClearance();
  renderer.computeLayout(viewW, viewH);
}
window.addEventListener('resize', resizeCanvas);
window.addEventListener('orientationchange', () => setTimeout(resizeCanvas, 180));
if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeCanvas);
  window.visualViewport.addEventListener('scroll', resizeCanvas);
}
resizeCanvas();
sprites.init();
state.syncLiveWeather(true).then(() => {
  syncStartOverlay();
  if (state.mode === 'playing') updateHud();
  if (state.mode === 'home') renderPrepModal();
});

function syncStartOverlay() {
  state.refreshRealTime();
  const ev = state.rt.events.primary;
  const season = state.rt.season ? ` • ${state.rt.season.icon} ${state.rt.season.label}` : '';
  const evLine = ev ? `<br/><strong style="color:#fde047;">${ev.icon} ${ev.title}</strong>` : '';
  startRtInfo.innerHTML = `
    <strong>📅 ${state.rt.dayName} • ${state.rt.clockText} ${state.rt.tzLabel}</strong> • ${state.liveWeather.icon} ${state.liveWeather.label} ${state.liveWeather.tempC}°C${season}${evLine}<br/>
    Hari baru mulai jam <strong>18.00</strong> (bisa maju/mundur • kompor mati), musim/bulan ikut dunia nyata, &amp; <strong>Jual Online</strong> bisa diatur ON/OFF!
  `;
  // Protect player save: if save exists, ONLY show "Lanjut Jualan" so players never accidentally start over!
  if (state.hasSavedProgress) {
    btnContinuePlay.classList.remove('hidden');
    continueMoneySpan.textContent = fmt(state.getTotalMoney());
    btnStartPlay.classList.add('hidden');
  } else {
    btnContinuePlay.classList.add('hidden');
    btnStartPlay.classList.remove('hidden');
    btnStartPlay.textContent = '🔥 Mulai Persiapan & Jualan';
  }
  sound.setMuted(!!state.save.muted);
  sound.setBgmMuted(!!state.save.bgmMuted);
  sound.setBgmMode(state.rt?.events?.isNewYearEvent ? 'newyear' : 'cozy');
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
  if (btnBgm) {
    btnBgm.textContent = state.save.bgmMuted ? '🔕' : '🎵';
    btnBgm.classList.toggle('muted-off', !!state.save.bgmMuted);
  }
}
syncStartOverlay();

function showToast(msg, durationMs = 2600) {
  eventToast.textContent = msg;
  eventToast.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => eventToast.classList.add('hidden'), durationMs);
}

let _lastHudKey = '';
function updateHud(force = false) {
  const econ = state.getEconomy();
  const evList = state.rt.events.list || [];
  // Avoid duplicating "Happy New Year" right above the cart's own Happy New Year neon fascia signboard!
  const bannerEv = evList.find((x) => x.id !== 'new_year_decor') || null;
  const hPct = Math.round(state.save.hunger);
  const clk = state.getClockText();
  const lowStock = state.hasLowStock();
  const onlineOn = !!state.save.onlineSellingEnabled;
  const bgmOff = !!state.save.bgmMuted;
  const evTxt = (bannerEv && state.mode === 'playing') ? `${bannerEv.icon} ${bannerEv.title} ▸` : '';
  const hudKey = `${state.rt.dayShort}|${clk}|${state.liveWeather.icon}|${state.liveWeather.tempC}|${hPct}|${state.save.isSick}|${econ.currencyCode}|${state.save.cash}|${state.save.dana}|${lowStock}|${onlineOn}|${bgmOff}|${evTxt}`;
  if (!force && hudKey === _lastHudKey) return;
  _lastHudKey = hudKey;

  if (hudDayText) hudDayText.textContent = state.rt.dayShort || 'Sen';
  if (clk !== lastHudClock) {
    hudClockText.textContent = clk;
    lastHudClock = clk;
  }
  hudWeatherIcon.textContent = state.liveWeather.icon;
  hudTempText.textContent = `${state.liveWeather.tempC}°`;

  hudEatIcon.textContent = state.save.isSick ? '🤒' : '🍽️';
  hudHungerText.textContent = `${hPct}%`;
  btnEat.classList.toggle('low', hPct < 28 || state.save.isSick);
  if (hudCashIcon) hudCashIcon.textContent = econ.cashIcon;
  if (hudCashText) hudCashText.textContent = fmtHud(state.save.cash);
  if (hudDanaIcon) hudDanaIcon.textContent = econ.ewalletIcon;
  if (hudDanaText) hudDanaText.textContent = fmtHud(state.save.dana);
  shopBadge.classList.toggle('hidden', !lowStock);

  if (btnOnlineToggle && hudOnlineLabel) {
    btnOnlineToggle.classList.toggle('online-on', onlineOn);
    hudOnlineLabel.textContent = onlineOn ? 'ON' : 'OFF';
  }
  if (btnBgm) {
    btnBgm.textContent = bgmOff ? '🔕' : '🎵';
    btnBgm.classList.toggle('muted-off', bgmOff);
  }
  sound.setBgmMode(state.rt?.events?.isNewYearEvent ? 'newyear' : 'cozy');

  if (evTxt) {
    eventBanner.textContent = evTxt;
    eventBanner.classList.remove('hidden');
  } else {
    eventBanner.classList.add('hidden');
  }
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
  if (L.qrisStand && hitRect(x, y, L.qrisStand, 4)) return { type: 'wallet' };
  if (L.walletBtn && hitRect(x, y, L.walletBtn, 4)) return { type: 'wallet' };
  if (L.cleanBtn && hitRect(x, y, L.cleanBtn, 4)) return { type: 'cleanBtn' };
  if (L.oilBottles && hitRect(x, y, L.oilBottles, 4)) return { type: 'oilBottles' };
  if (hitRect(x, y, L.bagZone, 8)) return { type: 'bag' };
  if (L.storeToggleBtn && hitRect(x, y, L.storeToggleBtn, 3)) return { type: 'storeToggle' };
  if (L.displayRack && hitRect(x, y, L.displayRack, 3)) return { type: 'displayBeef' };
  if (hitRect(x, y, L.lpgTank, 3)) return { type: 'lpgTank' };
  if (L.oilTank && hitRect(x, y, L.oilTank, 3)) return { type: 'oilBottles' };
  for (const fb of L.flameBtns) if (hitRect(x, y, fb, 3)) return { type: 'flameBtn', level: fb.level };
  if (hitRect(x, y, L.trashBtn, 3)) return { type: 'trashBtn' };
  if (L.doughZone && hitRect(x, y, L.doughZone, 3)) return { type: 'doughZone' };
  if (L.cupZone && hitRect(x, y, L.cupZone, 3)) return { type: 'cupZone' };
  if (L.cutZone && hitRect(x, y, L.cutZone, 3)) return { type: 'cutZone' };
  if (L.boxZone && hitRect(x, y, L.boxZone, 3)) return { type: 'boxZone' };
  if (L.wokZone && hitRect(x, y, L.wokZone, 3)) return { type: 'wokSlot', slotIndex: 0 };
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
  const target = L.wokZone || L.meatZone;
  const res = state.drizzleWokOil();
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(target.cx, target.cy - 8, res.reason, '#fca5a5', 10.5);
    return;
  }
  sound.playOilSplash(1.0);
  particles.spawnSizzleSparks(target.cx, target.cy, 12);
  particles.spawnSteam(target.cx, target.cy - 6, 5, 1.0, 0.28);
  particles.spawnPopup(target.cx, target.cy - 8, `🛢️ Minyak Wajan ${res.wokOilPct}% (Stok ${res.remaining})`, '#fde047', 11);
  updateHud();
}

function actionCleanGriddle() {
  const L = renderer.layout;
  const target = L.wokZone || L.meatZone;
  const px = L.cleanBtn ? (L.cleanBtn.x + 44) : target.cx;
  const py = L.cleanBtn ? (L.cleanBtn.y + 12) : (target.cy - 10);
  if (state.cleanGriddle()) {
    sound.playScrapeClean();
    particles.spawnSteam(target.cx, target.cy, 4, 0.8, 0.22);
    particles.spawnPopup(px, py, `🧹 Bersih ${Math.round(state.save.hygiene)}%`, '#5eead4', 12);
    syncDokBahanState();
  } else {
    particles.spawnPopup(px, py, 'Wajan kinclong ✓', '#86efac', 11);
  }
}

// Tap Live Order Ticket Strip on top of Talenan Seng:
// - If ALL ordered boxes are ready -> delivers complete order bundle at once!
// - If current box is packed but more boxes still needed -> saves box into holding tray (stagedBoxes)!
function actionTapDisplayRack() {
  const L = renderer.layout;
  const rack = L.displayRack;
  const front = state.getFrontCustomer();

  if (state.canDeliverCompleteOrder()) {
    actionDeliverToBag();
    return;
  }

  if (state.cutBoard.stage === 'boxed') {
    actionStageOrDeliver();
    return;
  }

  if (front && front.order) {
    particles.spawnPopup(rack.cx, rack.y - 4, `📋 ${front.style.name}: ${front.order.shortText}`, '#fef08a', 11);
  } else {
    particles.spawnPopup(rack.cx, rack.y - 4, '⏳ Menunggu pembeli datang memesan...', '#cbd5e1', 11);
  }
}

function actionSelectBatchSize(n) {
  const L = renderer.layout;
  const res = state.setBatchSize(n);
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(L.doughZone.cx, L.doughZone.y - 6, res.reason, '#fca5a5', 10);
    return;
  }
  sound.playSwitchClick();
  const msg = n === 1
    ? '⚪ 1 Porsi (1 Bola Kulit → 1 Dus)'
    : `⚪ ${n} Porsi Sekaligus (${n} Bola Kulit → Potong ${n} Dus!)`;
  particles.spawnPopup(L.doughZone.cx, L.doughZone.y - 6, msg, n > 1 ? '#7dd3fc' : '#fef08a', 10.5);
}

// ==================== AUTHENTIC MARTABAK TELOR ACTIONS (7 REAL STAGES!) ====================
function actionTapDoughStation() {
  const L = renderer.layout;
  const dz = L.doughZone;
  const res = state.startOrSpinDough();
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(dz.cx, dz.cy - 8, res.reason, '#fca5a5', 11);
    return;
  }
  if (res.action === 'spread') {
    const ws = L.wokSlots[res.slotIndex] || L.wokZone;
    hands.trigger('spreadDough', { slotIndex: res.slotIndex });
    sound.playOilSplash(0.75);
    particles.spawnSteam(ws.cx, ws.cy - 4, 5, 0.9, 0.25);
    const bp = res.batchPortions || 1;
    particles.spawnPopup(ws.cx, ws.cy - 10, bp > 1 ? `⚪ Kulit BESAR ${bp}P di Wajan!` : '⚪ Kulit 1P di Wajan!', '#86efac', 11);
    return;
  }
  hands.trigger('tossDough');
  sound.playDoughSlap(res.stretches || 1);
  state.screenShake = 0.45;
  particles.spawnChopBurst(dz.cx, dz.cy, ['#fffbeb', '#fde68a', '#f5e6cc'], 6);
  if (res.action === 'start' && (res.batchPortions || 1) > 1) {
    particles.spawnPopup(dz.cx, dz.cy - 12, `⚪ Gabung ${res.batchPortions} Bola Kulit!`, '#7dd3fc', 11);
  } else if (res.ready) {
    particles.spawnPopup(dz.cx, dz.cy - 12, `✨ Kulit ${res.batchPortions || 1}P Tipis! Ketuk Wajan`, '#86efac', 11);
    if (res.amazedForeign) {
      const front = state.getFrontCustomer();
      const fx = front ? front.visualX * L.w : L.w * 0.35;
      particles.spawnPopup(fx, L.streetH * 0.42, `🤩 Wow! 🇮🇩 Fame ${state.getCountryFame()}%`, '#fde047', 12);
    }
  }
}

function actionAddEgg() {
  const L = renderer.layout;
  const res = state.addEggToCup();
  const btn = L.addChickenEggBtn;
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(btn.x + btn.w / 2, btn.y - 6, res.reason, '#fca5a5', 10.5);
    return;
  }
  sound.playEggCrack();
  hands.trigger('addTopping', { tx: btn.x + btn.w / 2, ty: btn.y, dx: L.cupZone.cx, dy: L.cupZone.cy, tool: 'tongs' });
  particles.spawnSplash(L.cupZone.cx, L.cupZone.cy, '#fde047', false, 9);
  // Tanpa teks popup melayang saat memasukkan telur agar tidak menutupi area masak!
}

/* Dok Kontrol Cepat di Bawah Layar: [📋 Menu (Pop-Up Template & Multi-Pilih 2P/3P!)] + [1 Porsi / 2 Porsi / 3 Porsi] ┃ [Acar | Kecap | Sambal] */
function closeQuickMenuPopover() {
  if (quickMenuPopover) quickMenuPopover.classList.add('hidden');
  qmpSelectedMenuIds = [];
}

function getUnfulfilledOrderMenus() {
  const front = state.getFrontCustomer();
  if (!front || !Array.isArray(front.order?.items)) return [];
  return front.order.items.filter((it) => !it.fulfilled);
}

function renderQuickMenuPopover() {
  if (!qmpList) return;
  const portions = Math.max(1, Math.min(3, state.selectedBatchSize || 1));
  if (qmpSelectedMenuIds.length > portions) {
    qmpSelectedMenuIds = qmpSelectedMenuIds.slice(0, portions);
  }
  if (qmpQtyLbl) {
    qmpQtyLbl.textContent = portions > 1
      ? `${portions} Porsi • Pilih ${qmpSelectedMenuIds.length}/${portions}`
      : '1 Porsi';
  }

  const activeMenus = state.getActiveMenus();
  const unfulfilled = getUnfulfilledOrderMenus();
  const orderedCountMap = {};
  for (const it of unfulfilled) {
    if (it.menuId) orderedCountMap[it.menuId] = (orderedCountMap[it.menuId] || 0) + 1;
  }
  const pickedCountMap = {};
  for (const id of qmpSelectedMenuIds) {
    pickedCountMap[id] = (pickedCountMap[id] || 0) + 1;
  }

  // Multi-select slot bar (shown whenever 2 Porsi or 3 Porsi is active — lets you mix 2-3 DIFFERENT menus!)
  if (qmpMixBar) {
    if (portions > 1) {
      qmpMixBar.classList.remove('hidden');
      qmpMixBar.innerHTML = '';
      for (let i = 0; i < portions; i++) {
        const mid = qmpSelectedMenuIds[i];
        const mObj = mid ? state.getMenuItemById(mid) : null;
        const chip = document.createElement('button');
        chip.type = 'button';
        chip.className = `qmp-slot-chip${mObj ? '' : ' empty'}`;
        if (mObj) {
          const shortNm = mObj.name.replace(/^Martabak\s+/i, '').slice(0, 11);
          chip.textContent = `#${i + 1} ${shortNm} ✕`;
          chip.addEventListener('click', (e) => {
            e.stopPropagation();
            qmpSelectedMenuIds.splice(i, 1);
            sound.playBunPickup();
            renderQuickMenuPopover();
          });
        } else {
          chip.textContent = `#${i + 1} Pilih menu...`;
          chip.disabled = true;
        }
        qmpMixBar.appendChild(chip);
      }
      if (qmpSelectedMenuIds.length > 0) {
        const clr = document.createElement('button');
        clr.type = 'button';
        clr.className = 'qmp-mix-clear';
        clr.textContent = '↺';
        clr.title = 'Ulang pilihan';
        clr.addEventListener('click', (e) => {
          e.stopPropagation();
          qmpSelectedMenuIds = [];
          renderQuickMenuPopover();
        });
        qmpMixBar.appendChild(clr);
      }
    } else {
      qmpMixBar.classList.add('hidden');
    }
  }

  qmpList.innerHTML = '';
  activeMenus.forEach((m) => {
    const sz = state.getMenuItemSize(m);
    const mult = portions === 1 ? 1 : 1; // Show per-portion specs clearly in multi-pick mode
    const needBuns = Math.max(1, Math.round((sz.doughMult || 1) * mult));
    const needEggs = Math.max(1, (m.eggs || 2) * mult);
    const needBeef = Math.max(1, Math.round((sz.beefMult || 1) * mult));
    const okStock = (state.save.stock.buns || 0) >= needBuns
      && (state.save.stock.eggs || 0) >= needEggs
      && (state.save.stock.beef || 0) >= needBeef;
    const ordCnt = orderedCountMap[m.id] || 0;
    const pickCnt = pickedCountMap[m.id] || 0;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `qmp-item-btn${ordCnt > 0 ? ' qmp-ordered' : ''}${pickCnt > 0 ? ' qmp-picked' : ''}${!okStock ? ' qmp-low' : ''}`;
    btn.dataset.menuId = m.id;
    const ordTag = ordCnt > 1 ? `⭐×${ordCnt} ` : (ordCnt === 1 ? '⭐ ' : '');
    const pickBadge = pickCnt > 0 ? `<span class="qmp-item-badge">✓×${pickCnt}</span>` : '';
    btn.innerHTML = `
      <span class="qmp-item-name">${ordTag}${m.name}${pickBadge}</span>
      <span class="qmp-item-meta">🥚${m.eggs}T • ${sz.short} • ${fmtShort(m.priceIdr)}</span>
    `;
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      if (portions === 1) {
        actionStartAutoPrepMenu(m.id);
      } else {
        if (qmpSelectedMenuIds.length >= portions) {
          sound.playError();
          showToast(`Sudah memilih ${portions}/${portions} menu! Tekan 🍳 Mulai Racik atau hapus chip di atas.`, 2000);
          return;
        }
        qmpSelectedMenuIds.push(m.id);
        sound.playBunPickup();
        renderQuickMenuPopover();
      }
    });
    qmpList.appendChild(btn);
  });

  // Footer with "⭐ Sesuai Pesanan" & "🍳 Mulai Racik" for 2P / 3P mixed selection
  if (qmpMixFoot) {
    if (portions > 1) {
      qmpMixFoot.classList.remove('hidden');
      if (btnQmpMatchOrder) {
        const canMatch = unfulfilled.length >= 2;
        btnQmpMatchOrder.classList.toggle('hidden', !canMatch);
        if (canMatch) {
          const takeN = Math.min(portions, unfulfilled.length);
          btnQmpMatchOrder.textContent = `⭐ Pesanan (${takeN}P)`;
        }
      }
      if (btnQmpStartMix) {
        const cnt = qmpSelectedMenuIds.length;
        const totEggs = qmpSelectedMenuIds.reduce((s, id) => s + (state.getMenuItemById(id)?.eggs || 2), 0);
        const totPrice = qmpSelectedMenuIds.reduce((s, id) => s + (state.getMenuItemById(id)?.priceIdr || 25000), 0);
        btnQmpStartMix.disabled = cnt === 0;
        btnQmpStartMix.textContent = cnt === 0
          ? `Pilih ${portions} Menu di Atas`
          : `🍳 Racik ${cnt}P (🥚${totEggs}T • ${fmtShort(totPrice)})`;
      }
    } else {
      qmpMixFoot.classList.add('hidden');
    }
  }
}

function toggleQuickMenuPopover() {
  if (!quickMenuPopover || state.mode !== 'playing') return;
  sound.init(); requestScreenWakeLock();
  const willOpen = quickMenuPopover.classList.contains('hidden');
  if (willOpen) {
    qmpSelectedMenuIds = [];
    renderQuickMenuPopover();
    quickMenuPopover.classList.remove('hidden');
    sound.playBunPickup();
  } else {
    closeQuickMenuPopover();
  }
}

function actionStartAutoPrepMenu(menuOrIds) {
  if (state.mode !== 'playing') return;
  sound.init(); requestScreenWakeLock();
  const res = state.startAutoPrepMenu(menuOrIds, state.selectedBatchSize || 1);
  if (!res.ok) {
    sound.playError();
    showToast(res.reason, 2400);
    return;
  }
  closeQuickMenuPopover();
  if (res.lowOilWarn) {
    showToast('🛢️ Minyak wajan menipis — jangan lupa tuang minyak!', 2200);
  }
  syncDokBahanState();
}

if (btnQmpMatchOrder) {
  btnQmpMatchOrder.addEventListener('click', (e) => {
    e.stopPropagation();
    const portions = Math.max(1, Math.min(3, state.selectedBatchSize || 1));
    const unfulfilled = getUnfulfilledOrderMenus();
    const picks = unfulfilled.slice(0, portions).map((it) => it.menuId).filter(Boolean);
    if (!picks.length) return;
    qmpSelectedMenuIds = picks;
    sound.playBunPickup();
    renderQuickMenuPopover();
  });
}
if (btnQmpStartMix) {
  btnQmpStartMix.addEventListener('click', (e) => {
    e.stopPropagation();
    if (!qmpSelectedMenuIds.length) return;
    actionStartAutoPrepMenu([...qmpSelectedMenuIds]);
  });
}

function actionCycleQuickQty() {
  if (state.mode !== 'playing') return;
  sound.init(); requestScreenWakeLock();
  if (state.autoPrep) { sound.playError(); showToast('Sedang meracik adonan...'); return; }
  const next = ((state.selectedBatchSize || 1) % 3) + 1;
  const r = state.setBatchSize(next);
  if (!r.ok) {
    sound.playError();
    showToast(r.reason, 2000);
    return;
  }
  sound.playBunPickup();
  syncDokBahanState();
  if (quickMenuPopover && !quickMenuPopover.classList.contains('hidden')) {
    renderQuickMenuPopover();
  }
}

if (btnQmpClose) btnQmpClose.addEventListener('click', closeQuickMenuPopover);
if (btnQmpEdit) {
  btnQmpEdit.addEventListener('click', () => {
    closeQuickMenuPopover();
    currentShopTab = 'menu';
    openShopModal();
  });
}

function isiDokBahan() {
  if (!dokEl || dokEl.childElementCount) return;

  // ERGONOMI JEMPOL KANAN:
  // KIRI (Jarang/Packing): [🧹 Bersih] [🛢️ Siram] | [🥗 Acar] [🍯 Kecap] [🌶️ Sambal]
  // KANAN (PALING SERING DIJANGKAU JEMPOL KANAN!): [1P / 2P / 3P] [📋 MENU]

  // 1. Kiri: Utilitas Gerobak (Bersih Wajan & Tuang Minyak Goreng)
  const cleanBtn = document.createElement('button');
  cleanBtn.type = 'button';
  cleanBtn.id = 'btn-dok-clean';
  cleanBtn.className = 'dok-util-btn';
  cleanBtn.innerHTML = `<span class="dok-util-ico">🧹</span><span class="dok-lbl" id="dok-clean-lbl">90%</span>`;
  cleanBtn.setAttribute('aria-label', 'Bersihkan wajan dan meja');
  cleanBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); closeQuickMenuPopover(); sound.init(); actionCleanGriddle(); });
  dokEl.appendChild(cleanBtn);

  const oilBtn = document.createElement('button');
  oilBtn.type = 'button';
  oilBtn.id = 'btn-dok-oil';
  oilBtn.className = 'dok-util-btn';
  oilBtn.innerHTML = `<span class="dok-util-ico">🛢️</span><span class="dok-lbl" id="dok-oil-lbl">Siram</span>`;
  oilBtn.setAttribute('aria-label', 'Tuang minyak goreng ke wajan');
  oilBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); closeQuickMenuPopover(); sound.init(); actionDrizzleOil(); syncDokBahanState(); });
  dokEl.appendChild(oilBtn);

  // 2. Tengah-Kiri: Pelengkap Packing Dus (Acar, Kecap, Sambal)
  BOX_CONDIMENTS.forEach((it) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.dok = it.id;
    b.dataset.stockKey = it.stockKey;
    b.classList.add('dok-pack-item');
    const cleanLabel = it.short.replace(/^[\p{Extended_Pictographic}\uFE0F\u200D]+\s*/gu, '') || it.short;
    b.innerHTML = `<span class="dok-thumb-wrap"><img class="dok-thumb" src="./img/sprites/${it.basinSprite}.png" alt="" loading="lazy" /><small class="dok-stk"></small><span class="dok-chk" aria-hidden="true">✓</span></span><span class="dok-lbl">${cleanLabel}</span>`;
    b.setAttribute('aria-label', it.name);
    b.addEventListener('pointerdown', (e) => { e.preventDefault(); dokTap(it.id, b); });
    dokEl.appendChild(b);
  });

  // Pemisah menuju Zona Jempol Kanan!
  const sp = document.createElement('span');
  sp.className = 'sep';
  sp.setAttribute('aria-hidden', 'true');
  dokEl.appendChild(sp);

  // 3. KANAN: Satuan Jumlah Porsi (1P / 2P / 3P) — tepat di sebelah tombol Menu!
  const qtyBtn = document.createElement('button');
  qtyBtn.type = 'button';
  qtyBtn.id = 'btn-quick-qty';
  qtyBtn.className = 'dok-qty-btn';
  qtyBtn.innerHTML = `<span class="dok-qty-val" id="dok-qty-val">1P</span><span class="dok-lbl" id="dok-qty-lbl">1 Porsi</span>`;
  qtyBtn.setAttribute('aria-label', 'Ganti jumlah porsi (1, 2, atau 3 porsi)');
  qtyBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); actionCycleQuickQty(); });
  dokEl.appendChild(qtyBtn);

  // 4. PALING KANAN (JEMPOL KANAN UTAMA!): Tombol 📋 MENU!
  const menuBtn = document.createElement('button');
  menuBtn.type = 'button';
  menuBtn.id = 'btn-quick-menu';
  menuBtn.className = 'dok-menu-btn';
  menuBtn.innerHTML = `<span class="dok-menu-ico">📋</span><span class="dok-menu-txt"><strong>Menu</strong><small id="dok-menu-sub">Pilih &amp; Racik</small></span>`;
  menuBtn.setAttribute('aria-label', 'Buka pop-up daftar menu martabak');
  menuBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleQuickMenuPopover(); });
  dokEl.appendChild(menuBtn);
}
function dokTap(id, btn) {
  if (state.mode !== 'playing') return;
  sound.init(); requestScreenWakeLock();
  closeQuickMenuPopover();
  const item = [...CUP_INGREDIENTS, ...BOX_CONDIMENTS].find((x) => x.id === id);
  if (!item) return;
  const r = btn.getBoundingClientRect();
  const pt = getCanvasPos({ clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 });
  actionTapTrayBasin({ ...item, cx: pt.x, cy: pt.y });
  syncDokBahanState();
}
function syncDokBahanState() {
  if (!dokEl || !state.save || !state.save.stock) return;
  const cb = state.cutBoard || {};
  const isPackingNow = cb.stage === 'sliced' || cb.stage === 'boxed';
  const portions = Math.max(1, Math.min(3, state.selectedBatchSize || 1));
  const recBatch = state.getRecommendedBatchSize ? state.getRecommendedBatchSize() : 1;

  const menuBtn = document.getElementById('btn-quick-menu');
  const menuSub = document.getElementById('dok-menu-sub');
  if (menuBtn) {
    const wokEmpty = state.wokSlots?.[0]?.stage === 'empty';
    const hasCust = !!state.getFrontCustomer();
    menuBtn.classList.toggle('menu-ready-pulse', !state.autoPrep && wokEmpty && hasCust);
    menuBtn.classList.toggle('menu-busy', !!state.autoPrep);
    if (menuSub) {
      menuSub.textContent = state.autoPrep
        ? `Meracik ${state.autoPrep.menuName.slice(0, 9)}...`
        : `${state.getActiveMenus().length} Template`;
    }
  }
  const qtyVal = document.getElementById('dok-qty-val');
  const qtyLbl = document.getElementById('dok-qty-lbl');
  const qtyBtn = document.getElementById('btn-quick-qty');
  if (qtyVal && qtyVal.textContent !== `${portions}P`) qtyVal.textContent = `${portions}P`;
  if (qtyLbl && qtyLbl.textContent !== `${portions} Porsi`) qtyLbl.textContent = `${portions} Porsi`;
  if (qtyBtn) {
    qtyBtn.classList.toggle('qty-rec', recBatch > 1 && portions !== recBatch);
    qtyBtn.classList.toggle('qty-multi', portions > 1);
  }

  const cleanBtn = document.getElementById('btn-dok-clean');
  const cleanLbl = document.getElementById('dok-clean-lbl');
  if (cleanBtn && cleanLbl) {
    const hyg = Math.round(state.save.hygiene ?? 90);
    if (cleanLbl.textContent !== `${hyg}%`) cleanLbl.textContent = `${hyg}%`;
    cleanBtn.classList.toggle('util-warn', hyg < 45);
  }
  const oilBtn = document.getElementById('btn-dok-oil');
  const oilLbl = document.getElementById('dok-oil-lbl');
  if (oilBtn && oilLbl) {
    const oPct = Math.round(state.save.wokOilPct ?? 82);
    const oLow = oPct <= 22 || (state.save.stock.oil ?? 0) <= 4;
    const oTxt = oLow ? 'Tuang!' : `${oPct}%`;
    if (oilLbl.textContent !== oTxt) oilLbl.textContent = oTxt;
    oilBtn.classList.toggle('util-warn', oLow);
  }

  for (const b of dokEl.querySelectorAll('button[data-dok]')) {
    const id = b.dataset.dok;
    const small = b.querySelector('.dok-stk');
    const n = Math.max(0, Math.floor(state.save.stock[b.dataset.stockKey] || 0));
    const txt = String(n);
    if (small && small.textContent !== txt) small.textContent = txt;
    b.classList.toggle('habis', n <= 0);
    const inUse = (id === 'acar_timun' && !!cb.hasAcar)
      || (id === 'kecap_manis' && !!cb.hasKecap)
      || (id === 'sambal_cabai' && !!cb.hasSambal);
    b.classList.toggle('in-use', inUse);
    b.classList.toggle('pack-pulse', isPackingNow && b.classList.contains('dok-pack-item') && !inUse && n > 0);
  }
}
let dokTerakhirAktif = null;
setInterval(() => {
  const aktif = state.mode === 'playing';
  if (aktif !== dokTerakhirAktif) { dokTerakhirAktif = aktif; resizeCanvas(); }
  syncDokBahanState();
}, 250);
isiDokBahan();

function actionTapTrayBasin(item) {
  const L = renderer.layout;
  const res = state.addIngredientToCupOrBox(item);
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(item.cx, item.cy, res.reason, '#fca5a5', 10.5);
    return;
  }
  const dest = res.target === 'box' ? L.cutZone : L.cupZone;
  const tool = item.kind === 'box_side' ? 'ladle' : item.kind === 'powder' ? 'shaker' : 'tongs';
  if (item.kind === 'box_side') sound.playLiquidPour();
  else if (item.kind === 'powder') sound.playSpiceSprinkle();
  else sound.playVeggieGrab();
  hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: dest.cx, dy: dest.cy, tool, color: item.color });
  particles.spawnChopBurst(dest.cx, dest.cy, [item.color, item.accent || '#fde047'], 8);
  // Status bahan tampil lewat badge gelas & tanda ✓ hijau di dok bawah (tanpa popup teks menutupi area masak!)
}

function actionTapCupStation() {
  const L = renderer.layout;
  const cz = L.cupZone;
  const res = state.whiskMixingCup();
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(cz.cx, cz.cy - 10, res.reason, '#fca5a5', 10.5);
    return;
  }
  if (res.action === 'pour') {
    const ws = L.wokSlots[res.slotIndex] || L.wokZone;
    hands.trigger('pourCup', { slotIndex: res.slotIndex });
    sound.playOilSplash(1.25);
    particles.spawnSplash(ws.cx, ws.cy, '#facc15', false, 14);
    particles.spawnSteam(ws.cx, ws.cy - 6, 7, 1.0, 0.30);
    const bp = res.batchPortions || 1;
    particles.spawnPopup(ws.cx, ws.cy - 12, bp > 1 ? `CSSSH! Lipat 4x (Adonan ${bp}P → ${bp} Dus!)` : 'CSSSH! Ketuk 4x Lipat!', '#fde047', 10.5);
    return;
  }
  hands.trigger('whiskCup');
  sound.playCupWhisk(state.mixingCup.whiskCount);
  particles.spawnSplash(cz.cx, cz.cy - 4, '#fde047', true, 7);
  if (res.ready) {
    particles.spawnPopup(cz.cx, cz.cy - 12, '✓ Siap Tuang ke Wajan!', '#86efac', 11);
  }
}

function actionTapWokSlot(slotIndex = 0) {
  const L = renderer.layout;
  const ws = (L.wokSlots && L.wokSlots[slotIndex]) || L.wokZone;
  const res = state.interactWokSlot(slotIndex);
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(ws.cx, ws.cy - 8, res.reason, '#fca5a5', 10.5);
    return;
  }
  if (res.action === 'spread') {
    hands.trigger('spreadDough', { slotIndex });
    sound.playOilSplash(0.75);
    particles.spawnSteam(ws.cx, ws.cy - 4, 5, 0.9, 0.25);
    particles.spawnPopup(ws.cx, ws.cy - 10, '⚪ Kulit Terbentang!', '#86efac', 11);
  } else if (res.action === 'pour') {
    hands.trigger('pourCup', { slotIndex });
    sound.playOilSplash(1.25);
    particles.spawnSplash(ws.cx, ws.cy, '#facc15', false, 14);
    particles.spawnSteam(ws.cx, ws.cy - 6, 7, 1.0, 0.30);
    particles.spawnPopup(ws.cx, ws.cy - 12, 'CSSSH! Lipat 4 Sisi!', '#fde047', 11);
  } else if (res.action === 'fold') {
    hands.trigger('foldMartabak', { slotIndex: 0, foldIdx: res.foldIdx ?? (res.folds - 1) });
    sound.playDoughSlap(res.folds);
    particles.spawnSteam(ws.cx, ws.cy - 4, 4, 0.85, 0.22);
    if (res.done) {
      sound.playOilSplash(1.0);
      particles.spawnSizzleSparks(ws.cx, ws.cy, 8);
      particles.spawnPopup(ws.cx, ws.cy - 12, '🔥 Lipat Selesai! Goreng Sisi 1', '#fde047', 10.5);
    }
  } else if (res.action === 'folding_wait') {
    // Waiting fraction of a second for 4th flap smooth animation to finish!
  } else if (res.action === 'wait_cook') {
    if ((state.save.wokOilPct ?? 82) < 10) {
      sound.playError();
      particles.spawnPopup(ws.cx, ws.cy - 12, '⚠️ Wajan Kering! Tuang 🛢️ Minyak!', '#fca5a5', 10.5);
    } else {
      sound.playOilSplash(0.5);
      particles.spawnSteam(ws.cx, ws.cy - 6, 3, 0.7, 0.2);
      const heatLbl = res.flameLevel === 0 ? `♨️ Panas Sisa ${res.oilTemp}°C` : `Minyak ${res.oilTemp}°C`;
      particles.spawnPopup(ws.cx, ws.cy - 12, `🔥 ${res.cook}% (${heatLbl})`, '#fde047', 10.2);
    }
  } else if (res.action === 'baste') {
    hands.trigger('splashOil', { slotIndex });
    sound.playOilSplash(0.95);
    particles.spawnSizzleSparks(ws.cx, ws.cy, 10);
    particles.spawnSteam(ws.cx, ws.cy - 6, 4, 0.9, 0.25);
    particles.spawnPopup(ws.cx, ws.cy - 12, `🛢️ Siram! ${res.cook}%`, '#fde047', 10.5);
  } else if (res.action === 'flip') {
    hands.trigger('flipMartabak', { slotIndex });
    sound.playMartabakFlip();
    state.screenShake = 0.6;
    particles.spawnSizzleSparks(ws.cx, ws.cy, 12);
    particles.spawnSteam(ws.cx, ws.cy - 6, 6, 1.0, 0.28);
    particles.spawnPopup(ws.cx, ws.cy - 12, '🔄 Dibalik! Goreng Sisi 2', '#86efac', 11);
  } else if (res.action === 'lift') {
    hands.trigger('flipMartabak', { slotIndex });
    sound.playBunPickup();
    particles.spawnSteam(L.cutZone.cx, L.cutZone.cy - 6, 6, 1.0, 0.28);
    const cutsNeed = res.maxCuts || 3;
    const splitMsg = res.splitCount > 1 ? ` → Bagi ${res.splitCount} Dus!` : '!';
    particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 12, `🔪 Potong ${cutsNeed}x${splitMsg}`, '#fde047', 10.5);
  } else if (res.action === 'discard_burnt') {
    sound.playError();
    particles.spawnPopup(ws.cx, ws.cy - 8, '🗑️ Gosong dibuang', '#fca5a5', 11);
  }
}

function actionTapCutBoard() {
  const L = renderer.layout;
  const cb = state.cutBoard;
  if (cb.stage === 'none') {
    if (state.canDeliverCompleteOrder()) {
      actionDeliverToBag();
      return;
    }
    const readyIdx = state.wokSlots.findIndex((s) => s.stage === 'frying2' && s.side2Cook >= 78);
    if (readyIdx >= 0) { actionTapWokSlot(readyIdx); return; }
    particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 8, 'Goreng Martabak dulu!', '#fde047', 10.5);
    return;
  }
  if (cb.stage === 'cooked') {
    const res = state.sliceCutBoard();
    if (res.ok) {
      hands.trigger('cutMartabak');
      sound.playMartabakCut(res.cuts);
      state.screenShake = 0.85;
      particles.spawnCrumbs(L.cutZone.cx, L.cutZone.cy);
      if (res.done) {
        const spTxt = res.splitCount > 1 ? ` → Bagi ${res.splitCount} Dus!` : ' → Ketuk Dus!';
        particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 12, `✨ Potong Selesai${spTxt}`, '#86efac', 11);
      }
    }
    return;
  }
  if (cb.stage === 'sliced') {
    actionTapBoxStack();
    return;
  }
  if (cb.stage === 'boxed') {
    actionStageOrDeliver();
  }
}

function actionTapBoxStack() {
  const L = renderer.layout;
  if (state.cutBoard.stage === 'boxed') {
    actionStageOrDeliver();
    return;
  }
  if (state.cutBoard.stage === 'none' && state.canDeliverCompleteOrder()) {
    actionDeliverToBag();
    return;
  }
  const res = state.boxCutBoard();
  if (!res.ok) {
    sound.playError();
    particles.spawnPopup(L.boxZone.cx, L.boxZone.cy - 8, res.reason, '#fca5a5', 10.5);
    return;
  }
  hands.trigger('packBox');
  sound.playPaperWrap();
  const spTag = res.splitCount > 1 ? `${res.splitCount} Dus` : 'Dus';
  particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 12, `📦 Masuk ${spTag}! Tambah Acar/Kecap/Sambal → Simpan/Serahkan`, '#86efac', 10.2);
}

function actionStageOrDeliver() {
  const L = renderer.layout;
  if (state.canDeliverCompleteOrder()) {
    actionDeliverToBag();
    return;
  }
  const stg = state.stageCutBoardBoxes();
  if (!stg.ok) {
    sound.playError();
    particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 8, stg.reason, '#fca5a5', 10.5);
    return;
  }
  sound.playPaperWrap();
  if (stg.canDeliverAll) {
    actionDeliverToBag();
  } else if ((stg.wanted || 0) <= 0) {
    particles.spawnPopup(L.boxZone.cx, L.boxZone.cy - 12, `📦 Disimpan (${stg.readyCount} dus siap!)`, '#7dd3fc', 11);
    showToast(`📦 ${stg.readyCount} dus disimpan rapi — siap langsung diberikan saat pembeli datang!`, 2400);
  } else {
    const remNeed = Math.max(1, stg.wanted - stg.readyCount);
    particles.spawnPopup(L.boxZone.cx, L.boxZone.cy - 12, `📦 Disimpan (${stg.readyCount}/${stg.wanted} dus)`, '#7dd3fc', 11);
    showToast(`📦 ${stg.readyCount}/${stg.wanted} dus disimpan dulu — selesaikan sisa ${remNeed} dus lagi sebelum diserahkan!`, 2400);
  }
}

function actionDeliverToBag() {
  const L = renderer.layout;
  const front = state.getFrontCustomer();
  if (!front) {
    particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 10, '⏳ Tunggu pelanggan datang!', '#fde047', 11);
    return;
  }
  const res = state.startCompleteOrderDelivery();
  if (!res.ok) {
    if (res.held) {
      sound.playPaperWrap();
      particles.spawnPopup(L.boxZone.cx, L.boxZone.cy - 10, `📦 Siap ${res.readyCount}/${res.wanted} dus`, '#7dd3fc', 11);
      showToast(res.reason, 2400);
    } else {
      sound.playError();
      particles.spawnPopup(L.cutZone.cx, L.cutZone.cy - 10, res.reason, '#fca5a5', 10.5);
    }
    return;
  }

  if (state.glass.pos < 0.82) { state.glass.target = 1.0; state.glass.autoReturn = true; sound.playGlassSlide(true); }
  hands.trigger('deliverToBag', { bagX: L.w * 0.34, bagY: L.streetH - 8 });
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
  const res = state.discardWorkstation();
  sound.playError();
  particles.spawnPopup(L.trashBtn.x + L.trashBtn.w / 2, L.trashBtn.y - 10, res.msg, '#fca5a5', 10.5);
}

// ==================== POINTER INPUT ====================
function getCanvasPos(e) {
  const r = canvas.getBoundingClientRect();
  if (isForceLandscape) {
    // Inverse 90deg clockwise rotation: local +X runs downward (+clientY), local +Y runs leftward (-clientX)
    return {
      x: (e.clientY - r.top) * (viewW / Math.max(1, r.height)),
      y: (r.right - e.clientX) * (viewH / Math.max(1, r.width))
    };
  }
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}

canvas.addEventListener('pointerdown', (e) => {
  if (state.mode !== 'playing') return;
  closeQuickMenuPopover();
  sound.init(); requestScreenWakeLock();
  const pos = getCanvasPos(e);
  pointer.down = true; pointer.startX = pos.x; pointer.startY = pos.y;
  pointer.startZone = detectZone(pos.x, pos.y); pointer.swipeConsumed = false;
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointer.down || state.mode !== 'playing' || pointer.swipeConsumed) return;
  const pos = getCanvasPos(e), dx = pos.x - pointer.startX, dy = pos.y - pointer.startY;

  if (pointer.startZone?.type === 'doughZone' && Math.hypot(dx, dy) > 22) { pointer.swipeConsumed = true; actionTapDoughStation(); return; }
  if (pointer.startZone?.type === 'cutZone' && state.cutBoard.stage === 'cooked' && Math.hypot(dx, dy) > 22) { pointer.swipeConsumed = true; actionTapCutBoard(); return; }
  if (pointer.startZone?.type === 'cutZone' && state.cutBoard.stage === 'boxed' && dy < -32) { pointer.swipeConsumed = true; actionDeliverToBag(); return; }
  if (pointer.startZone?.type === 'wokSlot' && Math.hypot(dx, dy) > 24) { pointer.swipeConsumed = true; actionTapWokSlot(pointer.startZone.slotIndex); return; }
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
    case 'displayBeef': actionTapDisplayRack(); break;
    case 'bag': if (state.cutBoard.stage === 'boxed' || state.canDeliverCompleteOrder()) actionDeliverToBag(); break;
    case 'tray': actionTapTrayBasin(zone.item); break;
    case 'addChickenEgg': actionAddEgg('chicken'); break;
    case 'trashBtn': actionDiscardBun(); break;
    case 'batchBtn': actionSelectBatchSize(zone.n); break;
    case 'doughZone': actionTapDoughStation(); break;
    case 'cupZone': actionTapCupStation(); break;
    case 'wokSlot': actionTapWokSlot(zone.slotIndex); break;
    case 'cutZone': actionTapCutBoard(); break;
    case 'boxZone': actionTapBoxStack(); break;
    case 'flameBtn': actionSetFlame(zone.level); break;
    case 'lpgTank': actionTapLpgTank(); break;
  }
});

// ==================== AUTHORITATIVE MODAL PAUSE/RESUME GUARD (Zero Freeze on Chained Modals!) ====================
const ALL_SUB_MODALS = [
  shopModal, eatModal, walletModal, closeStoreModal,
  empireModal, worldMapModal, eventModal, cloudModal,
  offlineReportModal, helpModal
];

function hideAllSubModals() {
  closeQuickMenuPopover();
  for (const m of ALL_SUB_MODALS) {
    if (m) m.classList.add('hidden');
  }
}

function syncGamePauseFromModals() {
  const anySubOpen = ALL_SUB_MODALS.some((m) => m && !m.classList.contains('hidden'));
  const anyFullOpen = (prepModal && !prepModal.classList.contains('hidden'))
    || (eodModal && !eodModal.classList.contains('hidden'))
    || (startOverlay && !startOverlay.classList.contains('hidden'));
  if (!anySubOpen && !anyFullOpen && state.mode === 'paused') {
    state.mode = 'playing';
  }
}

// ==================== MODALS: REAL-TIME PREP, MENU, STAFF UMR 2026, OFFLINE REPORT, LV10 ====================
function showOfflineReportModal(rep) {
  if (state.mode === 'playing') state.mode = 'paused';
  offEmpName.textContent = rep.employeeName;
  const totalSales = rep.grossCash + rep.grossDana;
  const econ = state.getEconomy();
  offlineReportBody.innerHTML = `
    <div class="eod-row"><span>Durasi Offline</span><strong>${rep.durationLabel}</strong></div>
    <div class="eod-row"><span>Martabak Telor Terjual</span><strong>${rep.soldPortions ?? rep.soldRoujiamo ?? 0} dus</strong></div>
    <div class="eod-row"><span>${econ.cashIcon} Setoran Tunai</span><strong class="green-text">+${fmt(rep.grossCash)}</strong></div>
    <div class="eod-row"><span>${econ.ewalletIcon} Masuk ${econ.ewalletName}</span><strong class="dana-text">+${fmt(rep.grossDana)}</strong></div>
    <div class="eod-row"><span>Potongan Delivery (18%)</span><strong class="red-text">-${fmt(rep.ojolComm)}</strong></div>
    <div class="eod-row eod-total"><span>Total Pemasukan</span><strong class="green-text">+${fmt(totalSales)}</strong></div>
    ${rep.stopReason ? `<p style="font-size:11.5px;color:#fde047;margin-top:6px;">📌 ${rep.stopReason}</p>` : ''}
    ${rep.dramaNote ? `<p style="font-size:11.5px;color:#fca5a5;margin-top:6px;">${rep.dramaNote}</p>` : ''}
    ${rep.spoilageNotice ? `<p style="font-size:11.5px;color:#fdba74;margin-top:6px;">🧊 ${rep.spoilageNotice}</p>` : ''}
  `;
  offlineReportModal.classList.remove('hidden');
}

btnCloseOfflineReport.addEventListener('click', () => {
  offlineReportModal.classList.add('hidden');
  state.offlineReport = null;
  syncGamePauseFromModals();
  if (state.mode === 'home') renderPrepModal();
  updateHud();
});

// ==================== HOME / MENU HUB & SEAMLESS AUTO-RESUME ====================
function openHomeHub(resetAll = false, isNewDay = false) {
  sound.init(); requestScreenWakeLock();
  startOverlay.classList.add('hidden');
  eodModal.classList.add('hidden');
  hideAllSubModals();
  hudBar.classList.add('hidden');

  let offlineRep = null;
  if (resetAll) {
    state.resetAll();
  } else {
    offlineRep = state.processOfflineEmployeeShift();
    state.enterHomePhase(isNewDay);
  }
  sound.setBgmMode(state.rt?.events?.isNewYearEvent ? 'newyear' : 'cozy');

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

function resumeFromLastSession() {
  const res = state.restoreSessionSnapshot();
  startOverlay.classList.add('hidden');
  eodModal.classList.add('hidden');
  hideAllSubModals();

  const offlineRep = state.processOfflineEmployeeShift();
  if (res.ok && res.mode === 'playing') {
    prepModal.classList.add('hidden');
    hudBar.classList.remove('hidden');
    resizeCanvas();
    updateHud();
    showToast('▶ Melanjutkan permainan tepat dari posisi terakhir!', 2200);
  } else {
    state.mode = 'home';
    hudBar.classList.add('hidden');
    prepModal.classList.remove('hidden');
    renderPrepModal();
  }
  if (offlineRep) showOfflineReportModal(offlineRep);
}

function openPrepPhase(resetAll = false) {
  openHomeHub(resetAll);
}

function renderPrepModal() {
  state.refreshRealTime();
  const econ = state.getEconomy();
  const cityLabel = state.save.geo.district || state.save.geo.city || 'Jakarta';
  prepDateTitle.textContent = `🏠 Di Rumah • ${cityLabel} (${econ.currencyCode})`;
  if (prepHomeName) prepHomeName.textContent = state.getHomeObj().name;
  if (prepCashIcon) prepCashIcon.textContent = econ.cashIcon;
  prepCashSpan.textContent = fmt(state.save.cash);
  if (prepDanaLbl) prepDanaLbl.textContent = `${econ.ewalletIcon} ${econ.ewalletName}`;
  prepDanaSpan.textContent = fmt(state.save.dana);
  prepRtClock.textContent = `${state.rt.dayShort} ${state.rt.clockText} ${state.rt.tzLabel}`;
  const seasonTxt = state.rt.season ? ` • ${state.rt.season.icon} ${state.rt.season.label}` : '';
  prepRtWeather.textContent = `${state.liveWeather.icon} ${state.liveWeather.label} ${state.liveWeather.tempC}°C${seasonTxt}`;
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
  if (prepStatusBadge) {
    prepStatusBadge.textContent = doneCount === 3 ? '✓ Siap' : `${doneCount}/3`;
    prepStatusBadge.classList.toggle('done', doneCount === 3);
  }

  prepVeggiesBtn.classList.toggle('done', state.prepTasks.veggies);
  prepVeggiesBtn.textContent = state.prepTasks.veggies ? '✓ Kulit Lentur (-1 Banting)' : '⚪ Rendam Kulit (-1 Banting)';
  prepBrothBtn.classList.toggle('done', state.prepTasks.broth);
  prepBrothBtn.textContent = state.prepTasks.broth ? '✓ D.Bwg Siap (+20% Kocok)' : '🔪 Rajang D.Bwg (+20% Kocok)';
  prepChiliBtn.classList.toggle('done', state.prepTasks.chili);
  prepChiliBtn.textContent = state.prepTasks.chili ? '✓ Bwg Grg Siap (+Kualitas★)' : '🧅 Bwg Goreng (+Kualitas★)';

  renderShopTabInto(prepShopContent, currentPrepTab, () => renderPrepModal(), true);
}

prepVeggiesBtn.addEventListener('click', () => { sound.init(); state.prepTasks.veggies = true; sound.playDualCleaverChop(0, 1); setTimeout(() => sound.playDualCleaverChop(1, 2), 95); renderPrepModal(); });
prepBrothBtn.addEventListener('click', () => { sound.init(); state.prepTasks.broth = true; sound.playLiquidPour(); renderPrepModal(); });
prepChiliBtn.addEventListener('click', () => { sound.init(); state.prepTasks.chili = true; sound.playSpiceSprinkle(); sound.playSizzleBoost(0.7); renderPrepModal(); });
if (btnHourMinus) btnHourMinus.addEventListener('click', () => { sound.init(); state.adjustStartHour(-1); sound.playBunPickup(); renderPrepModal(); });
if (btnHourPlus) btnHourPlus.addEventListener('click', () => { sound.init(); state.adjustStartHour(1); sound.playBunPickup(); renderPrepModal(); });
if (btnPrepWallet) btnPrepWallet.addEventListener('click', () => openWalletModal(() => renderPrepModal()));

prepTabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentPrepTab = btn.dataset.tab;
    prepTabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderPrepModal();
  });
});

btnPrepRestockAll.addEventListener('click', () => {
  const count = state.restockAllNeeded();
  if (count > 0) { sound.playUpgrade(); showToast(`🛒 ${count} paket dibeli di Pasar!`); }
  else { sound.playError(); showToast('Stok sudah cukup atau Tunai kurang!'); }
  renderPrepModal();
});

btnOpenCart.addEventListener('click', () => {
  sound.init(); requestScreenWakeLock(); tryEnterNativeLandscape();
  prepModal.classList.add('hidden');
  hudBar.classList.remove('hidden');
  state.openCartShift();
  sound.setBgmMode(state.rt?.events?.isNewYearEvent ? 'newyear' : 'cozy');
  resizeCanvas();
  updateHud();
  const moodTxt = state.getShiftMoodLabel ? state.getShiftMoodLabel() : '';
  showToast(`🔥 Lapak buka (${state.rt.clockText})! Kompor masih MATI — nyalakan api LPG dulu! • ${moodTxt}`, 3200);
});

btnStartPlay.addEventListener('click', () => { tryEnterNativeLandscape(); openHomeHub(true); });
btnContinuePlay.addEventListener('click', () => {
  sound.init(); requestScreenWakeLock(); tryEnterNativeLandscape();
  if (state.save.sessionSnapshot) resumeFromLastSession();
  else openHomeHub(false);
});

function renderShopTabInto(container, tabName, onRefresh, isPrepPhase) {
  container.innerHTML = '';
  // ALL purchases MUST be paid with Cash (Tunai)! Money in DANA/e-wallet/Bank must be withdrawn first.
  const totalWallet = state.save.cash || 0;
  const econ = state.getEconomy();

  if (state.save.dana > state.getDanaWithdrawFee() || (state.save.finance?.bankBalance || 0) > 0) {
    const cashBanner = document.createElement('div');
    cashBanner.className = 'shop-item';
    cashBanner.style.borderColor = 'rgba(56,189,248,0.52)';
    cashBanner.style.background = 'rgba(2, 100, 200, 0.16)';
    cashBanner.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">${econ.cashIcon} Belanja Wajib Tunai (${econ.currencyCode}) • <span class="dana-text">${econ.ewalletName} ${fmt(state.save.dana)}</span></div>
        <div class="shop-item-desc">Tarik dulu saldo ${econ.ewalletName}/Bank ke Tunai! ${state.getDanaWithdrawFee() === 0 ? '(Gratis ATM Bank)' : `(Admin Agen ${fmt(state.getDanaWithdrawFee())})`} • Indeks biaya ${state.save.geo.country}: <strong>${econ.costIndex}x</strong></div>
      </div>
      <button class="shop-buy-btn" style="background:linear-gradient(180deg,#0284c7,#0369a1);border-color:#7dd3fc;">💸 Tarik</button>
    `;
    cashBanner.querySelector('button').addEventListener('click', () => {
      openWalletModal(onRefresh);
    });
    container.appendChild(cashBanner);
  }

  if (tabName === 'restock') {
    const atCart = state.isAtCart();
    if (atCart) {
      const wNotice = document.createElement('div');
      wNotice.className = 'shop-item';
      wNotice.style.borderColor = 'rgba(251,191,36,0.55)';
      wNotice.style.background = 'rgba(180, 83, 9, 0.22)';
      wNotice.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🏪 Mode Warung Darurat (Saat Jualan)</div>
          <div class="shop-item-desc">Saat gerobak buka, hanya <strong>🥚 Telur Ayam</strong>, <strong>🛢️ Minyak Goreng</strong> &amp; <strong>🟢 Gas LPG</strong> (+10% harga warung) yang bisa dibeli darurat. <strong>Tutup toko &amp; pulang ke Rumah</strong> untuk belanja Pasar lengkap!</div>
        </div>
      `;
      container.appendChild(wNotice);
    } else {
      const cycleKey = state.getCycleKey();
      const hasWholesale = state.save.wholesalePassDate === cycleKey;
      const info = document.createElement('div');
      info.className = 'shop-item';
      info.style.borderColor = 'rgba(105,224,131,0.45)';
      const rxText = (state.getActiveVehicleObj().marketDiscount || 0) > 0 ? ' • 🏍️ Diskon Kendaraan Aktif!' : '';
      info.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🏪 Pasar Induk &amp; Harga Bahan (${econ.currencyCode})${rxText}</div>
          <div class="shop-item-desc">${hasWholesale ? '✅ Diskon Grosir -16% aktif! ' : 'Pergi ke Pasar Induk untuk diskon grosir -16%! '}Kulkas Lv.${state.save.upgrades.kulkas_freezer}.</div>
        </div>
        <button class="shop-buy-btn ${hasWholesale ? 'owned' : ''}" ${hasWholesale ? 'disabled' : ''}>${hasWholesale ? 'Grosir ✓' : '🏪 Grosir'}</button>
      `;
      info.querySelector('button').addEventListener('click', () => {
        const r = state.visitPasarInduk();
        if (r.ok) {
          sound.playUpgrade();
          showToast(r.rainedOn ? '🏪 Grosir -16% aktif! (⚠️ Kehujanan -6% sehat, beli Jas Hujan di Motor)' : '🏪 Diskon Grosir Pasar Induk -16% aktif!', 3000);
          onRefresh(); updateHud();
        }
        else { sound.playError(); showToast(r.reason); }
      });
      container.appendChild(info);
    }

    STOCK_ITEMS.forEach((item) => {
      const perm = state.canBuyStockNow(item.id);
      const maxCap = state.getStockMax(item);
      const safeCap = state.getSafeColdCapacity(item);
      const qty = state.save.stock[item.id] || 0;
      const pct = Math.min(100, Math.round((qty / maxCap) * 100));
      const { cost, trend, isWarung } = state.getStockMarketInfo(item);
      const trendBadge = isWarung
        ? '<span class="gold-text">🏪Warung</span>'
        : (trend === 'up' ? '<span class="red-text">🔺Mahal</span>' : trend === 'down' ? '<span class="green-text">🔻Murah</span>' : '');
      const full = qty >= maxCap;
      const locked = !perm.allowed;
      const safeInfo = item.perishable ? ` • Aman kulkas: ${safeCap}` : '';
      const card = document.createElement('div');
      card.className = 'shop-item';
      if (locked) card.style.opacity = '0.56';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${item.icon} ${item.name} <span class="gold-text">(${qty}/${maxCap})</span> ${trendBadge}</div>
          <div class="shop-item-desc">${locked ? '🏠 Hanya bisa belanja di Pasar saat di Rumah / lapak tutup!' : `${item.desc}${safeInfo}`}</div>
          <div class="stock-bar-wrap"><div class="stock-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
          <button class="shop-buy-btn btn-buy-one" ${locked || full || totalWallet < cost ? 'disabled' : ''}>
            ${locked ? '🔒 Pasar' : full ? 'Penuh' : `+${item.packQty} • ${fmtShort(cost)}`}
          </button>
          ${!locked && !full && (maxCap - qty) > item.packQty ? `<button class="price-step-btn btn-buy-fill" style="font-size:10px;padding:3px 6px;" ${totalWallet < cost ? 'disabled' : ''}>⚡ Penuhi</button>` : ''}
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
    const curLoc = state.getActiveLocationObj();
    const ownsRx = state.save.ownedVehicles.includes('rxking');
    const ownsPickup = state.save.ownedVehicles.includes('pickup');
    const ownsAnyMotor = ownsRx || ownsPickup;
    const statusBanner = document.createElement('div');
    statusBanner.className = 'shop-item';
    statusBanner.style.borderColor = 'rgba(245,193,86,0.5)';
    const activeCont = state.save.lapakContract.locationId === curLoc.id && state.save.lapakContract.daysLeft > 0;
    const curDailyScaled = state.getScaledCost(curLoc.dailyFee, 'local');
    statusBanner.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📍 Tempat Aktif: <strong class="gold-text">${curLoc.name}</strong></div>
        <div class="shop-item-desc">Keramaian: <strong>${curLoc.crowdMult}x</strong> • ${curLoc.rainShield ? '☔ Anti Hujan' : '🌦️ Terbuka'} • ${activeCont ? `<span class="green-text">Kontrak sisa ${state.save.lapakContract.daysLeft} siklus</span>` : (curDailyScaled ? `Sewa ${fmt(curDailyScaled)}/siklus` : 'Bebas Sewa!')}</div>
      </div>
    `;
    container.appendChild(statusBanner);

    LOCATIONS.forEach((loc) => {
      const isRukoBuy = loc.id === 'ruko_milik';
      const ownedRuko = state.save.finance.ownedRuko;
      const locked = (loc.requiresVehicle && !ownsAnyMotor) || (isRukoBuy && !ownedRuko);
      const active = state.save.activeLocation === loc.id;
      const hasContract = state.save.lapakContract.locationId === loc.id && state.save.lapakContract.daysLeft > 0;
      const dailyScaled = state.getScaledCost(loc.dailyFee, 'local');
      const weeklyScaled = state.getScaledCost(loc.weeklyFee, 'local');
      const monthlyScaled = state.getScaledCost(loc.monthlyFee, 'local');
      const rukoBuyScaled = isRukoBuy ? state.getScaledCost(loc.buyPrice, 'property') : 0;
      const lc = document.createElement('div');
      lc.className = 'shop-item';
      if (active) lc.style.borderColor = 'rgba(105,224,131,0.55)';
      lc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🏪 ${loc.name} ${hasContract ? `<span class="green-text">(Kontrak ${state.save.lapakContract.daysLeft}x)</span>` : ''}</div>
          <div class="shop-item-desc">${loc.desc}${dailyScaled ? ` • Harian ${fmt(dailyScaled)}` : ''}</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px; flex-shrink:0;">
          ${isRukoBuy && !ownedRuko
            ? `<button class="shop-buy-btn btn-buy-ruko" ${totalWallet < rukoBuyScaled ? 'disabled' : ''}>Beli ${fmtShort(rukoBuyScaled)}</button>`
            : `<button class="shop-buy-btn btn-pick-loc ${active ? 'owned' : ''}" ${locked || active ? 'disabled' : ''}>${active ? 'Aktif ✓' : locked ? 'Butuh Motor' : hasContract ? 'Pakai (Kontrak)' : (dailyScaled ? `Sewa ${fmtShort(dailyScaled)}` : 'Pilih')}</button>`}
          ${weeklyScaled > 0 && !locked && !hasContract ? `<button class="price-step-btn btn-week-loc" style="font-size:10px;padding:3px 6px;" ${totalWallet < weeklyScaled ? 'disabled' : ''}>7x ${fmtShort(weeklyScaled)}</button>` : ''}
          ${monthlyScaled > 0 && !locked && !hasContract ? `<button class="price-step-btn btn-month-loc" style="font-size:10px;padding:3px 6px;" ${totalWallet < monthlyScaled ? 'disabled' : ''}>30x ${fmtShort(monthlyScaled)}</button>` : ''}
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
        <div class="shop-item-desc">${act ? `<strong class="green-text">AKTIF: ${act.icon} ${act.name} (sisa ${Math.ceil(act.timer)} menit game)</strong>` : 'Jalankan brosur, iklan Delivery, atau endorse Food Vlogger biar antrean makin ramai!'}</div>
      </div>
    `;
    container.appendChild(pHead);

    PROMO_CAMPAIGNS.forEach((p) => {
      const card = document.createElement('div');
      card.className = 'shop-item';
      const isActive = state.activePromo && state.activePromo.id === p.id;
      const pCost = state.getScaledCost(p.cost, 'local');
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${p.icon} ${p.name}</div>
          <div class="shop-item-desc">${p.desc}</div>
        </div>
        <button class="shop-buy-btn ${isActive ? 'owned' : ''}" ${isActive || totalWallet < pCost ? 'disabled' : ''}>
          ${isActive ? 'Aktif ✓' : fmt(pCost)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        const r = state.buyPromoCampaign(p.id);
        if (r.ok) { sound.playUpgrade(); showToast(r.msg); onRefresh(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      container.appendChild(card);
    });

    const mHead = document.createElement('div');
    mHead.className = 'shop-item';
    mHead.style.borderColor = 'rgba(105,224,131,0.45)';
    mHead.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🎯 Misi Target Penjualan (Bonus Tunai!)</div>
        <div class="shop-item-desc">Selesaikan target untuk klaim hadiah tunai (${econ.currencyCode}) &amp; naikkan rating lapak!</div>
      </div>
    `;
    container.appendChild(mHead);

    DAILY_MISSIONS.forEach((m) => {
      const curVal = state.save.dailyStats[m.statKey] || 0;
      const claimed = (state.save.claimedMissions || []).includes(m.id);
      const ready = !claimed && curVal >= m.target;
      const pct = Math.min(100, Math.round((curVal / m.target) * 100));
      const rewScaled = state.getScaledCost(m.rewardCash, 'local');
      const mc = document.createElement('div');
      mc.className = 'shop-item';
      mc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${m.icon} ${m.title} <span class="gold-text">(${Math.min(curVal, m.target)}/${m.target})</span></div>
          <div class="shop-item-desc">Hadiah: <strong class="green-text">+${fmt(rewScaled)} Tunai</strong> &amp; +★${m.rewardRating}</div>
          <div class="stock-bar-wrap"><div class="stock-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="shop-buy-btn ${claimed ? 'owned' : ''}" ${!ready ? 'disabled' : ''}>
          ${claimed ? 'Diklaim ✓' : ready ? '🎁 Klaim!' : `${pct}%`}
        </button>
      `;
      mc.querySelector('button').addEventListener('click', () => {
        const r = state.claimDailyMission(m.id);
        if (r.ok) { sound.playPayment(false, true); showToast(`🎁 Misi selesai! +${fmt(r.rewardCash)} Tunai!`); onRefresh(); updateHud(); }
      });
      container.appendChild(mc);
    });
  } else if (tabName === 'menu') {
    const stepSpec = state.getMenuStep();
    const menus = state.getCustomMenu();
    const activeCount = state.getActiveMenus().length;
    const demPct = Math.round(state.getPriceDemandFactor() * 100);

    // Header Ringkas Daftar Menu Gerobak
    const hdrCard = document.createElement('div');
    hdrCard.className = 'shop-item';
    hdrCard.style.borderColor = 'rgba(251, 191, 36, 0.52)';
    hdrCard.innerHTML = `
      <div class="shop-item-info" style="width:100%;">
        <div class="shop-item-title">📋 Daftar Menu Martabak Kita <span class="gold-text">(${activeCount}/${menus.length} Aktif)</span></div>
        <div class="shop-item-desc">Pembeli &amp; Ojol memesan <strong>100% sesuai menu di bawah</strong>. Minat harga pasar di ${state.save.geo.city}: <strong class="${demPct >= 100 ? 'green-text' : demPct >= 80 ? 'gold-text' : 'red-text'}">${demPct}%</strong></div>
      </div>
    `;
    container.appendChild(hdrCard);

    // Daftar Semua Menu Martabak (Edit harga, Aktif/Nonaktif, Hapus, Rincian HPP Per Barang & Margin Live!)
    menus.forEach((m) => {
      const hpp = state.getMenuItemHpp(m);
      const fair = state.getMenuItemFairPrice(m);
      const jual = m.priceIdr || 25000;
      const laba = jual - hpp.total;
      const margin = jual > 0 ? Math.round((laba / jual) * 100) : 0;
      const mCls = margin >= 45 ? 'margin-good' : margin >= 25 ? 'margin-mid' : 'margin-low';
      const isOn = m.enabled !== false;

      const card = document.createElement('div');
      card.className = 'shop-item menu-builder-card';
      if (!isOn) card.style.opacity = '0.62';
      card.innerHTML = `
        <div class="shop-item-info" style="width:100%;">
          <div class="menu-row-top">
            <div class="shop-item-title">
              🥞 ${m.name} <span class="menu-spec-tag">🥚${m.eggs}T • ${hpp.size.name}</span>
            </div>
            <div class="menu-row-actions">
              <button type="button" class="price-step-btn btn-toggle-menu">${isOn ? 'Aktif ✓' : 'Off'}</button>
              ${menus.length > 1 ? '<button type="button" class="price-step-btn btn-del-menu" title="Hapus menu" style="border-color:rgba(248,113,113,0.55);color:#fca5a5;">🗑️</button>' : ''}
            </div>
          </div>
          <div class="menu-price-bar">
            <div>
              <div style="font-size:12px;">Jual: <strong class="gold-text">${fmt(jual)}</strong> <span style="font-size:10px;color:var(--muted);">(Wajar ~${fmt(fair)})</span></div>
              <div style="font-size:10.5px;margin-top:2px;">Modal HPP: <strong>${fmt(hpp.total)}</strong> • Laba: <span class="margin-pill ${mCls}">${laba >= 0 ? '+' : ''}${fmt(laba)} (${margin}%)</span></div>
            </div>
            <div class="price-ctrl">
              <button type="button" class="price-step-btn btn-minus">-${stepSpec.label}</button>
              <button type="button" class="price-step-btn btn-plus">+${stepSpec.label}</button>
            </div>
          </div>
          <details class="hpp-details">
            <summary>📋 Rincian HPP per barang (${fmt(hpp.total)})</summary>
            <table class="hpp-table">
              <tbody>
                ${hpp.rows.map((r) => `<tr><td>${r.name}</td><td style="text-align:right;"><strong>${fmt(r.cost)}</strong></td></tr>`).join('')}
                <tr class="hpp-total-row"><td><strong>Total Modal (HPP)</strong></td><td style="text-align:right;"><strong class="gold-text">${fmt(hpp.total)}</strong></td></tr>
              </tbody>
            </table>
          </details>
        </div>
      `;
      card.querySelector('.btn-minus').addEventListener('click', () => {
        state.updateCustomMenuItemPrice(m.id, -stepSpec.stepIdr);
        sound.playBunPickup();
        onRefresh();
      });
      card.querySelector('.btn-plus').addEventListener('click', () => {
        state.updateCustomMenuItemPrice(m.id, stepSpec.stepIdr);
        sound.playBunPickup();
        onRefresh();
      });
      card.querySelector('.btn-toggle-menu').addEventListener('click', () => {
        const r = state.toggleCustomMenuItem(m.id);
        if (r.ok) { sound.playBunPickup(); onRefresh(); }
        else { sound.playError(); showToast(r.reason); }
      });
      const delBtn = card.querySelector('.btn-del-menu');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          const r = state.deleteCustomMenuItem(m.id);
          if (r.ok) { sound.playError(); showToast(`🗑️ Menu "${m.name}" dihapus`); onRefresh(); }
          else { sound.playError(); showToast(r.reason); }
        });
      }
      container.appendChild(card);
    });

    // FORM TAMBAH MENU MARTABAK BARU (Pilih Nama, Jumlah Telur, Ukuran & Harga Jual + Live HPP Preview!)
    const addCard = document.createElement('div');
    addCard.className = 'shop-item menu-add-card';
    const defEggs = 5;
    const defSize = 'jumbo';
    const defFair = state.getMenuItemFairPrice({ eggs: defEggs, sizeId: defSize });
    addCard.innerHTML = `
      <div class="shop-item-info" style="width:100%;">
        <div class="shop-item-title">➕ Tambah Menu Martabak Baru</div>
        <div class="menu-form-grid">
          <input type="text" class="menu-input" id="nm-menu-name" maxlength="26" placeholder="Nama (mis. Martabak Sultan)" value="Martabak Jumbo" />
          <div class="menu-form-row">
            <label>Telur:
              <select class="menu-select" id="nm-menu-eggs">
                ${[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => `<option value="${n}" ${n === defEggs ? 'selected' : ''}>🥚 ${n} Telur</option>`).join('')}
              </select>
            </label>
            <label>Ukuran:
              <select class="menu-select" id="nm-menu-size">
                ${MARTABAK_SIZES.map((s) => `<option value="${s.id}" ${s.id === defSize ? 'selected' : ''}>${s.name}</option>`).join('')}
              </select>
            </label>
          </div>
          <div class="menu-form-row">
            <label style="flex:1;">Harga Jual (${econ.currencyCode}):
              <input type="number" class="menu-input" id="nm-menu-price" min="1000" step="500" value="${defFair}" />
            </label>
            <button type="button" class="shop-buy-btn" id="btn-create-custom-menu" style="align-self:flex-end;height:32px;">+ Simpan Menu</button>
          </div>
          <div id="nm-hpp-preview" class="menu-hpp-preview"></div>
        </div>
      </div>
    `;
    const nameIn = addCard.querySelector('#nm-menu-name');
    const eggsSel = addCard.querySelector('#nm-menu-eggs');
    const sizeSel = addCard.querySelector('#nm-menu-size');
    const priceIn = addCard.querySelector('#nm-menu-price');
    const prevEl = addCard.querySelector('#nm-hpp-preview');

    const updatePreview = (autoPrice = false) => {
      const eg = Number(eggsSel.value) || 2;
      const szId = sizeSel.value || 'reguler';
      const fairP = state.getMenuItemFairPrice({ eggs: eg, sizeId: szId });
      if (autoPrice) priceIn.value = fairP;
      const jual = Number(priceIn.value) || 0;
      const hpp = state.getMenuItemHpp({ eggs: eg, sizeId: szId });
      const laba = jual - hpp.total;
      const margin = jual > 0 ? Math.round((laba / jual) * 100) : 0;
      const mCls = margin >= 45 ? 'margin-good' : margin >= 25 ? 'margin-mid' : 'margin-low';
      prevEl.innerHTML = `
        <div><strong>HPP (${hpp.size.name}, ${eg}T): ${fmt(hpp.total)}</strong> • Saran wajar: ${fmt(fairP)} • Est. Laba: <span class="margin-pill ${mCls}">${laba >= 0 ? '+' : ''}${fmt(laba)} (${margin}%)</span></div>
        <div style="font-size:10px;color:var(--muted);margin-top:2px;">${hpp.rows.map((r) => `${r.name.split(' ')[0]} ${fmt(r.cost)}`).join(' • ')}</div>
      `;
    };
    eggsSel.addEventListener('change', () => updatePreview(true));
    sizeSel.addEventListener('change', () => updatePreview(true));
    priceIn.addEventListener('input', () => updatePreview(false));
    updatePreview(false);

    addCard.querySelector('#btn-create-custom-menu').addEventListener('click', () => {
      const r = state.addCustomMenuItem({
        name: nameIn.value,
        eggs: Number(eggsSel.value),
        sizeId: sizeSel.value,
        priceIdr: Number(priceIn.value)
      });
      if (r.ok) {
        sound.playUpgrade();
        showToast(`✅ Menu "${r.item.name}" (${fmt(r.item.priceIdr)}) ditambahkan!`);
        onRefresh();
      } else {
        sound.playError();
        showToast(r.reason);
      }
    });
    container.appendChild(addCard);

    // Tips Menu Custom & Masak 1P / 2P / 3P
    const eggInfoCard = document.createElement('div');
    eggInfoCard.className = 'shop-item';
    eggInfoCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">💡 Tips Menu Custom &amp; Masak 1P / 2P / 3P Sekaligus!</div>
        <div class="shop-item-desc">
          • <strong>Pelanggan Pesan Sesuai Menu:</strong> Atur harga jual di atas &amp; pantau <strong>HPP per barang</strong> supaya margin selalu untung.<br/>
          • <strong>Pilih 1P / 2P / 3P di Talenan Kulit:</strong> <strong>1P</strong> = 1 kulit → 1 Dus; <strong>2P</strong> = 2 kulit → potong 2 Dus; <strong>3P</strong> = 3 kulit → potong 3 Dus!<br/>
          • <em>Sapi &amp; sayur cukup tekan 1x — pemakaian stok otomatis ikut ukuran menu &amp; jumlah porsi!</em>
        </div>
      </div>
    `;
    container.appendChild(eggInfoCard);

    const regCount = Object.values(state.save.regularCustomers || {}).filter((v) => v >= 2).length;
    const dispCard = document.createElement('div');
    dispCard.className = 'shop-item';
    dispCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🍳 Sistem Masak Dadakan (Fresh to Order)</div>
        <div class="shop-item-desc">Pelanggan datang, memesan &amp; duduk menunggu dimasak dadakan (100% Fresh!) • ❤️ Langganan: <strong>${regCount} org</strong>${state.save.geo?.isInternational ? ` • 🇮🇩 Fame ${state.save.geo.country}: <strong>${state.getCountryFame()}%</strong>` : ''}</div>
      </div>
    `;
    container.appendChild(dispCard);

    PACKAGING_TIERS.filter((pk) => pk.price > 0).forEach((pk) => {
      const owned = (state.save.ownedPackaging || []).includes(pk.id);
      const equipped = state.save.packagingId === pk.id;
      const pkPrice = state.getScaledCost(pk.price, 'property');
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📦 ${pk.name}</div>
          <div class="shop-item-desc">${pk.desc}</div>
        </div>
        <button class="shop-buy-btn ${equipped ? 'owned' : ''}" ${equipped || (!owned && totalWallet < pkPrice) ? 'disabled' : ''}>
          ${equipped ? 'Dipakai ✓' : owned ? 'Pakai' : fmt(pkPrice)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyOrEquipPackaging(pk.id)) {
          sound.playUpgrade();
          showToast(`📦 ${pk.name} aktif! Harga wajar naik jadi ~${fmt(state.getFairRoujiamoPrice('beef'))} (bisa dinaikkan di atas)`, 3200);
          onRefresh(); updateHud();
        }
      });
      container.appendChild(card);
    });

    SECRET_RECIPES.forEach((rec) => {
      const owned = (state.save.ownedRecipes || []).includes(rec.id);
      const rPrice = state.getScaledCost(rec.price, 'property');
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${rec.icon} ${rec.name}</div>
          <div class="shop-item-desc">${rec.desc}</div>
        </div>
        <button class="shop-buy-btn ${owned ? 'owned' : ''}" ${owned || totalWallet < rPrice ? 'disabled' : ''}>
          ${owned ? 'Dikuasai ✓' : fmt(rPrice)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buySecretRecipe(rec.id)) {
          sound.playUpgrade();
          showToast(`${rec.icon} ${rec.name} dikuasai! +Kualitas/★ & Harga wajar naik jadi ~${fmt(state.getFairRoujiamoPrice('beef'))}!`, 3200);
          onRefresh(); updateHud();
        }
      });
      container.appendChild(card);
    });

    const isFri = state.rt.dow === 5;
    const doneFri = state.save.jumatBerkahDoneDate === state.getCycleKey();
    const jbCard = document.createElement('div');
    jbCard.className = 'shop-item';
    jbCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🤲 Jumat Berkah (5 Porsi Sedekah)</div>
        <div class="shop-item-desc">${isFri ? 'Hari Jumat! Bagikan 5 dus Martabak (5 kulit, 10 telur, 5 sapi, 5 dus) untuk naikkan rating & berkah' : 'Aktif otomatis setiap hari Jumat'}</div>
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
    const salStep = state.getSalaryStep();
    if (draftHireSalary < umr * 0.45 || draftHireSalary > umr * 2.5) draftHireSalary = umr;

    // 📱 Pengaturan Jual Online (ON/OFF + Kurir Karyawan pakai Motor 0% komisi vs Ojol -18%!)
    const onEnabled = !!state.save.onlineSellingEnabled;
    const delMode = state.save.onlineDeliveryMode || 'auto';
    const courierStatus = state.canUseEmployeeCourier();
    const onlineCard = document.createElement('div');
    onlineCard.className = 'shop-item';
    onlineCard.style.borderColor = onEnabled ? 'rgba(74,222,128,0.65)' : 'rgba(148,163,184,0.38)';
    onlineCard.style.flexDirection = 'column';
    onlineCard.style.alignItems = 'stretch';
    onlineCard.style.gap = '6px';
    onlineCard.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <div class="shop-item-info">
          <div class="shop-item-title">📱 Jual Online: <strong class="${onEnabled ? 'green-text' : 'red-text'}">${onEnabled ? 'AKTIF' : 'MATI'}</strong></div>
          <div class="shop-item-desc">${courierStatus.ok ? `🛵 Kurir ${emp.name} + ${state.getActiveVehicleObj().name} SIAP (0% Komisi Ojol + Ongkir!)` : `🛵 Mode Ojol (-18%) • Kurir Karyawan belum siap (${courierStatus.reason})`}</div>
        </div>
        <button class="shop-buy-btn btn-toggle-online ${onEnabled ? 'owned' : ''}">${onEnabled ? 'ON ✓' : 'Aktifkan'}</button>
      </div>
      <div style="display:flex;gap:4px;flex-wrap:wrap;">
        <button class="price-step-btn btn-omode ${delMode === 'auto' ? 'active-filter' : ''}" data-mode="auto" style="flex:1;font-size:10px;padding:4px 5px;">⚡ Auto (Kurir→Ojol)</button>
        <button class="price-step-btn btn-omode ${delMode === 'employee' ? 'active-filter' : ''}" data-mode="employee" style="flex:1;font-size:10px;padding:4px 5px;">🛵 Kurir Motor (0%)</button>
        <button class="price-step-btn btn-omode ${delMode === 'ojol' ? 'active-filter' : ''}" data-mode="ojol" style="flex:1;font-size:10px;padding:4px 5px;">🟢 Ojol (-18%)</button>
      </div>
    `;
    onlineCard.querySelector('.btn-toggle-online').addEventListener('click', () => {
      const r = state.toggleOnlineSelling();
      if (!r.ok) { sound.playError(); showToast(r.reason); }
      else { sound.playSwitchClick(); showToast(r.enabled ? '📱 Jual Online DIAKTIFKAN!' : '📱 Jual Online dimatikan'); }
      onRefresh(); updateHud();
    });
    onlineCard.querySelectorAll('.btn-omode').forEach((b) => {
      b.addEventListener('click', () => {
        const m = b.dataset.mode;
        state.setOnlineDeliveryMode(m);
        sound.playSwitchClick();
        if (m === 'employee') {
          const chk = state.canUseEmployeeCourier();
          if (!chk.ok) showToast(`⚠️ Mode Kurir Motor dipilih, tapi belum bisa jalan: ${chk.reason}`, 3200);
          else showToast(`🛵 Mode Kurir ${state.save.employee.name} (0% Komisi!) aktif!`, 2200);
        }
        onRefresh();
      });
    });
    container.appendChild(onlineCard);

    const umrBox = document.createElement('div');
    umrBox.className = 'shop-item';
    umrBox.style.borderColor = 'rgba(56,189,248,0.45)';
    umrBox.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📋 UMR 2026 (${state.save.geo.city}, ${state.save.geo.country}): <strong class="dana-text">${fmt(umr)}/bln</strong></div>
        <div class="shop-item-desc">Gaji ≥ UMR = sigap cegah gosong di wajan, potong Kape, kemas dus, antar pesanan lengkap &amp; jaga lapak saat logout. Gaji &lt; UMR rawan resign!</div>
      </div>
    `;
    container.appendChild(umrBox);

    if (!emp.hired) {
      const salBox = document.createElement('div');
      salBox.className = 'shop-item';
      const pctUmr = Math.round((draftHireSalary / umr) * 100);
      salBox.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">💵 Tentukan Gaji Bulanan: <strong class="${pctUmr >= 100 ? 'green-text' : 'red-text'}">${fmt(draftHireSalary)}</strong></div>
          <div class="shop-item-desc">${pctUmr}% dari UMR 2026 (~${fmt(Math.round(draftHireSalary / 30))}/hari)</div>
        </div>
        <div class="price-ctrl">
          <button class="price-step-btn btn-s-min">-${salStep.label}</button>
          <button class="price-step-btn btn-s-plus">+${salStep.label}</button>
        </div>
      `;
      salBox.querySelector('.btn-s-min').addEventListener('click', () => { draftHireSalary = Math.max(Math.round(umr * 0.45), draftHireSalary - salStep.stepIdr); sound.playBunPickup(); onRefresh(); });
      salBox.querySelector('.btn-s-plus').addEventListener('click', () => { draftHireSalary = Math.min(Math.round(umr * 2.5), draftHireSalary + salStep.stepIdr); sound.playBunPickup(); onRefresh(); });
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
          <div class="shop-item-desc">Gaji: <strong>${fmt(emp.monthlySalary)}/bln</strong> (${pctUmr}% UMR) • Total jual offline: ${fmt(emp.totalOfflineSales)}</div>
        </div>
        <div class="price-ctrl">
          <button class="price-step-btn btn-sal-m">-${salStep.label}</button>
          <button class="price-step-btn btn-sal-p">+${salStep.label}</button>
        </div>
      `;
      card.querySelector('.btn-sal-m').addEventListener('click', () => { state.setEmployeeSalary(emp.monthlySalary - salStep.stepIdr); sound.playBunPickup(); onRefresh(); });
      card.querySelector('.btn-sal-p').addEventListener('click', () => { state.setEmployeeSalary(emp.monthlySalary + salStep.stepIdr); sound.playBunPickup(); onRefresh(); });
      container.appendChild(card);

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

      const tLvl = emp.trainLevel || 1;
      const tCost = state.getScaledCost(450000 * tLvl, 'property');
      const trainCard = document.createElement('div');
      trainCard.className = 'shop-item';
      trainCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🎓 Pelatihan Karyawan <span class="gold-text">Lv.${tLvl}/5</span></div>
          <div class="shop-item-desc">Karyawan makin cekatan potong Kape, kemas dus, cegah gosong &amp; antar pesanan (+14%/Lv)</div>
        </div>
        <button class="shop-buy-btn ${tLvl >= 5 ? 'owned' : ''}" ${tLvl >= 5 || totalWallet < tCost ? 'disabled' : ''}>${tLvl >= 5 ? 'MAX ✓' : fmtShort(tCost)}</button>
      `;
      trainCard.querySelector('button').addEventListener('click', () => {
        const r = state.trainEmployee();
        if (r.ok) { sound.playUpgrade(); showToast(`🎓 ${emp.name} naik ke Pelatihan Lv.${r.lvl}!`); onRefresh(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      container.appendChild(trainCard);

      const payCard = document.createElement('div');
      payCard.className = 'shop-item';
      payCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">💸 Gaji Terutang: <strong class="${emp.unpaidSalary > 0 ? 'red-text' : 'green-text'}">${fmt(emp.unpaidSalary)}</strong></div>
          <div class="shop-item-desc">Terakumulasi tiap siklus (${fmt(Math.round(emp.monthlySalary / 30))}/hr)</div>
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
        const res = state.fireEmployee();
        if (res && res.ok === false) { sound.playError(); showToast(res.reason, 2800); }
        else { sound.playError(); showToast('Karyawan diberhentikan'); onRefresh(); }
      });
      container.appendChild(payCard);
    }
  } else if (tabName === 'motor') {
    const ownsRx = state.save.ownedVehicles.includes('rxking');
    const ownsPickup = state.save.ownedVehicles.includes('pickup');
    const ownsAnyMotor = ownsRx || ownsPickup;

    const rx = VEHICLES.find((v) => v.id === 'rxking');
    const rxPrice = state.getScaledCost(rx.price, 'global');
    const rxCard = document.createElement('div');
    rxCard.className = 'shop-item';
    rxCard.innerHTML = `
      <img src="./img/kendaraan/rxking.webp" alt="Yamaha RX-King" class="veh-preview-img" />
      <div class="shop-item-info">
        <div class="shop-item-title">${rx.name}</div>
        <div class="shop-item-desc">${rx.desc}</div>
      </div>
      <button class="shop-buy-btn ${ownsRx ? 'owned' : ''}" ${(ownsRx && state.save.activeVehicle === 'rxking') || (!ownsRx && totalWallet < rxPrice) ? 'disabled' : ''}>
        ${ownsRx ? (state.save.activeVehicle === 'rxking' ? 'Dipakai ✓' : 'Pakai') : fmtShort(rxPrice)}
      </button>
    `;
    rxCard.querySelector('button').addEventListener('click', () => {
      if (ownsRx) {
        if (state.employeeDelivery) { sound.playError(); showToast('🛵 Kendaraan sedang dipakai mengantar pesanan!'); return; }
        state.save.activeVehicle = 'rxking'; state.persist(); sound.playBunPickup(); onRefresh();
      }
      else if (state.buyVehicle('rxking')) { sound.playUpgrade(); showToast('🏍️ Yamaha RX-King 135 terparkir!'); onRefresh(); updateHud(); }
    });
    container.appendChild(rxCard);

    const pu = VEHICLES.find((v) => v.id === 'pickup');
    if (pu) {
      const puPrice = state.getScaledCost(pu.price, 'global');
      const puCard = document.createElement('div');
      puCard.className = 'shop-item';
      puCard.innerHTML = `
        <img src="./img/kendaraan/pickup.webp" alt="Mobil Pick-Up Operasional" class="veh-preview-img" />
        <div class="shop-item-info">
          <div class="shop-item-title">${pu.name}</div>
          <div class="shop-item-desc">${pu.desc}</div>
        </div>
        <button class="shop-buy-btn ${ownsPickup ? 'owned' : ''}" ${(ownsPickup && state.save.activeVehicle === 'pickup') || (!ownsPickup && totalWallet < puPrice) ? 'disabled' : ''}>
          ${ownsPickup ? (state.save.activeVehicle === 'pickup' ? 'Dipakai ✓' : 'Pakai') : fmtShort(puPrice)}
        </button>
      `;
      puCard.querySelector('button').addEventListener('click', () => {
        if (ownsPickup) {
          if (state.employeeDelivery) { sound.playError(); showToast('🛵 Kendaraan sedang dipakai mengantar pesanan!'); return; }
          state.save.activeVehicle = 'pickup'; state.persist(); sound.playBunPickup(); onRefresh();
        }
        else if (state.buyVehicle('pickup')) { sound.playUpgrade(); showToast('🛻 Mobil Pick-Up Operasional siap angkut stok & cabang!'); onRefresh(); updateHud(); }
      });
      container.appendChild(puCard);
    }

    if (ownsAnyMotor) {
      const oilCost = state.getScaledCost(65000, 'local');
      const svcPct = Math.round(state.save.servicePct ?? 100);
      const odoKm = Number(state.save.odometerKm || 0).toFixed(1);
      const stc = document.createElement('div');
      stc.className = 'shop-item';
      stc.style.borderColor = svcPct <= 20 || state.save.oilPct < 20 ? 'rgba(248,113,113,0.65)' : 'rgba(56,189,248,0.45)';
      stc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">⛽ ${Math.round(state.save.fuelPct)}% • 🛢️ Oli ${Math.round(state.save.oilPct)}% • 🔧 Servis <strong class="${svcPct <= 20 ? 'red-text' : 'green-text'}">${svcPct}%</strong></div>
          <div class="shop-item-desc">🛣️ Odometer: <strong>${odoKm} km</strong> • Dipakai belanja, ke lapak &amp; kurir karyawan antar pesanan Online! ${svcPct <= 10 ? '<strong class="red-text">MOGOK — Wajib Servis Bengkel!</strong>' : state.save.oilPct < 20 ? '<strong class="red-text">Oli menipis — bensin boros & mesin cepat aus!</strong>' : ''}</div>
        </div>
        <button class="shop-buy-btn" ${state.save.oilPct >= 95 || totalWallet < oilCost ? 'disabled' : ''}>Oli ${fmt(oilCost)}</button>
      `;
      stc.querySelector('button').addEventListener('click', () => { if (state.serviceEngineOil()) { sound.playUpgrade(); showToast('🛢️ Oli mesin baru diganti (100%)!'); onRefresh(); updateHud(); } });
      container.appendChild(stc);

      SERVICE_OPTIONS.forEach((sv) => {
        const svCost = state.getScaledCost(sv.cost, 'local');
        const allPrima = svcPct >= 95 && state.save.oilPct >= 95;
        const svcCard = document.createElement('div');
        svcCard.className = 'shop-item';
        svcCard.innerHTML = `
          <div class="shop-item-info"><div class="shop-item-title">${sv.icon} ${sv.name}</div><div class="shop-item-desc">${sv.desc}</div></div>
          <button class="shop-buy-btn" ${allPrima || totalWallet < svCost ? 'disabled' : ''}>${allPrima ? 'Prima ✓' : fmt(svCost)}</button>
        `;
        svcCard.querySelector('button').addEventListener('click', () => {
          const r = state.serviceVehicle(sv.id);
          if (r.ok) { sound.playUpgrade(); showToast(`${sv.icon} ${sv.name} selesai! Kondisi mesin ${Math.round(state.save.servicePct)}%!`); onRefresh(); updateHud(); }
          else { sound.playError(); showToast(r.reason); }
        });
        container.appendChild(svcCard);
      });

      FUEL_OPTIONS.forEach((fl) => {
        const flPrice = state.getScaledCost(fl.price, 'local');
        const fc = document.createElement('div');
        fc.className = 'shop-item';
        fc.innerHTML = `
          <div class="shop-item-info"><div class="shop-item-title">⛽ SPBU ${fl.name}</div><div class="shop-item-desc">+${fl.fillPct}% tangki bensin</div></div>
          <button class="shop-buy-btn" ${state.save.fuelPct >= 99 || totalWallet < flPrice ? 'disabled' : ''}>${state.save.fuelPct >= 99 ? 'Penuh' : fmt(flPrice)}</button>
        `;
        fc.querySelector('button').addEventListener('click', () => { if (state.buyFuel(fl.id)) { sound.playLiquidPour(); onRefresh(); updateHud(); } });
        container.appendChild(fc);
      });

      const rcCost = state.getScaledCost(55000, 'local');
      const rc = document.createElement('div');
      rc.className = 'shop-item';
      rc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">🧥 Jas Hujan</div><div class="shop-item-desc">Anti masuk angin saat belanja hujan</div></div>
        <button class="shop-buy-btn ${state.save.hasRaincoat ? 'owned' : ''}" ${state.save.hasRaincoat || totalWallet < rcCost ? 'disabled' : ''}>${state.save.hasRaincoat ? 'Punya ✓' : fmt(rcCost)}</button>
      `;
      rc.querySelector('button').addEventListener('click', () => { if (state.buyRaincoat()) { sound.playUpgrade(); onRefresh(); updateHud(); } });
      container.appendChild(rc);
    }
  } else if (tabName === 'aset') {
    // 🪑 Kursi Tunggu Pelanggan (biar pembeli bisa duduk santai menunggu pesanan!)
    const curChair = state.getActiveChairObj();
    const chairHdr = document.createElement('div');
    chairHdr.className = 'shop-item';
    chairHdr.style.borderColor = 'rgba(251, 191, 36, 0.52)';
    chairHdr.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">🪑 Kursi Tunggu Pelanggan: <strong class="gold-text">${curChair.name}</strong></div><div class="shop-item-desc">Sediakan kursi agar pelanggan yang mengantri bisa duduk nyaman sambil menunggu martabak matang!</div></div>`;
    container.appendChild(chairHdr);

    WAITING_CHAIRS.filter((c) => c.price > 0).forEach((ch) => {
      const owned = (state.save.ownedChairs || []).includes(ch.id);
      const active = state.save.chairTier === ch.id;
      const chPrice = state.getScaledCost(ch.price, 'property');
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${ch.icon} ${ch.name}</div>
          <div class="shop-item-desc">${ch.desc}</div>
        </div>
        <button class="shop-buy-btn ${active ? 'owned' : ''}" ${active || (!owned && totalWallet < chPrice) ? 'disabled' : ''}>
          ${active ? 'Dipasang ✓' : owned ? 'Pasang' : fmtShort(chPrice)}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        const r = state.buyWaitingChair(ch.id);
        if (r.ok) { sound.playUpgrade(); showToast(`🪑 ${ch.name} dipasang di depan gerobak!`); onRefresh(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      container.appendChild(card);
    });

    const dataCard = document.createElement('div');
    dataCard.className = 'shop-item';
    dataCard.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">📶 Kuota Internet HP: <span class="${state.save.dataGb <= 0.5 ? 'red-text' : 'dana-text'}">${state.save.dataGb.toFixed(1)} GB</span></div><div class="shop-item-desc">Dipakai orderan Delivery &amp; ${econ.ewalletName}</div></div>`;
    container.appendChild(dataCard);

    DATA_PLANS.forEach((plan) => {
      const pCost = state.getScaledCost(plan.cost, 'local');
      const dc = document.createElement('div');
      dc.className = 'shop-item';
      dc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">📶 ${plan.name}</div><div class="shop-item-desc">${plan.desc}</div></div>
        <button class="shop-buy-btn" ${totalWallet < pCost ? 'disabled' : ''}>${fmt(pCost)}</button>
      `;
      dc.querySelector('button').addEventListener('click', () => { if (state.buyDataPlan(plan.id)) { sound.playDanaQris(); onRefresh(); updateHud(); } });
      container.appendChild(dc);
    });

    const kwhCard = document.createElement('div');
    kwhCard.className = 'shop-item';
    kwhCard.innerHTML = `<div class="shop-item-info"><div class="shop-item-title">⚡ Listrik Tempat Tinggal: <span class="${state.save.homeKwh <= 3 ? 'red-text' : 'gold-text'}">${state.save.homeKwh.toFixed(1)} kWh</span></div><div class="shop-item-desc">Isi token / tagihan listrik tempat tinggal</div></div>`;
    container.appendChild(kwhCard);

    TOKEN_OPTIONS.forEach((tok) => {
      const tCost = state.getScaledCost(tok.cost, 'local');
      const tc = document.createElement('div');
      tc.className = 'shop-item';
      tc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">⚡ Listrik +${tok.kwhGain} kWh</div><div class="shop-item-desc">+${tok.kwhGain} kWh listrik tempat tinggal</div></div>
        <button class="shop-buy-btn" ${totalWallet < tCost ? 'disabled' : ''}>${fmt(tCost)}</button>
      `;
      tc.querySelector('button').addEventListener('click', () => { if (state.buyHomeToken(tok.id)) { sound.playDanaQris(); onRefresh(); updateHud(); } });
      container.appendChild(tc);
    });

    HOMES.forEach((hm) => {
      const owned = state.save.ownedHomes.includes(hm.id);
      const active = state.save.homeId === hm.id;
      const hmPrice = state.getScaledCost(hm.price, 'property');
      const rentScaled = state.getScaledCost(hm.dailyRent, 'local');
      const hc = document.createElement('div');
      hc.className = 'shop-item';
      hc.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🏠 ${hm.name}</div>
          <div class="shop-item-desc">${hm.dailyRent > 0 ? `Sewa ${fmt(rentScaled)}/siklus • ` : 'BEBAS sewa selamanya! • '}+${Math.round(hm.stockBonus * 100)}% stok</div>
        </div>
        <button class="shop-buy-btn ${active ? 'owned' : ''}" ${active || (!owned && totalWallet < hmPrice) ? 'disabled' : ''}>
          ${active ? 'Ditempati ✓' : owned ? 'Pindah' : fmt(hmPrice)}
        </button>
      `;
      hc.querySelector('button').addEventListener('click', () => {
        if (state.buyHome(hm.id)) { sound.playUpgrade(); showToast(`🏠 Pindah ke ${hm.name}!`); onRefresh(); updateHud(); }
      });
      container.appendChild(hc);
    });

    PHONES.filter((p) => p.price > 0).forEach((ph) => {
      const owned = state.save.ownedPhones.includes(ph.id);
      const phPrice = state.getScaledCost(ph.price, 'global');
      const pc = document.createElement('div');
      pc.className = 'shop-item';
      pc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">📱 ${ph.name}</div><div class="shop-item-desc">${ph.desc}</div></div>
        <button class="shop-buy-btn ${owned ? 'owned' : ''}" ${owned || totalWallet < phPrice ? 'disabled' : ''}>${owned ? 'Punya ✓' : fmt(phPrice)}</button>
      `;
      pc.querySelector('button').addEventListener('click', () => {
        if (state.buyPhone(ph.id)) { sound.playUpgrade(); showToast(`📱 ${ph.name} aktif!`); onRefresh(); updateHud(); }
      });
      container.appendChild(pc);
    });

    HOUSEHOLD_ITEMS.forEach((hi) => {
      const owned = state.save.ownedHousehold.includes(hi.id);
      const hiPrice = state.getScaledCost(hi.price, 'global');
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">${hi.icon} ${hi.name}</div><div class="shop-item-desc">${hi.desc}</div></div>
        <button class="shop-buy-btn ${owned ? 'owned' : ''}" ${owned || totalWallet < hiPrice ? 'disabled' : ''}>${owned ? 'Punya ✓' : fmt(hiPrice)}</button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyHousehold(hi.id)) { sound.playUpgrade(); onRefresh(); updateHud(); }
      });
      container.appendChild(card);
    });
  } else {
    UPGRADES.forEach((upg) => {
      const lvl = state.save.upgrades[upg.id] || 1;
      const isMax = lvl >= upg.maxLevel;
      const cost = isMax ? 0 : state.getScaledCost(upg.costs[lvl - 1], 'property');
      const burnerNote = upg.id === 'burner'
        ? `<div class="shop-item-desc" style="color:#fde68a;margin-top:2px;">🔥 Suhu Puncak Api 6: <strong>${getBurnerPeakTemp(lvl)}°C</strong>${isMax ? ' (MAX 300°C!)' : ` → Lv.${lvl + 1}: <strong>${getBurnerPeakTemp(lvl + 1)}°C</strong> (Maks Lv.10: 300°C)`}</div>`
        : '';
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${upg.icon} ${upg.name} <span class="gold-text">Lv.${lvl}/${upg.maxLevel}</span></div>
          <div class="shop-item-desc">${upg.desc}</div>
          ${burnerNote}
        </div>
        <button class="shop-buy-btn ${isMax ? 'owned' : ''}" ${isMax || totalWallet < cost ? 'disabled' : ''}>${isMax ? 'MAX ✓' : fmt(cost)}</button>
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
  if (state.mode === 'playing') state.mode = 'paused';
  selectedWorldRegion = null;
  loadedRegionSpots = [];
  worldSearchInput.value = '';
  worldMapModal.classList.remove('hidden');
  renderWorldMapModal();
}

function closeWorldMapModal() {
  worldMapModal.classList.add('hidden');
  syncGamePauseFromModals();
  if (state.mode === 'home') renderPrepModal();
  updateHud();
}

function renderWorldMapModal() {
  const g = state.save.geo;
  const biome = resolveStreetBiome(g, state.rt.month, state.weather);
  worldActiveSub.textContent = `📍 ${g.district || g.city}, ${g.province} • ${state.rt.tzLabel} • ${biome.seasonLabel}`;
  btnWmId.classList.toggle('active-filter', worldFilterMode === 'id');
  btnWmIntl.classList.toggle('active-filter', worldFilterMode === 'intl');
  btnWmBack.classList.toggle('hidden', !selectedWorldRegion);

  const pasarDone = state.save.wholesalePassDate === state.getCycleKey();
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
      const passportDisc = state.save.finance?.hasPassport ? 0.80 : 1.0;
      const moveCost = isFreeFirst
        ? 0
        : (distKm <= 35 && !spot.isInternational
          ? (state.hasMotor() ? 0 : state.getScaledCost(25000, 'local'))
          : Math.round((spot.relocateCost || (spot.isInternational ? 12000000 : 250000)) * (spot.isInternational ? passportDisc : 1.0)));
      const brCost = spot.branchSetupCost || (spot.isInternational ? 180000000 : 22000000);
      const sb = resolveStreetBiome(spot, state.rt.month, state.weather);

      const spotUmrLocal = formatMoneyShort(spot.umr2026, spot);
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📍 ${spot.district} <span class="gold-text">(${spot.city})</span> <span class="dana-text" style="font-size:10px;">${spot.currencyCode || 'IDR'}</span></div>
          <div class="shop-item-desc">UMR: ${spotUmrLocal}/bln • Biaya hidup ${spot.costIndex || spot.pricePower}x • ${sb.style.replace(/_/g, ' ')} • ${distKm.toLocaleString('id-ID')} km</div>
        </div>
        <div style="display:flex; flex-direction:column; gap:4px;">
          <button class="shop-buy-btn btn-move ${isCurrent ? 'owned' : ''}" ${isCurrent ? 'disabled' : ''}>
            ${isCurrent ? 'Di Sini ✓' : (moveCost === 0 ? 'Pindah Gratis' : `Pindah ${fmtShort(moveCost)}`)}
          </button>
          <button class="shop-buy-btn btn-branch ${hasBranch ? 'owned' : ''}" ${hasBranch || state.save.cash < brCost ? 'disabled' : ''}>
            ${hasBranch ? 'Cabang ✓' : `🏢 ${fmtShort(brCost)}`}
          </button>
        </div>
      `;
      card.querySelector('.btn-move').addEventListener('click', () => {
        const res = state.relocateToWorldSpot(spot);
        if (res.ok) {
          draftHireSalary = state.getUmr2026();
          sound.playUpgrade();
          showToast(`🗺️ Pindah ke ${spot.district}, ${spot.country}! Mata uang: ${res.economy.currencyCode} (${res.economy.currencySymbol.trim()}) • Harga & UMR disesuaikan!`, 4200);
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
  if (state.mode === 'playing') state.mode = 'paused';
  empireModal.classList.remove('hidden');
  renderEmpireModal();
}

function closeEmpireModal() {
  empireModal.classList.add('hidden');
  syncGamePauseFromModals();
  if (state.mode === 'home') renderPrepModal();
  updateHud();
}

function renderEmpireModal() {
  const f = state.save.finance;
  const brs = state.save.branches || [];
  const econ = state.getEconomy();
  const slik = SLIK_LABELS[f.slikKol || 1] || SLIK_LABELS[1];
  empireSub.textContent = `Cabang: ${brs.length} • Bank: ${fmtShort(f.bankBalance || 0)} • SLIK ${slik.name.split(' ')[0]} ${slik.kol}`;
  empireContent.innerHTML = '';
  const totalWallet = state.save.cash || 0;

  if (currentEmpireTab === 'branches') {
    // 1. Pre-Order Bukber / Borongan Katering 15 porsi (Acak 3–4× per minggu game!)
    const catAvailToday = state.isCateringAvailableToday();
    const catDone = f.lastCateringDate === state.getCycleKey();
    const catLabel = state.rt.events.isRamadhan ? '🌙 Pre-Order Bukber (15 Porsi)' : '📦 Borongan Katering Kantor (15 Porsi)';
    const catCard = document.createElement('div');
    catCard.className = 'shop-item';
    catCard.style.borderColor = catAvailToday ? 'rgba(253,224,71,0.55)' : 'rgba(148,163,184,0.35)';
    if (!catAvailToday && !catDone) catCard.style.opacity = '0.72';
    catCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">${catLabel} ${catAvailToday && !catDone ? '<span class="green-text">• MASUK HARI INI!</span>' : ''}</div>
        <div class="shop-item-desc">${catDone ? 'Pesanan borongan hari ini sudah selesai dikirim ✓' : catAvailToday ? `Pakai 15 kulit, 30 telur, 15 daging sapi, 10 minyak &amp; 15 dus → bayar langsung +15% ke ${econ.ewalletName}!` : 'Belum ada pesanan katering hari ini — orderan borongan masuk acak 3–4× seminggu!'}</div>
      </div>
      <button class="shop-buy-btn ${catDone ? 'owned' : ''}" ${catDone || !catAvailToday ? 'disabled' : ''}>${catDone ? 'Selesai ✓' : catAvailToday ? 'Terima' : 'Kosong'}</button>
    `;
    catCard.querySelector('button').addEventListener('click', () => {
      const r = state.acceptCateringOrder();
      if (r.ok) { sound.playDanaQris(); showToast(`📦 ${r.label} cair +${fmt(r.totalPay)} ke ${econ.ewalletName}!`); renderEmpireModal(); updateHud(); }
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
        <div class="shop-item-desc">Laba siap klaim: <strong class="green-text">${fmt(totalPending)}</strong> • Buka cabang baru di 🗺️ Peta Dunia!</div>
      </div>
      <button class="shop-buy-btn" ${totalPending <= 0 ? 'disabled' : ''}>Klaim</button>
    `;
    sumCard.querySelector('button').addEventListener('click', () => {
      const got = state.claimAllBranchIncome();
      if (got > 0) { sound.playDanaQris(); showToast(`💙 Laba cabang +${fmt(got)} masuk ${econ.ewalletName}!`); renderEmpireModal(); updateHud(); }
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
            <div class="shop-item-desc">Stok: <strong class="${br.stockPct <= 20 ? 'red-text' : 'gold-text'}">${Math.round(br.stockPct)}%</strong> • Laba ~${fmtShort(br.hourlyNet)}/jam • Siap: ${fmtShort(br.pendingIncome || 0)}</div>
          </div>
          <button class="shop-buy-btn" ${br.stockPct >= 95 || totalWallet < restockCost ? 'disabled' : ''}>Stok ${fmtShort(restockCost)}</button>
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
    const bankName = state.getActiveBankName();
    const atmStep = state.getScaledCost(250000, 'local');

    // 1. Rekening Bank Utama (ATM Setor/Tarik GRATIS + Pilih Bank di Indonesia!)
    const mainBankCard = document.createElement('div');
    mainBankCard.className = 'shop-item';
    mainBankCard.style.borderColor = 'rgba(56,189,248,0.55)';
    const bankBtnsHtml = !econ.isInternational
      ? `<div style="display:flex;gap:4px;flex-wrap:wrap;margin-top:5px;">${INDONESIAN_BANKS.map((b) => `<button class="price-step-btn btn-pick-bank ${(f.bankId || 'bca') === b.id ? 'active-filter' : ''}" data-bid="${b.id}" style="font-size:10px;padding:2px 6px;">${b.name.replace('Bank ', '')}</button>`).join('')}</div>`
      : '';
    const activeBankObj = !econ.isInternational ? (INDONESIAN_BANKS.find((b) => b.id === (f.bankId || 'bca')) || INDONESIAN_BANKS[0]) : null;
    const bankPerkTxt = activeBankObj ? activeBankObj.desc : `Partner lokal ${state.save.geo.country} • Gratis Tarik ATM`;
    mainBankCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🏦 ${bankName}: <strong class="dana-text">${fmt(f.bankBalance || 0)}</strong></div>
        <div class="shop-item-desc">${bankPerkTxt} • Aman dari copet!</div>
        ${bankBtnsHtml}
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
        <button class="price-step-btn btn-bank-dep" ${totalWallet <= 0 ? 'disabled' : ''}>+Setor ${fmtShort(Math.min(totalWallet || atmStep, atmStep))}</button>
        <button class="price-step-btn btn-bank-wd" ${(f.bankBalance || 0) <= 0 ? 'disabled' : ''}>💸 Tarik ATM</button>
        <button class="price-step-btn btn-ew-to-bank" ${(state.save.dana || 0) <= 0 ? 'disabled' : ''}>${econ.ewalletIcon}→Bank</button>
      </div>
    `;
    mainBankCard.querySelectorAll('.btn-pick-bank').forEach((btn) => {
      btn.addEventListener('click', () => { state.selectMainBank(btn.dataset.bid); sound.playBunPickup(); renderEmpireModal(); });
    });
    mainBankCard.querySelector('.btn-bank-dep').addEventListener('click', () => {
      const r = state.depositToMainBank(Math.min(state.save.cash, atmStep));
      if (r.ok) { sound.playDanaQris(); showToast(`🏦 Setor ${fmt(r.amount)} ke ${bankName}!`); renderEmpireModal(); updateHud(); }
    });
    mainBankCard.querySelector('.btn-bank-wd').addEventListener('click', () => {
      const r = state.withdrawFromMainBank(Math.min(f.bankBalance || 0, Math.max(atmStep, Math.round((f.bankBalance || 0) * 0.5))));
      if (r.ok) { sound.playPayment(false, true); showToast(`💵 Tarik ATM ${fmt(r.amount)} GRATIS!`); renderEmpireModal(); updateHud(); }
    });
    mainBankCard.querySelector('.btn-ew-to-bank').addEventListener('click', () => {
      const r = state.transferEwalletToMainBank(state.save.dana);
      if (r.ok) { sound.playDanaQris(); showToast(`🏦 Transfer ${fmt(r.amount)} dari ${econ.ewalletName} → ${bankName} (GRATIS)!`); renderEmpireModal(); updateHud(); }
    });
    empireContent.appendChild(mainBankCard);

    // 2. Tabungan Khusus / Dana Darurat (Terkunci aman — tidak terpotong cicilan/tagihan otomatis!)
    const tkCard = document.createElement('div');
    tkCard.className = 'shop-item';
    tkCard.style.borderColor = 'rgba(74,222,128,0.45)';
    const isJago = !econ.isInternational && (f.bankId || 'bca') === 'jago';
    tkCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🔒 Tabungan Khusus: <strong class="green-text">${fmt(f.tabunganKhusus || 0)}</strong></div>
        <div class="shop-item-desc">Dana darurat/modal Ruko &amp; LN — <strong>AMAN</strong>, tidak pernah terpotong tagihan otomatis!${isJago ? ' <strong class="green-text">(Bank Jago: +0.18% bunga/hari!)</strong>' : ''}</div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-tk-in" ${(f.bankBalance || 0) <= 0 ? 'disabled' : ''}>Kunci</button>
        <button class="price-step-btn btn-tk-out" ${(f.tabunganKhusus || 0) <= 0 ? 'disabled' : ''}>Cairkan</button>
      </div>
    `;
    tkCard.querySelector('.btn-tk-in').addEventListener('click', () => {
      const r = state.moveToTabunganKhusus(Math.min(f.bankBalance || 0, atmStep));
      if (r.ok) { sound.playUpgrade(); showToast(`🔒 ${fmt(r.amount)} dikunci di Tabungan Khusus!`); renderEmpireModal(); updateHud(); }
    });
    tkCard.querySelector('.btn-tk-out').addEventListener('click', () => {
      const r = state.takeFromTabunganKhusus(f.tabunganKhusus || 0);
      if (r.ok) { sound.playDanaQris(); showToast(`🔓 ${fmt(r.amount)} dicairkan ke Rekening Bank!`); renderEmpireModal(); updateHud(); }
    });
    empireContent.appendChild(tkCard);

    // 3. Deposito Bank Berjangka (0.25%/siklus)
    const depStep = state.getScaledCost(500000, 'local');
    const dCard = document.createElement('div');
    dCard.className = 'shop-item';
    const isMandiri = !econ.isInternational && (f.bankId || 'bca') === 'mandiri';
    dCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📈 Deposito Berjangka: <strong class="gold-text">${fmt(f.depositBalance || 0)}</strong></div>
        <div class="shop-item-desc">Bunga ${isMandiri ? '<strong class="green-text">0.35%/hari (Mandiri!)</strong>' : '0.25%/hari'} + bebas biaya tarik ATM!</div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-dep" ${totalWallet < depStep ? 'disabled' : ''}>+${fmtShort(depStep)}</button>
        <button class="price-step-btn btn-wd" ${(f.depositBalance || 0) <= 0 ? 'disabled' : ''}>Tarik</button>
      </div>
    `;
    dCard.querySelector('.btn-dep').addEventListener('click', () => { if (state.depositToBank(depStep)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
    dCard.querySelector('.btn-wd').addEventListener('click', () => { if (state.withdrawFromBank(f.depositBalance)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
    empireContent.appendChild(dCard);

    // 4. Kartu Kredit / PayLater Usaha + Skor SLIK OJK (Kol 1 - Kol 5)
    const cc = f.creditCard || { active: false, limit: 3000000, used: 0 };
    const ccLimit = state.getCreditCardLimit();
    const ccAvail = Math.max(0, ccLimit - (cc.used || 0));
    const ccDrawAmt = Math.min(ccAvail, state.getScaledCost(500000, 'local'));
    const ccCard = document.createElement('div');
    ccCard.className = 'shop-item';
    ccCard.style.borderColor = cc.used > 0 ? 'rgba(251,146,60,0.6)' : 'rgba(167,139,250,0.45)';
    ccCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">💳 Kartu Kredit / PayLater • <span style="color:${slik.color};">SLIK ${slik.name}</span></div>
        <div class="shop-item-desc">${cc.active ? `Limit: <strong>${fmtShort(ccLimit)}</strong> • Terpakai: <strong class="${cc.used > 0 ? 'red-text' : 'green-text'}">${fmt(cc.used || 0)}</strong> (Bunga 1.5%/siklus)` : `Dana talangan instan untuk belanja stok saat tunai menipis • ${slik.desc}`}</div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
        ${!cc.active
          ? `<button class="shop-buy-btn btn-cc-act">Aktifkan</button>`
          : `<button class="price-step-btn btn-cc-draw" ${ccDrawAmt <= 0 ? 'disabled' : ''}>Tarik ${fmtShort(ccDrawAmt)}</button>
             <button class="shop-buy-btn btn-cc-pay" ${(cc.used || 0) <= 0 || totalWallet <= 0 ? 'disabled' : ''}>Lunasi</button>`}
      </div>
    `;
    const actBtn = ccCard.querySelector('.btn-cc-act');
    if (actBtn) actBtn.addEventListener('click', () => {
      const r = state.activateCreditCard();
      if (r.ok) { sound.playUpgrade(); showToast(`💳 Kartu Kredit / PayLater aktif! Limit ${fmt(r.limit)}`); renderEmpireModal(); }
      else { sound.playError(); showToast(r.reason); }
    });
    const drawBtn = ccCard.querySelector('.btn-cc-draw');
    if (drawBtn) drawBtn.addEventListener('click', () => {
      const r = state.drawCreditCardCash(ccDrawAmt);
      if (r.ok) { sound.playPayment(false, true); showToast(`💳 Dana tunai +${fmt(r.draw)} cair dari PayLater!`); renderEmpireModal(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    const payCcBtn = ccCard.querySelector('.btn-cc-pay');
    if (payCcBtn) payCcBtn.addEventListener('click', () => {
      const r = state.repayCreditCard(cc.used);
      if (r.ok) { sound.playDanaQris(); showToast(`✓ Tagihan Kartu Kredit dibayar ${fmt(r.paid)}!`); renderEmpireModal(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    empireContent.appendChild(ccCard);

    // 5. Legalitas NIB (OSS) & Pajak UMKM (PPh Final 0,5%)
    const nibCost = state.getScaledCost(150000, 'local');
    const taxOwed = Math.round(f.taxOwed || 0);
    const nibCard = document.createElement('div');
    nibCard.className = 'shop-item';
    nibCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">📋 Legalitas NIB (OSS) ${f.nib ? `<span class="green-text">${f.nib.number} ✓</span>` : ''}</div>
        <div class="shop-item-desc">${f.nib ? 'Bebas razia Satpol PP, diskon bunga KUR &amp; naikkan limit kredit!' : 'Daftar NIB resmi UMKM → aman dari razia, diskon KUR &amp; +rating!'} • Pajak UMKM (0,5%): <strong class="${taxOwed > 0 ? 'gold-text' : 'green-text'}">${fmt(taxOwed)}</strong></div>
      </div>
      <div style="display:flex;flex-direction:column;gap:4px;flex-shrink:0;">
        ${!f.nib ? `<button class="shop-buy-btn btn-nib" ${totalWallet < nibCost ? 'disabled' : ''}>Daftar ${fmtShort(nibCost)}</button>` : ''}
        <button class="price-step-btn btn-tax" ${taxOwed <= 0 || totalWallet < taxOwed ? 'disabled' : ''}>${taxOwed > 0 ? `Bayar Pajak` : 'Pajak Lunas ✓'}</button>
      </div>
    `;
    const nibBtn = nibCard.querySelector('.btn-nib');
    if (nibBtn) nibBtn.addEventListener('click', () => {
      const r = state.registerNib();
      if (r.ok) { sound.playUpgrade(); showToast(`📋 NIB OSS ${r.number} terbit! Lapakmu resmi & rating naik!`); renderEmpireModal(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    nibCard.querySelector('.btn-tax').addEventListener('click', () => {
      const r = state.payUmkmTax();
      if (r.ok) { sound.playDanaQris(); showToast(`✓ Pajak UMKM ${fmt(r.paid)} lunas! SLIK & rating terjaga!`); renderEmpireModal(); updateHud(); }
      else { sound.playError(); showToast(r.reason); }
    });
    empireContent.appendChild(nibCard);

    // 6. KUR Bank Loans & Repay
    if ((f.loanDebt || 0) > 0) {
      const repStep = state.getScaledCost(1000000, 'local');
      const repCard = document.createElement('div');
      repCard.className = 'shop-item';
      repCard.style.borderColor = 'rgba(255,124,124,0.5)';
      repCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📑 Sisa Hutang KUR: <strong class="red-text">${fmt(f.loanDebt)}</strong></div>
          <div class="shop-item-desc">Cicilan otomatis dari tunai/rekening bank tiap siklus (jaga SLIK Kol 1!)</div>
        </div>
        <button class="shop-buy-btn" ${totalWallet <= 0 ? 'disabled' : ''}>Bayar ${fmtShort(Math.min(f.loanDebt, repStep))}</button>
      `;
      repCard.querySelector('button').addEventListener('click', () => { if (state.repayKurLoan(repStep)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
      empireContent.appendChild(repCard);
    }
    const isBriBank = !econ.isInternational && (f.bankId || 'bca') === 'bri';
    KUR_LOANS.forEach((loan) => {
      const maxKol = (isBriBank && loan.id === 'kur_mikro') ? 3 : 2;
      const lc = document.createElement('div');
      lc.className = 'shop-item';
      lc.innerHTML = `
        <div class="shop-item-info"><div class="shop-item-title">🏛️ ${loan.name} (${fmtShort(loan.principal)})</div><div class="shop-item-desc">${loan.desc}${isBriBank ? ' • <strong class="green-text">BRI -2% bunga!</strong>' : ''} → cair ke Rekening Bank!</div></div>
        <button class="shop-buy-btn" ${(f.slikKol || 1) > maxKol ? 'disabled' : ''}>Ajukan</button>
      `;
      lc.querySelector('button').addEventListener('click', () => {
        const r = state.takeKurLoan(loan.id);
        if (r.ok) { sound.playDanaQris(); showToast(`🏛️ ${loan.name} cair ke Rekening Bank!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      empireContent.appendChild(lc);
    });
  } else if (currentEmpireTab === 'valas') {
    // 1. Money Changer / Tabungan Valas Global (USD, EUR, SGD, JPY, SAR!)
    const vHead = document.createElement('div');
    vHead.className = 'shop-item';
    vHead.style.borderColor = 'rgba(253,224,71,0.5)';
    vHead.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">💱 Money Changer &amp; Tabungan Valas Global</div>
        <div class="shop-item-desc">Tukar uang ke mata uang asing (kurs fluktuatif harian) untuk investasi atau modal pindah negara!</div>
      </div>
    `;
    empireContent.appendChild(vHead);

    VALAS_CATALOG.forEach((vc) => {
      const rate = state.getValasRate(vc.code);
      const held = (f.valas && f.valas[vc.code]) || 0;
      const lotCost = Math.round(vc.lot * rate * (1 + state.getValasSpread()));
      const card = document.createElement('div');
      card.className = 'shop-item';
      card.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">${vc.flag} ${vc.code} (${vc.name}): <strong class="gold-text">${vc.symbol}${held}</strong></div>
          <div class="shop-item-desc">Kurs: 1 ${vc.code} ≈ Rp ${Math.round(rate).toLocaleString('id-ID')} • Lot ${vc.symbol}${vc.lot} ≈ ${fmtShort(lotCost)}</div>
        </div>
        <div class="price-ctrl">
          <button class="price-step-btn btn-v-buy" ${totalWallet < lotCost ? 'disabled' : ''}>Beli</button>
          <button class="price-step-btn btn-v-sell" ${held < vc.lot ? 'disabled' : ''}>Jual</button>
        </div>
      `;
      card.querySelector('.btn-v-buy').addEventListener('click', () => {
        const r = state.buyValas(vc.code, vc.lot);
        if (r.ok) { sound.playUpgrade(); showToast(`💱 Beli ${vc.symbol}${vc.lot} ${vc.code}!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      card.querySelector('.btn-v-sell').addEventListener('click', () => {
        const r = state.sellValas(vc.code, vc.lot);
        if (r.ok) { sound.playPayment(false, true); showToast(`💵 Jual ${vc.symbol}${vc.lot} ${vc.code} → +${fmt(r.gainIdr)} Tunai!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      empireContent.appendChild(card);
    });

    // 2. Emas Antam & Pegadaian Resmi
    const goldPrice = state.getTodayGoldPrice();
    const gCard = document.createElement('div');
    gCard.className = 'shop-item';
    gCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🪙 Emas Antam: <strong class="gold-text">${(f.goldGrams || 0).toFixed(1)} gram</strong></div>
        <div class="shop-item-desc">Harga hari ini: <strong>${fmt(goldPrice)}/g</strong> • Bisa digadai di Pegadaian tanpa jual putus!</div>
      </div>
      <div class="price-ctrl">
        <button class="price-step-btn btn-buy-g" ${totalWallet < goldPrice ? 'disabled' : ''}>Beli 1g</button>
        <button class="price-step-btn btn-sell-g" ${(f.goldGrams || 0) < 1 ? 'disabled' : ''}>Jual 1g</button>
        <button class="price-step-btn btn-pawn-g" ${(f.goldGrams || 0) < 1 ? 'disabled' : ''}>Gadai</button>
      </div>
    `;
    gCard.querySelector('.btn-buy-g').addEventListener('click', () => { if (state.buyGold(1)) { sound.playUpgrade(); renderEmpireModal(); updateHud(); } });
    gCard.querySelector('.btn-sell-g').addEventListener('click', () => { if (state.sellGold(1)) { sound.playDanaQris(); renderEmpireModal(); updateHud(); } });
    gCard.querySelector('.btn-pawn-g').addEventListener('click', () => {
      const r = state.pawnGold(1);
      if (r.ok) { sound.playPayment(false, true); showToast(`⚖️ Gadai 1g Emas cair +${fmt(r.loanCash)} Tunai!`); renderEmpireModal(); updateHud(); }
    });
    empireContent.appendChild(gCard);

    // Pegadaian Kendaraan (RX-King & Pick-Up) + Daftar Barang Digadai (Tebus!)
    ['rxking', 'pickup'].forEach((vid) => {
      if (!state.save.ownedVehicles.includes(vid)) return;
      const vObj = VEHICLES.find((v) => v.id === vid);
      if (!vObj) return;
      const vPawn = document.createElement('div');
      vPawn.className = 'shop-item';
      vPawn.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">⚖️ Pegadaian: Gadai ${vObj.name}</div>
          <div class="shop-item-desc">Cairkan tunai cepat 65% nilai kendaraan untuk modal darurat — bisa ditebus lagi kapan saja!</div>
        </div>
        <button class="shop-buy-btn">Gadai</button>
      `;
      vPawn.querySelector('button').addEventListener('click', () => {
        const r = state.pawnVehicle(vid);
        if (r.ok) { sound.playPayment(false, true); showToast(`⚖️ ${vObj.name} digadai → +${fmt(r.loanCash)} Tunai!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason, 2800); }
      });
      empireContent.appendChild(vPawn);
    });
    (f.pawned || []).forEach((pw) => {
      const pCard = document.createElement('div');
      pCard.className = 'shop-item';
      pCard.style.borderColor = 'rgba(251,146,60,0.55)';
      pCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">📜 Surat Gadai: ${pw.label}</div>
          <div class="shop-item-desc">Biaya tebus (+sewa modal): <strong class="gold-text">${fmt(pw.redeemCost)}</strong></div>
        </div>
        <button class="shop-buy-btn" ${totalWallet < pw.redeemCost ? 'disabled' : ''}>Tebus</button>
      `;
      pCard.querySelector('button').addEventListener('click', () => {
        const r = state.redeemPawn(pw.id);
        if (r.ok) { sound.playUpgrade(); showToast(`✓ ${pw.label} berhasil ditebus kembali!`); renderEmpireModal(); updateHud(); }
        else { sound.playError(); showToast(r.reason); }
      });
      empireContent.appendChild(pCard);
    });

    // 3. E-Paspor RI (Imigrasi — Diskon -20% pindah luar negeri!)
    const passCard = document.createElement('div');
    passCard.className = 'shop-item';
    passCard.innerHTML = `
      <div class="shop-item-info">
        <div class="shop-item-title">🛂 E-Paspor RI (Imigrasi) ${f.hasPassport ? '<span class="green-text">Aktif ✓</span>' : ''}</div>
        <div class="shop-item-desc">Diskon -20% ongkos pindah &amp; izin buka lapak di luar negeri (Jerman, Jepang, AS, dll)!</div>
      </div>
      <button class="shop-buy-btn ${f.hasPassport ? 'owned' : ''}" ${f.hasPassport || totalWallet < 650000 ? 'disabled' : ''}>${f.hasPassport ? 'Punya ✓' : fmtShort(650000)}</button>
    `;
    passCard.querySelector('button').addEventListener('click', () => {
      const r = state.buyPassport();
      if (r.ok) { sound.playUpgrade(); showToast('🛂 E-Paspor RI terbit! Diskon -20% pindah luar negeri aktif!'); renderEmpireModal(); updateHud(); }
    });
    empireContent.appendChild(passCard);

    // 4. THR Karyawan (Ramadhan / Lebaran!)
    if (state.save.employee.hired) {
      const thrDone = f.thrPaidYear === state.rt.year;
      const thrCard = document.createElement('div');
      thrCard.className = 'shop-item';
      thrCard.innerHTML = `
        <div class="shop-item-info">
          <div class="shop-item-title">🕌 THR Karyawan (${state.save.employee.name})</div>
          <div class="shop-item-desc">1x Gaji Bulanan UMR (${fmt(state.save.employee.monthlySalary)}) — Mood 100% &amp; Rating naik!</div>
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
        <div class="shop-item-info"><div class="shop-item-title">💌 ${kg.name} (${fmtShort(kg.cost)})</div><div class="shop-item-desc">${kg.desc}</div></div>
        <button class="shop-buy-btn" ${totalWallet < kg.cost ? 'disabled' : ''}>Kirim</button>
      `;
      kc.querySelector('button').addEventListener('click', () => {
        if (state.sendMoneyToKampung(kg.id)) { sound.playUpgrade(); showToast('💌 Uang terkirim ke kampung! Stamina & rating naik'); renderEmpireModal(); updateHud(); }
      });
      empireContent.appendChild(kc);
    });
  } else {
    // Google Maps / Delivery Reviews!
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
  const econ = state.getEconomy();
  if (shopCashIcon) shopCashIcon.textContent = econ.cashIcon;
  shopCashSpan.textContent = fmt(state.save.cash);
  if (shopDanaLbl) shopDanaLbl.textContent = `${econ.ewalletIcon} ${econ.ewalletName}`;
  shopDanaSpan.textContent = fmt(state.save.dana);
  renderShopTabInto(shopContent, currentShopTab, () => renderInShiftShop(), false);
}
function closeInShiftShop() { shopModal.classList.add('hidden'); syncGamePauseFromModals(); updateHud(); }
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
  const n = state.restockAllNeeded();
  if (n > 0) { sound.playUpgrade(); showToast(`🏪 Beli ${n} paket Telur/Minyak/LPG di Warung!`); }
  else { sound.playError(); showToast('🏠 Stok Telur/Minyak/LPG cukup! Bahan Pasar lain beli saat di Rumah.'); }
  renderInShiftShop();
  updateHud();
});

// Eat & Health Modal
function openEatModal() { if (state.mode === 'playing') state.mode = 'paused'; eatModal.classList.remove('hidden'); renderEatModal(); }
function renderEatModal() {
  eatHungerVal.textContent = `${Math.round(state.save.hunger)}%`;
  eatHealthVal.textContent = state.save.isSick ? `${Math.round(state.save.health)}% (Masuk Angin!)` : `${Math.round(state.save.health)}%`;
  eatHealthVal.className = state.save.isSick ? 'red-text' : 'green-text';
  eatContent.innerHTML = '';
  const totalWallet = state.save.cash || 0;

  MEAL_OPTIONS.forEach((meal) => {
    const mCost = meal.usesOwnStock ? 0 : state.getScaledCost(meal.cost, 'local');
    const mc = document.createElement('div');
    mc.className = 'shop-item';
    mc.innerHTML = `
      <div class="shop-item-info"><div class="shop-item-title">🍽️ ${meal.name} (+${meal.hungerGain}%)</div><div class="shop-item-desc">${meal.desc}</div></div>
      <button class="shop-buy-btn" ${(!meal.usesOwnStock && totalWallet < mCost) ? 'disabled' : ''}>${mCost === 0 ? 'Makan' : fmt(mCost)}</button>
    `;
    mc.querySelector('button').addEventListener('click', () => {
      const res = state.eatMeal(meal.id);
      if (res.ok) { sound.playEatMeal(); closeEatModal(); showToast(`🍽️ Kenyang ${Math.round(state.save.hunger)}%!`); }
      else { sound.playError(); showToast(res.reason); }
    });
    eatContent.appendChild(mc);
  });

  MEDICINE_OPTIONS.forEach((med) => {
    const medCost = state.getScaledCost(med.cost, 'local');
    const mc = document.createElement('div');
    mc.className = 'shop-item';
    mc.innerHTML = `
      <div class="shop-item-info"><div class="shop-item-title">💊 ${med.name} (+${med.healthGain}% Sehat)</div><div class="shop-item-desc">${med.desc}</div></div>
      <button class="shop-buy-btn" ${totalWallet < medCost || (state.save.health >= 99 && !state.save.isSick) ? 'disabled' : ''}>${fmt(medCost)}</button>
    `;
    mc.querySelector('button').addEventListener('click', () => {
      const res = state.buyMedicine(med.id);
      if (res.ok) { sound.playUpgrade(); closeEatModal(); showToast(`💊 Badan kembali bugar (${Math.round(state.save.health)}%)!`); }
      else { sound.playError(); showToast(res.reason); }
    });
    eatContent.appendChild(mc);
  });
}
function closeEatModal() { eatModal.classList.add('hidden'); syncGamePauseFromModals(); updateHud(); }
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
function getWalletQuickAmounts() {
  return {
    a1: state.getScaledCost(100000, 'local'),
    a2: state.getScaledCost(500000, 'local'),
    a3: state.getScaledCost(1000000, 'local'),
    dep: state.getScaledCost(500000, 'local')
  };
}
function renderWalletModal() {
  const econ = state.getEconomy();
  const fee = state.getDanaWithdrawFee();
  const q = getWalletQuickAmounts();
  if (walletModalTitle) walletModalTitle.textContent = `${econ.ewalletIcon} Dompet ${econ.ewalletName} & Tunai (${econ.currencyCode})`;
  if (walletCashLbl) walletCashLbl.textContent = `${econ.cashIcon} Uang Tunai (${econ.currencyCode})`;
  if (walletDanaLbl) walletDanaLbl.textContent = `${econ.ewalletIcon} Saldo ${econ.ewalletName} (Bank: ${fmtShort(state.save.finance?.bankBalance || 0)})`;
  if (walletFeeNote) {
    walletFeeNote.textContent = fee === 0
      ? `Belanja wajib ${econ.cashIcon} Tunai • Tarik Tunai ATM ${state.getActiveBankName()} GRATIS!`
      : `Belanja wajib ${econ.cashIcon} Tunai • Tarik ${econ.ewalletName} Agen (Admin ${fmt(fee)} — GRATIS via Bank!)`;
  }
  walletCashEl.textContent = fmt(state.save.cash);
  walletDanaEl.textContent = fmt(state.save.dana);
  const canWd = state.save.dana > fee;
  btnWithdrawDana.disabled = !canWd;
  if (btnWd100) { btnWd100.textContent = `💸 ${fmtShort(q.a1)}`; btnWd100.disabled = state.save.dana < q.a1; }
  if (btnWd500) { btnWd500.textContent = `💸 ${fmtShort(q.a2)}`; btnWd500.disabled = state.save.dana < q.a2; }
  if (btnWd1m) { btnWd1m.textContent = `💸 ${fmtShort(q.a3)}`; btnWd1m.disabled = state.save.dana < q.a3; }
  if (btnDep500) { btnDep500.textContent = `🏦 Setor ${fmtShort(q.dep)} → ${econ.ewalletName}`; btnDep500.disabled = state.save.cash < q.dep; }
  walletTxList.innerHTML = '';
  if (!state.transactions.length) {
    walletTxList.innerHTML = '<div style="font-size:12px;color:var(--muted);text-align:center;padding:12px;">Belum ada transaksi</div>';
    return;
  }
  state.transactions.forEach((tx) => {
    const row = document.createElement('div');
    row.className = 'tx-row';
    const isPlus = tx.amount >= 0;
    const chColor = tx.channel === 'Tunai' ? 'green-text' : 'dana-text';
    row.innerHTML = `
      <div class="tx-left"><strong>${tx.note}</strong><span class="tx-time">${tx.time} • ${tx.channel}</span></div>
      <strong class="${isPlus ? chColor : 'red-text'}">${isPlus ? '+' : ''}${fmt(tx.amount)}</strong>
    `;
    walletTxList.appendChild(row);
  });
}
function handleWithdraw(amount) {
  const res = state.withdrawDanaToCash(amount);
  if (res.ok) {
    sound.playPayment(false, true);
    showToast(`💵 Tunai +${fmt(res.netCash)}${res.fee > 0 ? ` (Admin ${fmt(res.fee)})` : ' (Gratis ATM!)'}`);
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
  syncGamePauseFromModals();
  updateHud();
}
btnWallet.addEventListener('click', () => openWalletModal());
if (btnWalletDana) btnWalletDana.addEventListener('click', () => openWalletModal());
btnCloseWallet.addEventListener('click', closeWalletModal);
btnWithdrawDana.addEventListener('click', () => handleWithdraw(state.save.dana));
if (btnWd100) btnWd100.addEventListener('click', () => handleWithdraw(getWalletQuickAmounts().a1));
if (btnWd500) btnWd500.addEventListener('click', () => handleWithdraw(getWalletQuickAmounts().a2));
if (btnWd1m) btnWd1m.addEventListener('click', () => handleWithdraw(getWalletQuickAmounts().a3));
if (btnDep500) btnDep500.addEventListener('click', () => {
  const q = getWalletQuickAmounts();
  const res = state.depositCashToDana(q.dep);
  if (res.ok) { sound.playDanaQris(); showToast(`🏦 ${fmt(res.amount)} tunai disimpan aman ke ${state.getEconomy().ewalletName}!`); renderWalletModal(); updateHud(); if (walletOnCloseCb) walletOnCloseCb(); }
  else { sound.playError(); showToast(res.reason); }
});
if (btnOpenBankFromWallet) btnOpenBankFromWallet.addEventListener('click', () => {
  walletModal.classList.add('hidden');
  currentEmpireTab = 'bank';
  empTabBtns.forEach((b) => b.classList.toggle('active', b.dataset.tab === 'bank'));
  openEmpireModal();
});

// Manual Close Store Controls (Includes 1-tap Pause New Customers while finishing seated orders!)
btnCloseStore.addEventListener('click', () => {
  if (state.mode === 'playing') state.mode = 'paused';
  if (btnTogglePrepClose) {
    btnTogglePrepClose.textContent = state.storeOpen
      ? '⏸️ Jeda Antrean (Stop Pembeli Baru)'
      : '🔥 Buka Antrean Pembeli Lagi';
  }
  closeStoreModal.classList.remove('hidden');
});
if (btnTogglePrepClose) {
  btnTogglePrepClose.addEventListener('click', () => {
    closeStoreModal.classList.add('hidden');
    syncGamePauseFromModals();
    sound.playSwitchClick();
    state.setStoreOpenMode(!state.storeOpen, stateCallbacks);
  });
}
btnCancelClose.addEventListener('click', () => { closeStoreModal.classList.add('hidden'); syncGamePauseFromModals(); });
btnCloseAfterQueue.addEventListener('click', () => { closeStoreModal.classList.add('hidden'); state.requestCloseAfterQueue(stateCallbacks); });
btnCloseImmediately.addEventListener('click', () => { closeStoreModal.classList.add('hidden'); state.closeNow(stateCallbacks); });

btnSound.addEventListener('click', () => {
  sound.init();
  state.save.muted = !state.save.muted;
  sound.setMuted(state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
  state.persist();
});

if (btnBgm) {
  btnBgm.addEventListener('click', () => {
    sound.init();
    state.save.bgmMuted = !state.save.bgmMuted;
    sound.setBgmMuted(state.save.bgmMuted);
    btnBgm.textContent = state.save.bgmMuted ? '🔕' : '🎵';
    btnBgm.classList.toggle('muted-off', !!state.save.bgmMuted);
    showToast(state.save.bgmMuted ? '🔕 Musik latar dimatikan' : (state.rt?.events?.isNewYearEvent ? '🎵 Musik Tahun Baru aktif!' : '🎵 Musik latar adem aktif!'), 1800);
    state.persist();
  });
}

if (btnOnlineToggle) {
  btnOnlineToggle.addEventListener('click', () => {
    sound.init();
    const r = state.toggleOnlineSelling();
    if (!r.ok) {
      sound.playError();
      showToast(r.reason, 2800);
    } else {
      sound.playSwitchClick();
      const courier = state.canUseEmployeeCourier();
      const msg = r.enabled
        ? (courier.ok && state.save.onlineDeliveryMode !== 'ojol'
          ? `📱 Jual Online AKTIF! Siap antar pakai Kurir ${state.save.employee.name} + Motor (0% Komisi!)`
          : '📱 Jual Online AKTIF! Orderan masuk lewat Ojol (-18%)')
        : '📱 Jual Online NONAKTIF (Hanya terima pembeli datang ke gerobak)';
      showToast(msg, 2800);
    }
    updateHud();
  });
}

function showEndOfDayModal() {
  const s = state.shiftStats || state.save.dailyStats;
  const totalSales = (s.cashSales || 0) + (s.danaSales || 0);
  const hppUsed = Math.round(s.estimatedHpp || 0);
  const operExp = Math.round((s.foodExpenses || 0) + (s.cartElectricCost || 0) + (s.transportLapakCost || 0) + (s.salaryPaid || 0));
  const profit = totalSales - (hppUsed + operExp);
  const avgStar = s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : state.save.rating.toFixed(1);

  const openStr = state.shiftOpenClock || state.getClockText();
  const closeStr = state.shiftCloseClock || state.getClockText();
  document.getElementById('eod-subtitle').textContent = `JAM USAHA (${state.rt.dayName}): ${openStr} – ${closeStr} ${state.rt.tzLabel}`;
  document.getElementById('eod-date-title').textContent = `Rekap Sesi • ${state.save.geo.district || state.save.geo.city || 'Jakarta'}`;
  document.getElementById('eod-served').textContent = `${s.served || 0} orang`;
  document.getElementById('eod-ojol').textContent = s.ojolServed || 0;
  document.getElementById('eod-portions').textContent = `${s.portionsSold || 0}p`;
  document.getElementById('eod-display').textContent = `${s.matchedServed || 0}p`;
  document.getElementById('eod-rating').textContent = `★ ${avgStar}`;
  const econ = state.getEconomy();
  const cashSalesLbl = document.getElementById('eod-cash-sales-lbl');
  const danaSalesLbl = document.getElementById('eod-dana-sales-lbl');
  const balLbl = document.getElementById('eod-bal-lbl');
  if (cashSalesLbl) cashSalesLbl.textContent = `${econ.cashIcon} Penjualan Tunai`;
  if (danaSalesLbl) danaSalesLbl.textContent = `${econ.ewalletIcon} ${econ.ewalletName} (Bersih Delivery/QRIS)`;
  if (balLbl) balLbl.textContent = `${econ.cashIcon} Tunai • ${econ.ewalletIcon} ${econ.ewalletName}`;
  document.getElementById('eod-cash-sales').textContent = fmt(s.cashSales || 0);
  document.getElementById('eod-dana-sales').textContent = fmt(s.danaSales || 0);
  document.getElementById('eod-ojol-comm').textContent = fmt(s.ojolCommission || 0);
  document.getElementById('eod-shop-exp').textContent = fmt(hppUsed);
  document.getElementById('eod-elec-exp').textContent = fmt(operExp);

  const profitEl = document.getElementById('eod-profit');
  profitEl.textContent = `${profit >= 0 ? '+' : ''}${fmt(profit)}`;
  profitEl.className = profit >= 0 ? 'green-text' : 'red-text';
  const sbEl = document.getElementById('eod-stock-buy');
  if (sbEl) sbEl.textContent = fmt(s.shopExpenses || 0);
  document.getElementById('eod-cash-bal').textContent = fmt(state.save.cash);
  document.getElementById('eod-dana-bal').textContent = fmt(state.save.dana);
  eodModal.classList.remove('hidden');
}

// Active Real-World Event Info Modal (tapping HUD event banner, clock/weather pill, or prep event strip!)
function openEventModal() {
  if (state.mode === 'playing') state.mode = 'paused';
  eventModal.classList.remove('hidden');
  const ev = state.rt.events;
  const loc = state.save.geo.district || state.save.geo.city || 'Jakarta';
  const seasonInfo = state.rt.season ? ` • ${state.rt.season.icon} ${state.rt.season.label}` : '';
  eventModalSub.textContent = `📅 ${state.rt.dayName} • ${state.rt.clockText} ${state.rt.tzLabel} • ${state.liveWeather.icon} ${state.liveWeather.label} ${state.liveWeather.tempC}°C${seasonInfo} (${loc})`;
  eventModalContent.innerHTML = '';

  const infoCard = document.createElement('div');
  infoCard.className = 'shop-item';
  infoCard.style.borderColor = 'rgba(253, 224, 71, 0.45)';
  infoCard.innerHTML = `
    <div class="shop-item-info">
      <div class="shop-item-title">🌍 Musim &amp; Event Mengikuti Dunia Nyata</div>
      <div class="shop-item-desc">Game tidak menampilkan tanggal (hanya hari Senin–Minggu), namun <strong>bulan, tahun &amp; musim (${state.rt.season?.label || 'Hujan'})</strong> selalu mengikuti dunia nyata walau ratusan hari game berlalu!</div>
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
  syncGamePauseFromModals();
}
if (eventBanner) eventBanner.addEventListener('click', openEventModal);
if (hudRealtimePill) hudRealtimePill.addEventListener('click', openEventModal);
if (prepEventStrip) prepEventStrip.addEventListener('click', openEventModal);
if (btnCloseEvent) btnCloseEvent.addEventListener('click', closeEventModal);

// ==================== CLOUD FIRESTORE SAVE & RESTORE MODAL ====================
function updateCloudUi() {
  const info = cloudSave.getStatusInfo();
  if (cloudMyIdInput) cloudMyIdInput.value = info.syncId;
  const statusMap = {
    connecting: '⏳ Menghubungkan ke Firestore...',
    connected: `🟢 Tersambung Cloud Firestore (${info.projectId})`,
    syncing: '🔄 Menyinkronkan ke Cloud Firestore...',
    offline: '⚠️ Mode Offline (Tersimpan lokal, otomatis sync saat online)',
    error: `⚠️ Cloud: ${info.lastError || 'Cek koneksi'}`
  };
  if (cloudStatusSub) cloudStatusSub.textContent = statusMap[info.status] || statusMap.connected;
  if (cloudLastSyncTxt) {
    cloudLastSyncTxt.textContent = info.lastSyncMs
      ? `Terakhir tersimpan ke Firestore: ${new Date(info.lastSyncMs).toLocaleTimeString('id-ID')}`
      : 'Belum disinkronkan — ketuk Simpan ke Cloud di bawah!';
  }
  if (btnPrepCloud) {
    btnPrepCloud.textContent = info.status === 'connected' ? '☁️ Sync ✓' : info.status === 'syncing' ? '🔄 Sync...' : '☁️ Cloud';
    btnPrepCloud.classList.toggle('done', info.status === 'connected' && info.lastSyncMs > 0);
  }
}
cloudSave.onStatusChange(updateCloudUi);

function openCloudModal() {
  if (state.mode === 'playing') state.mode = 'paused';
  cloudModal.classList.remove('hidden');
  updateCloudUi();
  cloudSave.init().then(updateCloudUi);
}
function closeCloudModal() {
  cloudModal.classList.add('hidden');
  syncGamePauseFromModals();
  if (state.mode === 'home') renderPrepModal();
  updateHud();
}
if (btnPrepCloud) btnPrepCloud.addEventListener('click', openCloudModal);
if (btnStartCloud) btnStartCloud.addEventListener('click', openCloudModal);
if (btnHelpCloud) btnHelpCloud.addEventListener('click', () => { helpModal.classList.add('hidden'); openCloudModal(); });
if (btnCloseCloud) btnCloseCloud.addEventListener('click', closeCloudModal);

if (btnCopyCloudId) {
  btnCopyCloudId.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(cloudSave.syncId); showToast(`📋 Kode Cloud ${cloudSave.syncId} disalin!`); }
    catch { cloudMyIdInput.select(); showToast('Salin Kode Cloud secara manual dari kotak'); }
  });
}
if (btnCloudPush) {
  btnCloudPush.addEventListener('click', async () => {
    state.captureSessionSnapshot();
    const res = await cloudSave.pushNow(state.save);
    updateCloudUi();
    if (res.ok) { sound.playUpgrade(); showToast('☁️ Berhasil tersimpan ke Cloud Firestore!'); }
    else { sound.playError(); showToast(res.reason); }
  });
}
if (btnCloudPull) {
  btnCloudPull.addEventListener('click', async () => {
    const raw = (cloudRestoreInput?.value || '').trim();
    if (!raw) { sound.playError(); showToast('Masukkan Kode Cloud (MTK-...) atau Kode Backup (MTK1:...)'); return; }
    let loaded = null;
    if (raw.startsWith('MTK1:') || raw.startsWith('{')) {
      const imp = cloudSave.importOfflineCode(raw);
      if (!imp.ok) { sound.playError(); showToast(imp.reason); return; }
      loaded = imp.save;
    } else {
      const res = await cloudSave.pullFromCloud(raw);
      if (!res.ok) { sound.playError(); showToast(res.reason); return; }
      loaded = res.save;
    }
    if (state.applyExternalSave(loaded)) {
      sound.playUpgrade();
      cloudModal.classList.add('hidden');
      resumeFromLastSession();
      showToast('☁️ Data game berhasil dipulihkan dari Cloud!', 3200);
    }
  });
}
if (btnExportOfflineCode) {
  btnExportOfflineCode.addEventListener('click', async () => {
    state.captureSessionSnapshot();
    const code = cloudSave.exportOfflineCode(state.save);
    if (!code) { sound.playError(); return; }
    try { await navigator.clipboard.writeText(code); showToast('💾 Kode Backup Offline (MTK1:...) disalin ke clipboard!', 3200); }
    catch { if (cloudRestoreInput) { cloudRestoreInput.value = code; cloudRestoreInput.select(); } showToast('Kode backup ditampilkan di kolom teks!'); }
  });
}

btnNextDay.addEventListener('click', () => openHomeHub(false, true));
btnHelp.addEventListener('click', () => { if (state.mode === 'playing') state.mode = 'paused'; helpModal.classList.remove('hidden'); });
function closeHelp() { helpModal.classList.add('hidden'); syncGamePauseFromModals(); }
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
  onAutoPrepStep: (step, data) => {
    const L = renderer.layout;
    if (!L) return;
    if (step === 'tossDough') {
      hands.trigger('tossDough');
      sound.playDoughSlap(data?.stretches || 1);
      particles.spawnCrumbs(L.doughZone.cx, L.doughZone.cy);
    } else if (step === 'spreadDough') {
      hands.trigger('spreadDough', { slotIndex: 0 });
      sound.playOilSplash(0.75);
      particles.spawnSteam(L.wokZone.cx, L.wokZone.cy - 4, 5, 0.9, 0.25);
    } else if (step === 'crackEgg') {
      const eb = L.addChickenEggBtn || L.cupZone;
      hands.trigger('addTopping', {
        tx: eb.x + (eb.w || 20) / 2,
        ty: eb.y,
        dx: L.cupZone.cx,
        dy: L.cupZone.cy,
        tool: 'tongs'
      });
      sound.playEggCrack();
      particles.spawnSplash(L.cupZone.cx, L.cupZone.cy, '#fde047', false, 8);
    } else if (step === 'addBeef') {
      hands.trigger('addTopping', {
        tx: L.cupZone.cx - 16, ty: L.cupZone.y - 12,
        dx: L.cupZone.cx, dy: L.cupZone.cy,
        tool: 'tongs', color: '#762913'
      });
      sound.playVeggieGrab();
      particles.spawnChopBurst(L.cupZone.cx, L.cupZone.cy, ['#762913', '#bd5728'], 8);
    } else if (step === 'addVeggie') {
      hands.trigger('addTopping', {
        tx: L.cupZone.cx + 16, ty: L.cupZone.y - 12,
        dx: L.cupZone.cx, dy: L.cupZone.cy,
        tool: 'tongs', color: data?.color || '#42a33d'
      });
      sound.playVeggieGrab();
      particles.spawnChopBurst(L.cupZone.cx, L.cupZone.cy, [data?.color || '#42a33d', '#fde047'], 7);
    } else if (step === 'whiskCup') {
      hands.trigger('whiskCup');
      sound.playCupWhisk(data?.step || 0);
      particles.spawnSplash(L.cupZone.cx, L.cupZone.cy, '#fde047', false, 7);
    } else if (step === 'pourToWok') {
      hands.trigger('pourCup', { slotIndex: 0 });
      sound.playOilSplash(1.25);
      particles.spawnSplash(L.wokZone.cx, L.wokZone.cy, '#facc15', false, 14);
      particles.spawnSteam(L.wokZone.cx, L.wokZone.cy - 6, 7, 1.0, 0.30);
      syncDokBahanState();
    }
  },
  onEmployeeAssist: (itemName, isFrying = false) => {
    if (isFrying) {
      sound.playSizzleBoost(0.65);
    } else {
      sound.playDrinkServe();
      showToast(`👷 ${state.save.employee.name} cepat sajikan ${itemName}!`, 1500);
    }
  },
  onEmployeeDeliveryReturn: (del) => {
    sound.playDanaQris();
    const L = renderer.layout;
    const px = L ? L.w * 0.28 : 110;
    const py = L ? L.streetH * 0.56 : 150;
    particles.spawnPopup(px, py, `🛵 Kurir Pulang +${fmt(del.totalPaid)} (0%!)`, '#86efac', 13.5);
    showToast(`🏠 ${del.empName} selesai antar ke ${del.customerName} (${del.km}km)! +${fmt(del.totalPaid)} masuk (0% Komisi Ojol!)`, 3200);
    updateHud();
  },
  onHandoverComplete: (res) => {
    const L = renderer.layout;
    const px = L ? res.customer.visualX * L.w : 180;
    const py = L ? L.streetH * 0.54 : 150;
    if (!res.finishedAll) {
      particles.spawnPopup(px, py, `${res.customer.qtyReceived}/${res.customer.qtyWanted} masuk`, '#fde047', 12);
      return;
    }
    if (res.dispatchedByEmployee) {
      sound.playSwitchClick();
      particles.spawnPopup(L ? L.w * 0.45 : 170, py, `🛵 Diantar ${state.save.employee?.name || 'Karyawan'}!`, '#86efac', 13);
      updateHud();
      return;
    }
    const qTag = `${res.customer.qtyWanted}p`;
    const econ = state.getEconomy();
    if (res.isQRIS) {
      sound.playDanaQris();
      const delivIdx = res.customer.isOjol ? (res.customer.platform.id === 'grab' ? 1 : res.customer.platform.id === 'shopeefood' ? 2 : 0) : 0;
      const delivName = res.customer.isOjol ? ((econ.deliveryBrands && econ.deliveryBrands[delivIdx]) || res.customer.platform.brand) : econ.ewalletName;
      const label = res.isOjol ? `${delivName} (${qTag}) +${fmt(res.paidTotal)}` : `${econ.ewalletName} +${fmt(res.paidTotal)} (${qTag})`;
      particles.spawnPopup(px, py, label, '#7dd3fc', 13.5);
      showToast(`${econ.ewalletIcon} ${econ.ewalletName} (${qTag}): ${fmt(res.paidTotal)}${res.commissionCut > 0 ? ` (-18% Delivery)` : ''}`, 2300);
    } else {
      sound.playPayment(false, res.isPipingHot);
      particles.spawnPopup(px, py, `Tunai +${fmt(res.paidTotal)} (${qTag})`, '#86efac', 14.5);
    }
    updateHud();
  },
  onDayEnd: () => {
    sound.playUpgrade();
    showEndOfDayModal();
  }
};

let lastTs = performance.now();
let lastRenderTs = 0;
let lastHudTs = 0;
let lastAmbienceTs = 0;
let activeInputBoostUntil = 0;
window.addEventListener('pointerdown', () => { activeInputBoostUntil = performance.now() + 2600; }, { passive: true });

function loop(ts) {
  requestAnimationFrame(loop);
  if (document.hidden) {
    lastTs = ts;
    return;
  }

  // Thermal-Smart Adaptive Frame Pacing (keeps phone cool without losing smooth 60fps during cooking!):
  // - Modal/Home/Shop covering canvas -> ~3 FPS idle (saves ~95% GPU!)
  // - Active cooking/touch/animation -> smooth 45-60 FPS
  // - Calm waiting at cart -> crisp 30 FPS (cuts mobile SoC heat in half!)
  const isPlaying = state.mode === 'playing';
  const isAnimating = hands.action !== 'idle'
    || !!state.autoPrep
    || !!state.deliverBundle
    || state.screenShake > 0.05
    || (state.oilDrizzleAnim || 0) > 0.02
    || (state.wokSlots?.[0] && (state.wokSlots[0].stage === 'filled' || (state.wokSlots[0].flipAnim || 0) > 0 || (state.wokSlots[0].pourAnim > 0 && state.wokSlots[0].pourAnim < 1)))
    || ts < activeInputBoostUntil;
  const minFrameMs = !isPlaying ? 320 : (isAnimating ? 16 : 32);
  if (ts - lastRenderTs < minFrameMs) return;

  const dt = Math.min(0.06, Math.max(0.001, (ts - lastTs) / 1000));
  lastTs = ts;
  lastRenderTs = ts;

  state.update(dt, stateCallbacks);
  const L = renderer.layout || renderer.computeLayout(viewW, viewH);
  const isIndoor = state.isIndoorVenue();
  if (isPlaying) {
    hands.update(dt, L, 1);
    particles.update(dt, viewW, L.streetH, L.eaveY, state.isOutdoorPrecipitating(), {
      isSnowing: state.isOutdoorSnowing(),
      fireworksActive: !isIndoor && !!state.rt.events.fireworksActive,
      onFirework: () => sound.playFirework()
    });
  }

  if (ts - lastAmbienceTs >= 125) {
    lastAmbienceTs = ts;
    sound.updateAmbience(state.griddle.temp, state.hasAnyMeatOnGriddle(), state.griddle.flameLevel, state.isOutdoorPrecipitating(), state.glass.pos, isPlaying, state.save.wokOilPct ?? 82);
  }

  if (isPlaying) {
    steamTick += dt;
    if (steamTick >= 0.24) {
      steamTick = 0;
      const hotFactor = Math.max(0, (state.griddle.temp - 80) / 110);
      const wokOilPct = state.save.wokOilPct ?? 82;
      if (hotFactor > 0.08 && L.wokSlots) {
        const ws = L.wokSlots[0];
        const slot = state.wokSlots[0];
        if (ws && slot && slot.stage !== 'empty') {
          particles.spawnSteam(ws.cx, ws.cy - 6, 1, 0.72 + hotFactor * 0.25, 0.24 * hotFactor);
          if ((slot.stage === 'frying1' || slot.stage === 'frying2') && hotFactor > 0.35 && wokOilPct > 8 && Math.random() < 0.42) {
            particles.spawnSizzleSparks(ws.cx, ws.cy, 1);
          }
        } else if (ws && state.griddle.temp >= 125 && (wokOilPct <= 5 || state.griddle.flameLevel >= 2)) {
          // Visible hot-oil shimmer smoke / dry scorching iron smoke on empty hot wok!
          particles.spawnSteam(ws.cx, ws.cy - 6, 1, wokOilPct <= 5 ? 1.05 : 0.65, wokOilPct <= 5 ? 0.32 : 0.14 * hotFactor);
        }
      }
      if (state.cutBoard.stage === 'cooked' || state.cutBoard.stage === 'sliced') {
        particles.spawnSteam(L.cutZone.cx, L.cutZone.cy - 6, 1, 0.75, 0.18);
      }
    }
  }

  renderer.render(ctx, viewW, viewH, state, particles, hands, dt);
  if (isPlaying && ts - lastHudTs >= 250) {
    lastHudTs = ts;
    updateHud();
  }
}
requestAnimationFrame(loop);

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!reloaded) {
        reloaded = true;
        // Persist EXACT current state right before reload so updates NEVER restart from opening!
        state.persist(true);
        window.location.reload();
      }
    });
    navigator.serviceWorker.register('./sw.js?v=62').then((reg) => {
      reg.update().catch(() => {});
    }).catch(() => {});
  });
}

// ==================== SEAMLESS AUTO-RESUME & CLOUD FIRESTORE BOOTSTRAP ====================
(async function bootGame() {
  cloudSave.init().then(async (connected) => {
    updateCloudUi();
    if (!connected) return;
    // If localStorage was cleared (new device/cleared cache) but this syncId has a cloud backup, recover it!
    if (!state.hasSavedProgress) {
      const pull = await cloudSave.pullFromCloud();
      if (pull.ok && pull.save && state.applyExternalSave(pull.save)) {
        resumeFromLastSession();
        showToast('☁️ Data game dipulihkan otomatis dari Cloud Firestore!', 3000);
      }
    } else {
      // Quietly sync local progress up to Firestore so Cloud is always fresh!
      cloudSave.scheduleSave(state.save, false);
    }
  });

  // Seamless Auto-Resume (like The Driver!): never force returning players back through the Start screen or reset their shift!
  if (state.hasSavedProgress && state.save.sessionSnapshot) {
    resumeFromLastSession();
  }
})();
