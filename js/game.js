// Main Game Controller: 60fps Loop, Mobile Touch/Swipe Controls, HUD & Modals, PWA Registration

import {
  MEAT_TYPES,
  MEAT_BY_ID,
  EXTRA_ADDINS,
  STOCK_ITEMS,
  UPGRADES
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

const shopModal = document.getElementById('shop-modal');
const shopMoneySpan = document.getElementById('shop-money');
const shopDaySpan = document.getElementById('shop-day');
const shopContent = document.getElementById('shop-content');
const btnShop = document.getElementById('btn-shop');
const btnCloseShop = document.getElementById('btn-close-shop');
const btnResumeFromShop = document.getElementById('btn-resume-from-shop');
const btnRestockAll = document.getElementById('btn-restock-all');
const tabBtns = document.querySelectorAll('.tab-btn');

const eodModal = document.getElementById('eod-modal');
const btnEodShop = document.getElementById('btn-eod-shop');
const btnNextDay = document.getElementById('btn-next-day');

const helpModal = document.getElementById('help-modal');
const btnHelp = document.getElementById('btn-help');
const btnCloseHelp = document.getElementById('btn-close-help');
const btnCloseHelp2 = document.getElementById('btn-close-help-2');
const btnResetSave = document.getElementById('btn-reset-save');
const btnSound = document.getElementById('btn-sound');

// Core Engine Instances
const state = new GameState();
const particles = new ParticleSystem();
const hands = new FirstPersonHands();
const renderer = new GameRenderer();

let viewW = 390;
let viewH = 844;
let currentShopTab = 'restock';
let toastTimer = null;
let steamTick = 0;
let lastHudClock = '';
let openedShopFromEod = false;

// Pointer drag tracking for natural swipes (slice bun, drag meat to bun, swipe wrapped bun up to customer bag)
const pointer = {
  down: false,
  startX: 0,
  startY: 0,
  lastX: 0,
  lastY: 0,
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

// Sync initial Start Screen buttons with localStorage save
function syncStartOverlay() {
  if (state.hasSavedProgress && (state.save.day > 1 || state.save.totalServed > 0)) {
    btnContinuePlay.classList.remove('hidden');
    continueDaySpan.textContent = state.save.day;
    continueMoneySpan.textContent = state.save.money;
    btnStartPlay.textContent = '✨ Mulai Baru (Hari 1)';
  } else {
    btnContinuePlay.classList.add('hidden');
    btnStartPlay.textContent = '🔥 Buka Gerobak Sekarang';
  }
  sound.setMuted(!!state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
}
syncStartOverlay();

function showToast(msg, durationMs = 2700) {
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
  hudWeatherIcon.textContent = state.weather === 'rain' ? '🌧️' : (state.getDayProgress() < 0.28 ? '🌇' : '🌙');
  hudRatingText.textContent = state.save.rating.toFixed(1);
  hudMoneyText.textContent = state.save.money;
  shopBadge.classList.toggle('hidden', !state.hasLowStock());
}

// ==================== HIT TESTING & GAMEPLAY ACTIONS ====================
function hitRect(x, y, r, pad = 0) {
  return x >= r.x - pad && x <= r.x + r.w + pad && y >= r.y - pad && y <= r.y + r.h + pad;
}

function detectZone(x, y) {
  const L = renderer.layout;
  if (!L) return null;

  if (hitRect(x, y, L.bagZone, 10)) return { type: 'bag' };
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
  if (hitRect(x, y, L.warmer.stirBtn, 3)) return { type: 'stirWarmer' };
  if (hitRect(x, y, L.warmer.refillBtn, 3)) return { type: 'refillWarmer' };
  if (hitRect(x, y, L.trashBtn, 3)) return { type: 'trash' };
  if (hitRect(x, y, L.warmer, 2)) return { type: 'warmer' };
  if (hitRect(x, y, L.grill, 4)) return { type: 'grill' };
  for (const ex of L.extraSlots) {
    if (hitRect(x, y, ex, 2)) return { type: 'extra', item: ex };
  }
  if (hitRect(x, y, L.wrapper, 4)) return { type: 'wrapper' };
  if (hitRect(x, y, L.board, 4)) return { type: 'board' };
  if (hitRect(x, y, L.bunSpot, 6)) return { type: 'bunSpot' };
  return null;
}

function actionPickupBun() {
  const L = renderer.layout;
  if (state.prep.bunStage !== 'none') {
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 20, 'Selesaikan roti dulu!', '#ffb74d', 12);
    sound.playError();
    return;
  }
  if (state.save.stock.buns <= 0) {
    particles.spawnPopup(L.grill.cx, L.grill.cy, 'Stok roti habis! Buka 🛒', '#ff8a80', 13);
    sound.playError();
    return;
  }
  if (state.grill.readyBuns <= 0) {
    particles.spawnPopup(L.grill.cx, L.grill.cy, 'Sedang dipanggang...', '#ffd54f', 12);
    return;
  }
  state.grill.readyBuns--;
  state.save.stock.buns--;
  state.prep.bunStage = 'whole';
  hands.trigger('grabBun');
  sound.playBunPickup();
  particles.spawnSteam(L.bunSpot.cx, L.bunSpot.cy, 3, 0.85);
}

function actionSliceBun() {
  const L = renderer.layout;
  if (state.prep.bunStage !== 'whole') return;
  state.prep.bunStage = 'sliced';
  hands.trigger('sliceBun');
  sound.playBreadSlice();
  particles.spawnCrumbs(L.bunSpot.cx, L.bunSpot.cy);
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 24, 'Kress! Terbelah', '#ffe082', 13);
}

function actionScoopMeat() {
  const L = renderer.layout;
  const p = state.prep;
  if (p.bunStage === 'stuffed' || p.bunStage === 'wrapped' || p.bunStage === 'delivering') {
    particles.spawnPopup(L.warmer.cx, L.warmer.cy - 20, 'Bungkus & serahkan dulu!', '#ffd54f', 12);
    return;
  }
  if (state.warmer.fill < 14) {
    particles.spawnPopup(L.warmer.cx, L.warmer.cy, 'Ketuk +Batch dulu!', '#ff8a80', 13);
    sound.playError();
    return;
  }
  if (p.boardMeatPortions >= 2) {
    particles.spawnPopup(L.board.cx, L.board.cy - 18, 'Sudah Ekstra (2x)!', '#88f79f', 12);
    return;
  }

  // If switching meat type on already occupied board, replace cleanly
  if (p.boardMeatPortions === 0 || p.boardMeatId !== state.activeMeatId) {
    p.boardMeatId = state.activeMeatId;
    p.boardMeatPortions = 1;
    p.chopProgress = 0;
    p.chopCount = 0;
  } else {
    p.boardMeatPortions = 2; // Extra meat!
    p.chopProgress = Math.max(0, p.chopProgress - 30);
  }

  const usage = Math.max(11, 18 - (state.save.upgrades.warmer - 1) * 2);
  state.warmer.fill = Math.max(0, state.warmer.fill - usage);
  p.boardMeatHeat = state.warmer.heat;

  hands.trigger('scoopMeat');
  sound.playSizzleBoost(0.75);
  particles.spawnSteam(L.board.cx, L.board.cy, 5, 1.0, 0.28);
  particles.spawnSizzleSparks(L.warmer.cx, L.warmer.cy, 5);
  if (p.boardMeatPortions === 2) {
    particles.spawnPopup(L.board.cx, L.board.cy - 22, '🥩 Daging Ekstra 2x!', '#ffd54f', 13);
  }
}

function actionStirWarmer() {
  const L = renderer.layout;
  state.warmer.heat = Math.min(100, state.warmer.heat + 26 + (state.save.upgrades.warmer - 1) * 6);
  state.warmer.stirAnim = 1.0;
  hands.trigger('stirWarmer');
  sound.playSizzleBoost(1.0);
  particles.spawnSizzleSparks(L.warmer.cx, L.warmer.cy, 10);
  particles.spawnSteam(L.warmer.cx, L.warmer.cy - 10, 6, 1.1, 0.3);
  particles.spawnPopup(L.warmer.cx, L.warmer.y - 6, '🔥 Panas Maksimal!', '#ffab40', 13);
}

function actionRefillWarmer() {
  const L = renderer.layout;
  if (state.save.stock.meat <= 0) {
    particles.spawnPopup(L.warmer.cx, L.warmer.cy, 'Stok daging habis! Buka 🛒', '#ff8a80', 13);
    sound.playError();
    return;
  }
  if (state.warmer.fill >= 95) {
    particles.spawnPopup(L.warmer.cx, L.warmer.cy, 'Pemanas sudah penuh!', '#ffe082', 12);
    return;
  }
  const consume = Math.min(state.save.stock.meat, 3);
  state.save.stock.meat -= consume;
  state.warmer.fill = Math.min(100, state.warmer.fill + 42 + (state.save.upgrades.warmer - 1) * 10);
  state.warmer.heat = Math.min(100, state.warmer.heat + 16);
  state.warmer.stirAnim = 1.0;
  hands.trigger('stirWarmer');
  sound.playSizzleBoost(1.25);
  particles.spawnSizzleSparks(L.warmer.cx, L.warmer.cy, 12);
  particles.spawnSteam(L.warmer.cx, L.warmer.cy - 8, 8, 1.15, 0.32);
  particles.spawnPopup(L.warmer.cx, L.warmer.y - 6, '+Batch Daging Panas!', '#88f79f', 13);
}

function actionChopBoard() {
  const L = renderer.layout;
  const p = state.prep;
  if (p.boardMeatPortions <= 0) {
    particles.spawnPopup(L.board.cx, L.board.cy, 'Ambil daging dari kiri dulu!', '#ffd54f', 12);
    return;
  }

  // Cleaver upgrade makes chopping faster and even more satisfying!
  const stepGain = 17 + (state.save.upgrades.cleaver - 1) * 6;
  p.chopProgress = Math.min(100, p.chopProgress + stepGain);
  p.chopCount++;
  state.screenShake = 1.0;

  hands.trigger('chop');
  sound.playCleaverChop(p.chopCount);

  const meat = MEAT_BY_ID[p.boardMeatId] || MEAT_TYPES[0];
  const burstColors = [meat.color, meat.highlight, meat.fatColor];
  if (p.ingredients.includes('green_chili')) burstColors.push('#44c748');
  if (p.ingredients.includes('cilantro')) burstColors.push('#2ca83c');
  if (p.ingredients.includes('scallion')) burstColors.push('#89e06c');

  particles.spawnChopBurst(L.board.cx, L.board.cy, burstColors, 10);

  if (p.chopProgress >= 100 && p.chopProgress - stepGain < 100) {
    particles.spawnPopup(L.board.cx, L.board.cy - 24, '✨ Cincangan Halus!', '#88f79f', 14);
  }
}

function actionAddIngredient(item, fromExtra = false) {
  const L = renderer.layout;
  const p = state.prep;

  if (fromExtra && !state.save.unlockedExtras.includes(item.id)) {
    particles.spawnPopup(item.cx, item.cy - 12, 'Buka di 🛒 Menu Baru!', '#ffd54f', 12);
    sound.playError();
    return;
  }

  if (p.bunStage === 'wrapped' || p.bunStage === 'delivering') {
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 18, 'Sudah dibungkus!', '#ffd54f', 12);
    return;
  }

  if (p.boardMeatPortions === 0 && p.bunStage !== 'stuffed' && p.bunStage !== 'sliced') {
    particles.spawnPopup(L.board.cx, L.board.cy, 'Ambil roti / daging dulu!', '#ffd54f', 12);
    sound.playError();
    return;
  }

  const stockKey = item.stockKey;
  if ((state.save.stock[stockKey] || 0) <= 0) {
    particles.spawnPopup(item.cx, item.cy, 'Stok habis! Buka 🛒', '#ff8a80', 13);
    sound.playError();
    return;
  }

  state.save.stock[stockKey]--;
  if (!p.ingredients.includes(item.id)) {
    p.ingredients.push(item.id);
  }

  // Decide destination visually: on board if meat is on board, else directly into bun!
  const destX = p.boardMeatPortions > 0 ? L.board.cx : L.bunSpot.cx;
  const destY = p.boardMeatPortions > 0 ? L.board.cy : L.bunSpot.cy;

  let tool = 'tongs';
  if (item.kind === 'liquid') {
    tool = 'ladle';
    sound.playLiquidPour();
    particles.spawnSplash(destX, destY, item.accent || item.color, false, 14);
  } else if (item.kind === 'powder') {
    tool = 'shaker';
    sound.playSpiceSprinkle();
    particles.spawnSplash(destX, destY, item.accent || item.color, true, 16);
  } else {
    tool = 'tongs';
    sound.playVeggieGrab();
    particles.spawnChopBurst(destX, destY, [item.color, item.accent], 8);
  }

  hands.trigger('addTopping', { tx: item.cx, ty: item.cy, dx: destX, dy: destY, tool, color: item.color });
  particles.spawnPopup(destX, destY - 22, `+ ${item.short}`, '#fff0b8', 12);
}

