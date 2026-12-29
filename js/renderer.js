// First-Person POV Indonesian Roujiamo Street Cart Renderer (HTML5 Canvas, 60fps, Zero Scroll)
// Layout top-to-bottom:
// 1) Low Corrugated Cart Roof (with Eave Rain Drips) + Indonesian Night Street + Patient Customers holding Plastic Bags + Sliding Rain Glass
// 2) Front Stainless Condiment Counter (10 Veggie, Sauce & Spice Basins)
// 3) Wide Hot Aluminum/Zinc Griddle Table with Visible LPG Burner Flame Underneath + Iconic Green LPG Tank + Bulk Dual-Cleaver Meat Mound + Warm Buns + Wrappers
// 4) Foreground First-Person POV Two Hands (Dual Cleavers!)

import {
  MEAT_TYPES,
  MEAT_BY_ID,
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID,
  FLAME_LEVELS,
  formatRp
} from './config.js';
import { textures } from './textures.js';

export class GameRenderer {
  constructor() {
    this.layout = null;
    this.time = 0;
  }

  computeLayout(w, h) {
    const pad = Math.max(7, Math.round(w * 0.02));

    // Zone 1: Night Street, Lower Cart Roof Eaves, Patient Customers & Sliding Glass
    const streetTop = 0;
    const streetH = Math.round(h * 0.315);
    const eaveY = Math.round(h * 0.105); // Lower roof overhang shielding against rain spray!

    // Zone 2: Front Stainless Condiment Counter (2x5 basins)
    const counterTop = streetH;
    const trayZoneH = Math.round(h * 0.18);

    // Zone 3: Wide Hot Aluminum/Zinc Griddle Table + Flame/LPG Bay Underneath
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

    // Wide Hot Aluminum/Zinc Plate (Meja Seng Panas) sits across upper 66% of work area
    const plateX = pad;
    const plateY = workTop + 14;
    const plateW = w - pad * 2;
    const plateH = Math.round((workH - 96) * 0.78);
    const plate = { x: plateX, y: plateY, w: plateW, h: plateH };

    // Inside the Hot Aluminum Plate:
    // Left-Center (58% width): Bulk Meat Batch & Dual-Cleaver Chopping Zone
    const meatZoneW = Math.round(plateW * 0.56);
    const meatZoneH = Math.round(plateH * 0.58);
    const meatZone = {
      x: plateX + 6,
      y: plateY + 14,
      w: meatZoneW,
      h: meatZoneH,
      cx: plateX + 6 + meatZoneW / 2,
      cy: plateY + 14 + meatZoneH * 0.5
    };

    // Meat variant selector tabs right on top rim of meat zone
    const meatTabs = MEAT_TYPES.map((m, idx) => ({
      id: m.id,
      x: meatZone.x + idx * (meatZoneW / 3),
      y: plateY - 12,
      w: meatZoneW / 3 - 3,
      h: 17
    }));

    // "+Daging (+5)" button on bottom-left of meat zone
    const addMeatBtn = {
      x: meatZone.x,
      y: meatZone.y + meatZone.h + 4,
      w: Math.round(meatZoneW * 0.52),
      h: 24
    };

    // Clear/Trash button beside +Daging
    const trashBtn = {
      x: addMeatBtn.x + addMeatBtn.w + 4,
      y: addMeatBtn.y,
      w: Math.round(meatZoneW * 0.44),
      h: 24
    };

    // Active Baiji Mo Assembly Spot (lower-center of hot plate, super comfy thumb reach!)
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

    // Right side of Hot Aluminum Plate: Warming Baiji Mo Buns (top-right)
    const rightColX = meatZone.x + meatZone.w + 6;
    const rightColW = plateX + plateW - rightColX - 6;
    const bunWarmZone = {
      x: rightColX,
      y: plateY + 8,
      w: rightColW,
      h: Math.round(plateH * 0.41),
      cx: rightColX + rightColW / 2,
      cy: plateY + 8 + Math.round(plateH * 0.41) / 2
    };

    // 3 Premium Add-ins mini-cups (Telur, Tahu, Keju) right below warm buns
    const extraY = bunWarmZone.y + bunWarmZone.h + 5;
    const extraH = Math.round(plateH * 0.19);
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

    // Paper Wrapper Stack (bottom-right of plate)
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

    // BELOW THE HOT ALUMINUM PLATE: Visible LPG Burner Flame Bay + Flame Controls + Green LPG 3kg Tank!
    const stoveBayY = plateY + plateH + 3;
    const stoveBayH = Math.max(54, Math.min(70, workTop + workH - stoveBayY - 34));

    const lpgTank = {
      x: plateX + 2,
      y: stoveBayY + 2,
      w: Math.round(plateW * 0.28),
      h: stoveBayH - 4,
      cx: plateX + 2 + Math.round(plateW * 0.14),
      cy: stoveBayY + stoveBayH / 2
    };

    // 4 Flame Level Buttons (Mati / Kecil / Sedang / Besar) across center-right of stove bay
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

    // Sliding Glass Handle & Customer Plastic Bag Drop Zone
    const glassBtn = {
      x: w - 102,
      y: streetH - 28,
      w: 94,
      h: 24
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

    // 1. TOP ZONE: Indonesian Night Street, Far Rain, Patient Customers, Sliding Glass, Low Cart Roof & Eave Drips
    this._drawIndonesianNightStreet(ctx, L, state);
    particles.drawRainFar(ctx);
    this._drawCustomers(ctx, L, state);
    this._drawSlidingRainGlass(ctx, L, state);
    this._drawLowCartRoof(ctx, L, state);
    particles.drawRainNearAndEaveDrips(ctx);

    // 2. UPPER-MID ZONE: Gleaming Front Stainless Counter (10 Condiment Basins)
    this._drawStainlessCounter(ctx, L, state);

    // 3. LOWER-MID ZONE: Hot Aluminum/Zinc Griddle Table + Visible LPG Burner Flame + Green LPG Tank
    this._drawStoveBayAndLpg(ctx, L, state);
    this._drawHotAluminumTable(ctx, L, state, hands);

    // 4. Particles (Steam, Chopped Meat & Spice Sparks)
    particles.drawSteam(ctx);
    particles.drawBits(ctx);

    // 5. FOREGROUND: First-Person POV Two Hands (Dual Cleavers!)
    hands.draw(ctx, L);

    // 6. Smart Step Guide Pill & Floating Rupiah Popups
    this._drawStepGuidePill(ctx, L, state);
    particles.drawPopups(ctx);

    ctx.restore();
  }

  // ==================== ZONE 1: INDONESIAN NIGHT STREET ====================
  _drawIndonesianNightStreet(ctx, L, state) {
    const { w, streetH } = L;
    const hour = state.getCurrentHour(); // 17.0 -> 26.0 (02:00 WIB)
    const isRain = state.weather === 'rain';

    // Sky gradient: 17:00 Sunset Sore -> 19:00 Malam Ramai -> 00:00-02:00 Dini Hari
    const sky = ctx.createLinearGradient(0, 0, 0, streetH);
    if (hour < 18.6) {
      sky.addColorStop(0, isRain ? '#1e2130' : '#2c2040');
      sky.addColorStop(0.55, isRain ? '#322b3d' : '#7b3e34');
      sky.addColorStop(1, isRain ? '#2a262f' : '#c96f3b');
    } else if (hour < 23.0) {
      sky.addColorStop(0, '#0a0d1a');
      sky.addColorStop(0.55, '#191626');
      sky.addColorStop(1, '#331d19');
    } else {
      sky.addColorStop(0, '#050710');
      sky.addColorStop(0.6, '#0e101c');
      sky.addColorStop(1, '#1f1414');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, streetH);

    // Distant Indonesian roadside shophouses (Ruko) & warung silhouettes
    ctx.fillStyle = '#120e14';
    const ruko = [
      [0, 0.34, 0.22],
      [0.21, 0.28, 0.20],
      [0.40, 0.38, 0.22],
      [0.61, 0.26, 0.20],
      [0.80, 0.33, 0.22]
    ];
    for (const [bx, topR, bw] of ruko) {
      ctx.fillRect(bx * w, streetH * topR, bw * w, streetH * (1 - topR));
      // Warm lit shophouse windows
      ctx.fillStyle = 'rgba(255, 200, 110, 0.22)';
      ctx.fillRect(bx * w + 8, streetH * (topR + 0.14), bw * w - 16, 10);
      ctx.fillStyle = '#120e14';
    }

    // Warm streetlamp & motorcycle headlight bokeh
    const bokeh = [
      { x: 0.14, y: 0.56, r: 17, c: 'rgba(255, 165, 60, 0.28)' },
      { x: 0.36, y: 0.52, r: 13, c: 'rgba(255, 90, 50, 0.24)' },
      { x: 0.62, y: 0.54, r: 19, c: 'rgba(255, 210, 100, 0.25)' },
      { x: 0.85, y: 0.50, r: 16, c: 'rgba(255, 120, 50, 0.26)' }
    ];
    for (const b of bokeh) {
      const g = ctx.createRadialGradient(b.x * w, b.y * streetH, 1, b.x * w, b.y * streetH, b.r);
      g.addColorStop(0, b.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(b.x * w, b.y * streetH, b.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant passing street silhouettes
    ctx.fillStyle = 'rgba(18, 12, 16, 0.72)';
    for (const ped of state.pedestrians) {
      const px = ped.x * w;
      const py = streetH * 0.90;
      const ps = ped.scale * (streetH / 235);
      const step = Math.sin(this.time * 7 + ped.hue) * 2 * ps;
      ctx.beginPath();
      ctx.arc(px, py - 26 * ps + Math.abs(step) * 0.3, 5.2 * ps, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(px - 5.5 * ps, py - 20 * ps, 11 * ps, 20 * ps, 5 * ps);
      ctx.fill();
    }

    // Wet Indonesian asphalt road with rain reflections
    const groundY = streetH * 0.86;
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, streetH);
    roadGrad.addColorStop(0, isRain ? '#181c26' : '#211917');
    roadGrad.addColorStop(1, '#100c0b');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, w, streetH - groundY);

    if (isRain) {
      // Rain mist haze over the street
      ctx.fillStyle = 'rgba(165, 198, 232, 0.09)';
      ctx.fillRect(0, L.eaveY, w, streetH - L.eaveY);

      // Wet golden reflections shimmering on asphalt
      ctx.fillStyle = 'rgba(255, 175, 80, 0.16)';
      ctx.fillRect(w * 0.08, groundY + 3, w * 0.22, 5);
      ctx.fillStyle = 'rgba(255, 105, 60, 0.14)';
      ctx.fillRect(w * 0.62, groundY + 5, w * 0.26, 4);
    }

    // Swaying warm lanterns under eaves (more with decor upgrade)
    const decorLvl = state.save.upgrades.decor || 1;
    const lanternXs = decorLvl >= 3 ? [0.10, 0.26, 0.74, 0.90] : [0.10, 0.90];
    lanternXs.forEach((lx, idx) => {
      const sway = Math.sin(this.time * 1.9 + idx * 1.4) * 0.08;
      this._drawLantern(ctx, lx * w, L.eaveY + 18, 11.5, sway);
    });
  }

  _drawLantern(ctx, x, y, r, sway) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);

    ctx.strokeStyle = '#d4a34c';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(0, -18);
    ctx.lineTo(0, -r);
    ctx.stroke();

    const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.8);
    halo.addColorStop(0, 'rgba(255, 115, 45, 0.45)');
    halo.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.8, 0, Math.PI * 2);
    ctx.fill();

