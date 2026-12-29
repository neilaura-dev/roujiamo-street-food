// First-Person POV Indonesian Street Cart Renderer v3
// Deep Atmospheric Lighting (15.00 WIB -> 01.00 WIB), Neighboring Street Vendors,
// Realistic Human & Ojol Characters (Gojek/Grab/ShopeeFood), Sloped Cart Roof with Realistic Water Drips,
// Photorealistic Refraction Droplets on Sliding Glass, Clean Minimal UI (Zero Unnecessary Text!)

import {
  MEAT_TYPES,
  MEAT_BY_ID,
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  FLAME_LEVELS
} from './config.js';
import { textures } from './textures.js';

export class GameRenderer {
  constructor() {
    this.layout = null;
    this.time = 0;
  }

  computeLayout(w, h) {
    const pad = Math.max(7, Math.round(w * 0.02));

    // Zone 1: Bustling Street, Sloped Cart Roof Overhang, Realistic Customers/Ojol & Sliding Glass
    const streetTop = 0;
    const streetH = Math.round(h * 0.325);
    const eaveY = Math.round(h * 0.112); // Lower sloped roof overhang shielding against rain!

    // Zone 2: Front Stainless Condiment Counter (10 Local Indonesian Ingredients)
    const counterTop = streetH;
    const trayZoneH = Math.round(h * 0.175);

    // Zone 3: Wide Hot Aluminum/Zinc Griddle Table + Visible LPG Burner Bay Underneath
    const workTop = counterTop + trayZoneH;
    const workH = h - workTop;

    const trayGapX = Math.max(4, Math.round(w * 0.011));
    const trayGapY = Math.max(4, Math.round(trayZoneH * 0.06));
    const trayW = (w - pad * 2 - trayGapX * 4) / 5;
    const trayH = (trayZoneH - trayGapY * 3 - 6) / 2;

    const trays = [];
    VEGGIE_TOPPINGS.forEach((item, col) => {
      const x = pad + col * (trayW + trayGapX);
      const y = counterTop + 6 + trayGapY * 0.5;
      trays.push({ ...item, x, y, w: trayW, h: trayH, cx: x + trayW / 2, cy: y + trayH / 2 });
    });
    SAUCE_SPICES.forEach((item, col) => {
      const x = pad + col * (trayW + trayGapX);
      const y = counterTop + 6 + trayGapY * 1.5 + trayH;
      trays.push({ ...item, x, y, w: trayW, h: trayH, cx: x + trayW / 2, cy: y + trayH / 2 });
    });

    // Hot Aluminum Plate sits higher & spacious (no bulky bottom text bar!)
    const plateX = pad;
    const plateY = workTop + 13;
    const plateW = w - pad * 2;
    const plateH = Math.round((workH - 72) * 0.80);
    const plate = { x: plateX, y: plateY, w: plateW, h: plateH };

    const meatZoneW = Math.round(plateW * 0.56);
    const meatZoneH = Math.round(plateH * 0.58);
    const meatZone = {
      x: plateX + 6,
      y: plateY + 12,
      w: meatZoneW,
      h: meatZoneH,
      cx: plateX + 6 + meatZoneW / 2,
      cy: plateY + 12 + meatZoneH * 0.5
    };

    const meatTabs = MEAT_TYPES.map((m, idx) => ({
      id: m.id,
      x: meatZone.x + idx * (meatZoneW / 3),
      y: plateY - 12,
      w: meatZoneW / 3 - 3,
      h: 17
    }));

    const addMeatBtn = {
      x: meatZone.x,
      y: meatZone.y + meatZone.h + 4,
      w: Math.round(meatZoneW * 0.52),
      h: 24
    };

    const trashBtn = {
      x: addMeatBtn.x + addMeatBtn.w + 4,
      y: addMeatBtn.y,
      w: Math.round(meatZoneW * 0.44),
      h: 24
    };

    const bunSpotW = Math.round(plateW * 0.42);
    const bunSpotH = Math.round(plateH * 0.36);
    const bunSpot = {
      x: plateX + Math.round(plateW * 0.25),
      y: plateY + plateH - bunSpotH - 4,
      w: bunSpotW,
      h: bunSpotH,
      cx: plateX + Math.round(plateW * 0.25) + bunSpotW / 2,
      cy: plateY + plateH - bunSpotH - 4 + bunSpotH * 0.5
    };

    const rightColX = meatZone.x + meatZone.w + 6;
    const rightColW = plateX + plateW - rightColX - 6;
    const bunWarmZone = {
      x: rightColX,
      y: plateY + 8,
      w: rightColW,
      h: Math.round(plateH * 0.40),
      cx: rightColX + rightColW / 2,
      cy: plateY + 8 + Math.round(plateH * 0.40) / 2
    };

    const extraY = bunWarmZone.y + bunWarmZone.h + 5;
    const extraH = Math.round(plateH * 0.21);
    const extraSlotW = (rightColW - 6) / 3;
    const extraSlots = EXTRA_ADDINS.map((ex, idx) => ({
      ...ex,
      x: rightColX + idx * (extraSlotW + 3),
      y: extraY,
      w: extraSlotW,
      h: extraH,
      cx: rightColX + idx * (extraSlotW + 3) + extraSlotW / 2,
      cy: extraY + extraH / 2
    }));

    const wrapperY = extraY + extraH + 5;
    const wrapperH = Math.max(44, plateY + plateH - wrapperY - 5);
    const wrapper = {
      x: rightColX,
      y: wrapperY,
      w: rightColW,
      h: wrapperH,
      cx: rightColX + rightColW / 2,
      cy: wrapperY + wrapperH / 2
    };

    // Visible LPG Flame Bay + Green LPG Tank underneath hot aluminum table
    const stoveBayY = plateY + plateH + 3;
    const stoveBayH = Math.max(54, Math.min(68, workTop + workH - stoveBayY - 12));

    const lpgTank = {
      x: plateX + 2,
      y: stoveBayY + 2,
      w: Math.round(plateW * 0.28),
      h: stoveBayH - 4,
      cx: plateX + 2 + Math.round(plateW * 0.14),
      cy: stoveBayY + stoveBayH / 2
    };

    const flameBarX = lpgTank.x + lpgTank.w + 6;
    const flameBarW = plateX + plateW - flameBarX - 2;
    const flameBtnW = (flameBarW - 9) / 4;
    const flameBtns = FLAME_LEVELS.map((fl, idx) => ({
      ...fl,
      x: flameBarX + idx * (flameBtnW + 3),
      y: stoveBayY + stoveBayH - 25,
      w: flameBtnW,
      h: 23
    }));

    const burnerFlameZone = {
      x: flameBarX,
      y: stoveBayY + 1,
      w: flameBarW,
      h: stoveBayH - 28
    };

    const glassBtn = {
      x: w - 92,
      y: streetH - 27,
      w: 84,
      h: 23
    };

    const bagZone = {
      x: w * 0.12,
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
      streetTop,
      streetH,
      eaveY,
      counterTop,
      trayZoneH,
      workTop,
      workH,
      trays,
      plate,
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
    textures.init();
    const L = this.computeLayout(w, h);

    ctx.save();
    if (state.screenShake > 0.05) {
      const mag = state.screenShake * 1.9;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. TOP ZONE: Bustling Indonesian Street + Neighboring Vendors + Realistic Rain + Realistic Characters/Ojol + Sliding Glass + Sloped Cart Roof
    this._drawStreetAndNeighbors(ctx, L, state);
    particles.drawRainBackdrop(ctx);
    this._drawCustomers(ctx, L, state);
    this._drawSlidingRainGlass(ctx, L, state, particles);
    this._drawSlopedCartRoof(ctx, L, state);
    particles.drawRoofEaveDripsAndSplashes(ctx);

    // 2. UPPER-MID ZONE: Gleaming Front Stainless Counter (10 Local Ingredients)
    this._drawStainlessCounter(ctx, L, state);

    // 3. LOWER-MID ZONE: Stove Bay + LPG Flame + Wide Hot Aluminum Table
    this._drawStoveBayAndLpg(ctx, L, state);
    this._drawHotAluminumTable(ctx, L, state, hands);

    // 4. Particles (Steam & Chopped Bits)
    particles.drawSteam(ctx);
    particles.drawBits(ctx);

    // 5. FOREGROUND: First-Person POV Two Hands (Dual Cleavers!)
    hands.draw(ctx, L);

    // 6. Deep Atmospheric Lighting Vignette & Floating Rupiah Popups
    this._drawCinematicLightingOverlay(ctx, L, state);
    particles.drawPopups(ctx);

    ctx.restore();
  }

  // ==================== ZONE 1: BUSTLING INDONESIAN STREET & NEIGHBORING VENDORS ====================
  _drawStreetAndNeighbors(ctx, L, state) {
    const { w, streetH, eaveY } = L;
    const hour = state.getCurrentHour(); // 15.00 WIB -> 25.00 (01.00 WIB)
    const isRain = state.weather === 'rain';
    const isAfternoon = hour < 17.1;
    const isSunset = hour >= 17.1 && hour < 18.7;
    const isNight = hour >= 18.7;

    // 1. Deep Time-of-Day Sky (15.00 Tropical Afternoon -> 17.30 Magrib Sunset -> Deep Night!)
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

    // 2. Across-the-street Ruko & Electric Pole Silhouettes
    ctx.fillStyle = isAfternoon ? '#2b323d' : '#111018';
    const ruko = [
      [0, 0.40, 0.23],
      [0.22, 0.34, 0.22],
      [0.43, 0.42, 0.19],
      [0.61, 0.32, 0.21],
      [0.81, 0.37, 0.21]
    ];
    for (const [bx, topR, bw] of ruko) {
      const rx = bx * w;
      const ry = streetH * topR;
      ctx.fillRect(rx, ry, bw * w, streetH - ry);
      // Warm lit windows turn bright at dusk/night
      const winAlpha = isNight ? 0.35 : isSunset ? 0.24 : 0.08;
      ctx.fillStyle = `rgba(255, 210, 125, ${winAlpha})`;
      ctx.fillRect(rx + 6, ry + 10, bw * w - 12, 8);
      ctx.fillStyle = isAfternoon ? '#2b323d' : '#111018';
    }

    // 3. NEIGHBORING STREET VENDORS (Biar Ramai & Hidup!)
    this._drawNeighborPecelLele(ctx, w * 0.02, streetH * 0.56, w * 0.28, streetH * 0.34, isNight || isSunset, isRain);
    this._drawNeighborBaksoCart(ctx, w * 0.71, streetH * 0.54, w * 0.27, streetH * 0.36, isNight || isSunset, isRain);

    // Streetlamp glow poles
    const lampAlpha = isNight ? 0.42 : isSunset ? 0.28 : 0.06;
    const lamps = [0.22, 0.54, 0.84];
    for (const lx of lamps) {
      const g = ctx.createRadialGradient(lx * w, streetH * 0.46, 2, lx * w, streetH * 0.48, 28);
      g.addColorStop(0, `rgba(255, 198, 105, ${lampAlpha})`);
      g.addColorStop(1, 'rgba(255, 160, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(lx * w, streetH * 0.48, 28, 0, Math.PI * 2);
      ctx.fill();
    }

    // Passing neighborhood pedestrians
    ctx.fillStyle = isAfternoon ? 'rgba(30, 26, 28, 0.58)' : 'rgba(12, 10, 14, 0.78)';
    for (const ped of state.pedestrians) {
      const px = ped.x * w;
      const py = streetH * 0.90;
      const ps = ped.scale * (streetH / 240);
      const step = Math.sin(this.time * 6.5 + ped.hue) * 2 * ps;
      ctx.beginPath();
      ctx.arc(px, py - 24 * ps + Math.abs(step) * 0.3, 4.8 * ps, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(px - 5 * ps, py - 19 * ps, 10 * ps, 19 * ps, 4.5 * ps);
      ctx.fill();
    }

    // Wet Indonesian Asphalt Street & Realistic Light Reflections
    const groundY = streetH * 0.86;
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, streetH);
    roadGrad.addColorStop(0, isRain ? '#151a24' : (isAfternoon ? '#383636' : '#1b1616'));
    roadGrad.addColorStop(1, '#0d0b0c');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, w, streetH - groundY);

    if (isRain) {
      // Soft atmospheric mist veil
      ctx.fillStyle = 'rgba(165, 196, 228, 0.08)';
      ctx.fillRect(0, eaveY, w, streetH - eaveY);

      // Shimmering wet reflections from neighboring stalls
      const shimmer = 0.14 + Math.sin(this.time * 4) * 0.04;
      ctx.fillStyle = `rgba(255, 175, 72, ${shimmer})`;
      ctx.fillRect(w * 0.04, groundY + 3, w * 0.24, 5);
      ctx.fillStyle = `rgba(255, 215, 130, ${shimmer})`;
      ctx.fillRect(w * 0.72, groundY + 4, w * 0.23, 5);
    }
  }

  // Left Neighbor: Warung Tenda Pecel Lele / Lamongan with glowing warm bulb & seated diners!
  _drawNeighborPecelLele(ctx, x, y, w, h, lit, isRain) {
    ctx.save();
    // Tent frame & iconic orange-blue Indonesian tarpaulin canopy
    ctx.fillStyle = '#1b1414';
    ctx.fillRect(x, y + 8, w, h - 8);

    const tentGrad = ctx.createLinearGradient(x, y, x, y + 16);
    tentGrad.addColorStop(0, '#c2410c');
    tentGrad.addColorStop(1, '#7c2d12');
    ctx.fillStyle = tentGrad;
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 12);
    ctx.lineTo(x + w + 4, y + 12);
    ctx.lineTo(x + w - 2, y);
    ctx.lineTo(x + 2, y);
    ctx.closePath();
    ctx.fill();

    // Warm glowing interior under the tenda
    const glow = ctx.createRadialGradient(x + w * 0.5, y + 16, 3, x + w * 0.5, y + h * 0.6, w * 0.72);
    glow.addColorStop(0, lit ? 'rgba(255, 210, 118, 0.72)' : 'rgba(255, 225, 165, 0.35)');
    glow.addColorStop(0.65, lit ? 'rgba(255, 145, 55, 0.28)' : 'rgba(255, 180, 95, 0.12)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x, y + 10, w, h - 10);

    // Classic yellow-red tenda cloth strip (no cluttered readable text, authentic visual impression)
    ctx.fillStyle = '#eab308';
    ctx.fillRect(x + 3, y + 12, w - 6, 7);
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(x + 8, y + 14, w - 16, 3);

    // Vendor silhouette & diner at table inside neighbor tent
    ctx.fillStyle = 'rgba(28, 16, 12, 0.85)';
    ctx.beginPath();
    ctx.arc(x + w * 0.32, y + h * 0.48, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w * 0.25, y + h * 0.54, 14, h * 0.42);

    ctx.beginPath();
    ctx.arc(x + w * 0.72, y + h * 0.55, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w * 0.66, y + h * 0.61, 12, h * 0.35);

    // Hanging bright bulb
    if (lit) {
      ctx.fillStyle = '#fff9db';
      ctx.beginPath();
      ctx.arc(x + w * 0.5, y + 21, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle neighbor cooking steam
    const rise = (this.time * 12) % 14;
    ctx.fillStyle = `rgba(255, 240, 220, ${isRain ? 0.12 : 0.18})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.35, y + h * 0.35 - rise, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Right Neighbor: Gerobak Bakso / Martabak + Glowing Glass Showcase & Parked Scooter!
  _drawNeighborBaksoCart(ctx, x, y, w, h, lit, isRain) {
    ctx.save();
    // Neighbor cart awning
    ctx.fillStyle = '#1e3a5f';
    ctx.beginPath();
    ctx.moveTo(x - 4, y + 10);
    ctx.lineTo(x + w + 4, y + 10);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x, y);
    ctx.closePath();
    ctx.fill();

    // Glowing warm glass showcase of neighboring Bakso/Martabak cart
    const caseX = x + 6;
    const caseY = y + 16;
    const caseW = w * 0.56;
    const caseH = h * 0.44;
    ctx.fillStyle = lit ? 'rgba(255, 232, 165, 0.48)' : 'rgba(220, 235, 245, 0.25)';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.2;
    ctx.fillRect(caseX, caseY, caseW, caseH);
    ctx.strokeRect(caseX, caseY, caseW, caseH);

    // Warm light spill around neighbor cart
    if (lit) {
      const g = ctx.createRadialGradient(caseX + caseW / 2, caseY + caseH / 2, 3, caseX + caseW / 2, caseY + caseH / 2, w * 0.72);
      g.addColorStop(0, 'rgba(255, 215, 130, 0.42)');
      g.addColorStop(1, 'rgba(255, 175, 75, 0)');
      ctx.fillStyle = g;
      ctx.fillRect(x - 10, y + 6, w + 20, h);
    }

    // Wooden lower cart body
    ctx.fillStyle = '#4a2c18';
    ctx.fillRect(x + 4, caseY + caseH, w - 8, h - (caseY - y) - caseH);

    // Neighbor vendor silhouette standing beside steaming soup pot
    ctx.fillStyle = 'rgba(22, 16, 14, 0.86)';
    ctx.beginPath();
    ctx.arc(x + w * 0.78, y + h * 0.36, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w * 0.70, y + h * 0.43, 15, h * 0.52);

    // Subtle steaming soup puff from neighbor pot
    const puff = (this.time * 14) % 16;
    ctx.fillStyle = `rgba(255, 246, 232, ${isRain ? 0.14 : 0.22})`;
    ctx.beginPath();
    ctx.arc(x + w * 0.64, y + h * 0.46 - puff, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // ==================== SLOPED CORRUGATED CART ROOF (ATAP MIRING GEROBAK!) ====================
  _drawSlopedCartRoof(ctx, L, state) {
    const { w, eaveY } = L;
    const isRain = state.weather === 'rain';
    const isNight = state.getCurrentHour() >= 18.5;

    ctx.save();
    // Heavy steel/wooden side posts
    ctx.fillStyle = '#1f120d';
    ctx.fillRect(0, eaveY - 4, 7, L.streetH - eaveY + 4);
    ctx.fillRect(w - 7, eaveY - 4, 7, L.streetH - eaveY + 4);

    // True 3D perspective SLOPED CORRUGATED ROOF pitching downward toward the front lip!
    const roofGrad = ctx.createLinearGradient(0, 0, 0, eaveY);
    roofGrad.addColorStop(0, '#140b08');
    roofGrad.addColorStop(0.55, '#2b1610');
    roofGrad.addColorStop(0.86, isRain ? '#424d58' : '#57281b');
    roofGrad.addColorStop(1, isRain ? '#697a8a' : '#7a3e28');
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, 0, w, eaveY);

    // Perspective sloped zinc corrugation channels angling down into the front lip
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

    // Front tilted zinc drip-lip (wet glossy edge when raining!)
    ctx.fillStyle = isRain ? '#7e92a4' : '#805234';
    ctx.fillRect(0, eaveY - 3.5, w, 4.5);
    ctx.fillStyle = isRain ? 'rgba(225, 244, 255, 0.65)' : 'rgba(255, 220, 165, 0.35)';
    ctx.fillRect(0, eaveY - 0.5, w, 1.5);

    // Overhead warm tungsten street-cart lamp hanging under the sloped roof (deeper lighting!)
    const lampX = w * 0.48;
    const lampY = eaveY + 3;
    const decorLvl = state.save.upgrades.decor || 1;
    const coneIntensity = isNight ? (0.34 + (decorLvl - 1) * 0.05) : 0.14;

    const cone = ctx.createRadialGradient(lampX, lampY + 4, 3, lampX, lampY + 55, w * 0.58);
    cone.addColorStop(0, `rgba(255, 232, 162, ${coneIntensity})`);
    cone.addColorStop(0.55, `rgba(255, 192, 95, ${coneIntensity * 0.42})`);
    cone.addColorStop(1, 'rgba(255, 170, 70, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, eaveY, w, L.streetH - eaveY);

    // Classic Indonesian metal cone lampshade + glowing filament bulb
    ctx.fillStyle = '#1e242a';
    ctx.beginPath();
    ctx.moveTo(lampX - 10, eaveY);
    ctx.lineTo(lampX + 10, eaveY);
    ctx.lineTo(lampX + 17, eaveY + 8);
    ctx.lineTo(lampX - 17, eaveY + 8);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#fff9db';
    ctx.shadowColor = '#ffd54f';
    ctx.shadowBlur = isNight ? 14 : 6;
    ctx.beginPath();
    ctx.arc(lampX, eaveY + 8, 4.6, 0, Math.PI);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  // ==================== REALISTIC HUMAN & OJOL CHARACTERS ====================
  _drawCustomers(ctx, L, state) {
    const { w, streetH } = L;
    const sorted = [...state.customers].sort((a, b) => b.slotIndex - a.slotIndex);

    for (const c of sorted) {
      const isFront = c.slotIndex === 0 && !c.leaving;
      const cx = c.visualX * w;
      const baseY = streetH + 6;
      const scale = isFront ? 1.04 : Math.max(0.68, 0.83 - c.slotIndex * 0.07);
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

  // Painterly, anatomically grounded character illustration with rim lighting, realistic facial features,
  // draped hijab/peci/hair, OR authentic Gojek/Grab/ShopeeFood driver helmet & jacket!
  _drawRealisticCharacter(ctx, c, isFront, readyToReceive) {
    const st = c.style;
    const blinkCycle = (this.time + c.id * 1.7) % 4.6;
    const isBlinking = blinkCycle > 4.46;

    // 1. Sculpted Shoulders & Layered Jacket with Natural Folds & Rim Light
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

    // Ojol Jacket Signature Stripes & Zipper (Gojek / Grab / ShopeeFood!)
    if (c.isOjol && st.jacketAccent) {
      ctx.fillStyle = st.jacketAccent;
      // Shoulder & side athletic panels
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

      // Reflective safety chest strip
      ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
      ctx.fillRect(-13, -38, 26, 2.6);
      // Center jacket zipper
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.lineTo(0, 6);
      ctx.stroke();
    } else {
      // Natural jacket lapel & inner collared shirt
      ctx.fillStyle = st.shirt;
      ctx.beginPath();
      ctx.moveTo(-11, -62);
      ctx.lineTo(0, -37);
      ctx.lineTo(11, -62);
      ctx.closePath();
      ctx.fill();

      // Soft shoulder fabric fold shadows
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-22, -46);
      ctx.quadraticCurveTo(-24, -22, -26, 4);
      ctx.moveTo(22, -46);
      ctx.quadraticCurveTo(24, -22, 26, 4);
      ctx.stroke();
    }

    // Warm overhead rim light across shoulders!
    ctx.strokeStyle = 'rgba(255, 232, 180, 0.34)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-30, -52);
    ctx.quadraticCurveTo(-18, -64, -10, -63);
    ctx.moveTo(10, -63);
    ctx.quadraticCurveTo(18, -64, 30, -52);
    ctx.stroke();

    // 2. Neck with Chin Cast Shadow
    const neckGrad = ctx.createLinearGradient(0, -76, 0, -58);
    neckGrad.addColorStop(0, '#8c5a3c');
    neckGrad.addColorStop(0.55, st.skin);
    neckGrad.addColorStop(1, '#b88360');
    ctx.fillStyle = neckGrad;
    ctx.beginPath();
    ctx.roundRect(-7.5, -75, 15, 17, 4);
    ctx.fill();

    // Draped Hijab back/chest layer if hijab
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

    // 3. Ears (visible when not wearing hijab or helmet)
    if (st.hat !== 'hijab' && st.hat !== 'helmet') {
      ctx.fillStyle = st.skin;
      ctx.beginPath();
      ctx.ellipse(-18.5, -86, 3.6, 5.8, -0.1, 0, Math.PI * 2);
      ctx.ellipse(18.5, -86, 3.6, 5.8, 0.1, 0, Math.PI * 2);
      ctx.fill();
    }

    // 4. Anatomically Contoured Head & Cheek/Jaw Shading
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

    // Subtle warm cheek blush & nose bridge shading
    ctx.fillStyle = 'rgba(185, 90, 68, 0.14)';
    ctx.beginPath();
    ctx.ellipse(-9.5, -80, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.ellipse(9.5, -80, 4.5, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = 'rgba(115, 68, 42, 0.35)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(0, -88);
    ctx.lineTo(-1, -80);
    ctx.quadraticCurveTo(0, -79, 2.2, -80.2);
    ctx.stroke();

    // 5. Realistic Eyes (Sclera, Iris, Specular Glint + Natural Blink) & Eyebrows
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

    // Natural shaded lips & friendly patient smile
    ctx.strokeStyle = '#803d30';
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    if (c.mood === 'delighted') {
      ctx.arc(0, -76, 5.4, 0.12 * Math.PI, 0.88 * Math.PI);
    } else {
      ctx.arc(0, -75.5, 4.4, 0.16 * Math.PI, 0.84 * Math.PI);
    }
    ctx.stroke();

    // 6. Headwear / Hair / Ojol Motorcycle Helmet!
    if (st.hat === 'helmet') {
      // Glossy Gojek / Grab / ShopeeFood Motorcycle Helmet!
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

      // Helmet brand center stripe
      ctx.fillStyle = st.helmetStripe || '#ffffff';
      ctx.fillRect(-3.5, -116, 7, 17);

      // Raised clear-tinted helmet visor with specular sheen
      ctx.fillStyle = 'rgba(20, 32, 46, 0.42)';
      ctx.strokeStyle = 'rgba(255,255,255,0.45)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.roundRect(-19, -102, 38, 10, 4);
      ctx.fill();
      ctx.stroke();

      // Chin strap
      ctx.strokeStyle = '#1f2328';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-19, -82);
      ctx.quadraticCurveTo(0, -61, 19, -82);
      ctx.stroke();
    } else if (st.hat === 'hijab') {
      // Front hijab frame wrapping neatly around cheeks
      ctx.strokeStyle = st.hijabColor || '#a84452';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, -88, 19.5, Math.PI * 0.9, Math.PI * 2.1);
      ctx.stroke();
    } else {
      // Natural layered hair with warm rim highlight
      ctx.fillStyle = st.hair;
      ctx.beginPath();
      ctx.moveTo(-19, -87);
      ctx.quadraticCurveTo(-22, -107, 0, -112);
      ctx.quadraticCurveTo(22, -107, 19, -87);
      ctx.quadraticCurveTo(12, -98, 0, -97);
      ctx.quadraticCurveTo(-11, -98, -19, -87);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = 'rgba(255, 226, 175, 0.25)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(0, -96, 17, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();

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
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.lineWidth = 1;
        ctx.strokeRect(-18, -112, 36, 14);
      }
    }

    // 7. Customer Hands Holding Open Plastic Bag (Kantong Kresek)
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

    // Realistic fingers gripping plastic bag loops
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

    // Open Plastic Bag Body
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

    if (c.qtyReceived > 0 && textures.wrapperSprite) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      for (let k = 0; k < Math.min(3, c.qtyReceived); k++) {
        ctx.drawImage(textures.wrapperSprite, -18 + k * 6, -11, 26, 26);
      }
      ctx.restore();
    }

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.48)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.lineTo(-10, 10);
    ctx.moveTo(11, -9);
    ctx.lineTo(14, 8);
    ctx.stroke();

    ctx.restore();
  }

  // Ultra-Clean Minimal Buyer Badge (NO unnecessary text clutter!)
  _drawMinimalBuyerBadge(ctx, L, customer) {
    const { w, streetH, eaveY } = L;
    const bw = customer.isOjol ? 118 : 108;
    const bh = 40;
    const bx = Math.min(w - bw - 8, Math.max(w * 0.44, customer.visualX * w + 28));
    const by = Math.max(eaveY + 14, streetH * 0.44);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = 'rgba(255, 250, 240, 0.95)';
    ctx.strokeStyle = customer.isOjol ? customer.platform.badgeBg : '#c88d3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 11);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Tiny speech pointer
    ctx.fillStyle = 'rgba(255, 250, 240, 0.95)';
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + 15);
    ctx.lineTo(bx - 7, by + 21);
    ctx.lineTo(bx + 2, by + 27);
    ctx.closePath();
    ctx.fill();

    if (customer.isOjol) {
      // Branded Ojol pill (Gojek / Grab / ShopeeFood)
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
      ctx.font = '800 10.5px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(customer.style.name, bx + 9, by + 6);

      ctx.fillStyle = '#1b6e35';
      ctx.font = '800 9px -apple-system, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText(customer.isQRIS ? 'QRIS' : 'Tunai', bx + bw - 8, by + 7);
    }

    // Portion count pill (e.g. "0 / 3 porsi")
    ctx.fillStyle = '#1e293b';
    ctx.font = '800 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${customer.qtyReceived} / ${customer.qtyWanted} porsi`, bx + bw / 2, by + 30);

    ctx.restore();
  }

  // ==================== SLIDING RAIN-SHIELD GLASS WITH PHOTOREALISTIC DROPLETS ====================
  _drawSlidingRainGlass(ctx, L, state, particles) {
    const { w, streetH, eaveY, glassBtn } = L;
    const openRatio = state.glass.pos;
    const isRain = state.weather === 'rain';

    const glassTop = eaveY + 1;
    const glassH = streetH - glassTop;

    ctx.save();
    // Aluminum top & bottom tracks
    ctx.fillStyle = '#8b959f';
    ctx.fillRect(7, glassTop, w - 14, 3.5);
    ctx.fillRect(7, streetH - 4, w - 14, 4);

    const paneX = 7 + openRatio * (w * 0.72);
    const paneW = Math.max(0, w - 7 - paneX);

    if (paneW > 6) {
      const glassGrad = ctx.createLinearGradient(paneX, glassTop, paneX + paneW, streetH);
      glassGrad.addColorStop(0, isRain ? 'rgba(180, 212, 238, 0.24)' : 'rgba(215, 235, 252, 0.15)');
      glassGrad.addColorStop(0.5, isRain ? 'rgba(165, 200, 232, 0.14)' : 'rgba(255, 255, 255, 0.07)');
      glassGrad.addColorStop(1, isRain ? 'rgba(182, 214, 240, 0.24)' : 'rgba(205, 228, 248, 0.15)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(paneX, glassTop + 3, paneW, glassH - 7);

      // Soft glass diagonal reflection
      ctx.save();
      ctx.beginPath();
      ctx.rect(paneX, glassTop + 3, paneW, glassH - 7);
      ctx.clip();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.09)';
      ctx.beginPath();
      ctx.moveTo(paneX + 24, glassTop);
      ctx.lineTo(paneX + 54, glassTop);
      ctx.lineTo(paneX + 18, streetH);
      ctx.lineTo(paneX - 12, streetH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Photorealistic refracting water beads & sliding wet trails on the glass!
      particles.drawGlassDroplets(ctx, paneX, glassTop + 3, paneW, glassH - 7);

      // Leading aluminum frame & chrome grip handle
      ctx.fillStyle = '#c2ccd6';
      ctx.fillRect(paneX, glassTop + 2, 4, glassH - 5);
      ctx.fillStyle = '#475059';
      ctx.fillRect(paneX + 4, glassTop + 2, 1.5, glassH - 5);

      const handleY = glassTop + glassH * 0.45;
      ctx.fillStyle = '#e2e9f0';
      ctx.strokeStyle = '#384048';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(paneX + 8, handleY - 13, 6.5, 26, 3.2);
      ctx.fill();
      ctx.stroke();
    }

    // Compact glass toggle button
    const needCloseWarn = isRain && state.glass.userTarget > 0.45;
    ctx.fillStyle = needCloseWarn ? 'rgba(185, 38, 28, 0.92)' : 'rgba(18, 26, 36, 0.82)';
    ctx.strokeStyle = needCloseWarn ? '#ffd54f' : 'rgba(180, 220, 255, 0.5)';
    ctx.lineWidth = needCloseWarn ? 1.8 : 1.1;
    ctx.beginPath();
    ctx.roundRect(glassBtn.x, glassBtn.y, glassBtn.w, glassBtn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = needCloseWarn ? '#fff5cc' : '#e0f2fe';
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Kaca: ${state.getGlassLabel()}`, glassBtn.x + glassBtn.w / 2, glassBtn.y + glassBtn.h / 2 + 0.5);

    ctx.restore();
  }

  // ==================== ZONE 2: STAINLESS CONDIMENT COUNTER (10 LOCAL INGREDIENTS) ====================
  _drawStainlessCounter(ctx, L, state) {
    const { w, counterTop, trayZoneH, trays } = L;

    ctx.save();
    if (textures.stainlessCanvas) {
      const pat = ctx.createPattern(textures.stainlessCanvas, 'repeat');
      ctx.fillStyle = pat;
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

      const pad = 3;
      const ix = t.x + pad;
      const iy = t.y + pad;
      const iw = t.w - pad * 2;
      const ih = t.h - pad * 2 - 11;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(ix, iy, iw, ih, 4.5);
      ctx.clip();
      ctx.fillStyle = '#3a4046';
      ctx.fillRect(ix, iy, iw, ih);

      if (stockAmt > 0) {
        this._drawTrayContents(ctx, t, ix, iy, iw, ih);
      } else {
        ctx.fillStyle = 'rgba(255,90,90,0.75)';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HABIS', ix + iw / 2, iy + ih / 2);
      }

      const innerShadow = ctx.createLinearGradient(0, iy, 0, iy + 7);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0.44)');
      innerShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = innerShadow;
      ctx.fillRect(ix, iy, iw, 7);
      ctx.restore();

      if (inBatch) {
        ctx.strokeStyle = 'rgba(92, 224, 120, 0.9)';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(t.x, t.y, t.w, t.h, 6.5);
        ctx.stroke();
      }

      ctx.fillStyle = 'rgba(18, 10, 8, 0.88)';
      ctx.beginPath();
      ctx.roundRect(t.x + 2, t.y + t.h - 12.5, t.w - 4, 11, 3.5);
      ctx.fill();

      ctx.fillStyle = inBatch ? '#80f59b' : '#f7ead6';
      ctx.font = `700 ${Math.max(8.5, Math.min(9.8, t.w * 0.145))}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(inBatch ? `✓${t.short}` : t.short, t.cx, t.y + t.h - 6.8);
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

      if (t.id === 'sambal_cabai') {
        for (let i = 0; i < 14; i++) {
          const fx = x + ((i * 29) % Math.max(10, Math.floor(w - 6))) + 3;
          const fy = y + ((i * 19) % Math.max(8, Math.floor(h - 6))) + 3;
          ctx.fillStyle = i % 3 === 0 ? '#ffd88a' : '#7a0905';
          ctx.fillRect(fx, fy, 2.5, 2);
        }
      }
      ctx.fillStyle = 'rgba(255, 240, 215, 0.30)';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.32, y + h * 0.28, w * 0.22, h * 0.12, -0.25, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#d8e1e8';
      ctx.lineWidth = 2.4;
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
      for (let i = 0; i < 22; i++) {
        const gx = x + ((i * 37 + 7) % Math.max(8, Math.floor(w - 4))) + 2;
        const gy = y + ((i * 23 + 5) % Math.max(8, Math.floor(h - 4))) + 2;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.45)' : 'rgba(50,18,6,0.35)';
        ctx.fillRect(gx, gy, 1.8, 1.5);
      }
    } else {
      ctx.fillStyle = '#242920';
      ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 22; i++) {
        const vx = x + 3 + ((i * 31 + 11) % Math.max(8, Math.floor(w - 6)));
        const vy = y + 3 + ((i * 17 + 9) % Math.max(8, Math.floor(h - 6)));
        ctx.fillStyle = i % 3 === 0 ? t.accent : t.color;
        if (t.id === 'daun_bawang') {
          ctx.beginPath();
          ctx.arc(vx, vy, 3.0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f2f7e4';
          ctx.beginPath();
          ctx.arc(vx, vy, 1.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(vx, vy);
          ctx.rotate((i % 6) * 0.5);
          ctx.fillRect(-3.2, -2.0, 6.4, 4.0);
          ctx.restore();
        }
      }
    }
  }

  // ==================== ZONE 3A: STOVE BAY, VISIBLE LPG FLAME & GREEN LPG TANK ====================
  _drawStoveBayAndLpg(ctx, L, state) {
    const { w, workTop, workH, lpgTank, burnerFlameZone, flameBtns } = L;

    ctx.save();
    const bgGrad = ctx.createLinearGradient(0, workTop, 0, workTop + workH);
    bgGrad.addColorStop(0, '#261e1c');
    bgGrad.addColorStop(0.65, '#161110');
    bgGrad.addColorStop(1, '#0b0807');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, workTop, w, workH);

    // Recessed burner cavity beneath hot aluminum plate
    ctx.fillStyle = '#0b090a';
    ctx.strokeStyle = '#474f57';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h, 7);
    ctx.fill();
    ctx.stroke();

    // Rubber gas hose
    ctx.strokeStyle = '#1f2328';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(lpgTank.x + lpgTank.w - 4, lpgTank.y + 12);
    ctx.quadraticCurveTo(burnerFlameZone.x - 2, lpgTank.y + 18, burnerFlameZone.x + 10, burnerFlameZone.y + burnerFlameZone.h * 0.6);
    ctx.stroke();

    const pipeY = burnerFlameZone.y + burnerFlameZone.h - 6;
    ctx.fillStyle = '#383e45';
    ctx.fillRect(burnerFlameZone.x + 8, pipeY, burnerFlameZone.w - 16, 4);

    // Visible Blue-Orange LPG Flame Jets
    const fl = state.griddle.flameLevel;
    if (fl > 0 && state.save.lpgPercent > 0) {
      const flameCount = 11;
      const step = (burnerFlameZone.w - 22) / (flameCount - 1);
      const maxH = fl === 1 ? 8 : fl === 2 ? 15 : 22;

      const glow = ctx.createRadialGradient(
        burnerFlameZone.x + burnerFlameZone.w / 2,
        pipeY,
        4,
        burnerFlameZone.x + burnerFlameZone.w / 2,
        pipeY - 4,
        burnerFlameZone.w * 0.58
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
      ctx.font = '800 9.2px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(btn.short, btn.x + btn.w / 2, btn.y + btn.h / 2 + 0.5);
    }

    this._drawLpgTank(ctx, lpgTank, state);
    ctx.restore();
  }

  _drawLpgTank(ctx, r, state) {
    const pct = Math.round(state.save.lpgPercent);
    const isUpgraded = (state.save.upgrades.lpg_tank || 1) >= 3;
    const isLow = pct <= 20;

    ctx.save();
    ctx.fillStyle = 'rgba(16, 20, 18, 0.92)';
    ctx.strokeStyle = isLow ? '#ff5252' : (isUpgraded ? '#f472b6' : '#4ade80');
    ctx.lineWidth = isLow ? 2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.stroke();

    const cx = r.x + 17;
    const cy = r.y + r.h / 2 + 2;
    const cylGrad = ctx.createLinearGradient(cx - 10, cy, cx + 10, cy);
    if (isUpgraded) {
      cylGrad.addColorStop(0, '#be185d');
      cylGrad.addColorStop(0.5, '#f472b6');
      cylGrad.addColorStop(1, '#831843');
    } else {
      cylGrad.addColorStop(0, '#166534');
      cylGrad.addColorStop(0.5, '#4ade80');
      cylGrad.addColorStop(1, '#14532d');
    }

    ctx.strokeStyle = isUpgraded ? '#f9a8d4' : '#86efac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - 13, 5.5, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(cx - 3, cy - 15, 6, 4);

    ctx.fillStyle = cylGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 11, 20, 24, 7);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 9, cy - 6, 18, 3);

    const tx = r.x + 31;
    const tw = r.w - 35;
    ctx.fillStyle = isLow ? '#ff8a80' : '#dcfce7';
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`LPG ${pct}%`, tx, r.y + 6);

    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(tx, r.y + 20, tw, 6, 3);
    ctx.fill();
    ctx.fillStyle = pct > 35 ? '#4ade80' : pct > 15 ? '#facc15' : '#ef4444';
    ctx.beginPath();
    ctx.roundRect(tx, r.y + 20, Math.max(2, tw * (pct / 100)), 6, 3);
    ctx.fill();

    ctx.fillStyle = isLow ? '#fde047' : '#a7f3d0';
    ctx.font = '700 8.5px -apple-system, sans-serif';
    ctx.fillText(pct <= 25 && state.save.stock.lpg > 0 ? 'Ganti!' : `Stok: ${state.save.stock.lpg}`, tx, r.y + 30);

    ctx.restore();
  }