function actionStuffBun() {
  const L = renderer.layout;
  const p = state.prep;
  if (p.bunStage === 'whole') {
    actionSliceBun();
    return;
  }
  if (p.bunStage !== 'sliced') return;
  if (p.boardMeatPortions <= 0) {
    particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 20, 'Ambil & cincang daging dulu!', '#ffd54f', 12);
    sound.playError();
    return;
  }

  p.stuffedMeatId = p.boardMeatId;
  p.stuffedPortions = p.boardMeatPortions;
  p.stuffedChop = p.chopProgress;
  p.stuffedHeat = p.boardMeatHeat;
  p.boardMeatId = null;
  p.boardMeatPortions = 0;
  p.chopProgress = 0;
  p.bunStage = 'stuffed';

  hands.trigger('stuffBun');
  sound.playStuffBun();
  particles.spawnSteam(L.bunSpot.cx, L.bunSpot.cy - 8, 5, 0.95, 0.28);
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 26, '🍖 Terisi Penuh!', '#88f79f', 13);
}

function actionWrapBun() {
  const L = renderer.layout;
  const p = state.prep;
  if (p.bunStage !== 'stuffed') {
    particles.spawnPopup(L.wrapper.cx, L.wrapper.cy - 16, 'Isi daging ke roti dulu!', '#ffd54f', 12);
    return;
  }
  if (state.save.stock.wrappers <= 0) {
    particles.spawnPopup(L.wrapper.cx, L.wrapper.cy, 'Kertas habis! Buka 🛒', '#ff8a80', 13);
    sound.playError();
    return;
  }
  state.save.stock.wrappers--;
  p.bunStage = 'wrapped';

  hands.trigger('wrapBun');
  sound.playPaperWrap();
  particles.spawnPopup(L.bunSpot.cx, L.bunSpot.cy - 28, '📜 Siap Serahkan ↑', '#ffe082', 14);
}