    const body = ctx.createRadialGradient(-2, -3, 2, 0, 0, r * 1.2);
    body.addColorStop(0, '#ff8e47');
    body.addColorStop(0.55, '#d62418');
    body.addColorStop(1, '#7a0e09');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.12, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#e5b34b';
    ctx.fillRect(-r * 0.42, -r * 0.96, r * 0.84, 3);
    ctx.fillRect(-r * 0.40, r * 0.82, r * 0.80, 3);
    ctx.restore();
  }

  // LOWER CORRUGATED INDONESIAN STREET CART ROOF (Atap Gerobak Lebih Rendah anti bias hujan!)
  _drawLowCartRoof(ctx, L, state) {
    const { w, eaveY } = L;
    const isRain = state.weather === 'rain';

    ctx.save();
    // Wooden/iron vertical cart corner posts
    ctx.fillStyle = '#2a1610';
    ctx.fillRect(0, eaveY, 7, L.streetH - eaveY);
    ctx.fillRect(w - 7, eaveY, 7, L.streetH - eaveY);

    // Underside roof shadow & dark timber rafters
    const roofGrad = ctx.createLinearGradient(0, 0, 0, eaveY);
    roofGrad.addColorStop(0, '#1c0c08');
    roofGrad.addColorStop(0.65, '#3b1810');
    roofGrad.addColorStop(1, '#582014');
    ctx.fillStyle = roofGrad;
    ctx.fillRect(0, 0, w, eaveY);

    // Corrugated zinc overhang ridges along the lower roof lip
    const ridges = 14;
    const rw = w / ridges;
    for (let i = 0; i < ridges; i++) {
      const rx = i * rw;
      ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 225, 185, 0.10)' : 'rgba(0, 0, 0, 0.24)';
      ctx.fillRect(rx, eaveY - 12, rw, 12);
    }

    // Crisp scalloped zinc overhang edge (where rain droplets form & drip!)
    ctx.fillStyle = isRain ? '#788896' : '#8b5e3c';
    ctx.fillRect(0, eaveY - 4, w, 4.5);
    ctx.fillStyle = isRain ? 'rgba(215, 238, 255, 0.55)' : 'rgba(255, 224, 160, 0.35)';
    ctx.fillRect(0, eaveY - 1, w, 1.5);

    // Hanging warm Indonesian cart LED/halogen lamp right under the eaves
    const lampX = w * 0.5;
    const lampY = eaveY + 3;
    const decorLvl = state.save.upgrades.decor || 1;
    const lampCone = ctx.createRadialGradient(lampX, lampY, 4, lampX, lampY + 40, w * 0.52);
    lampCone.addColorStop(0, decorLvl >= 2 ? 'rgba(255, 230, 155, 0.30)' : 'rgba(255, 218, 135, 0.22)');
    lampCone.addColorStop(1, 'rgba(255, 200, 110, 0)');
    ctx.fillStyle = lampCone;
    ctx.fillRect(0, eaveY, w, L.streetH - eaveY);

    // Mini lamp shade + glowing bulb
    ctx.fillStyle = '#24292e';
    ctx.beginPath();
    ctx.moveTo(lampX - 13, eaveY);
    ctx.lineTo(lampX + 13, eaveY);
    ctx.lineTo(lampX + 18, eaveY + 8);
    ctx.lineTo(lampX - 18, eaveY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff5cc';
    ctx.beginPath();
    ctx.arc(lampX, eaveY + 8, 5, 0, Math.PI);
    ctx.fill();

    // Subtle Indonesian street-cart banner strip tucked right on the roof fascia
    ctx.fillStyle = 'rgba(255, 224, 150, 0.72)';
    ctx.font = '800 9px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'bottom';
    ctx.fillText('ROUJIAMO KAKI LIMA • DAGING CINCANG DUA PISAU', w * 0.5, eaveY - 5);

    ctx.restore();
  }

  // ==================== PATIENT INDONESIAN CUSTOMERS HOLDING PLASTIC BAGS ====================
  _drawCustomers(ctx, L, state) {
    const { w, streetH } = L;
    const sorted = [...state.customers].sort((a, b) => b.slotIndex - a.slotIndex);

    for (const c of sorted) {
      const isFront = c.slotIndex === 0 && !c.leaving;
      const cx = c.visualX * w;
      const baseY = streetH + 6;
      const scale = isFront ? 1.02 : Math.max(0.68, 0.82 - c.slotIndex * 0.07);
      const bob = Math.sin(this.time * 3.0 + c.id) * 2.0;

      ctx.save();
      ctx.translate(cx, baseY + bob);
      ctx.scale(scale, scale);
      if (!isFront && !c.leaving) ctx.globalAlpha = 0.85;

      this._drawCustomerCharacter(ctx, c, isFront, state.assembly.stage === 'wrapped');
      ctx.restore();
    }

    const front = state.getFrontCustomer();
    if (front) {
      this._drawPatientBuyerBubble(ctx, L, front, state);
    }
  }

  _drawCustomerCharacter(ctx, c, isFront, readyToReceive) {
    const st = c.style;

    // Jacket
    const coat = ctx.createLinearGradient(-34, -68, 34, 0);
    coat.addColorStop(0, st.jacket);
    coat.addColorStop(1, '#141216');
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-36, 4);
    ctx.quadraticCurveTo(-35, -52, -16, -62);
    ctx.lineTo(16, -62);
    ctx.quadraticCurveTo(35, -52, 36, 4);
    ctx.closePath();
    ctx.fill();

    // Inner collar
    ctx.fillStyle = st.shirt;
    ctx.beginPath();
    ctx.moveTo(-11, -61);
    ctx.lineTo(0, -40);
    ctx.lineTo(11, -61);
    ctx.closePath();
    ctx.fill();

    // Hijab drape behind head if hijab style
    if (st.hat === 'hijab') {
      ctx.fillStyle = st.jacket === '#8f2d38' ? '#b8505e' : '#3a7a85';
      ctx.beginPath();
      ctx.ellipse(0, -84, 24, 29, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-22, -74);
      ctx.quadraticCurveTo(0, -48, 22, -74);
      ctx.lineTo(18, -56);
      ctx.lineTo(-18, -56);
      ctx.closePath();
      ctx.fill();
    }

    // Neck & Face
    ctx.fillStyle = st.skin;
    ctx.fillRect(-7, -72, 14, 14);
    ctx.beginPath();
    ctx.ellipse(0, -86, 19.5, 22.5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair / Hat (Peci, Cap, Hijab)
    if (st.hat !== 'hijab') {
      ctx.fillStyle = st.hair;
      ctx.beginPath();
      ctx.arc(0, -91, 21, Math.PI * 0.95, Math.PI * 2.05);
      ctx.quadraticCurveTo(18, -108, 0, -110);
      ctx.quadraticCurveTo(-18, -108, -20, -88);
      ctx.closePath();
      ctx.fill();
    }
    if (st.hat === 'cap') {
      ctx.fillStyle = '#222a38';
      ctx.beginPath();
      ctx.arc(0, -94, 20.5, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-20, -97, 45, 5);
    } else if (st.hat === 'peci') {
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.roundRect(-19, -112, 38, 17, [6, 6, 2, 2]);
      ctx.fill();
    }

    // Friendly Eyes
    ctx.fillStyle = '#1c1412';
    ctx.beginPath();
    ctx.arc(-6.8, -86, 2.2, 0, Math.PI * 2);
    ctx.arc(6.8, -86, 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (st.glasses) {
      ctx.strokeStyle = '#332b29';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-12.5, -90, 9.5, 7);
      ctx.strokeRect(3, -90, 9.5, 7);
      ctx.beginPath();
      ctx.moveTo(-3, -87);
      ctx.lineTo(3, -87);
      ctx.stroke();
    }

    // Always friendly patient smile!
    ctx.strokeStyle = '#6e3226';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (c.mood === 'delighted') {
      ctx.arc(0, -79, 6.2, 0.1 * Math.PI, 0.9 * Math.PI);
    } else {
      ctx.arc(0, -78, 5.2, 0.15 * Math.PI, 0.85 * Math.PI);
    }
    ctx.stroke();

    // Open Plastic Bag (Kantong Kresek Merah / Bening)
    const bounceY = c.bagBounce * 8;
    const isRedBag = st.bagColor === 'red';
    ctx.save();
    ctx.translate(0, -14 + bounceY);

    if (isFront && readyToReceive) {
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.save();
      ctx.strokeStyle = `rgba(255, 224, 110, ${pulse})`;
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.roundRect(-30, -28, 60, 44, 10);
      ctx.stroke();
      ctx.restore();
    }

    // Customer hands holding plastic bag handles open
    ctx.fillStyle = st.skin;
    ctx.beginPath();
    ctx.ellipse(-22, -20, 6.5, 5.5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(22, -20, 6.5, 5.5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = isRedBag ? 'rgba(235, 58, 50, 0.85)' : 'rgba(235, 245, 255, 0.78)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-22, -20);
    ctx.quadraticCurveTo(-24, -4, -18, 2);
    ctx.moveTo(22, -20);
    ctx.quadraticCurveTo(24, -4, 18, 2);
    ctx.stroke();

    // Bag Body
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(0, -10, 22, -16);
    ctx.lineTo(26, 16);
    ctx.quadraticCurveTo(0, 23, -26, 16);
    ctx.closePath();

    const bagGrad = ctx.createLinearGradient(-24, -16, 24, 18);
    if (isRedBag) {
      bagGrad.addColorStop(0, 'rgba(235, 55, 48, 0.64)');
      bagGrad.addColorStop(0.5, 'rgba(255, 110, 95, 0.45)');
      bagGrad.addColorStop(1, 'rgba(180, 26, 22, 0.70)');
    } else {
      bagGrad.addColorStop(0, 'rgba(235, 244, 255, 0.48)');
      bagGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
      bagGrad.addColorStop(1, 'rgba(195, 212, 230, 0.50)');
    }
    ctx.fillStyle = bagGrad;
    ctx.fill();
    ctx.strokeStyle = isRedBag ? 'rgba(255, 150, 140, 0.75)' : 'rgba(255, 255, 255, 0.72)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Visibly show wrapped bundles already placed inside the plastic bag!
    if (c.qtyReceived > 0 && textures.wrapperSprite) {
      ctx.save();
      ctx.globalAlpha = 0.88;
      for (let k = 0; k < Math.min(2, c.qtyReceived); k++) {
        ctx.drawImage(textures.wrapperSprite, -17 + k * 8, -11, 28, 28);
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

  // Friendly Indonesian Buyer Speech Bubble (NO custom requests — just qty wanted & patient wait!)
  _drawPatientBuyerBubble(ctx, L, customer, state) {
    const { w, streetH, eaveY } = L;
    const bw = Math.min(w * 0.55, 226);
    const bh = 74;
    const bx = Math.min(w - bw - 8, Math.max(w * 0.43, customer.visualX * w + 30));
    const by = Math.max(eaveY + 12, streetH * 0.36);

    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.42)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 3;

    ctx.fillStyle = 'rgba(255, 249, 238, 0.96)';
    ctx.strokeStyle = '#c88d3a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Speech pointer
    ctx.fillStyle = 'rgba(255, 249, 238, 0.96)';
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + bh * 0.38);
    ctx.lineTo(bx - 9, by + bh * 0.52);
    ctx.lineTo(bx + 2, by + bh * 0.64);
    ctx.closePath();
    ctx.fill();

    // Buyer Name & Payment Method (QRIS / Tunai)
    ctx.fillStyle = '#5e1a0f';
    ctx.font = '800 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(customer.style.name, bx + 10, by + 8);

    ctx.fillStyle = '#1b6e35';
    ctx.font = '800 10px -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(customer.isQRIS ? 'QRIS' : 'Tunai Rp', bx + bw - 9, by + 9);

    // Friendly request-free greeting
    ctx.fillStyle = '#3b2418';
    ctx.font = '600 11px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`"${customer.greeting}"`, bx + 10, by + 26);

    // Bottom pill: Portions bought progress + Patient indicator
    const remain = customer.qtyWanted - customer.qtyReceived;
    const estPrice = state.estimateCurrentPortionPrice(
      state.batch.meatId || state.activeMeatId,
      state.batch.seasonings,
      state.assembly.extras
    );

    ctx.fillStyle = 'rgba(46, 158, 72, 0.16)';
    ctx.beginPath();
    ctx.roundRect(bx + 9, by + 46, bw - 18, 20, 7);
    ctx.fill();

    ctx.fillStyle = '#1a6b2d';
    ctx.font = '800 10.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Beli: ${customer.qtyReceived}/${customer.qtyWanted} porsi`, bx + 15, by + 56.5);

    ctx.fillStyle = '#7a4a1a';
    ctx.font = '700 10px -apple-system, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`~${formatRp(estPrice * remain)}`, bx + bw - 14, by + 56.5);

    ctx.restore();
  }

  // ==================== SLIDING RAIN-SHIELD GLASS WINDOW ====================
  _drawSlidingRainGlass(ctx, L, state) {
    const { w, streetH, eaveY, glassBtn } = L;
    const openRatio = state.glass.pos; // 0 = closed, 0.32 = cracked open slightly, 1 = wide open
    const isRain = state.weather === 'rain';

    const glassTop = eaveY + 1;
    const glassH = streetH - glassTop;

    ctx.save();

    // Aluminum top & bottom glass sliding tracks
    ctx.fillStyle = '#8b959f';
    ctx.fillRect(7, glassTop, w - 14, 3.5);
    ctx.fillRect(7, streetH - 4, w - 14, 4);

    // Sliding glass pane shifts cleanly to the right as openRatio increases!
    // Left side opens first (right in front of the front customer's plastic bag!)
    const paneX = 7 + openRatio * (w * 0.72);
    const paneW = Math.max(0, w - 7 - paneX);

    if (paneW > 6) {
      // Translucent tempered glass pane
      const glassGrad = ctx.createLinearGradient(paneX, glassTop, paneX + paneW, streetH);
      glassGrad.addColorStop(0, isRain ? 'rgba(195, 224, 248, 0.28)' : 'rgba(220, 238, 255, 0.18)');
      glassGrad.addColorStop(0.5, isRain ? 'rgba(175, 210, 240, 0.16)' : 'rgba(255, 255, 255, 0.08)');
      glassGrad.addColorStop(1, isRain ? 'rgba(190, 220, 245, 0.26)' : 'rgba(210, 232, 250, 0.16)');
      ctx.fillStyle = glassGrad;
      ctx.fillRect(paneX, glassTop + 3, paneW, glassH - 7);

      // Diagonal glass specular reflection streaks
      ctx.save();
      ctx.beginPath();
      ctx.rect(paneX, glassTop + 3, paneW, glassH - 7);
      ctx.clip();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.11)';
      ctx.beginPath();
      ctx.moveTo(paneX + 24, glassTop);
      ctx.lineTo(paneX + 54, glassTop);
      ctx.lineTo(paneX + 18, streetH);
      ctx.lineTo(paneX - 12, streetH);
      ctx.closePath();
      ctx.fill();

      // Raindrop beads & tiny trickles on the outside of the glass when raining!
      if (isRain) {
        for (let i = 0; i < 22; i++) {
          const rx = paneX + 10 + ((i * 37) % Math.max(20, Math.floor(paneW - 16)));
          const ry = glassTop + 8 + ((i * 23 + Math.floor(this.time * (8 + (i % 4) * 5))) % Math.max(20, Math.floor(glassH - 16)));
          ctx.fillStyle = 'rgba(225, 244, 255, 0.55)';
          ctx.beginPath();
          ctx.ellipse(rx, ry, 1.8, 3.0, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Metallic vertical leading frame & grip handle on the left edge of the sliding glass!
      ctx.fillStyle = '#c2ccd6';
      ctx.fillRect(paneX, glassTop + 2, 4, glassH - 5);
      ctx.fillStyle = '#475059';
      ctx.fillRect(paneX + 4, glassTop + 2, 1.5, glassH - 5);

      // Chrome grip handle bar
      const handleY = glassTop + glassH * 0.45;
      ctx.fillStyle = '#e2e9f0';
      ctx.strokeStyle = '#384048';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(paneX + 8, handleY - 14, 7, 28, 3.5);
      ctx.fill();
      ctx.stroke();
    }

    // Crisp interactive Sliding Glass Control Pill at lower-right corner of window
    const needCloseWarn = isRain && state.glass.userTarget > 0.45;
    ctx.fillStyle = needCloseWarn ? 'rgba(185, 38, 28, 0.92)' : 'rgba(18, 26, 36, 0.84)';
    ctx.strokeStyle = needCloseWarn ? '#ffd54f' : 'rgba(180, 220, 255, 0.55)';
    ctx.lineWidth = needCloseWarn ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(glassBtn.x, glassBtn.y, glassBtn.w, glassBtn.h, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = needCloseWarn ? '#fff5cc' : '#e0f2fe';
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const gLbl = state.getGlassLabel();
    ctx.fillText(`Kaca: ${gLbl}`, glassBtn.x + glassBtn.w / 2, glassBtn.y + glassBtn.h / 2 + 0.5);

    ctx.restore();
  }

  // ==================== ZONE 2: STAINLESS STEEL CONDIMENT COUNTER ====================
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
    shade.addColorStop(0, 'rgba(30, 18, 12, 0.55)');
    shade.addColorStop(0.1, 'rgba(255, 224, 170, 0.20)');
    shade.addColorStop(0.88, 'rgba(25, 28, 32, 0.24)');
    shade.addColorStop(1, 'rgba(12, 8, 6, 0.65)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, counterTop, w, trayZoneH);

    // Chrome sill rail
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
      ctx.fillStyle = '#2d3338';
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
        ctx.fillStyle = 'rgba(255,90,90,0.7)';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HABIS', ix + iw / 2, iy + ih / 2);
      }

      const innerShadow = ctx.createLinearGradient(0, iy, 0, iy + 7);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0.40)');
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

      ctx.fillStyle = 'rgba(22, 12, 9, 0.86)';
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
      grad.addColorStop(1, '#260804');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      if (t.id === 'chili_oil') {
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
        ctx.fillRect(gx, gy, t.id === 'sesame' ? 2.2 : 1.6, 1.5);
      }
    } else {
      ctx.fillStyle = '#242920';
      ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 22; i++) {
        const vx = x + 3 + ((i * 31 + 11) % Math.max(8, Math.floor(w - 6)));
        const vy = y + 3 + ((i * 17 + 9) % Math.max(8, Math.floor(h - 6)));
        ctx.fillStyle = i % 3 === 0 ? t.accent : t.color;
        if (t.id === 'scallion') {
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

  // ==================== ZONE 3A: STOVE BAY, VISIBLE LPG BURNER FLAME & GREEN LPG TANK ====================
  _drawStoveBayAndLpg(ctx, L, state) {
    const { w, workTop, workH, stoveBayY, stoveBayH, lpgTank, burnerFlameZone, flameBtns } = L;

    ctx.save();
    // Dark metal street-cart frame background
    const bgGrad = ctx.createLinearGradient(0, workTop, 0, workTop + workH);
    bgGrad.addColorStop(0, '#2a2220');
    bgGrad.addColorStop(0.65, '#1a1412');
    bgGrad.addColorStop(1, '#0f0a09');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, workTop, w, workH);

    // Recessed burner cavity directly beneath the hot aluminum/zinc plate
    ctx.fillStyle = '#0d0b0c';
    ctx.strokeStyle = '#474f57';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h, 7);
    ctx.fill();
    ctx.stroke();

    // Black rubber gas hose running from LPG Tank to the burner manifold
    ctx.strokeStyle = '#22262b';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(lpgTank.x + lpgTank.w - 4, lpgTank.y + 12);
    ctx.quadraticCurveTo(burnerFlameZone.x - 2, lpgTank.y + 18, burnerFlameZone.x + 10, burnerFlameZone.y + burnerFlameZone.h * 0.6);
    ctx.stroke();

    // Iron burner rail pipe inside stove cavity
    const pipeY = burnerFlameZone.y + burnerFlameZone.h - 6;
    ctx.fillStyle = '#383e45';
    ctx.fillRect(burnerFlameZone.x + 8, pipeY, burnerFlameZone.w - 16, 4);

    // DYNAMIC FLICKERING BLUE-ORANGE LPG FLAMES underneath the hot zinc table!
    const fl = state.griddle.flameLevel;
    if (fl > 0 && state.save.lpgPercent > 0) {
      const flameCount = 11;
      const step = (burnerFlameZone.w - 22) / (flameCount - 1);
      const maxH = fl === 1 ? 8 : fl === 2 ? 15 : 22;

      // Warm blue/orange underglow illuminating the stove bay
      const glow = ctx.createRadialGradient(
        burnerFlameZone.x + burnerFlameZone.w / 2,
        pipeY,
        4,
        burnerFlameZone.x + burnerFlameZone.w / 2,
        pipeY - 4,
        burnerFlameZone.w * 0.55
      );
      glow.addColorStop(0, fl === 3 ? 'rgba(255, 120, 35, 0.45)' : 'rgba(56, 189, 248, 0.36)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(burnerFlameZone.x, burnerFlameZone.y, burnerFlameZone.w, burnerFlameZone.h);

      for (let i = 0; i < flameCount; i++) {
        const fx = burnerFlameZone.x + 11 + i * step;
        const flicker = Math.sin(this.time * (18 + i * 2) + i) * (1.8 + fl * 0.9);
        const fh = Math.max(4, maxH + flicker);

        // Outer orange/yellow tip (stronger on Besar)
        if (fl >= 2) {
          ctx.fillStyle = fl === 3 ? 'rgba(255, 132, 32, 0.85)' : 'rgba(255, 170, 50, 0.55)';
          ctx.beginPath();
          ctx.moveTo(fx - 4.5, pipeY);
          ctx.quadraticCurveTo(fx, pipeY - fh * 1.15, fx + 4.5, pipeY);
          ctx.closePath();
          ctx.fill();
        }

        // Authentic hot blue LPG inner flame cone
        ctx.fillStyle = 'rgba(56, 195, 255, 0.92)';
        ctx.beginPath();
        ctx.moveTo(fx - 3.2, pipeY);
        ctx.quadraticCurveTo(fx, pipeY - fh * 0.85, fx + 3.2, pipeY);
        ctx.closePath();
        ctx.fill();

        // Bright white-blue core
        ctx.fillStyle = 'rgba(224, 247, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(fx, pipeY - 2.2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(180, 190, 200, 0.48)';
      ctx.font = '700 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        state.save.lpgPercent <= 0 ? 'GAS HABIS! Ketuk Tabung LPG ←' : 'Api Mati (Hemat LPG • Meja Mendingin)',
        burnerFlameZone.x + burnerFlameZone.w / 2,
        burnerFlameZone.y + burnerFlameZone.h / 2
      );
    }

    // 4 Tactile Flame Level Buttons (Mati / Kecil / Sedang / Besar)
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

    // ICONIC INDONESIAN LPG TANK (Tabung Melon Hijau 3kg / Bright Gas Pink Lv.3+)
    this._drawLpgTank(ctx, lpgTank, state);

    ctx.restore();
  }

  _drawLpgTank(ctx, r, state) {
    const pct = Math.round(state.save.lpgPercent);
    const isUpgraded = (state.save.upgrades.lpg_tank || 1) >= 3;
    const isLow = pct <= 20;

    ctx.save();
    ctx.fillStyle = 'rgba(18, 22, 20, 0.9)';
    ctx.strokeStyle = isLow ? '#ff5252' : (isUpgraded ? '#f472b6' : '#4ade80');
    ctx.lineWidth = isLow ? 2 : 1.3;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.stroke();

    // Draw mini LPG Melon cylinder silhouette on left side of card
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
    // Tank top collar & regulator
    ctx.strokeStyle = isUpgraded ? '#f9a8d4' : '#86efac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy - 13, 5.5, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#d1d5db';
    ctx.fillRect(cx - 3, cy - 15, 6, 4);

    // Tank body
    ctx.fillStyle = cylGrad;
    ctx.beginPath();
    ctx.roundRect(cx - 10, cy - 11, 20, 24, 7);
    ctx.fill();
    // Red collar band ("3 KG")
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(cx - 9, cy - 6, 18, 3);

    // Tank status text + vertical/horizontal gauge on right of cylinder
    const tx = r.x + 31;
    const tw = r.w - 35;
    ctx.fillStyle = isLow ? '#ff8a80' : '#dcfce7';
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(`LPG ${pct}%`, tx, r.y + 6);

    // Gas bar
    ctx.fillStyle = 'rgba(255,255,255,0.14)';
    ctx.beginPath();
    ctx.roundRect(tx, r.y + 20, tw, 6, 3);
    ctx.fill();
    ctx.fillStyle = pct > 35 ? '#4ade80' : pct > 15 ? '#facc15' : '#ef4444';
    ctx.beginPath();
    ctx.roundRect(tx, r.y + 20, Math.max(2, tw * (pct / 100)), 6, 3);
    ctx.fill();

    // Spare count / tap prompt
    ctx.fillStyle = isLow ? '#fde047' : '#a7f3d0';
    ctx.font = '700 8.5px -apple-system, sans-serif';
    ctx.fillText(
      pct <= 25 ? (state.save.stock.lpg > 0 ? 'Ketuk: Ganti!' : 'Beli di 🛒!') : `Cad: ${state.save.stock.lpg} tbg`,
      tx,
      r.y + 30
    );

    ctx.restore();
  }

  // ==================== ZONE 3B: WIDE HOT ALUMINUM/ZINC GRIDDLE TABLE ====================
  _drawHotAluminumTable(ctx, L, state, hands) {
    const { plate, meatZone, meatTabs, addMeatBtn, trashBtn, bunSpot, bunWarmZone, extraSlots, wrapper } = L;
    const temp = state.griddle.temp;
    const heatRatio = Math.max(0, Math.min(1, (temp - 28) / 100));

    ctx.save();

    // Warm radiant heat glow around bottom of zinc plate when hot!
    if (heatRatio > 0.25) {
      ctx.shadowColor = `rgba(255, 110, 30, ${heatRatio * 0.42})`;
      ctx.shadowBlur = 16;
    }

    // Thick folded aluminum/zinc lip frame
    ctx.fillStyle = '#4f575f';
    ctx.beginPath();
    ctx.roundRect(plate.x, plate.y, plate.w, plate.h, 11);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Clipped Hot Zinc Plate texture surface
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

    // Subtle orange thermal shimmer over the hot aluminum surface when blazing hot
    if (heatRatio > 0.35) {
      const thermal = ctx.createRadialGradient(
        meatZone.cx, meatZone.cy, 10,
        meatZone.cx, meatZone.cy, plate.w * 0.55
      );
      thermal.addColorStop(0, `rgba(255, 125, 35, ${(heatRatio - 0.3) * 0.22})`);
      thermal.addColorStop(1, 'rgba(255, 100, 20, 0)');
      ctx.fillStyle = thermal;
      ctx.fillRect(plate.x, plate.y, plate.w, plate.h);
    }
    ctx.restore();

    // Brushed bright rim border
    ctx.strokeStyle = '#d4dde6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(plate.x + 1.5, plate.y + 1.5, plate.w - 3, plate.h - 3, 10);
    ctx.stroke();

    // Live Aluminum Plate Temperature Pill at top-right rim of plate
    const tempPillW = 86;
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
    ctx.fillText(
      `${isHot ? '🔥' : isCold ? '❄️' : '🌡️'} ${Math.round(temp)}°C ${isHot ? 'Panas' : isCold ? 'Dingin' : 'Hangat'}`,
      tempPillX + tempPillW / 2,
      tempPillY + 8.5
    );

    // Meat variant tabs (if multiple meats unlocked)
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

    // 1) BULK MEAT BATCH & DUAL-CLEAVER CHOPPING AREA on left-center of hot aluminum plate
    this._drawBulkMeatBatch(ctx, meatZone, state, hands);

    // Action buttons beneath meat batch: "+Daging (+5)" & "Buang"
    this._drawPlateBtn(
      ctx,
      addMeatBtn,
      `+Daging (+${state.getBatchAddSize()})`,
      state.batch.portions === 0 && state.save.stock.meat > 0
    );
    this._drawPlateBtn(ctx, trashBtn, 'Buang Roti', false, true);

    // 2) WARMING BAIJI MO BUNS on right-top of hot aluminum plate
    this._drawWarmingBunsZone(ctx, bunWarmZone, state);

    // 3) 3 PREMIUM ADD-INS (Telur, Tahu, Keju)
    this._drawExtraAddins(ctx, extraSlots, state);

    // 4) PAPER WRAPPER STACK on right-bottom
    this._drawWrapperStack(ctx, wrapper, state);

    // 5) ACTIVE ASSEMBLY SPOT (front-center of hot plate)
    this._drawAssemblySpot(ctx, bunSpot, state);

    ctx.restore();
  }

  _drawPlateBtn(ctx, rect, label, pulseGlow = false, isDanger = false) {
    ctx.save();
    ctx.fillStyle = isDanger ? 'rgba(65, 22, 18, 0.88)' : (pulseGlow ? 'rgba(195, 48, 22, 0.94)' : 'rgba(30, 20, 16, 0.88)');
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
    // Subtle engraved chopping area guide oval on hot zinc sheet
    ctx.strokeStyle = 'rgba(40, 28, 18, 0.25)';
    ctx.lineWidth = 1.5;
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

      // Glossy sizzling oil halo around the hot meat mountain
      ctx.fillStyle = b.temp >= 65 ? 'rgba(130, 48, 14, 0.42)' : 'rgba(72, 34, 16, 0.26)';
      ctx.beginPath();
      ctx.ellipse(zone.cx, zone.cy + 4, rx * 1.15, ry * 1.14, 0, 0, Math.PI * 2);
      ctx.fill();

      // Big steaming mountain of meat chunks -> transitions to finely dual-chopped juicy mince!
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

      // Draw mixed veggies & glossy chili oil/kaldu/spices inside the big sizzling pile
      this._drawMixedIngredientsOverlay(ctx, zone.cx, zone.cy, rx, ry, b.seasonings);

      // Status Pill: Chopping Progress OR Ready Bulk Portions!
      const isReady = b.chopProgress >= 85;
      const badgeW = 132;
      ctx.fillStyle = isReady ? 'rgba(20, 96, 40, 0.92)' : 'rgba(28, 12, 6, 0.88)';
      ctx.strokeStyle = isReady ? '#86efac' : '#fde047';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(zone.cx - badgeW / 2, zone.y - 6, badgeW, 18, 9);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isReady ? '#dcfce7' : '#fef08a';
      ctx.font = '800 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(
        isReady
          ? `Siap: ${b.portions} porsi • ${Math.round(b.temp)}°C`
          : `Cincang 2 Pisau: ${Math.round(b.chopProgress)}% (${b.portions}p)`,
        zone.cx,
        zone.y + 3.5
      );
    } else {
      ctx.fillStyle = 'rgba(42, 24, 14, 0.72)';
      ctx.font = '800 10.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ketuk +Daging untuk', zone.cx, zone.cy - 7);
      ctx.fillText('cincang banyak sekaligus!', zone.cx, zone.cy + 8);
    }

    // Resting TWIN CLEAVERS (Dua Pisau Kembar) on the hot aluminum edge when not currently chopping!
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
        ctx.fillStyle = id === 'chili_oil' ? 'rgba(235, 38, 18, 0.34)' : 'rgba(92, 32, 8, 0.32)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.88, ry * 0.82, 0, 0, Math.PI * 2);
        ctx.fill();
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

  // Right-Top of Hot Aluminum Plate: Warming Baiji Mo Flatbreads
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
    const spots = [
      [-0.26, -0.10],
      [0.24, -0.10],
      [-0.22, 0.22],
      [0.22, 0.22],
      [0.0, 0.06]
    ];
    for (let i = 0; i < count; i++) {
      const [ox, oy] = spots[i];
      if (textures.bunWhole) {
        ctx.drawImage(
          textures.bunWhole,
          z.cx + ox * z.w - bunSize / 2,
          z.cy + oy * z.h - bunSize * 0.44 + 4,
          bunSize,
          bunSize * 0.78
        );
      }
    }

    if (count === 0) {
      ctx.fillStyle = '#fca5a5';
      ctx.font = '800 9.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.save.stock.buns > 0 ? 'Menghangatkan...' : 'Roti Habis!', z.cx, z.cy + 4);
    }

    // Header label (clean golden bun dot — zero missing glyphs!)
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
    ctx.fillText(`Roti (${state.save.stock.buns}) • ${Math.round(state.griddle.bunTemp)}°`, z.cx + 4, z.y + 10.8);

    ctx.restore();
  }

  _drawExtraAddins(ctx, slots, state) {
    const addedSet = new Set(state.assembly.extras);
    for (const slot of slots) {
      const unlocked = state.save.unlockedExtras.includes(slot.id);
      const isDone = addedSet.has(slot.id);

      ctx.save();
      ctx.fillStyle = unlocked ? '#485058' : 'rgba(28, 18, 14, 0.68)';
      ctx.strokeStyle = isDone ? '#69e083' : 'rgba(210, 190, 160, 0.35)';
      ctx.lineWidth = isDone ? 1.8 : 1;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 6);
      ctx.fill();
      ctx.stroke();

      if (unlocked) {
        ctx.fillStyle = slot.color;
        ctx.beginPath();
        ctx.roundRect(slot.x + 2.5, slot.y + 2.5, slot.w - 5, slot.h - 13, 4);
        ctx.fill();
        ctx.fillStyle = isDone ? '#80f59b' : '#fff0d4';
        ctx.font = '800 7.8px -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slot.short, slot.cx, slot.y + slot.h - 5.8);
      } else {
        ctx.fillStyle = 'rgba(255, 224, 170, 0.55)';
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
        ctx.drawImage(
          textures.wrapperSprite,
          wRect.cx - sw / 2 + i * 2,
          wRect.cy - sh / 2 - 4 - i * 1.5,
          sw,
          sh
        );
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

  // Active Single-Portion Assembly Spot (Belah Roti -> Isi dari Stok Cincangan -> Bungkus -> Serahkan!)
  _drawAssemblySpot(ctx, spot, state) {
    const a = state.assembly;
    ctx.save();

    ctx.fillStyle = 'rgba(255, 245, 224, 0.14)';
    ctx.strokeStyle = 'rgba(60, 38, 22, 0.38)';
    ctx.lineWidth = 1.3;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.roundRect(spot.x + 2, spot.y + 2, spot.w - 4, spot.h - 4, 10);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    if (a.stage === 'none') {
      ctx.fillStyle = 'rgba(42, 24, 14, 0.72)';
      ctx.font = '800 9.5px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ketuk Roti Hangat →', spot.cx, spot.cy);
      ctx.restore();
      return;
    }
    if (a.stage === 'delivering') {
      ctx.restore();
      return;
    }

    const bunW = Math.min(spot.w * 0.66, 98);
    const bunH = bunW * 0.76;

    if (a.stage === 'whole') {
      if (textures.bunWhole) {
        ctx.drawImage(textures.bunWhole, spot.cx - bunW / 2, spot.cy - bunH / 2 - 4, bunW, bunH);
      }
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.strokeStyle = `rgba(255, 242, 150, ${pulse})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(spot.cx - bunW * 0.44, spot.cy - 2);
      ctx.lineTo(spot.cx + bunW * 0.44, spot.cy - 2);
      ctx.stroke();
      ctx.setLineDash([]);
      this._drawSpotPill(ctx, spot.cx, spot.y + spot.h - 9, 'Ketuk/Geser: Belah Roti', '#ffe082');
    } else if (a.stage === 'sliced') {
      if (textures.bunSliced) {
        ctx.drawImage(textures.bunSliced, spot.cx - bunW / 2, spot.cy - bunH / 2 - 4, bunW, bunH);
      }
      const canScoop = state.batch.portions > 0;
      this._drawSpotPill(
        ctx,
        spot.cx,
        spot.y + spot.h - 9,
        canScoop ? 'Ketuk: Isi dari Cincangan!' : 'Siapkan cincangan dulu ↑',
        canScoop ? '#86efac' : '#fed7aa'
      );
    } else if (a.stage === 'stuffed') {
      if (textures.bunSliced) {
        ctx.drawImage(textures.bunSliced, spot.cx - bunW / 2, spot.cy - bunH / 2 - 5, bunW, bunH);
      }
      const meat = MEAT_BY_ID[a.meatId] || MEAT_TYPES[0];
      ctx.fillStyle = meat.color;
      ctx.beginPath();
      ctx.ellipse(spot.cx, spot.cy + bunH * 0.04, bunW * 0.36, bunH * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = meat.highlight;
      ctx.beginPath();
      ctx.ellipse(spot.cx - 3, spot.cy + bunH * 0.02, bunW * 0.25, bunH * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      this._drawMixedIngredientsOverlay(ctx, spot.cx, spot.cy + bunH * 0.04, bunW * 0.32, bunH * 0.14, [...a.seasonings, ...a.extras]);
      this._drawSpotPill(ctx, spot.cx, spot.y + spot.h - 9, 'Ketuk Bungkus (kanan) →', '#ffe082');
    } else if (a.stage === 'wrapped') {
      const pulse = Math.sin(this.time * 6) * 2.5;
      if (textures.bunWhole && textures.wrapperSprite) {
        ctx.drawImage(textures.bunWhole, spot.cx - bunW * 0.40, spot.cy - bunH * 0.56 + pulse, bunW * 0.80, bunH * 0.70);
        ctx.drawImage(textures.wrapperSprite, spot.cx - bunW * 0.42, spot.cy - bunH * 0.28 + pulse, bunW * 0.84, bunH * 0.90);
      }
      this._drawSpotPill(ctx, spot.cx, spot.y + spot.h - 9, 'Serahkan ke Kantong ↑', '#86efac');
    }

    ctx.restore();
  }

  _drawSpotPill(ctx, cx, y, text, color) {
    ctx.save();
    ctx.font = '800 9px -apple-system, sans-serif';
    const tw = ctx.measureText(text).width + 12;
    ctx.fillStyle = 'rgba(20, 9, 6, 0.88)';
    ctx.strokeStyle = 'rgba(245, 193, 86, 0.42)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, y - 8, tw, 16, 8);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 0.5);
    ctx.restore();
  }

  _drawStepGuidePill(ctx, L, state) {
    if (state.mode !== 'playing') return;
    const a = state.assembly;
    const b = state.batch;
    let tip = '';

    if (state.save.lpgPercent <= 0) {
      tip = '⚠️ Gas LPG habis! Ketuk tabung LPG hijau (kiri bawah) untuk ganti!';
    } else if (state.weather === 'rain' && state.glass.userTarget > 0.45) {
      tip = '🌧️ Hujan turun! Ketuk "Kaca: Terbuka" untuk tutup / buka sedikit!';
    } else if (b.portions === 0) {
      tip = '1. Ketuk "+Daging" & tabur bumbu, lalu cincang 2 pisau banyak sekaligus!';
    } else if (b.chopProgress < 80) {
      tip = '2. Ketuk tumpukan daging berulang (2 pisau!) & campur sayur/bumbu!';
    } else if (a.stage === 'wrapped') {
      tip = '5. Geser/ketuk ke kantong plastik pembeli ↑ (kaca otomatis buka-tutup!)';
    } else if (a.stage === 'stuffed') {
      tip = '4. Ketuk kertas Bungkus (kanan bawah) untuk mengemas Roujiamo';
    } else if (a.stage === 'sliced') {
      tip = `3. Ketuk roti untuk mengisi dari stok cincangan (${b.portions} porsi siap!)`;
    } else if (a.stage === 'whole') {
      tip = '3. Ketuk / geser roti di tengah untuk membelah dua';
    } else {
      tip = `Stok cincangan siap ${b.portions} porsi! Ketuk Roti hangat (kanan atas) untuk kemas`;
    }

    ctx.save();
    const pillW = Math.min(L.w - 18, 376);
    const pillH = 23;
    const px = (L.w - pillW) / 2;
    const py = L.h - pillH - 5;

    ctx.fillStyle = 'rgba(18, 8, 5, 0.88)';
    ctx.strokeStyle = 'rgba(245, 193, 86, 0.44)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 11.5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe7b3';
    ctx.font = '700 9.8px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tip, L.w / 2, py + pillH / 2 + 0.5);
    ctx.restore();
  }
}
