// Realistic Wide-Angle Indonesian Street Cart Renderer v5
// - 16 Real Studio Food Photography Transparent PNG Sprites (raw, cooked, stuffed & packed Roujiamo!)
// - 2 Main Chopped Buttons (+Sapi & +Ayam) + 3 Real Add-in Trays (Telur, Cumi, Tahu)
// - Full 24-Hour Dynamic Sky & Lighting (Dawn -> Morning -> Noon -> Afternoon -> Sunset -> Deep Night!)
// - Visible Upgradable Cart Props (Spanduk Neon, Rak Botol & Toples Kerupuk, LED & Spinning Exhaust Fan!)
// - Real RX-King & Indonesian Ruko sprites + Photorealistic Glass Rain Droplets & Sloped Roof Drips

import {
  CUP_INGREDIENTS,
  BOX_CONDIMENTS,
  FRONT_CONDIMENTS,
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  FLAME_LEVELS,
  getMartabakEggTier
} from './config.js';
import { sprites } from './sprites.js';
import { resolveStreetBiome } from './world_biomes.js';

function easeInOutCubic(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class GameRenderer {
  constructor() {
    this.layout = null;
    this._layoutKey = '';
    this.time = 0;
    this.safeTop = 36;
    this.safeBottom = 0;
  }

  setSafeTop(px) {
    if (Number.isFinite(px) && px >= 24) {
      const next = Math.min(138, Math.round(px));
      if (next !== this.safeTop) { this.safeTop = next; this._layoutKey = ''; }
    }
  }

  setSafeBottom(px) {
    if (Number.isFinite(px) && px >= 0) {
      const next = Math.min(64, Math.round(px));
      if (next !== this.safeBottom) { this.safeBottom = next; this._layoutKey = ''; }
    }
  }

  // Helper to draw sprite cleanly preserving aspect ratio ("contain")
  _drawFit(ctx, img, cx, cy, maxW, maxH) {
    if (!img || !img.width || !img.height || maxW <= 0 || maxH <= 0) return;
    const scale = Math.min(maxW / img.width, maxH / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
  }

  // Aspect-ratio-locked "cover" helper (NEVER stretches or squishes textures/backgrounds!)
  _drawCover(ctx, img, x, y, w, h, alignY = 0.5) {
    if (!img || !img.width || !img.height || w <= 0 || h <= 0) return;
    const scale = Math.max(w / img.width, h / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = x + (w - dw) * 0.5;
    const dy = y + (h - dh) * alignY;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, dx, dy, dw, dh);
    ctx.restore();
  }

  // Universal auto-fitting canvas text helper so NO text EVER overflows or clips its container!
  _drawFitText(ctx, text, x, y, maxW, baseSize, minSize = 6.4, weight = 800) {
    const str = String(text ?? '');
    let sz = baseSize;
    ctx.font = `${weight} ${sz}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    const measured = ctx.measureText(str).width;
    if (maxW > 4 && measured > maxW) {
      sz = Math.max(minSize, (baseSize * maxW) / measured);
      ctx.font = `${weight} ${sz.toFixed(2)}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
    }
    ctx.fillText(str, x, y, maxW > 4 ? maxW : undefined);
  }

  computeLayout(w, h) {
    const key = `${w}x${h}_${this.safeTop}_${this.safeBottom}`;
    if (this.layout && this._layoutKey === key) return this.layout;
    this._layoutKey = key;
    const isLand = w >= h * 1.15;
    const pad = Math.max(3, Math.round(w * (isLand ? 0.006 : 0.012)));
    // ZERO wasted side rail & ZERO wasted empty glass etalase bar! Every pixel goes to the street & Gerobak!
    const sideRailW = 0;
    const streetTop = 0;
    const safeTop = Math.max(20, Math.min(isLand ? 28 : 120, Math.round(this.safeTop || (isLand ? 24 : 62))));
    const eaveY = isLand
      ? Math.min(Math.round(h * 0.12), Math.max(22, safeTop + 1))
      : Math.max(Math.round(h * 0.105), safeTop + 14);
    const streetH = isLand
      ? Math.max(eaveY + 34, Math.min(Math.round(h * 0.29), Math.round(h * 0.265)))
      : Math.max(Math.round(h * 0.285), eaveY + 92);

    const counterTop = streetH;
    const trayZoneH = 0;
    const workTop = counterTop;
    const workH = Math.max(60, h - workTop);

    const trays = [];
    const packRowTag = null;
    const qrisStand = null;
    const tissueBox = null;

    const lightSwitch = { x: 5, y: eaveY + 3, w: isLand ? 22 : 26, h: isLand ? 24 : 32 };
    const glassBtn = { x: w - 76, y: streetH - 19, w: 72, h: 16 };
    const bagZone = { x: w * 0.10, y: eaveY + 4, w: w * 0.50, h: Math.max(20, streetH - eaveY - 6), cx: w * 0.34, cy: streetH * 0.78 };

    const plateTopPad = 2;
    const bottomPad = Math.max(2, (this.safeBottom || 0) + 2);
    const stoveGap = 4;
    const plateX = pad;
    const plateY = workTop + plateTopPad;
    const plateW = Math.max(160, w - pad * 2);

    let plateH, stoveBayY, stoveBayH;
    let storeToggleBtn, tempPillRect, displayRack, zincDeck, doughZone, wokZone, leftZone, cupZone, cutZone, splitBtn, boxZone, trashBtn;
    let lpgTank, oilTank, burnerFlameZone, flameBtns;
    const batchBtns = null;
    const addChickenEggBtn = null;

    if (isLand) {
      // ==================== ZERO-WASTE RIGHT-THUMB PANORAMIC HORIZONTAL GEROBAK ====================
      // TOP HEADER (1 merged row inside plate): [🟢 Buka] [Live Order Ticket] [🌡️ Temp]
      // COL 1 LEFT (22% — Auto-Prep Stage & Buang): Talenan Seng + Gelas Kocok + Buang
      // COL 2 CENTER (30% — Cut & Pack): Talenan Kayu Potong Kape + Dus Batik
      // COL 3 RIGHT (48% — RIGHT-THUMB PRIMARY ZONE!): Giant Round Wajan + Kompor Mawar/LPG/Minyak + Api [Mati|1..6]!
      plateH = Math.max(80, h - plateY - bottomPad);
      const padIn = 4;
      const gap = 4;
      const innerX = plateX + padIn;
      const innerY = plateY + padIn;
      const innerW = Math.max(120, plateW - padIn * 2);
      const innerH = Math.max(60, plateH - padIn * 2);

      // Single merged status & order bar (reclaims +40px vertical space!)
      const dispH = Math.max(16, Math.min(20, Math.round(innerH * 0.10)));
      const stbW = Math.max(76, Math.min(118, Math.round(innerW * 0.15)));
      const tpW = Math.max(46, Math.min(58, Math.round(innerW * 0.075)));
      storeToggleBtn = { x: innerX, y: innerY, w: stbW, h: dispH };
      tempPillRect = { x: innerX + innerW - tpW, y: innerY, w: tpW, h: dispH };
      const dispX = innerX + stbW + 4;
      const dispW = Math.max(80, tempPillRect.x - dispX - 4);
      displayRack = { x: dispX, y: innerY, w: dispW, h: dispH, cx: dispX + dispW / 2, cy: innerY + dispH / 2 };

      const bodyY = innerY + dispH + gap;
      const bodyH = Math.max(48, innerH - dispH - gap);

      const col1W = Math.round((innerW - gap * 2) * 0.22);
      const col2W = Math.round((innerW - gap * 2) * 0.30);
      const col3W = Math.max(120, innerW - gap * 2 - col1W - col2W);
      const col1X = innerX;
      const col2X = col1X + col1W + gap;
      const col3X = col2X + col2W + gap;

      // COL 1 LEFT (22%): Top = Talenan Seng (56%), Bottom = Gelas Kocok (64%) + Buang (36%) — NO Egg Button!
      const doughH = Math.round((bodyH - gap) * 0.56);
      const cupRowY = bodyY + doughH + gap;
      const cupRowH = Math.max(24, bodyH - doughH - gap);
      zincDeck = { x: col1X, y: bodyY, w: col1W, h: doughH };
      doughZone = { x: col1X, y: bodyY, w: col1W, h: doughH, cx: col1X + col1W / 2, cy: bodyY + doughH / 2 };

      leftZone = { x: col1X, y: cupRowY, w: col1W, h: cupRowH };
      const cupW = Math.round((col1W - 3) * 0.64);
      const trashW = Math.max(28, col1W - 3 - cupW);
      cupZone = { x: col1X, y: cupRowY, w: cupW, h: cupRowH, cx: col1X + cupW / 2, cy: cupRowY + cupRowH / 2 };
      trashBtn = { x: col1X + cupW + 3, y: cupRowY, w: trashW, h: cupRowH };

      // COL 2 CENTER (30%): Top = Talenan Kayu Potong Kape (58%), Bottom = Dus Batik (42%)
      const cutH = Math.round((bodyH - gap) * 0.58);
      const boxRowY = bodyY + cutH + gap;
      const boxRowH = Math.max(24, bodyH - cutH - gap);
      cutZone = { x: col2X, y: bodyY, w: col2W, h: cutH, cx: col2X + col2W / 2, cy: bodyY + cutH / 2 };
      splitBtn = { x: col2X + 2, y: bodyY + 2, w: col2W - 4, h: 14 };
      boxZone = { x: col2X, y: boxRowY, w: col2W, h: boxRowH, cx: col2X + col2W / 2, cy: boxRowY + boxRowH / 2 };

      // COL 3 RIGHT (48% — RIGHT-THUMB PRIMARY COOKING ZONE!): STRICT SUM === bodyH!
      const flameBtnH = Math.max(19, Math.min(25, Math.round(bodyH * 0.14)));
      const midStoveH = Math.max(28, Math.min(50, Math.round(bodyH * 0.235)));
      const wokH = Math.max(40, bodyH - midStoveH - flameBtnH - gap * 2);
      const actualMidStoveH = Math.max(24, bodyH - wokH - flameBtnH - gap * 2);
      wokZone = {
        slotIndex: 0, x: col3X, y: bodyY, w: col3W, h: wokH,
        cx: col3X + col3W / 2, cy: bodyY + wokH / 2
      };

      const midStoveY = bodyY + wokH + gap;
      stoveBayY = midStoveY;
      stoveBayH = actualMidStoveH + gap + flameBtnH;
      const burnW = Math.round((col3W - gap * 2) * 0.40);
      const lpgW = Math.round((col3W - gap * 2 - burnW) * 0.50);
      const oilW = Math.max(30, col3W - gap * 2 - burnW - lpgW);
      burnerFlameZone = { x: col3X, y: midStoveY, w: burnW, h: actualMidStoveH };
      lpgTank = { x: col3X + burnW + gap, y: midStoveY, w: lpgW, h: actualMidStoveH, cx: col3X + burnW + gap + lpgW / 2, cy: midStoveY + actualMidStoveH / 2 };
      oilTank = { x: lpgTank.x + lpgW + gap, y: midStoveY, w: oilW, h: actualMidStoveH, cx: lpgTank.x + lpgW + gap + oilW / 2, cy: midStoveY + actualMidStoveH / 2 };

      const flameRowY = midStoveY + actualMidStoveH + gap;
      const fGap = 3;
      const flameBtnW = (col3W - fGap * (FLAME_LEVELS.length - 1)) / FLAME_LEVELS.length;
      flameBtns = FLAME_LEVELS.map((fl, idx) => ({
        ...fl, x: col3X + idx * (flameBtnW + fGap), y: flameRowY, w: flameBtnW, h: flameBtnH
      }));
    } else {
      // ==================== ZERO-WASTE PORTRAIT LAYOUT (CONSISTENT & CLEAN!) ====================
      stoveBayH = Math.max(66, Math.min(82, Math.round(workH * 0.18)));
      plateH = Math.max(120, workH - plateTopPad - stoveBayH - stoveGap - bottomPad);

      const padIn = 4;
      const gap = 4;
      const innerX = plateX + padIn;
      const innerY = plateY + padIn;
      const innerW = Math.max(120, plateW - padIn * 2);
      const innerH = Math.max(90, plateH - padIn * 2);

      const dispH = Math.max(20, Math.min(24, Math.round(innerH * 0.085)));
      const stbW = Math.max(62, Math.min(86, Math.round(innerW * 0.22)));
      const tpW = 46;
      storeToggleBtn = { x: innerX, y: innerY, w: stbW, h: dispH };
      tempPillRect = { x: innerX + innerW - tpW, y: innerY, w: tpW, h: dispH };
      const dispX = innerX + stbW + 3;
      const dispW = Math.max(60, tempPillRect.x - dispX - 3);
      displayRack = { x: dispX, y: innerY, w: dispW, h: dispH, cx: dispX + dispW / 2, cy: innerY + dispH / 2 };

      const bodyY = innerY + dispH + gap;
      const bodyH = Math.max(80, innerH - dispH - gap);
      const upperH = Math.round((bodyH - gap) * 0.56);
      const lowerH = Math.max(40, bodyH - gap - upperH);
      const lowerY = bodyY + upperH + gap;

      // Upper Hero Row: Left = Talenan Seng (36%) | Right = GIANT ROUND WOK (64%!)
      const doughW = Math.round((innerW - gap) * 0.36);
      const wokW = innerW - gap - doughW;
      zincDeck = { x: innerX, y: bodyY, w: doughW, h: upperH };
      doughZone = { x: innerX, y: bodyY, w: doughW, h: upperH, cx: innerX + doughW / 2, cy: bodyY + upperH / 2 };
      wokZone = {
        slotIndex: 0, x: innerX + doughW + gap, y: bodyY, w: wokW, h: upperH,
        cx: innerX + doughW + gap + wokW / 2, cy: bodyY + upperH / 2
      };

      // Lower Work Row: Gelas Kocok (28%) | Talenan Kayu Potong Kape (44%) | Dus Batik + Buang (28%)
      const leftW = Math.round((innerW - gap * 2) * 0.28);
      const midW = Math.round((innerW - gap * 2) * 0.44);
      const rightW = innerW - gap * 2 - leftW - midW;

      leftZone = { x: innerX, y: lowerY, w: leftW, h: lowerH };
      cupZone = { x: innerX, y: lowerY, w: leftW, h: lowerH, cx: innerX + leftW / 2, cy: lowerY + lowerH / 2 };

      const cutX = innerX + leftW + gap;
      cutZone = { x: cutX, y: lowerY, w: midW, h: lowerH, cx: cutX + midW / 2, cy: lowerY + lowerH / 2 };
      splitBtn = { x: cutX + 2, y: lowerY + 2, w: midW - 4, h: 15 };

      const rightX = cutX + midW + gap;
      const trashH = Math.max(18, Math.min(24, Math.round(lowerH * 0.24)));
      const boxH = Math.max(24, lowerH - trashH - 3);
      boxZone = { x: rightX, y: lowerY, w: rightW, h: boxH, cx: rightX + rightW / 2, cy: lowerY + boxH / 2 };
      trashBtn = { x: rightX, y: boxZone.y + boxZone.h + 3, w: rightW, h: Math.max(16, lowerH - boxH - 3) };

      stoveBayY = plateY + plateH + stoveGap;
      const flameBtnH = 23;
      const topBayH = Math.max(34, stoveBayH - flameBtnH - 4);
      const totalBayW = w - pad * 2;
      const lpgW = Math.round(totalBayW * 0.275);
      const oilW = Math.round(totalBayW * 0.275);
      lpgTank = { x: pad, y: stoveBayY, w: lpgW, h: topBayH, cx: pad + lpgW / 2, cy: stoveBayY + topBayH / 2 };
      oilTank = { x: lpgTank.x + lpgW + 4, y: stoveBayY, w: oilW, h: topBayH, cx: lpgTank.x + lpgW + 4 + oilW / 2, cy: stoveBayY + topBayH / 2 };
      const flameBarX = oilTank.x + oilW + 4;
      const flameBarW = Math.max(80, w - pad - flameBarX);
      burnerFlameZone = { x: flameBarX, y: stoveBayY, w: flameBarW, h: topBayH };

      const flameRowY = stoveBayY + topBayH + 4;
      const fGap = 3;
      const flameBtnW = (totalBayW - fGap * (FLAME_LEVELS.length - 1)) / FLAME_LEVELS.length;
      flameBtns = FLAME_LEVELS.map((fl, idx) => ({
        ...fl, x: pad + idx * (flameBtnW + fGap), y: flameRowY, w: flameBtnW, h: flameBtnH
      }));
    }

    const plate = { x: plateX, y: plateY, w: plateW, h: plateH };
    const oilBottles = null;
    const walletBtn = null;
    const cleanBtn = null;

    const displayBeefRack = displayRack;
    const displayChickenRack = displayRack;
    const displayLambRack = displayRack;
    const displayRacks = { beef: displayRack, chicken: displayRack, lamb: displayRack };
    const addDuckEggBtn = null;
    const addCheeseBtn = null;
    const wokSlots = [wokZone];
    const meatZones = { beef: wokZone, chicken: wokZone, lamb: wokZone };
    const meatZone = wokZone;
    const addBeefBtn = null;
    const addChickenBtn = null;
    const addLambBtn = null;
    const bunWarmZone = doughZone;
    const bunSpot = cutZone;
    const wrapper = boxZone;
    const extraSlots = [];

    this.layout = {
      w, h, isLand, pad, sideRailW, streetTop, streetH, eaveY, safeTop, counterTop, trayZoneH, workTop, workH,
      trays, packRowTag, qrisStand, lightSwitch, plate, leftZone, zincDeck, oilBottles, walletBtn, cleanBtn, tissueBox,
      displayRack, displayBeefRack, displayChickenRack, displayLambRack, displayRacks,
      wokZone, wokSlots, doughZone, batchBtns, cupZone, cutZone, splitBtn, boxZone,
      addChickenEggBtn, addDuckEggBtn, addCheeseBtn,
      meatZone, meatZones, addBeefBtn, addChickenBtn, addLambBtn, trashBtn, bunSpot, bunWarmZone, extraSlots, wrapper,
      stoveBayY, stoveBayH, lpgTank, oilTank, burnerFlameZone, flameBtns, glassBtn, bagZone, storeToggleBtn, tempPillRect
    };
    return this.layout;
  }

  render(ctx, w, h, state, particles, hands, dt) {
    this.time += dt;
    sprites.init();
    const L = this.computeLayout(w, h);

    ctx.save();
    if (state.screenShake > 0.05) {
      const mag = state.screenShake * 1.9;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const isIndoor = state.isIndoorVenue ? state.isIndoorVenue() : false;
    this._drawStreetNeighborsAndRxKing(ctx, L, state);
    if (!isIndoor) {
      particles.drawFireworksAndSnow(ctx);
      particles.drawRainBackdrop(ctx);
    }
    this._drawCustomers(ctx, L, state);
    this._drawEmployeeAssistant(ctx, L, state);
    this._drawSlidingRainGlass(ctx, L, state, particles);
    this._drawSlopedCartRoofAndProps(ctx, L, state);
    const frontBuyer = state.getFrontCustomer();
    if (frontBuyer) this._drawMinimalBuyerBadge(ctx, L, frontBuyer, state);
    if (!isIndoor) particles.drawRoofEaveDripsAndSplashes(ctx);

    if (L.trayZoneH > 0) this._drawStainlessCounterAndQris(ctx, L, state);
    this._drawWorkbenchBackdrop(ctx, L);
    if (L.oilBottles) this._drawSideCartProps(ctx, L, state);
    this._drawHotAluminumTable(ctx, L, state, hands);
    this._drawStoveBayAndLpg(ctx, L, state);
    this._drawFlameButtons(ctx, L, state);

    particles.drawSteam(ctx);
    particles.drawBits(ctx);
    hands.draw(ctx, L);

    this._drawCinematicLightingOverlay(ctx, L, state);
    particles.drawPopups(ctx, L.w);
    ctx.restore();
  }

  // ==================== REAL-TIME SUN/MOON SKY, RUKO, NEIGHBORS & RX-KING ====================
  _drawStreetNeighborsAndRxKing(ctx, L, state) {
    const { w, streetH, eaveY } = L;
    const sun = state.rt?.sun || { phase: 'day', elevDeg: 35, isDark: false, solarHour: 13 };
    const isRain = state.isPrecipitating();
    const isSnow = state.isSnowing();
    const isDawn = sun.phase === 'dawn';
    const isDay = sun.phase === 'day' || sun.phase === 'morning';
    const isAfternoon = sun.phase === 'afternoon';
    const isSunset = sun.phase === 'sunset';
    const isNight = sun.phase === 'night';

    const sky = ctx.createLinearGradient(0, eaveY - 12, 0, streetH);
    if (isDawn) {
      sky.addColorStop(0, isRain ? '#2a3342' : '#2f2d52');
      sky.addColorStop(0.55, isRain ? '#424b5c' : '#9c5a5a');
      sky.addColorStop(1, isRain ? '#3d4552' : '#f2b880');
    } else if (isDay) {
      sky.addColorStop(0, isRain ? '#455466' : isSnow ? '#7d92a8' : '#2c7ac9');
      sky.addColorStop(0.55, isRain ? '#5c6b7a' : isSnow ? '#b7c8d9' : '#7ec2e8');
      sky.addColorStop(1, isRain ? '#454e59' : isSnow ? '#dce8f2' : '#d7effa');
    } else if (isAfternoon) {
      sky.addColorStop(0, isRain ? '#3d4c5c' : '#3a7bb8');
      sky.addColorStop(0.55, isRain ? '#53606e' : '#85b8d9');
      sky.addColorStop(1, isRain ? '#38404a' : '#ebca94');
    } else if (isSunset) {
      sky.addColorStop(0, isRain ? '#1e2130' : '#2a1d42');
      sky.addColorStop(0.5, isRain ? '#332b3e' : '#8f3f36');
      sky.addColorStop(1, isRain ? '#2a262f' : '#e08942');
    } else {
      sky.addColorStop(0, '#070a15');
      sky.addColorStop(0.55, '#131625');
      sky.addColorStop(1, '#261918');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, streetH);

    // Real-time astronomical Sun / Moon disc positioned by solar hour & elevation!
    if (!isRain) {
      const sunProgress = Math.max(0.08, Math.min(0.92, (sun.solarHour - 6) / 12));
      if (!isNight) {
        const sx = w * sunProgress;
        const sy = eaveY + (streetH - eaveY) * (0.48 - Math.max(0, Math.min(60, sun.elevDeg)) / 155);
        const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, 26);
        sg.addColorStop(0, isSunset || isDawn ? 'rgba(255, 224, 145, 0.92)' : 'rgba(255, 250, 225, 0.95)');
        sg.addColorStop(0.4, isSunset || isDawn ? 'rgba(255, 145, 65, 0.42)' : 'rgba(255, 232, 160, 0.34)');
        sg.addColorStop(1, 'rgba(255, 200, 120, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath(); ctx.arc(sx, sy, 26, 0, Math.PI * 2); ctx.fill();
      } else {
        const mx = w * 0.80, my = eaveY + 26;
        ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
        ctx.beginPath(); ctx.arc(mx, my, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#0e1322';
        ctx.beginPath(); ctx.arc(mx + 4, my - 2, 7.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // ==================== REGIONAL STREET VIEW ENGINE + ACTIVE SEWA LAPAK VENUE! ====================
    const activeLoc = state.getActiveLocationObj ? state.getActiveLocationObj() : { id: 'gang', name: 'Pinggir Gang', rainShield: false };
    const biome = resolveStreetBiome({ ...(state.save.geo || {}), spotType: activeLoc.id }, state.rt?.month || 12, state.weather);
    const isIndoorFoodcourt = activeLoc.id === 'foodcourt';
    const isRukoVenue = activeLoc.id === 'ruko_sewa' || activeLoc.id === 'ruko_milik';

    if (isIndoorFoodcourt) {
      // Bright Air-Conditioned Mall Foodcourt Interior (Warm Ceiling Panels, Pendant Lights, Clean Tiled Floor, Zero Rain!)
      const fcBg = ctx.createLinearGradient(0, eaveY, 0, streetH);
      fcBg.addColorStop(0, '#1e293b');
      fcBg.addColorStop(0.28, '#334155');
      fcBg.addColorStop(0.74, '#475569');
      fcBg.addColorStop(1, '#334155');
      ctx.fillStyle = fcBg;
      ctx.fillRect(0, eaveY, w, streetH - eaveY);
      // Warm foodcourt hanging mall lamps & neighboring clean booths
      for (let i = 0; i < 4; i++) {
        const lx = w * (0.14 + i * 0.24);
        const lg = ctx.createRadialGradient(lx, eaveY + 18, 2, lx, eaveY + 34, 48);
        lg.addColorStop(0, 'rgba(255, 245, 210, 0.55)');
        lg.addColorStop(1, 'rgba(255, 245, 210, 0)');
        ctx.fillStyle = lg;
        ctx.fillRect(lx - 48, eaveY, 96, streetH - eaveY);
        ctx.fillStyle = '#fef3c7';
        ctx.beginPath(); ctx.ellipse(lx, eaveY + 14, 10, 3.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Clean polished mall floor tiles
      const groundY = streetH * 0.84;
      ctx.fillStyle = '#64748b';
      ctx.fillRect(0, groundY, w, streetH - groundY);
      ctx.strokeStyle = 'rgba(255,255,255,0.14)'; ctx.lineWidth = 1;
      for (let tx = 0; tx < w; tx += 36) {
        ctx.beginPath(); ctx.moveTo(tx, groundY); ctx.lineTo(tx - 12, streetH); ctx.stroke();
      }
      // Subtle mall badge positioned cleanly to the right of the Light Switch (x=38, ZERO overlap!)
      const badgeX = (L.lightSwitch ? L.lightSwitch.x + L.lightSwitch.w + 5 : 38);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.beginPath(); ctx.roundRect(badgeX, eaveY + 6, 98, 15, 4); ctx.fill();
      ctx.fillStyle = '#7dd3fc';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, '❄️ FOODCOURT AC', badgeX + 49, eaveY + 13.5, 90, 7.6, 5.8, 800);
    } else {
    // 1. Distant Iconic Mountain / Horizon Layer (Fuji, Alps, Table Mountain, Tropical Mountain)
    if (biome.mountain) {
      const mImg = sprites.getScenery(biome.mountain);
      if (mImg) {
        ctx.save();
        ctx.globalAlpha = isNight ? 0.36 : isSunset || isDawn ? 0.62 : 0.78;
        const mh = streetH * 0.44;
        this._drawCover(ctx, mImg, 0, streetH * 0.20, w, mh, 1.0);
        ctx.restore();
      }
    }

    // 2. Regional Architecture Buildings Layer (3 buildings across foreground street)
    const [bLeft, bMid, bRight] = biome.buildings;
    const imgL = sprites.getScenery(bLeft) || sprites.get('ruko_indo');
    const imgM = sprites.getScenery(bMid) || sprites.get('ruko_modern');
    const imgR = sprites.getScenery(bRight) || sprites.get('ruko_indo');
    ctx.save();
    ctx.globalAlpha = isNight ? 0.56 : isSunset || isDawn ? 0.76 : 0.92;
    // Aspect-ratio-locked ruko skyline tiling across full street width (ZERO horizontal squishing/gepeng!)
    const rh = Math.max(40, streetH * 0.66);
    const ry = streetH * 0.88 - rh;
    const bPool = [imgL, imgM, imgR].filter(Boolean);
    if (bPool.length > 0) {
      let bx = -4;
      let idx = 0;
      while (bx < w + 6) {
        const bImg = bPool[idx % bPool.length];
        const aspect = (bImg.width && bImg.height) ? (bImg.width / bImg.height) : 1.35;
        const bw = Math.max(60, Math.round(rh * aspect));
        const yOff = (idx % 2 === 1) ? -3 : 0;
        ctx.drawImage(bImg, bx, ry + yOff, bw, rh - yOff);
        bx += bw - 4;
        idx++;
      }
    }
    ctx.globalAlpha = 1;

    // 3. Seasonal Regional Trees (Sakura, Snow Pines, Palm/Date, Savanna, Tropical)
    const treeImg = sprites.getScenery(biome.tree);
    if (treeImg) {
      ctx.globalAlpha = isNight ? 0.52 : 0.88;
      const th = streetH * 0.44;
      const tAsp = (treeImg.width && treeImg.height) ? (treeImg.width / treeImg.height) : 0.82;
      const tw = th * tAsp;
      ctx.drawImage(treeImg, -tw * 0.18, streetH * 0.43, tw, th);
      ctx.drawImage(treeImg, w - tw * 0.82, streetH * 0.43, tw, th);
      ctx.globalAlpha = 1;
    }

    if (isNight || isSunset) {
      ctx.fillStyle = isNight ? 'rgba(10, 14, 28, 0.54)' : 'rgba(65, 28, 18, 0.26)';
      ctx.fillRect(0, ry - 6, w, streetH - ry + 6);
    }
    ctx.restore();

    const lit = isNight || isSunset || isDawn;
    if (activeLoc.id === 'teras_mini') {
      // Bright Minimarket storefront fascia stripe (red-blue-yellow Indonesian minimarket terrace!)
      ctx.save();
      ctx.fillStyle = '#1d4ed8'; ctx.fillRect(w * 0.04, streetH * 0.46, w * 0.92, 6);
      ctx.fillStyle = '#dc2626'; ctx.fillRect(w * 0.04, streetH * 0.46 + 6, w * 0.92, 5);
      ctx.fillStyle = '#facc15'; ctx.fillRect(w * 0.04, streetH * 0.46 + 11, w * 0.92, 3.5);
      ctx.restore();
    } else if (activeLoc.id === 'alunalun') {
      // Alun-Alun culinary plaza warm festoon lanterns across street!
      ctx.save();
      for (let i = 0; i < 7; i++) {
        const lx = w * (0.08 + i * 0.14);
        const ly = streetH * 0.40 + Math.sin(i * 0.9) * 4;
        ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fb923c';
        ctx.beginPath(); ctx.arc(lx, ly, 3.2, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    } else if (isRukoVenue) {
      // Permanent Kios/Ruko sheltered glass-pillar frame & badge positioned cleanly right of Light Switch (ZERO overlap!)
      const badgeX = (L.lightSwitch ? L.lightSwitch.x + L.lightSwitch.w + 5 : 38);
      ctx.save();
      ctx.fillStyle = activeLoc.id === 'ruko_milik' ? 'rgba(120, 53, 15, 0.85)' : 'rgba(15, 23, 42, 0.80)';
      ctx.strokeStyle = activeLoc.id === 'ruko_milik' ? '#fbbf24' : '#94a3b8';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(badgeX, eaveY + 6, 102, 15, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = activeLoc.id === 'ruko_milik' ? '#fef08a' : '#e2e8f0';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, activeLoc.id === 'ruko_milik' ? '👑 RUKO SHM' : '🏢 KIOS RUKO', badgeX + 51, eaveY + 13.5, 94, 7.6, 5.8, 800);
      ctx.restore();
    }

    if (biome.neighborStyle === 'indo' && !isRukoVenue) {
      this._drawNeighborPecelLele(ctx, w * 0.01, streetH * 0.56, w * 0.25, streetH * 0.34, lit, isRain);
      this._drawNeighborBaksoCart(ctx, w * 0.74, streetH * 0.54, w * 0.25, streetH * 0.36, lit, isRain);
    } else if (!isRukoVenue) {
      this._drawRegionalNeighborStalls(ctx, w, streetH, biome, lit, isRain);
    }
    } // end non-foodcourt outdoor street layer

    // Location Road Sign is drawn on the front cart frame in _drawSlopedCartRoofAndProps so customers never cover it!

    ctx.fillStyle = isDay || isAfternoon ? 'rgba(30, 26, 28, 0.52)' : 'rgba(12, 10, 14, 0.78)';
    for (const ped of state.pedestrians) {
      const px = ped.x * w;
      const py = streetH * 0.90;
      const ps = ped.scale * (streetH / 245);
      const step = Math.sin(this.time * 6.5 + ped.hue) * 2 * ps;
      ctx.beginPath(); ctx.arc(px, py - 24 * ps + Math.abs(step) * 0.3, 4.6 * ps, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.roundRect(px - 4.8 * ps, py - 19 * ps, 9.6 * ps, 19 * ps, 4.5 * ps); ctx.fill();
    }

    const groundY = streetH * 0.86;
    if (!isIndoorFoodcourt) {
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, streetH);
    roadGrad.addColorStop(0, isSnow ? '#cbd5e1' : isRain ? '#151a24' : (isDay || isAfternoon ? biome.roadTint : '#1b1616'));
    roadGrad.addColorStop(1, isSnow ? '#94a3b8' : '#0d0b0c');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, w, streetH - groundY);

    // Realistic passing Indonesian scooters & cars on the street with warm headlight beams & red taillights!
    if (Array.isArray(state.trafficVehicles) && state.trafficVehicles.length > 0) {
      const lightsOn = isNight || isSunset || isDawn || isRain;
      for (const tv of state.trafficVehicles) {
        const vx = tv.x * w;
        const vy = groundY + 3;
        ctx.save();
        ctx.translate(vx, vy);
        if (tv.dir < 0) ctx.scale(-1, 1);

        // Soft headlight beam sweeping across asphalt & rain puddles!
        if (lightsOn) {
          const beamLen = tv.isCar ? 68 : 48;
          const beam = ctx.createLinearGradient(12, -4, 12 + beamLen, 2);
          beam.addColorStop(0, 'rgba(255, 244, 196, 0.42)');
          beam.addColorStop(0.6, 'rgba(253, 224, 71, 0.14)');
          beam.addColorStop(1, 'rgba(253, 224, 71, 0)');
          ctx.fillStyle = beam;
          ctx.beginPath();
          ctx.moveTo(12, -7);
          ctx.lineTo(12 + beamLen, -13);
          ctx.lineTo(12 + beamLen, 5);
          ctx.lineTo(12, -1);
          ctx.closePath();
          ctx.fill();
        }

        if (tv.isCar) {
          ctx.fillStyle = 'rgba(0,0,0,0.45)';
          ctx.beginPath(); ctx.ellipse(0, 1, 19, 3, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = tv.color;
          ctx.beginPath(); ctx.roundRect(-18, -11, 36, 10, 3); ctx.fill();
          ctx.beginPath(); ctx.roundRect(-11, -18, 21, 8, [4, 4, 0, 0]); ctx.fill();
          ctx.fillStyle = 'rgba(186, 230, 253, 0.48)';
          ctx.fillRect(-8, -16.5, 15, 5);
          ctx.fillStyle = '#0f172a';
          ctx.beginPath(); ctx.arc(-10, 0, 3.6, 0, Math.PI * 2); ctx.arc(10, 0, 3.6, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = lightsOn ? '#fef08a' : '#e2e8f0';
          ctx.fillRect(15, -8, 3, 3.2);
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-18, -8, 2.8, 3.2);
        } else {
          // Indonesian commuter scooter + rider silhouette
          ctx.fillStyle = 'rgba(0,0,0,0.42)';
          ctx.beginPath(); ctx.ellipse(0, 1, 11, 2.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#18181b';
          ctx.beginPath(); ctx.arc(-6, 0, 3.2, 0, Math.PI * 2); ctx.arc(7, 0, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = tv.color;
          ctx.beginPath(); ctx.roundRect(-8, -8, 16, 6, 2.5); ctx.fill();
          ctx.fillStyle = '#1f2937';
          ctx.beginPath(); ctx.roundRect(-4, -18, 6, 10, 2); ctx.fill();
          ctx.beginPath(); ctx.arc(-1, -21, 3.2, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = lightsOn ? '#fef08a' : '#f8fafc';
          ctx.beginPath(); ctx.arc(8.5, -9, 2.0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#ef4444';
          ctx.fillRect(-9.5, -8.5, 2, 2.2);
        }
        ctx.restore();
      }
    }

    if (isRain) {
      ctx.fillStyle = 'rgba(165, 196, 228, 0.08)';
      ctx.fillRect(0, eaveY, w, streetH - eaveY);
      const shimmer = 0.14 + Math.sin(this.time * 4) * 0.04;
      ctx.fillStyle = `rgba(255, 175, 72, ${shimmer})`;
      ctx.fillRect(w * 0.04, groundY + 3, w * 0.24, 5);
      ctx.fillStyle = `rgba(255, 215, 130, ${shimmer})`;
      ctx.fillRect(w * 0.72, groundY + 4, w * 0.23, 5);
      // Animated wet asphalt rain puddle ripples!
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.30)';
      ctx.lineWidth = 0.9;
      for (let rp = 0; rp < 5; rp++) {
        const phase = (this.time * 1.4 + rp * 0.37) % 1;
        const rpx = w * (0.12 + rp * 0.19);
        const rpy = groundY + 5 + (rp % 2) * 5;
        ctx.globalAlpha = (1 - phase) * 0.55;
        ctx.beginPath();
        ctx.ellipse(rpx, rpy, 2 + phase * 10, 0.9 + phase * 3.0, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    } // end outdoor road & traffic

    if (state.hasMotor() && !state.employeeDelivery && !isIndoorFoodcourt) {
      const isPickup = state.hasPickup && state.hasPickup();
      const vehImg = sprites.get(isPickup ? 'pickup' : 'rxking') || sprites.get('rxking');
      if (vehImg) {
        ctx.save();
        const mw = isPickup ? Math.min(w * 0.34, 138) : Math.min(w * 0.24, 96);
        const mh = mw * (vehImg.height / Math.max(1, vehImg.width));
        const mx = isPickup ? w * 0.01 : w * 0.025;
        const my = streetH - mh + (isPickup ? 4 : 6);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, streetH - 2, mw * 0.46, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(vehImg, mx, my, mw, mh);
        ctx.restore();
      }
    }
  }

  _drawRegionalNeighborStalls(ctx, w, streetH, biome, lit, isRain) {
    ctx.save();
    const y = streetH * 0.58, h = streetH * 0.32;
    if (biome.neighborStyle === 'east_asia') {
      // Japanese / Chinese / Korean Yatai stall with glowing paper lanterns & vending machine!
      ctx.fillStyle = '#3b1510';
      ctx.fillRect(w * 0.02, y + 6, w * 0.22, h - 6);
      ctx.fillStyle = '#b91c1c';
      ctx.fillRect(w * 0.02, y + 6, w * 0.22, 10);
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = lit ? '#fef08a' : '#ef4444';
        ctx.beginPath(); ctx.ellipse(w * (0.06 + i * 0.065), y + 20, 4.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
      }
      // Illuminated vending machine on right
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(w * 0.81, y + 10, w * 0.14, h - 10);
      ctx.fillStyle = lit ? '#38bdf8' : '#0284c7';
      ctx.fillRect(w * 0.825, y + 15, w * 0.11, h * 0.45);
    } else if (biome.neighborStyle === 'europe') {
      // European sidewalk bistro awning & wrought-iron streetlamp
      ctx.fillStyle = '#7f1d1d';
      ctx.fillRect(w * 0.02, y + 4, w * 0.24, 12);
      ctx.fillStyle = '#fef3c7';
      for (let i = 0; i < 4; i++) ctx.fillRect(w * 0.02 + i * (w * 0.06), y + 4, w * 0.03, 12);
      ctx.fillStyle = lit ? 'rgba(255, 226, 150, 0.45)' : 'rgba(40, 30, 26, 0.55)';
      ctx.fillRect(w * 0.03, y + 16, w * 0.22, h - 16);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(w * 0.86, y - 6, 4, h + 6);
      ctx.fillStyle = lit ? '#fef08a' : '#94a3b8';
      ctx.beginPath(); ctx.arc(w * 0.86 + 2, y - 8, 5, 0, Math.PI * 2); ctx.fill();
    } else if (biome.neighborStyle === 'middle_east') {
      // Golden Arabian arch souk shop & warm lantern glow
      ctx.fillStyle = '#78350f';
      ctx.fillRect(w * 0.02, y + 6, w * 0.24, h - 6);
      ctx.fillStyle = lit ? 'rgba(251, 191, 36, 0.55)' : 'rgba(180, 120, 48, 0.45)';
      ctx.beginPath(); ctx.arc(w * 0.14, y + 24, w * 0.08, Math.PI, 0); ctx.lineTo(w * 0.22, y + h); ctx.lineTo(w * 0.06, y + h); ctx.closePath(); ctx.fill();
    } else {
      // Modern international city kiosk
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(w * 0.74, y + 10, w * 0.22, h - 10);
      ctx.fillStyle = lit ? '#38bdf8' : '#0369a1';
      ctx.fillRect(w * 0.76, y + 14, w * 0.18, 6);
    }
    ctx.restore();
  }

  _drawLocationRoadSign(ctx, w, eaveY, streetH, geo, biome, activeLoc = null) {
    if (!geo) return;
    const label = `${geo.district || geo.city || 'Jakarta'}`;
    const shortLoc = activeLoc && activeLoc.id !== 'gang'
      ? activeLoc.name.replace(/^Sewa\s+/i, '').slice(0, 18)
      : (geo.countryCode === 'id' ? (geo.province || 'Indonesia') : (geo.country || ''));
    const sub = shortLoc;
    ctx.save();
    ctx.font = '800 8px -apple-system, sans-serif';
    const textW = Math.min(126, Math.max(66, ctx.measureText(label).width + 14));
    // Always leave 38px on right for pillar, exhaust fan & hanging bags (ZERO overlap!)
    const sx = Math.max(40, w - textW - 38);
    const sy = eaveY + 5;
    ctx.fillStyle = biome.signBg;
    ctx.strokeStyle = biome.signBorder;
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(sx, sy, textW, 20, 4); ctx.fill(); ctx.stroke();
    ctx.fillStyle = biome.signText;
    ctx.textAlign = 'center'; ctx.textBaseline = 'top';
    this._drawFitText(ctx, label.slice(0, 18), sx + textW / 2, sy + 2, textW - 8, 8, 6.2, 800);
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    this._drawFitText(ctx, sub.slice(0, 20), sx + textW / 2, sy + 11, textW - 8, 6.8, 5.8, 700);
    ctx.restore();
  }

  _drawNeighborPecelLele(ctx, x, y, w, h, lit, isRain) {
    ctx.save();
    ctx.fillStyle = '#1b1414';
    ctx.fillRect(x, y + 8, w, h - 8);
    const tentGrad = ctx.createLinearGradient(x, y, x, y + 16);
    tentGrad.addColorStop(0, '#c2410c'); tentGrad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = tentGrad;
    ctx.beginPath(); ctx.moveTo(x - 3, y + 11); ctx.lineTo(x + w + 3, y + 11); ctx.lineTo(x + w - 2, y); ctx.lineTo(x + 2, y); ctx.closePath(); ctx.fill();
    const glow = ctx.createRadialGradient(x + w * 0.5, y + 16, 3, x + w * 0.5, y + h * 0.6, w * 0.72);
    glow.addColorStop(0, lit ? 'rgba(255, 210, 118, 0.70)' : 'rgba(255, 225, 165, 0.28)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow; ctx.fillRect(x, y + 10, w, h - 10);
    ctx.fillStyle = '#eab308'; ctx.fillRect(x + 3, y + 11, w - 6, 6);
    ctx.fillStyle = '#b91c1c'; ctx.fillRect(x + 8, y + 13, w - 16, 2.5);
    ctx.fillStyle = 'rgba(28, 16, 12, 0.85)';
    ctx.beginPath(); ctx.arc(x + w * 0.35, y + h * 0.48, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w * 0.28, y + h * 0.54, 13, h * 0.42);
    if (lit) { ctx.fillStyle = '#fff9db'; ctx.beginPath(); ctx.arc(x + w * 0.5, y + 20, 2.4, 0, Math.PI * 2); ctx.fill(); }
    const rise = (this.time * 12) % 14;
    ctx.fillStyle = `rgba(255, 240, 220, ${isRain ? 0.11 : 0.17})`;
    ctx.beginPath(); ctx.arc(x + w * 0.35, y + h * 0.35 - rise, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  _drawNeighborBaksoCart(ctx, x, y, w, h, lit, isRain) {
    ctx.save();
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath(); ctx.moveTo(x - 3, y + 10); ctx.lineTo(x + w + 3, y + 10); ctx.lineTo(x + w, y); ctx.lineTo(x, y); ctx.closePath(); ctx.fill();
    const caseX = x + 6, caseY = y + 15, caseW = w * 0.56, caseH = h * 0.44;
    ctx.fillStyle = lit ? 'rgba(255, 232, 165, 0.48)' : 'rgba(220, 235, 245, 0.24)';
    ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2;
    ctx.fillRect(caseX, caseY, caseW, caseH); ctx.strokeRect(caseX, caseY, caseW, caseH);
    if (lit) {
      const g = ctx.createRadialGradient(caseX + caseW / 2, caseY + caseH / 2, 3, caseX + caseW / 2, caseY + caseH / 2, w * 0.72);
      g.addColorStop(0, 'rgba(255, 215, 130, 0.40)'); g.addColorStop(1, 'rgba(255, 175, 75, 0)');
      ctx.fillStyle = g; ctx.fillRect(x - 10, y + 6, w + 20, h);
    }
    ctx.fillStyle = '#4a2c18'; ctx.fillRect(x + 4, caseY + caseH, w - 8, h - (caseY - y) - caseH);
    ctx.fillStyle = 'rgba(22, 16, 14, 0.86)';
    ctx.beginPath(); ctx.arc(x + w * 0.78, y + h * 0.36, 4.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x + w * 0.70, y + h * 0.43, 14, h * 0.52);
    const puff = (this.time * 14) % 16;
    ctx.fillStyle = `rgba(255, 246, 232, ${isRain ? 0.13 : 0.21})`;
    ctx.beginPath(); ctx.arc(x + w * 0.64, y + h * 0.46 - puff, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // ==================== SLOPED ROOF + UPGRADABLE SPANDUK NEON + FESTIVE LIGHTS + EXHAUST FAN ====================
  _drawSlopedCartRoofAndProps(ctx, L, state) {
    const { w, eaveY, streetH, lightSwitch } = L;
    const isRain = state.isOutdoorPrecipitating ? state.isOutdoorPrecipitating() : state.isPrecipitating();
    const isDark = state.rt?.sun?.isDark || false;
    const spandukLvl = state.save.upgrades.spanduk || 1;
    const lampLvl = state.save.upgrades.lampu_kipas || 1;
    const festive = !!state.rt?.events?.festiveLights;

    ctx.save();
    ctx.fillStyle = '#201410';
    ctx.fillRect(0, eaveY - 4, 10, streetH - eaveY + 4);
    ctx.fillRect(w - 10, eaveY - 4, 10, streetH - eaveY + 4);

    // Hanging plastic bags on right pillar (positioned cleanly below exhaust fan if Lv.3+)
    const bagStockRatio = Math.min(1, (state.save.stock.wrappers || 0) / 25);
    if (bagStockRatio > 0.04) {
      const bx = w - 21, by = lampLvl >= 3 ? eaveY + 26 : eaveY + 10;
      ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(w - 8, by); ctx.lineTo(bx + 4, by + 3); ctx.stroke();
      ctx.fillStyle = 'rgba(235, 58, 50, 0.72)';
      ctx.beginPath(); ctx.roundRect(bx - 4, by + 5, 14, 24 * Math.max(0.45, bagStockRatio), 4); ctx.fill();
      ctx.fillStyle = 'rgba(235, 246, 255, 0.55)';
      ctx.beginPath(); ctx.roundRect(bx - 1, by + 9, 12, 20 * Math.max(0.45, bagStockRatio), 4); ctx.fill();
    }

    // Authentic Photorealistic Indonesian Gerobak Martabak Woven Crimson & Cream Striped Awning (aspect-locked!)
    const awningImg = sprites.get('gerobakAwningRoof');
    if (awningImg && awningImg.width && awningImg.height) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, w, eaveY + 1); ctx.clip();
      const natH = Math.max(eaveY + 2, 72);
      const tileW = Math.max(96, Math.round(natH * (awningImg.width / awningImg.height)));
      for (let ax = 0; ax < w; ax += tileW) {
        ctx.drawImage(awningImg, ax, 0, tileW + 1, natH);
      }
      // Subtle top HUD legibility dark scrim & rain-wet sheen
      const topScrim = ctx.createLinearGradient(0, 0, 0, eaveY);
      topScrim.addColorStop(0, 'rgba(18, 10, 6, 0.72)');
      topScrim.addColorStop(0.55, isRain ? 'rgba(16, 24, 38, 0.34)' : 'rgba(22, 12, 6, 0.16)');
      topScrim.addColorStop(1, 'rgba(12, 6, 4, 0.28)');
      ctx.fillStyle = topScrim;
      ctx.fillRect(0, 0, w, eaveY);
      ctx.restore();
    } else {
      const roofGrad = ctx.createLinearGradient(0, 0, 0, eaveY);
      roofGrad.addColorStop(0, '#3a0d0c');
      roofGrad.addColorStop(0.65, '#7f1d1d');
      roofGrad.addColorStop(1, '#991b1b');
      ctx.fillStyle = roofGrad;
      ctx.fillRect(0, 0, w, eaveY);
    }

    // Warm varnished brass-trimmed wooden eave fascia beam!
    const trimGrad = ctx.createLinearGradient(0, eaveY - 5, 0, eaveY + 2);
    trimGrad.addColorStop(0, '#fde047');
    trimGrad.addColorStop(0.45, '#d97706');
    trimGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = trimGrad;
    ctx.fillRect(0, eaveY - 4.5, w, 5.5);

    // Festive New Year 2027 Decorations (Dec 29 – Jan 7 ONLY; back to normal Jan 8!)
    const isNewYear = !!state.rt?.events?.isNewYearEvent;
    if (isNewYear) {
      // Celebratory gold, crimson & midnight-blue triangular bunting pennants under the cart awning!
      const flags = 14;
      const fw = (w - 22) / flags;
      const flagColors = ['#fbbf24', '#dc2626', '#fef08a', '#1d4ed8'];
      for (let i = 0; i < flags; i++) {
        const fx = 11 + i * fw;
        const sag = Math.sin((i + 0.5) / flags * Math.PI) * 3.5;
        ctx.fillStyle = flagColors[i % flagColors.length];
        ctx.beginPath();
        ctx.moveTo(fx + 1, eaveY + 1);
        ctx.lineTo(fx + fw - 1, eaveY + 1);
        ctx.lineTo(fx + fw * 0.5, eaveY + 11.5 + sag);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 245, 210, 0.55)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }
      // Subtle floating golden confetti / star sparkles along upper edge
      for (let s = 0; s < 6; s++) {
        const sx = 24 + ((s * 67 + Math.sin(this.time * 0.9 + s) * 8) % Math.max(40, w - 48));
        const sy = eaveY + 15 + (s % 3) * 7 + Math.cos(this.time * 2.2 + s) * 2.5;
        const a = 0.35 + 0.45 * Math.sin(this.time * 4.5 + s * 1.4);
        ctx.fillStyle = s % 2 === 0 ? `rgba(253, 224, 71, ${a})` : `rgba(251, 146, 60, ${a})`;
        ctx.beginPath(); ctx.arc(sx, sy, 1.8, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Festive New Year 2027 / Ramadhan string bulbs along cart eave!
    if (festive) {
      const bulbColors = isNewYear
        ? ['#fef08a', '#fbbf24', '#f43f5e', '#fffbeb', '#38bdf8']
        : ['#fde047', '#f43f5e', '#38bdf8', '#4ade80', '#fb923c'];
      const bulbCount = isNewYear ? 15 : 12;
      for (let i = 0; i < bulbCount; i++) {
        const bx = 14 + (i / (bulbCount - 1)) * (w - 28);
        const by = eaveY + 1 + Math.sin(i * 0.9) * 1.8;
        const tw = 0.62 + 0.38 * Math.sin(this.time * 5.2 + i * 1.15);
        if (isNewYear) {
          ctx.fillStyle = 'rgba(253, 224, 71, 0.25)';
          ctx.globalAlpha = tw;
          ctx.beginPath(); ctx.arc(bx, by, 5.5, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = bulbColors[i % bulbColors.length];
        ctx.globalAlpha = tw;
        ctx.beginPath(); ctx.arc(bx, by, isNewYear ? 3.0 : 2.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // ALWAYS-VISIBLE Iconic Gerobak Martabak Neon Fascia Banner (in Portrait or tall awning; skipped in slim Landscape eave so order bubble never overlaps it!)
    if (!L.isLand || eaveY >= 46) {
      const sw = Math.min(234, w * 0.62), sh = 15.5;
      const sx = (w - sw) / 2, sy = Math.max((L.safeTop || 60) + 1, eaveY - sh - 2);
      ctx.save();
      if (isNewYear) {
        const nyG = ctx.createLinearGradient(sx, sy, sx + sw, sy);
        nyG.addColorStop(0, '#7f1d1d');
        nyG.addColorStop(0.5, '#b91c1c');
        nyG.addColorStop(1, '#7f1d1d');
        ctx.fillStyle = nyG;
        ctx.strokeStyle = '#fef08a';
      } else if (spandukLvl >= 6) {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#fde047';
      } else if (spandukLvl >= 3) {
        ctx.fillStyle = '#991b1b';
        ctx.strokeStyle = '#fde047';
      } else {
        ctx.fillStyle = '#1e3a8a';
        ctx.strokeStyle = '#fbbf24';
      }
      ctx.lineWidth = isNewYear ? 1.8 : 1.5;
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 4.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isNewYear ? '#fef08a' : (spandukLvl >= 6 ? '#7dd3fc' : '#fef08a');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const isIntl = !!state.save.geo?.isInternational;
      const titleTxt = isNewYear
        ? `🎆 ${state.rt.events.newYearLabel || 'HAPPY NEW YEAR 2027'} ✨`
        : isIntl
          ? `🇮🇩 MARTABAK TELOR INDO • ★${state.getCountryFame ? state.getCountryFame() : 12}%`
          : (spandukLvl >= 8 ? '👑 MARTABAK TELOR JURAGAN 👑' : spandukLvl >= 4 ? '★ MARTABAK TELOR BANDUNG ★' : '🥚 MARTABAK TELOR SPESIAL 🇮🇩');
      this._drawFitText(ctx, titleTxt, w / 2, sy + sh / 2 + 0.5, sw - 10, 8.6, 6.2, 900);
      ctx.restore();
    }

    // UPGRADABLE PROP: Spinning Exhaust Fan in upper-right eave corner (lampu_kipas Lv.3!)
    if (lampLvl >= 3) {
      const fx = w - 22, fy = eaveY + 14;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.rotate(this.time * 12);
      ctx.fillStyle = '#cbd5e1';
      for (let b = 0; b < 4; b++) {
        ctx.rotate(Math.PI / 2);
        ctx.beginPath(); ctx.ellipse(4.0, 0, 3.8, 1.6, 0, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    // Overhead Lamp & Electrical Cable
    const lampX = w * 0.50, lampY = eaveY + 3;
    ctx.strokeStyle = '#18181b'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(lightSwitch.x + lightSwitch.w * 0.5, lightSwitch.y); ctx.quadraticCurveTo(w * 0.22, eaveY + 2, lampX - 10, eaveY + 1); ctx.stroke();

    if (state.cartLightOn) {
      const coneIntensity = isDark ? (0.38 + (lampLvl - 1) * 0.06) : 0.14;
      const cone = ctx.createRadialGradient(lampX, lampY + 4, 3, lampX, lampY + 58, w * 0.62);
      cone.addColorStop(0, lampLvl >= 2 ? `rgba(255, 246, 210, ${coneIntensity})` : `rgba(255, 224, 145, ${coneIntensity})`);
      cone.addColorStop(1, 'rgba(255, 170, 70, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, eaveY, w, streetH - eaveY);
    }

    ctx.fillStyle = lampLvl >= 2 ? '#e2e8f0' : '#1e242a';
    ctx.beginPath(); ctx.moveTo(lampX - 10, eaveY); ctx.lineTo(lampX + 10, eaveY); ctx.lineTo(lampX + 17, eaveY + 8); ctx.lineTo(lampX - 17, eaveY + 8); ctx.closePath(); ctx.fill();
    if (state.cartLightOn) {
      ctx.fillStyle = 'rgba(253, 224, 71, 0.30)';
      ctx.beginPath(); ctx.arc(lampX, eaveY + 8, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = state.cartLightOn ? '#fffbeb' : '#52525b';
    ctx.beginPath(); ctx.arc(lampX, eaveY + 8, 4.6, 0, Math.PI); ctx.fill();

    // Interactive Cart Light Switch
    const needLight = isDark && !state.cartLightOn;
    ctx.fillStyle = state.cartLightOn ? '#fef3c7' : (needLight ? '#7f1d1d' : '#27272a');
    ctx.strokeStyle = needLight ? '#fde047' : (state.cartLightOn ? '#f59e0b' : '#71717a');
    ctx.lineWidth = needLight ? 2 : 1.2;
    ctx.beginPath(); ctx.roundRect(lightSwitch.x, lightSwitch.y, lightSwitch.w, lightSwitch.h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = state.cartLightOn ? '#92400e' : '#e4e4e7';
    ctx.font = '800 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('💡', lightSwitch.x + lightSwitch.w / 2, lightSwitch.y + lightSwitch.h * 0.36);
    this._drawFitText(ctx, state.cartLightOn ? 'ON' : 'OFF', lightSwitch.x + lightSwitch.w / 2, lightSwitch.y + lightSwitch.h * 0.78, lightSwitch.w - 4, 7.8, 6.2, 800);
    // Draw authentic Location Road Plaque on the front cart frame (ALWAYS above customers & glass — never covered!)
    const activeLoc = state.getActiveLocationObj ? state.getActiveLocationObj() : null;
    const biome = resolveStreetBiome({ ...(state.save.geo || {}), spotType: activeLoc?.id }, state.rt?.month || 12, state.weather);
    this._drawLocationRoadSign(ctx, w, eaveY, streetH, state.save.geo, biome, activeLoc);

    ctx.restore();
  }

  // ==================== CUSTOMERS & WAITING CHAIRS (NO PLASTIC BAGS WHILE WAITING!) ====================
  _drawCustomers(ctx, L, state) {
    const { w, streetH, eaveY } = L;
    const winH = Math.max(58, streetH - eaveY);
    const fitScale = Math.min(1.02, winH / 122);
    const chairObj = state.getActiveChairObj ? state.getActiveChairObj() : { id: 'none', seats: 0 };

    // Draw realistic Umbrella-Shaded Waiting Chairs (supports up to 7-seat Paviliun Lounge VIP!)
    if (chairObj && chairObj.seats > 0) {
      this._drawWaitingChairs(ctx, L, chairObj, state);
    }

    const frontCust = state.getFrontCustomer();
    const allReadyForFront = !!(frontCust && ((state.stagedBoxes?.length || 0) >= frontCust.qtyWanted || state.deliverBundle));
    const sorted = [...state.customers].sort((a, b) => b.slotIndex - a.slotIndex);
    const seatedScale = (chairObj?.seats || 0) >= 6 ? 0.68 : 0.76;
    for (const c of sorted) {
      if (c.isHomeDelivery) continue; // Pesanan Online Antar Karyawan masuk via HP (tidak berdiri di depan gerobak!)
      const isFrontAtCounter = !c.leaving && (c.visitPhase === 'ordering' || c.visitPhase === 'collecting');
      const isSeated = !c.leaving && c.visitPhase === 'waiting_seated';
      const cx = c.visualX * w;
      const baseY = isSeated ? (streetH + 14) : (streetH + 4);
      const scale = (isFrontAtCounter ? 0.98 : (isSeated ? seatedScale : Math.max(0.66, 0.78 - c.slotIndex * 0.03))) * fitScale;
      const breathe = Math.sin(this.time * 2.2 + c.id) * (isSeated ? 0.45 : 0.95);
      ctx.save();
      ctx.translate(cx, baseY + breathe);
      ctx.scale(scale, scale);
      if (!isFrontAtCounter && !c.leaving) ctx.globalAlpha = 0.94;
      this._drawRealisticCharacter(ctx, c, isFrontAtCounter, frontCust && c.id === frontCust.id && allReadyForFront, isSeated, state);
      ctx.restore();
    }
  }

  _drawWaitingChairs(ctx, L, chairObj, state) {
    const { w, streetH, eaveY } = L;
    const winH = Math.max(58, streetH - eaveY);
    const chairH = Math.min(86, winH * 0.84);
    const cy = streetH - chairH * 0.48;
    ctx.save();
    if (chairObj.id === 'kursi_plastik') {
      const img = sprites.get('realWaitingChairPlastic');
      if (img) {
        this._drawFit(ctx, img, w * 0.64, cy, chairH * 0.85, chairH);
        this._drawFit(ctx, img, w * 0.82, cy, chairH * 0.85, chairH);
      }
    } else if (chairObj.id === 'bangku_kayu') {
      const img = sprites.get('realWaitingBenchWood');
      if (img) {
        this._drawFit(ctx, img, w * 0.61, cy + 1, Math.min(w * 0.34, chairH * 1.35), chairH * 0.98);
        this._drawFit(ctx, img, w * 0.83, cy + 1, Math.min(w * 0.34, chairH * 1.35), chairH * 0.98);
      }
    } else if (chairObj.id === 'kursi_kafe') {
      const img = sprites.get('realWaitingCafeSet');
      if (img) {
        this._drawFit(ctx, img, w * 0.60, cy, Math.min(w * 0.36, chairH * 1.45), chairH);
        this._drawFit(ctx, img, w * 0.83, cy, Math.min(w * 0.36, chairH * 1.45), chairH);
      }
    } else if (chairObj.id === 'kursi_paviliun') {
      // Luxury 7-Seat VIP Pavilion Lounge Canopy with warm artisan string lights & dual cafe sets!
      const canX = w * 0.45, canW = w * 0.52, canY = eaveY + 4;
      ctx.fillStyle = 'rgba(28, 16, 10, 0.48)';
      ctx.strokeStyle = 'rgba(232, 196, 122, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(canX, canY, canW, 8, 4); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 8; i++) {
        const lx = canX + 10 + (i / 7) * (canW - 20);
        ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#fbbf24';
        ctx.beginPath(); ctx.arc(lx, canY + 8, 1.8, 0, Math.PI * 2); ctx.fill();
      }
      const img = sprites.get('realWaitingCafeSet');
      if (img) {
        this._drawFit(ctx, img, w * 0.56, cy + 1, Math.min(w * 0.28, chairH * 1.28), chairH * 0.96);
        this._drawFit(ctx, img, w * 0.72, cy + 1, Math.min(w * 0.28, chairH * 1.28), chairH * 0.96);
        this._drawFit(ctx, img, w * 0.87, cy + 1, Math.min(w * 0.28, chairH * 1.28), chairH * 0.96);
      }
    }

    // Subtle seated queue counter badge when 2+ customers are waiting
    const activeCount = state?.customers ? state.customers.filter((c) => !c.leaving && !c.isHomeDelivery).length : 0;
    const maxCap = state?.getMaxQueueCapacity ? state.getMaxQueueCapacity() : 4;
    if (activeCount >= 2) {
      const bx = w - 134, by = streetH - 18.5;
      ctx.fillStyle = 'rgba(14, 9, 6, 0.82)';
      ctx.strokeStyle = 'rgba(232, 196, 122, 0.55)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(bx, by, 54, 15, 7.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5dfb0';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `💺 ${activeCount}/${maxCap}`, bx + 27, by + 7.6, 48, 7.8, 5.8, 800);
    }
    ctx.restore();
  }

  _getCustomerSpriteKey(c, state) {
    if (c.isOjol) {
      return c.platform?.id === 'shopeefood' ? 'cust_ojol_orange' : 'cust_ojol_green';
    }
    const st = c.style || {};
    const nm = st.name || '';
    if (st.hat === 'hijab') return 'cust_indo_f1';
    if (state?.save?.geo?.isInternational) {
      const isFemaleIntl = /^(Hannah|Clara|Emma|Yuki|Haruka|Mei|Fatima|Aisha|Sarah|Chloe)$/i.test(nm);
      const isEastAsia = /^(Kenji|Yuki|Haruka|Min-jun|Mei)$/i.test(nm);
      if (isEastAsia) return isFemaleIntl ? 'cust_indo_f2' : 'cust_indo_m1';
      return isFemaleIntl ? 'cust_global_f1' : 'cust_global_m1';
    }
    if (st.hat === 'peci' || st.glasses || /^(Pak|Bang)/i.test(nm)) return 'cust_indo_m2';
    if (/^(Mbak|Kak|Teh|Ibu)/i.test(nm)) return 'cust_indo_f2';
    // Vary young Indonesian male buyers so adjacent customers don't look identical
    return (c.id % 3 === 0) ? 'cust_indo_m2' : 'cust_indo_m1';
  }

  _drawRealisticCharacter(ctx, c, isFront, readyToReceive, isSeated = false, state = null) {
    const st = c.style;
    const sprKey = this._getCustomerSpriteKey(c, state);
    const charImg = sprites.get(sprKey);

    if (charImg && charImg.width && charImg.height) {
      const targetH = 114;
      const drawW = targetH * (charImg.width / charImg.height);
      const drawH = targetH;
      // Subtle grounded rim light & soft shadow silhouette behind real character cutout
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
      ctx.beginPath();
      ctx.ellipse(0, 2, drawW * 0.42, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.drawImage(charImg, -drawW / 2, 6 - drawH, drawW, drawH);
      // Warm evening cart glow cast softly across shoulder edge when front at counter
      if (isFront) {
        const rim = ctx.createLinearGradient(0, -drawH * 0.35, 0, 6);
        rim.addColorStop(0, 'rgba(255, 224, 150, 0)');
        rim.addColorStop(1, 'rgba(255, 210, 120, 0.16)');
        ctx.fillStyle = rim;
        ctx.fillRect(-drawW * 0.45, -drawH * 0.35, drawW * 0.9, drawH * 0.35 + 6);
      }
      ctx.restore();
    } else {
      const isBlinking = ((this.time + c.id * 1.7) % 4.6) > 4.46;

      const coat = ctx.createLinearGradient(-38, -68, 38, 6);
      coat.addColorStop(0, st.jacket); coat.addColorStop(0.65, st.jacket); coat.addColorStop(1, '#121216');
      ctx.fillStyle = coat;
      ctx.beginPath(); ctx.moveTo(-38, 6); ctx.bezierCurveTo(-38, -32, -33, -55, -16, -63); ctx.lineTo(16, -63); ctx.bezierCurveTo(33, -55, 38, -32, 38, 6); ctx.closePath(); ctx.fill();

      if (c.isOjol && st.jacketAccent) {
        ctx.fillStyle = st.jacketAccent;
        ctx.beginPath(); ctx.moveTo(-36, 6); ctx.lineTo(-28, -50); ctx.lineTo(-16, -62); ctx.lineTo(-13, 6); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.moveTo(36, 6); ctx.lineTo(28, -50); ctx.lineTo(16, -62); ctx.lineTo(13, 6); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.72)'; ctx.fillRect(-13, -38, 26, 2.6);
        ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(0, 6); ctx.stroke();
      } else {
        ctx.fillStyle = st.shirt;
        ctx.beginPath(); ctx.moveTo(-11, -62); ctx.lineTo(0, -37); ctx.lineTo(11, -62); ctx.closePath(); ctx.fill();
      }

      ctx.strokeStyle = 'rgba(255, 232, 180, 0.34)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-30, -52); ctx.quadraticCurveTo(-18, -64, -10, -63); ctx.moveTo(10, -63); ctx.quadraticCurveTo(18, -64, 30, -52); ctx.stroke();

      const neckGrad = ctx.createLinearGradient(0, -76, 0, -58);
      neckGrad.addColorStop(0, '#8c5a3c'); neckGrad.addColorStop(0.55, st.skin); neckGrad.addColorStop(1, '#b88360');
      ctx.fillStyle = neckGrad; ctx.beginPath(); ctx.roundRect(-7.5, -75, 15, 17, 4); ctx.fill();

      if (st.hat === 'hijab') {
        const hGrad = ctx.createLinearGradient(-24, -105, 24, -48);
        hGrad.addColorStop(0, st.hijabColor || '#a84452'); hGrad.addColorStop(1, '#4a1d24');
        ctx.fillStyle = hGrad;
        ctx.beginPath(); ctx.ellipse(0, -86, 23.5, 28, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-23, -72); ctx.quadraticCurveTo(0, -40, 23, -72); ctx.lineTo(20, -52); ctx.quadraticCurveTo(0, -34, -20, -52); ctx.closePath(); ctx.fill();
      }

      if (st.hat !== 'hijab' && st.hat !== 'helmet') {
        ctx.fillStyle = st.skin;
        ctx.beginPath(); ctx.ellipse(-18.5, -86, 3.6, 5.8, -0.1, 0, Math.PI * 2); ctx.ellipse(18.5, -86, 3.6, 5.8, 0.1, 0, Math.PI * 2); ctx.fill();
      }

      const faceGrad = ctx.createRadialGradient(-4, -92, 4, 0, -85, 24);
      faceGrad.addColorStop(0, '#f5d2b3'); faceGrad.addColorStop(0.55, st.skin); faceGrad.addColorStop(1, '#9c6745');
      ctx.fillStyle = faceGrad;
      ctx.beginPath(); ctx.moveTo(-18, -94); ctx.quadraticCurveTo(-19, -76, -10, -68); ctx.quadraticCurveTo(0, -63, 10, -68); ctx.quadraticCurveTo(19, -76, 18, -94); ctx.quadraticCurveTo(18, -109, 0, -109); ctx.quadraticCurveTo(-18, -109, -18, -94); ctx.closePath(); ctx.fill();

      ctx.strokeStyle = '#241814'; ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-11.5, -92.5); ctx.quadraticCurveTo(-7.5, -94.2, -3.5, -92.2); ctx.moveTo(3.5, -92.2); ctx.quadraticCurveTo(7.5, -94.2, 11.5, -92.5); ctx.stroke();

      if (isBlinking) {
        ctx.strokeStyle = '#2b1b16'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(-10.5, -87); ctx.quadraticCurveTo(-7, -85.5, -3.8, -87); ctx.moveTo(3.8, -87); ctx.quadraticCurveTo(7, -85.5, 10.5, -87); ctx.stroke();
      } else {
        [-7.2, 7.2].forEach((ex) => {
          ctx.fillStyle = '#faf6f0'; ctx.beginPath(); ctx.ellipse(ex, -87.2, 3.6, 2.4, 0, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = '#211612'; ctx.beginPath(); ctx.arc(ex, -87.2, 1.9, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.92)'; ctx.beginPath(); ctx.arc(ex - 0.7, -88.0, 0.65, 0, Math.PI * 2); ctx.fill();
        });
      }

      if (st.glasses) {
        ctx.strokeStyle = '#2b2422'; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.roundRect(-12.5, -91, 10.2, 7.2, 2.5); ctx.roundRect(2.3, -91, 10.2, 7.2, 2.5); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-2.3, -87.5); ctx.lineTo(2.3, -87.5); ctx.stroke();
      }

      ctx.strokeStyle = '#803d30'; ctx.lineWidth = 1.7;
      ctx.beginPath(); ctx.arc(0, -75.8, c.mood === 'delighted' ? 5.4 : 4.4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();

      if (st.hat === 'helmet') {
        const helmGrad = ctx.createRadialGradient(-6, -104, 4, 0, -94, 28);
        helmGrad.addColorStop(0, '#ffffff'); helmGrad.addColorStop(0.18, st.helmetColor); helmGrad.addColorStop(0.85, st.helmetColor); helmGrad.addColorStop(1, '#111417');
        ctx.fillStyle = helmGrad;
        ctx.beginPath(); ctx.arc(0, -93, 24, Math.PI * 0.88, Math.PI * 2.12); ctx.lineTo(22, -82); ctx.quadraticCurveTo(18, -98, 0, -99); ctx.quadraticCurveTo(-18, -98, -22, -82); ctx.closePath(); ctx.fill();
        ctx.fillStyle = st.helmetStripe || '#ffffff'; ctx.fillRect(-3.5, -116, 7, 17);
        ctx.fillStyle = 'rgba(20, 32, 46, 0.42)'; ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.roundRect(-19, -102, 38, 10, 4); ctx.fill(); ctx.stroke();
      } else if (st.hat === 'hijab') {
        ctx.strokeStyle = st.hijabColor || '#a84452'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(0, -88, 19.5, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
      } else {
        ctx.fillStyle = st.hair;
        ctx.beginPath(); ctx.moveTo(-19, -87); ctx.quadraticCurveTo(-22, -107, 0, -112); ctx.quadraticCurveTo(22, -107, 19, -87); ctx.quadraticCurveTo(12, -98, 0, -97); ctx.quadraticCurveTo(-11, -98, -19, -87); ctx.closePath(); ctx.fill();
        if (st.hat === 'cap') { ctx.fillStyle = '#1f2836'; ctx.beginPath(); ctx.arc(0, -96, 20, Math.PI, Math.PI * 2); ctx.fill(); ctx.fillRect(-19, -99, 44, 5); }
        else if (st.hat === 'peci') { ctx.fillStyle = '#141418'; ctx.beginPath(); ctx.roundRect(-18.5, -113, 37, 16, [5, 5, 2, 2]); ctx.fill(); }
      }
    }

    // NO PLASTIC BAG HELD WHILE WAITING!
    // Waiting customers stand/sit relaxed empty-handed; only show golden handover ring when box is ready & hold received Batik box after handover!
    const bounceY = c.bagBounce * 7;
    ctx.save();
    ctx.translate(0, -14 + bounceY);

    if (isFront && readyToReceive) {
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.strokeStyle = `rgba(134, 239, 172, ${pulse})`; ctx.lineWidth = 2.6; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.roundRect(-28, -22, 56, 36, 10); ctx.stroke(); ctx.setLineDash([]);
      // Outstretched welcoming hands ready to receive fresh hot Martabak box!
      ctx.fillStyle = st.skin;
      ctx.beginPath(); ctx.ellipse(-18, -4, 6.2, 5.0, -0.2, 0, Math.PI * 2); ctx.ellipse(18, -4, 6.2, 5.0, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (c.qtyReceived > 0) {
      // Happily holding received Batik Martabak box(es) with warm rising steam wisps!
      const boxImg = sprites.get('martabakBoxClosed');
      if (boxImg) {
        for (let k = 0; k < Math.min(3, c.qtyReceived); k++) {
          this._drawFit(ctx, boxImg, -4 + k * 5, -2 - k * 5, 34, 26);
        }
      }
      const stPhase = (this.time * 18 + c.id * 5) % 14;
      ctx.strokeStyle = `rgba(255, 248, 232, ${0.42 - stPhase * 0.025})`;
      ctx.lineWidth = 1.6; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-4, -14 - stPhase * 0.6);
      ctx.quadraticCurveTo(2, -20 - stPhase * 0.8, -3, -26 - stPhase);
      ctx.stroke();
      ctx.fillStyle = st.skin;
      ctx.beginPath(); ctx.ellipse(-18, 2, 5.8, 4.5, -0.2, 0, Math.PI * 2); ctx.ellipse(18, 2, 5.8, 4.5, 0.2, 0, Math.PI * 2); ctx.fill();
    } else if (isSeated) {
      // Realistic waiting customer scrolling their smartphone under the umbrella (soft screen glow!)
      const glow = ctx.createRadialGradient(0, -18, 2, 0, -28, 32);
      glow.addColorStop(0, 'rgba(186, 230, 253, 0.34)');
      glow.addColorStop(1, 'rgba(186, 230, 253, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(0, -24, 30, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#7dd3fc'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.roundRect(-6.5, -14, 13, 18, 2.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(224, 242, 254, 0.82)';
      ctx.fillRect(-4.8, -11.5, 9.6, 12.5);
      ctx.fillStyle = st.skin;
      ctx.beginPath(); ctx.ellipse(-9, -3, 5.0, 4.0, -0.2, 0, Math.PI * 2); ctx.ellipse(9, -3, 5.0, 4.0, 0.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  // ==================== DEDICATED KITCHEN ASSISTANT / MOTORBIKE COURIER EMPLOYEE ====================
  _drawEmployeeAssistant(ctx, L, state) {
    const emp = state.save.employee;
    if (!emp || !emp.hired) return;
    if (state.employeeDelivery) {
      // Employee is currently out riding your Motorbike/Pick-Up delivering an online order!
      const del = state.employeeDelivery;
      const secs = Math.max(1, Math.ceil(del.timer || 0));
      const bw = Math.min(150, L.w * 0.42);
      const bh = 22;
      const bx = L.lightSwitch.x + L.lightSwitch.w + 5;
      const by = L.streetH - bh - 6;
      ctx.save();
      ctx.fillStyle = 'rgba(21, 128, 61, 0.94)';
      ctx.strokeStyle = '#86efac';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `🛵 ${emp.name.slice(0, 7)} antar (${del.km}km) • ${secs}d`, bx + bw / 2, by + bh / 2 + 0.5, bw - 8, 7.6, 5.8, 800);
      ctx.restore();
      return;
    }
    const ex = L.w * 0.14;
    const ey = L.streetH - 2;
    const isServing = !!(state.employeeBubble && /Antar|Kemas|Potong|Balik|Angkat|Tuang|Saji/i.test(state.employeeBubble.text));
    const isCalling = !!(state.employeeBubble && /gosong|habis|kering/i.test(state.employeeBubble.text));
    const bob = Math.sin(this.time * (isServing ? 7.5 : 3.0)) * (isServing ? 1.8 : 1.1);

    ctx.save();
    ctx.translate(ex, ey);

    // Photorealistic Employee Character standing alert at the front counter!
    ctx.save();
    ctx.translate(0, bob);
    const empImg = sprites.get('employeeStand');
    if (empImg && empImg.width && empImg.height) {
      const empH = Math.min(78, Math.max(58, (L.streetH - L.eaveY) * 0.72));
      const empW = empH * (empImg.width / empImg.height);
      const lean = isServing ? Math.sin(this.time * 12) * 0.06 + 0.05 : 0;
      ctx.rotate(lean);
      ctx.drawImage(empImg, -empW / 2, 2 - empH, empW, empH);
    } else {
      ctx.fillStyle = '#1e3a5f';
      ctx.beginPath(); ctx.roundRect(-16, -44, 32, 46, 8); ctx.fill();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-10, -36, 20, 34);
      ctx.fillStyle = '#d5a179';
      ctx.beginPath(); ctx.arc(0, -54, 11.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b91c1c';
      ctx.beginPath(); ctx.arc(0, -58, 12, Math.PI, Math.PI * 2); ctx.fill();
      ctx.fillRect(-12, -59, 25, 3.5);
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.arc(-4, -54, 1.3, 0, Math.PI * 2); ctx.arc(4, -54, 1.3, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#7c2d12'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, -50, 3, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
      const reach = isServing ? Math.sin(this.time * 14) * 5 + 8 : 0;
      ctx.strokeStyle = '#d5a179'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(18 + reach, -22 - (isServing ? 4 : 0)); ctx.stroke();
    }
    ctx.restore();

    // Name tag (clamped so it never clips off left edge)
    const empLabel = emp.name.slice(0, 9);
    const tagW = 46;
    const tagX = Math.max(-ex + 6, -tagW / 2);
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.beginPath(); ctx.roundRect(tagX, -13, tagW, 12, 4); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, empLabel, tagX + tagW / 2, -7, tagW - 6, 7.5, 6.2, 800);

    // Action bubble when employee serves exact order or alerts boss that an ordered variant is empty!
    if (state.employeeBubble) {
      const bTxt = state.employeeBubble.text;
      ctx.font = '800 8px -apple-system, sans-serif';
      const bw = Math.min(124, Math.max(72, ctx.measureText(bTxt).width + 14));
      const bh = 17;
      const minAbsX = L.lightSwitch.x + L.lightSwitch.w + 4;
      const maxAbsX = L.w - bw - 8;
      const absBx = Math.max(minAbsX, Math.min(maxAbsX, ex - bw * 0.35));
      const absBy = Math.max(L.eaveY + 5, ey - 84);
      const localBx = absBx - ex;
      const localBy = absBy - ey;
      ctx.fillStyle = isCalling ? 'rgba(254, 242, 242, 0.96)' : 'rgba(255, 251, 235, 0.96)';
      ctx.strokeStyle = isCalling ? '#dc2626' : '#16a34a'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(localBx, localBy, bw, bh, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isCalling ? '#b91c1c' : '#166534';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, bTxt, localBx + bw / 2, localBy + bh / 2 + 0.5, bw - 8, 8, 6.4, 800);
    }
    ctx.restore();
  }

  _drawMinimalBuyerBadge(ctx, L, customer, state) {
    const { w, streetH, eaveY, glassBtn, isLand } = L;
    const isSeatedWait = customer.visitPhase === 'waiting_seated' || customer.visitPhase === 'waiting_standing';
    const isPhoneOrder = !!customer.isHomeDelivery;
    const empStanding = !!(state?.save?.employee?.hired && !state?.employeeDelivery);
    const bw = isLand
      ? Math.min(205, Math.round(w * 0.25))
      : (isSeatedWait && empStanding ? Math.min(160, Math.round(w * 0.42)) : Math.min(176, Math.round(w * 0.49)));
    const bh = 46;
    // Keep Mas Rian's face on left (0.14*w) AND seated buyer on right (0.64*w) cleanly visible!
    const bx = isPhoneOrder
      ? Math.round((w - bw) * 0.52)
      : isSeatedWait
        ? (empStanding ? Math.min(w - bw - 8, Math.round(w * 0.23)) : Math.max(40, Math.round(w * 0.14)))
        : isLand
          ? Math.min(w - bw - 102, Math.max(customer.visualX * w + 30, w * 0.36))
          : Math.min(w - bw - 8, Math.max(w * 0.38, customer.visualX * w + 16));
    const minBy = isLand ? (eaveY + 6) : (eaveY + 28);
    const maxBy = Math.max(minBy, (isLand ? (streetH - bh - 4) : (glassBtn.y - bh - 4)));
    const by = Math.max(minBy, Math.min(maxBy, Math.round(eaveY + (streetH - eaveY - bh) * 0.42)));
    const econ = (state && state.getEconomy) ? state.getEconomy() : null;
    const readyCount = state?.stagedBoxes?.length || 0;

    // Artisan Luxury Order Ticket Card (smoked-ivory parchment with champagne-gold top ribbon & VIP Crown emblem!)
    const isVip = !!customer.isVipCritic;
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath(); ctx.roundRect(bx + 1, by + 3, bw, bh, 9); ctx.fill();
    ctx.fillStyle = isVip ? 'rgba(255, 250, 232, 0.98)' : (isPhoneOrder ? 'rgba(240, 253, 244, 0.98)' : 'rgba(253, 248, 238, 0.97)');
    ctx.strokeStyle = isVip ? '#d4a24c' : (isPhoneOrder ? '#16a34a' : (customer.isOjol ? customer.platform.badgeBg : 'rgba(180, 134, 62, 0.85)'));
    ctx.lineWidth = isVip ? 2.0 : 1.3;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 9); ctx.fill(); ctx.stroke();

    // Subtle luxury top accent rule inside order ticket
    ctx.fillStyle = isVip ? 'rgba(212, 162, 76, 0.24)' : 'rgba(120, 74, 34, 0.10)';
    ctx.beginPath(); ctx.roundRect(bx + 1.5, by + 1.5, bw - 3, 15, [7.5, 7.5, 2, 2]); ctx.fill();

    if (!isPhoneOrder) {
      ctx.fillStyle = isVip ? 'rgba(255, 250, 232, 0.98)' : 'rgba(253, 248, 238, 0.97)';
      if (isSeatedWait) {
        ctx.beginPath(); ctx.moveTo(bx + bw - 2, by + 16); ctx.lineTo(bx + bw + 6, by + 22); ctx.lineTo(bx + bw - 2, by + 28); ctx.closePath(); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(bx + 2, by + 16); ctx.lineTo(bx - 6, by + 22); ctx.lineTo(bx + 2, by + 28); ctx.closePath(); ctx.fill();
      }
    }

    const phaseTag = customer.visitPhase === 'waiting_seated' ? '☂️ ' : customer.visitPhase === 'collecting' ? '📦 ' : '';
    const qtyTxt = `${readyCount}/${customer.qtyWanted} dus`;
    if (isPhoneOrder) {
      ctx.fillStyle = '#15803d';
      ctx.beginPath(); ctx.roundRect(bx + 5, by + 3.2, bw - 56, 12.5, 4); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `🛵 Online (${customer.deliveryKm || 2.5}km • 0%)`, bx + 5 + (bw - 56) / 2, by + 9.6, bw - 62, 7.4, 5.6, 800);
      ctx.fillStyle = '#1c120b'; ctx.textAlign = 'right';
      this._drawFitText(ctx, qtyTxt, bx + bw - 6, by + 9.6, 46, 7.8, 5.8, 900);
    } else if (customer.isOjol) {
      const delivIdx = customer.platform.id === 'grab' ? 1 : customer.platform.id === 'shopeefood' ? 2 : 0;
      const brandName = (econ && econ.deliveryBrands && econ.deliveryBrands[delivIdx]) || customer.platform.brand;
      ctx.fillStyle = customer.platform.badgeBg;
      ctx.beginPath(); ctx.roundRect(bx + 5, by + 3.2, bw - 58, 12.5, 4); ctx.fill();
      ctx.fillStyle = customer.platform.badgeText;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `${phaseTag}${brandName}`, bx + 5 + (bw - 58) / 2, by + 9.6, bw - 64, 8.0, 6.0, 800);
      ctx.fillStyle = '#1c120b'; ctx.textAlign = 'right';
      this._drawFitText(ctx, qtyTxt, bx + bw - 6, by + 9.6, 48, 8.0, 6.0, 900);
    } else {
      const dispName = isVip
        ? `👑 VIP • ${customer.style.name}`
        : `${phaseTag}${customer.isRegular ? '★ ' : ''}${customer.style.name}`;
      ctx.fillStyle = isVip ? '#92400e' : (customer.isRegular ? '#9f1239' : '#3b1c0e'); ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, dispName, bx + 7, by + 9.4, bw - 82, 8.2, 6.0, 900);
      const ewalletLbl = (econ && econ.ewalletName) || 'DANA';
      ctx.fillStyle = customer.isQRIS ? '#0369a1' : '#15803d'; ctx.textAlign = 'right';
      this._drawFitText(ctx, `${customer.isQRIS ? ewalletLbl : 'Tunai'} • ${qtyTxt}`, bx + bw - 7, by + 9.4, 76, 7.4, 5.6, 800);
    }

    // NO REQUEST INGREDIENTS: Show exact Menu Name, Egg Count, Size & Menu Price (+Active Country Tax!)
    const items = customer.order?.items || [];
    const activeItem = items.find((it) => !it.fulfilled) || customer.order;
    const vatTag = econ && econ.vatRate > 0 ? `+${econ.vatLabel}` : '';
    const activePriceTxt = activeItem?.menuPriceIdr && state?.fmt ? state.fmt(activeItem.menuPriceIdr) : '';
    let mainOrderTxt = activeItem?.cupText || 'Martabak Biasa (🥚2T)';
    let subOrderTxt = activePriceTxt ? `${activePriceTxt}${vatTag ? ` ${vatTag}` : ''} • Original` : '✨ Racikan Original Gerobak';
    if (customer.qtyWanted > 1 && customer.order?.isSameSpec) {
      const eachEggs = activeItem?.eggCount || 2;
      const totPrice = activeItem?.menuPriceIdr && state?.fmt ? state.fmt(activeItem.menuPriceIdr * customer.qtyWanted) : '';
      mainOrderTxt = `${customer.qtyWanted}× ${activeItem?.menuName || activeItem?.tierName || 'Martabak'} (🥚${eachEggs}T)`;
      subOrderTxt = totPrice ? `${totPrice}${vatTag ? ` ${vatTag}` : ''} • ${customer.qtyWanted}P` : `💡 Bisa ${customer.qtyWanted}P (${customer.qtyWanted * eachEggs} Telur)`;
    } else if (customer.qtyWanted > 1) {
      mainOrderTxt = items.map((it) => `${it.fulfilled ? '✓' : ''}${(it.menuName || it.tierName || 'Reg').replace(/^Martabak\s+/i, '')} ${it.eggCount}T`).join(' + ');
      subOrderTxt = vatTag ? `Sesuai Menu • ${vatTag}` : '✨ Pesanan Sesuai Menu Gerobak';
    }
    ctx.fillStyle = '#0f172a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, mainOrderTxt, bx + bw / 2, by + 24.5, bw - 10, 8.8, 6.0, 900);

    ctx.fillStyle = '#92400e'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, subOrderTxt, bx + bw / 2, by + 37.5, bw - 10, 7.4, 5.6, 800);
    ctx.restore();
  }

  _drawSlidingRainGlass(ctx, L, state, particles) {
    const { w, streetH, eaveY, glassBtn } = L;
    const openRatio = state.glass.pos;
    const isIndoor = state.isIndoorVenue ? state.isIndoorVenue() : false;
    const isRain = state.isOutdoorPrecipitating ? state.isOutdoorPrecipitating() : state.isPrecipitating();
    const glassTop = eaveY + 1, glassH = streetH - glassTop;

    ctx.save();
    ctx.fillStyle = '#8b959f';
    ctx.fillRect(10, glassTop, w - 20, 3.5);
    ctx.fillRect(10, streetH - 4, w - 20, 4);

    const paneX = 10 + openRatio * (w * 0.72);
    const paneW = Math.max(0, w - 10 - paneX);
    if (paneW > 6) {
      const glassGrad = ctx.createLinearGradient(paneX, glassTop, paneX + paneW, streetH);
      glassGrad.addColorStop(0, isRain ? 'rgba(180, 212, 238, 0.24)' : 'rgba(215, 235, 252, 0.14)');
      glassGrad.addColorStop(0.5, isRain ? 'rgba(165, 200, 232, 0.14)' : 'rgba(255, 255, 255, 0.06)');
      glassGrad.addColorStop(1, isRain ? 'rgba(182, 214, 240, 0.24)' : 'rgba(205, 228, 248, 0.14)');
      ctx.fillStyle = glassGrad; ctx.fillRect(paneX, glassTop + 3, paneW, glassH - 7);
      if (!isIndoor) particles.drawGlassDroplets(ctx, paneX, glassTop + 3, paneW, glassH - 7);
      ctx.fillStyle = '#c2ccd6'; ctx.fillRect(paneX, glassTop + 2, 4, glassH - 5);
      const handleY = glassTop + glassH * 0.45;
      ctx.fillStyle = '#e2e9f0'; ctx.strokeStyle = '#384048'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(paneX + 8, handleY - 12, 6, 24, 3); ctx.fill(); ctx.stroke();
    }

    const hasCanopy = (state.save.upgrades.lampu_kipas || 1) >= 6;
    const needCloseWarn = isRain && !state.getActiveLocationObj().rainShield && !hasCanopy && state.glass.userTarget > 0.45;
    ctx.fillStyle = needCloseWarn ? 'rgba(185, 38, 28, 0.92)' : 'rgba(18, 26, 36, 0.82)';
    ctx.strokeStyle = needCloseWarn ? '#ffd54f' : 'rgba(180, 220, 255, 0.5)';
    ctx.lineWidth = needCloseWarn ? 1.8 : 1.1;
    ctx.beginPath(); ctx.roundRect(glassBtn.x, glassBtn.y, glassBtn.w, glassBtn.h, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = needCloseWarn ? '#fff5cc' : '#e0f2fe';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, `Kaca: ${state.getGlassLabel()}`, glassBtn.x + glassBtn.w / 2, glassBtn.y + glassBtn.h / 2 + 0.5, glassBtn.w - 8, 8.8, 6.8, 800);
    ctx.restore();
  }

  // ==================== 10 REAL PHOTOGRAPHIC INGREDIENT BASINS + STAND QRIS DANA ====================
  _drawStainlessCounterAndQris(ctx, L, state) {
    const { w, counterTop, trayZoneH, trays, qrisStand } = L;

    ctx.save();
    // Photorealistic Indonesian Teak Wood Gerobak Front Counter & Illuminated Glass Etalase!
    const woodImg = sprites.get('gerobakWoodFrame');
    if (woodImg && woodImg.width && woodImg.height) {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, counterTop, w, trayZoneH); ctx.clip();
      const tw = Math.max(180, Math.round(trayZoneH * 3.6));
      for (let wx = 0; wx < w; wx += tw) {
        ctx.drawImage(woodImg, wx, counterTop, tw + 1, trayZoneH);
      }
      ctx.fillStyle = 'rgba(18, 9, 4, 0.34)';
      ctx.fillRect(0, counterTop, w, trayZoneH);
      ctx.restore();
    } else {
      const shelfGrad = ctx.createLinearGradient(0, counterTop, 0, counterTop + trayZoneH);
      shelfGrad.addColorStop(0, '#4c2c16');
      shelfGrad.addColorStop(0.5, '#361f10');
      shelfGrad.addColorStop(1, '#1a0e07');
      ctx.fillStyle = shelfGrad;
      ctx.fillRect(0, counterTop, w, trayZoneH);
    }

    // Polished golden brass counter trim bar
    const railGrad = ctx.createLinearGradient(0, counterTop - 2, 0, counterTop + 5);
    railGrad.addColorStop(0, '#fef08a'); railGrad.addColorStop(0.45, '#d97706'); railGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = railGrad; ctx.fillRect(0, counterTop - 2, w, 5.5);

    // AUTHENTIC ILLUMINATED GLASS ETALASE DISPLAY CASE IN CENTER (between QRIS left & Tissue/Kerupuk right!)
    if (!trays.length && L.tissueBox) {
      const etX = qrisStand.x + qrisStand.w + 8;
      const etR = L.tissueBox.x - 8;
      const etW = etR - etX;
      const etY = counterTop + 5;
      const etH = Math.max(30, trayZoneH - 9);
      if (etW > 90) {
        ctx.save();
        // Warm illuminated recessed glass showcase cabinet
        const cabGrad = ctx.createLinearGradient(etX, etY, etX, etY + etH);
        cabGrad.addColorStop(0, 'rgba(58, 34, 16, 0.92)');
        cabGrad.addColorStop(0.4, 'rgba(32, 18, 10, 0.88)');
        cabGrad.addColorStop(1, 'rgba(18, 10, 6, 0.94)');
        ctx.fillStyle = cabGrad;
        ctx.strokeStyle = '#d97706';
        ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.roundRect(etX, etY, etW, etH, 6); ctx.fill(); ctx.stroke();

        // Warm overhead etalase LED light strip glow
        const ledGlow = ctx.createLinearGradient(etX, etY + 1, etX, etY + 14);
        ledGlow.addColorStop(0, 'rgba(254, 240, 138, 0.34)');
        ledGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = ledGlow;
        ctx.fillRect(etX + 2, etY + 1, etW - 4, 14);

        // Authentic Martabak Kaki Lima glass showcase items (real sprites inside the glass case!)
        const showcaseItems = [
          { key: 'tray_telur', show: (state.save.stock.eggs || 0) > 0 },
          { key: 'beefChunks', show: (state.save.stock.beef || 0) > 0 },
          { key: 'martabakGolden', show: true },
          { key: 'basin_daun_bawang', show: (state.save.stock.veggies || 0) > 0 },
          { key: 'basin_acar_timun', show: (state.save.stock.veggies || 0) > 0 }
        ];
        const slotW = (etW - 12) / showcaseItems.length;
        showcaseItems.forEach((it, idx) => {
          const spr = sprites.get(it.key);
          if (!spr || !it.show) return;
          const sx = etX + 6 + idx * slotW + slotW / 2;
          const sy = etY + etH * 0.54;
          this._drawFit(ctx, spr, sx, sy, slotW * 0.92, etH * 0.84);
        });

        // Subtle diagonal glass pane reflection sheen over the etalase!
        ctx.save();
        ctx.beginPath(); ctx.roundRect(etX + 1, etY + 1, etW - 2, etH - 2, 5); ctx.clip();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.beginPath();
        ctx.moveTo(etX + etW * 0.14, etY);
        ctx.lineTo(etX + etW * 0.30, etY);
        ctx.lineTo(etX + etW * 0.16, etY + etH);
        ctx.lineTo(etX + etW * 0.02, etY + etH);
        ctx.closePath(); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(etX + etW * 0.62, etY);
        ctx.lineTo(etX + etW * 0.72, etY);
        ctx.lineTo(etX + etW * 0.58, etY + etH);
        ctx.lineTo(etX + etW * 0.48, etY + etH);
        ctx.closePath(); ctx.fill();
        ctx.restore();

        // Crisp subtle brass corner rivets on glass frame
        ctx.fillStyle = '#fde68a';
        for (const [rx, ry] of [[etX + 4, etY + 4], [etX + etW - 4, etY + 4], [etX + 4, etY + etH - 4], [etX + etW - 4, etY + etH - 4]]) {
          ctx.beginPath(); ctx.arc(rx, ry, 1.3, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
    }

    const qImg = sprites.get('qrisStand');
    if (qImg) {
      ctx.save();
      if (state.qrisFlashTimer > 0.05) {
        ctx.fillStyle = `rgba(56, 189, 248, ${state.qrisFlashTimer * 0.45})`;
        ctx.beginPath(); ctx.roundRect(qrisStand.x - 3, qrisStand.y - 3, qrisStand.w + 6, qrisStand.h + 6, 6); ctx.fill();
      }
      this._drawFit(ctx, qImg, qrisStand.cx, qrisStand.cy, qrisStand.w + 2, qrisStand.h);
      ctx.restore();
    }

    // Photorealistic Tissue/Serbet (Lv.1) -> Glass Kerupuk Jar + Teak Tissue Box (Lv.2+) resting proudly on front counter ledge!
    const tisImg = sprites.get((state.save.upgrades.pernak_pernik || 1) >= 2 ? 'tissuePro' : 'tissueCloth');
    if (tisImg && L.tissueBox) {
      const tb = L.tissueBox;
      this._drawFit(ctx, tisImg, tb.x + tb.w / 2, tb.y + tb.h / 2, tb.w, tb.h);
    }

    const cup = state.mixingCup || {};
    const cb = state.cutBoard || {};
    const isPackingNow = cb.stage === 'sliced' || cb.stage === 'boxed';
    const packPulse = 0.65 + Math.sin(this.time * 7) * 0.35;

    // Row 2 dedicated "PACKING DUS" indicator label on left of Acar/Cuko/Kecap/Sambal!
    if (L.packRowTag) {
      const pt = L.packRowTag;
      ctx.save();
      ctx.fillStyle = isPackingNow ? 'rgba(180, 83, 9, 0.95)' : 'rgba(15, 23, 42, 0.88)';
      ctx.strokeStyle = isPackingNow ? `rgba(253, 224, 71, ${packPulse})` : 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = isPackingNow ? 1.8 : 1;
      ctx.beginPath(); ctx.roundRect(pt.x, pt.y, pt.w, pt.h, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isPackingNow ? '#fef08a' : '#fde68a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, '📦', pt.x + pt.w / 2, pt.y + pt.h * 0.32, pt.w - 4, 11, 8, 800);
      this._drawFitText(ctx, 'PACKING', pt.x + pt.w / 2, pt.y + pt.h * 0.62, pt.w - 4, 7.2, 5.2, 900);
      this._drawFitText(ctx, 'DUS', pt.x + pt.w / 2, pt.y + pt.h * 0.84, pt.w - 4, 7.0, 5.2, 800);
      ctx.restore();
    }

    for (const t of trays) {
      const inCup = (t.meatKey && cup.meatType === t.meatKey)
        || (t.id === 'bawang_goreng' && cup.hasFriedOnion)
        || (t.id === 'daun_bawang' && cup.hasScallion)
        || (t.id === 'cabai_rawit' && cup.hasChili)
        || (t.id === 'acar_timun' && cb.hasAcar)
        || (t.id === 'kecap_manis' && cb.hasKecap)
        || (t.id === 'sambal_cabai' && cb.hasSambal);
      const highlightPack = t.kind === 'box_side' && isPackingNow && !inCup;
      const inBatch = inCup;
      const stockAmt = state.save.stock[t.stockKey] || 0;

      ctx.save();
      ctx.fillStyle = '#24292e';
      ctx.beginPath(); ctx.roundRect(t.x - 1, t.y - 1, t.w + 2, t.h + 2, 7); ctx.fill();

      const rim = ctx.createLinearGradient(t.x, t.y, t.x, t.y + t.h);
      rim.addColorStop(0, '#eef4f8'); rim.addColorStop(0.5, '#a8b2bc'); rim.addColorStop(1, '#58616b');
      ctx.fillStyle = rim;
      ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 6.5); ctx.fill();

      const pad = 2.8, ix = t.x + pad, iy = t.y + pad, iw = t.w - pad * 2, ih = t.h - pad * 2 - 11;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(ix, iy, iw, ih, 4); ctx.clip();
      ctx.fillStyle = '#2b2824';
      ctx.fillRect(ix, iy, iw, ih);

      if (stockAmt > 0) {
        const bImg = sprites.get(t.basinSprite);
        if (bImg) {
          // Fill stainless basin with REAL photo food sprite!
          const sc = Math.max(iw / bImg.width, ih / bImg.height) * 1.06;
          const dw = bImg.width * sc, dh = bImg.height * sc;
          ctx.drawImage(bImg, ix + (iw - dw) / 2, iy + (ih - dh) / 2, dw, dh);
        }
      } else {
        ctx.fillStyle = 'rgba(255,90,90,0.8)';
        ctx.font = 'bold 8.5px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('HABIS', ix + iw / 2, iy + ih / 2);
      }

      // Realistic recessed stainless interior shadow
      const innerShadow = ctx.createLinearGradient(0, iy, 0, iy + 7);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0.48)'); innerShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = innerShadow; ctx.fillRect(ix, iy, iw, 7);
      ctx.restore();

      if (inBatch) {
        ctx.strokeStyle = 'rgba(92, 224, 120, 0.9)'; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 6.5); ctx.stroke();
      } else if (highlightPack) {
        ctx.strokeStyle = `rgba(253, 224, 71, ${packPulse})`; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.roundRect(t.x, t.y, t.w, t.h, 6.5); ctx.stroke();
      }

      ctx.fillStyle = 'rgba(18, 10, 8, 0.88)';
      ctx.beginPath(); ctx.roundRect(t.x + 2, t.y + t.h - 12, t.w - 4, 10.5, 3); ctx.fill();
      ctx.fillStyle = inBatch ? '#80f59b' : '#f7ead6';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, inBatch ? `✓${t.short}` : t.short, t.cx, t.y + t.h - 6.6, t.w - 6, Math.max(8, Math.min(9.4, t.w * 0.16)), 6.2, 700);
      ctx.restore();
    }
    ctx.restore();
  }

  // ==================== UPGRADABLE SIDE CART PROPS + CLEAN PLATE BUTTON ====================
  _drawSideCartProps(ctx, L, state) {
    const { oilBottles, walletBtn, cleanBtn, tissueBox } = L;
    const propLvl = state.save.upgrades.pernak_pernik || 1;

    ctx.save();
    const botImg = sprites.get(propLvl >= 2 ? 'bottlesPro' : 'bottles');
    if (botImg) {
      ctx.save();
      const bottleAreaH = Math.max(20, oilBottles.h - 17);
      const bcx = oilBottles.cx;
      const bcy = oilBottles.y + bottleAreaH * 0.5;
      if (state.oilDrizzleAnim > 0) {
        ctx.translate(bcx, bcy);
        ctx.rotate(Math.sin(state.oilDrizzleAnim * Math.PI) * 0.35);
        this._drawFit(ctx, botImg, 0, 0, oilBottles.w + 2, bottleAreaH);
      } else {
        this._drawFit(ctx, botImg, bcx, bcy, oilBottles.w + 2, bottleAreaH);
      }
      ctx.restore();
    }
    // Clean 1-Tap Siram Minyak action pill (removes duplicate % already shown in bottom Minyak card!)
    const oilLeft = state.save.stock.oil ?? 0;
    const oilPctSide = Math.round(state.save.wokOilPct ?? 82);
    const oilLow = oilLeft <= 5 || oilPctSide <= 22;
    ctx.fillStyle = oilLow ? 'rgba(153, 27, 27, 0.94)' : 'rgba(42, 24, 14, 0.94)';
    ctx.strokeStyle = oilLow ? '#fde047' : 'rgba(245, 158, 11, 0.72)';
    ctx.lineWidth = oilLow ? 1.5 : 1.1;
    ctx.beginPath(); ctx.roundRect(oilBottles.x + 1, oilBottles.y + oilBottles.h - 14, oilBottles.w - 2, 14, 4.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = oilLow ? '#fef08a' : '#fde68a';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, oilLow ? 'TUANG!' : 'Siram', oilBottles.cx, oilBottles.y + oilBottles.h - 6.8, oilBottles.w - 4, 7.2, 5.4, 900);

    // Dual Wallet / HP Icon (warm espresso & gold frame)
    const phoneId = state.save.phoneId;
    ctx.fillStyle = phoneId === 'hp_flagship' ? 'rgba(54, 28, 14, 0.95)' : 'rgba(34, 20, 13, 0.94)';
    ctx.strokeStyle = phoneId === 'hp_flagship' ? '#fbbf24' : 'rgba(56, 189, 248, 0.72)';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(walletBtn.x, walletBtn.y, walletBtn.w, walletBtn.h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ewalletLbl = (state.getEconomy && state.getEconomy().ewalletName) || 'DANA';
    this._drawFitText(ctx, ewalletLbl, walletBtn.x + walletBtn.w / 2, walletBtn.y + walletBtn.h * 0.34, walletBtn.w - 4, 7.6, 5.4, 900);
    ctx.fillStyle = '#86efac';
    this._drawFitText(ctx, 'Tunai', walletBtn.x + walletBtn.w / 2, walletBtn.y + walletBtn.h * 0.70, walletBtn.w - 4, 7.4, 5.8, 800);

    // Clean Griddle Hygiene Button (warm espresso & teal frame)
    const hyg = Math.round(state.save.hygiene);
    const dirty = hyg < 45;
    ctx.fillStyle = dirty ? 'rgba(127, 29, 29, 0.94)' : 'rgba(34, 20, 13, 0.94)';
    ctx.strokeStyle = dirty ? '#fde047' : 'rgba(94, 234, 212, 0.65)';
    ctx.lineWidth = dirty ? 1.8 : 1.1;
    ctx.beginPath(); ctx.roundRect(cleanBtn.x, cleanBtn.y, cleanBtn.w, cleanBtn.h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dirty ? '#fef08a' : '#99f6e4';
    ctx.font = '800 9px sans-serif';
    ctx.fillText('🧹', cleanBtn.x + cleanBtn.w / 2, cleanBtn.y + cleanBtn.h * 0.34);
    this._drawFitText(ctx, `${hyg}%`, cleanBtn.x + cleanBtn.w / 2, cleanBtn.y + cleanBtn.h * 0.74, cleanBtn.w - 4, 7.4, 5.8, 800);

    ctx.restore();
  }

  // Tombol api Mati + Level 1–6 tepat di bawah gambar Kompor Gas Mawar (Desain Gunmetal-Brass LED Berkelas!)
  _drawFlameButtons(ctx, L, state) {
    const { flameBtns } = L;
    ctx.save();
    for (const btn of flameBtns) {
      const active = state.griddle.flameLevel === btn.level;
      const bg = ctx.createLinearGradient(btn.x, btn.y, btn.x, btn.y + btn.h);
      if (active) {
        bg.addColorStop(0, btn.color);
        bg.addColorStop(1, '#1c110c');
      } else {
        bg.addColorStop(0, 'rgba(34, 22, 16, 0.96)');
        bg.addColorStop(1, 'rgba(16, 10, 7, 0.98)');
      }
      ctx.fillStyle = bg;
      ctx.strokeStyle = active ? '#f5dfb0' : 'rgba(212, 162, 76, 0.28)';
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6); ctx.fill(); ctx.stroke();
      // Subtle glowing LED bar at bottom of active flame button
      if (active && btn.level > 0) {
        ctx.fillStyle = btn.level >= 5 ? '#fb923c' : '#38bdf8';
        ctx.beginPath(); ctx.roundRect(btn.x + 4, btn.y + btn.h - 3.2, btn.w - 8, 2, 1); ctx.fill();
      }
      ctx.fillStyle = active ? '#fffbeb' : '#d6c5b3';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const lbl = btn.level === 0 ? 'Mati' : `🔥${btn.short}`;
      this._drawFitText(ctx, lbl, btn.x + btn.w / 2, btn.y + btn.h / 2 - (active && btn.level > 0 ? 0.6 : 0), btn.w - 4, 8.6, 6.2, 900);
    }
    ctx.restore();
  }

  _drawWorkbenchBackdrop(ctx, L) {
    const { w, workTop, workH } = L;
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, workTop, 0, workTop + workH);
    bgGrad.addColorStop(0, '#23150e'); bgGrad.addColorStop(0.65, '#150d09'); bgGrad.addColorStop(1, '#0b0705');
    ctx.fillStyle = bgGrad; ctx.fillRect(0, workTop, w, workH);
    ctx.restore();
  }

  // ==================== REALISTIS ANIMASI API ASLI KELUAR MELINGKAR DARI RING KOMPOR GAS MAWAR! ====================
  _drawKomporMawarBurner(ctx, rect, state) {
    const fl = state.griddle.flameLevel || 0;
    const hasGas = (state.save.lpgPercent || 0) > 0;
    const lit = fl > 0 && hasGas;
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.52;
    const bSize = Math.min(rect.w * 0.86, rect.h * 1.06);
    const br = bSize * 0.44;

    ctx.save();
    ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8); ctx.clip();
    ctx.fillStyle = '#090706';
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    // 1. Cast-iron Kompor Gas Mawar burner grate sprite!
    const burnerSpr = sprites.get('stoveBurnerGrate');
    if (burnerSpr && burnerSpr.width && burnerSpr.height) {
      this._drawFit(ctx, burnerSpr, cx, cy, bSize, bSize);
    } else {
      ctx.strokeStyle = '#3f3f46'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, br, 0, Math.PI * 2); ctx.stroke();
    }

    if (lit) {
      // 2. Radiant circular stove heat halo matching Flame Level 1..6!
      const halo = ctx.createRadialGradient(cx, cy, br * 0.10, cx, cy, br * (0.85 + fl * 0.12));
      if (fl >= 5) {
        halo.addColorStop(0, 'rgba(224, 242, 254, 0.46)');
        halo.addColorStop(0.45, 'rgba(56, 189, 248, 0.42)');
        halo.addColorStop(0.75, 'rgba(249, 115, 22, 0.34)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else if (fl >= 3) {
        halo.addColorStop(0, 'rgba(186, 230, 253, 0.38)');
        halo.addColorStop(0.58, 'rgba(56, 189, 248, 0.30)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      } else {
        halo.addColorStop(0, 'rgba(125, 211, 252, 0.30)');
        halo.addColorStop(0.65, 'rgba(14, 165, 233, 0.16)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
      }
      ctx.fillStyle = halo;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

      // 3. Authentic Radial Gas Jets shooting directly out of the 3 concentric cast-iron burner rings!
      const drawFlameRing = (ports, radiusFrac, jetLenBase, orangeTips) => {
        const ringR = br * radiusFrac;
        for (let i = 0; i < ports; i++) {
          const ang = (i / ports) * Math.PI * 2 + Math.sin(this.time * 16 + i * 1.9) * 0.04;
          const flicker = 0.78 + 0.34 * Math.sin(this.time * (22 + (i % 5) * 3.5) + i * 2.1);
          const len = jetLenBase * flicker;
          const x0 = cx + Math.cos(ang) * ringR;
          const y0 = cy + Math.sin(ang) * ringR;
          const x1 = cx + Math.cos(ang) * (ringR + len);
          const y1 = cy + Math.sin(ang) * (ringR + len);
          const perpX = -Math.sin(ang) * (1.5 + fl * 0.22);
          const perpY = Math.cos(ang) * (1.5 + fl * 0.22);

          // Dancing orange-gold flame tip at high pressure (Flame 4-6)!
          if (orangeTips) {
            const ox = cx + Math.cos(ang) * (ringR + len * 1.32);
            const oy = cy + Math.sin(ang) * (ringR + len * 1.32);
            ctx.fillStyle = fl >= 6 ? 'rgba(251, 146, 60, 0.88)' : 'rgba(253, 186, 116, 0.65)';
            ctx.beginPath();
            ctx.moveTo(x0 + perpX * 0.9, y0 + perpY * 0.9);
            ctx.lineTo(ox, oy);
            ctx.lineTo(x0 - perpX * 0.9, y0 - perpY * 0.9);
            ctx.closePath();
            ctx.fill();
          }

          // Electric-blue gas jet tongue!
          ctx.fillStyle = 'rgba(56, 189, 248, 0.94)';
          ctx.beginPath();
          ctx.moveTo(x0 + perpX, y0 + perpY);
          ctx.lineTo(x1, y1);
          ctx.lineTo(x0 - perpX, y0 - perpY);
          ctx.closePath();
          ctx.fill();

          // White-cyan hot ignition port core
          ctx.fillStyle = 'rgba(240, 249, 255, 0.96)';
          ctx.beginPath();
          ctx.arc(x0 + Math.cos(ang) * 1.2, y0 + Math.sin(ang) * 1.2, 1.15, 0, Math.PI * 2);
          ctx.fill();
        }
      };

      // Ring 1 (Inner Ring: active Lv 1..6)
      drawFlameRing(10, 0.22, br * (0.14 + fl * 0.03), false);
      // Ring 2 (Middle Ring: active Lv 2..6)
      if (fl >= 2) drawFlameRing(16, 0.48, br * (0.15 + (fl - 1) * 0.042), fl >= 5);
      // Ring 3 (Outer Semawar Crown: active Lv 4..6!)
      if (fl >= 4) drawFlameRing(22, 0.74, br * (0.18 + (fl - 3) * 0.065), fl >= 5);
    }

    // Crisp micro-label in bottom corner of Kompor Mawar
    const tagTxt = !hasGas ? '⚠️ LPG HABIS' : lit ? `API ${fl} • ${Math.round(state.griddle.temp)}°C` : 'Kompor MATI';
    ctx.fillStyle = !hasGas ? 'rgba(153, 27, 27, 0.92)' : 'rgba(12, 8, 6, 0.78)';
    ctx.beginPath(); ctx.roundRect(rect.x + 3, rect.y + rect.h - 13, Math.min(rect.w - 6, 86), 11, 3.5); ctx.fill();
    ctx.fillStyle = !hasGas ? '#fecaca' : fl >= 5 ? '#fdba74' : lit ? '#7dd3fc' : '#cbd5e1';
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, tagTxt, rect.x + 6, rect.y + rect.h - 7.3, Math.min(rect.w - 12, 80), 7.4, 5.6, 900);

    ctx.restore();
    ctx.strokeStyle = fl >= 5 ? '#f97316' : lit ? '#38bdf8' : 'rgba(217, 169, 98, 0.36)';
    ctx.lineWidth = lit ? 1.6 : 1.2;
    ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 8); ctx.stroke();
  }

  _drawStoveBayAndLpg(ctx, L, state) {
    const { lpgTank, oilTank, burnerFlameZone } = L;
    ctx.save();

    // 1. Authentic Circular Kompor Gas Mawar Burner with live 3-ring flame animation!
    this._drawKomporMawarBurner(ctx, burnerFlameZone, state);

    // 2. LPG Tank Gauge Card (real lpgMelon / lpgBright sprite)
    const pct = Math.round(state.save.lpgPercent), isUpgraded = (state.save.upgrades.lpg_tank || 1) >= 3, isLow = pct <= 20;
    ctx.fillStyle = 'rgba(18, 16, 14, 0.94)';
    ctx.strokeStyle = isLow ? '#ff5252' : (isUpgraded ? '#f472b6' : '#4ade80');
    ctx.lineWidth = isLow ? 2 : 1.3;
    ctx.beginPath(); ctx.roundRect(lpgTank.x, lpgTank.y, lpgTank.w, lpgTank.h, 8); ctx.fill(); ctx.stroke();

    const lpgImgW = Math.min(26, Math.round(lpgTank.w * 0.30));
    const lpgImg = sprites.get(isUpgraded ? 'lpgBright' : 'lpgMelon');
    if (lpgImg) this._drawFit(ctx, lpgImg, lpgTank.x + 2 + lpgImgW / 2, lpgTank.y + lpgTank.h / 2, lpgImgW, lpgTank.h - 4);

    const tx = lpgTank.x + lpgImgW + 3, tw = Math.max(20, lpgTank.w - lpgImgW - 6);
    ctx.fillStyle = isLow ? '#ff8a80' : '#dcfce7'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, `LPG ${pct}%`, tx, lpgTank.y + lpgTank.h * 0.24, tw, 8.4, 5.8, 800);
    const barY = Math.round(lpgTank.y + lpgTank.h * 0.48);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(tx, barY, tw, 5, 2.5); ctx.fill();
    ctx.fillStyle = pct > 35 ? '#4ade80' : pct > 15 ? '#facc15' : '#ef4444';
    ctx.beginPath(); ctx.roundRect(tx, barY, Math.max(2, tw * (pct / 100)), 5, 2.5); ctx.fill();
    ctx.fillStyle = isLow ? '#fde047' : '#a7f3d0';
    this._drawFitText(ctx, pct <= 25 && state.save.stock.lpg > 0 ? 'Ganti!' : `Stok:${state.save.stock.lpg}`, tx, lpgTank.y + lpgTank.h * 0.78, tw, 7.8, 5.6, 700);

    // 3. Dedicated Minyak Goreng Gauge Card (real bottles sprite — tap to pour fresh oil!)
    if (oilTank) {
      const oPct = Math.max(0, Math.min(100, Math.round(state.save.wokOilPct ?? 82)));
      const oStock = state.save.stock.oil ?? 0;
      const oLow = oPct <= 22 || oStock <= 4;
      ctx.fillStyle = 'rgba(24, 16, 10, 0.95)';
      ctx.strokeStyle = oLow ? '#ef4444' : '#f59e0b';
      ctx.lineWidth = oLow ? 2 : 1.3;
      ctx.beginPath(); ctx.roundRect(oilTank.x, oilTank.y, oilTank.w, oilTank.h, 8); ctx.fill(); ctx.stroke();

      const botW = Math.min(22, Math.round(oilTank.w * 0.27));
      const botSpr = sprites.get((state.save.upgrades.pernak_pernik || 1) >= 2 ? 'bottlesPro' : 'bottles');
      if (botSpr) this._drawFit(ctx, botSpr, oilTank.x + 2 + botW / 2, oilTank.y + oilTank.h / 2, botW, oilTank.h - 5);

      const ox = oilTank.x + botW + 3, ow = Math.max(20, oilTank.w - botW - 6);
      ctx.fillStyle = oLow ? '#fca5a5' : '#fef3c7'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `Minyak ${oPct}%`, ox, oilTank.y + oilTank.h * 0.24, ow, 8.2, 5.6, 800);
      const oBarY = Math.round(oilTank.y + oilTank.h * 0.48);
      ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(ox, oBarY, ow, 5, 2.5); ctx.fill();
      ctx.fillStyle = oPct > 40 ? '#fbbf24' : oPct > 20 ? '#fb923c' : '#ef4444';
      ctx.beginPath(); ctx.roundRect(ox, oBarY, Math.max(2, ow * (oPct / 100)), 5, 2.5); ctx.fill();
      ctx.fillStyle = oLow ? '#fde047' : '#fde68a';
      const subLbl = oStock <= 0 ? 'Beli!' : oPct <= 30 ? 'Tuang!' : `Stok:${oStock}`;
      this._drawFitText(ctx, subLbl, ox, oilTank.y + oilTank.h * 0.78, ow, 7.6, 5.6, 700);
    }
    ctx.restore();
  }

  // ==================== BRAND-NEW TEAK WOOD GEROBAK MARTABAK WORKBENCH (1 GIANT ROUND WOK!) ====================
  _drawHotAluminumTable(ctx, L, state, hands) {
    const { plate } = L;
    const temp = state.griddle.temp;
    const heatRatio = Math.max(0, Math.min(1, (temp - 28) / 100));

    ctx.save();
    // Warm polished Indonesian Teak Wood Gerobak Martabak Workbench (fast border halo, ZERO full-table shadowBlur!)
    if (heatRatio > 0.25) {
      ctx.strokeStyle = `rgba(245, 158, 11, ${heatRatio * 0.45})`;
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.roundRect(plate.x - 1, plate.y - 1, plate.w + 2, plate.h + 2, 13); ctx.stroke();
    }
    const frameGrad = ctx.createLinearGradient(plate.x, plate.y, plate.x, plate.y + plate.h);
    frameGrad.addColorStop(0, '#784421');
    frameGrad.addColorStop(0.5, '#593016');
    frameGrad.addColorStop(1, '#3b1e0c');
    // Warm teak wood frame for outer Gerobak Martabak counter
    ctx.fillStyle = frameGrad;
    ctx.beginPath(); ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 12); ctx.fill();

    ctx.save();
    ctx.beginPath(); ctx.roundRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6, 9); ctx.clip();
    // Photorealistic Oiled Indonesian Teak Wood Gerobak Counter Deck (aspect-locked cover, ZERO stretching!)
    const woodDeck = sprites.get('gerobakWoodFrame');
    if (woodDeck && woodDeck.width && woodDeck.height) {
      this._drawCover(ctx, woodDeck, plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
      ctx.fillStyle = 'rgba(20, 10, 5, 0.42)';
      ctx.fillRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    } else {
      const deckGrad = ctx.createLinearGradient(plate.x, plate.y, plate.x + plate.w, plate.y + plate.h);
      deckGrad.addColorStop(0, '#4a2b17');
      deckGrad.addColorStop(0.5, '#351e10');
      deckGrad.addColorStop(1, '#241309');
      ctx.fillStyle = deckGrad;
      ctx.fillRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    }

    // ==================== PHOTOREALISTIC BRUSHED STAINLESS TALENAN SENG ====================
    const zd = L.zincDeck;
    if (zd) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(zd.x, zd.y, zd.w, zd.h, 9); ctx.clip();
      const zImg = sprites.get('gerobakStainlessDeck') || sprites.get('zincPlate');
      if (zImg) {
        this._drawCover(ctx, zImg, zd.x, zd.y, zd.w, zd.h);
      } else {
        const zg = ctx.createLinearGradient(zd.x, zd.y, zd.x + zd.w, zd.y + zd.h);
        zg.addColorStop(0, '#cbd5e1'); zg.addColorStop(0.5, '#94a3b8'); zg.addColorStop(1, '#64748b');
        ctx.fillStyle = zg; ctx.fillRect(zd.x, zd.y, zd.w, zd.h);
      }
      // Realistic glossy hammered galvanized zinc sheen!
      const sheen = ctx.createLinearGradient(zd.x, zd.y, zd.x + zd.w * 0.85, zd.y + zd.h);
      sheen.addColorStop(0, 'rgba(255, 255, 255, 0.24)');
      sheen.addColorStop(0.45, 'rgba(226, 232, 240, 0.06)');
      sheen.addColorStop(0.7, 'rgba(255, 255, 255, 0.16)');
      sheen.addColorStop(1, 'rgba(15, 23, 42, 0.18)');
      ctx.fillStyle = sheen;
      ctx.fillRect(zd.x, zd.y, zd.w, zd.h);
      ctx.restore();
      ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.roundRect(zd.x, zd.y, zd.w, zd.h, 9); ctx.stroke();
      // 4 stainless corner rivets on the middle Talenan Seng!
      ctx.fillStyle = '#475569';
      for (const [rx, ry] of [[zd.x + 6, zd.y + 6], [zd.x + zd.w - 6, zd.y + 6], [zd.x + 6, zd.y + zd.h - 6], [zd.x + zd.w - 6, zd.y + zd.h - 6]]) {
        ctx.beginPath(); ctx.arc(rx, ry, 2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Recessed heat-shield mat under the RIGHT Giant Black Wok!
    const wz = L.wokZone;
    const matGrad = ctx.createRadialGradient(wz.cx, wz.cy, 8, wz.cx, wz.cy, Math.max(wz.w, wz.h) * 0.62);
    matGrad.addColorStop(0, heatRatio > 0.35 ? 'rgba(251, 146, 60, 0.32)' : 'rgba(148, 163, 184, 0.18)');
    matGrad.addColorStop(0.7, 'rgba(15, 23, 42, 0.50)');
    matGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = matGrad;
    ctx.fillRect(wz.x - 4, wz.y - 4, wz.w + 8, wz.h + 8);

    // Subtle dark oil patina if hygiene drops
    if (state.save.hygiene < 75) {
      const dirtAlpha = Math.min(0.42, ((75 - state.save.hygiene) / 75) * 0.42);
      ctx.fillStyle = `rgba(22, 10, 4, ${dirtAlpha})`;
      ctx.fillRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    }
    if (state.cartLightOn) {
      const lampSpot = ctx.createRadialGradient(plate.x + plate.w * 0.52, plate.y + plate.h * 0.36, 16, plate.x + plate.w * 0.52, plate.y + plate.h * 0.42, plate.w * 0.65);
      lampSpot.addColorStop(0, 'rgba(254, 240, 178, 0.20)'); lampSpot.addColorStop(1, 'rgba(10, 8, 6, 0.16)');
      ctx.fillStyle = lampSpot; ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
    }
    ctx.restore();

    // Golden-brass protective rim around the Gerobak Martabak counter
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(plate.x + 1.5, plate.y + 1.5, plate.w - 3, plate.h - 3, 11); ctx.stroke();

    // Single Merged Status Header inside Plate: LEFT = Open + Streak/Profit | CENTER = Order Ticket | RIGHT = Wok Temp!
    const stb = L.storeToggleBtn;
    if (stb) {
      const netProfit = state.getShiftNetProfit ? state.getShiftNetProfit() : 0;
      const streak = state.craftStreak || 0;
      const openTxt = state.closingQueueMode
        ? '⏳ Antrean'
        : (!state.storeOpen
          ? '⏸️ Jeda'
          : streak >= 2
            ? `★×${streak} • ${state.fmtHud ? state.fmtHud(netProfit) : ''}`
            : netProfit !== 0
              ? `📈 ${netProfit > 0 ? '+' : ''}${state.fmtHud ? state.fmtHud(netProfit) : ''}`
              : `🟢 ${state.shiftOpenClock || state.getClockText()}`);
      ctx.fillStyle = state.closingQueueMode
        ? 'rgba(124, 45, 18, 0.94)'
        : (!state.storeOpen
          ? 'rgba(92, 42, 14, 0.94)'
          : streak >= 2 ? 'rgba(104, 62, 16, 0.95)' : 'rgba(16, 28, 22, 0.94)');
      ctx.strokeStyle = streak >= 2
        ? '#e8c47a'
        : (state.closingQueueMode ? '#fdba74' : (!state.storeOpen ? '#d4a24c' : 'rgba(74, 222, 128, 0.55)'));
      ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.roundRect(stb.x, stb.y, stb.w, stb.h, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = streak >= 2 ? '#fef08a' : (netProfit < 0 ? '#fca5a5' : '#dcfce7');
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, openTxt, stb.x + stb.w / 2, stb.y + stb.h / 2 + 0.3, stb.w - 6, 8.0, 5.6, 800);
    }

    const tpr = L.tempPillRect;
    if (tpr) {
      const isHot = temp >= 115, isCold = temp < 85;
      ctx.fillStyle = isHot ? '#b91c1c' : isCold ? '#1e3a5f' : '#92400e';
      ctx.strokeStyle = isHot ? '#fcd34d' : isCold ? '#7dd3fc' : '#fdba74';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(tpr.x, tpr.y, tpr.w, tpr.h, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `${Math.round(temp)}°C`, tpr.x + tpr.w / 2, tpr.y + tpr.h / 2 + 0.3, tpr.w - 6, 8.4, 6.2, 900);
    }

    // 1. MERGED TOP STRIP: Live Made-to-Order Ticket Bar
    this._drawRoujiamoDisplayRack(ctx, L, state);

    // 2. WORKSTATIONS (Zero-Waste Ergonomic Flow: Left Auto-Prep -> Center Cut & Dus -> Right Giant Wok!)
    this._drawDoughStation(ctx, L.doughZone, state);
    this._drawBlackFlatMartabakWok(ctx, L, state, hands);
    this._drawMixingCupStation(ctx, L.cupZone, state);
    this._drawCutBoardStation(ctx, L.cutZone, state, hands);
    this._drawMartabakBoxStack(ctx, L.boxZone, state);
    this._drawPlateBtn(ctx, L.trashBtn, '🗑️ Buang', false, true);
    ctx.restore();
  }

  // LIVE MADE-TO-ORDER TICKET BAR + MULTITASK PREP + HOLD-UNTIL-COMPLETE BANNER!
  _drawRoujiamoDisplayRack(ctx, L, state) {
    const rack = L.displayRack;
    const front = state.getFrontCustomer();
    const cb = state.cutBoard || {};
    const slot = (state.wokSlots && state.wokSlots[0]) || {};
    const cup = state.mixingCup || {};
    const stagedCount = state.stagedBoxes?.length || 0;
    const cbBoxes = cb.stage === 'boxed' ? Math.max(1, cb.splitCount || 1) : 0;
    const totalReady = stagedCount + cbBoxes;
    const allCompleteReady = !!(front && totalReady >= front.qtyWanted && (stagedCount >= front.qtyWanted || cb.stage === 'boxed'));
    const needStagePartial = !!(front && cb.stage === 'boxed' && totalReady < front.qtyWanted);
    const pulse = 0.65 + Math.sin(this.time * 7.5) * 0.35;

    ctx.save();
    ctx.fillStyle = allCompleteReady
      ? 'rgba(21, 128, 61, 0.96)'
      : needStagePartial
        ? 'rgba(180, 83, 9, 0.94)'
        : front
          ? 'rgba(15, 23, 42, 0.92)'
          : 'rgba(30, 41, 59, 0.80)';
    ctx.strokeStyle = allCompleteReady
      ? `rgba(134, 239, 172, ${pulse})`
      : needStagePartial
        ? `rgba(253, 224, 71, ${pulse})`
        : front ? 'rgba(251, 191, 36, 0.72)' : 'rgba(148, 163, 184, 0.42)';
    ctx.lineWidth = (allCompleteReady || needStagePartial) ? 2.2 : 1.3;
    ctx.beginPath(); ctx.roundRect(rack.x, rack.y, rack.w, rack.h, 6); ctx.fill(); ctx.stroke();

    if (allCompleteReady) {
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(
        ctx,
        `📦 SEMUA SIAP (${Math.min(totalReady, front.qtyWanted)}/${front.qtyWanted} DUS) — KETUK SERAHKAN KE ${front.style.name.toUpperCase()}!`,
        rack.cx, rack.cy + 0.5, rack.w - 10, 8.6, 6.0, 900
      );
      ctx.restore();
      return;
    }

    if (needStagePartial) {
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(
        ctx,
        `📦 Ketuk Simpan Dus (${totalReady}/${front.qtyWanted}) • Lanjut masak ${front.qtyWanted - totalReady} dus lagi!`,
        rack.cx, rack.cy + 0.5, rack.w - 10, 8.2, 5.8, 900
      );
      ctx.restore();
      return;
    }

    if (!front || !front.order) {
      const stoveOff = (state.griddle?.flameLevel || 0) === 0 && (state.griddle?.temp || 32) < 85;
      const onlineOn = !!state.save.onlineSellingEnabled;
      const quietMsg = stoveOff
        ? '🔥 Kompor masih MATI — tekan Api 1–6 di bawah kompor untuk panaskan wajan!'
        : !onlineOn
          ? '🌙 Lapak sedang sepi... ketuk 📱 OFF di atas untuk aktifkan Jual Online!'
          : '📱 Jual Online AKTIF • Menunggu pembeli mampir atau pesanan Online masuk...';
      ctx.fillStyle = stoveOff ? '#fde047' : '#cbd5e1';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, quietMsg, rack.cx, rack.cy + 0.5, rack.w - 10, 7.9, 5.6, 800);
      ctx.restore();
      return;
    }

    const isPackingPhase = cb.stage === 'sliced' || cb.stage === 'boxed';
    const wokBusy = ['filled', 'frying1', 'frying2'].includes(slot.stage);
    const nextPrep = wokBusy && !isPackingPhase && state.getNextPrepTarget ? state.getNextPrepTarget() : null;
    const items = front.order?.items || [front.order];

    // NO REQUEST INGREDIENTS: Show super-clean per-portion Egg Tier chips (Reguler 2T, Spesial 3T, Istimewa 4T, Jumbo 5T)!
    const chips = [];
    if (isPackingPhase) {
      chips.push({ label: '🥒Acar', done: !!cb.hasAcar });
      chips.push({ label: '🍯Kecap', done: !!cb.hasKecap });
      chips.push({ label: '🌶️Sambal', done: !!cb.hasSambal });
    } else if (nextPrep && wokBusy && nextPrep.isNextCustomer) {
      const nItems = nextPrep.customer.order?.items || [nextPrep.item];
      nItems.forEach((it, idx) => {
        chips.push({
          label: nItems.length > 1 ? `#${idx + 1} ${it.tierName || 'Reg'} ${it.eggCount}T` : `🥚${it.eggCount}T ${it.tierName || 'Reguler'}`,
          done: !!it.fulfilled
        });
      });
    } else if (items.length === 1) {
      const it = items[0];
      const curEggs = (cup.chickenEggs || 0) + (cup.duckEggs || 0);
      const cookedOnBoard = cb.stage === 'cooked';
      chips.push({ label: `🥚${it.eggCount}T ${it.tierName || 'Reguler'}`, done: curEggs >= (it.eggCount || 2) || wokBusy || cookedOnBoard });
      chips.push({ label: '🥩 Sapi Original', done: cup.meatType === 'beef' || wokBusy || cookedOnBoard });
    } else {
      items.forEach((it, idx) => {
        chips.push({
          label: `#${idx + 1} ${it.tierName || 'Reg'} ${it.eggCount}T`,
          done: !!it.fulfilled
        });
      });
    }

    const hdrW = L.isLand ? Math.min(136, Math.round(rack.w * 0.20)) : Math.min(Math.round(rack.w * 0.34), 98);
    ctx.fillStyle = isPackingPhase ? '#86efac' : (nextPrep?.isNextCustomer ? '#7dd3fc' : '#fde047');
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    const nameMax = L.isLand ? 14 : 8;
    const hdrTxt = isPackingPhase
      ? `📦 Tambah Ori:`
      : nextPrep && wokBusy && nextPrep.isNextCustomer
        ? `➡️ ${nextPrep.customer.style.name.slice(0, nameMax)}:`
        : `📋 ${front.style.name.slice(0, nameMax)} (${stagedCount}/${front.qtyWanted})`;
    this._drawFitText(ctx, hdrTxt, rack.x + 5, rack.cy + 0.5, hdrW - 6, 7.6, 5.4, 900);

    const areaX = rack.x + hdrW + 2;
    const areaW = rack.w - hdrW - 6;
    const gap = 3;
    const chipW = Math.max(24, (areaW - gap * (chips.length - 1)) / chips.length);
    const chipH = rack.h - 6;
    const chipY = rack.y + 3;
    for (let i = 0; i < chips.length; i++) {
      const ch = chips[i];
      const cx = areaX + i * (chipW + gap);
      ctx.fillStyle = ch.done ? 'rgba(21, 128, 61, 0.94)' : 'rgba(51, 65, 85, 0.92)';
      ctx.strokeStyle = ch.done ? '#86efac' : 'rgba(251, 191, 36, 0.50)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.roundRect(cx, chipY, chipW, chipH, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = ch.done ? '#dcfce7' : '#fef3c7';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, ch.done ? `✓${ch.label}` : ch.label, cx + chipW / 2, chipY + chipH / 2 + 0.4, chipW - 4, 7.4, 5.2, 800);
    }
    ctx.restore();
  }

  _drawPlateBtn(ctx, rect, label, pulseGlow = false, isDanger = false) {
    ctx.save();
    ctx.fillStyle = isDanger ? 'rgba(65, 22, 18, 0.90)' : (pulseGlow ? 'rgba(195, 48, 22, 0.95)' : 'rgba(22, 30, 46, 0.92)');
    ctx.strokeStyle = pulseGlow ? '#fde047' : (isDanger ? 'rgba(255, 130, 120, 0.50)' : 'rgba(251, 191, 36, 0.48)');
    ctx.lineWidth = pulseGlow ? 1.8 : 1.1;
    ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDanger ? '#ffc7c2' : '#fff5e0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5, rect.w - 4, 8.2, 5.6, 800);
    ctx.restore();
  }

  // ==================== RIGHT ZONE: 1 GIANT ROUND BLACK IRON FLAT MARTABAK WOK + SMOOTH 60FPS FOLDING! ====================
  _drawBlackFlatMartabakWok(ctx, L, state, hands) {
    const wz = L.wokZone;
    const slot = (state.wokSlots && state.wokSlots[0]) || { stage: 'empty' };
    const temp = state.griddle.temp;
    const isHot = temp >= 105;
    const burnLimit = state.getWokBurnLimit ? state.getWokBurnLimit(slot) : 136;
    const tier = getMartabakEggTier(slot.chickenEggs || 0, slot.duckEggs || 0);

    const doughReady = state.doughWork?.stage === 'ready';
    const cupReady = (state.mixingCup?.whiskProgress || 0) >= 95 && !!state.mixingCup?.meatType;
    const isTargetEmpty = slot.stage === 'empty' && doughReady;
    const isTargetSkin = slot.stage === 'skin' && cupReady;
    const isFlipReady = slot.stage === 'frying1' && slot.side1Cook >= 78;
    const isLiftReady = slot.stage === 'frying2' && slot.side2Cook >= 78;
    const isBurnDanger = (slot.stage === 'frying1' && slot.side1Cook >= burnLimit - 20)
      || (slot.stage === 'frying2' && slot.side2Cook >= burnLimit - 20);
    const pulse = 0.62 + Math.sin(this.time * 7.5) * 0.38;

    const cx = wz.cx;
    const topPad = L.isLand ? 13 : 15;
    const availH = Math.max(36, wz.h - topPad - 2);
    const cy = wz.y + topPad + availH * 0.5;
    // TRUE ROUND cast-iron wok pan (rx === ry, ZERO squished oval distortion!)
    const r = Math.max(18, Math.min(availH * 0.45, (wz.w - 10) * 0.39));
    const rx = r;
    const ry = r;

    ctx.save();
    // 1. REALISTIC HIGH-RES BUMP-MAPPED CAST-IRON MARTABAK WOK SPRITE (strictly bounded & aspect-locked!)
    const wokImg = sprites.get('realWokPan');
    const wokOilPct = Math.max(0, Math.min(100, state.save.wokOilPct ?? 82));
    const isDryWok = wokOilPct < 8;
    ctx.fillStyle = isHot
      ? (isBurnDanger || isDryWok ? 'rgba(239, 68, 68, 0.36)' : 'rgba(251, 146, 60, 0.24)')
      : 'rgba(0, 0, 0, 0.34)';
    ctx.beginPath(); ctx.ellipse(cx, cy + 1, rx + 4, ry + 4, 0, 0, Math.PI * 2); ctx.fill();
    if (wokImg && wokImg.width && wokImg.height) {
      this._drawFit(ctx, wokImg, cx, cy, Math.min(wz.w - 2, r * 2.58), Math.min(availH * 1.02, r * 2.18));
    } else {
      ctx.fillStyle = '#1c1917';
      ctx.beginPath(); ctx.ellipse(cx, cy, rx + 3, ry + 3, 0, 0, Math.PI * 2); ctx.fill();
    }

    ctx.strokeStyle = slot.stage === 'burnt'
      ? '#ef4444'
      : (isBurnDanger || isDryWok)
        ? `rgba(239, 68, 68, ${pulse})`
        : (isFlipReady || isLiftReady || isTargetEmpty)
          ? `rgba(74, 222, 128, ${pulse})`
          : (isTargetSkin || slot.stage === 'filled')
            ? `rgba(253, 224, 71, ${pulse})`
            : isHot ? 'rgba(251, 146, 60, 0.62)' : 'rgba(113, 113, 122, 0.5)';
    ctx.lineWidth = (isTargetEmpty || isTargetSkin || isFlipReady || isLiftReady || isBurnDanger || isDryWok) ? 2.4 : 1.6;
    ctx.beginPath(); ctx.ellipse(cx, cy, rx + 1, ry + 1, 0, 0, Math.PI * 2); ctx.stroke();

    // 2. Dynamic Real-Time Hot Golden Frying Oil Pool (shrinks smoothly to dry iron as oil evaporates & fries!)
    const oilScale = 0.22 + (wokOilPct / 100) * 0.68;
    if (wokOilPct > 1) {
      const fresh = Math.max(0, Math.min(1, (state.save.hygiene ?? 90) / 100));
      const oilR = Math.round(145 + fresh * 105);
      const oilG = Math.round(82 + fresh * 104);
      const oilB = Math.round(14 + fresh * 34);
      const oilAlpha = Math.min(1, wokOilPct / 18);
      const oilGrad = ctx.createRadialGradient(cx, cy + 2, 4, cx, cy + 2, rx * oilScale);
      oilGrad.addColorStop(0, `rgba(${oilR}, ${oilG}, ${oilB}, ${(isHot ? 0.44 : 0.22) * oilAlpha})`);
      oilGrad.addColorStop(0.65, `rgba(${Math.round(oilR * 0.85)}, ${Math.round(oilG * 0.65)}, ${oilB}, ${(isHot ? 0.26 : 0.11) * oilAlpha})`);
      oilGrad.addColorStop(1, 'rgba(20, 16, 14, 0)');
      ctx.fillStyle = oilGrad;
      ctx.beginPath(); ctx.ellipse(cx, cy, (rx - 4) * Math.min(1, oilScale + 0.08), (ry - 4) * Math.min(1, oilScale + 0.08), 0, 0, Math.PI * 2); ctx.fill();
    }

    // Animated golden oil stream pouring right into the hot wok when topping up!
    if ((state.oilDrizzleAnim || 0) > 0.05) {
      const p = state.oilDrizzleAnim;
      ctx.save();
      ctx.strokeStyle = `rgba(253, 224, 71, ${Math.min(0.92, p * 1.15)})`;
      ctx.lineWidth = 3.2 * p + 1.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx - rx * 0.85, cy - ry * 0.92);
      ctx.quadraticCurveTo(cx - rx * 0.28, cy - ry * 0.48, cx - rx * 0.06, cy + 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(254, 240, 138, ${p * 0.78})`;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.ellipse(cx - rx * 0.06, cy + 2, (1.1 - p) * rx * 0.55 + 6, (1.1 - p) * ry * 0.45 + 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    if ((slot.oilWave || 0) > 0.02) {
      const ow = 1 - slot.oilWave;
      ctx.strokeStyle = `rgba(254, 240, 138, ${slot.oilWave * 0.72})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * (0.28 + ow * 0.62), ry * (0.28 + ow * 0.62), 0, 0, Math.PI * 2); ctx.stroke();
    }

    if (isHot && wokOilPct > 8) {
      // Lively sizzling frying micro-bubbles + shimmering heat-haze waves!
      ctx.fillStyle = 'rgba(254, 240, 138, 0.44)';
      const bCount = Math.max(4, Math.round((wokOilPct / 100) * 14));
      for (let b = 0; b < bCount; b++) {
        const ang = b * 0.68 + this.time * (0.45 + (b % 3) * 0.14);
        const rad = (0.28 + ((b * 19) % 52) / 100) * Math.min(rx, ry) * Math.min(1, oilScale + 0.1);
        const bx = cx + Math.cos(ang) * rad;
        const by = cy + Math.sin(ang) * rad * 0.86;
        const br = 1.1 + Math.abs(Math.sin(this.time * 10 + b * 1.3)) * 1.35;
        ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
      }
      // Subtle translucent rising heat-haze ripple lines above hot oil
      ctx.strokeStyle = 'rgba(255, 244, 214, 0.09)';
      ctx.lineWidth = 1.3;
      for (let h = 0; h < 3; h++) {
        const hy = cy - ry * 0.25 - ((this.time * 18 + h * 11) % 24);
        ctx.beginPath();
        ctx.moveTo(cx - rx * 0.42, hy);
        ctx.quadraticCurveTo(cx, hy + Math.sin(this.time * 6 + h) * 4, cx + rx * 0.42, hy);
        ctx.stroke();
      }
    }

    // 5. Circular cooking progress ring along wok rim during frying1 / frying2!
    if (slot.stage === 'frying1' || slot.stage === 'frying2') {
      const cook = slot.stage === 'frying1' ? slot.side1Cook : slot.side2Cook;
      const pct = Math.max(0, Math.min(1, cook / 100));
      ctx.save();
      ctx.strokeStyle = isBurnDanger ? '#ef4444' : cook >= 78 ? '#4ade80' : '#fbbf24';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx - 1, ry - 1, 0, -Math.PI / 2, -Math.PI / 2 + pct * Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 6. Photorealistic resting chrome Sutil Martabak tucked neatly on outer right rim of wok!
    if (!hands || !['foldMartabak', 'splashOil', 'flipMartabak'].includes(hands.action)) {
      const sutilSpr = sprites.get('sutilResting');
      if (sutilSpr && sutilSpr.width && sutilSpr.height) {
        ctx.save();
        ctx.translate(cx + rx * 0.74, cy + ry * 0.34);
        ctx.rotate(-0.18);
        const sSz = Math.min(40, Math.max(26, rx * 0.50));
        this._drawFit(ctx, sutilSpr, 0, 0, sSz, sSz);
        ctx.restore();
      } else {
        ctx.save();
        ctx.translate(cx + rx * 0.78, cy + ry * 0.36);
        ctx.scale(0.86, 0.86);
        ctx.rotate(-0.46);
        ctx.fillStyle = '#d4dde6'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(-7, -10, 14, 12, 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#94a3b8'; ctx.fillRect(-1.6, 2, 3.2, 12);
        ctx.fillStyle = '#7c2d12'; ctx.beginPath(); ctx.roundRect(-3.2, 12, 6.4, 10, 3); ctx.fill();
        ctx.restore();
      }
    }

    // 7. MARTABAK VISUALS SCALED BY BATCH PORTIONS (1P/2P/3P) & EGG COUNT!
    const batchN = Math.max(1, slot.batchPortions || 1);
    const batchScaleBoost = batchN === 3 ? 1.16 : batchN === 2 ? 1.08 : 1.0;
    const szScale = slot.stage === 'empty' || slot.stage === 'skin' ? batchScaleBoost : Math.min(1.30, tier.sizeScale * (batchN === 3 ? 1.08 : batchN === 2 ? 1.04 : 1.0));
    const imgW = Math.min(rx * 1.72, rx * 1.24 * szScale);
    const imgH = Math.min(ry * 1.72, ry * 1.24 * szScale);
    const thicknessPx = Math.round(Math.min(12, 2.5 + tier.thickness * 3.4 + (batchN - 1) * 1.4));
    const batchTag = batchN > 1 ? ` [${batchN}P]` : '';

    if (slot.stage === 'empty') {
      ctx.strokeStyle = isTargetEmpty ? `rgba(74, 222, 128, ${pulse})` : 'rgba(255, 226, 170, 0.22)';
      ctx.lineWidth = isTargetEmpty ? 2 : 1.2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.62, ry * 0.60, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = isTargetEmpty ? '#86efac' : 'rgba(255, 232, 196, 0.66)';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, isTargetEmpty ? `⬇️ Ketuk: Bentang Kulit ${state.doughWork?.batchPortions || 1}P!` : '🍳 Wajan Martabak', cx, cy - 6, rx * 1.42, 9.0, 6.4, 800);
      ctx.fillStyle = 'rgba(254, 240, 138, 0.56)';
      this._drawFitText(ctx, isTargetEmpty ? 'Kulit tipis siap goreng' : 'Pilih 1P/2P/3P & putar kulit', cx, cy + 6, rx * 1.38, 7.2, 5.4, 700);
      this._drawWokStatusPill(
        ctx,
        wz,
        isDryWok
          ? '⚠️ WAJAN KERING! TUANG 🛢️ MINYAK'
          : (isTargetEmpty ? `⬇️ BENTANG KULIT ${state.doughWork?.batchPortions || 1}P KE WAJAN` : '🔥 WAJAN DATAR SIAP'),
        isDryWok ? '#991b1b' : (isTargetEmpty ? '#15803d' : '#1e293b'),
        isDryWok ? '#fef08a' : (isTargetEmpty ? '#dcfce7' : '#fde68a')
      );
    } else if (slot.stage === 'skin') {
      const skinSpr = sprites.get('realDoughStretched');
      const sFactor = batchN === 3 ? 1.84 : batchN === 2 ? 1.78 : 1.66;
      if (skinSpr) {
        this._drawFit(ctx, skinSpr, cx, cy, rx * sFactor, ry * (sFactor - 0.06));
      } else {
        ctx.fillStyle = 'rgba(255, 252, 240, 0.90)';
        ctx.beginPath(); ctx.ellipse(cx, cy, rx * 0.80, ry * 0.76, 0, 0, Math.PI * 2); ctx.fill();
      }
      const skinTxt = isTargetSkin
        ? `⬇️ TUANG GELAS (${batchN} PORSI)!`
        : batchN > 1
          ? `⚪ KULIT BESAR ${batchN}P • MIN ${batchN} TELUR`
          : '⚪ KULIT 1P • KOCOK GELAS';
      this._drawWokStatusPill(ctx, wz, skinTxt, isTargetSkin ? '#b45309' : '#334155', isTargetSkin ? '#fef08a' : '#f1f5f9');
    } else if (slot.stage === 'filled') {
      this._drawSmoothFoldingMartabak(ctx, cx, cy, rx, ry, slot, tier);
      const foldNames = ['Atas', 'Bawah', 'Kiri', 'Kanan'];
      const nextSide = slot.folds < 4 ? `Sisi ${foldNames[slot.folds]}` : 'Merapatkan...';
      const mTag = slot.menuName ? slot.menuName.replace(/^Martabak\s+/i, '') : tier.badge;
      this._drawWokStatusPill(ctx, wz, `✉️ Lipat ${slot.folds}/4 (${nextSide}) • ${mTag}${batchTag}`, '#b45309', '#fef08a');
    } else if (slot.stage === 'frying1' || slot.stage === 'frying2') {
      const cook = slot.stage === 'frying1' ? slot.side1Cook : slot.side2Cook;
      const paleImg = sprites.get('martabakPale');
      const goldImg = sprites.get('martabakGolden');
      const goldenT = Math.max(0, Math.min(1, (cook - 15) / 72));
      const flipPhase = slot.flipAnim || 0;
      const flipScaleY = flipPhase > 0 ? Math.max(0.14, Math.abs(Math.cos(flipPhase * Math.PI))) : 1;
      const flipLiftY = flipPhase > 0 ? -Math.sin(flipPhase * Math.PI) * 14 : 0;

      ctx.save();
      ctx.translate(cx, cy + flipLiftY);
      ctx.scale(1, flipScaleY);

      // Visible 3D crispy thickness side edge proportional to total egg count!
      const edgeW = imgW * 0.78;
      const edgeH = imgH * 0.74;
      const edgeColor = goldenT > 0.55 ? '#7c320c' : '#a87d44';
      ctx.fillStyle = edgeColor;
      ctx.beginPath(); ctx.roundRect(-edgeW / 2, -edgeH / 2 + thicknessPx, edgeW, edgeH, 9); ctx.fill();

      if (paleImg && goldImg) {
        if (slot.stage === 'frying1') {
          ctx.globalAlpha = 1 - goldenT * 0.85;
          this._drawFit(ctx, paleImg, 0, 0, imgW, imgH);
          ctx.globalAlpha = goldenT;
          this._drawFit(ctx, goldImg, 0, 0, imgW, imgH);
        } else {
          ctx.globalAlpha = 0.20 * (1 - goldenT);
          this._drawFit(ctx, paleImg, 0, 0, imgW, imgH);
          ctx.globalAlpha = 0.80 + 0.20 * goldenT;
          this._drawFit(ctx, goldImg, 0, 0, imgW, imgH);
        }
        // Richer golden-amber glow for Duck Eggs!
        if (tier.isRichDuck) {
          ctx.globalAlpha = 0.16;
          ctx.fillStyle = '#ea580c';
          ctx.beginPath(); ctx.roundRect(-edgeW * 0.48, -edgeH * 0.48, edgeW * 0.96, edgeH * 0.96, 8); ctx.fill();
        }
        if (cook > 112) {
          ctx.globalAlpha = Math.min(0.65, (cook - 112) / 36);
          ctx.fillStyle = '#1c0f08';
          ctx.beginPath(); ctx.roundRect(-edgeW / 2, -edgeH / 2, edgeW, edgeH, 9); ctx.fill();
        }
      }
      ctx.restore();

      const flObj = FLAME_LEVELS[state.griddle.flameLevel] || FLAME_LEVELS[0];
      const heatTxt = state.griddle.flameLevel === 0 && temp >= 92
        ? `♨️Sisa ${Math.round(temp)}°`
        : temp < 92 ? '❄️Dingin' : `🔥A${flObj.level} ${Math.round(temp)}°`;
      let txt, bg, fg;
      if (slot.stage === 'frying1') {
        if (isBurnDanger) { txt = `⚠️ BALIK! ${Math.round(cook)}% (${tier.badge}${batchTag})`; bg = '#b91c1c'; fg = '#fef08a'; }
        else if (isFlipReady) { txt = `🔄 KETUK BALIK! (${tier.badge}${batchTag})`; bg = '#15803d'; fg = '#dcfce7'; }
        else { txt = `S1 ${Math.round(cook)}% • ${heatTxt}${batchTag}`; bg = '#78350f'; fg = '#fde68a'; }
      } else {
        if (isBurnDanger) { txt = `⚠️ ANGKAT SEKARANG!`; bg = '#b91c1c'; fg = '#fef08a'; }
        else if (isLiftReady) { txt = `✓ ANGKAT (${batchN > 1 ? `POTONG ${batchN} DUS` : tier.badge})`; bg = '#15803d'; fg = '#dcfce7'; }
        else { txt = `S2 ${Math.round(cook)}% • ${heatTxt}${batchTag}`; bg = '#9a3412'; fg = '#ffedd5'; }
      }
      this._drawWokStatusPill(ctx, wz, txt, bg, fg);
    } else if (slot.stage === 'burnt') {
      const goldImg = sprites.get('martabakGolden');
      if (goldImg) {
        ctx.save();
        this._drawFit(ctx, goldImg, cx, cy, imgW, imgH);
        ctx.globalAlpha = 0.78;
        ctx.fillStyle = '#140c08';
        ctx.beginPath(); ctx.roundRect(cx - imgW * 0.42, cy - imgH * 0.42, imgW * 0.84, imgH * 0.84, 10); ctx.fill();
        ctx.restore();
      }
      this._drawWokStatusPill(ctx, wz, '🔥 GOSONG • KETUK BUANG', '#991b1b', '#fecaca');
    }
    ctx.restore();
  }

  // ==================== SILKY-SMOOTH 60FPS ANIMATED 4-SIDE ENVELOPE FOLDING RENDERER ====================
  _drawSmoothFoldingMartabak(ctx, cx, cy, rx, ry, slot, tier) {
    const fp = Array.isArray(slot.foldProgress) ? slot.foldProgress : [0, 0, 0, 0];
    const pour = easeInOutCubic(Math.max(0.15, Math.min(1, slot.pourAnim || 1)));
    const boxW = Math.min(rx * 1.38, rx * 0.94 * tier.sizeScale);
    const boxH = Math.min(ry * 1.32, ry * 0.90 * tier.sizeScale);
    const halfW = boxW / 2;
    const halfH = boxH / 2;
    const skinRx = rx * 0.82;
    const skinRy = ry * 0.78;

    ctx.save();
    // 1. Base translucent circular stretched dough sheet (shrinks smoothly at each side as that flap folds in!)
    const t0 = easeInOutCubic(fp[0] || 0); // Top flap
    const t1 = easeInOutCubic(fp[1] || 0); // Bottom flap
    const t2 = easeInOutCubic(fp[2] || 0); // Left flap
    const t3 = easeInOutCubic(fp[3] || 0); // Right flap

    const topEdge = cy - halfH - (skinRy - halfH) * (1 - t0);
    const botEdge = cy + halfH + (skinRy - halfH) * (1 - t1);
    const leftEdge = cx - halfW - (skinRx - halfW) * (1 - t2);
    const rightEdge = cx + halfW + (skinRx - halfW) * (1 - t3);

    const baseGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, skinRx);
    baseGrad.addColorStop(0, 'rgba(255, 250, 232, 0.96)');
    baseGrad.addColorStop(0.75, 'rgba(244, 228, 192, 0.90)');
    baseGrad.addColorStop(1, 'rgba(222, 196, 146, 0.84)');
    ctx.fillStyle = baseGrad;
    ctx.strokeStyle = 'rgba(218, 186, 128, 0.95)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(leftEdge, topEdge, rightEdge - leftEdge, botEdge - topEdge, Math.max(8, 22 * (1 - (t0 + t1 + t2 + t3) / 4)));
    ctx.fill(); ctx.stroke();

    // 2. Poured bubbling golden egg + beef + scallion filling center (scales with egg count & pourAnim!)
    const fillRx = halfW * 0.95 * pour;
    const fillRy = halfH * 0.95 * pour;
    const yolkGrad = ctx.createRadialGradient(cx - 2, cy - 2, 2, cx, cy, Math.max(fillRx, fillRy));
    if (tier.isRichDuck) {
      yolkGrad.addColorStop(0, '#fb923c');
      yolkGrad.addColorStop(0.65, '#f59e0b');
      yolkGrad.addColorStop(1, '#b45309');
    } else {
      yolkGrad.addColorStop(0, '#fde047');
      yolkGrad.addColorStop(0.65, '#eab308');
      yolkGrad.addColorStop(1, '#ca8a04');
    }
    ctx.fillStyle = yolkGrad;
    ctx.beginPath(); ctx.ellipse(cx, cy, fillRx, fillRy, 0, 0, Math.PI * 2); ctx.fill();

    // Draw photorealistic open Martabak filling texture blended smoothly inside
    const openImg = sprites.get('martabakOpen');
    if (openImg) {
      ctx.save();
      ctx.beginPath(); ctx.ellipse(cx, cy, fillRx * 0.98, fillRy * 0.98, 0, 0, Math.PI * 2); ctx.clip();
      ctx.globalAlpha = 0.88;
      this._drawFit(ctx, openImg, cx, cy, fillRx * 2.5, fillRy * 2.5);
      ctx.restore();
    }

    // Minced beef & green scallion specs bubbling gently in the egg batter
    for (let i = 0; i < Math.min(18, 6 + tier.total * 2); i++) {
      const a = i * 2.39996;
      const d = (0.18 + ((i * 37) % 64) / 100) * 0.82;
      const px = cx + Math.cos(a) * fillRx * d;
      const py = cy + Math.sin(a) * fillRy * d;
      ctx.fillStyle = i % 2 === 0 ? '#5c2112' : '#22c55e';
      ctx.beginPath(); ctx.ellipse(px, py, 2.5, 1.5, a, 0, Math.PI * 2); ctx.fill();
    }

    // 3. SILKY-SMOOTH ANIMATED DOUGH FLAPS WITH 3D LIFTING HIGHLIGHT & DYNAMIC SHADOW!
    const drawFlap = (side, progress) => {
      if (progress <= 0.01) return;
      const e = easeInOutCubic(progress);
      const liftArch = Math.sin(e * Math.PI); // 0 -> 1 -> 0 smooth 3D lift mid-fold!
      ctx.save();
      const flapGrad = ctx.createLinearGradient(cx - halfW, cy - halfH, cx + halfW, cy + halfH);
      flapGrad.addColorStop(0, `rgba(255, 250, 232, ${0.86 + e * 0.12})`);
      flapGrad.addColorStop(0.55, `rgba(244, 224, 178, ${0.88 + e * 0.10})`);
      flapGrad.addColorStop(1, `rgba(222, 186, 122, ${0.90 + e * 0.08})`);
      ctx.fillStyle = flapGrad;
      ctx.strokeStyle = 'rgba(196, 152, 88, 0.92)';
      ctx.lineWidth = 1.3;

      ctx.beginPath();
      if (side === 0) {
        // Top flap sweeps smoothly downward across the top half!
        const reach = halfH * 1.12 * e;
        const y0 = cy - halfH;
        const y1 = y0 + reach;
        const bow = liftArch * 7;
        ctx.moveTo(cx - halfW, y0);
        ctx.lineTo(cx + halfW, y0);
        ctx.quadraticCurveTo(cx + halfW - bow * 0.4, y1 + bow, cx, y1 + bow * 0.6);
        ctx.quadraticCurveTo(cx - halfW + bow * 0.4, y1 + bow, cx - halfW, y0);
      } else if (side === 1) {
        // Bottom flap sweeps smoothly upward across the bottom half!
        const reach = halfH * 1.12 * e;
        const y0 = cy + halfH;
        const y1 = y0 - reach;
        const bow = liftArch * 7;
        ctx.moveTo(cx - halfW, y0);
        ctx.lineTo(cx + halfW, y0);
        ctx.quadraticCurveTo(cx + halfW - bow * 0.4, y1 - bow, cx, y1 - bow * 0.6);
        ctx.quadraticCurveTo(cx - halfW + bow * 0.4, y1 - bow, cx - halfW, y0);
      } else if (side === 2) {
        // Left flap sweeps smoothly rightward!
        const reach = halfW * 1.14 * e;
        const x0 = cx - halfW;
        const x1 = x0 + reach;
        const bow = liftArch * 7;
        ctx.moveTo(x0, cy - halfH);
        ctx.lineTo(x0, cy + halfH);
        ctx.quadraticCurveTo(x1 + bow, cy + halfH - bow * 0.4, x1 + bow * 0.6, cy);
        ctx.quadraticCurveTo(x1 + bow, cy - halfH + bow * 0.4, x0, cy - halfH);
      } else {
        // Right flap sweeps smoothly leftward to seal the square Martabak parcel!
        const reach = halfW * 1.14 * e;
        const x0 = cx + halfW;
        const x1 = x0 - reach;
        const bow = liftArch * 7;
        ctx.moveTo(x0, cy - halfH);
        ctx.lineTo(x0, cy + halfH);
        ctx.quadraticCurveTo(x1 - bow, cy + halfH - bow * 0.4, x1 - bow * 0.6, cy);
        ctx.quadraticCurveTo(x1 - bow, cy - halfH + bow * 0.4, x0, cy - halfH);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };

    for (let s = 0; s < 4; s++) drawFlap(s, fp[s] || 0);
    ctx.restore();
  }

  _drawWokStatusPill(ctx, rect, text, bgColor, textColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath(); ctx.roundRect(rect.x + 1.5, rect.y + 1, rect.w - 3, 12.5, 5); ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, text, rect.cx, rect.y + 7.4, rect.w - 6, 7.6, 5.4, 900);
  }

  // ==================== MIDDLE-LEFT ON TALENAN SENG: PILIH 1P/2P/3P & BANTING KULIT ====================
  _drawDoughStation(ctx, z, state) {
    const d = state.doughWork || { stage: 'empty', batchPortions: 1, stretches: 0, maxStretches: 4, spinAngle: 0, displaySpinAngle: 0, displayScale: 0.28 };
    const selBatch = Math.max(1, Math.min(3, state.selectedBatchSize || 1));
    const recBatch = state.getRecommendedBatchSize ? state.getRecommendedBatchSize() : 1;
    const activeBatch = d.stage === 'empty' ? selBatch : (d.batchPortions || 1);
    const bunsStock = state.save.stock.buns || 0;
    const needDough = d.stage === 'empty' && state.wokSlots.some((s) => s.stage === 'empty') && bunsStock >= selBatch;
    const isReady = d.stage === 'ready';
    const pulse = 0.65 + Math.sin(this.time * 7) * 0.35;

    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.strokeStyle = isReady ? '#22c55e' : (d.stage === 'stretching' || needDough ? '#f59e0b' : 'rgba(51, 65, 85, 0.42)');
    ctx.lineWidth = (isReady || d.stage === 'stretching') ? 2.1 : 1.1;
    ctx.setLineDash(d.stage === 'empty' ? [4, 3] : []);
    ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 7); ctx.fill(); ctx.stroke();
    ctx.setLineDash([]);

    // Clean Talenan Seng (NO duplicate 1P/2P/3P buttons — portion count is controlled cleanly on the bottom-right dock!)
    const topStripH = d.stage !== 'empty' ? 16 : 3;
    if (d.stage !== 'empty') {
      ctx.fillStyle = activeBatch > 1 ? 'rgba(2, 132, 199, 0.94)' : 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + 2, z.w - 4, 13, 4); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, activeBatch > 1 ? `⚪ Kulit ${activeBatch}P` : '⚪ Kulit 1P', z.cx, z.y + 8.6, z.w - 6, 7.0, 5.2, 900);
    }

    const imgTop = z.y + topStripH;
    const imgAreaH = Math.max(20, z.h - topStripH - 14);
    const cy = imgTop + imgAreaH * 0.5;
    const fitBox = Math.min(z.w * 0.84, imgAreaH * 0.92);

    if (d.stage === 'empty') {
      const bowl = sprites.get('martabakDoughBowl');
      if (bowl && bunsStock > 0) {
        this._drawFit(ctx, bowl, z.cx, cy, fitBox, fitBox);
        if (selBatch > 1) {
          const r = Math.min(8.5, fitBox * 0.14);
          const offsets = selBatch === 2
            ? [[-r * 0.85, 0], [r * 0.85, 0]]
            : [[-r * 1.0, r * 0.35], [0, -r * 0.55], [r * 1.0, r * 0.35]];
          for (const [ox, oy] of offsets) {
            ctx.fillStyle = '#fffbeb';
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 1.3;
            ctx.beginPath(); ctx.arc(z.cx + ox, cy + oy, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          }
        }
      }
    } else {
      const sc = d.displayScale || Math.min(1, 0.30 + (d.stretches / Math.max(1, d.maxStretches)) * 0.70);
      const batchBoost = activeBatch === 3 ? 1.08 : activeBatch === 2 ? 1.04 : 1.0;
      const skinSpr = sprites.get('realDoughStretched');
      ctx.save();
      ctx.translate(z.cx, cy);
      ctx.rotate(d.displaySpinAngle ?? d.spinAngle ?? 0);
      // Square aspect-locked fit so spinning dough NEVER squishes into an oval!
      const dSize = Math.min(z.w * 0.90, imgAreaH * 0.94) * (0.42 + sc * 0.54) * batchBoost;
      if (skinSpr) {
        this._drawFit(ctx, skinSpr, 0, 0, dSize, dSize);
      } else {
        ctx.fillStyle = 'rgba(255, 252, 244, 0.94)';
        ctx.beginPath(); ctx.arc(0, 0, dSize * 0.44, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    ctx.fillStyle = state.autoPrep
      ? 'rgba(180, 83, 9, 0.96)'
      : isReady ? 'rgba(21, 128, 61, 0.95)' : (selBatch > 1 && d.stage === 'empty' ? 'rgba(3, 105, 161, 0.94)' : 'rgba(15, 23, 42, 0.90)');
    ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + z.h - 13, z.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = state.autoPrep ? '#fef08a' : isReady ? '#dcfce7' : (d.stage === 'stretching' ? '#fef08a' : '#ffe4b5');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lbl = state.autoPrep
      ? state.autoPrep.statusText
      : isReady
        ? `✓ Bentang ${activeBatch}P ke Wajan!`
        : d.stage === 'stretching'
          ? `🌀 Banting ${d.stretches}/${d.maxStretches} • ${activeBatch}P`
          : `📋 Tekan Menu (${selBatch}P) / Kulit (${bunsStock})`;
    this._drawFitText(ctx, lbl, z.cx, z.y + z.h - 7.2, z.w - 8, 7.2, 4.8, 800);
    ctx.restore();
  }

  // ==================== LEFT ZONE: GELAS KOCOKAN STAINLESS (VISIBLE RISING UNLIMITED EGG LEVEL!) ====================
  _drawMixingCupStation(ctx, z, state) {
    const cup = state.mixingCup || {};
    const eggs = (cup.chickenEggs || 0) + (cup.duckEggs || 0);
    const hasMeat = !!cup.meatType;
    const isReady = cup.whiskProgress >= 95 && eggs > 0 && hasMeat;
    const canWhisk = eggs > 0 && hasMeat && !isReady;
    const tier = getMartabakEggTier(cup.chickenEggs || 0, cup.duckEggs || 0);

    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.strokeStyle = isReady ? '#4ade80' : (canWhisk ? '#fde047' : 'rgba(200, 210, 220, 0.38)');
    ctx.lineWidth = (isReady || canWhisk) ? 2 : 1.1;
    ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 8); ctx.fill(); ctx.stroke();

    // Rising visual golden/orange egg liquid gauge bar along left rim of cup!
    if (eggs > 0) {
      const fillFrac = Math.min(1, eggs / 8);
      const barH = Math.max(8, (z.h - 28) * fillFrac);
      const barY = z.y + z.h - 15 - barH;
      ctx.fillStyle = tier.isRichDuck ? '#f97316' : '#facc15';
      ctx.beginPath(); ctx.roundRect(z.x + 3, barY, 4.5, barH, 2.5); ctx.fill();
    }

    const imgAreaH = Math.max(20, z.h - 15);
    const cupImg = sprites.get('martabakCup');
    if (cupImg) {
      ctx.save();
      ctx.globalAlpha = eggs > 0 || hasMeat ? 1.0 : 0.55;
      this._drawFit(ctx, cupImg, z.cx + 2, z.y + imgAreaH * 0.52 + 1, z.w * 0.78, imgAreaH * 0.88);
      ctx.restore();
    }

    // Top live egg count, portion scale & 1-tap ingredients badge!
    if (eggs > 0 || hasMeat || cup.hasFriedOnion || cup.hasScallion || cup.hasChili) {
      const pScale = state.getCupPortionScale ? state.getCupPortionScale(cup) : 1;
      const parts = [];
      if (eggs > 0) parts.push(pScale > 1 ? `${tier.badge}(${pScale}x)` : tier.badge);
      if (hasMeat) parts.push('🥩');
      if (cup.hasFriedOnion) parts.push('🧅');
      if (cup.hasScallion) parts.push('🥬');
      if (cup.hasChili) parts.push('🌶️');
      ctx.fillStyle = tier.isViral ? 'rgba(153, 27, 27, 0.94)' : 'rgba(15, 23, 42, 0.90)';
      ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + 2, z.w - 4, 12, 4); ctx.fill();
      ctx.fillStyle = tier.isViral ? '#fef08a' : '#fde047';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, parts.join(' '), z.cx, z.y + 8.1, z.w - 6, 7.4, 5.2, 900);
    }

    ctx.fillStyle = isReady ? 'rgba(21, 128, 61, 0.96)' : (canWhisk ? 'rgba(180, 83, 9, 0.96)' : 'rgba(15, 23, 42, 0.92)');
    ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + z.h - 13, z.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = isReady ? '#dcfce7' : (canWhisk ? '#fef08a' : '#e2e8f0');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lbl = isReady
      ? `✓ Tuang (${tier.tier})`
      : canWhisk
        ? `🥄 Kocok ${Math.round(cup.whiskProgress)}%`
        : eggs === 0
          ? '🥤 Gelas Adonan'
          : `🥚 ${eggs}T • Racik`;
    this._drawFitText(ctx, lbl, z.cx, z.y + z.h - 7.2, z.w - 6, 7.4, 5.2, 800);
    ctx.restore();
  }

  // ==================== MIDDLE-RIGHT ON TALENAN SENG: TALENAN POTONG KAPE & KEMAS DUS ====================
  _drawCutBoardStation(ctx, z, state, hands) {
    const cb = state.cutBoard || { stage: 'none' };
    const tier = getMartabakEggTier(cb.chickenEggs || 0, cb.duckEggs || 0);
    const pulse = 0.65 + Math.sin(this.time * 7) * 0.35;

    ctx.save();
    // Photorealistic teak wooden chopping block resting directly on the middle Talenan Seng!
    const boardImg = sprites.get('cutBoardWood');
    if (boardImg && boardImg.width && boardImg.height) {
      ctx.save();
      ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 7); ctx.clip();
      const bScale = Math.max(z.w / boardImg.width, z.h / boardImg.height) * 1.04;
      const bw = boardImg.width * bScale;
      const bh = boardImg.height * bScale;
      ctx.drawImage(boardImg, z.cx - bw / 2, z.cy - bh / 2, bw, bh);
      ctx.restore();
    } else {
      const wg = ctx.createLinearGradient(z.x, z.y, z.x, z.y + z.h);
      wg.addColorStop(0, '#854d27'); wg.addColorStop(1, '#542e14');
      ctx.fillStyle = wg;
      ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 7); ctx.fill();
    }
    ctx.strokeStyle = cb.stage === 'boxed'
      ? `rgba(74, 222, 128, ${pulse})`
      : (cb.stage === 'cooked' || cb.stage === 'sliced')
        ? `rgba(253, 224, 71, ${pulse})`
        : 'rgba(210, 168, 120, 0.52)';
    ctx.lineWidth = cb.stage !== 'none' ? 2.1 : 1.2;
    ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 7); ctx.stroke();

    const imgAreaH = Math.max(20, z.h - 15);
    const cy = z.y + imgAreaH * 0.52 + 1;
    const sc = Math.min(1.06, 0.78 * tier.sizeScale);
    const thickPx = Math.round(Math.min(8, 2 + tier.thickness * 2.5));

    if (cb.stage === 'none' || cb.stage === 'delivering') {
      if (hands.action !== 'cutMartabak') {
        const kapeSpr = sprites.get('kapeResting');
        if (kapeSpr && kapeSpr.width && kapeSpr.height) {
          this._drawFit(ctx, kapeSpr, z.cx, cy, z.w * 0.58, imgAreaH * 0.72);
        } else {
          this._drawRestingMiniCleaver(ctx, z.cx, cy, -0.2);
        }
      }
    } else if (cb.stage === 'cooked') {
      const sp = Math.max(1, cb.splitCount || 1);
      ctx.fillStyle = '#5c2408';
      ctx.beginPath(); ctx.roundRect(z.cx - z.w * 0.34 * sc, cy - imgAreaH * 0.30 * sc + thickPx, z.w * 0.68 * sc, imgAreaH * 0.60 * sc, 7); ctx.fill();
      this._drawFit(ctx, sprites.get('martabakGolden'), z.cx, cy, z.w * 0.88 * sc, imgAreaH * 0.88 * sc);
      // Clear visual portion-divider cut lines when dividing a 2P or 3P giant Martabak!
      ctx.strokeStyle = sp > 1 ? `rgba(56, 189, 248, ${pulse})` : `rgba(254, 240, 138, ${pulse})`;
      ctx.lineWidth = sp > 1 ? 2.2 : 1.6;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      if (sp === 2) {
        // Bold center divider splitting giant Martabak into 2 equal portions!
        ctx.moveTo(z.cx, cy - imgAreaH * 0.36); ctx.lineTo(z.cx, cy + imgAreaH * 0.36);
      } else if (sp === 3) {
        // 2 bold dividers splitting jumbo Martabak into 3 equal portions!
        ctx.moveTo(z.cx - z.w * 0.14, cy - imgAreaH * 0.36); ctx.lineTo(z.cx - z.w * 0.14, cy + imgAreaH * 0.36);
        ctx.moveTo(z.cx + z.w * 0.14, cy - imgAreaH * 0.36); ctx.lineTo(z.cx + z.w * 0.14, cy + imgAreaH * 0.36);
      } else {
        ctx.moveTo(z.cx - z.w * 0.32, cy); ctx.lineTo(z.cx + z.w * 0.32, cy);
        ctx.moveTo(z.cx, cy - imgAreaH * 0.34); ctx.lineTo(z.cx, cy + imgAreaH * 0.34);
      }
      ctx.stroke(); ctx.setLineDash([]);
    } else if (cb.stage === 'sliced') {
      this._drawFit(ctx, sprites.get('martabakCut'), z.cx, cy, z.w * 0.90 * sc, imgAreaH * 0.92 * sc);
    } else if (cb.stage === 'boxed') {
      const bob = Math.sin(this.time * 6) * 2;
      this._drawFit(ctx, sprites.get('martabakBoxOpen') || sprites.get('martabakBoxClosed'), z.cx, cy + bob, z.w * 0.88, imgAreaH * 0.94);
      if (state.save.packagingId === 'box_premium') {
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.roundRect(z.cx - z.w * 0.38, cy - imgAreaH * 0.34 + bob, z.w * 0.76, imgAreaH * 0.68, 5); ctx.stroke();
      }
    }

    if (cb.stage !== 'none' && cb.stage !== 'delivering' && tier.total > 0) {
      const sp = Math.max(1, cb.splitCount || 1);
      const packBadges = [];
      if (cb.hasAcar) packBadges.push('🥒');
      if (cb.hasKecap) packBadges.push('🍯');
      if (cb.hasSambal) packBadges.push('🌶️');
      const eggsEach = Math.max(1, Math.floor((cb.chickenEggs || 2) / sp));
      const topTag = sp > 1
        ? (packBadges.length ? `✂️ ${sp} Dus (${eggsEach}T/dus) ${packBadges.join('')}` : `✂️ Adonan ${sp}P → Bagi ${sp} Dus (${eggsEach}T/dus)`)
        : (packBadges.length ? `${tier.badge} ${packBadges.join('')}` : `${tier.badge} ${tier.tier}`);
      ctx.fillStyle = sp > 1 ? 'rgba(2, 132, 199, 0.94)' : (tier.isViral ? 'rgba(153, 27, 27, 0.92)' : 'rgba(15, 23, 42, 0.88)');
      ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + 2, z.w - 4, 13, 3.5); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, topTag, z.cx, z.y + 8.6, z.w - 6, 7.1, 5.0, 900);
    }

    const frontC = state.getFrontCustomer ? state.getFrontCustomer() : null;
    const willComplete = !!(frontC && ((state.stagedBoxes?.length || 0) + (cb.splitCount || 1)) >= frontC.qtyWanted);
    ctx.fillStyle = cb.stage === 'boxed'
      ? (willComplete ? 'rgba(21, 128, 61, 0.96)' : 'rgba(14, 116, 144, 0.96)')
      : cb.stage === 'sliced'
        ? 'rgba(180, 83, 9, 0.96)'
        : 'rgba(18, 10, 6, 0.90)';
    ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + z.h - 13, z.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = cb.stage === 'boxed' ? '#dcfce7' : (cb.stage !== 'none' ? '#fef08a' : '#f5dfc0');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const needCuts = cb.maxCuts || (2 + (cb.splitCount || 1));
    const spLbl = (cb.splitCount || 1) > 1 ? ` (${cb.splitCount} Dus)` : '';
    const lbl = cb.stage === 'cooked'
      ? `🔪 Potong ${cb.cuts}/${needCuts}${spLbl}`
      : cb.stage === 'sliced'
        ? `📦 Masuk${spLbl || ' Dus'}!`
        : cb.stage === 'boxed'
          ? (willComplete ? '✓ Serahkan Semua!' : '📦 Simpan ke Meja Kemas')
          : '🔪 Potong Kape';
    this._drawFitText(ctx, lbl, z.cx, z.y + z.h - 7.2, z.w - 6, 7.4, 5.2, 800);
    ctx.restore();
  }

  // ==================== STATION 4 (COL 4): TUMPUKAN DUS & MEJA KEMAS PESANAN ====================
  _drawMartabakBoxStack(ctx, wRect, state) {
    const needBox = state.cutBoard?.stage === 'sliced';
    const stagedCount = state.stagedBoxes?.length || 0;
    const front = state.getFrontCustomer ? state.getFrontCustomer() : null;
    const allStagedReady = !!(front && stagedCount >= front.qtyWanted);
    ctx.save();
    ctx.fillStyle = allStagedReady ? 'rgba(20, 83, 45, 0.85)' : 'rgba(24, 14, 10, 0.72)';
    ctx.strokeStyle = allStagedReady ? '#4ade80' : (needBox ? '#fde047' : 'rgba(245, 193, 86, 0.35)');
    ctx.lineWidth = (needBox || allStagedReady) ? 2.2 : 1.1;
    ctx.beginPath(); ctx.roundRect(wRect.x, wRect.y, wRect.w, wRect.h, 8); ctx.fill(); ctx.stroke();

    const isPremiumBox = state.save.packagingId === 'box_premium';
    const boxImg = sprites.get('martabakBoxClosed') || sprites.get('wrapper');
    if (boxImg && ((state.save.stock.wrappers || 0) > 0 || stagedCount > 0)) {
      const sw = Math.min(wRect.w * 0.80, (wRect.h - 14) * 1.15);
      const sh = Math.min(wRect.h - 16, sw * 0.78);
      for (let i = 2; i >= 0; i--) {
        this._drawFit(ctx, boxImg, wRect.cx + i * 1.5, wRect.y + (wRect.h - 14) * 0.5 - i * 2.2, sw, sh);
      }
      if (isPremiumBox) {
        ctx.fillStyle = 'rgba(180, 83, 9, 0.94)';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(wRect.cx - sw * 0.42, wRect.y + (wRect.h - 14) * 0.44, sw * 0.84, 10, 3); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this._drawFitText(ctx, '★ PREMIUM', wRect.cx, wRect.y + (wRect.h - 14) * 0.44 + 5.2, sw * 0.78, 6.4, 4.8, 900);
      }
    }

    if (stagedCount > 0) {
      ctx.fillStyle = allStagedReady ? 'rgba(21, 128, 61, 0.96)' : 'rgba(14, 116, 144, 0.95)';
      ctx.beginPath(); ctx.roundRect(wRect.x + 2, wRect.y + 2, wRect.w - 4, 13, 4); ctx.fill();
      ctx.fillStyle = '#fef08a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, `Siap ${stagedCount}/${front?.qtyWanted || stagedCount}`, wRect.cx, wRect.y + 8.6, wRect.w - 6, 7.2, 5.2, 900);
    }

    ctx.fillStyle = needBox ? 'rgba(180, 83, 9, 0.95)' : 'rgba(20, 9, 6, 0.88)';
    ctx.beginPath(); ctx.roundRect(wRect.x + 2, wRect.y + wRect.h - 13, wRect.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = needBox ? '#fef08a' : '#f5dfc0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, `Dus (${state.save.stock.wrappers || 0})`, wRect.cx, wRect.y + wRect.h - 7.2, wRect.w - 6, 7.6, 5.6, 800);
    ctx.restore();
  }

  _drawRestingMiniCleaver(ctx, x, y, rot, flipX = false) {
    ctx.save();
    ctx.translate(x, y); if (flipX) ctx.scale(-1, 1); ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(-13, -7, 28, 16);
    const g = ctx.createLinearGradient(-14, -8, 14, 7);
    g.addColorStop(0, '#8d97a1'); g.addColorStop(0.6, '#dce4ec'); g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g; ctx.beginPath(); ctx.roundRect(-15, -8, 26, 15, 2.5); ctx.fill();
    ctx.strokeStyle = '#485058'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#8b4e24'; ctx.beginPath(); ctx.roundRect(11, -3, 12, 5.5, 2.5); ctx.fill();
    ctx.restore();
  }

  _drawCinematicLightingOverlay(ctx, L, state) {
    const { w, h } = L;
    const isDark = state.rt?.sun?.isDark || false;
    const isBlackout = (state.blackoutTimer || 0) > 0 && !state.save.ownedHousehold.includes('genset');

    ctx.save();
    if (isBlackout) {
      ctx.fillStyle = 'rgba(4, 6, 14, 0.56)';
      ctx.fillRect(0, L.eaveY, w, h - L.eaveY);
    } else if (isDark && !state.cartLightOn) {
      ctx.fillStyle = 'rgba(6, 10, 20, 0.38)';
      ctx.fillRect(0, L.eaveY, w, h - L.eaveY);
    }
    const maxR = Math.hypot(w * 0.5, h * 0.5);
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.50, maxR * 0.58, w * 0.5, h * 0.50, maxR * 1.06);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, isDark ? 'rgba(6, 4, 10, 0.34)' : 'rgba(12, 8, 6, 0.12)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    if (state.griddle.flameLevel >= 2 && state.save.lpgPercent > 0) {
      const bz = L.burnerFlameZone;
      const gx = bz ? (bz.x + bz.w * 0.5) : (w * 0.62);
      const gy = bz ? (bz.y + bz.h * 0.45) : (L.stoveBayY + 12);
      const glowColor = state.griddle.flameLevel >= 5
        ? 'rgba(255, 118, 36, 0.16)'
        : state.griddle.flameLevel >= 4
          ? 'rgba(255, 152, 56, 0.12)'
          : 'rgba(80, 195, 255, 0.09)';
      const flGlow = ctx.createRadialGradient(gx, gy, 5, gx, gy, w * 0.36);
      flGlow.addColorStop(0, glowColor);
      flGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = flGlow;
      ctx.fillRect(0, L.plate.y + L.plate.h - 60, w, 140);
    }
    ctx.restore();
  }
}