function actionDeliverToBag() {
  const L = renderer.layout;
  const p = state.prep;
  if (p.bunStage !== 'wrapped') return;

  const front = state.getFrontCustomer();
  if (!front) {
    particles.spawnPopup(L.bagZone.cx, L.bagZone.cy, 'Belum ada pelanggan!', '#ffd54f', 13);
    return;
  }

  p.bunStage = 'delivering';
  p.deliverAnim = 0;
  p.deliverTargetCustomerId = front.id;

  const bagX = front.visualX * L.w;
  const bagY = L.streetH - 8;
  hands.trigger('deliverToBag', { bagX, bagY });
  sound.playPlasticBag();
}

function actionDiscardPrep() {
  const L = renderer.layout;
  if (state.prep.bunStage === 'none' && state.prep.boardMeatPortions === 0) return;
  state.prep = state._emptyPrep();
  sound.playError();
  particles.spawnPopup(L.board.cx, L.board.cy, '🗑️ Racikan dibuang', '#ffab91', 13);
}

// ==================== UNIFIED POINTER / TOUCH INPUT ====================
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
  pointer.lastX = pos.x;
  pointer.lastY = pos.y;
  pointer.startZone = detectZone(pos.x, pos.y);
  pointer.swipeConsumed = false;
});

canvas.addEventListener('pointermove', (e) => {
  if (!pointer.down || state.mode !== 'playing' || pointer.swipeConsumed) return;
  const pos = getCanvasPos(e);
  const dx = pos.x - pointer.startX;
  const dy = pos.y - pointer.startY;
  pointer.lastX = pos.x;
  pointer.lastY = pos.y;

  // Natural Swipe 1: Swipe horizontally across whole Baiji Mo to slice it open!
  if (pointer.startZone?.type === 'bunSpot' && state.prep.bunStage === 'whole' && Math.abs(dx) > 26) {
    pointer.swipeConsumed = true;
    actionSliceBun();
    return;
  }

  // Natural Swipe 2: Swipe DOWN from butcher block to sliced bun to stuff!
  if (pointer.startZone?.type === 'board' && state.prep.bunStage === 'sliced' && state.prep.boardMeatPortions > 0 && dy > 32) {
    pointer.swipeConsumed = true;
    actionStuffBun();
    return;
  }

  // Natural Swipe 3: Swipe UP from wrapped Roujiamo straight into customer's held plastic bag!
  if (pointer.startZone?.type === 'bunSpot' && state.prep.bunStage === 'wrapped' && dy < -38) {
    pointer.swipeConsumed = true;
    actionDeliverToBag();
    return;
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
    case 'grill':
      actionPickupBun();
      break;
    case 'meatTab':
      state.activeMeatId = zone.id;
      sound.playBunPickup();
      particles.spawnPopup(renderer.layout.warmer.cx, renderer.layout.warmer.y - 12, MEAT_BY_ID[zone.id].name, '#ffe082', 12);
      break;
    case 'warmer':
      actionScoopMeat();
      break;
    case 'stirWarmer':
      actionStirWarmer();
      break;
    case 'refillWarmer':
      actionRefillWarmer();
      break;
    case 'board':
      actionChopBoard();
      break;
    case 'tray':
      actionAddIngredient(zone.item, false);
      break;
    case 'extra':
      actionAddIngredient(zone.item, true);
      break;
    case 'bunSpot':
      if (state.prep.bunStage === 'whole') actionSliceBun();
      else if (state.prep.bunStage === 'sliced') actionStuffBun();
      else if (state.prep.bunStage === 'stuffed') actionWrapBun();
      else if (state.prep.bunStage === 'wrapped') actionDeliverToBag();
      else if (state.prep.bunStage === 'none') actionPickupBun();
      break;
    case 'wrapper':
      actionWrapBun();
      break;
    case 'bag':
      if (state.prep.bunStage === 'wrapped') {
        actionDeliverToBag();
      }
      break;
    case 'trash':
      actionDiscardPrep();
      break;
  }
});

