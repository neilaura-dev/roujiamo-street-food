// First-Person POV Street Food Cart Renderer (HTML5 Canvas, 60fps, Zero Scroll)
// Top-to-Bottom Authentic Layout:
// 1) Chinese Night Market Street, Lanterns, Rain & Customer Queue holding Plastic Bags
// 2) Front Row Gleaming Stainless Counter with Veggies, Sauces & Spices Basins
// 3) Main Cooking Workspace: Steaming Meat Warmer, Wooden Butcher Block + Cleaver, Baiji Mo Grill, Paper Wrappers
// 4) Foreground First-Person POV Two Hands

import {
  MEAT_TYPES,
  MEAT_BY_ID,
  VEGGIE_TOPPINGS,
  SAUCE_SPICES,
  EXTRA_ADDINS,
  INGREDIENT_BY_ID
} from './config.js';
import { textures } from './textures.js';

export class GameRenderer {
  constructor() {
    this.layout = null;
    this.time = 0;
  }

  // Compute responsive portrait-first layout hitboxes for any mobile/desktop viewport
  computeLayout(w, h) {
    const pad = Math.max(8, Math.round(w * 0.022));

    // Vertical zoning (adds up to 100% of screen height without scroll)
    const streetTop = 0;
    const streetH = Math.round(h * 0.305);

    const counterTop = streetH;
    const trayZoneH = Math.round(h * 0.195);

    const workTop = counterTop + trayZoneH;
    const workH = h - workTop;

    // Front Stainless Trays: 2 rows x 5 columns
    const trayMarginX = pad;
    const trayGapX = Math.max(4, Math.round(w * 0.012));
    const trayGapY = Math.max(5, Math.round(trayZoneH * 0.065));
    const trayW = (w - trayMarginX * 2 - trayGapX * 4) / 5;
    const trayH = (trayZoneH - trayGapY * 3 - 8) / 2;

    const trays = [];
    VEGGIE_TOPPINGS.forEach((item, col) => {
      const x = trayMarginX + col * (trayW + trayGapX);
      const y = counterTop + 8 + trayGapY * 0.5;
      trays.push({ ...item, x, y, w: trayW, h: trayH, cx: x + trayW / 2, cy: y + trayH / 2 });
    });
    SAUCE_SPICES.forEach((item, col) => {
      const x = trayMarginX + col * (trayW + trayGapX);
      const y = counterTop + 8 + trayGapY * 1.5 + trayH;
      trays.push({ ...item, x, y, w: trayW, h: trayH, cx: x + trayW / 2, cy: y + trayH / 2 });
    });

    // Workspace Regions (Left: Meat Warmer, Center: Butcher Block & Bun Prep, Right: Grill + Extras + Wrappers)
    const innerY = workTop + 8;
    const usableH = workH - 86; // keep clean space at bottom for POV resting hands & step bar

    // Left: Meat Warmer / Skillet
    const warmerW = Math.round(w * 0.295);
    const warmerH = Math.round(usableH * 0.62);
    const warmerX = pad;
    const warmerY = innerY + 14;
    const warmer = {
      x: warmerX,
      y: warmerY,
      w: warmerW,
      h: warmerH,
      cx: warmerX + warmerW / 2,
      cy: warmerY + warmerH * 0.46,
      stirBtn: { x: warmerX, y: warmerY + warmerH + 5, w: warmerW * 0.48, h: 25 },
      refillBtn: { x: warmerX + warmerW * 0.52, y: warmerY + warmerH + 5, w: warmerW * 0.48, h: 25 }
    };

    // Meat selector tabs along top of warmer (visible when >1 meat unlocked)
    const meatTabs = MEAT_TYPES.map((m, idx) => ({
      id: m.id,
      x: warmerX + idx * (warmerW / 3),
      y: warmerY - 19,
      w: warmerW / 3 - 2,
      h: 18
    }));

    // Center: Thick Wooden Butcher Block + Active Bun Prep Spot below/front
    const centerX = warmerX + warmerW + pad * 0.8;
    const rightColW = Math.round(w * 0.255);
    const centerW = w - centerX - rightColW - pad * 1.8;

    const boardH = Math.round(usableH * 0.48);
    const board = {
      x: centerX,
      y: innerY + 6,
      w: centerW,
      h: boardH,
      cx: centerX + centerW / 2,
      cy: innerY + 6 + boardH * 0.48
    };

    const bunSpotH = Math.round(usableH * 0.44);
    const bunSpot = {
      x: centerX,
      y: board.y + boardH + 4,
      w: centerW,
      h: bunSpotH,
      cx: centerX + centerW / 2,
      cy: board.y + boardH + 4 + bunSpotH * 0.5
    };

    // Right Column: Top = Baiji Mo Grill, Mid = 3 Premium Add-ins, Bottom = Paper Wrappers
    const rightX = w - rightColW - pad;
    const grillH = Math.round(usableH * 0.36);
    const grill = {
      x: rightX,
      y: innerY + 4,
      w: rightColW,
      h: grillH,
      cx: rightX + rightColW / 2,
      cy: innerY + 4 + grillH * 0.5
    };

    const extraRailY = grill.y + grillH + 7;
    const extraRailH = Math.round(usableH * 0.22);
    const extraSlotW = (rightColW - 6) / 3;
    const extraSlots = EXTRA_ADDINS.map((ex, idx) => ({
      ...ex,
      x: rightX + idx * (extraSlotW + 3),
      y: extraRailY,
      w: extraSlotW,
      h: extraRailH,
      cx: rightX + idx * (extraSlotW + 3) + extraSlotW / 2,
      cy: extraRailY + extraRailH / 2
    }));

    const wrapperY = extraRailY + extraRailH + 7;
    const wrapperH = Math.round(usableH * 0.34);
    const wrapper = {
      x: rightX,
      y: wrapperY,
      w: rightColW,
      h: wrapperH,
      cx: rightX + rightColW / 2,
      cy: wrapperY + wrapperH * 0.5
    };

    // Compact Discard / Trash button under warmer buttons
    const trashBtn = {
      x: warmerX,
      y: warmer.stirBtn.y + warmer.stirBtn.h + 5,
      w: warmerW,
      h: 24
    };

    // Front customer bag drop target (center-left upper street zone)
    const bagZone = {
      x: w * 0.14,
      y: streetH * 0.36,
      w: w * 0.42,
      h: streetH * 0.64,
      cx: w * 0.33,
      cy: streetH * 0.78
    };

    this.layout = {
      w,
      h,
      pad,
      streetTop,
      streetH,
      counterTop,
      trayZoneH,
      workTop,
      workH,
      trays,
      warmer,
      meatTabs,
      board,
      bunSpot,
      grill,
      extraSlots,
      wrapper,
      trashBtn,
      bagZone
    };
    return this.layout;
  }

