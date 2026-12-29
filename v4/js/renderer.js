// First-Person POV Wide-Angle Indonesian Street Cart Renderer v4
// - Real sprites from The Driver 2: Yamaha RX-King parked roadside + Indonesian Ruko background!
// - Wide-angle cart equipment: Stand QRIS DANA (flashes on payment!), Light Switch (hemat listrik!),
//   Oil & Kecap Bottles (tap to sizzle!), Tissue & Red-White Cloth, Hanging Plastic Bags, Green LPG 3kg Tank!
// - Upgraded high-DPI food sprites (crispy toasted bun, chunky->minced glossy beef, scrambled egg)
// - Photorealistic Rain, Glass Refraction Droplets, Sloped Roof Water Drips & Deep Cinematic Lighting

import {
  MEAT_TYPES,
  MEAT_BY_ID,
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  FLAME_LEVELS
} from './config.js';
import { sprites } from './sprites.js';

export class GameRenderer {
  constructor() {
    this.layout = null;
    this.time = 0;
  }

  computeLayout(w, h) {
    const pad = Math.max(6, Math.round(w * 0.018));

    // Wide-Angle Framing: slightly more room for side cart posts, hanging bags, QRIS stand & bottles!
    const sideRailW = Math.max(28, Math.round(w * 0.095));
    const streetTop = 0;
    const streetH = Math.round(h * 0.335);
    const eaveY = Math.round(h * 0.105);

    const counterTop = streetH;
    const trayZoneH = Math.round(h * 0.168);

    const workTop = counterTop + trayZoneH;
    const workH = h - workTop;

    // 10 Stainless Condiment Trays centered neatly with side props visible on left/right ledges!
    const trayMarginL = sideRailW + 6;
    const trayMarginR = pad + 4;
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

    // Interactive Tabletop QRIS DANA Stand on left front stainless ledge!
    const qrisStand = {
      x: pad,
      y: counterTop + 10,
      w: sideRailW - 2,
      h: Math.round(trayZoneH * 0.78),
      cx: pad + (sideRailW - 2) / 2,
      cy: counterTop + 10 + Math.round(trayZoneH * 0.39)
    };

    // Interactive Cart Light Switch on upper-left vertical cart post!
    const lightSwitch = {
      x: 5,
      y: eaveY + 14,
      w: 30,
      h: 44
    };

    // Wide-Angle Hot Aluminum Table with Left Side Shelf (Oil/Kecap Bottles) & Right Side Shelf (Tissue/Cloth)
    const shelfW = Math.max(32, Math.round(w * 0.092));
    const plateX = pad + shelfW + 4;
    const plateY = workTop + 13;
    const plateW = w - (pad + shelfW + 4) * 2;
    const plateH = Math.round((workH - 76) * 0.80);
    const plate = { x: plateX, y: plateY, w: plateW, h: plateH };

    // Left Side Cart Shelf: Oil & Kecap Bottles (tap to drizzle hot oil!)
    const oilBottles = {
      x: pad,
      y: plateY + 16,
      w: shelfW,
      h: Math.round(plateH * 0.44),
      cx: pad + shelfW / 2,
      cy: plateY + 16 + Math.round(plateH * 0.22)
    };

    // Left Lower Shelf: Cash Drawer / DANA Wallet Quick Icon
    const walletBtn = {
      x: pad,
      y: oilBottles.y + oilBottles.h + 8,
      w: shelfW,
      h: Math.round(plateH * 0.36)
    };

    // Right Side Cart Shelf: Tissue & Red-White Kitchen Cloth + Hanging Plastic Bags above
    const rightShelfX = plateX + plateW + 4;
    const tissueBox = {
      x: rightShelfX,
      y: plateY + Math.round(plateH * 0.56),
      w: shelfW,
      h: Math.round(plateH * 0.34)
    };

    // Inside Hot Aluminum Plate
    const meatZoneW = Math.round(plateW * 0.56);
    const meatZoneH = Math.round(plateH * 0.57);
    const meatZone = {
      x: plateX + 5,
      y: plateY + 11,
      w: meatZoneW,
      h: meatZoneH,
      cx: plateX + 5 + meatZoneW / 2,
      cy: plateY + 11 + meatZoneH * 0.5
    };

    const meatTabs = MEAT_TYPES.map((m, idx) => ({
      id: m.id,
      x: meatZone.x + idx * (meatZoneW / 3),
      y: plateY - 12,
      w: meatZoneW / 3 - 2,
      h: 16
    }));

    const addMeatBtn = {
      x: meatZone.x,
      y: meatZone.y + meatZone.h + 4,
      w: Math.round(meatZoneW * 0.54),
      h: 23
    };

    const trashBtn = {
      x: addMeatBtn.x + addMeatBtn.w + 3,
      y: addMeatBtn.y,
      w: Math.round(meatZoneW * 0.43),
      h: 23
    };

    const bunSpotW = Math.round(plateW * 0.42);
    const bunSpotH = Math.round(plateH * 0.36);
    const bunSpot = {
      x: plateX + Math.round(plateW * 0.24),
      y: plateY + plateH - bunSpotH - 3,
      w: bunSpotW,
      h: bunSpotH,
      cx: plateX + Math.round(plateW * 0.24) + bunSpotW / 2,
      cy: plateY + plateH - bunSpotH - 3 + bunSpotH * 0.5
    };

    const rightColX = meatZone.x + meatZone.w + 5;
    const rightColW = plateX + plateW - rightColX - 5;
    const bunWarmZone = {
      x: rightColX,
      y: plateY + 7,
      w: rightColW,
      h: Math.round(plateH * 0.39),
      cx: rightColX + rightColW / 2,
      cy: plateY + 7 + Math.round(plateH * 0.39) / 2
    };

    const extraY = bunWarmZone.y + bunWarmZone.h + 4;
    const extraH = Math.round(plateH * 0.21);
    const extraSlotW = (rightColW - 4) / 3;
    const extraSlots = EXTRA_ADDINS.map((ex, idx) => ({
      ...ex,
      x: rightColX + idx * (extraSlotW + 2),
      y: extraY,
      w: extraSlotW,
      h: extraH,
      cx: rightColX + idx * (extraSlotW + 2) + extraSlotW / 2,
      cy: extraY + extraH / 2
    }));

    const wrapperY = extraY + extraH + 4;
    const wrapperH = Math.max(42, plateY + plateH - wrapperY - 4);
    const wrapper = {
      x: rightColX,
      y: wrapperY,
      w: rightColW,
      h: wrapperH,
      cx: rightColX + rightColW / 2,
      cy: wrapperY + wrapperH / 2
    };

    // Visible LPG Burner Bay & Iconic Green LPG 3kg Cylinder underneath
    const stoveBayY = plateY + plateH + 3;
    const stoveBayH = Math.max(54, Math.min(68, workTop + workH - stoveBayY - 10));

    const lpgTank = {
      x: pad + 2,
      y: stoveBayY + 1,
      w: Math.round((w - pad * 2) * 0.29),
      h: stoveBayH - 3,
      cx: pad + 2 + Math.round((w - pad * 2) * 0.145),
      cy: stoveBayY + stoveBayH / 2
    };

    const flameBarX = lpgTank.x + lpgTank.w + 6;
    const flameBarW = w - pad - flameBarX - 2;
    const flameBtnW = (flameBarW - 9) / 4;
    const flameBtns = FLAME_LEVELS.map((fl, idx) => ({
      ...fl,
      x: flameBarX + idx * (flameBtnW + 3),
      y: stoveBayY + stoveBayH - 24,
      w: flameBtnW,
      h: 22
    }));

    const burnerFlameZone = {
      x: flameBarX,
      y: stoveBayY + 1,
      w: flameBarW,
      h: stoveBayH - 27
    };

    const glassBtn = {
      x: w - 90,
      y: streetH - 26,
      w: 82,
      h: 22
    };

    const bagZone = {
      x: w * 0.14,
      y: eaveY + 10,
      w: w * 0.44,
      h: streetH - eaveY - 12,
      cx: w * 0.34,
      cy: streetH * 0.78
    };

    this.layout = {
      w,
      h,
      pad,
      sideRailW,
      streetTop,
      streetH,
      eaveY,
      counterTop,
      trayZoneH,
      workTop,
      workH,
      trays,
      qrisStand,
      lightSwitch,
      plate,
      oilBottles,
      walletBtn,
      tissueBox,
      meatZone,
      meatTabs,
      addMeatBtn,
      trashBtn,
      bunSpot,
      bunWarmZone,
      extraSlots,
      wrapper,
      stoveBayY,
      stoveBayH,
      lpgTank,
      burnerFlameZone,
      flameBtns,
      glassBtn,
      bagZone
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

    // 1. TOP ZONE: Real Indonesian Ruko + Neighboring Vendors + Parked RX-King + Soft Rain + Realistic Characters/Ojol + Sliding Glass + Sloped Roof + Light Switch
    this._drawStreetNeighborsAndRxKing(ctx, L, state);
    particles.drawRainBackdrop(ctx);
    this._drawCustomers(ctx, L, state);
    this._drawSlidingRainGlass(ctx, L, state, particles);
    this._drawSlopedCartRoofAndSwitch(ctx, L, state);
    particles.drawRoofEaveDripsAndSplashes(ctx);

    // 2. UPPER-MID ZONE: Wide Stainless Counter + Stand QRIS DANA + 10 Local Basins
    this._drawStainlessCounterAndQris(ctx, L, state);

    // 3. LOWER-MID ZONE: Stove Bay + LPG Tank + Wide Hot Aluminum Table + Side Props (Bottles, Wallet, Tissue, Hanging Bags)
    this._drawStoveBayAndLpg(ctx, L, state);
    this._drawSideCartProps(ctx, L, state);
    this._drawHotAluminumTable(ctx, L, state, hands);

    // 4. Steam & Sizzle Particles
    particles.drawSteam(ctx);
    particles.drawBits(ctx);

    // 5. FOREGROUND: Dual-Cleaver POV Two Hands
    hands.draw(ctx, L);

    // 6. Deep Atmospheric Night/Light-Switch Lighting & Floating Popups
    this._drawCinematicLightingOverlay(ctx, L, state);
    particles.drawPopups(ctx);

    ctx.restore();
  }

  // ==================== ZONE 1: RUKO INDO, NEIGHBORING STALLS & PARKED RX-KING ====================
  _drawStreetNeighborsAndRxKing(ctx, L, state) {
    const { w, streetH, eaveY } = L;
    const hour = state.getCurrentHour();
    const isRain = state.weather === 'rain';
    const isAfternoon = hour < 17.1;
    const isSunset = hour >= 17.1 && hour < 18.7;
    const isNight = hour >= 18.7;

    // Sky
    const sky = ctx.createLinearGradient(0, eaveY - 12, 0, streetH);
    if (isAfternoon) {
      sky.addColorStop(0, isRain ? '#3d4c5c' : '#3a7bb8');
      sky.addColorStop(0.55, isRain ? '#53606e' : '#7eb3d6');
      sky.addColorStop(1, isRain ? '#38404a' : '#e6c89a');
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

    // Real Indonesian Ruko sprites imported from The Driver 2 (atmospherically shaded!)
    const ruko1 = sprites.get('ruko_indo');
    const ruko2 = sprites.get('ruko_modern');
    ctx.save();
    if (ruko1 && ruko2) {
      ctx.globalAlpha = isNight ? 0.52 : isSunset ? 0.68 : 0.85;
      const rh = streetH * 0.62;
      const ry = streetH * 0.28;
      ctx.drawImage(ruko1, 0, ry, w * 0.36, rh);
      ctx.drawImage(ruko2, w * 0.34, ry - 4, w * 0.35, rh + 4);
      ctx.drawImage(ruko1, w * 0.67, ry, w * 0.36, rh);
      ctx.globalAlpha = 1;
      // Night/sunset atmospheric tint over distant ruko
      if (isNight || isSunset) {
        ctx.fillStyle = isNight ? 'rgba(10, 14, 28, 0.56)' : 'rgba(65, 28, 18, 0.32)';
        ctx.fillRect(0, ry - 6, w, streetH - ry + 6);
      }
    }
    ctx.restore();

    // Bustling Neighboring Indonesian Street Vendors (Pecel Lele left + Bakso/Martabak right!)
    this._drawNeighborPecelLele(ctx, w * 0.01, streetH * 0.56, w * 0.25, streetH * 0.34, isNight || isSunset, isRain);
    this._drawNeighborBaksoCart(ctx, w * 0.74, streetH * 0.54, w * 0.25, streetH * 0.36, isNight || isSunset, isRain);

    // Passing neighborhood pedestrians
    ctx.fillStyle = isAfternoon ? 'rgba(30, 26, 28, 0.55)' : 'rgba(12, 10, 14, 0.78)';
    for (const ped of state.pedestrians) {
      const px = ped.x * w;
      const py = streetH * 0.90;
      const ps = ped.scale * (streetH / 245);
      const step = Math.sin(this.time * 6.5 + ped.hue) * 2 * ps;
      ctx.beginPath();
      ctx.arc(px, py - 24 * ps + Math.abs(step) * 0.3, 4.6 * ps, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(px - 4.8 * ps, py - 19 * ps, 9.6 * ps, 19 * ps, 4.5 * ps);
      ctx.fill();
    }

    // Wet Indonesian Asphalt Street
    const groundY = streetH * 0.86;
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, streetH);
    roadGrad.addColorStop(0, isRain ? '#151a24' : (isAfternoon ? '#383636' : '#1b1616'));
    roadGrad.addColorStop(1, '#0d0b0c');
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

    // PARKED YAMAHA RX-KING 135 SPRITE FROM THE DRIVER 2 (visible right beside your cart once owned!)
    if (state.hasMotor()) {
      const rxImg = sprites.get('rxking');
      if (rxImg) {
        ctx.save();
        const mw = Math.min(w * 0.24, 96);
        const mh = mw * (rxImg.height / Math.max(1, rxImg.width));
        const mx = w * 0.025;
        const my = streetH - mh + 6;
        // Ground shadow under motorcycle tires
        ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
        ctx.beginPath();
        ctx.ellipse(mx + mw * 0.5, streetH - 2, mw * 0.46, 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.drawImage(rxImg, mx, my, mw, mh);
        ctx.restore();
      }
    }
  }

  _drawNeighborPecelLele(ctx, x, y, w, h, lit, isRain) {
    ctx.save();
    ctx.fillStyle = '#1b1414';
    ctx.fillRect(x, y + 8, w, h - 8);
    const tentGrad = ctx.createLinearGradient(x, y, x, y + 16);
    tentGrad.addColorStop(0, '#c2410c');
    tentGrad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = tentGrad;
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 11);
    ctx.lineTo(x + w + 3, y + 11);
    ctx.lineTo(x + w - 2, y);
    ctx.lineTo(x + 2, y);
    ctx.closePath();
    ctx.fill();

    const glow = ctx.createRadialGradient(x + w * 0.5, y + 16, 3, x + w * 0.5, y + h * 0.6, w * 0.72);
    glow.addColorStop(0, lit ? 'rgba(255, 210, 118, 0.70)' : 'rgba(255, 225, 165, 0.32)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y + 10, w, h - 10);

    ctx.fillStyle = '#eab308';
    ctx.fillRect(x + 3, y + 11, w - 6, 6);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x + 8, y + 13, w - 16, 2.5);

    ctx.fillStyle = 'rgba(28, 16, 12, 0.85)';
    ctx.beginPath();
    ctx.arc(x + w * 0.35, y + h * 0.48, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w * 0.28, y + h * 0.54, 13, h * 0.42);
    if (lit) {
      ctx.fillStyle = '#fff9db';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + 20, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    const rise = (this.time * 12) % 14;
    ctx.fillStyle = `rgba(255, 240, 220, ${isRain ? 0.11 : 0.17})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.35, y + h * 0.35 - rise, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  _drawNeighborBaksoCart(ctx, x, y, w, h, lit, isRain) {
    ctx.save();
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.moveTo(x - 3, y + 10);
    ctx.lineTo(x + w + 3, y + 10);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();

    const caseX = x + 6;
    const caseY = y + 15;
    const caseW = w * 0.56;
    const caseH = h * 0.44;
    ctx.fillStyle = lit ? 'rgba(255, 232, 165, 0.48)' : 'rgba(220, 235, 245, 0.24)';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.fillRect(caseX, caseY, caseW, caseH);
    ctx.strokeRect(caseX, caseY, caseW, caseH);

    if (lit) {
      const g = ctx.createRadialGradient(caseX + caseW / 2, caseY + caseH / 2, 3, caseX + caseW / 2, caseY + caseH / 2, w * 0.72);
      g.addColorStop(0, 'rgba(255, 215, 130, 0.40)');
      g.addColorStop(1, 'rgba(255, 175, 75, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 10, y + 6, w + 20, h);
    }

    ctx.fillStyle = '#4a2c18';
    ctx.fillRect(x + 4, caseY + caseH, w - 8, h - (caseY - y) - caseH);

    ctx.fillStyle = 'rgba(22, 16, 14, 0.86)';
    ctx.beginPath();
    ctx.arc(x + w * 0.78, y + h * 0.36, 4.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w * 0.70, y + h * 0.43, 14, h * 0.52);

    const puff = (this.time * 14) % 16;
    ctx.fillStyle = `rgba(255, 246, 232, ${isRain ? 0.13 : 0.21})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.64, y + h * 0.46 - puff, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ==================== SLOPED CORRUGATED ROOF, HANGING BAGS & INTERACTIVE LIGHT SWITCH ====================
  _drawSlopedCartRoofAndSwitch(ctx, L, state) {
    const { w, eaveY, streetH, lightSwitch } = L;
    const isRain = state.weather === 'rain';
    const isNight = state.getCurrentHour() >= 18.2;

    ctx.save();
    // Side steel cart pillars
    ctx.fillStyle = '#201410';
    ctx.fillRect(0, eaveY - 4, 10, streetH - eaveY + 4);
    ctx.fillRect(w - 10, eaveY - 4, 10, streetH - eaveY + 4);

    // Hanging plastic shopping bags (Gantungan Kresek Merah & Bening) on right cart pillar!
    const bagStockRatio = Math.min(1, (state.save.stock.wrappers || 0) / 25);
    if (bagStockRatio > 0.04) {
      const bx = w - 21;
      const by = eaveY + 14;
      // Hook nail
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(w - 8, by);
      ctx.lineTo(bx + 4, by + 3);
      ctx.stroke();
      // Hanging red & translucent kresek bunch
      ctx.fillStyle = 'rgba(235, 58, 50, 0.72)';
      ctx.beginPath();
      ctx.roundRect(bx - 4, by + 6, 15, 28 * Math.max(0.45, bagStockRatio), 4);
      ctx.fill();
      ctx.fillStyle = 'rgba(235, 246, 255, 0.55)';
      ctx.beginPath();
      ctx.roundRect(bx - 1, by + 11, 13, 24 * Math.max(0.45, bagStockRatio), 4);
      ctx.fill();
    }

    // Sloped corrugated zinc roof pitching forward
    const roofGrad = ctx.createLinearGradient(0, 0, 0, eaveY);
    roofGrad.addColorStop(0, '#140b08');
    roofGrad.addColorStop(0.55, '#2b1610');
    roofGrad.addColorStop(0.86, isRain ? '#424d58' : '#57281b');
    roofGrad.addColorStop(1, isRain ? '#697a8a' : '#7a3e28');
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, 0, w, eaveY);

    const valleys = 16;
    const vw = w / valleys;
    for (let i = 0; i < valleys; i++) {
      const topX = w * 0.5 + (i * vw - w * 0.5) * 0.84;
      const botX = i * vw;
      ctx.fillStyle = i % 2 === 0
        ? (isRain ? 'rgba(205, 228, 248, 0.11)' : 'rgba(255, 224, 180, 0.09)')
        : 'rgba(0, 0, 0, 0.26)';
      ctx.beginPath();
      ctx.moveTo(topX, 0);
      ctx.lineTo(topX + vw * 0.84, 0);
      ctx.lineTo(botX + vw, eaveY - 3);
      ctx.lineTo(botX, eaveY - 3);
      ctx.closePath();
      ctx.fill();
    }

    ctx.fillStyle = isRain ? '#7e92a4' : '#805234';
    ctx.fillRect(0, eaveY - 3.5, w, 4.5);
    ctx.fillStyle = isRain ? 'rgba(225, 244, 255, 0.65)' : 'rgba(255, 220, 165, 0.35)';
    ctx.fillRect(0, eaveY - 0.5, w, 1.5);

    // Overhead Cart Lamp + Electrical Cable running to Light Switch!
    const lampX = w * 0.50;
    const lampY = eaveY + 3;
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(lightSwitch.x + lightSwitch.w * 0.5, lightSwitch.y);
    ctx.quadraticCurveTo(w * 0.22, eaveY + 2, lampX - 10, eaveY + 1);
    ctx.stroke();

    if (state.cartLightOn) {
      const decorLvl = state.save.upgrades.decor || 1;
      const coneIntensity = isNight ? (0.38 + (decorLvl - 1) * 0.05) : 0.16;
      const cone = ctx.createRadialGradient(lampX, lampY + 4, 3, lampX, lampY + 58, w * 0.62);
      cone.addColorStop(0, `rgba(255, 236, 168, ${coneIntensity})`);
      cone.addColorStop(0.55, `rgba(255, 192, 95, ${coneIntensity * 0.42})`);
      cone.addColorStop(1, 'rgba(255, 170, 70, 0)');
      ctx.fillStyle = cone;
      ctx.fillRect(0, eaveY, w, streetH - eaveY);
    }

    // Metal cone lampshade & bulb
    ctx.fillStyle = '#1e242a';
    ctx.beginPath();
    ctx.moveTo(lampX - 10, eaveY);
    ctx.lineTo(lampX + 10, eaveY);
    ctx.lineTo(lampX + 17, eaveY + 8);
    ctx.lineTo(lampX - 17, eaveY + 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = state.cartLightOn ? '#fff9db' : '#52525b';
    if (state.cartLightOn) {
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = 14;
    }
    ctx.beginPath();
    ctx.arc(lampX, eaveY + 8, 4.6, 0, Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Interactive Cart Light Switch (Sakelar Lampu Gerobak — hemat listrik saat sore!)
    const needLight = isNight && !state.cartLightOn;
    ctx.fillStyle = state.cartLightOn ? '#fef3c7' : (needLight ? '#7f1d1d' : '#27272a');
    ctx.strokeStyle = needLight ? '#fde047' : (state.cartLightOn ? '#f59e0b' : '#71717a');
    ctx.lineWidth = needLight ? 2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(lightSwitch.x, lightSwitch.y, lightSwitch.w, lightSwitch.h, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = state.cartLightOn ? '#92400e' : '#e4e4e7';
    ctx.font = '800 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('💡', lightSwitch.x + lightSwitch.w / 2, lightSwitch.y + 16);
    ctx.font = '800 8px -apple-system, sans-serif';
    ctx.fillText(state.cartLightOn ? 'ON' : 'OFF', lightSwitch.x + lightSwitch.w / 2, lightSwitch.y + 34);

    ctx.restore();
  }

  // ==================== REALISTIC CUSTOMERS & OJOL DRIVERS ====================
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

    const front = state.getFrontCustomer();
    if (front) {
      this._drawMinimalBuyerBadge(ctx, L, front);
    }
  }

  _drawRealisticCharacter(ctx, c, isFront, readyToReceive) {
    const st = c.style;
    const blinkCycle = (this.time + c.id * 1.7) % 4.6;
    const isBlinking = blinkCycle > 4.46;

    const coat = ctx.createLinearGradient(-38, -68, 38, 6);
    coat.addColorStop(0, st.jacket);
    coat.addColorStop(0.65, st.jacket);
    coat.addColorStop(1, '#121216');

    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-38, 6);
    ctx.bezierCurveTo(-38, -32, -33, -55, -16, -63);
    ctx.lineTo(16, -63);
    ctx.bezierCurveTo(33, -55, 38, -32, 38, 6);
    ctx.closePath();
    ctx.fill();

    if (c.isOjol && st.jacketAccent) {
      ctx.fillStyle = st.jacketAccent;
      ctx.beginPath();
      ctx.moveTo(-36, 6);
      ctx.lineTo(-28, -50);
      ctx.lineTo(-16, -62);
      ctx.lineTo(-13, 6);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(36, 6);
      ctx.lineTo(28, -50);
      ctx.lineTo(16, -62);
      ctx.lineTo(13, 6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-13, -38, 26, 2.6);
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(0, 6);
      ctx.stroke();
    } else {
      ctx.fillStyle = st.shirt;
      ctx.beginPath();
      ctx.moveTo(-11, -62);
      ctx.lineTo(0, -37);
      ctx.lineTo(11, -62);
      ctx.closePath();
      ctx.fill();
    }

    ctx.strokeStyle = 'rgba(255, 232, 180, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -52);
    ctx.quadraticCurveTo(-18, -64, -10, -63);
    ctx.moveTo(10, -63);
    ctx.quadraticCurveTo(18, -64, 30, -52);
    ctx.stroke();

    const neckGrad = ctx.createLinearGradient(0, -76, 0, -58);
    neckGrad.addColorStop(0, '#8c5a3c');
    neckGrad.addColorStop(0.55, st.skin);
    neckGrad.addColorStop(1, '#b88360');
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.roundRect(-7.5, -75, 15, 17, 4);
    ctx.fill();

    if (st.hat === 'hijab') {
      const hGrad = ctx.createLinearGradient(-24, -105, 24, -48);
      hGrad.addColorStop(0, st.hijabColor || '#a84452');
      hGrad.addColorStop(1, '#4a1d24');
      ctx.fillStyle = hGrad;
      ctx.beginPath();
      ctx.ellipse(0, -86, 23.5, 28, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-23, -72);
      ctx.quadraticCurveTo(0, -40, 23, -72);
      ctx.lineTo(20, -52);
      ctx.quadraticCurveTo(0, -34, -20, -52);
      ctx.closePath();
      ctx.fill();
    }

    if (st.hat !== 'hijab' && st.hat !== 'helmet') {
      ctx.fillStyle = st.skin;
      ctx.beginPath();
      ctx.ellipse(-18.5, -86, 3.6, 5.8, -0.1, 0, Math.PI * 2);
      ctx.ellipse(18.5, -86, 3.6, 5.8, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    const faceGrad = ctx.createRadialGradient(-4, -92, 4, 0, -85, 24);
    faceGrad.addColorStop(0, '#f5d2b3');
    faceGrad.addColorStop(0.55, st.skin);
    faceGrad.addColorStop(1, '#9c6745');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.moveTo(-18, -94);
    ctx.quadraticCurveTo(-19, -76, -10, -68);
    ctx.quadraticCurveTo(0, -63, 10, -68);
    ctx.quadraticCurveTo(19, -76, 18, -94);
    ctx.quadraticCurveTo(18, -109, 0, -109);
    ctx.quadraticCurveTo(-18, -109, -18, -94);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = 'rgba(185, 90, 68, 0.14)';
    ctx.beginPath();
    ctx.ellipse(-9.5, -80, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(9.5, -80, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#241814';
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-11.5, -92.5);
    ctx.quadraticCurveTo(-7.5, -94.2, -3.5, -92.2);
    ctx.moveTo(3.5, -92.2);
    ctx.quadraticCurveTo(7.5, -94.2, 11.5, -92.5);
    ctx.stroke();

    if (isBlinking) {
      ctx.strokeStyle = '#2b1b16';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10.5, -87);
      ctx.quadraticCurveTo(-7, -85.5, -3.8, -87);
      ctx.moveTo(3.8, -87);
      ctx.quadraticCurveTo(7, -85.5, 10.5, -87);
      ctx.stroke();
    } else {
      [-7.2, 7.2].forEach((ex) => {
        ctx.fillStyle = '#faf6f0';
        ctx.beginPath();
        ctx.ellipse(ex, -87.2, 3.6, 2.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#211612';
        ctx.beginPath();
        ctx.arc(ex, -87.2, 1.9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.92)';
        ctx.beginPath();
        ctx.arc(ex - 0.7, -88.0, 0.65, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (st.glasses) {
      ctx.strokeStyle = '#2b2422';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.roundRect(-12.5, -91, 10.2, 7.2, 2.5);
      ctx.roundRect(2.3, -91, 10.2, 7.2, 2.5);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-2.3, -87.5);
      ctx.lineTo(2.3, -87.5);
      ctx.stroke();
    }

    ctx.strokeStyle = '#803d30';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.arc(0, -75.8, c.mood === 'delighted' ? 5.4 : 4.4, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.stroke();

    if (st.hat === 'helmet') {
      const helmGrad = ctx.createRadialGradient(-6, -104, 4, 0, -94, 28);
      helmGrad.addColorStop(0, '#ffffff');
      helmGrad.addColorStop(0.18, st.helmetColor);
      helmGrad.addColorStop(0.85, st.helmetColor);
      helmGrad.addColorStop(1, '#111417');
      ctx.fillStyle = helmGrad;
      ctx.beginPath();
      ctx.arc(0, -93, 24, Math.PI * 0.88, Math.PI * 2.12);
      ctx.lineTo(22, -82);
      ctx.quadraticCurveTo(18, -98, 0, -99);
      ctx.quadraticCurveTo(-18, -98, -22, -82);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = st.helmetStripe || '#ffffff';
      ctx.fillRect(-3.5, -116, 7, 17);
      ctx.fillStyle = 'rgba(20, 32, 46, 0.42)';
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-19, -102, 38, 10, 4);
      ctx.fill();
      ctx.stroke();
    } else if (st.hat === 'hijab') {
      ctx.strokeStyle = st.hijabColor || '#a84452';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -88, 19.5, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
    } else {
      ctx.fillStyle = st.hair;
      ctx.beginPath();
      ctx.moveTo(-19, -87);
      ctx.quadraticCurveTo(-22, -107, 0, -112);
      ctx.quadraticCurveTo(22, -107, 19, -87);
      ctx.quadraticCurveTo(12, -98, 0, -97);
      ctx.quadraticCurveTo(-11, -98, -19, -87);
      ctx.closePath();
      ctx.fill();

      if (st.hat === 'cap') {
        ctx.fillStyle = '#1f2836';
        ctx.beginPath();
        ctx.arc(0, -96, 20, Math.PI, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(-19, -99, 44, 5);
      } else if (st.hat === 'peci') {
        ctx.fillStyle = '#141418';
        ctx.beginPath();
        ctx.roundRect(-18.5, -113, 37, 16, [5, 5, 2, 2]);
        ctx.fill();
      }
    }

    // Plastic bag held open
    const bounceY = c.bagBounce * 8;
    const isRedBag = st.bagColor === 'red';
    ctx.save();
    ctx.translate(0, -13 + bounceY);

    if (isFront && readyToReceive) {
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 110, ${pulse})`;
      ctx.lineWidth = 2.8;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.roundRect(-30, -28, 60, 44, 10);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = st.skin;
    ctx.beginPath();
    ctx.ellipse(-22, -20, 6.5, 5.2, -0.3, 0, Math.PI * 2);
    ctx.ellipse(22, -20, 6.5, 5.2, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isRedBag ? 'rgba(235, 58, 50, 0.85)' : 'rgba(235, 245, 255, 0.78)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-22, -20);
    ctx.quadraticCurveTo(-24, -4, -18, 2);
    ctx.moveTo(22, -20);
    ctx.quadraticCurveTo(24, -4, 18, 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(0, -10, 22, -16);
    ctx.lineTo(26, 16);
    ctx.quadraticCurveTo(0, 23, -26, 16);
    ctx.closePath();

    const bagGrad = ctx.createLinearGradient(-24, -16, 24, 18);
    if (isRedBag) {
      bagGrad.addColorStop(0, 'rgba(235, 55, 48, 0.65)');
      bagGrad.addColorStop(0.5, 'rgba(255, 110, 95, 0.44)');
      bagGrad.addColorStop(1, 'rgba(180, 26, 22, 0.72)');
    } else {
      bagGrad.addColorStop(0, 'rgba(235, 244, 255, 0.50)');
      bagGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
      bagGrad.addColorStop(1, 'rgba(195, 212, 230, 0.52)');
    }
    ctx.fillStyle = bagGrad;
    ctx.fill();
    ctx.strokeStyle = isRedBag ? 'rgba(255, 150, 140, 0.78)' : 'rgba(255, 255, 255, 0.74)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const wrapImg = sprites.get('wrapper');
    if (c.qtyReceived > 0 && wrapImg) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      for (let k = 0; k < Math.min(3, c.qtyReceived); k++) {
        ctx.drawImage(wrapImg, -18 + k * 6, -11, 26, 26);
      }
      ctx.restore();
    }
    ctx.restore();
  }

  _drawMinimalBuyerBadge(ctx, L, customer) {
    const { w, streetH, eaveY } = L;
    const bw = customer.isOjol ? 116 : 108;
    const bh = 40;
    const bx = Math.min(w - bw - 14, Math.max(w * 0.44, customer.visualX * w + 26));
    const by = Math.max(eaveY + 14, streetH * 0.44);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = 'rgba(255, 250, 240, 0.95)';
    ctx.strokeStyle = customer.isOjol ? customer.platform.badgeBg : (customer.isQRIS ? '#0284c7' : '#c88d3a');
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 11);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.fillStyle = 'rgba(255, 250, 240, 0.95)';
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + 15);
    ctx.lineTo(bx - 7, by + 21);
    ctx.lineTo(bx + 2, by + 27);
    ctx.closePath();
    ctx.fill();

    if (customer.isOjol) {
      ctx.fillStyle = customer.platform.badgeBg;
      ctx.beginPath();
      ctx.roundRect(bx + 6, by + 5, bw - 12, 15, 6);
      ctx.fill();
      ctx.fillStyle = customer.platform.badgeText;
      ctx.font = '800 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(customer.platform.brand, bx + bw / 2, by + 12.8);
    } else {
      ctx.fillStyle = '#5e1a0f';
      ctx.font = '800 10px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(customer.style.name, bx + 8, by + 6);

      ctx.fillStyle = customer.isQRIS ? '#0284c7' : '#1b6e35';
      ctx.font = '800 9px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(customer.isQRIS ? 'DANA' : 'Tunai', bx + bw - 8, by + 7);
    }

    ctx.fillStyle = '#1e293b';
    ctx.font = '800 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${customer.qtyReceived} / ${customer.qtyWanted} porsi`, bx + bw / 2, by + 30);
    ctx.restore();
  }

  // ==================== SLIDING RAIN GLASS ====================
  _drawSlidingRainGlass(ctx, L, state, particles) {
    const { w, streetH, eaveY, glassBtn } = L;
    const openRatio = state.glass.pos;
    const isRain = state.weather === 'rain';
    const glassTop = eaveY + 1;
    const glassH = streetH - glassTop;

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
      ctx.fillStyle = glassGrad;
      ctx.fillRect(paneX, glassTop + 3, paneW, glassH - 7);

      particles.drawGlassDroplets(ctx, paneX, glassTop + 3, paneW, glassH - 7);

      ctx.fillStyle = '#c2ccd6';
      ctx.fillRect(paneX, glassTop + 2, 4, glassH - 5);
      const handleY = glassTop + glassH * 0.45;
      ctx.fillStyle = '#e2e9f0';
      ctx.strokeStyle = '#384048';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(paneX + 8, handleY - 12, 6, 24, 3);
      ctx.fill();
      ctx.stroke();
    }

    const needCloseWarn = isRain && state.glass.userTarget > 0.45;
    ctx.fillStyle = needCloseWarn ? 'rgba(185, 38, 28, 0.92)' : 'rgba(18, 26, 36, 0.82)';
    ctx.strokeStyle = needCloseWarn ? '#ffd54f' : 'rgba(180, 220, 255, 0.5)';
    ctx.lineWidth = needCloseWarn ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(glassBtn.x, glassBtn.y, glassBtn.w, glassBtn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = needCloseWarn ? '#fff5cc' : '#e0f2fe';
    ctx.font = '800 9px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Kaca: ${state.getGlassLabel()}`, glassBtn.x + glassBtn.w / 2, glassBtn.y + glassBtn.h / 2 + 0.5);
    ctx.restore();
  }

  // ==================== ZONE 2: WIDE STAINLESS COUNTER + STAND QRIS DANA ====================
  _drawStainlessCounterAndQris(ctx, L, state) {
    const { w, counterTop, trayZoneH, trays, qrisStand } = L;

    ctx.save();
    const stTex = sprites.get('stainless');
    if (stTex) {
      ctx.fillStyle = ctx.createPattern(stTex, 'repeat');
      ctx.fillRect(0, counterTop, w, trayZoneH);
    } else {
      ctx.fillStyle = '#9aa2aa';
      ctx.fillRect(0, counterTop, w, trayZoneH);
    }

    const shade = ctx.createLinearGradient(0, counterTop, 0, counterTop + trayZoneH);
    shade.addColorStop(0, 'rgba(20, 12, 8, 0.62)');
    shade.addColorStop(0.12, 'rgba(255, 224, 170, 0.22)');
    shade.addColorStop(0.88, 'rgba(18, 20, 24, 0.28)');
    shade.addColorStop(1, 'rgba(10, 6, 4, 0.68)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, counterTop, w, trayZoneH);

    const railGrad = ctx.createLinearGradient(0, counterTop - 2, 0, counterTop + 6);
    railGrad.addColorStop(0, '#eef4f8');
    railGrad.addColorStop(0.5, '#8c96a0');
    railGrad.addColorStop(1, '#3b4046');
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, counterTop - 2, w, 7);

    // Physical Acrylic Tabletop QRIS DANA Stand on left front ledge!
    const qImg = sprites.get('qrisStand');
    if (qImg) {
      ctx.save();
      if (state.qrisFlashTimer > 0.05) {
        ctx.shadowColor = `rgba(16, 142, 233, ${state.qrisFlashTimer})`;
        ctx.shadowBlur = 18;
      }
      ctx.drawImage(qImg, qrisStand.x, qrisStand.y, qrisStand.w, qrisStand.h);
      ctx.restore();
    }

    const mixedSet = new Set(state.batch.seasonings);
    for (const t of trays) {
      const inBatch = mixedSet.has(t.id);
      const stockAmt = state.save.stock[t.stockKey] || 0;

      ctx.save();
      ctx.fillStyle = '#24292e';
      ctx.beginPath();
      ctx.roundRect(t.x - 1, t.y - 1, t.w + 2, t.h + 2, 7);
      ctx.fill();

      const rim = ctx.createLinearGradient(t.x, t.y, t.x, t.y + t.h);
      rim.addColorStop(0, '#eef4f8');
      rim.addColorStop(0.5, '#a8b2bc');
      rim.addColorStop(1, '#58616b');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y, t.w, t.h, 6.5);
      ctx.fill();

      const pad = 2.8;
      const ix = t.x + pad;
      const iy = t.y + pad;
      const iw = t.w - pad * 2;
      const ih = t.h - pad * 2 - 11;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(ix, iy, iw, ih, 4);
      ctx.clip();
      ctx.fillStyle = '#3a4046';
      ctx.fillRect(ix, iy, iw, ih);

      if (stockAmt > 0) this._drawTrayContents(ctx, t, ix, iy, iw, ih);
      else {
        ctx.fillStyle = 'rgba(255,90,90,0.75)';
        ctx.font = 'bold 8.5px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HABIS', ix + iw / 2, iy + ih / 2);
      }

      const innerShadow = ctx.createLinearGradient(0, iy, 0, iy + 6);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0.44)');
      innerShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = innerShadow;
      ctx.fillRect(ix, iy, iw, 6);
      ctx.restore();

      if (inBatch) {
        ctx.strokeStyle = 'rgba(92, 224, 120, 0.9)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(t.x, t.y, t.w, t.h, 6.5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(18, 10, 8, 0.88)';
      ctx.beginPath();
      ctx.roundRect(t.x + 2, t.y + t.h - 12, t.w - 4, 10.5, 3);
      ctx.fill();

      ctx.fillStyle = inBatch ? '#80f59b' : '#f7ead6';
      ctx.font = `700 ${Math.max(8, Math.min(9.5, t.w * 0.15))}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(inBatch ? `✓${t.short}` : t.short, t.cx, t.y + t.h - 6.6);
      ctx.restore();
    }

    ctx.restore();
  }

  _drawTrayContents(ctx, t, x, y, w, h) {
    if (t.kind === 'liquid') {
      const grad = ctx.createRadialGradient(x + w * 0.4, y + h * 0.4, 3, x + w * 0.5, y + h * 0.5, w * 0.7);
      grad.addColorStop(0, t.accent);
      grad.addColorStop(0.65, t.color);
      grad.addColorStop(1, '#1c0704');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = 'rgba(255, 240, 215, 0.30)';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.32, y + h * 0.28, w * 0.22, h * 0.12, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d8e1e8';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.55, y + h * 0.55);
      ctx.lineTo(x + w * 0.92, y + h * 0.12);
      ctx.stroke();
    } else if (t.kind === 'powder') {
      const grad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.52, 2, x + w * 0.5, y + h * 0.52, w * 0.65);
      grad.addColorStop(0, t.accent);
      grad.addColorStop(0.7, t.color);
      grad.addColorStop(1, '#3b2412');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 20; i++) {
        const gx = x + ((i * 37 + 7) % Math.max(8, Math.floor(w - 4))) + 2;
        const gy = y + ((i * 23 + 5) % Math.max(8, Math.floor(h - 4))) + 2;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.45)' : 'rgba(50,18,6,0.35)';
        ctx.fillRect(gx, gy, 1.8, 1.5);
      }
    } else {
      ctx.fillStyle = '#242920';
      ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 20; i++) {
        const vx = x + 3 + ((i * 31 + 11) % Math.max(8, Math.floor(w - 6)));
        const vy = y + 3 + ((i * 17 + 9) % Math.max(8, Math.floor(h - 6)));
        ctx.fillStyle = i % 3 === 0 ? t.accent : t.color;
        ctx.save();
        ctx.translate(vx, vy);
        ctx.rotate((i % 6) * 0.5);
        ctx.fillRect(-3.0, -1.8, 6.0, 3.6);
        ctx.restore();
      }
    }
  }

  // ==================== WIDE-ANGLE SIDE CART EQUIPMENT (BOTTLES, WALLET/LACI, TISSUE/CLOTH) ====================
  _drawSideCartProps(ctx, L, state) {
    const { oilBottles, walletBtn, tissueBox } = L;

    ctx.save();
    // 1. Left Shelf: Cooking Oil & Kecap Manis Bottles (tap to drizzle oil!)
    const botImg = sprites.get('bottles');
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

    // 2. Left Lower Shelf: Cash Drawer & DANA Mini Phone Icon (tap to view Mutasi DANA & Tunai!)
    ctx.fillStyle = 'rgba(14, 30, 52, 0.90)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(walletBtn.x, walletBtn.y, walletBtn.w, walletBtn.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = '900 8px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DANA', walletBtn.x + walletBtn.w / 2, walletBtn.y + walletBtn.h * 0.30);
    ctx.fillStyle = '#86efac';
    ctx.font = '800 8px -apple-system, sans-serif';
    ctx.fillText('Tunai', walletBtn.x + walletBtn.w / 2, walletBtn.y + walletBtn.h * 0.68);

    // 3. Right Shelf: Street-Food Tissue Holder & Red-White Checkered Kitchen Towel!
    const tisImg = sprites.get('tissueCloth');
    if (tisImg) {
      ctx.drawImage(tisImg, tissueBox.x, tissueBox.y, tissueBox.w, tissueBox.h);
    }

    ctx.restore();
  }

  // ==================== STOVE BAY, VISIBLE LPG FLAME & LPG 3KG CYLINDER SPRITE ====================
  _drawStoveBayAndLpg(ctx, L, state) {
    const { w, workTop, workH, lpgTank, burnerFlameZone, flameBtns } = L;

    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, workTop, 0, workTop + workH);
    bgGrad.addColorStop(0, '#261e1c');
    bgGrad.addColorStop(0.65, '#161110');
    bgGrad.addColorStop(1, '#0b0807');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, workTop, w, workH);

    ctx.fillStyle = '#0b090a';
    ctx.strokeStyle = '#474f57';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#1f2328';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(lpgTank.x + lpgTank.w - 4, lpgTank.y + 12);
    ctx.quadraticCurveTo(burnerFlameZone.x - 2, lpgTank.y + 18, burnerFlameZone.x + 10, burnerFlameZone.y + burnerFlameZone.h * 0.6);
    ctx.stroke();

    const pipeY = burnerFlameZone.y + burnerFlameZone.h - 6;
    ctx.fillStyle = '#383e45';
    ctx.fillRect(burnerFlameZone.x + 8, pipeY, burnerFlameZone.w - 16, 4);

    const fl = state.griddle.flameLevel;
    if (fl > 0 && state.save.lpgPercent > 0) {
      const flameCount = 11;
      const step = (burnerFlameZone.w - 22) / (flameCount - 1);
      const maxH = fl === 1 ? 8 : fl === 2 ? 15 : 22;

      const glow = ctx.createRadialGradient(
        burnerFlameZone.x + burnerFlameZone.w / 2, pipeY, 4,
        burnerFlameZone.x + burnerFlameZone.w / 2, pipeY - 4, burnerFlameZone.w * 0.58
      );
      glow.addColorStop(0, fl === 3 ? 'rgba(255, 120, 35, 0.52)' : 'rgba(56, 189, 248, 0.42)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h);

      for (let i = 0; i < flameCount; i++) {
        const fx = burnerFlameZone.x + 11 + i * step;
        const flicker = Math.sin(this.time * (18 + i * 2) + i) * (1.8 + fl * 0.9);
        const fh = Math.max(4, maxH + flicker);

        if (fl >= 2) {
          ctx.fillStyle = fl === 3 ? 'rgba(255, 132, 32, 0.85)' : 'rgba(255, 170, 50, 0.55)';
          ctx.beginPath();
          ctx.moveTo(fx - 4.5, pipeY);
          ctx.quadraticCurveTo(fx, pipeY - fh * 1.15, fx + 4.5, pipeY);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = 'rgba(56, 195, 255, 0.94)';
        ctx.beginPath();
        ctx.moveTo(fx - 3.2, pipeY);
        ctx.quadraticCurveTo(fx, pipeY - fh * 0.85, fx + 3.2, pipeY);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(224, 247, 255, 0.96)';
        ctx.beginPath();
        ctx.arc(fx, pipeY - 2.2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (state.save.lpgPercent <= 0) {
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LPG HABIS', burnerFlameZone.x + burnerFlameZone.w / 2, burnerFlameZone.y + burnerFlameZone.h / 2);
    }

    for (const btn of flameBtns) {
      const active = state.griddle.flameLevel === btn.level;
      ctx.fillStyle = active ? btn.color : 'rgba(34, 30, 32, 0.92)';
      ctx.strokeStyle = active ? '#fff3cc' : 'rgba(200, 190, 180, 0.28)';
      ctx.lineWidth = active ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = active ? '#ffffff' : '#d6ccc2';
      ctx.font = '800 9px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.short, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);
    }

    // LPG Cylinder Sprite Card
    const pct = Math.round(state.save.lpgPercent);
    const isUpgraded = (state.save.upgrades.lpg_tank || 1) >= 3;
    const isLow = pct <= 20;

    ctx.fillStyle = 'rgba(16, 20, 18, 0.92)';
    ctx.strokeStyle = isLow ? '#ff5252' : (isUpgraded ? '#f472b6' : '#4ade80');
    ctx.lineWidth = isLow ? 2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(lpgTank.x, lpgTank.y, lpgTank.w, lpgTank.h, 9);
    ctx.fill();
    ctx.stroke();

    const lpgImg = sprites.get(isUpgraded ? 'lpgBright' : 'lpgMelon');
    if (lpgImg) {
      ctx.drawImage(lpgImg, lpgTank.x + 2, lpgTank.y + 3, 30, lpgTank.h - 6);
    }

    const tx = lpgTank.x + 33;
    const tw = lpgTank.w - 37;
    ctx.fillStyle = isLow ? '#ff8a80' : '#dcfce7';
    ctx.font = '800 9px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`LPG ${pct}%`, tx, lpgTank.y + 6);

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(tx, lpgTank.y + 19, tw, 6, 3);
    ctx.fill();
    ctx.fillStyle = pct > 35 ? '#4ade80' : pct > 15 ? '#facc15' : '#ef4444';
    ctx.beginPath();
    ctx.roundRect(tx, lpgTank.y + 19, Math.max(2, tw * (pct / 100)), 6, 3);
    ctx.fill();

    ctx.fillStyle = isLow ? '#fde047' : '#a7f3d0';
    ctx.font = '700 8.5px -apple-system, sans-serif';
    ctx.fillText(pct <= 25 && state.save.stock.lpg > 0 ? 'Ganti!' : `Stok: ${state.save.stock.lpg}`, tx, lpgTank.y + 29);

    ctx.restore();
  }

  // ==================== HOT ALUMINUM TABLE & HYPER-DETAILED FOOD SPRITES ====================
  _drawHotAluminumTable(ctx, L, state, hands) {
    const { plate, meatZone, meatTabs, addMeatBtn, trashBtn, bunSpot, bunWarmZone, extraSlots, wrapper } = L;
    const temp = state.griddle.temp;
    const heatRatio = Math.max(0, Math.min(1, (temp - 28) / 100));

    ctx.save();
    if (heatRatio > 0.25) {
      ctx.shadowColor = `rgba(255, 110, 30, ${heatRatio * 0.48})`;
      ctx.shadowBlur = 18;
    }

    ctx.fillStyle = '#474f57';
    ctx.beginPath();
    ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 11);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6, 8);
    ctx.clip();

    const zImg = sprites.get('zincPlate');
    if (zImg) ctx.drawImage(zImg, plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    else {
      ctx.fillStyle = '#9aa3ac';
      ctx.fillRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    }

    if (state.cartLightOn) {
      const lampSpot = ctx.createRadialGradient(plate.x + plate.w * 0.46, plate.y + plate.h * 0.42, 12, plate.x + plate.w * 0.46, plate.y + plate.h * 0.46, plate.w * 0.65);
      lampSpot.addColorStop(0, 'rgba(255, 234, 180, 0.24)');
      lampSpot.addColorStop(1, 'rgba(15, 10, 8, 0.22)');
      ctx.fillStyle = lampSpot;
      ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
    }

    if (heatRatio > 0.35) {
      const thermal = ctx.createRadialGradient(meatZone.cx, meatZone.cy, 10, meatZone.cx, meatZone.cy, plate.w * 0.55);
      thermal.addColorStop(0, `rgba(255, 125, 35, ${(heatRatio - 0.3) * 0.22})`);
      thermal.addColorStop(1, 'rgba(255, 100, 20, 0)');
      ctx.fillStyle = thermal;
      ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
    }
    ctx.restore();

    ctx.strokeStyle = '#d4dde6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(plate.x + 1.5, plate.y + 1.5, plate.w - 3, plate.h - 3, 10);
    ctx.stroke();

    // Temperature pill
    const tempPillW = 54;
    const tempPillX = plate.x + plate.w - tempPillW - 4;
    const tempPillY = plate.y - 12;
    const isHot = temp >= 72;
    const isCold = temp < 48;
    ctx.fillStyle = isHot ? '#b91c1c' : isCold ? '#1e3a5f' : '#92400e';
    ctx.strokeStyle = isHot ? '#fcd34d' : isCold ? '#7dd3fc' : '#fdba74';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(tempPillX, tempPillY, tempPillW, 16, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 8.8px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(temp)}°C`, tempPillX + tempPillW / 2, tempPillY + 8.2);

    if (state.save.unlockedMeats.length > 1) {
      for (const tab of meatTabs) {
        if (!state.save.unlockedMeats.includes(tab.id)) continue;
        const active = tab.id === state.activeMeatId;
        const mObj = MEAT_BY_ID[tab.id];
        ctx.fillStyle = active ? '#b92b1e' : 'rgba(26, 16, 12, 0.88)';
        ctx.strokeStyle = active ? '#f5c156' : 'rgba(255,220,160,0.3)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.roundRect(tab.x, tab.y, tab.w, tab.h, [5, 5, 0, 0]);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = active ? '#fff4d4' : '#cbb8a0';
        ctx.font = '700 8.5px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mObj.short, tab.x + tab.w / 2, tab.y + tab.h / 2 + 0.5);
      }
    }

    this._drawBulkMeatBatch(ctx, meatZone, state, hands);
    this._drawPlateBtn(ctx, addMeatBtn, `+Daging (+${state.getBatchAddSize()})`, state.batch.portions === 0 && state.save.stock.meat > 0);
    this._drawPlateBtn(ctx, trashBtn, 'Buang', false, true);
    this._drawWarmingBunsZone(ctx, bunWarmZone, state);
    this._drawExtraAddins(ctx, extraSlots, state);
    this._drawWrapperStack(ctx, wrapper, state);
    this._drawAssemblySpot(ctx, bunSpot, state);

    ctx.restore();
  }

  _drawPlateBtn(ctx, rect, label, pulseGlow = false, isDanger = false) {
    ctx.save();
    ctx.fillStyle = isDanger ? 'rgba(65, 22, 18, 0.88)' : (pulseGlow ? 'rgba(195, 48, 22, 0.94)' : 'rgba(28, 18, 14, 0.88)');
    ctx.strokeStyle = pulseGlow ? '#fde047' : (isDanger ? 'rgba(255, 130, 120, 0.45)' : 'rgba(245, 193, 86, 0.45)');
    ctx.lineWidth = pulseGlow ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 6.5);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = isDanger ? '#ffc7c2' : '#fff5e0';
    ctx.font = '800 9px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
    ctx.restore();
  }

  // Smoothly blends Chunky Braised Meat Sprite -> Finely Minced Juicy Meat Sprite as you dual-chop!
  _drawBulkMeatBatch(ctx, zone, state, hands) {
    const b = state.batch;
    const maxCap = state.getMaxBatchCapacity();

    ctx.save();
    ctx.strokeStyle = 'rgba(40, 28, 18, 0.22)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.ellipse(zone.cx, zone.cy, zone.w * 0.46, zone.h * 0.44, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    if (b.portions > 0) {
      const fillRatio = Math.min(1, b.portions / maxCap);
      const fineness = Math.min(1, b.chopProgress / 100);
      const scale = 0.68 + fillRatio * 0.34;
      const mw = zone.w * 0.96 * scale;
      const mh = zone.h * 0.92 * scale;

      const chunkImg = sprites.get('meatChunks');
      const minceImg = sprites.get('meatMinced');

      if (chunkImg && minceImg) {
        ctx.save();
        ctx.globalAlpha = 1 - fineness * 0.78;
        ctx.drawImage(chunkImg, zone.cx - mw / 2, zone.cy - mh / 2, mw, mh);
        ctx.globalAlpha = Math.min(1, fineness * 1.15);
        ctx.drawImage(minceImg, zone.cx - mw / 2, zone.cy - mh / 2, mw, mh);
        ctx.restore();
      }

      this._drawMixedIngredientsOverlay(ctx, zone.cx, zone.cy, mw * 0.36, mh * 0.32, b.seasonings);

      const isReady = b.chopProgress >= 85;
      const badgeW = 86;
      ctx.fillStyle = isReady ? 'rgba(20, 96, 40, 0.92)' : 'rgba(28, 12, 6, 0.88)';
      ctx.strokeStyle = isReady ? '#86efac' : '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(zone.cx - badgeW / 2, zone.y - 6, badgeW, 16, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isReady ? '#dcfce7' : '#fef08a';
      ctx.font = '800 9px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isReady ? `Siap: ${b.portions}p` : `${Math.round(b.chopProgress)}% (${b.portions}p)`, zone.cx, zone.y + 2.5);
    }

    if (hands.action !== 'dualChop' && hands.action !== 'stuffBun') {
      this._drawRestingMiniCleaver(ctx, zone.x + 16, zone.y + zone.h - 12, -0.45);
      this._drawRestingMiniCleaver(ctx, zone.x + zone.w - 16, zone.y + zone.h - 12, 0.45, true);
    }
    ctx.restore();
  }

  _drawRestingMiniCleaver(ctx, x, y, rot, flipX = false) {
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-13, -7, 28, 16);
    const g = ctx.createLinearGradient(-14, -8, 14, 7);
    g.addColorStop(0, '#8d97a1');
    g.addColorStop(0.6, '#dce4ec');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-15, -8, 26, 15, 2.5);
    ctx.fill();
    ctx.strokeStyle = '#485058';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#8b4e24';
    ctx.beginPath();
    ctx.roundRect(11, -3, 12, 5.5, 2.5);
    ctx.fill();
    ctx.restore();
  }

  _drawMixedIngredientsOverlay(ctx, cx, cy, rx, ry, ingredientIds) {
    for (const id of ingredientIds) {
      const ing = INGREDIENT_BY_ID[id];
      if (!ing) continue;
      if (ing.kind === 'liquid') {
        ctx.fillStyle = id === 'sambal_cabai' ? 'rgba(235, 38, 18, 0.34)' : 'rgba(62, 22, 8, 0.36)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.92, ry * 0.85, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (id === 'telur_ayam') {
        for (let i = 0; i < 11; i++) {
          const ang = i * 1.3 + 0.5;
          const x = cx + Math.cos(ang) * rx * (0.24 + (i % 3) * 0.24);
          const y = cy + Math.sin(ang) * ry * (0.24 + (i % 3) * 0.24);
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fef3c7';
          ctx.beginPath();
          ctx.ellipse(x, y, 4.0, 2.8, ang, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (let i = 0; i < 9; i++) {
          const ang = i * 1.15 + id.length;
          const x = cx + Math.cos(ang) * rx * (0.25 + (i % 3) * 0.24);
          const y = cy + Math.sin(ang) * ry * (0.25 + (i % 3) * 0.24);
          ctx.fillStyle = i % 2 === 0 ? ing.accent : ing.color;
          ctx.beginPath();
          ctx.arc(x, y, ing.kind === 'powder' ? 1.8 : 2.9, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  _drawWarmingBunsZone(ctx, z, state) {
    ctx.save();
    ctx.fillStyle = 'rgba(35, 24, 18, 0.28)';
    ctx.strokeStyle = state.assembly.stage === 'none' && state.batch.portions > 0 ? '#fde047' : 'rgba(70, 50, 35, 0.38)';
    ctx.lineWidth = state.assembly.stage === 'none' && state.batch.portions > 0 ? 2 : 1.1;
    ctx.beginPath();
    ctx.roundRect(z.x, z.y, z.w, z.h, 8);
    ctx.fill();
    ctx.stroke();

    const bunImg = sprites.get('bunWhole');
    const count = Math.min(state.grill.readyBuns, state.save.stock.buns);
    const bunSize = Math.min(z.w * 0.46, z.h * 0.56);
    const spots = [[-0.25, -0.09], [0.24, -0.09], [-0.21, 0.22], [0.22, 0.22], [0.0, 0.06]];
    for (let i = 0; i < count; i++) {
      const [ox, oy] = spots[i];
      if (bunImg) {
        ctx.drawImage(bunImg, z.cx + ox * z.w - bunSize / 2, z.cy + oy * z.h - bunSize * 0.44 + 4, bunSize, bunSize * 0.78);
      }
    }

    ctx.fillStyle = 'rgba(20, 10, 6, 0.85)';
    ctx.beginPath();
    ctx.roundRect(z.x + 3, z.y + 3, z.w - 6, 14, 4.5);
    ctx.fill();
    ctx.fillStyle = '#ffe0a3';
    ctx.font = '800 8.4px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Roti (${state.save.stock.buns})`, z.cx, z.y + 10.2);
    ctx.restore();
  }

  _drawExtraAddins(ctx, slots, state) {
    const addedSet = new Set([...state.batch.seasonings, ...state.assembly.extras]);
    for (const slot of slots) {
      const unlocked = state.save.unlockedExtras.includes(slot.id);
      const isDone = addedSet.has(slot.id);
      const stockCount = state.save.stock[slot.stockKey] || 0;

      ctx.save();
      ctx.fillStyle = unlocked ? '#485058' : 'rgba(28, 18, 14, 0.68)';
      ctx.strokeStyle = isDone ? '#69e083' : (unlocked ? 'rgba(245, 200, 120, 0.55)' : 'rgba(210, 190, 160, 0.28)');
      ctx.lineWidth = isDone ? 1.7 : 1;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
      ctx.fill();
      ctx.stroke();

      if (unlocked) {
        ctx.fillStyle = '#2d3338';
        ctx.beginPath();
        ctx.roundRect(slot.x + 2, slot.y + 2, slot.w - 4, slot.h - 12, 4);
        ctx.fill();

        if (slot.id === 'telur_ayam') {
          const ey = slot.y + (slot.h - 11) * 0.55;
          [-4.2, 4.2].forEach((ox, idx) => {
            const eg = ctx.createRadialGradient(slot.cx + ox - 1.2, ey - 1.2, 1, slot.cx + ox, ey, 5.8);
            eg.addColorStop(0, '#f3d1a8');
            eg.addColorStop(0.6, '#c78a52');
            eg.addColorStop(1, '#7c4b23');
            ctx.fillStyle = eg;
            ctx.beginPath();
            ctx.ellipse(slot.cx + ox, ey + (idx ? 1 : -1), 4.0, 5.2, idx ? 0.2 : -0.2, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (slot.id === 'tahu_bacem') {
          ctx.fillStyle = '#7d441b';
          ctx.fillRect(slot.cx - 6, slot.y + 5, 5.5, 5.5);
          ctx.fillRect(slot.cx + 1, slot.y + 8, 5.5, 5.5);
        } else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.roundRect(slot.cx - 6, slot.y + 5, 12, 9, 2.5);
          ctx.fill();
        }

        ctx.fillStyle = stockCount <= 0 ? '#fca5a5' : (isDone ? '#80f59b' : '#fff0d4');
        ctx.font = '800 7.2px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slot.id === 'telur_ayam' ? `Telur` : slot.short, slot.cx, slot.y + slot.h - 5.5);
      } else {
        ctx.fillStyle = 'rgba(255, 224, 170, 0.50)';
        ctx.font = '700 7.2px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`+${slot.short}`, slot.cx, slot.cy);
      }
      ctx.restore();
    }
  }

  _drawWrapperStack(ctx, wRect, state) {
    const needWrap = state.assembly.stage === 'stuffed';
    ctx.save();
    ctx.fillStyle = 'rgba(24, 14, 10, 0.72)';
    ctx.strokeStyle = needWrap ? '#fde047' : 'rgba(245, 193, 86, 0.35)';
    ctx.lineWidth = needWrap ? 2.2 : 1.1;
    ctx.beginPath();
    ctx.roundRect(wRect.x, wRect.y, wRect.w, wRect.h, 8);
    ctx.fill();
    ctx.stroke();

    const wrapImg = sprites.get('wrapper');
    if (wrapImg && state.save.stock.wrappers > 0) {
      const sw = Math.min(wRect.w * 0.56, wRect.h * 0.76);
      const sh = sw * 1.02;
      for (let i = 2; i >= 0; i--) {
        ctx.drawImage(wrapImg, wRect.cx - sw / 2 + i * 2, wRect.cy - sh / 2 - 4 - i * 1.5, sw, sh);
      }
    }

    ctx.fillStyle = 'rgba(20, 9, 6, 0.88)';
    ctx.beginPath();
    ctx.roundRect(wRect.x + 3, wRect.y + wRect.h - 14, wRect.w - 6, 12, 4);
    ctx.fill();
    ctx.fillStyle = needWrap ? '#fde047' : '#f5dfc0';
    ctx.font = '800 8px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Bungkus (${state.save.stock.wrappers})`, wRect.cx, wRect.y + wRect.h - 8);
    ctx.restore();
  }

  _drawAssemblySpot(ctx, spot, state) {
    const a = state.assembly;
    ctx.save();

    ctx.fillStyle = 'rgba(255, 245, 224, 0.12)';
    ctx.strokeStyle = 'rgba(60, 38, 22, 0.34)';
    ctx.lineWidth = 1.2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.roundRect(spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4, 10);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    if (a.stage === 'none' || a.stage === 'delivering') {
      ctx.restore();
      return;
    }

    const bunW = Math.min(spot.w * 0.72, 102);
    const bunH = bunW * 0.76;
    const bunWhole = sprites.get('bunWhole');
    const bunSliced = sprites.get('bunSliced');
    const wrapImg = sprites.get('wrapper');
    const minceImg = sprites.get('meatMinced');

    if (a.stage === 'whole' && bunWhole) {
      ctx.drawImage(bunWhole, spot.cx - bunW / 2, spot.cy - bunH / 2, bunW, bunH);
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.strokeStyle = `rgba(255, 242, 150, ${pulse})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(spot.cx - bunW * 0.44, spot.cy + 2);
      ctx.lineTo(spot.cx + bunW * 0.44, spot.cy + 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (a.stage === 'sliced' && bunSliced) {
      ctx.drawImage(bunSliced, spot.cx - bunW / 2, spot.cy - bunH / 2, bunW, bunH);
    } else if (a.stage === 'stuffed' && bunSliced) {
      ctx.drawImage(bunSliced, spot.cx - bunW / 2, spot.cy - bunH / 2 - 2, bunW, bunH);
      if (minceImg) {
        ctx.drawImage(minceImg, spot.cx - bunW * 0.38, spot.cy - bunH * 0.14, bunW * 0.76, bunH * 0.48);
      }
      this._drawMixedIngredientsOverlay(ctx, spot.cx, spot.cy + bunH * 0.06, bunW * 0.30, bunH * 0.14, [...a.seasonings, ...a.extras]);
    } else if (a.stage === 'wrapped' && bunWhole && wrapImg) {
      const pulse = Math.sin(this.time * 6) * 2.5;
      ctx.drawImage(bunWhole, spot.cx - bunW * 0.40, spot.cy - bunH * 0.54 + pulse, bunW * 0.80, bunH * 0.70);
      ctx.drawImage(wrapImg, spot.cx - bunW * 0.42, spot.cy - bunH * 0.26 + pulse, bunW * 0.84, bunH * 0.90);
    }

    ctx.restore();
  }

  // Deep Cinematic Lighting (dramatic darkness if player leaves Cart Light OFF at night!)
  _drawCinematicLightingOverlay(ctx, L, state) {
    const { w, h } = L;
    const isNight = state.getCurrentHour() >= 18.2;

    ctx.save();
    if (isNight && !state.cartLightOn) {
      // Noticeably darker workspace when night lamp is switched OFF to save electricity!
      ctx.fillStyle = 'rgba(6, 10, 20, 0.38)';
      ctx.fillRect(0, L.eaveY, w, h - L.eaveY);
    }

    const vig = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.32, w * 0.5, h * 0.52, h * 0.68);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, isNight ? 'rgba(6, 4, 8, 0.36)' : 'rgba(12, 8, 6, 0.16)');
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
