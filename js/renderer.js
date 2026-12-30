// Realistic Wide-Angle Indonesian Street Cart Renderer v5
// - 16 Real Studio Food Photography Transparent PNG Sprites (raw, cooked, stuffed & packed Roujiamo!)
// - 2 Main Chopped Buttons (+Sapi & +Ayam) + 3 Real Add-in Trays (Telur, Cumi, Tahu)
// - Full 24-Hour Dynamic Sky & Lighting (Dawn -> Morning -> Noon -> Afternoon -> Sunset -> Deep Night!)
// - Visible Upgradable Cart Props (Spanduk Neon, Rak Botol & Toples Kerupuk, LED & Spinning Exhaust Fan!)
// - Real RX-King & Indonesian Ruko sprites + Photorealistic Glass Rain Droplets & Sloped Roof Drips

import {
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  FLAME_LEVELS
} from './config.js';
import { sprites } from './sprites.js';
import { resolveStreetBiome } from './world_biomes.js';

export class GameRenderer {
  constructor() {
    this.layout = null;
    this.time = 0;
    this.safeTop = 64;
    this.safeBottom = 0;
  }

  setSafeTop(px) {
    if (Number.isFinite(px) && px >= 40) {
      this.safeTop = Math.min(138, Math.round(px));
    }
  }

  setSafeBottom(px) {
    if (Number.isFinite(px) && px >= 0) {
      this.safeBottom = Math.min(64, Math.round(px));
    }
  }