  render(ctx, w, h, state, particles, hands, dt) {
    this.time += dt;
    textures.init();
    const L = this.computeLayout(w, h);

    ctx.save();
    // Subtle satisfying screen micro-shake on cleaver chop!
    if (state.screenShake > 0.05) {
      const mag = state.screenShake * 1.9;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    // 1. TOP ZONE: Night Market Street + Lanterns + Rain + Customer Queue
    this._drawNightMarket(ctx, L, state);
    this._drawCustomers(ctx, L, state);
    particles.drawRain(ctx);
    this._drawCartCanopy(ctx, L, state);

    // 2. UPPER-MID ZONE: Gleaming Stainless Steel Counter + Front Condiment Basins
    this._drawStainlessCounter(ctx, L, state);

    // 3. LOWER-MID ZONE: Cooking & Prep Workspace
    this._drawWorkspaceSurface(ctx, L);
    this._drawMeatWarmer(ctx, L, state);
    this._drawBaijiMoGrill(ctx, L, state);
    this._drawExtraAddinsRail(ctx, L, state);
    this._drawWrapperStack(ctx, L, state);
    this._drawButcherBlockAndFood(ctx, L, state, hands);
    this._drawBunPrepSpot(ctx, L, state);
    this._drawTrashButton(ctx, L, state);

    // 4. Particles (Steam, Chopped Bits, Sauces)
    particles.drawSteam(ctx);
    particles.drawBits(ctx);

    // 5. FOREGROUND: First-Person POV Two Hands!
    hands.draw(ctx, L);

    // 6. Contextual Step Guide Pill & Floating Rewards
    this._drawStepGuidePill(ctx, L, state);
    particles.drawPopups(ctx);

    ctx.restore();
  }

  // ==================== ZONE 1: CHINESE NIGHT MARKET ====================
  _drawNightMarket(ctx, L, state) {
    const { w, streetH } = L;
    const progress = state.getDayProgress(); // 0 dusk -> 1 late night
    const isRain = state.weather === 'rain';

    // Dynamic dusk -> warm night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, streetH);
    if (progress < 0.28) {
      sky.addColorStop(0, isRain ? '#1e1c2e' : '#2d1c38');
      sky.addColorStop(0.55, isRain ? '#34273c' : '#6c3436');
      sky.addColorStop(1, isRain ? '#2a222b' : '#b85c38');
    } else if (progress < 0.75) {
      sky.addColorStop(0, '#0c0d1a');
      sky.addColorStop(0.55, '#1d1424');
      sky.addColorStop(1, '#3b1c19');
    } else {
      sky.addColorStop(0, '#070812');
      sky.addColorStop(0.6, '#130e1b');
      sky.addColorStop(1, '#291311');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, streetH);

    // Distant night-market shop silhouettes & glowing windows
    ctx.fillStyle = '#120b12';
    const buildings = [
      [0, 0.25, 0.19],
      [0.17, 0.18, 0.22],
      [0.37, 0.28, 0.21],
      [0.56, 0.16, 0.24],
      [0.78, 0.23, 0.24]
    ];
    for (const [bx, topRatio, bw] of buildings) {
      const rx = bx * w;
      const ry = streetH * topRatio;
      const rw = bw * w;
      ctx.fillRect(rx, ry, rw, streetH - ry);

      // Curved traditional Chinese roofline accent
      ctx.fillStyle = '#1f1116';
      ctx.beginPath();
      ctx.moveTo(rx - 4, ry + 6);
      ctx.quadraticCurveTo(rx + rw / 2, ry - 8, rx + rw + 4, ry + 6);
      ctx.lineTo(rx + rw, ry + 12);
      ctx.lineTo(rx, ry + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#120b12';
    }

    // Warm street bokeh lights & distant food stalls
    const bokeh = [
      { x: 0.12, y: 0.56, r: 16, c: 'rgba(255, 130, 50, 0.28)' },
      { x: 0.28, y: 0.50, r: 12, c: 'rgba(255, 65, 55, 0.26)' },
      { x: 0.52, y: 0.54, r: 18, c: 'rgba(255, 195, 80, 0.24)' },
      { x: 0.74, y: 0.48, r: 15, c: 'rgba(255, 80, 60, 0.26)' },
      { x: 0.89, y: 0.56, r: 14, c: 'rgba(80, 215, 255, 0.18)' }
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

    // Vertical Chinese Neon Signs (more vivid with decor upgrade!)
    const decorLvl = state.save.upgrades.decor || 1;
    this._drawNeonSign(ctx, w * 0.055, streetH * 0.25, 20, streetH * 0.44, '夜市', '#ff3b30', '#ffd27d');
    this._drawNeonSign(ctx, w * 0.90, streetH * 0.23, 21, streetH * 0.48, '腊汁肉', '#ff8c24', '#fff0b8');
    if (decorLvl >= 2) {
      this._drawNeonSign(ctx, w * 0.79, streetH * 0.28, 18, streetH * 0.36, '小吃', '#29d8ff', '#e0fbff');
    }

    // Warm string lights draped across street
    ctx.strokeStyle = 'rgba(40, 20, 15, 0.7)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, streetH * 0.26);
    ctx.quadraticCurveTo(w * 0.5, streetH * 0.40, w, streetH * 0.24);
    ctx.stroke();

    const bulbs = 11;
    for (let i = 1; i < bulbs; i++) {
      const t = i / bulbs;
      const bx = t * w;
      const by = (1 - t) * (1 - t) * (streetH * 0.26) + 2 * (1 - t) * t * (streetH * 0.40) + t * t * (streetH * 0.24);
      const glow = 0.75 + Math.sin(this.time * 3 + i) * 0.2;
      ctx.fillStyle = `rgba(255, 220, 130, ${glow})`;
      ctx.beginPath();
      ctx.arc(bx, by, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(255, 180, 70, ${glow * 0.25})`;
      ctx.beginPath();
      ctx.arc(bx, by, 8.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Distant pedestrian silhouettes walking along the night market lane
    ctx.fillStyle = 'rgba(18, 10, 14, 0.76)';
    for (const ped of state.pedestrians) {
      const px = ped.x * w;
      const py = streetH * 0.88;
      const ps = ped.scale * (streetH / 230);
      const step = Math.sin(this.time * 7 + ped.hue) * 2 * ps;
      ctx.beginPath();
      ctx.arc(px, py - 28 * ps + Math.abs(step) * 0.3, 5.5 * ps, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(px - 6 * ps, py - 22 * ps, 12 * ps, 22 * ps, 5 * ps);
      ctx.fill();
    }

    // Street ground & wet rain shimmer
    const groundY = streetH * 0.86;
    const roadGrad = ctx.createLinearGradient(0, groundY, 0, streetH);
    roadGrad.addColorStop(0, isRain ? '#1b1620' : '#241816');
    roadGrad.addColorStop(1, '#120a09');
    ctx.fillStyle = roadGrad;
    ctx.fillRect(0, groundY, w, streetH - groundY);

    if (isRain) {
      ctx.fillStyle = 'rgba(255, 110, 60, 0.14)';
      ctx.fillRect(w * 0.06, groundY + 4, w * 0.18, 6);
      ctx.fillStyle = 'rgba(255, 190, 90, 0.15)';
      ctx.fillRect(w * 0.68, groundY + 6, w * 0.24, 5);
    }

    // Swaying Glowing Red Chinese Paper Lanterns (more with decor upgrade)
    const lanternPositions = decorLvl >= 3
      ? [0.11, 0.26, 0.74, 0.89]
      : decorLvl >= 2
        ? [0.12, 0.50, 0.88]
        : [0.13, 0.87];
    lanternPositions.forEach((lx, idx) => {
      const sway = Math.sin(this.time * 1.9 + idx * 1.3) * 0.08;
      this._drawLantern(ctx, lx * w, streetH * 0.21, 13.5, sway);
    });
  }

  _drawNeonSign(ctx, x, y, w, h, chars, glowColor, textColor) {
    ctx.save();
    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 12;
    ctx.fillStyle = 'rgba(28, 8, 8, 0.88)';
    ctx.strokeStyle = glowColor;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 4);
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 6;
    ctx.fillStyle = textColor;
    ctx.font = `bold ${Math.max(10, Math.round(w * 0.62))}px serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const step = h / (chars.length + 0.4);
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], x + w / 2, y + step * (i + 0.7));
    }
    ctx.restore();
  }

  _drawLantern(ctx, x, y, r, sway) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(sway);

    // Hanging cord
    ctx.strokeStyle = '#d4a34c';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -24);
    ctx.lineTo(0, -r);
    ctx.stroke();

    // Warm outer halo
    const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.9);
    halo.addColorStop(0, 'rgba(255, 110, 40, 0.48)');
    halo.addColorStop(1, 'rgba(255, 80, 20, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, r * 2.9, 0, Math.PI * 2);
    ctx.fill();

    // Lantern body
    const body = ctx.createRadialGradient(-2, -3, 2, 0, 0, r * 1.25);
    body.addColorStop(0, '#ff8e47');
    body.addColorStop(0.55, '#d62418');
    body.addColorStop(1, '#7a0e09');
    ctx.fillStyle = body;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 1.15, r * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Ribs
    ctx.strokeStyle = 'rgba(255, 200, 110, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.55, r * 0.9, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Top & bottom gold caps
    ctx.fillStyle = '#e5b34b';
    ctx.fillRect(-r * 0.45, -r * 1.0, r * 0.9, 3.2);
    ctx.fillRect(-r * 0.42, r * 0.85, r * 0.84, 3.2);

    // Golden tassel
    ctx.strokeStyle = '#f5c156';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, r * 0.95);
    ctx.lineTo(0, r * 1.85);
    ctx.stroke();