  // ==================== ZONE 3B: HOT ALUMINUM GRIDDLE TABLE ====================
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

    if (textures.zincPlateCanvas) {
      ctx.drawImage(textures.zincPlateCanvas, plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    } else {
      ctx.fillStyle = '#9aa3ac';
      ctx.fillRect(plate.x + 3, plate.y + 3, plate.w - 6, plate.h - 6);
    }

    // Deep overhead tungsten spotlight reflection pool on the aluminum surface
    const lampSpot = ctx.createRadialGradient(plate.x + plate.w * 0.46, plate.y + plate.h * 0.42, 12, plate.x + plate.w * 0.46, plate.y + plate.h * 0.46, plate.w * 0.62);
    lampSpot.addColorStop(0, 'rgba(255, 232, 180, 0.20)');
    lampSpot.addColorStop(0.7, 'rgba(255, 180, 95, 0.04)');
    lampSpot.addColorStop(1, 'rgba(15, 10, 8, 0.28)');
    ctx.fillStyle = lampSpot;
    ctx.fillRect(plate.x, plate.y, plate.w, plate.h);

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

    // Compact Temperature Pill
    const tempPillW = 62;
    const tempPillX = plate.x + plate.w - tempPillW - 4;
    const tempPillY = plate.y - 12;
    const isHot = temp >= 72;
    const isCold = temp < 48;
    ctx.fillStyle = isHot ? '#b91c1c' : isCold ? '#1e3a5f' : '#92400e';
    ctx.strokeStyle = isHot ? '#fcd34d' : isCold ? '#7dd3fc' : '#fdba74';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(tempPillX, tempPillY, tempPillW, 17, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 9px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${Math.round(temp)}°C`, tempPillX + tempPillW / 2, tempPillY + 8.5);

    if (state.save.unlockedMeats.length > 1) {
      for (const tab of meatTabs) {
        if (!state.save.unlockedMeats.includes(tab.id)) continue;
        const active = tab.id === state.activeMeatId;
        const mObj = MEAT_BY_ID[tab.id];
        ctx.fillStyle = active ? '#b92b1e' : 'rgba(26, 16, 12, 0.88)';
        ctx.strokeStyle = active ? '#f5c156' : 'rgba(255,220,160,0.3)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(tab.x, tab.y, tab.w, tab.h, [6, 6, 0, 0]);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#fff4d4' : '#cbb8a0';
        ctx.font = '700 9px -apple-system, sans-serif';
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
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = isDanger ? '#ffc7c2' : '#fff5e0';
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
    ctx.restore();
  }

  _drawBulkMeatBatch(ctx, zone, state, hands) {
    const b = state.batch;
    const meat = MEAT_BY_ID[b.meatId] || MEAT_TYPES[0];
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
      const rx = zone.w * (0.28 + fillRatio * 0.18);
      const ry = zone.h * (0.26 + fillRatio * 0.17);

      ctx.fillStyle = b.temp >= 65 ? 'rgba(130, 48, 14, 0.42)' : 'rgba(72, 34, 16, 0.26)';
      ctx.beginPath();
      ctx.ellipse(zone.cx, zone.cy + 4, rx * 1.15, ry * 1.14, 0, 0, Math.PI * 2);
      ctx.fill();

      const pieceCount = Math.round((16 + b.portions * 4) * (0.7 + fineness * 0.75));
      const baseSize = (1 - fineness * 0.56) * 9.5;
      for (let i = 0; i < pieceCount; i++) {
        const ang = i * 2.39996 + b.chopCount * 0.38;
        const dist = Math.sqrt(i / pieceCount);
        const mx = zone.cx + Math.cos(ang) * rx * dist;
        const my = zone.cy + Math.sin(ang) * ry * dist;
        const r = Math.max(2.2, baseSize * (0.62 + (i % 4) * 0.14));

        ctx.fillStyle = i % 4 === 0 ? meat.highlight : i % 5 === 0 ? meat.fatColor : meat.color;
        ctx.beginPath();
        ctx.ellipse(mx, my, r, r * 0.72, ang, 0, Math.PI * 2);
        ctx.fill();

        if (i % 3 === 0 && b.temp >= 60) {
          ctx.fillStyle = 'rgba(255, 240, 200, 0.42)';
          ctx.beginPath();
          ctx.arc(mx - 1, my - 1, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      this._drawMixedIngredientsOverlay(ctx, zone.cx, zone.cy, rx, ry, b.seasonings);

      const isReady = b.chopProgress >= 85;
      const badgeW = 94;
      ctx.fillStyle = isReady ? 'rgba(20, 96, 40, 0.92)' : 'rgba(28, 12, 6, 0.88)';
      ctx.strokeStyle = isReady ? '#86efac' : '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(zone.cx - badgeW / 2, zone.y - 6, badgeW, 17, 8.5);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isReady ? '#dcfce7' : '#fef08a';
      ctx.font = '800 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        isReady ? `Siap: ${b.portions}p` : `${Math.round(b.chopProgress)}% (${b.portions}p)`,
        zone.cx,
        zone.y + 3
      );
    }

    if (hands.action !== 'dualChop' && hands.action !== 'stuffBun') {
      this._drawRestingMiniCleaver(ctx, zone.x + 18, zone.y + zone.h - 14, -0.45);
      this._drawRestingMiniCleaver(ctx, zone.x + zone.w - 18, zone.y + zone.h - 14, 0.45, true);
    }

    ctx.restore();
  }

  _drawRestingMiniCleaver(ctx, x, y, rot, flipX = false) {
    ctx.save();
    ctx.translate(x, y);
    if (flipX) ctx.scale(-1, 1);
    ctx.rotate(rot);
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(-14, -8, 30, 17);
    const g = ctx.createLinearGradient(-15, -9, 15, 8);
    g.addColorStop(0, '#8d97a1');
    g.addColorStop(0.6, '#dce4ec');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(-16, -9, 28, 16, 2.5);
    ctx.fill();
    ctx.strokeStyle = '#485058';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#8b4e24';
    ctx.beginPath();
    ctx.roundRect(12, -3.5, 13, 6, 2.5);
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
        ctx.ellipse(cx, cy, rx * 0.88, ry * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
      } else if (id === 'telur_ayam') {
        // Golden scrambled egg morsels mixed right into the sizzling meat!
        for (let i = 0; i < 10; i++) {
          const ang = i * 1.3 + 0.5;
          const x = cx + Math.cos(ang) * rx * (0.24 + (i % 3) * 0.22);
          const y = cy + Math.sin(ang) * ry * (0.24 + (i % 3) * 0.22);
          ctx.fillStyle = i % 2 === 0 ? '#fde047' : '#fef3c7';
          ctx.beginPath();
          ctx.ellipse(x, y, 4.2, 3.0, ang, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        for (let i = 0; i < 9; i++) {
          const ang = i * 1.15 + id.length;
          const x = cx + Math.cos(ang) * rx * (0.25 + (i % 3) * 0.24);
          const y = cy + Math.sin(ang) * ry * (0.25 + (i % 3) * 0.24);
          ctx.fillStyle = i % 2 === 0 ? ing.accent : ing.color;
          ctx.beginPath();
          ctx.arc(x, y, ing.kind === 'powder' ? 1.8 : 3.0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  _drawWarmingBunsZone(ctx, z, state) {
    ctx.save();
    ctx.fillStyle = 'rgba(35, 24, 18, 0.28)';
    ctx.strokeStyle = state.assembly.stage === 'none' && state.batch.portions > 0 ? '#fde047' : 'rgba(70, 50, 35, 0.38)';
    ctx.lineWidth = state.assembly.stage === 'none' && state.batch.portions > 0 ? 2 : 1.2;
    ctx.beginPath();
    ctx.roundRect(z.x, z.y, z.w, z.h, 9);
    ctx.fill();
    ctx.stroke();

    const count = Math.min(state.grill.readyBuns, state.save.stock.buns);
    const bunSize = Math.min(z.w * 0.44, z.h * 0.56);
    const spots = [[-0.26, -0.10], [0.24, -0.10], [-0.22, 0.22], [0.22, 0.22], [0.0, 0.06]];
    for (let i = 0; i < count; i++) {
      const [ox, oy] = spots[i];
      if (textures.bunWhole) {
        ctx.drawImage(textures.bunWhole, z.cx + ox * z.w - bunSize / 2, z.cy + oy * z.h - bunSize * 0.44 + 4, bunSize, bunSize * 0.78);
      }
    }

    ctx.fillStyle = 'rgba(20, 10, 6, 0.85)';
    ctx.beginPath();
    ctx.roundRect(z.x + 4, z.y + 3, z.w - 8, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#e6a852';
    ctx.beginPath();
    ctx.ellipse(z.x + 12, z.y + 10.5, 4, 2.8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe0a3';
    ctx.font = '800 8.8px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Roti (${state.save.stock.buns})`, z.cx + 4, z.y + 10.8);

    ctx.restore();
  }