// ==================== MODALS: START, SHOP, EOD, HELP ====================
function openStartGame(isContinue) {
  sound.init();
  startOverlay.classList.add('hidden');
  hudBar.classList.remove('hidden');
  state.startDay(!isContinue);
  updateHud();
  showToast(`🏮 Hari ${state.save.day} dimulai! Selamat berjualan Roujiamo!`);
}

btnStartPlay.addEventListener('click', () => openStartGame(false));
btnContinuePlay.addEventListener('click', () => openStartGame(true));

btnSound.addEventListener('click', () => {
  sound.init();
  state.save.muted = !state.save.muted;
  sound.setMuted(state.save.muted);
  btnSound.textContent = state.save.muted ? '🔇' : '🔊';
  state.persist();
});

function openShop(fromEod = false) {
  openedShopFromEod = fromEod;
  if (!fromEod && state.mode === 'playing') {
    state.mode = 'paused';
  }
  eodModal.classList.add('hidden');
  shopModal.classList.remove('hidden');
  renderShopTab();
}

function closeShop() {
  shopModal.classList.add('hidden');
  if (openedShopFromEod) {
    eodModal.classList.remove('hidden');
  } else if (state.mode === 'paused') {
    state.mode = 'playing';
  }
  updateHud();
}

btnShop.addEventListener('click', () => openShop(false));
btnCloseShop.addEventListener('click', closeShop);
btnResumeFromShop.addEventListener('click', closeShop);

tabBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    currentShopTab = btn.dataset.tab;
    tabBtns.forEach((b) => b.classList.toggle('active', b === btn));
    renderShopTab();
  });
});

btnRestockAll.addEventListener('click', () => {
  const count = state.restockAllNeeded();
  if (count > 0) {
    sound.playUpgrade();
    showToast(`📦 ${count} paket bahan berhasil di-restock!`);
  } else {
    sound.playError();
    showToast('Stok sudah cukup atau saldo kurang');
  }
  renderShopTab();
  updateHud();
});

function renderShopTab() {
  shopMoneySpan.textContent = state.save.money;
  shopDaySpan.textContent = state.save.day;
  shopContent.innerHTML = '';

  if (currentShopTab === 'restock') {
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
          ${full ? 'Penuh' : `+${item.packQty} • ¥${item.packCost}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyStock(item.id)) {
          sound.playPayment(false, true);
          renderShopTab();
          updateHud();
        }
      });
      shopContent.appendChild(card);
    });
  } else if (currentShopTab === 'upgrades') {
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
          ${isMax ? 'MAX ✓' : `Upgrade ¥${cost}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.buyUpgrade(upg.id)) {
          sound.playUpgrade();
          showToast(`🔧 ${upg.name} naik ke Lv.${state.save.upgrades[upg.id]}!`);
          renderShopTab();
          updateHud();
        }
      });
      shopContent.appendChild(card);
    });
  } else {
    // Menu unlocks: Meats + Premium Add-ins
    const sections = [
      ...MEAT_TYPES.filter((m) => m.unlockCost > 0).map((m) => ({
        kind: 'meat',
        id: m.id,
        icon: '🥩',
        name: `${m.name} (${m.cn})`,
        desc: `${m.desc} • Harga jual ¥${m.basePrice}`,
        cost: m.unlockCost,
        owned: state.save.unlockedMeats.includes(m.id)
      })),
      ...EXTRA_ADDINS.map((ex) => ({
        kind: 'extra',
        id: ex.id,
        icon: ex.icon,
        name: `${ex.name} (${ex.cn})`,
        desc: `${ex.desc} • Bonus +¥${ex.priceBonus}/porsi`,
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
          ${entry.owned ? 'Terbuka ✓' : `Buka ¥${entry.cost}`}
        </button>
      `;
      card.querySelector('button').addEventListener('click', () => {
        if (state.unlockMenuItem(entry.kind, entry.id)) {
          sound.playUpgrade();
          showToast(`🎉 Menu baru dibuka: ${entry.name}!`);
          renderShopTab();
          updateHud();
        }
      });
      shopContent.appendChild(card);
    });
  }
}

function showEndOfDayModal() {
  const s = state.dayStats;
  const profit = s.sales + s.tips - s.expenses;
  const avgStar = s.ratingCount > 0 ? (s.ratingSum / s.ratingCount).toFixed(1) : state.save.rating.toFixed(1);

  document.getElementById('eod-day').textContent = state.save.day;
  document.getElementById('eod-served').textContent = `${s.served} orang`;
  document.getElementById('eod-perfect').textContent = `${s.perfect} pesanan`;
  document.getElementById('eod-rating').textContent = `★ ${avgStar}`;
  document.getElementById('eod-sales').textContent = s.sales;
  document.getElementById('eod-tips').textContent = s.tips;
  document.getElementById('eod-expenses').textContent = s.expenses;
  const profitEl = document.getElementById('eod-profit');
  profitEl.textContent = `${profit >= 0 ? '+' : '-'}¥${Math.abs(profit)}`;
  profitEl.className = profit >= 0 ? 'green-text' : 'red-text';
  document.getElementById('eod-balance').textContent = state.save.money;

  eodModal.classList.remove('hidden');
}

btnEodShop.addEventListener('click', () => openShop(true));
btnNextDay.addEventListener('click', () => {
  eodModal.classList.add('hidden');
  state.save.day++;
  state.startDay(false);
  updateHud();
  showToast(`🌅 Hari ${state.save.day} dibuka! Siapkan roti & daging panas!`);
});

// Help Modal
function openHelp() {
  if (state.mode === 'playing') state.mode = 'paused';
  helpModal.classList.remove('hidden');
}
function closeHelp() {
  helpModal.classList.add('hidden');
  if (state.mode === 'paused') state.mode = 'playing';
}
btnHelp.addEventListener('click', openHelp);
btnCloseHelp.addEventListener('click', closeHelp);
btnCloseHelp2.addEventListener('click', closeHelp);
btnResetSave.addEventListener('click', () => {
  helpModal.classList.add('hidden');
  state.resetAll();
  updateHud();
  showToast('🔄 Permainan direset ke Hari 1');
});

// ==================== 60FPS MAIN LOOP ====================
const stateCallbacks = {
  onToast: (msg) => showToast(msg),
  onCustomerLeftAngry: (c) => {
    sound.playError();
    const L = renderer.layout;
    if (L) {
      particles.spawnPopup(c.visualX * L.w, L.streetH * 0.5, '😠 Kelamaan!', '#ff7c7c', 14);
    }
  },
  onOrderComplete: (res) => {
    sound.playPayment(res.order.isQR, res.isPerfect);
    const L = renderer.layout;
    if (L) {
      const px = res.customer.visualX * L.w;
      const py = L.streetH * 0.56;
      const payLabel = res.order.isQR ? `📱 +¥${res.totalEarned}` : `💵 +¥${res.totalEarned}`;
      particles.spawnPopup(px, py, payLabel, '#88f79f', 18);
      if (res.isPerfect) {
        const comboStr = res.combo >= 2 ? ` 🔥x${res.combo}` : '';
        particles.spawnPopup(px, py - 24, `⭐ Sempurna! Tip +¥${res.tip}${comboStr}`, '#ffe082', 13);
      } else if (res.notes.length) {
        particles.spawnPopup(px, py - 24, res.notes[0], '#ffab91', 12);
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
  particles.update(dt, viewW, L.streetH, state.weather === 'rain');
  sound.updateAmbience(state.warmer.heat, state.weather === 'rain', state.mode === 'playing');

  // Ambient rising steam from hot meat warmer, grill & chopped meat on butcher block
  steamTick += dt;
  if (steamTick >= 0.22) {
    steamTick = 0;
    if (state.warmer.fill > 8 && state.warmer.heat > 35) {
      particles.spawnSteam(L.warmer.cx, L.warmer.cy - 12, 1, 0.95, 0.22 * (state.warmer.heat / 100));
      if (state.warmer.heat > 72 && Math.random() < 0.4) {
        particles.spawnSizzleSparks(L.warmer.cx, L.warmer.cy, 1);
      }
    }
    if (state.grill.readyBuns > 0 && Math.random() < 0.45) {
      particles.spawnSteam(L.grill.cx, L.grill.cy - 8, 1, 0.72, 0.14);
    }
    if (state.prep.boardMeatPortions > 0 && state.prep.boardMeatHeat > 50 && Math.random() < 0.55) {
      particles.spawnSteam(L.board.cx, L.board.cy - 6, 1, 0.78, 0.18);
    }
  }

  renderer.render(ctx, viewW, viewH, state, particles, hands, dt);

  if (state.mode === 'playing') {
    updateHud();
  }

  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Register PWA Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}