  // Helper to draw sprite cleanly preserving aspect ratio ("contain")
  _drawFit(ctx, img, cx, cy, maxW, maxH) {
    if (!img || !img.width || !img.height) return;
    const scale = Math.min(maxW / img.width, maxH / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, cx - dw / 2, cy - dh / 2, dw, dh);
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
    const pad = Math.max(5, Math.round(w * 0.015));
    const sideRailW = Math.max(26, Math.round(w * 0.088));
    const streetTop = 0;
    const safeTop = Math.max(58, Math.min(138, Math.round(this.safeTop || 64)));
    // Roof eave sits strictly below the active HTML HUD + event banner so nothing is ever hidden behind it!
    const eaveY = Math.max(Math.round(h * 0.125), safeTop + 18);
    const streetH = Math.max(Math.round(h * 0.34), eaveY + 112);

    const counterTop = streetH;
    const trayZoneH = Math.max(88, Math.min(134, Math.round(h * 0.154)));

    const workTop = counterTop + trayZoneH;
    const workH = Math.max(220, h - workTop);

    const trayMarginL = sideRailW + 5;
    const trayMarginR = pad + 3;
    const trayGapX = Math.max(3, Math.round(w * 0.01));
    const trayGapY = Math.max(4, Math.round(trayZoneH * 0.055));
    const trayW = (w - trayMarginL - trayMarginR - trayGapX * 4) / 5;
    const trayH = (trayZoneH - trayGapY * 3 - 6) / 2;

    const trays = [];
    VEGGIE_TOPPINGS.forEach((item, col) => {
      const x = trayMarginL + col * (trayW + trayGapX);
      const y = counterTop + 5 + trayGapY * 0.5;
      trays.push({ ...item, x, y, w: trayW, h: trayH, cx: x + trayW / 2, cy: y + trayH / 2 });
    });
    SAUCE_SPICES.forEach((item, col) => {
      const x = trayMarginL + col * (trayW + trayGapX);
      const y = counterTop + 5 + trayGapY * 1.5 + trayH;
      trays.push({ ...item, x, y, w: trayW, h: trayH, cx: x + trayW / 2, cy: y + trayH / 2 });
    });

    const qrisStand = {
      x: pad,
      y: counterTop + 8,
      w: Math.max(20, sideRailW - 3),
      h: Math.round(trayZoneH * 0.80),
      cx: pad + Math.max(20, sideRailW - 3) / 2,
      cy: counterTop + 8 + Math.round(trayZoneH * 0.40)
    };

    const lightSwitch = { x: 5, y: eaveY + 8, w: 28, h: 40 };

    const shelfW = Math.max(28, Math.round(w * 0.082));
    const plateTopPad = 18; // Clean dedicated header strip for Jam Usaha & Temperature Pill (zero overlap!)
    // Generous bottom clearance above Android/iOS gesture bar & browser bottom chrome + idle hands!
    const bottomPad = Math.max(42, (this.safeBottom || 0) + 36);
    const stoveGap = 4;
    const stoveBayH = Math.max(48, Math.min(60, Math.round(workH * 0.162)));

    const plateX = pad + shelfW + 4;
    const plateY = workTop + plateTopPad;
    const plateW = w - (pad + shelfW + 4) * 2;
    const plateH = Math.max(134, workH - plateTopPad - stoveBayH - stoveGap - bottomPad);
    const plate = { x: plateX, y: plateY, w: plateW, h: plateH };

    const oilBottles = {
      x: pad,
      y: plateY + 8,
      w: shelfW,
      h: Math.round(plateH * 0.36),
      cx: pad + shelfW / 2,
      cy: plateY + 8 + Math.round(plateH * 0.18)
    };

    const walletBtn = {
      x: pad,
      y: oilBottles.y + oilBottles.h + 6,
      w: shelfW,
      h: Math.round(plateH * 0.27)
    };

    const cleanBtn = {
      x: pad,
      y: walletBtn.y + walletBtn.h + 6,
      w: shelfW,
      h: Math.max(28, plateY + plateH - (walletBtn.y + walletBtn.h + 6) - 2)
    };

    const rightShelfX = plateX + plateW + 4;
    const tissueBox = {
      x: rightShelfX,
      y: plateY + Math.round(plateH * 0.56),
      w: shelfW,
      h: Math.round(plateH * 0.34)
    };

    // ROW 1: 3-SECTION WARM DISPLAY RACK (🥩 Sapi | 🍗 Ayam | 🐐 Kambing)
    const innerX = plateX + 4;
    const innerW = plateW - 8;
    const dispH = Math.max(25, Math.min(34, Math.round(plateH * 0.145)));
    const displayRack = {
      x: innerX,
      y: plateY + 4,
      w: innerW,
      h: dispH,
      cx: innerX + innerW / 2,
      cy: plateY + 4 + dispH / 2
    };
    const colGap = 3;
    const col3W = (innerW - colGap * 2) / 3;
    const displayBeefRack = { x: innerX, y: displayRack.y, w: col3W, h: dispH, cx: innerX + col3W / 2, cy: displayRack.cy };
    const displayChickenRack = { x: innerX + col3W + colGap, y: displayRack.y, w: col3W, h: dispH, cx: innerX + col3W + colGap + col3W / 2, cy: displayRack.cy };
    const displayLambRack = { x: innerX + (col3W + colGap) * 2, y: displayRack.y, w: col3W, h: dispH, cx: innerX + (col3W + colGap) * 2 + col3W / 2, cy: displayRack.cy };
    const displayRacks = { beef: displayBeefRack, chicken: displayChickenRack, lamb: displayLambRack };

    // ROW 2: HUGE BLACK SEASONED IRON FLAT MARTABAK WOK (3 SIMULTANEOUS FRYING SLOTS!)
    const wokTop = displayRack.y + dispH + 4;
    const restH = plateY + plateH - wokTop - 4;
    const wokH = Math.max(46, Math.round(restH * 0.44));
    const wokZone = { x: innerX, y: wokTop, w: innerW, h: wokH, cx: innerX + innerW / 2, cy: wokTop + wokH / 2 };
    const wokPad = 4;
    const wokSlotGap = 4;
    const wokSlotW = (innerW - wokPad * 2 - wokSlotGap * 2) / 3;
    const wokSlotH = wokH - wokPad * 2;
    const wokSlots = [0, 1, 2].map((i) => {
      const sx = innerX + wokPad + i * (wokSlotW + wokSlotGap);
      const sy = wokTop + wokPad;
      return { slotIndex: i, x: sx, y: sy, w: wokSlotW, h: wokSlotH, cx: sx + wokSlotW / 2, cy: sy + wokSlotH / 2 };
    });
    // Backwards-compatible aliases for particle/audit systems
    const meatZones = { beef: wokSlots[0], chicken: wokSlots[1], lamb: wokSlots[2] };
    const meatZone = wokSlots[0];

    // ROW 3: 4 QUICK EGG / TOPPING / DISCARD BUTTONS (+T.Ayam | +T.Bebek | +Keju | Buang)
    const btnRowY = wokTop + wokH + 3;
    const btnH = Math.max(17, Math.min(22, Math.round(restH * 0.14)));
    const b4Gap = 3;
    const b4W = (innerW - b4Gap * 3) / 4;
    const addChickenEggBtn = { x: innerX, y: btnRowY, w: b4W, h: btnH };
    const addDuckEggBtn = { x: innerX + (b4W + b4Gap), y: btnRowY, w: b4W, h: btnH };
    const addCheeseBtn = { x: innerX + (b4W + b4Gap) * 2, y: btnRowY, w: b4W, h: btnH };
    const trashBtn = { x: innerX + (b4W + b4Gap) * 3, y: btnRowY, w: b4W, h: btnH };
    // Backwards-compatible aliases
    const addBeefBtn = addChickenEggBtn;
    const addChickenBtn = addDuckEggBtn;
    const addLambBtn = addCheeseBtn;

    // ROW 4: 4 AUTHENTIC MARTABAK STATIONS (1: Meja Banting Kulit | 2: Gelas Kocokan | 3: Talenan Potong Kape | 4: Dus & Kuah)
    const botTop = btnRowY + btnH + 4;
    const botH = Math.max(42, plateY + plateH - botTop - 4);
    const botGap = 3;
    const usableBotW = innerW - botGap * 3;
    const c1W = Math.round(usableBotW * 0.24);
    const c2W = Math.round(usableBotW * 0.26);
    const c3W = Math.round(usableBotW * 0.28);
    const c4W = usableBotW - c1W - c2W - c3W;

    const doughZone = { x: innerX, y: botTop, w: c1W, h: botH, cx: innerX + c1W / 2, cy: botTop + botH / 2 };
    const cupZone = { x: innerX + c1W + botGap, y: botTop, w: c2W, h: botH, cx: innerX + c1W + botGap + c2W / 2, cy: botTop + botH / 2 };
    const cutZone = { x: innerX + c1W + c2W + botGap * 2, y: botTop, w: c3W, h: botH, cx: innerX + c1W + c2W + botGap * 2 + c3W / 2, cy: botTop + botH / 2 };
    const boxZone = { x: innerX + c1W + c2W + c3W + botGap * 3, y: botTop, w: c4W, h: botH, cx: innerX + c1W + c2W + c3W + botGap * 3 + c4W / 2, cy: botTop + botH / 2 };

    // Compatibility aliases for layout audit & hands
    const bunWarmZone = doughZone;
    const bunSpot = cutZone;
    const wrapper = boxZone;
    const extraSlots = [
      { ...EXTRA_ADDINS[0], ...addChickenEggBtn, cx: addChickenEggBtn.x + addChickenEggBtn.w / 2, cy: addChickenEggBtn.y + addChickenEggBtn.h / 2 },
      { ...EXTRA_ADDINS[1], ...addDuckEggBtn, cx: addDuckEggBtn.x + addDuckEggBtn.w / 2, cy: addDuckEggBtn.y + addDuckEggBtn.h / 2 },
      { ...EXTRA_ADDINS[2], ...addCheeseBtn, cx: addCheeseBtn.x + addCheeseBtn.w / 2, cy: addCheeseBtn.y + addCheeseBtn.h / 2 }
    ];

    const stoveBayY = plateY + plateH + stoveGap;

    const lpgTank = {
      x: pad + 1,
      y: stoveBayY,
      w: Math.round((w - pad * 2) * 0.30),
      h: stoveBayH,
      cx: pad + 1 + Math.round((w - pad * 2) * 0.15),
      cy: stoveBayY + stoveBayH / 2
    };

    const flameBarX = lpgTank.x + lpgTank.w + 6;
    const flameBarW = w - pad - flameBarX - 1;
    const flameBtnW = (flameBarW - 9) / 4;
    const flameBtnH = Math.max(20, Math.min(23, Math.round(stoveBayH * 0.40)));
    const flameBtns = FLAME_LEVELS.map((fl, idx) => ({
      ...fl,
      x: flameBarX + idx * (flameBtnW + 3),
      y: stoveBayY + stoveBayH - flameBtnH,
      w: flameBtnW,
      h: flameBtnH
    }));

    const burnerFlameZone = { x: flameBarX, y: stoveBayY, w: flameBarW, h: stoveBayH - flameBtnH - 3 };
    const glassBtn = { x: w - 84, y: streetH - 24, w: 78, h: 20 };
    const bagZone = { x: w * 0.14, y: eaveY + 10, w: w * 0.44, h: streetH - eaveY - 12, cx: w * 0.34, cy: streetH * 0.78 };
    const tempPillW = 52;
    const tempPillX = plateX + plateW - tempPillW - 2;
    const storeToggleW = Math.min(Math.max(82, tempPillX - plateX - 6), 168);
    const storeToggleBtn = { x: plateX + 2, y: plateY - 16.5, w: storeToggleW, h: 15 };

    this.layout = {
      w, h, pad, sideRailW, streetTop, streetH, eaveY, safeTop, counterTop, trayZoneH, workTop, workH,
      trays, qrisStand, lightSwitch, plate, oilBottles, walletBtn, cleanBtn, tissueBox,
      displayRack, displayBeefRack, displayChickenRack, displayLambRack, displayRacks,
      wokZone, wokSlots, doughZone, cupZone, cutZone, boxZone,
      addChickenEggBtn, addDuckEggBtn, addCheeseBtn,
      meatZone, meatZones, addBeefBtn, addChickenBtn, addLambBtn, trashBtn, bunSpot, bunWarmZone, extraSlots, wrapper,
      stoveBayY, stoveBayH, lpgTank, burnerFlameZone, flameBtns, glassBtn, bagZone, storeToggleBtn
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

    this._drawStreetNeighborsAndRxKing(ctx, L, state);
    particles.drawFireworksAndSnow(ctx);
    particles.drawRainBackdrop(ctx);
    this._drawCustomers(ctx, L, state);
    this._drawEmployeeAssistant(ctx, L, state);
    this._drawSlidingRainGlass(ctx, L, state, particles);
    this._drawSlopedCartRoofAndProps(ctx, L, state);
    const frontBuyer = state.getFrontCustomer();
    if (frontBuyer) this._drawMinimalBuyerBadge(ctx, L, frontBuyer, state);
    particles.drawRoofEaveDripsAndSplashes(ctx);

    this._drawStainlessCounterAndQris(ctx, L, state);
    this._drawStoveBayAndLpg(ctx, L, state);
    this._drawSideCartProps(ctx, L, state);
    this._drawHotAluminumTable(ctx, L, state, hands);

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

    // ==================== REGIONAL STREET VIEW ENGINE (Unique front view per map/country!) ====================
    const biome = resolveStreetBiome(state.save.geo, state.rt?.month || 12, state.weather);

    // 1. Distant Iconic Mountain / Horizon Layer (Fuji, Alps, Table Mountain, Tropical Mountain)
    if (biome.mountain) {
      const mImg = sprites.getScenery(biome.mountain);
      if (mImg) {
        ctx.save();
        ctx.globalAlpha = isNight ? 0.36 : isSunset || isDawn ? 0.62 : 0.78;
        const mh = streetH * 0.44;
        ctx.drawImage(mImg, 0, streetH * 0.20, w, mh);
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
    const rh = streetH * 0.62;
    const ry = streetH * 0.27;
    if (imgL) ctx.drawImage(imgL, -4, ry, w * 0.38, rh);
    if (imgM) ctx.drawImage(imgM, w * 0.32, ry - 5, w * 0.38, rh + 5);
    if (imgR) ctx.drawImage(imgR, w * 0.66, ry, w * 0.38, rh);
    ctx.globalAlpha = 1;

    // 3. Seasonal Regional Trees (Sakura, Snow Pines, Palm/Date, Savanna, Tropical)
    const treeImg = sprites.getScenery(biome.tree);
    if (treeImg) {
      ctx.globalAlpha = isNight ? 0.52 : 0.88;
      const th = streetH * 0.44;
      const tw = th * 0.82;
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
    if (biome.neighborStyle === 'indo') {
      this._drawNeighborPecelLele(ctx, w * 0.01, streetH * 0.56, w * 0.25, streetH * 0.34, lit, isRain);
      this._drawNeighborBaksoCart(ctx, w * 0.74, streetH * 0.54, w * 0.25, streetH * 0.36, lit, isRain);
    } else {
      this._drawRegionalNeighborStalls(ctx, w, streetH, biome, lit, isRain);
    }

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
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, streetH);
    roadGrad.addColorStop(0, isSnow ? '#cbd5e1' : isRain ? '#151a24' : (isDay || isAfternoon ? biome.roadTint : '#1b1616'));
    roadGrad.addColorStop(1, isSnow ? '#94a3b8' : '#0d0b0c');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, w, streetH - groundY);

    if (isRain) {
      ctx.fillStyle = 'rgba(165, 196, 228, 0.08)';
      ctx.fillRect(0, eaveY, w, streetH - eaveY);
      const shimmer = 0.14 + Math.sin(this.time * 4) * 0.04;
      ctx.fillStyle = `rgba(255, 175, 72, ${shimmer})`;
      ctx.fillRect(w * 0.04, groundY + 3, w * 0.24, 5);
      ctx.fillStyle = `rgba(255, 215, 130, ${shimmer})`;
      ctx.fillRect(w * 0.72, groundY + 4, w * 0.23, 5);
    }

    if (state.hasMotor()) {
      const rxImg = sprites.get('rxking');
      if (rxImg) {
        ctx.save();
        const mw = Math.min(w * 0.24, 96);
        const mh = mw * (rxImg.height / Math.max(1, rxImg.width));
        const mx = w * 0.025;
        const my = streetH - mh + 6;
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath(); ctx.ellipse(mx + mw * 0.5, streetH - 2, mw * 0.46, 5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.drawImage(rxImg, mx, my, mw, mh);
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

  _drawLocationRoadSign(ctx, w, eaveY, streetH, geo, biome) {
    if (!geo) return;
    const label = `${geo.district || geo.city || 'Jakarta'}`;
    const sub = geo.countryCode === 'id' ? (geo.province || 'Indonesia') : (geo.country || '');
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
    const isRain = state.isPrecipitating();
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

    // Sloped corrugated zinc roof
    const roofGrad = ctx.createLinearGradient(0, 0, 0, eaveY);
    roofGrad.addColorStop(0, '#140b08');
    roofGrad.addColorStop(0.55, '#2b1610');
    roofGrad.addColorStop(0.86, isRain ? '#424d58' : '#57281b');
    roofGrad.addColorStop(1, isRain ? '#697a8a' : '#7a3e28');
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, 0, w, eaveY);

    const valleys = 16, vw = w / valleys;
    for (let i = 0; i < valleys; i++) {
      const topX = w * 0.5 + (i * vw - w * 0.5) * 0.84;
      const botX = i * vw;
      ctx.fillStyle = i % 2 === 0 ? (isRain ? 'rgba(205, 228, 248, 0.11)' : 'rgba(255, 224, 180, 0.09)') : 'rgba(0, 0, 0, 0.26)';
      ctx.beginPath(); ctx.moveTo(topX, 0); ctx.lineTo(topX + vw * 0.84, 0); ctx.lineTo(botX + vw, eaveY - 3); ctx.lineTo(botX, eaveY - 3); ctx.closePath(); ctx.fill();
    }

    ctx.fillStyle = isRain ? '#7e92a4' : '#805234';
    ctx.fillRect(0, eaveY - 3.5, w, 4.5);

    // Festive New Year 2027 / Ramadhan string bulbs along cart eave!
    if (festive) {
      const bulbColors = ['#fde047', '#f43f5e', '#38bdf8', '#4ade80', '#fb923c'];
      const bulbCount = 12;
      for (let i = 0; i < bulbCount; i++) {
        const bx = 18 + (i / (bulbCount - 1)) * (w - 36);
        const by = eaveY + 1 + Math.sin(i * 0.9) * 1.6;
        const tw = 0.65 + 0.35 * Math.sin(this.time * 5 + i * 1.1);
        ctx.fillStyle = bulbColors[i % bulbColors.length];
        ctx.globalAlpha = tw;
        ctx.beginPath(); ctx.arc(bx, by, 2.7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
    }

    // UPGRADABLE PROP: Spanduk / Papan Neon Gerobak (strictly visible below HUD on the roof fascia!)
    if (spandukLvl >= 2) {
      const sw = Math.min(196, w * 0.52), sh = 14;
      const sx = (w - sw) / 2, sy = Math.max((L.safeTop || 60) + 1, eaveY - sh - 2);
      ctx.save();
      if (spandukLvl >= 6) {
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 12;
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#fde047';
      } else if (spandukLvl >= 3) {
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 9;
        ctx.fillStyle = '#7f1d1d';
        ctx.strokeStyle = '#fde047';
      } else {
        ctx.fillStyle = '#451a03';
        ctx.strokeStyle = '#d97706';
      }
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.roundRect(sx, sy, sw, sh, 4.5); ctx.fill(); ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.fillStyle = spandukLvl >= 6 ? '#7dd3fc' : '#fef08a';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const isIntl = !!state.save.geo?.isInternational;
      const titleTxt = isIntl
        ? `🇮🇩 MARTABAK TELOR INDO • ★${state.getCountryFame ? state.getCountryFame() : 15}%`
        : (spandukLvl >= 8 ? '👑 MARTABAK TELOR JURAGAN 👑' : spandukLvl >= 4 ? '★ MARTABAK TELOR SPESIAL ★' : 'MARTABAK TELOR INDO');
      this._drawFitText(ctx, titleTxt, w / 2, sy + sh / 2 + 0.5, sw - 10, 8.4, 6.2, 900);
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
    ctx.fillStyle = state.cartLightOn ? '#fffbeb' : '#52525b';
    if (state.cartLightOn) { ctx.shadowColor = '#fde047'; ctx.shadowBlur = 14; }
    ctx.beginPath(); ctx.arc(lampX, eaveY + 8, 4.6, 0, Math.PI); ctx.fill();
    ctx.shadowBlur = 0;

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
    const biome = resolveStreetBiome(state.save.geo, state.rt?.month || 12, state.weather);
    this._drawLocationRoadSign(ctx, w, eaveY, streetH, state.save.geo, biome);

    ctx.restore();
  }

  // ==================== CUSTOMERS & OJOL ====================
  _drawCustomers(ctx, L, state) {
    const { w, streetH } = L;
    const sorted = [...state.customers].sort((a, b) => b.slotIndex - a.slotIndex);
    for (const c of sorted) {
      const isFront = c.slotIndex === 0 && !c.leaving;
      const cx = c.visualX * w;
      const baseY = streetH + 6;
      const scale = isFront ? 1.02 : Math.max(0.68, 0.82 - c.slotIndex * 0.07);
      const breathe = Math.sin(this.time * 2.4 + c.id) * 1.4;
      ctx.save();
      ctx.translate(cx, baseY + breathe);
      ctx.scale(scale, scale);
      if (!isFront && !c.leaving) ctx.globalAlpha = 0.88;
      this._drawRealisticCharacter(ctx, c, isFront, state.assembly.stage === 'wrapped');
      ctx.restore();
    }
  }

  _drawRealisticCharacter(ctx, c, isFront, readyToReceive) {
    const st = c.style;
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

    // Plastic bag holding REAL packed Roujiamo photo inside!
    const bounceY = c.bagBounce * 8;
    const isRedBag = st.bagColor === 'red';
    ctx.save();
    ctx.translate(0, -13 + bounceY);

    if (isFront && readyToReceive) {
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.strokeStyle = `rgba(255, 224, 110, ${pulse})`; ctx.lineWidth = 2.8; ctx.setLineDash([5, 4]);
      ctx.beginPath(); ctx.roundRect(-30, -28, 60, 44, 10); ctx.stroke(); ctx.setLineDash([]);
    }

    ctx.fillStyle = st.skin;
    ctx.beginPath(); ctx.ellipse(-22, -20, 6.5, 5.2, -0.3, 0, Math.PI * 2); ctx.ellipse(22, -20, 6.5, 5.2, 0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = isRedBag ? 'rgba(235, 58, 50, 0.85)' : 'rgba(235, 245, 255, 0.78)'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.moveTo(-22, -20); ctx.quadraticCurveTo(-24, -4, -18, 2); ctx.moveTo(22, -20); ctx.quadraticCurveTo(24, -4, 18, 2); ctx.stroke();

    ctx.beginPath(); ctx.moveTo(-22, -16); ctx.quadraticCurveTo(0, -10, 22, -16); ctx.lineTo(26, 16); ctx.quadraticCurveTo(0, 23, -26, 16); ctx.closePath();
    const bagGrad = ctx.createLinearGradient(-24, -16, 24, 18);
    if (isRedBag) { bagGrad.addColorStop(0, 'rgba(235, 55, 48, 0.65)'); bagGrad.addColorStop(0.5, 'rgba(255, 110, 95, 0.44)'); bagGrad.addColorStop(1, 'rgba(180, 26, 22, 0.72)'); }
    else { bagGrad.addColorStop(0, 'rgba(235, 244, 255, 0.50)'); bagGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)'); bagGrad.addColorStop(1, 'rgba(195, 212, 230, 0.52)'); }
    ctx.fillStyle = bagGrad; ctx.fill();
    ctx.strokeStyle = isRedBag ? 'rgba(255, 150, 140, 0.78)' : 'rgba(255, 255, 255, 0.74)'; ctx.lineWidth = 1.4; ctx.stroke();

    const packedImg = sprites.get('martabakBoxClosed') || sprites.get('packedRoujiamo');
    if (c.qtyReceived > 0 && packedImg) {
      ctx.save();
      ctx.globalAlpha = 0.90;
      for (let k = 0; k < Math.min(3, c.qtyReceived); k++) {
        this._drawFit(ctx, packedImg, -8 + k * 7, 2, 26, 26);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  // ==================== DEDICATED FRONT-COUNTER SERVER EMPLOYEE ====================
  _drawEmployeeAssistant(ctx, L, state) {
    const emp = state.save.employee;
    if (!emp || !emp.hired) return;
    const ex = L.w * 0.14;
    const ey = L.streetH - 2;
    const isServing = !!(state.employeeBubble && state.employeeBubble.text.includes('Saji'));
    const isCalling = !!(state.employeeBubble && state.employeeBubble.text.includes('habis'));
    const bob = Math.sin(this.time * (isServing ? 7.5 : 3.0)) * (isServing ? 1.8 : 1.1);

    ctx.save();
    ctx.translate(ex, ey);

    // Employee Character standing alert at the front counter ready to hand exact ordered Roujiamo!
    ctx.save();
    ctx.translate(0, bob);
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

    // Animated serving arm reaching gently toward customer when handing an order!
    const reach = isServing ? Math.sin(this.time * 14) * 5 + 8 : 0;
    ctx.strokeStyle = '#d5a179'; ctx.lineWidth = 4.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(12, -30); ctx.lineTo(18 + reach, -22 - (isServing ? 4 : 0)); ctx.stroke();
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
    const { w, streetH, eaveY, glassBtn } = L;
    const bw = Math.min(114, Math.round(w * 0.32));
    const bh = 38;
    const bx = Math.min(w - bw - 10, Math.max(w * 0.44, customer.visualX * w + 22));
    // Strictly below Location Road Sign (eaveY + 28) and strictly above Glass Button (glassBtn.y - bh - 4)!
    const minBy = eaveY + 29;
    const maxBy = Math.max(minBy, glassBtn.y - bh - 4);
    const by = Math.max(minBy, Math.min(maxBy, Math.round(streetH * 0.48)));
    const econ = (state && state.getEconomy) ? state.getEconomy() : null;

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)'; ctx.shadowBlur = 10; ctx.shadowOffsetY = 3;
    ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
    ctx.strokeStyle = customer.isOjol ? customer.platform.badgeBg : (customer.isQRIS ? '#0284c7' : '#c88d3a');
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 10); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
    ctx.beginPath(); ctx.moveTo(bx + 2, by + 13); ctx.lineTo(bx - 7, by + 19); ctx.lineTo(bx + 2, by + 25); ctx.closePath(); ctx.fill();

    if (customer.isOjol) {
      const delivIdx = customer.platform.id === 'grab' ? 1 : customer.platform.id === 'shopeefood' ? 2 : 0;
      const brandName = (econ && econ.deliveryBrands && econ.deliveryBrands[delivIdx]) || customer.platform.brand;
      ctx.fillStyle = customer.platform.badgeBg;
      ctx.beginPath(); ctx.roundRect(bx + 5, by + 4, bw - 10, 14, 5); ctx.fill();
      ctx.fillStyle = customer.platform.badgeText;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, brandName, bx + bw / 2, by + 11.2, bw - 16, 8.8, 6.8, 800);
    } else {
      const dispName = customer.isRegular ? `❤️${customer.style.name}` : customer.style.name;
      ctx.fillStyle = customer.isRegular ? '#be123c' : '#5e1a0f'; ctx.textAlign = 'left'; ctx.textBaseline = 'top';
      this._drawFitText(ctx, dispName, bx + 7, by + 4.5, bw - 46, 9.0, 6.8, 800);
      const ewalletLbl = (econ && econ.ewalletName) || 'DANA';
      ctx.fillStyle = customer.isQRIS ? '#0284c7' : '#1b6e35'; ctx.textAlign = 'right';
      this._drawFitText(ctx, customer.isQRIS ? ewalletLbl : 'Tunai', bx + bw - 7, by + 5.5, 44, 8.2, 6.4, 800);
    }

    const wantIcon = customer.wantedVariant === 'lamb' ? '🐐Kambing' : customer.wantedVariant === 'chicken' ? '🍗Ayam' : '🥩Sapi';
    ctx.fillStyle = '#1e293b'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, `${wantIcon} • ${customer.qtyReceived}/${customer.qtyWanted}p`, bx + bw / 2, by + 27.5, bw - 10, 10.0, 7.2, 800);
    ctx.restore();
  }

  _drawSlidingRainGlass(ctx, L, state, particles) {
    const { w, streetH, eaveY, glassBtn } = L;
    const openRatio = state.glass.pos;
    const isRain = state.isPrecipitating();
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
      particles.drawGlassDroplets(ctx, paneX, glassTop + 3, paneW, glassH - 7);
      ctx.fillStyle = '#c2ccd6'; ctx.fillRect(paneX, glassTop + 2, 4, glassH - 5);
      const handleY = glassTop + glassH * 0.45;
      ctx.fillStyle = '#e2e9f0'; ctx.strokeStyle = '#384048'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.roundRect(paneX + 8, handleY - 12, 6, 24, 3); ctx.fill(); ctx.stroke();
    }

    const needCloseWarn = isRain && !state.getActiveLocationObj().rainShield && state.glass.userTarget > 0.45;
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
    const stTex = sprites.get('stainless');
    if (stTex) { ctx.fillStyle = ctx.createPattern(stTex, 'repeat'); ctx.fillRect(0, counterTop, w, trayZoneH); }
    else { ctx.fillStyle = '#9aa2aa'; ctx.fillRect(0, counterTop, w, trayZoneH); }

    const shade = ctx.createLinearGradient(0, counterTop, 0, counterTop + trayZoneH);
    shade.addColorStop(0, 'rgba(20, 12, 8, 0.62)'); shade.addColorStop(0.12, 'rgba(255, 224, 170, 0.22)'); shade.addColorStop(1, 'rgba(10, 6, 4, 0.68)');
    ctx.fillStyle = shade; ctx.fillRect(0, counterTop, w, trayZoneH);

    const railGrad = ctx.createLinearGradient(0, counterTop - 2, 0, counterTop + 6);
    railGrad.addColorStop(0, '#eef4f8'); railGrad.addColorStop(0.5, '#8c96a0'); railGrad.addColorStop(1, '#3b4046');
    ctx.fillStyle = railGrad; ctx.fillRect(0, counterTop - 2, w, 7);

    const qImg = sprites.get('qrisStand');
    if (qImg) {
      ctx.save();
      if (state.qrisFlashTimer > 0.05) { ctx.shadowColor = `rgba(16, 142, 233, ${state.qrisFlashTimer})`; ctx.shadowBlur = 18; }
      ctx.drawImage(qImg, qrisStand.x, qrisStand.y, qrisStand.w, qrisStand.h);
      ctx.restore();
    }

    const cup = state.mixingCup || {};
    const cb = state.cutBoard || {};
    for (const t of trays) {
      const inCup = (t.meatKey && cup.meatType === t.meatKey)
        || (t.id === 'daun_bawang' && cup.hasScallion)
        || (t.id === 'bawang_bombay' && cup.hasBombay)
        || (t.id === 'bumbu_kari' && cup.hasCurry)
        || (t.id === 'cabai_rawit' && cup.hasChili)
        || (t.id === 'acar_timun' && cb.hasAcar)
        || (t.id === 'kuah_cuko' && cb.hasCuko)
        || (t.id === 'sambal_cabai' && cb.hasSambal);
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
        ctx.strokeStyle = 'rgba(92, 224, 120, 0.9)'; ctx.lineWidth = 1.5;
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
      if (state.oilDrizzleAnim > 0) {
        ctx.translate(oilBottles.cx, oilBottles.cy);
        ctx.rotate(Math.sin(state.oilDrizzleAnim * Math.PI) * 0.35);
        ctx.drawImage(botImg, -oilBottles.w / 2, -oilBottles.h / 2, oilBottles.w, oilBottles.h);
      } else {
        ctx.drawImage(botImg, oilBottles.x, oilBottles.y, oilBottles.w, oilBottles.h);
      }
      ctx.restore();
    }

    // Dual Wallet / HP Icon
    const phoneId = state.save.phoneId;
    ctx.fillStyle = phoneId === 'hp_flagship' ? 'rgba(30, 27, 75, 0.92)' : 'rgba(14, 30, 52, 0.90)';
    ctx.strokeStyle = phoneId === 'hp_flagship' ? '#fbbf24' : '#38bdf8';
    ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.roundRect(walletBtn.x, walletBtn.y, walletBtn.w, walletBtn.h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const ewalletLbl = (state.getEconomy && state.getEconomy().ewalletName) || 'DANA';
    this._drawFitText(ctx, ewalletLbl, walletBtn.x + walletBtn.w / 2, walletBtn.y + walletBtn.h * 0.34, walletBtn.w - 4, 7.6, 5.4, 900);
    ctx.fillStyle = '#86efac';
    this._drawFitText(ctx, 'Tunai', walletBtn.x + walletBtn.w / 2, walletBtn.y + walletBtn.h * 0.70, walletBtn.w - 4, 7.4, 5.8, 800);

    // Clean Griddle Hygiene Button
    const hyg = Math.round(state.save.hygiene);
    const dirty = hyg < 45;
    ctx.fillStyle = dirty ? 'rgba(127, 29, 29, 0.92)' : 'rgba(20, 34, 38, 0.90)';
    ctx.strokeStyle = dirty ? '#fde047' : '#5eead4';
    ctx.lineWidth = dirty ? 1.8 : 1.1;
    ctx.beginPath(); ctx.roundRect(cleanBtn.x, cleanBtn.y, cleanBtn.w, cleanBtn.h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = dirty ? '#fef08a' : '#99f6e4';
    ctx.font = '800 9px sans-serif';
    ctx.fillText('🧹', cleanBtn.x + cleanBtn.w / 2, cleanBtn.y + cleanBtn.h * 0.34);
    this._drawFitText(ctx, `${hyg}%`, cleanBtn.x + cleanBtn.w / 2, cleanBtn.y + cleanBtn.h * 0.74, cleanBtn.w - 4, 7.4, 5.8, 800);

    const tisImg = sprites.get(propLvl >= 2 ? 'tissuePro' : 'tissueCloth');
    if (tisImg) ctx.drawImage(tisImg, tissueBox.x, tissueBox.y, tissueBox.w, tissueBox.h);
    ctx.restore();
  }

  _drawStoveBayAndLpg(ctx, L, state) {
    const { w, workTop, workH, lpgTank, burnerFlameZone, flameBtns } = L;
    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, workTop, 0, workTop + workH);
    bgGrad.addColorStop(0, '#261e1c'); bgGrad.addColorStop(0.65, '#161110'); bgGrad.addColorStop(1, '#0b0807');
    ctx.fillStyle = bgGrad; ctx.fillRect(0, workTop, w, workH);

    ctx.fillStyle = '#0b090a'; ctx.strokeStyle = '#474f57'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h, 7); ctx.fill(); ctx.stroke();

    ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(lpgTank.x + lpgTank.w - 4, lpgTank.y + 12); ctx.quadraticCurveTo(burnerFlameZone.x - 2, lpgTank.y + 18, burnerFlameZone.x + 10, burnerFlameZone.y + burnerFlameZone.h * 0.6); ctx.stroke();

    const pipeY = burnerFlameZone.y + burnerFlameZone.h - 6;
    ctx.fillStyle = '#383e45'; ctx.fillRect(burnerFlameZone.x + 8, pipeY, burnerFlameZone.w - 16, 4);

    const fl = state.griddle.flameLevel;
    if (fl > 0 && state.save.lpgPercent > 0) {
      const flameCount = 11, step = (burnerFlameZone.w - 22) / (flameCount - 1), maxH = fl === 1 ? 8 : fl === 2 ? 15 : 22;
      const glow = ctx.createRadialGradient(burnerFlameZone.x + burnerFlameZone.w / 2, pipeY, 4, burnerFlameZone.x + burnerFlameZone.w / 2, pipeY - 4, burnerFlameZone.w * 0.58);
      glow.addColorStop(0, fl === 3 ? 'rgba(255, 120, 35, 0.52)' : 'rgba(56, 189, 248, 0.42)'); glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow; ctx.fillRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h);
      for (let i = 0; i < flameCount; i++) {
        const fx = burnerFlameZone.x + 11 + i * step;
        const fh = Math.max(4, maxH + Math.sin(this.time * (18 + i * 2) + i) * (1.8 + fl * 0.9));
        if (fl >= 2) {
          ctx.fillStyle = fl === 3 ? 'rgba(255, 132, 32, 0.85)' : 'rgba(255, 170, 50, 0.55)';
          ctx.beginPath(); ctx.moveTo(fx - 4.5, pipeY); ctx.quadraticCurveTo(fx, pipeY - fh * 1.15, fx + 4.5, pipeY); ctx.closePath(); ctx.fill();
        }
        ctx.fillStyle = 'rgba(56, 195, 255, 0.94)';
        ctx.beginPath(); ctx.moveTo(fx - 3.2, pipeY); ctx.quadraticCurveTo(fx, pipeY - fh * 0.85, fx + 3.2, pipeY); ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(224, 247, 255, 0.96)'; ctx.beginPath(); ctx.arc(fx, pipeY - 2.2, 1.5, 0, Math.PI * 2); ctx.fill();
      }
    } else if (state.save.lpgPercent <= 0) {
      ctx.fillStyle = '#fca5a5'; ctx.font = '800 9.5px -apple-system, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('LPG HABIS', burnerFlameZone.x + burnerFlameZone.w / 2, burnerFlameZone.y + burnerFlameZone.h / 2);
    }

    for (const btn of flameBtns) {
      const active = state.griddle.flameLevel === btn.level;
      ctx.fillStyle = active ? btn.color : 'rgba(34, 30, 32, 0.92)';
      ctx.strokeStyle = active ? '#fff3cc' : 'rgba(200, 190, 180, 0.28)';
      ctx.lineWidth = active ? 1.8 : 1;
      ctx.beginPath(); ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6); ctx.fill(); ctx.stroke();
      ctx.fillStyle = active ? '#ffffff' : '#d6ccc2';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, btn.short, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5, btn.w - 4, 9, 6.6, 800);
    }

    const pct = Math.round(state.save.lpgPercent), isUpgraded = (state.save.upgrades.lpg_tank || 1) >= 3, isLow = pct <= 20;
    ctx.fillStyle = 'rgba(16, 20, 18, 0.92)';
    ctx.strokeStyle = isLow ? '#ff5252' : (isUpgraded ? '#f472b6' : '#4ade80');
    ctx.lineWidth = isLow ? 2 : 1.3;
    ctx.beginPath(); ctx.roundRect(lpgTank.x, lpgTank.y, lpgTank.w, lpgTank.h, 9); ctx.fill(); ctx.stroke();

    const lpgImgW = Math.min(28, Math.round(lpgTank.w * 0.28));
    const lpgImg = sprites.get(isUpgraded ? 'lpgBright' : 'lpgMelon');
    if (lpgImg) ctx.drawImage(lpgImg, lpgTank.x + 2, lpgTank.y + 3, lpgImgW, lpgTank.h - 6);

    const tx = lpgTank.x + lpgImgW + 4, tw = Math.max(24, lpgTank.w - lpgImgW - 8);
    ctx.fillStyle = isLow ? '#ff8a80' : '#dcfce7'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, `LPG ${pct}%`, tx, lpgTank.y + lpgTank.h * 0.24, tw, 8.8, 6.5, 800);
    const barY = Math.round(lpgTank.y + lpgTank.h * 0.46);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.beginPath(); ctx.roundRect(tx, barY, tw, 5.5, 3); ctx.fill();
    ctx.fillStyle = pct > 35 ? '#4ade80' : pct > 15 ? '#facc15' : '#ef4444';
    ctx.beginPath(); ctx.roundRect(tx, barY, Math.max(2, tw * (pct / 100)), 5.5, 3); ctx.fill();
    ctx.fillStyle = isLow ? '#fde047' : '#a7f3d0';
    this._drawFitText(ctx, pct <= 25 && state.save.stock.lpg > 0 ? 'Ganti!' : `Stok: ${state.save.stock.lpg}`, tx, lpgTank.y + lpgTank.h * 0.78, tw, 8.2, 6.4, 700);
    ctx.restore();
  }

  // ==================== HOT ALUMINUM TABLE WITH ROUJIAMO DISPLAY RACK + REAL PHOTO FOOD SPRITES ====================
  _drawHotAluminumTable(ctx, L, state, hands) {
    const { plate, displayRack, meatZone, addBeefBtn, addChickenBtn, trashBtn, bunSpot, bunWarmZone, extraSlots, wrapper } = L;
    const temp = state.griddle.temp;
    const heatRatio = Math.max(0, Math.min(1, (temp - 28) / 100));

    ctx.save();
    if (heatRatio > 0.25) { ctx.shadowColor = `rgba(255, 110, 30, ${heatRatio * 0.48})`; ctx.shadowBlur = 18; }
    ctx.fillStyle = '#474f57';
    ctx.beginPath(); ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 11); ctx.fill();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.beginPath(); ctx.roundRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6, 8); ctx.clip();
    const zImg = sprites.get('zincPlate');
    if (zImg) ctx.drawImage(zImg, plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    // Subtle dark cooking grease patina when hygiene drops!
    if (state.save.hygiene < 75) {
      const dirtAlpha = Math.min(0.42, ((75 - state.save.hygiene) / 75) * 0.42);
      ctx.fillStyle = `rgba(38, 18, 6, ${dirtAlpha})`;
      ctx.fillRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    }
    if (state.cartLightOn) {
      const lampSpot = ctx.createRadialGradient(plate.x + plate.w * 0.46, plate.y + plate.h * 0.42, 12, plate.x + plate.w * 0.46, plate.y + plate.h * 0.46, plate.w * 0.65);
      lampSpot.addColorStop(0, 'rgba(255, 234, 180, 0.24)'); lampSpot.addColorStop(1, 'rgba(15, 10, 8, 0.22)');
      ctx.fillStyle = lampSpot; ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
    }
    ctx.restore();

    ctx.strokeStyle = '#d4dde6'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(plate.x + 1.5, plate.y + 1.5, plate.w - 3, plate.h - 3, 10); ctx.stroke();

    // Top bezel strip (dedicated 18px above plate): LEFT = 1-tap Store Open/Close-to-Cook Pill, RIGHT = Temperature Pill!
    const tempPillW = 52, tempPillX = plate.x + plate.w - tempPillW - 2, tempPillY = plate.y - 16.5;
    const stb = L.storeToggleBtn || { x: plate.x + 2, y: tempPillY, w: Math.min(Math.max(82, tempPillX - plate.x - 6), 168), h: 15 };
    const isClosedPrep = !state.storeOpen;
    const openTxt = state.closingQueueMode
      ? `⏳ Tutup stlh antrean`
      : isClosedPrep
        ? `🔒 TUTUP (Masak Stok) • Buka`
        : `🟢 Buka ${state.shiftOpenClock || state.getClockText()} • Tutup Masak`;
    ctx.fillStyle = state.closingQueueMode
      ? 'rgba(154, 52, 18, 0.92)'
      : isClosedPrep ? 'rgba(146, 64, 14, 0.95)' : 'rgba(15, 36, 26, 0.92)';
    ctx.strokeStyle = state.closingQueueMode
      ? '#fdba74'
      : isClosedPrep ? '#fde047' : 'rgba(105, 224, 131, 0.6)';
    ctx.lineWidth = isClosedPrep ? 1.5 : 1.1;
    ctx.beginPath(); ctx.roundRect(stb.x, stb.y, stb.w, stb.h, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = state.closingQueueMode ? '#ffedd5' : isClosedPrep ? '#fef08a' : '#bbf7d0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, openTxt, stb.x + stb.w / 2, stb.y + stb.h / 2 + 0.3, stb.w - 8, 8.0, 5.8, 800);

    const isHot = temp >= 115, isCold = temp < 85;
    ctx.fillStyle = isHot ? '#b91c1c' : isCold ? '#1e3a5f' : '#92400e';
    ctx.strokeStyle = isHot ? '#fcd34d' : isCold ? '#7dd3fc' : '#fdba74';
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.roundRect(tempPillX, tempPillY, tempPillW, 15, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, `${Math.round(temp)}°C`, tempPillX + tempPillW / 2, tempPillY + 7.7, tempPillW - 8, 8.4, 6.8, 800);

    // ROW 1: 3-Section Warm Martabak Box Display Rack
    this._drawRoujiamoDisplayRack(ctx, L, state);
    // ROW 2: Huge Seasoned Black Iron Flat Martabak Wok (3 Simultaneous Frying Slots!)
    this._drawBlackFlatMartabakWok(ctx, L, state);
    // ROW 3: Quick Egg / Cheese / Discard Buttons
    const cup = state.mixingCup || {};
    const needEgg = (cup.chickenEggs || 0) + (cup.duckEggs || 0) === 0;
    this._drawPlateBtn(ctx, L.addChickenEggBtn, `+🥚Ayam ${state.save.stock.eggs || 0}`, needEgg && (state.save.stock.eggs || 0) > 0);
    this._drawPlateBtn(ctx, L.addDuckEggBtn, `+🦆Bebek ${state.save.stock.duckEggs || 0}`, false);
    this._drawPlateBtn(ctx, L.addCheeseBtn, `+🧀Keju ${state.save.stock.cheese || 0}`, !!cup.hasCheese);
    this._drawPlateBtn(ctx, L.trashBtn, '🗑️ Buang', false, true);
    // ROW 4: 4 Authentic Martabak Work Stations!
    this._drawDoughStation(ctx, L.doughZone, state);
    this._drawMixingCupStation(ctx, L.cupZone, state);
    this._drawCutBoardStation(ctx, L.cutZone, state, hands);
    this._drawMartabakBoxStack(ctx, L.boxZone, state);
    ctx.restore();
  }

  // 3-SECTION WARM DISPLAY RACK: 🥩 SAPI | 🍗 AYAM | 🐐 KAMBING (Real Martabak Boxes!)
  _drawRoujiamoDisplayRack(ctx, L, state) {
    this._drawDisplayHalf(ctx, L.displayBeefRack, state, 'beef');
    this._drawDisplayHalf(ctx, L.displayChickenRack, state, 'chicken');
    this._drawDisplayHalf(ctx, L.displayLambRack, state, 'lamb');
  }

  _drawDisplayHalf(ctx, rack, state, variant) {
    const isBeef = variant === 'beef';
    const isLamb = variant === 'lamb';
    const items = state.getDisplayItems ? state.getDisplayItems(variant) : [];
    const count = items.length;
    const cap = state.getDisplaySlotCap ? state.getDisplaySlotCap() : 25;
    const front = state.getFrontCustomer();
    const cb = state.cutBoard || {};
    const holdingMatch = cb.stage === 'boxed' && ((cb.meatType || 'beef') === variant);
    const canPut = holdingMatch && count < cap;
    const customerWants = !holdingMatch && front && front.qtyReceived < front.qtyWanted && count > 0;
    const isWantedMatch = customerWants && (!front.wantedVariant || front.wantedVariant === variant);
    const pulse = (canPut || isWantedMatch) ? (0.65 + Math.sin(this.time * 7) * 0.35) : 0;

    ctx.save();
    ctx.fillStyle = isLamb
      ? (count > 0 ? 'rgba(54, 18, 42, 0.90)' : 'rgba(28, 12, 24, 0.78)')
      : isBeef
        ? (count > 0 ? 'rgba(56, 20, 14, 0.90)' : 'rgba(28, 14, 12, 0.78)')
        : (count > 0 ? 'rgba(54, 34, 12, 0.90)' : 'rgba(26, 20, 12, 0.78)');
    ctx.strokeStyle = canPut
      ? `rgba(253, 224, 71, ${pulse})`
      : isWantedMatch
        ? `rgba(74, 222, 128, ${pulse})`
        : isLamb ? 'rgba(232, 121, 249, 0.55)' : isBeef ? 'rgba(248, 113, 113, 0.50)' : 'rgba(251, 191, 36, 0.50)';
    ctx.lineWidth = (canPut || isWantedMatch) ? 2.0 : 1.15;
    ctx.beginPath(); ctx.roundRect(rack.x, rack.y, rack.w, rack.h, 6.5); ctx.fill(); ctx.stroke();

    const pillW = Math.min(Math.round(rack.w * 0.66), 62);
    const pillX = rack.x + rack.w - pillW - 2.5;
    const pillY = rack.y + 3;
    const pillH = rack.h - 6;

    const boxImg = sprites.get('martabakBoxClosed') || sprites.get('packedRoujiamo');
    const itemSize = Math.min(rack.h - 4, 22);
    const stepX = Math.max(8, Math.min(13, itemSize * 0.55));
    for (let i = 0; i < count; i++) {
      const ix = rack.x + 4 + itemSize * 0.44 + i * stepX;
      if (ix + itemSize * 0.35 > pillX - 1) break;
      if (boxImg) this._drawFit(ctx, boxImg, ix, rack.cy, itemSize * 1.15, itemSize);
    }

    ctx.fillStyle = canPut
      ? 'rgba(180, 83, 9, 0.95)'
      : isWantedMatch
        ? 'rgba(21, 128, 61, 0.95)'
        : isLamb ? 'rgba(112, 26, 117, 0.90)' : isBeef ? 'rgba(127, 29, 29, 0.88)' : 'rgba(146, 64, 14, 0.88)';
    ctx.beginPath(); ctx.roundRect(pillX, pillY, pillW, pillH, 4.5); ctx.fill();

    ctx.fillStyle = canPut ? '#fef08a' : isWantedMatch ? '#dcfce7' : '#fff7ed';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const icon = isLamb ? '🐐' : isBeef ? '🥩' : '🍗';
    const shortName = isLamb ? 'Kmb' : isBeef ? 'Sapi' : 'Ayam';
    const labelTxt = canPut
      ? `+${shortName} ${count}/${cap}`
      : isWantedMatch
        ? `⚡${shortName} ${count}`
        : `${icon}${shortName} ${count}/${cap}`;
    this._drawFitText(ctx, labelTxt, pillX + pillW / 2, pillY + pillH / 2 + 0.5, pillW - 4, 7.8, 5.6, 900);
    ctx.restore();
  }

  _drawPlateBtn(ctx, rect, label, pulseGlow = false, isDanger = false) {
    ctx.save();
    ctx.fillStyle = isDanger ? 'rgba(65, 22, 18, 0.88)' : (pulseGlow ? 'rgba(195, 48, 22, 0.94)' : 'rgba(28, 18, 14, 0.88)');
    ctx.strokeStyle = pulseGlow ? '#fde047' : (isDanger ? 'rgba(255, 130, 120, 0.45)' : 'rgba(245, 193, 86, 0.45)');
    ctx.lineWidth = pulseGlow ? 1.7 : 1.1;
    ctx.beginPath(); ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = isDanger ? '#ffc7c2' : '#fff5e0';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5, rect.w - 4, 8.2, 5.8, 800);
    ctx.restore();
  }

  // ==================== HUGE SEASONED BLACK IRON FLAT MARTABAK WOK (3 SIMULTANEOUS SLOTS!) ====================
  _drawBlackFlatMartabakWok(ctx, L, state) {
    const wz = L.wokZone;
    const temp = state.griddle.temp;
    const isHot = temp >= 105;

    ctx.save();
    // Heavy black iron flat Martabak pan rim & dark seasoned surface
    const panGrad = ctx.createLinearGradient(wz.x, wz.y, wz.x, wz.y + wz.h);
    panGrad.addColorStop(0, '#2a2625');
    panGrad.addColorStop(0.5, '#191615');
    panGrad.addColorStop(1, '#262120');
    ctx.fillStyle = panGrad;
    ctx.strokeStyle = isHot ? 'rgba(251, 146, 60, 0.65)' : '#52525b';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(wz.x, wz.y, wz.w, wz.h, 12); ctx.fill(); ctx.stroke();

    // Golden glistening hot frying oil pool shimmering in center of flat wok!
    const oilGrad = ctx.createRadialGradient(wz.cx, wz.cy + 2, 6, wz.cx, wz.cy + 2, wz.w * 0.48);
    oilGrad.addColorStop(0, isHot ? 'rgba(245, 178, 52, 0.34)' : 'rgba(180, 128, 42, 0.18)');
    oilGrad.addColorStop(0.7, isHot ? 'rgba(194, 114, 24, 0.20)' : 'rgba(120, 82, 24, 0.10)');
    oilGrad.addColorStop(1, 'rgba(20, 16, 14, 0)');
    ctx.fillStyle = oilGrad;
    ctx.beginPath(); ctx.roundRect(wz.x + 3, wz.y + 3, wz.w - 6, wz.h - 6, 9); ctx.fill();

    // Subtle frying oil shimmer bubbles when hot
    if (isHot) {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.28)';
      for (let b = 0; b < 7; b++) {
        const bx = wz.x + 14 + ((b * 43 + this.time * 12) % Math.max(20, wz.w - 28));
        const by = wz.y + 10 + ((b * 19) % Math.max(12, wz.h - 20));
        ctx.beginPath(); ctx.arc(bx, by, 1.3 + Math.sin(this.time * 8 + b) * 0.6, 0, Math.PI * 2); ctx.fill();
      }
    }

    const burnLimit = state.getWokBurnLimit ? state.getWokBurnLimit() : 136;
    const doughReady = state.doughWork?.stage === 'ready';
    const cupReady = (state.mixingCup?.whiskProgress || 0) >= 95 && !!state.mixingCup?.meatType;

    for (const sRect of L.wokSlots) {
      const slot = (state.wokSlots && state.wokSlots[sRect.slotIndex]) || { stage: 'empty' };
      const pulse = 0.6 + Math.sin(this.time * 7.5) * 0.4;
      const isTargetEmpty = slot.stage === 'empty' && doughReady;
      const isTargetSkin = slot.stage === 'skin' && cupReady;
      const isFlipReady = slot.stage === 'frying1' && slot.side1Cook >= 78;
      const isLiftReady = slot.stage === 'frying2' && slot.side2Cook >= 78;
      const isBurnDanger = (slot.stage === 'frying1' && slot.side1Cook >= burnLimit - 20)
        || (slot.stage === 'frying2' && slot.side2Cook >= burnLimit - 20);

      ctx.save();
      ctx.strokeStyle = slot.stage === 'burnt'
        ? '#ef4444'
        : isBurnDanger
          ? `rgba(239, 68, 68, ${pulse})`
          : (isFlipReady || isLiftReady || isTargetEmpty)
            ? `rgba(74, 222, 128, ${pulse})`
            : (isTargetSkin || slot.stage === 'filled')
              ? `rgba(253, 224, 71, ${pulse})`
              : 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = (isTargetEmpty || isTargetSkin || isFlipReady || isLiftReady || isBurnDanger) ? 2 : 1;
      ctx.setLineDash(slot.stage === 'empty' ? [3, 3] : []);
      ctx.beginPath(); ctx.roundRect(sRect.x, sRect.y, sRect.w, sRect.h, 7); ctx.stroke();
      ctx.setLineDash([]);

      const imgW = sRect.w * 0.90;
      const imgH = Math.max(22, sRect.h - 14);
      const cyFood = sRect.y + 13 + imgH / 2;

      if (slot.stage === 'empty') {
        ctx.fillStyle = isTargetEmpty ? '#86efac' : 'rgba(255, 232, 196, 0.42)';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        this._drawFitText(ctx, isTargetEmpty ? '⬇️ Bentang Kulit' : `🔥 Wajan ${sRect.slotIndex + 1}`, sRect.cx, sRect.cy, sRect.w - 6, 8.2, 5.8, 800);
      } else if (slot.stage === 'skin') {
        // Translucent stretched thin Martabak dough skin sizzling on hot oil!
        ctx.fillStyle = 'rgba(252, 245, 226, 0.88)';
        ctx.strokeStyle = 'rgba(232, 210, 165, 0.95)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.roundRect(sRect.cx - imgW * 0.46, cyFood - imgH * 0.44, imgW * 0.92, imgH * 0.88, 9); ctx.fill(); ctx.stroke();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.beginPath(); ctx.ellipse(sRect.cx, cyFood, imgW * 0.32, imgH * 0.25, 0, 0, Math.PI * 2); ctx.fill();
        this._drawWokStatusPill(ctx, sRect, isTargetSkin ? '⬇️ Tuang Kocokan!' : '⚪ Kulit Siap', isTargetSkin ? '#b45309' : '#334155', isTargetSkin ? '#fef08a' : '#f1f5f9');
      } else if (slot.stage === 'filled') {
        const openImg = sprites.get('martabakOpen');
        if (openImg) this._drawFit(ctx, openImg, sRect.cx, cyFood, imgW, imgH);
        // Visual folded flaps for folds 1..4!
        if (slot.folds > 0) {
          ctx.fillStyle = 'rgba(244, 232, 200, 0.88)';
          ctx.strokeStyle = '#c8a972'; ctx.lineWidth = 1;
          const fw = imgW * 0.78, fh = imgH * 0.78;
          if (slot.folds >= 1) { ctx.fillRect(sRect.cx - fw / 2, cyFood - fh / 2, fw, fh * 0.28); }
          if (slot.folds >= 2) { ctx.fillRect(sRect.cx - fw / 2, cyFood + fh * 0.22, fw, fh * 0.28); }
          if (slot.folds >= 3) { ctx.fillRect(sRect.cx - fw / 2, cyFood - fh / 2, fw * 0.32, fh); }
        }
        this._drawWokStatusPill(ctx, sRect, `✉️ Lipat ${slot.folds}/4`, '#92400e', '#fef08a');
      } else if (slot.stage === 'frying1' || slot.stage === 'frying2') {
        const cook = slot.stage === 'frying1' ? slot.side1Cook : slot.side2Cook;
        const paleImg = sprites.get('martabakPale');
        const goldImg = sprites.get('martabakGolden');
        const goldenT = Math.max(0, Math.min(1, (cook - 15) / 72));
        if (paleImg && goldImg) {
          ctx.save();
          if (slot.stage === 'frying1') {
            ctx.globalAlpha = 1 - goldenT * 0.85;
            this._drawFit(ctx, paleImg, sRect.cx, cyFood, imgW, imgH);
            ctx.globalAlpha = goldenT;
            this._drawFit(ctx, goldImg, sRect.cx, cyFood, imgW, imgH);
          } else {
            // Side 2 already shows the crispy golden top from Side 1, deepening gently!
            ctx.globalAlpha = 0.25 * (1 - goldenT);
            this._drawFit(ctx, paleImg, sRect.cx, cyFood, imgW, imgH);
            ctx.globalAlpha = 0.75 + 0.25 * goldenT;
            this._drawFit(ctx, goldImg, sRect.cx, cyFood, imgW, imgH);
          }
          // Subtle overcook darkening past 112%
          if (cook > 112) {
            ctx.globalAlpha = Math.min(0.65, (cook - 112) / 36);
            ctx.fillStyle = '#1c0f08';
            ctx.beginPath(); ctx.roundRect(sRect.cx - imgW * 0.42, cyFood - imgH * 0.42, imgW * 0.84, imgH * 0.84, 6); ctx.fill();
          }
          ctx.restore();
        }
        const vIc = slot.meatType === 'lamb' ? '🐐' : slot.meatType === 'chicken' ? '🍗' : '🥩';
        let txt, bg, fg;
        if (slot.stage === 'frying1') {
          if (isBurnDanger) { txt = `⚠️BALIK! ${Math.round(cook)}%`; bg = '#b91c1c'; fg = '#fef08a'; }
          else if (isFlipReady) { txt = `🔄BALIK ${vIc}`; bg = '#15803d'; fg = '#dcfce7'; }
          else { txt = `${vIc}S1 ${Math.round(cook)}%🛢️`; bg = '#78350f'; fg = '#fde68a'; }
        } else {
          if (isBurnDanger) { txt = `⚠️ANGKAT!`; bg = '#b91c1c'; fg = '#fef08a'; }
          else if (isLiftReady) { txt = `✓ANGKAT ${vIc}`; bg = '#15803d'; fg = '#dcfce7'; }
          else { txt = `${vIc}S2 ${Math.round(cook)}%🛢️`; bg = '#9a3412'; fg = '#ffedd5'; }
        }
        this._drawWokStatusPill(ctx, sRect, txt, bg, fg);
      } else if (slot.stage === 'burnt') {
        const goldImg = sprites.get('martabakGolden');
        if (goldImg) {
          ctx.save();
          this._drawFit(ctx, goldImg, sRect.cx, cyFood, imgW, imgH);
          ctx.globalAlpha = 0.78;
          ctx.fillStyle = '#140c08';
          ctx.beginPath(); ctx.roundRect(sRect.cx - imgW * 0.44, cyFood - imgH * 0.44, imgW * 0.88, imgH * 0.88, 6); ctx.fill();
          ctx.restore();
        }
        this._drawWokStatusPill(ctx, sRect, '🔥 GOSONG (Buang)', '#991b1b', '#fecaca');
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawWokStatusPill(ctx, rect, text, bgColor, textColor) {
    ctx.fillStyle = bgColor;
    ctx.beginPath(); ctx.roundRect(rect.x + 1.5, rect.y + 1, rect.w - 3, 12.5, 5); ctx.fill();
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    this._drawFitText(ctx, text, rect.cx, rect.y + 7.4, rect.w - 6, 7.6, 5.4, 900);
  }

  // ==================== STATION 1 (COL 1): MEJA BANTING & PUTAR KULIT ADONAN ====================
  _drawDoughStation(ctx, z, state) {
    const d = state.doughWork || { stage: 'empty', stretches: 0, maxStretches: 4, spinAngle: 0 };
    const needDough = d.stage === 'empty' && state.wokSlots.some((s) => s.stage === 'empty') && (state.save.stock.buns || 0) > 0;
    const isReady = d.stage === 'ready';

    ctx.save();
    ctx.fillStyle = 'rgba(30, 34, 40, 0.56)';
    ctx.strokeStyle = isReady ? '#4ade80' : (d.stage === 'stretching' || needDough ? '#fde047' : 'rgba(200, 210, 220, 0.35)');
    ctx.lineWidth = (isReady || d.stage === 'stretching') ? 2 : 1.1;
    ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 8); ctx.fill(); ctx.stroke();

    const imgAreaH = Math.max(20, z.h - 15);
    const cy = z.y + imgAreaH * 0.5 + 1;

    if (d.stage === 'empty') {
      const bowl = sprites.get('martabakDoughBowl');
      if (bowl && (state.save.stock.buns || 0) > 0) {
        this._drawFit(ctx, bowl, z.cx, cy, z.w * 0.82, imgAreaH * 0.92);
      }
    } else {
      // Visual expanding spinning oily Martabak dough skin!
      const prog = Math.min(1, d.stretches / Math.max(1, d.maxStretches));
      const rx = z.w * (0.20 + prog * 0.24);
      const ry = imgAreaH * (0.24 + prog * 0.22);
      ctx.save();
      ctx.translate(z.cx, cy);
      ctx.rotate(d.spinAngle || 0);
      const dg = ctx.createRadialGradient(-2, -2, 2, 0, 0, Math.max(rx, ry));
      dg.addColorStop(0, 'rgba(255, 252, 244, 0.94)');
      dg.addColorStop(0.75, 'rgba(244, 232, 206, 0.86)');
      dg.addColorStop(1, 'rgba(222, 204, 168, 0.78)');
      ctx.fillStyle = dg;
      ctx.strokeStyle = isReady ? '#86efac' : '#e5c993';
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = isReady ? 'rgba(21, 128, 61, 0.95)' : 'rgba(18, 12, 8, 0.88)';
    ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + z.h - 13, z.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = isReady ? '#dcfce7' : (d.stage === 'stretching' ? '#fef08a' : '#ffe4b5');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lbl = isReady
      ? '✓ Bentang!'
      : d.stage === 'stretching'
        ? `🌀 Putar ${d.stretches}/${d.maxStretches}`
        : `⚪ Kulit (${state.save.stock.buns || 0})`;
    this._drawFitText(ctx, lbl, z.cx, z.y + z.h - 7.2, z.w - 6, 7.6, 5.4, 800);
    ctx.restore();
  }

  // ==================== STATION 2 (COL 2): GELAS KOCOKAN STAINLESS ====================
  _drawMixingCupStation(ctx, z, state) {
    const cup = state.mixingCup || {};
    const eggs = (cup.chickenEggs || 0) + (cup.duckEggs || 0);
    const hasMeat = !!cup.meatType;
    const isReady = cup.whiskProgress >= 95 && eggs > 0 && hasMeat;
    const canWhisk = eggs > 0 && hasMeat && !isReady;

    ctx.save();
    ctx.fillStyle = 'rgba(24, 28, 36, 0.66)';
    ctx.strokeStyle = isReady ? '#4ade80' : (canWhisk ? '#fde047' : 'rgba(200, 210, 220, 0.35)');
    ctx.lineWidth = (isReady || canWhisk) ? 2 : 1.1;
    ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 8); ctx.fill(); ctx.stroke();

    const imgAreaH = Math.max(20, z.h - 15);
    const cupImg = sprites.get('martabakCup');
    if (cupImg) {
      ctx.save();
      ctx.globalAlpha = eggs > 0 || hasMeat ? 1.0 : 0.55;
      this._drawFit(ctx, cupImg, z.cx, z.y + imgAreaH * 0.52 + 1, z.w * 0.78, imgAreaH * 0.90);
      ctx.restore();
    }

    // Top mini contents badge inside cup (e.g. "🥚2 🥩 🥬")
    if (eggs > 0 || hasMeat || cup.hasCheese) {
      const parts = [];
      if (cup.chickenEggs > 0) parts.push(`🥚${cup.chickenEggs}`);
      if (cup.duckEggs > 0) parts.push(`🦆${cup.duckEggs}`);
      if (cup.meatType === 'beef') parts.push('🥩');
      else if (cup.meatType === 'chicken') parts.push('🍗');
      else if (cup.meatType === 'lamb') parts.push('🐐');
      if (cup.hasScallion) parts.push('🥬');
      if (cup.hasCheese) parts.push('🧀');
      ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
      ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + 2, z.w - 4, 11, 3.5); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      this._drawFitText(ctx, parts.join(''), z.cx, z.y + 7.6, z.w - 6, 7.2, 5.2, 800);
    }

    ctx.fillStyle = isReady ? 'rgba(21, 128, 61, 0.95)' : (canWhisk ? 'rgba(146, 64, 14, 0.95)' : 'rgba(18, 12, 8, 0.88)');
    ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + z.h - 13, z.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = isReady ? '#dcfce7' : (canWhisk ? '#fef08a' : '#e2e8f0');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lbl = isReady
      ? '✓ Tuang!'
      : canWhisk
        ? `🥄 Kocok ${Math.round(cup.whiskProgress)}%`
        : eggs === 0
          ? '🥤 +Telur'
          : '🥤 +Daging';
    this._drawFitText(ctx, lbl, z.cx, z.y + z.h - 7.2, z.w - 6, 7.6, 5.4, 800);
    ctx.restore();
  }

  // ==================== STATION 3 (COL 3): TALENAN POTONG KAPE & DUS TERBUKA ====================
  _drawCutBoardStation(ctx, z, state, hands) {
    const cb = state.cutBoard || { stage: 'none' };
    const pulse = 0.65 + Math.sin(this.time * 7) * 0.35;

    ctx.save();
    // Warm wooden Martabak chopping block
    const wg = ctx.createLinearGradient(z.x, z.y, z.x, z.y + z.h);
    wg.addColorStop(0, '#7c4c28'); wg.addColorStop(1, '#4f2c14');
    ctx.fillStyle = wg;
    ctx.strokeStyle = cb.stage === 'boxed'
      ? `rgba(74, 222, 128, ${pulse})`
      : (cb.stage === 'cooked' || cb.stage === 'sliced')
        ? `rgba(253, 224, 71, ${pulse})`
        : 'rgba(210, 168, 120, 0.45)';
    ctx.lineWidth = cb.stage !== 'none' ? 2 : 1.2;
    ctx.beginPath(); ctx.roundRect(z.x, z.y, z.w, z.h, 8); ctx.fill(); ctx.stroke();

    const imgAreaH = Math.max(20, z.h - 15);
    const cy = z.y + imgAreaH * 0.52 + 1;

    if (cb.stage === 'none' || cb.stage === 'delivering') {
      if (hands.action !== 'cutMartabak') {
        this._drawRestingMiniCleaver(ctx, z.cx, cy, -0.2);
      }
    } else if (cb.stage === 'cooked') {
      this._drawFit(ctx, sprites.get('martabakGolden'), z.cx, cy, z.w * 0.84, imgAreaH * 0.88);
      // Dashed slice guide lines!
      ctx.strokeStyle = `rgba(254, 240, 138, ${pulse})`; ctx.lineWidth = 1.6; ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(z.cx - z.w * 0.32, cy); ctx.lineTo(z.cx + z.w * 0.32, cy);
      ctx.moveTo(z.cx, cy - imgAreaH * 0.34); ctx.lineTo(z.cx, cy + imgAreaH * 0.34);
      ctx.stroke(); ctx.setLineDash([]);
    } else if (cb.stage === 'sliced') {
      this._drawFit(ctx, sprites.get('martabakCut'), z.cx, cy, z.w * 0.88, imgAreaH * 0.90);
    } else if (cb.stage === 'boxed') {
      const bob = Math.sin(this.time * 6) * 2;
      this._drawFit(ctx, sprites.get('martabakBoxOpen') || sprites.get('martabakBoxClosed'), z.cx, cy + bob, z.w * 0.88, imgAreaH * 0.94);
    }

    const vIc = cb.meatType === 'lamb' ? '🐐' : cb.meatType === 'chicken' ? '🍗' : '🥩';
    ctx.fillStyle = cb.stage === 'boxed'
      ? 'rgba(21, 128, 61, 0.95)'
      : cb.stage === 'sliced'
        ? 'rgba(180, 83, 9, 0.95)'
        : 'rgba(18, 10, 6, 0.88)';
    ctx.beginPath(); ctx.roundRect(z.x + 2, z.y + z.h - 13, z.w - 4, 11.5, 4); ctx.fill();
    ctx.fillStyle = cb.stage === 'boxed' ? '#dcfce7' : (cb.stage !== 'none' ? '#fef08a' : '#f5dfc0');
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lbl = cb.stage === 'cooked'
      ? `🔪 Potong ${cb.cuts}/3`
      : cb.stage === 'sliced'
        ? `📦 Masuk Dus!`
        : cb.stage === 'boxed'
          ? `✓ ${vIc} Pajang/Saji`
          : '🔪 Talenan';
    this._drawFitText(ctx, lbl, z.cx, z.y + z.h - 7.2, z.w - 6, 7.6, 5.4, 800);
    ctx.restore();
  }

  // ==================== STATION 4 (COL 4): TUMPUKAN DUS MARTABAK & KUAH CUKO ====================
  _drawMartabakBoxStack(ctx, wRect, state) {
    const needBox = state.cutBoard?.stage === 'sliced';
    ctx.save();
    ctx.fillStyle = 'rgba(24, 14, 10, 0.72)';
    ctx.strokeStyle = needBox ? '#fde047' : 'rgba(245, 193, 86, 0.35)';
    ctx.lineWidth = needBox ? 2.2 : 1.1;
    ctx.beginPath(); ctx.roundRect(wRect.x, wRect.y, wRect.w, wRect.h, 8); ctx.fill(); ctx.stroke();

    const boxImg = sprites.get('martabakBoxClosed') || sprites.get('wrapper');
    if (boxImg && (state.save.stock.wrappers || 0) > 0) {
      const sw = Math.min(wRect.w * 0.80, (wRect.h - 14) * 1.15);
      const sh = Math.min(wRect.h - 16, sw * 0.78);
      for (let i = 2; i >= 0; i--) {
        this._drawFit(ctx, boxImg, wRect.cx + i * 1.5, wRect.y + (wRect.h - 14) * 0.5 - i * 2.2, sw, sh);
      }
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
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.32, w * 0.5, h * 0.52, h * 0.68);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, isDark ? 'rgba(6, 4, 8, 0.36)' : 'rgba(12, 8, 6, 0.14)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    if (state.griddle.flameLevel >= 2 && state.save.lpgPercent > 0) {
      const flGlow = ctx.createRadialGradient(w * 0.62, L.stoveBayY + 12, 5, w * 0.62, L.stoveBayY + 12, w * 0.42);
      flGlow.addColorStop(0, state.griddle.flameLevel === 3 ? 'rgba(255, 130, 45, 0.12)' : 'rgba(80, 195, 255, 0.08)');
      flGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = flGlow;
      ctx.fillRect(0, L.plate.y + L.plate.h - 30, w, 120);
    }
    ctx.restore();
  }
}