  // Telur Ayam (Unlocked Day 1!) + Tahu Bacem + Keju Parut
  _drawExtraAddins(ctx, slots, state) {
    const addedSet = new Set([...state.batch.seasonings, ...state.assembly.extras]);
    for (const slot of slots) {
      const unlocked = state.save.unlockedExtras.includes(slot.id);
      const isDone = addedSet.has(slot.id);
      const stockCount = state.save.stock[slot.stockKey] || 0;

      ctx.save();
      ctx.fillStyle = unlocked ? '#485058' : 'rgba(28, 18, 14, 0.68)';
      ctx.strokeStyle = isDone ? '#69e083' : (unlocked ? 'rgba(245, 200, 120, 0.55)' : 'rgba(210, 190, 160, 0.28)');
      ctx.lineWidth = isDone ? 1.8 : 1.1;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
      ctx.fill();
      ctx.stroke();

      if (unlocked) {
        ctx.fillStyle = '#2d3338';
        ctx.beginPath();
        ctx.roundRect(slot.x + 2.5, slot.y + 2.5, slot.w - 5, slot.h - 13, 4);
        ctx.fill();

        if (slot.id === 'telur_ayam') {
          // Fresh Indonesian brown chicken eggs in mini tray!
          const ey = slot.y + (slot.h - 12) * 0.55;
          [-5, 5].forEach((ox, idx) => {
            const eg = ctx.createRadialGradient(slot.cx + ox - 1.5, ey - 1.5, 1, slot.cx + ox, ey, 6.5);
            eg.addColorStop(0, '#f3d1a8');
            eg.addColorStop(0.6, '#c78a52');
            eg.addColorStop(1, '#7c4b23');
            ctx.fillStyle = eg;
            ctx.beginPath();
            ctx.ellipse(slot.cx + ox, ey + (idx ? 1 : -1), 4.6, 5.8, idx ? 0.2 : -0.2, 0, Math.PI * 2);
            ctx.fill();
          });
        } else if (slot.id === 'tahu_bacem') {
          ctx.fillStyle = '#7d441b';
          ctx.fillRect(slot.cx - 7, slot.y + 6, 6.5, 6.5);
          ctx.fillRect(slot.cx + 1, slot.y + 9, 6.5, 6.5);
        } else {
          ctx.fillStyle = '#facc15';
          ctx.beginPath();
          ctx.roundRect(slot.cx - 7, slot.y + 6, 14, 10, 3);
          ctx.fill();
        }

        ctx.fillStyle = stockCount <= 0 ? '#fca5a5' : (isDone ? '#80f59b' : '#fff0d4');
        ctx.font = '800 7.8px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slot.id === 'telur_ayam' ? `Telur(${stockCount})` : slot.short, slot.cx, slot.y + slot.h - 5.8);
      } else {
        ctx.fillStyle = 'rgba(255, 224, 170, 0.50)';
        ctx.font = '700 7.8px -apple-system, sans-serif';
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

    if (textures.wrapperSprite && state.save.stock.wrappers > 0) {
      const sw = Math.min(wRect.w * 0.54, wRect.h * 0.76);
      const sh = sw * 1.02;
      for (let i = 2; i >= 0; i--) {
        ctx.drawImage(textures.wrapperSprite, wRect.cx - sw / 2 + i * 2, wRect.cy - sh / 2 - 4 - i * 1.5, sw, sh);
      }
    }

    ctx.fillStyle = 'rgba(20, 9, 6, 0.88)';
    ctx.beginPath();
    ctx.roundRect(wRect.x + 4, wRect.y + wRect.h - 15, wRect.w - 8, 13, 4);
    ctx.fill();
    ctx.fillStyle = needWrap ? '#fde047' : '#f5dfc0';
    ctx.font = '800 8.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Bungkus (${state.save.stock.wrappers})`, wRect.cx, wRect.y + wRect.h - 8.5);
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

    const bunW = Math.min(spot.w * 0.68, 102);
    const bunH = bunW * 0.76;

    if (a.stage === 'whole') {
      if (textures.bunWhole) {
        ctx.drawImage(textures.bunWhole, spot.cx - bunW / 2, spot.cy - bunH / 2, bunW, bunH);
      }
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.strokeStyle = `rgba(255, 242, 150, ${pulse})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(spot.cx - bunW * 0.44, spot.cy + 2);
      ctx.lineTo(spot.cx + bunW * 0.44, spot.cy + 2);
      ctx.stroke();
      ctx.setLineDash([]);
    } else if (a.stage === 'sliced') {
      if (textures.bunSliced) {
        ctx.drawImage(textures.bunSliced, spot.cx - bunW / 2, spot.cy - bunH / 2, bunW, bunH);
      }
    } else if (a.stage === 'stuffed') {
      if (textures.bunSliced) {
        ctx.drawImage(textures.bunSliced, spot.cx - bunW / 2, spot.cy - bunH / 2 - 2, bunW, bunH);
      }
      const meat = MEAT_BY_ID[a.meatId] || MEAT_TYPES[0];
      ctx.fillStyle = meat.color;
      ctx.beginPath();
      ctx.ellipse(spot.cx, spot.cy + bunH * 0.06, bunW * 0.36, bunH * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = meat.highlight;
      ctx.beginPath();
      ctx.ellipse(spot.cx - 3, spot.cy + bunH * 0.04, bunW * 0.25, bunH * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      this._drawMixedIngredientsOverlay(ctx, spot.cx, spot.cy + bunH * 0.06, bunW * 0.32, bunH * 0.14, [...a.seasonings, ...a.extras]);
    } else if (a.stage === 'wrapped') {
      const pulse = Math.sin(this.time * 6) * 2.5;
      if (textures.bunWhole && textures.wrapperSprite) {
        ctx.drawImage(textures.bunWhole, spot.cx - bunW * 0.40, spot.cy - bunH * 0.54 + pulse, bunW * 0.80, bunH * 0.70);
        ctx.drawImage(textures.wrapperSprite, spot.cx - bunW * 0.42, spot.cy - bunH * 0.26 + pulse, bunW * 0.84, bunH * 0.90);
      }
    }

    ctx.restore();
  }

  // Deep Atmospheric Vignette & Warm Evening Tone Framing
  _drawCinematicLightingOverlay(ctx, L, state) {
    const { w, h } = L;
    const isNight = state.getCurrentHour() >= 18.5;

    ctx.save();
    // Subtle dark cinematic edge vignette concentrating warm focus on your street-cart workspace
    const vig = ctx.createRadialGradient(w * 0.5, h * 0.52, w * 0.32, w * 0.5, h * 0.52, h * 0.68);
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, isNight ? 'rgba(6, 4, 8, 0.34)' : 'rgba(12, 8, 6, 0.18)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Subtle warm glow bouncing up onto the bottom edge from the LPG flame when burning high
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