    ctx.restore();
  }

  _drawCartCanopy(ctx, L, state) {
    const { w, streetH } = L;
    const decorLvl = state.save.upgrades.decor || 1;

    // Subtle top awning shadow & wooden cart pillars on far left & right edges
    ctx.fillStyle = '#2b120b';
    ctx.fillRect(0, 0, 7, streetH);
    ctx.fillRect(w - 7, 0, 7, streetH);

    // Warm overhead cart light glow pouring onto front counter
    const light = ctx.createRadialGradient(w * 0.5, streetH * 0.95, 20, w * 0.5, streetH * 1.05, w * 0.65);
    light.addColorStop(0, decorLvl >= 3 ? 'rgba(255, 215, 130, 0.24)' : 'rgba(255, 200, 115, 0.16)');
    light.addColorStop(1, 'rgba(255, 190, 90, 0)');
    ctx.fillStyle = light;
    ctx.fillRect(0, streetH * 0.5, w, streetH * 0.5);
  }

  // ==================== CUSTOMERS HOLDING PLASTIC BAGS ====================
  _drawCustomers(ctx, L, state) {
    const { w, streetH } = L;
    // Draw back-to-front so front customer is closest & clearest
    const sorted = [...state.customers].sort((a, b) => b.slotIndex - a.slotIndex);

    for (const c of sorted) {
      const isFront = c.slotIndex === 0 && !c.leaving;
      const cx = c.visualX * w;
      const baseY = streetH + 6;
      const scale = isFront ? 1.05 : Math.max(0.68, 0.84 - c.slotIndex * 0.08);
      const bob = Math.sin(this.time * 3.1 + c.id) * 2.2;

      ctx.save();
      ctx.translate(cx, baseY + bob);
      ctx.scale(scale, scale);
      if (!isFront && !c.leaving) {
        ctx.globalAlpha = 0.86;
      }

      this._drawCustomerCharacter(ctx, c, isFront, state.prep.bunStage === 'wrapped');
      ctx.restore();
    }

    // Draw Front Customer Order Speech Bubble cleanly on the right side of the front customer
    const front = state.getFrontCustomer();
    if (front) {
      this._drawOrderBubble(ctx, L, front, state);
    }
  }

  _drawCustomerCharacter(ctx, c, isFront, readyToReceive) {
    const st = c.style;

    // Shoulders & Jacket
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

    // Inner collar shirt
    ctx.fillStyle = st.shirt;
    ctx.beginPath();
    ctx.moveTo(-11, -61);
    ctx.lineTo(0, -40);
    ctx.lineTo(11, -61);
    ctx.closePath();
    ctx.fill();

    // Neck & Head
    ctx.fillStyle = st.skin;
    ctx.fillRect(-7, -72, 14, 14);
    ctx.beginPath();
    ctx.ellipse(0, -86, 20, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(70, 35, 20, 0.25)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Hair
    ctx.fillStyle = st.hair;
    ctx.beginPath();
    ctx.arc(0, -91, 21.5, Math.PI * 0.95, Math.PI * 2.05);
    ctx.quadraticCurveTo(18, -108, 0, -110);
    ctx.quadraticCurveTo(-18, -108, -21, -88);
    ctx.closePath();
    ctx.fill();

    // Optional Hat (Cap / Beret / Beanie)
    if (st.hat === 'cap') {
      ctx.fillStyle = '#222a38';
      ctx.beginPath();
      ctx.arc(0, -94, 21, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-20, -97, 46, 5);
    } else if (st.hat === 'beret') {
      ctx.fillStyle = '#9c2530';
      ctx.beginPath();
      ctx.ellipse(-2, -106, 23, 9, -0.15, 0, Math.PI * 2);
      ctx.fill();
    } else if (st.hat === 'beanie') {
      ctx.fillStyle = '#6e4c2e';
      ctx.beginPath();
      ctx.arc(0, -95, 21, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Eyes & Eyebrows
    ctx.fillStyle = '#1c1412';
    ctx.beginPath();
    ctx.arc(-7, -86, 2.2, 0, Math.PI * 2);
    ctx.arc(7, -86, 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (st.glasses) {
      ctx.strokeStyle = '#332b29';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(-13, -90, 10, 7);
      ctx.strokeRect(3, -90, 10, 7);
      ctx.beginPath();
      ctx.moveTo(-3, -87);
      ctx.lineTo(3, -87);
      ctx.stroke();
    }

    // Mood mouth
    ctx.strokeStyle = '#6e3226';
    ctx.lineWidth = 1.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    if (c.mood === 'delighted' || c.mood === 'happy') {
      ctx.arc(0, -78, 5.5, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (c.mood === 'neutral') {
      ctx.moveTo(-5, -75);
      ctx.lineTo(5, -75);
    } else {
      ctx.arc(0, -71, 5.5, 1.15 * Math.PI, 1.85 * Math.PI);
    }
    ctx.stroke();

    // FRONT CUSTOMER HOLDS OPEN PLASTIC BAG (Red or Translucent) ready for wrapped Roujiamo!
    const bounceY = c.bagBounce * 8;
    const isRedBag = st.bagColor === 'red';
    ctx.save();
    ctx.translate(0, -14 + bounceY);

    // Highlight glow around open plastic bag when player has wrapped Roujiamo ready!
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

    // Two customer hands gripping the plastic bag handles open
    ctx.fillStyle = st.skin;
    ctx.beginPath();
    ctx.ellipse(-22, -20, 6.5, 5.5, -0.3, 0, Math.PI * 2);
    ctx.ellipse(22, -20, 6.5, 5.5, 0.3, 0, Math.PI * 2);
    ctx.fill();

    // Bag handles
    ctx.strokeStyle = isRedBag ? 'rgba(235, 58, 50, 0.82)' : 'rgba(235, 245, 255, 0.72)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-22, -20);
    ctx.quadraticCurveTo(-24, -4, -18, 2);
    ctx.moveTo(22, -20);
    ctx.quadraticCurveTo(24, -4, 18, 2);
    ctx.stroke();

    // Open Plastic Bag Body (Translucent sheen + crinkle lines!)
    ctx.beginPath();
    ctx.moveTo(-22, -16);
    ctx.quadraticCurveTo(0, -10, 22, -16);
    ctx.lineTo(26, 16);
    ctx.quadraticCurveTo(0, 23, -26, 16);
    ctx.closePath();

    const bagGrad = ctx.createLinearGradient(-24, -16, 24, 18);
    if (isRedBag) {
      bagGrad.addColorStop(0, 'rgba(235, 55, 48, 0.62)');
      bagGrad.addColorStop(0.5, 'rgba(255, 110, 95, 0.45)');
      bagGrad.addColorStop(1, 'rgba(180, 26, 22, 0.68)');
    } else {
      bagGrad.addColorStop(0, 'rgba(235, 244, 255, 0.46)');
      bagGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.25)');
      bagGrad.addColorStop(1, 'rgba(195, 212, 230, 0.48)');
    }
    ctx.fillStyle = bagGrad;
    ctx.fill();
    ctx.strokeStyle = isRedBag ? 'rgba(255, 150, 140, 0.72)' : 'rgba(255, 255, 255, 0.68)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // If bag just received the wrapped Roujiamo, visibly show the paper bundle inside!
    if (c.bagFilled && textures.wrapperSprite) {
      ctx.save();
      ctx.globalAlpha = 0.85;
      ctx.drawImage(textures.wrapperSprite, -16, -12, 32, 32);
      ctx.restore();
    }

    // Plastic bag glossy specular crinkle lines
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

  _drawOrderBubble(ctx, L, customer, state) {
    const { w, streetH } = L;
    const order = customer.order;

    const bw = Math.min(w * 0.57, 242);
    const bh = Math.min(streetH * 0.60, 118);
    const bx = Math.min(w - bw - 8, Math.max(w * 0.41, customer.visualX * w + 30));
    const by = Math.max(46, streetH * 0.21);

    ctx.save();
    // Drop shadow
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 4;

    // Warm cream parchment speech bubble
    ctx.fillStyle = 'rgba(255, 248, 234, 0.96)';
    ctx.strokeStyle = '#c88d3a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 12);
    ctx.fill();
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Pointer tail toward front customer
    ctx.fillStyle = 'rgba(255, 248, 234, 0.96)';
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + bh * 0.42);
    ctx.lineTo(bx - 10, by + bh * 0.54);
    ctx.lineTo(bx + 2, by + bh * 0.64);
    ctx.closePath();
    ctx.fill();

    // Header: Meat Name + Extra badge + Price & Payment Type
    const meat = MEAT_BY_ID[order.meatId];
    ctx.fillStyle = '#5e1a0f';
    ctx.font = '800 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const titleStr = order.extraMeat ? `${meat.name} (2x!)` : meat.name;
    ctx.fillText(titleStr, bx + 9, by + 7);

    // Price pill top-right
    ctx.fillStyle = '#1b6e35';
    ctx.font = '800 11px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`¥${order.price} ${order.isQR ? '📱' : '💵'}`, bx + bw - 8, by + 7);

    // Ingredient chips with crisp colored dot indicators (zero emoji width/overlap issues!)
    const addedSet = new Set(state.prep.ingredients);
    let chipX = bx + 8;
    let chipY = by + 26;
    const maxChipRight = bx + bw - 8;

    ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    for (const id of order.required) {
      const ing = INGREDIENT_BY_ID[id];
      if (!ing) continue;
      const done = addedSet.has(id);
      const label = ing.short;
      const textW = ctx.measureText(label).width;
      const chipW = textW + 20;
      if (chipX + chipW > maxChipRight) {
        chipX = bx + 8;
        chipY += 19;
      }
      ctx.fillStyle = done ? 'rgba(46, 158, 72, 0.22)' : 'rgba(180, 92, 34, 0.13)';
      ctx.strokeStyle = done ? '#2e9e48' : 'rgba(160, 82, 32, 0.36)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(chipX, chipY, chipW, 16, 8);
      ctx.fill();
      ctx.stroke();

      // Colored indicator dot or green checkmark
      if (done) {
        ctx.fillStyle = '#1d8338';
        ctx.font = '900 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✓', chipX + 7.5, chipY + 8.5);
      } else {
        ctx.fillStyle = ing.color;
        ctx.beginPath();
        ctx.arc(chipX + 7.5, chipY + 8, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = done ? '#1a6b2d' : '#4a2112';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, chipX + 14, chipY + 8.5);
      chipX += chipW + 4;
    }

    // Explicit exclusion warning ("Tanpa ...")
    if (order.excluded) {
      const exIng = INGREDIENT_BY_ID[order.excluded];
      const exLabel = `✕ Tanpa ${exIng.short}`;
      const exY = Math.min(by + bh - 23, chipY + 20);
      ctx.fillStyle = '#b91c1c';
      ctx.font = '800 10.5px -apple-system, sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText(exLabel, bx + 9, exY);
    }

    // Patience Progress Bar at bottom of speech bubble
    const pRatio = Math.max(0, Math.min(1, customer.patience / customer.maxPatience));
    const barX = bx + 8;
    const barY = by + bh - 9;
    const barW = bw - 16;
    ctx.fillStyle = 'rgba(60, 30, 15, 0.16)';
    ctx.beginPath();
    ctx.roundRect(barX, barY, barW, 5, 3);
    ctx.fill();

    ctx.fillStyle = pRatio > 0.5 ? '#2ecc71' : pRatio > 0.25 ? '#f39c12' : '#e74c3c';
    ctx.beginPath();
    ctx.roundRect(barX, barY, Math.max(3, barW * pRatio), 5, 3);
    ctx.fill();

    ctx.restore();
  }

  // ==================== ZONE 2: STAINLESS STEEL CONDIMENT COUNTER ====================
  _drawStainlessCounter(ctx, L, state) {
    const { w, counterTop, trayZoneH, trays } = L;

    // Perspective metallic stainless steel cart deck
    ctx.save();
    if (textures.stainlessCanvas) {
      const pat = ctx.createPattern(textures.stainlessCanvas, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, counterTop, w, trayZoneH);
    } else {
      ctx.fillStyle = '#9aa2aa';
      ctx.fillRect(0, counterTop, w, trayZoneH);
    }

    // 3D depth shading & warm overhead halogen specular strip
    const shade = ctx.createLinearGradient(0, counterTop, 0, counterTop + trayZoneH);
    shade.addColorStop(0, 'rgba(30, 18, 12, 0.58)');
    shade.addColorStop(0.08, 'rgba(255, 224, 170, 0.22)');
    shade.addColorStop(0.88, 'rgba(25, 28, 32, 0.25)');
    shade.addColorStop(1, 'rgba(12, 8, 6, 0.65)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, counterTop, w, trayZoneH);

    // Shiny top sneeze-guard chrome rail separating street & food trays
    const railGrad = ctx.createLinearGradient(0, counterTop - 2, 0, counterTop + 7);
    railGrad.addColorStop(0, '#eef4f8');
    railGrad.addColorStop(0.5, '#8c96a0');
    railGrad.addColorStop(1, '#3b4046');
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, counterTop - 2, w, 8);

    const front = state.getFrontCustomer();
    const reqSet = new Set(front ? front.order.required : []);
    const addedSet = new Set(state.prep.ingredients);

    // Draw all 10 stainless gastronorm basins (5 veggies + 5 sauces/spices)
    for (const t of trays) {
      const isWanted = reqSet.has(t.id) && !addedSet.has(t.id);
      const isDone = addedSet.has(t.id);
      const stockAmt = state.save.stock[t.stockKey] || 0;

      // Recessed stainless pan outer lip
      ctx.save();
      ctx.fillStyle = '#2d3338';
      ctx.beginPath();
      ctx.roundRect(t.x - 1, t.y - 1, t.w + 2, t.h + 2, 8);
      ctx.fill();

      // Brushed metal bevel rim
      const rim = ctx.createLinearGradient(t.x, t.y, t.x, t.y + t.h);
      rim.addColorStop(0, '#eef4f8');
      rim.addColorStop(0.5, '#a8b2bc');
      rim.addColorStop(1, '#58616b');
      ctx.fillStyle = rim;
      ctx.beginPath();
      ctx.roundRect(t.x, t.y, t.w, t.h, 7);
      ctx.fill();

      // Inner deep stainless cavity
      const pad = 3.2;
      const ix = t.x + pad;
      const iy = t.y + pad;
      const iw = t.w - pad * 2;
      const ih = t.h - pad * 2 - 11;

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(ix, iy, iw, ih, 5);
      ctx.clip();

      ctx.fillStyle = '#3a4046';
      ctx.fillRect(ix, iy, iw, ih);

      if (stockAmt > 0) {
        this._drawTrayContents(ctx, t, ix, iy, iw, ih);
      } else {
        ctx.fillStyle = 'rgba(255,90,90,0.6)';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('HABIS', ix + iw / 2, iy + ih / 2);
      }

      // Inner top shadow for recessed realism
      const innerShadow = ctx.createLinearGradient(0, iy, 0, iy + 8);
      innerShadow.addColorStop(0, 'rgba(0,0,0,0.42)');
      innerShadow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = innerShadow;
      ctx.fillRect(ix, iy, iw, 8);
      ctx.restore();

      // Subtle golden glow when requested by active customer
      if (isWanted) {
        const pulse = 0.55 + Math.sin(this.time * 6) * 0.35;
        ctx.strokeStyle = `rgba(255, 220, 90, ${pulse})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.roundRect(t.x - 0.5, t.y - 0.5, t.w + 1, t.h + 1, 7.5);
        ctx.stroke();
      } else if (isDone) {
        ctx.strokeStyle = 'rgba(92, 224, 120, 0.9)';
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.roundRect(t.x, t.y, t.w, t.h, 7);
        ctx.stroke();
      }

      // Crisp bottom label strip on tray rim
      ctx.fillStyle = 'rgba(22, 12, 9, 0.86)';
      ctx.beginPath();
      ctx.roundRect(t.x + 2, t.y + t.h - 13, t.w - 4, 11.5, 3.5);
      ctx.fill();

      ctx.fillStyle = isDone ? '#80f59b' : isWanted ? '#ffe082' : '#f7ead6';
      ctx.font = `700 ${Math.max(8.5, Math.min(10, t.w * 0.145))}px -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isDone ? `✓${t.short}` : t.short, t.cx, t.y + t.h - 7);
      ctx.restore();
    }

    ctx.restore();
  }

  // Paint authentic realistic textures inside each stainless condiment basin
  _drawTrayContents(ctx, t, x, y, w, h) {
    if (t.kind === 'liquid') {
      // Rich glossy broth (Lu Shui) or fiery Chili Oil with floating chili flakes & metal ladle!
      const grad = ctx.createRadialGradient(x + w * 0.4, y + h * 0.4, 3, x + w * 0.5, y + h * 0.5, w * 0.7);
      grad.addColorStop(0, t.accent);
      grad.addColorStop(0.65, t.color);
      grad.addColorStop(1, '#260804');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      if (t.id === 'chili_oil') {
        // Chili flakes & sesame specks floating in red oil
        for (let i = 0; i < 16; i++) {
          const fx = x + ((i * 29) % Math.max(10, Math.floor(w - 6))) + 3;
          const fy = y + ((i * 19) % Math.max(8, Math.floor(h - 6))) + 3;
          ctx.fillStyle = i % 3 === 0 ? '#ffd88a' : '#7a0905';
          ctx.fillRect(fx, fy, 2.6, 2);
        }
      } else {
        // Oil sheen rings on braised meat broth (Lu Shui)
        ctx.strokeStyle = 'rgba(255, 200, 120, 0.32)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(x + w * 0.35, y + h * 0.52, w * 0.18, h * 0.22, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Glossy specular liquid highlight
      ctx.fillStyle = 'rgba(255, 240, 215, 0.32)';
      ctx.beginPath();
      ctx.ellipse(x + w * 0.32, y + h * 0.28, w * 0.22, h * 0.12, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // Small stainless ladle handle resting in corner
      ctx.strokeStyle = '#d8e1e8';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.55, y + h * 0.55);
      ctx.lineTo(x + w * 0.92, y + h * 0.12);
      ctx.stroke();
    } else if (t.kind === 'powder') {
      // Mounded spice powder (Cumin / Mala / Toasted Sesame)
      const grad = ctx.createRadialGradient(x + w * 0.5, y + h * 0.52, 2, x + w * 0.5, y + h * 0.52, w * 0.65);
      grad.addColorStop(0, t.accent);
      grad.addColorStop(0.7, t.color);
      grad.addColorStop(1, '#3b2412');
      ctx.fillStyle = grad;
      ctx.fillRect(x, y, w, h);

      // Fine granular texture
      for (let i = 0; i < 26; i++) {
        const gx = x + ((i * 37 + 7) % Math.max(8, Math.floor(w - 4))) + 2;
        const gy = y + ((i * 23 + 5) % Math.max(8, Math.floor(h - 4))) + 2;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,220,0.45)' : 'rgba(50,18,6,0.35)';
        ctx.fillRect(gx, gy, t.id === 'sesame' ? 2.4 : 1.7, 1.5);
      }
    } else {
      // Chopped Fresh Vegetables (Green Chili, Cilantro, Scallion, Crispy Garlic, Pickled Mustard)
      ctx.fillStyle = '#242920';
      ctx.fillRect(x, y, w, h);
      for (let i = 0; i < 24; i++) {
        const vx = x + 3 + ((i * 31 + 11) % Math.max(8, Math.floor(w - 6)));
        const vy = y + 3 + ((i * 17 + 9) % Math.max(8, Math.floor(h - 6)));
        ctx.fillStyle = i % 3 === 0 ? t.accent : t.color;
        if (t.id === 'scallion') {
          ctx.beginPath();
          ctx.arc(vx, vy, 3.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f2f7e4';
          ctx.beginPath();
          ctx.arc(vx, vy, 1.3, 0, Math.PI * 2);
          ctx.fill();
        } else if (t.id === 'cilantro') {
          ctx.beginPath();
          ctx.ellipse(vx, vy, 4.2, 2.5, (i % 5) * 0.6, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.save();
          ctx.translate(vx, vy);
          ctx.rotate((i % 6) * 0.5);
          ctx.fillRect(-3.4, -2.1, 6.8, 4.2);
          ctx.restore();
        }
      }
    }
  }

  // ==================== ZONE 3: MAIN COOKING & PREP WORKSPACE ====================
  _drawWorkspaceSurface(ctx, L) {
    const { w, workTop, workH } = L;

    ctx.save();
    if (textures.woodCounterCanvas) {
      const pat = ctx.createPattern(textures.woodCounterCanvas, 'repeat');
      ctx.fillStyle = pat;
      ctx.fillRect(0, workTop, w, workH);
    } else {
      ctx.fillStyle = '#2a180f';
      ctx.fillRect(0, workTop, w, workH);
    }

    // Warm overhead street-cart spotlight directly illuminating the butcher block & meat
    const spot = ctx.createRadialGradient(w * 0.48, workTop + workH * 0.34, 15, w * 0.48, workTop + workH * 0.42, w * 0.68);
    spot.addColorStop(0, 'rgba(255, 205, 130, 0.22)');
    spot.addColorStop(0.55, 'rgba(255, 165, 85, 0.06)');
    spot.addColorStop(1, 'rgba(0, 0, 0, 0.45)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, workTop, w, workH);

    // Metallic divider edge between front trays and main workspace
    ctx.fillStyle = '#6c747c';
    ctx.fillRect(0, workTop, w, 3);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(0, workTop, w, 1);
    ctx.restore();
  }

  // LEFT: Steaming Cast-Iron Meat Warmer / Skillet with Glossy Braised Meat Mound
  _drawMeatWarmer(ctx, L, state) {
    const { warmer, meatTabs } = L;
    const activeMeat = MEAT_BY_ID[state.activeMeatId] || MEAT_TYPES[0];
    const unlocked = state.save.unlockedMeats;

    ctx.save();

    // Meat variant selector tabs if player unlocked Beef / Chicken
    if (unlocked.length > 1) {
      for (const tab of meatTabs) {
        const isUnlocked = unlocked.includes(tab.id);
        if (!isUnlocked) continue;
        const active = tab.id === state.activeMeatId;
        const mObj = MEAT_BY_ID[tab.id];
        ctx.fillStyle = active ? '#b92b1e' : 'rgba(30, 16, 12, 0.85)';
        ctx.strokeStyle = active ? '#f5c156' : 'rgba(255,220,160,0.28)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(tab.x, tab.y, tab.w, tab.h, [6, 6, 0, 0]);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = active ? '#fff4d4' : '#c9b59d';
        ctx.font = '700 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(mObj.short, tab.x + tab.w / 2, tab.y + tab.h / 2);
      }
    }

    // Cast-iron / heavy stainless meat warmer housing with warm burner glow underneath
    const heatRatio = state.warmer.heat / 100;
    ctx.shadowColor = `rgba(255, 95, 25, ${0.22 + heatRatio * 0.35})`;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#1b1615';
    ctx.beginPath();
    ctx.roundRect(warmer.x, warmer.y, warmer.w, warmer.h, 13);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Thick brushed metallic lip
    const rimGrad = ctx.createLinearGradient(warmer.x, warmer.y, warmer.x + warmer.w, warmer.y + warmer.h);
    rimGrad.addColorStop(0, '#c6cfd6');
    rimGrad.addColorStop(0.5, '#6d757d');
    rimGrad.addColorStop(1, '#3b4046');
    ctx.strokeStyle = rimGrad;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(warmer.x + 1.5, warmer.y + 1.5, warmer.w - 3, warmer.h - 3, 12);
    ctx.stroke();

    // Inner dark braised broth pool (Lu Shui)
    const ix = warmer.x + 6;
    const iy = warmer.y + 6;
    const iw = warmer.w - 12;
    const ih = warmer.h - 24;

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(ix, iy, iw, ih, 8);
    ctx.clip();

    const broth = ctx.createRadialGradient(warmer.cx, iy + ih * 0.5, 6, warmer.cx, iy + ih * 0.5, iw * 0.85);
    broth.addColorStop(0, '#6b2810');
    broth.addColorStop(0.75, '#3b1307');
    broth.addColorStop(1, '#1d0904');
    ctx.fillStyle = broth;
    ctx.fillRect(ix, iy, iw, ih);

    // Glistening piled mound of hot braised meat chunks!
    const fillRatio = state.warmer.fill / 100;
    if (fillRatio > 0.04) {
      const moundH = ih * (0.28 + fillRatio * 0.62);
      const moundY = iy + ih - moundH * 0.48;
      const stirShift = Math.sin(state.warmer.stirAnim * Math.PI * 4) * 5;

      // Base juicy meat mound silhouette
      const mGrad = ctx.createRadialGradient(warmer.cx - 8 + stirShift, moundY - 12, 6, warmer.cx, moundY, iw * 0.65);
      mGrad.addColorStop(0, activeMeat.highlight);
      mGrad.addColorStop(0.58, activeMeat.color);
      mGrad.addColorStop(1, '#361108');
      ctx.fillStyle = mGrad;
      ctx.beginPath();
      ctx.ellipse(warmer.cx + stirShift, moundY, iw * 0.48, moundH * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();

      // Detailed glossy individual braised meat chunks + shimmering fat marbling
      const chunks = Math.max(5, Math.round(fillRatio * 24));
      for (let i = 0; i < chunks; i++) {
        const ang = (i * 2.39996);
        const rad = Math.sqrt(i / chunks) * 0.82;
        const cx = warmer.cx + stirShift + Math.cos(ang) * (iw * 0.4 * rad);
        const cy = moundY + Math.sin(ang) * (moundH * 0.42 * rad);
        const cr = 5.5 + (i % 4) * 2.2;

        ctx.fillStyle = i % 3 === 0 ? activeMeat.highlight : activeMeat.color;
        ctx.beginPath();
        ctx.ellipse(cx, cy, cr, cr * 0.72, ang, 0, Math.PI * 2);
        ctx.fill();

        // Tender fat & glossy oil specular highlight
        if (i % 2 === 0) {
          ctx.fillStyle = activeMeat.fatColor;
          ctx.globalAlpha = 0.42;
          ctx.beginPath();
          ctx.ellipse(cx - 1.5, cy - 1.5, cr * 0.42, cr * 0.25, ang, 0, Math.PI * 2);
          ctx.fill();
          ctx.globalAlpha = 1;
        }
        ctx.fillStyle = 'rgba(255, 240, 200, 0.48)';
        ctx.beginPath();
        ctx.arc(cx - 2, cy - 2, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = '#ff8a80';
      ctx.font = '800 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Isi Batch!', warmer.cx, iy + ih / 2);
    }

    // Subtle pulsing amber border if customer needs meat now
    if (state.prep.boardMeatPortions === 0 && state.prep.bunStage !== 'stuffed' && state.prep.bunStage !== 'wrapped') {
      const p = 0.35 + Math.sin(this.time * 5) * 0.25;
      ctx.strokeStyle = `rgba(255, 215, 110, ${p})`;
      ctx.lineWidth = 2;
      ctx.strokeRect(ix + 1, iy + 1, iw - 2, ih - 2);
    }
    ctx.restore();

    // Bottom status bar inside warmer rim: Heat + Fill level
    const barY = warmer.y + warmer.h - 14;
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.beginPath();
    ctx.roundRect(ix, barY, iw, 9, 4);
    ctx.fill();

    const hColor = heatRatio > 0.65 ? '#ff7043' : heatRatio > 0.4 ? '#ffca28' : '#64b5f6';
    ctx.fillStyle = hColor;
    ctx.beginPath();
    ctx.roundRect(ix, barY, Math.max(4, iw * heatRatio), 9, 4);
    ctx.fill();

    ctx.fillStyle = '#fff5e0';
    ctx.font = '800 8.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`🔥${Math.round(state.warmer.heat)}° • ${Math.round(state.warmer.fill)}%`, warmer.cx, barY + 4.8);

    // Compact Action Buttons right under Meat Warmer: "🔥 Aduk" & "+ Batch"
    this._drawMiniButton(ctx, warmer.stirBtn, '🔥 Aduk', state.warmer.heat < 60);
    this._drawMiniButton(ctx, warmer.refillBtn, `+Batch(${state.save.stock.meat})`, state.warmer.fill < 30);

    ctx.restore();
  }

  _drawMiniButton(ctx, rect, label, alertGlow = false) {
    ctx.save();
    ctx.fillStyle = alertGlow ? 'rgba(210, 62, 26, 0.92)' : 'rgba(42, 22, 15, 0.9)';
    ctx.strokeStyle = alertGlow ? '#ffd54f' : 'rgba(245, 193, 86, 0.4)';
    ctx.lineWidth = alertGlow ? 1.8 : 1.2;
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#fff3dc';
    ctx.font = '800 9.5px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 0.5);
    ctx.restore();
  }

  // CENTER TOP: Thick Chinese Butcher Block + Chopping Meat/Veggies + Idle Cleaver
  _drawButcherBlockAndFood(ctx, L, state, hands) {
    const { board } = L;
    const p = state.prep;

    ctx.save();
    // Draw detailed procedural wooden butcher block
    if (textures.butcherBlock) {
      const bw = board.w * 1.06;
      const bh = board.h * 1.04;
      ctx.drawImage(textures.butcherBlock, board.cx - bw / 2, board.cy - bh / 2, bw, bh);
    }

    // Draw meat & choppable veggies currently on the butcher block
    if (p.boardMeatPortions > 0 && p.boardMeatId) {
      const meat = MEAT_BY_ID[p.boardMeatId] || MEAT_TYPES[0];
      const fineness = Math.min(1, p.chopProgress / 100);
      const isExtra = p.boardMeatPortions >= 2;
      const spreadX = board.w * (isExtra ? 0.31 : 0.25) * (0.85 + fineness * 0.32);
      const spreadY = board.h * (isExtra ? 0.22 : 0.18) * (0.85 + fineness * 0.25);

      // Savory oil juice stain under meat pile
      ctx.fillStyle = 'rgba(85, 28, 8, 0.38)';
      ctx.beginPath();
      ctx.ellipse(board.cx, board.cy + 4, spreadX * 1.15, spreadY * 1.12, 0, 0, Math.PI * 2);
      ctx.fill();

      // Draw chunks -> transitions smoothly from chunky pieces to finely minced glistening la zhi rou!
      const pieceCount = Math.round(14 + fineness * 34) + (isExtra ? 12 : 0);
      const baseSize = (1 - fineness * 0.58) * (isExtra ? 9.5 : 8.2);
      for (let i = 0; i < pieceCount; i++) {
        const ang = i * 2.39996 + p.chopCount * 0.4;
        const dist = Math.sqrt(i / pieceCount);
        const mx = board.cx + Math.cos(ang) * spreadX * dist;
        const my = board.cy + Math.sin(ang) * spreadY * dist;
        const r = Math.max(2.3, baseSize * (0.65 + (i % 4) * 0.15));

        ctx.fillStyle = i % 4 === 0 ? meat.highlight : i % 5 === 0 ? meat.fatColor : meat.color;
        ctx.beginPath();
        ctx.ellipse(mx, my, r, r * 0.72, ang, 0, Math.PI * 2);
        ctx.fill();

        if (i % 3 === 0) {
          ctx.fillStyle = 'rgba(255, 240, 210, 0.38)';
          ctx.beginPath();
          ctx.arc(mx - 1, my - 1, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Draw any added veggies/spices mixed into the chopped meat!
      this._drawMixedIngredientsOverlay(ctx, board.cx, board.cy, spreadX, spreadY, p.ingredients);

      // Crisp Chopping Progress Ring & Prompt
      if (p.chopProgress < 100) {
        const rad = Math.min(board.w, board.h) * 0.36;
        ctx.strokeStyle = 'rgba(20, 10, 5, 0.55)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(board.cx, board.cy, rad, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = '#ffd54f';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(board.cx, board.cy, rad, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * p.chopProgress) / 100);
        ctx.stroke();

        ctx.fillStyle = 'rgba(20, 8, 4, 0.78)';
        ctx.beginPath();
        ctx.roundRect(board.cx - 46, board.y - 4, 92, 18, 9);
        ctx.fill();
        ctx.fillStyle = '#ffe082';
        ctx.font = '800 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`🔪 Ketuk! ${Math.round(p.chopProgress)}%`, board.cx, board.y + 5);
      } else {
        ctx.fillStyle = 'rgba(24, 98, 42, 0.9)';
        ctx.beginPath();
        ctx.roundRect(board.cx - 46, board.y - 4, 92, 18, 9);
        ctx.fill();
        ctx.fillStyle = '#c8ffd4';
        ctx.font = '800 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(isExtra ? '✓ Halus (2x!)' : '✓ Siap Isi!', board.cx, board.y + 5);
      }
    } else {
      // Resting rectangular Chinese Cleaver on edge of butcher block when idle
      if (hands.action !== 'chop' && hands.action !== 'stuffBun') {
        ctx.save();
        ctx.translate(board.cx + board.w * 0.22, board.cy - 4);
        ctx.rotate(0.42);
        ctx.fillStyle = 'rgba(0,0,0,0.32)';
        ctx.fillRect(-19, -11, 44, 24);
        // Steel blade
        const bg = ctx.createLinearGradient(-20, -14, 20, 12);
        bg.addColorStop(0, '#8d97a1');
        bg.addColorStop(0.6, '#d6dfe6');
        bg.addColorStop(1, '#ffffff');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.roundRect(-22, -14, 42, 23, 3);
        ctx.fill();
        ctx.strokeStyle = '#485058';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        // Wooden handle
        ctx.fillStyle = '#8b4e24';
        ctx.beginPath();
        ctx.roundRect(19, -6, 18, 8, 3);
        ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();
  }

  _drawMixedIngredientsOverlay(ctx, cx, cy, rx, ry, ingredientIds) {
    for (const id of ingredientIds) {
      const ing = INGREDIENT_BY_ID[id];
      if (!ing) continue;
      if (ing.kind === 'liquid') {
        ctx.fillStyle = id === 'chili_oil' ? 'rgba(235, 38, 18, 0.36)' : 'rgba(92, 32, 8, 0.34)';
        ctx.beginPath();
        ctx.ellipse(cx, cy, rx * 0.86, ry * 0.8, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        for (let i = 0; i < 8; i++) {
          const ang = i * 1.1 + id.length;
          const x = cx + Math.cos(ang) * rx * (0.28 + (i % 3) * 0.22);
          const y = cy + Math.sin(ang) * ry * (0.28 + (i % 3) * 0.22);
          ctx.fillStyle = i % 2 === 0 ? ing.accent : ing.color;
          ctx.beginPath();
          ctx.arc(x, y, ing.kind === 'powder' ? 1.8 : 3.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  // CENTER LOWER: Active Baiji Mo Flatbread Prep Spot (Whole -> Sliced -> Stuffed -> Wrapped!)
  _drawBunPrepSpot(ctx, L, state) {
    const { bunSpot } = L;
    const p = state.prep;

    ctx.save();
    // Clean parchment prep mat below butcher block
    ctx.fillStyle = 'rgba(255, 240, 212, 0.08)';
    ctx.strokeStyle = 'rgba(245, 193, 86, 0.28)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.roundRect(bunSpot.x + 6, bunSpot.y + 4, bunSpot.w - 12, bunSpot.h - 10, 12);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);

    if (p.bunStage === 'none') {
      ctx.fillStyle = 'rgba(255, 232, 192, 0.55)';
      ctx.font = '700 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Ketuk Panggangan Roti →', bunSpot.cx, bunSpot.cy);
      ctx.restore();
      return;
    }

    if (p.bunStage === 'delivering') {
      // Hand is carrying the wrapped bun up into customer's bag
      ctx.restore();
      return;
    }

    const bunW = Math.min(bunSpot.w * 0.78, 118);
    const bunH = bunW * 0.76;

    if (p.bunStage === 'whole') {
      if (textures.bunWhole) {
        ctx.drawImage(textures.bunWhole, bunSpot.cx - bunW / 2, bunSpot.cy - bunH / 2, bunW, bunH);
      }
      // Animated dashed slice guide line across middle of crispy bun
      const pulse = 0.55 + Math.sin(this.time * 7) * 0.35;
      ctx.strokeStyle = `rgba(255, 242, 150, ${pulse})`;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([6, 4]);
      ctx.beginPath();
      ctx.moveTo(bunSpot.cx - bunW * 0.44, bunSpot.cy + 2);
      ctx.lineTo(bunSpot.cx + bunW * 0.44, bunSpot.cy + 2);
      ctx.stroke();
      ctx.setLineDash([]);

      this._drawSpotBadge(ctx, bunSpot.cx, bunSpot.y + bunSpot.h - 12, '🔪 Ketuk/Geser: Belah Roti', '#ffe082');
    } else if (p.bunStage === 'sliced') {
      if (textures.bunSliced) {
        ctx.drawImage(textures.bunSliced, bunSpot.cx - bunW / 2, bunSpot.cy - bunH / 2, bunW, bunH);
      }
      const readyToStuff = p.boardMeatPortions > 0 && p.chopProgress >= 55;
      this._drawSpotBadge(
        ctx,
        bunSpot.cx,
        bunSpot.y + bunSpot.h - 12,
        readyToStuff ? '👇 Ketuk Roti: Isi Daging!' : 'Terbelah • Siapkan Daging',
        readyToStuff ? '#80f59b' : '#f5d7a8'
      );
    } else if (p.bunStage === 'stuffed') {
      // Mouthwatering stuffed Roujiamo with meat & colorful toppings overflowing the sliced pocket!
      if (textures.bunSliced) {
        ctx.drawImage(textures.bunSliced, bunSpot.cx - bunW / 2, bunSpot.cy - bunH / 2 - 2, bunW, bunH);
      }
      const meat = MEAT_BY_ID[p.stuffedMeatId] || MEAT_TYPES[0];
      ctx.save();
      ctx.fillStyle = meat.color;
      ctx.beginPath();
      ctx.ellipse(bunSpot.cx, bunSpot.cy + bunH * 0.08, bunW * 0.36, bunH * 0.19, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = meat.highlight;
      ctx.beginPath();
      ctx.ellipse(bunSpot.cx - 4, bunSpot.cy + bunH * 0.06, bunW * 0.25, bunH * 0.12, 0, 0, Math.PI * 2);
      ctx.fill();
      this._drawMixedIngredientsOverlay(ctx, bunSpot.cx, bunSpot.cy + bunH * 0.08, bunW * 0.32, bunH * 0.14, p.ingredients);
      ctx.restore();

      this._drawSpotBadge(ctx, bunSpot.cx, bunSpot.y + bunSpot.h - 12, '📜 Ketuk Kertas Bungkus →', '#ffe082');
    } else if (p.bunStage === 'wrapped') {
      // Finished Roujiamo tucked snugly into red-stamped kraft street-food paper sleeve!
      const pulse = Math.sin(this.time * 6) * 3;
      if (textures.bunWhole && textures.wrapperSprite) {
        ctx.drawImage(textures.bunWhole, bunSpot.cx - bunW * 0.42, bunSpot.cy - bunH * 0.56 + pulse, bunW * 0.84, bunH * 0.72);
        ctx.drawImage(textures.wrapperSprite, bunSpot.cx - bunW * 0.44, bunSpot.cy - bunH * 0.26 + pulse, bunW * 0.88, bunH * 0.96);
      }
      this._drawSpotBadge(ctx, bunSpot.cx, bunSpot.y + bunSpot.h - 12, '🛍️ Geser/Ketuk ke Kantong ↑', '#88f79f');
    }

    ctx.restore();
  }

  _drawSpotBadge(ctx, cx, y, text, color) {
    ctx.save();
    ctx.font = '800 9.5px -apple-system, sans-serif';
    const tw = ctx.measureText(text).width + 14;
    ctx.fillStyle = 'rgba(20, 9, 6, 0.86)';
    ctx.strokeStyle = 'rgba(245, 193, 86, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.roundRect(cx - tw / 2, y - 9, tw, 18, 9);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, cx, y + 0.5);
    ctx.restore();
  }

  // RIGHT TOP: Glowing Baiji Mo Flatbread Griddle / Warmer
  _drawBaijiMoGrill(ctx, L, state) {
    const { grill } = L;
    ctx.save();

    // Warm glowing coal hearth beneath iron griddle
    ctx.shadowColor = 'rgba(255, 105, 30, 0.35)';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#241714';
    ctx.beginPath();
    ctx.roundRect(grill.x, grill.y, grill.w, grill.h, 11);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Iron griddle top plate
    const plate = ctx.createLinearGradient(grill.x, grill.y, grill.x + grill.w, grill.y + grill.h);
    plate.addColorStop(0, '#46413e');
    plate.addColorStop(0.5, '#2b2725');
    plate.addColorStop(1, '#1c1817');
    ctx.fillStyle = plate;
    ctx.strokeStyle = '#9aa3ac';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(grill.x + 2, grill.y + 2, grill.w - 4, grill.h - 4, 9);
    ctx.fill();
    ctx.stroke();

    // Glowing ember vent slits along bottom edge
    ctx.fillStyle = `rgba(255, 110, 30, ${0.55 + Math.sin(this.time * 4) * 0.2})`;
    ctx.fillRect(grill.x + 12, grill.y + grill.h - 7, grill.w - 24, 3);

    // Draw stacked golden-brown toasted Baiji Mo buns ready on the griddle
    const count = Math.min(state.grill.readyBuns, state.save.stock.buns);
    const bunSize = Math.min(grill.w * 0.52, grill.h * 0.52);
    const spots = [
      [-0.22, -0.14],
      [0.22, -0.14],
      [-0.18, 0.16],
      [0.20, 0.16]
    ];
    for (let i = 0; i < count; i++) {
      const [ox, oy] = spots[i];
      if (textures.bunWhole) {
        ctx.drawImage(
          textures.bunWhole,
          grill.cx + ox * grill.w - bunSize / 2,
          grill.cy + oy * grill.h - bunSize * 0.44,
          bunSize,
          bunSize * 0.78
        );
      }
    }

    if (count === 0) {
      ctx.fillStyle = '#ff9c80';
      ctx.font = '800 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(state.save.stock.buns > 0 ? 'Memanggang...' : 'Roti Habis!', grill.cx, grill.cy);
    }

    // Highlight pulse when player needs a bun
    if (state.prep.bunStage === 'none' && count > 0) {
      const a = 0.45 + Math.sin(this.time * 6) * 0.35;
      ctx.strokeStyle = `rgba(255, 224, 100, ${a})`;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.roundRect(grill.x, grill.y, grill.w, grill.h, 11);
      ctx.stroke();
    }

    // Label & bun stock counter (with custom golden bun dot so no missing emoji glyph on any OS)
    ctx.fillStyle = 'rgba(20, 9, 6, 0.84)';
    ctx.beginPath();
    ctx.roundRect(grill.x + 4, grill.y + 4, grill.w - 8, 15, 5);
    ctx.fill();
    ctx.fillStyle = '#e6a852';
    ctx.beginPath();
    ctx.ellipse(grill.x + 13, grill.y + 11.5, 4.5, 3.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffe0a3';
    ctx.font = '800 9px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`Roti (${state.save.stock.buns})`, grill.cx + 4, grill.y + 11.5);

    ctx.restore();
  }

  // RIGHT MIDDLE: 3 Unlockable Premium Add-Ins (Telur Kecap, Tahu Bumbu, Keju Leleh)
  _drawExtraAddinsRail(ctx, L, state) {
    const front = state.getFrontCustomer();
    const reqSet = new Set(front ? front.order.required : []);
    const addedSet = new Set(state.prep.ingredients);

    for (const slot of L.extraSlots) {
      const unlocked = state.save.unlockedExtras.includes(slot.id);
      const isWanted = unlocked && reqSet.has(slot.id) && !addedSet.has(slot.id);
      const isDone = addedSet.has(slot.id);

      ctx.save();
      ctx.fillStyle = unlocked ? '#485058' : 'rgba(28, 16, 12, 0.72)';
      ctx.strokeStyle = isWanted ? '#ffd54f' : isDone ? '#69e083' : 'rgba(200, 180, 150, 0.3)';
      ctx.lineWidth = isWanted ? 2 : 1.2;
      ctx.beginPath();
      ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 7);
      ctx.fill();
      ctx.stroke();

      if (unlocked) {
        // Mini stainless cup content
        ctx.fillStyle = slot.color;
        ctx.beginPath();
        ctx.roundRect(slot.x + 3, slot.y + 3, slot.w - 6, slot.h - 15, 4);
        ctx.fill();

        // Specific appetizing visual
        if (slot.id === 'soy_egg') {
          ctx.fillStyle = '#f8ecd4';
          ctx.beginPath();
          ctx.ellipse(slot.cx, slot.y + slot.h * 0.36, 7, 5, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#f39c12';
          ctx.beginPath();
          ctx.arc(slot.cx, slot.y + slot.h * 0.36, 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (slot.id === 'spiced_tofu') {
          ctx.fillStyle = '#cfa06b';
          ctx.fillRect(slot.cx - 6, slot.y + 7, 6, 6);
          ctx.fillRect(slot.cx + 1, slot.y + 10, 6, 6);
        } else {
          ctx.fillStyle = '#ffe159';
          ctx.beginPath();
          ctx.roundRect(slot.cx - 7, slot.y + 7, 14, 10, 3);
          ctx.fill();
        }

        ctx.fillStyle = isDone ? '#80f59b' : '#fff0d4';
        ctx.font = '800 8px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(slot.short, slot.cx, slot.y + slot.h - 6.5);
      } else {
        ctx.fillStyle = 'rgba(255, 224, 170, 0.45)';
        ctx.font = '700 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🔒', slot.cx, slot.cy - 4);
        ctx.font = '700 7.5px sans-serif';
        ctx.fillText(slot.short, slot.cx, slot.y + slot.h - 6.5);
      }
      ctx.restore();
    }
  }

  // RIGHT BOTTOM: Stack of Street-Food Oil-Proof Paper Wrappers
  _drawWrapperStack(ctx, L, state) {
    const { wrapper } = L;
    const needWrap = state.prep.bunStage === 'stuffed';

    ctx.save();
    ctx.fillStyle = 'rgba(24, 12, 8, 0.72)';
    ctx.strokeStyle = needWrap ? '#ffd54f' : 'rgba(245, 193, 86, 0.28)';
    ctx.lineWidth = needWrap ? 2.4 : 1.2;
    ctx.beginPath();
    ctx.roundRect(wrapper.x, wrapper.y, wrapper.w, wrapper.h, 10);
    ctx.fill();
    ctx.stroke();

    // Stacked kraft paper sheets with red Chinese stamp
    if (textures.wrapperSprite && state.save.stock.wrappers > 0) {
      const sw = Math.min(wrapper.w * 0.78, wrapper.h * 0.78);
      const sh = sw * 1.02;
      for (let i = 2; i >= 0; i--) {
        ctx.drawImage(
          textures.wrapperSprite,
          wrapper.cx - sw / 2 + i * 2,
          wrapper.cy - sh / 2 - 4 - i * 2,
          sw,
          sh
        );
      }
    } else {
      ctx.fillStyle = '#ff8a80';
      ctx.font = '800 10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('Habis!', wrapper.cx, wrapper.cy);
    }

    ctx.fillStyle = 'rgba(20, 9, 6, 0.85)';
    ctx.beginPath();
    ctx.roundRect(wrapper.x + 4, wrapper.y + wrapper.h - 17, wrapper.w - 8, 14, 5);
    ctx.fill();
    ctx.fillStyle = needWrap ? '#ffe082' : '#f5dfc0';
    ctx.font = '800 8.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`📜 Bungkus (${state.save.stock.wrappers})`, wrapper.cx, wrapper.y + wrapper.h - 10);
    ctx.restore();
  }

  _drawTrashButton(ctx, L, state) {
    const { trashBtn } = L;
    const hasSomething = state.prep.bunStage !== 'none' || state.prep.boardMeatPortions > 0;
    ctx.save();
    ctx.globalAlpha = hasSomething ? 0.92 : 0.42;
    ctx.fillStyle = 'rgba(60, 18, 16, 0.85)';
    ctx.strokeStyle = 'rgba(255, 120, 110, 0.45)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.roundRect(trashBtn.x, trashBtn.y, trashBtn.w, trashBtn.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffc2bd';
    ctx.font = '700 9.5px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🗑️ Buang Racikan', trashBtn.x + trashBtn.w / 2, trashBtn.y + trashBtn.h / 2 + 0.5);
    ctx.restore();
  }

  // Contextual bottom hint bar so gameplay flow is effortless on mobile
  _drawStepGuidePill(ctx, L, state) {
    if (state.mode !== 'playing') return;
    const p = state.prep;
    const front = state.getFrontCustomer();
    let tip = 'Menunggu pelanggan pasar malam...';

    if (front) {
      if (p.bunStage === 'wrapped') {
        tip = '5. Serahkan bungkusan ke kantong plastik pelanggan! ↑';
      } else if (p.bunStage === 'stuffed') {
        tip = '4. Ketuk Kertas Bungkus (kanan bawah) untuk membungkus';
      } else if (p.bunStage === 'none') {
        tip = '1. Ketuk Panggangan Roti (kanan atas) untuk ambil Baiji Mo';
      } else if (p.bunStage === 'whole') {
        tip = '1. Ketuk / geser roti di tengah untuk membelah dua';
      } else if (p.boardMeatPortions === 0) {
        tip = `2. Ketuk Pemanas Daging (kiri) ${front.order.extraMeat ? '2x untuk Ekstra!' : 'untuk ambil daging'}`;
      } else if (p.chopProgress < 85) {
        tip = '2. Ketuk talenan berulang (tok-tok!) & tambah sayur/bumbu';
      } else {
        tip = '3. Tambah bumbu sesuai pesanan → Ketuk Roti untuk mengisi!';
      }
    }

    ctx.save();
    const pillW = Math.min(L.w - 20, 360);
    const pillH = 24;
    const px = (L.w - pillW) / 2;
    const py = L.h - pillH - 6;

    ctx.fillStyle = 'rgba(18, 8, 5, 0.84)';
    ctx.strokeStyle = 'rgba(245, 193, 86, 0.42)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(px, py, pillW, pillH, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#ffe7b3';
    ctx.font = '700 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(tip, L.w / 2, py + pillH / 2 + 0.5);
    ctx.restore();
  }
}
