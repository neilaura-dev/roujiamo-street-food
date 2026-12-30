// Realistic Pixel-Shaded Food & Street-Cart Sprite Engine v5
// Renders genuine multi-layered photographic-style food sprites once at startup into offscreen canvases
// using FBM value-noise surface relief, directional normal-lit shading, Maillard char pores,
// fibrous beef/chicken textures, pearlescent squid rings, crispy fried tofu, glossy scrambled egg,
// authentic local Indonesian condiment basins, stuffed Roujiamo, and oil-kissed packed paper sleeves!

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// Fast 2D deterministic hash & smooth value noise for organic food relief (bread crust pores, meat grain, fried tofu skin)
function hash2(ix, iy, seed) {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263) + Math.imul(seed, 1442695041);
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function smoothNoise(x, y, seed) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy, seed);
  const b = hash2(ix + 1, iy, seed);
  const c = hash2(ix, iy + 1, seed);
  const d = hash2(ix + 1, iy + 1, seed);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x, y, seed, octaves = 3) {
  let v = 0;
  let amp = 0.55;
  let freq = 1;
  let norm = 0;
  for (let i = 0; i < octaves; i++) {
    v += smoothNoise(x * freq, y * freq, seed + i * 31) * amp;
    norm += amp;
    amp *= 0.5;
    freq *= 2.05;
  }
  return v / norm;
}

class SpriteManager {
  constructor() {
    this.ready = false;
    this.images = {};
    this.proc = {};
  }

  init() {
    if (this.ready) return;
    this.ready = true;

    // Imported real assets from The Driver 2
    this._loadImage('rxking', './img/kendaraan/rxking.webp');
    this._loadImage('ruko_indo', './img/lingkungan/ruko_indo.png');
    this._loadImage('ruko_modern', './img/lingkungan/ruko_indo_modern.png');

    // REAL PHOTOREALISTIC TRANSPARENT FOOD SPRITES (Studio food photography cutouts!)
    const realFoodSprites = [
      'bunWhole', 'bunSliced', 'bunStuffed', 'packedRoujiamo',
      'beefChunks', 'chickenChunks', 'mixedMinced', 'tray_cumi',
      'tray_telur', 'tray_tahu',
      'basin_cabai_rawit', 'basin_daun_bawang', 'basin_bawang_goreng',
      'basin_acar_timun', 'basin_sambal_cabai', 'basin_kecap_kaldu',
      // AUTHENTIC PHOTOREALISTIC MARTABAK TELOR SPRITES (v26!)
      'martabakDoughBowl', 'martabakOpen', 'martabakPale', 'martabakGolden',
      'martabakCut', 'martabakBoxOpen', 'martabakBoxClosed', 'martabakCup'
    ];
    for (const key of realFoodSprites) {
      this._loadImage(key, `./img/sprites/${key}.png`);
    }

    // Surfaces & Props
    this.proc.stainless = this._makeStainless(256, 256);
    this.proc.zincPlate = this._makeHotZincPlate(480, 290);
    this.proc.qrisStand = this._makeQrisDanaStand(120, 155);
    this.proc.bottles = this._makeOilKecapBottles(120, 130, false);
    this.proc.bottlesPro = this._makeOilKecapBottles(120, 130, true);
    this.proc.tissueCloth = this._makeTissueAndCloth(120, 95, false);
    this.proc.tissuePro = this._makeTissueAndCloth(120, 95, true);
    this.proc.lpgMelon = this._makeLpgCylinder(110, 145, false);
    this.proc.lpgBright = this._makeLpgCylinder(110, 145, true);

    // REALISTIC FOOD SPRITES: Breads, Stuffed, Packed
    this.proc.bunWhole = this._makeBumpMappedBun(220, 170, false);
    this.proc.bunSliced = this._makeBumpMappedBun(220, 170, true);
    this.proc.wrapper = this._makeRealisticKraftWrapper(180, 190);
    this.proc.packedRoujiamo = this._makePackedRoujiamo(220, 220);

    // REALISTIC MAIN PROTEINS: Beef (Sapi), Chicken (Ayam), Mixed Minced!
    this.proc.beefChunks = this._makeRealisticMeatMound(240, 180, 'beef', false);
    this.proc.beefMinced = this._makeRealisticMeatMound(240, 180, 'beef', true);
    this.proc.chickenChunks = this._makeRealisticMeatMound(240, 180, 'chicken', false);
    this.proc.chickenMinced = this._makeRealisticMeatMound(240, 180, 'chicken', true);
    this.proc.mixedMinced = this._makeRealisticMeatMound(240, 180, 'mixed', true);

    // REALISTIC ADD-IN TRAYS: Telur Ayam, Cumi Cincin Segar, Tahu Goreng/Bacem!
    this.proc.tray_telur = this._makeEggTray(110, 86);
    this.proc.tray_cumi = this._makeSquidTray(110, 86);
    this.proc.tray_tahu = this._makeTahuTray(110, 86);

    // REALISTIC 10 INDONESIAN BASIN SPRITES (Every single ingredient looks real!)
    this.proc.basin_cabai_rawit = this._makeBasinChili(112, 76);
    this.proc.basin_daun_bawang = this._makeBasinScallion(112, 76);
    this.proc.basin_seledri = this._makeBasinCelery(112, 76);
    this.proc.basin_bawang_goreng = this._makeBasinFriedShallot(112, 76);
    this.proc.basin_acar_timun = this._makeBasinAcar(112, 76);
    this.proc.basin_kecap_kaldu = this._makeBasinLiquid(112, 76, 'kecap');
    this.proc.basin_sambal_cabai = this._makeBasinLiquid(112, 76, 'sambal');
    this.proc.basin_bawang_putih = this._makeBasinSpice(112, 76, '#e2ca94', '#fff2cf', '#9c7c42', 51);
    this.proc.basin_lada_rempah = this._makeBasinSpice(112, 76, '#7a634b', '#d4c3ad', '#2b2118', 59);
    this.proc.basin_kaldu_bubuk = this._makeBasinSpice(112, 76, '#e5c16a', '#fff4c2', '#a87d28', 67);
  }

  _loadImage(key, src) {
    if (this.images[key] || this._loading?.has(key)) return;
    if (!this._loading) this._loading = new Set();
    this._loading.add(key);
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => { this.images[key] = img; };
    img.onerror = () => {};
    img.src = src;
  }

  // Lazy-load any of the 26 world scenery sprites (buildings, mountains, seasonal trees) on demand!
  getScenery(name) {
    if (!name) return null;
    const key = `scenery_${name}`;
    if (!this.images[key]) {
      this._loadImage(key, `./img/lingkungan/${name}.png`);
    }
    return this.images[key] || null;
  }

  get(key) {
    return this.images[key] || this.proc[key] || null;
  }

  // ==================== BUMP-MAPPED PIXEL-SHADED TOASTED FLATBREAD ====================
  _makeBumpMappedBun(w, h, sliced) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const cx = w / 2;
    const cy = h * 0.54;
    const rx = w * 0.42;
    const ry = h * 0.34;

    // Grounded contact shadow
    const sh = ctx.createRadialGradient(cx, cy + 14, rx * 0.15, cx, cy + 14, rx * 1.08);
    sh.addColorStop(0, 'rgba(14, 6, 2, 0.52)');
    sh.addColorStop(1, 'rgba(14, 6, 2, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 14, rx * 1.06, ry * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();

    // Baked lower half
    const low = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy + 14);
    low.addColorStop(0, '#7c4014');
    low.addColorStop(0.5, '#c27a30');
    low.addColorStop(1, '#68340e');
    ctx.fillStyle = low;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 9, rx, ry * 0.94, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sliced open steaming soft white crumb pocket!
    if (sliced) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, rx * 0.96, ry * 0.86, 0, 0.04, Math.PI - 0.04);
      ctx.fillStyle = '#f8eedb';
      ctx.fill();
      ctx.strokeStyle = '#ba8240';
      ctx.lineWidth = 2;
      ctx.stroke();

      const r = seededRand(88);
      for (let i = 0; i < 65; i++) {
        const px = cx + (r() - 0.5) * rx * 1.6;
        const py = cy + 6 + r() * (ry * 0.65);
        ctx.fillStyle = r() > 0.5 ? 'rgba(148, 102, 48, 0.28)' : 'rgba(255,255,255,0.45)';
        ctx.beginPath();
        ctx.arc(px, py, 0.9 + r() * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
      const cav = ctx.createRadialGradient(cx, cy + 7, 5, cx, cy + 7, rx * 0.8);
      cav.addColorStop(0, '#361c09');
      cav.addColorStop(1, '#6b3e19');
      ctx.fillStyle = cav;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 7, rx * 0.80, ry * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Pixel-level bump-mapped golden toasted bread dome!
    const topY = sliced ? cy - 6 : cy - 1;
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const lx = -0.45, ly = -0.55, lz = 0.70; // Warm overhead-left directional light

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const nx = (x - cx) / rx;
        const ny = (y - topY) / ry;
        const r2 = nx * nx + ny * ny;
        if (r2 > 1.0) continue;

        const rDist = Math.sqrt(r2);
        const domeZ = Math.sqrt(Math.max(0.001, 1 - r2));

        // Multi-scale FBM bread blister & pore heightfield
        const n1 = fbm(x * 0.055, y * 0.055, 71, 3);
        const n2 = fbm(x * 0.16, y * 0.16, 137, 2);
        const nDx = fbm((x + 1.2) * 0.08, y * 0.08, 71, 2) - n1;
        const nDy = fbm(x * 0.08, (y + 1.2) * 0.08, 71, 2) - n1;

        // Perturbed 3D surface normal
        let vx = nx * 0.75 + nDx * 1.4;
        let vy = ny * 0.75 + nDy * 1.4;
        let vz = domeZ;
        const vLen = Math.hypot(vx, vy, vz);
        vx /= vLen; vy /= vLen; vz /= vLen;

        const diff = Math.max(0.18, vx * lx + vy * ly + vz * lz);
        const spec = Math.pow(Math.max(0, vz * 0.85 - nx * 0.3 - ny * 0.35), 9) * 0.24;

        // Maillard griddle char blisters concentrated in classic toasted rings!
        const ringBand = Math.exp(-Math.pow((rDist - 0.68) * 5.2, 2)) + 0.7 * Math.exp(-Math.pow((rDist - 0.32) * 5.8, 2));
        const charFactor = Math.max(0, Math.min(1, (n1 - 0.48) * 2.8 * (0.45 + ringBand * 1.15)));
        const flourDust = Math.max(0, (0.42 - n2) * 0.55) * (1 - charFactor);

        // Warm golden toasted bread base RGB -> dark toasted brown char RGB
        let R = 236 * (1 - charFactor) + 92 * charFactor;
        let G = 178 * (1 - charFactor) + 46 * charFactor;
        let B = 102 * (1 - charFactor) + 18 * charFactor;

        // Light flour dusting & edge browning
        const edgeDark = 1 - Math.pow(rDist, 2.8) * 0.34;
        R = (R + flourDust * 52) * diff * edgeDark + spec * 255;
        G = (G + flourDust * 46) * diff * edgeDark + spec * 238;
        B = (B + flourDust * 36) * diff * edgeDark + spec * 195;

        // Soft anti-aliased edge
        const edgeAlpha = rDist > 0.96 ? Math.max(0, (1 - rDist) / 0.04) : 1;
        const idx = (y * w + x) * 4;
        d[idx] = Math.min(255, Math.max(0, Math.round(R * edgeAlpha + d[idx] * (1 - edgeAlpha))));
        d[idx + 1] = Math.min(255, Math.max(0, Math.round(G * edgeAlpha + d[idx + 1] * (1 - edgeAlpha))));
        d[idx + 2] = Math.min(255, Math.max(0, Math.round(B * edgeAlpha + d[idx + 2] * (1 - edgeAlpha))));
        d[idx + 3] = Math.min(255, Math.round(d[idx + 3] * (1 - edgeAlpha) + 255 * edgeAlpha));
      }
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }

  // ==================== REALISTIC PACKED ROUJIAMO (SUDAH DIKEMAS) ====================
  _makePackedRoujiamo(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const bun = this.proc.bunSliced || this._makeBumpMappedBun(220, 170, true);
    const meat = this.proc.beefMinced || this._makeRealisticMeatMound(240, 180, 'beef', true);
    const wrap = this.proc.wrapper || this._makeRealisticKraftWrapper(180, 190);

    // Top half of overflowing stuffed flatbread peeking out of the paper sleeve!
    ctx.drawImage(bun, w * 0.10, h * 0.04, w * 0.80, h * 0.62);
    ctx.drawImage(meat, w * 0.18, h * 0.25, w * 0.64, h * 0.34);

    // Visible colorful toppings peeking out right at the sleeve rim (chili, scallion, scrambled egg, squid!)
    const r = seededRand(901);
    for (let i = 0; i < 16; i++) {
      const tx = w * (0.26 + r() * 0.48);
      const ty = h * (0.34 + r() * 0.14);
      const kind = i % 4;
      ctx.fillStyle = kind === 0 ? '#22c55e' : kind === 1 ? '#ef4444' : kind === 2 ? '#fde047' : '#fef3c7';
      ctx.beginPath();
      ctx.ellipse(tx, ty, 4.5, 3, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Crisp greaseproof street-food paper sleeve wrapping lower 65%!
    ctx.drawImage(wrap, w * 0.09, h * 0.30, w * 0.82, h * 0.68);
    return c;
  }

  _makeRealisticKraftWrapper(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(612);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.14);
    ctx.lineTo(w * 0.88, h * 0.14);
    ctx.lineTo(w * 0.80, h * 0.92);
    ctx.quadraticCurveTo(w * 0.5, h * 0.98, w * 0.20, h * 0.92);
    ctx.closePath();

    const pGrad = ctx.createLinearGradient(0, h * 0.14, w, h * 0.95);
    pGrad.addColorStop(0, '#f3e3c6');
    pGrad.addColorStop(0.5, '#e2c79d');
    pGrad.addColorStop(1, '#c4a06d');
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.clip();

    // Subtle paper fiber noise & authentic warm oil-soak translucency near center-top!
    for (let i = 0; i < 220; i++) {
      ctx.fillStyle = rand() > 0.5 ? 'rgba(130, 92, 48, 0.08)' : 'rgba(255, 250, 238, 0.10)';
      ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 3, 1);
    }
    const oilSpot = ctx.createRadialGradient(w * 0.52, h * 0.32, 4, w * 0.52, h * 0.36, w * 0.34);
    oilSpot.addColorStop(0, 'rgba(148, 92, 34, 0.22)');
    oilSpot.addColorStop(1, 'rgba(148, 92, 34, 0)');
    ctx.fillStyle = oilSpot;
    ctx.fillRect(0, 0, w, h);

    // Side crease folds
    ctx.strokeStyle = 'rgba(110, 74, 34, 0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(w * 0.25, h * 0.14);
    ctx.lineTo(w * 0.30, h * 0.94);
    ctx.moveTo(w * 0.75, h * 0.14);
    ctx.lineTo(w * 0.70, h * 0.94);
    ctx.stroke();

    // Clean Indonesian street-food emblem stamp
    ctx.strokeStyle = 'rgba(178, 34, 26, 0.85)';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(w * 0.20, h * 0.42, w * 0.60, h * 0.32);
    ctx.fillStyle = 'rgba(178, 34, 26, 0.88)';
    ctx.font = '900 14px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MARTABAK', w * 0.5, h * 0.53);
    ctx.font = '800 10px -apple-system, sans-serif';
    ctx.fillText('TELOR INDO', w * 0.5, h * 0.65);
    ctx.restore();

    ctx.beginPath();
    ctx.moveTo(w * 0.12, h * 0.14);
    ctx.lineTo(w * 0.88, h * 0.14);
    ctx.lineTo(w * 0.80, h * 0.92);
    ctx.quadraticCurveTo(w * 0.5, h * 0.98, w * 0.20, h * 0.92);
    ctx.closePath();
    ctx.strokeStyle = '#8f6c3e';
    ctx.lineWidth = 2;
    ctx.stroke();
    return c;
  }

  // ==================== REALISTIC GLAZED BEEF / CHICKEN / MIXED MEAT MOUNDS ====================
  _makeRealisticMeatMound(w, h, kind, minced) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand((kind === 'beef' ? 100 : kind === 'chicken' ? 200 : 300) + (minced ? 50 : 0));
    const cx = w / 2;
    const cy = h * 0.54;
    const rx = w * 0.42;
    const ry = h * 0.34;

    // Glossy savory oil puddle
    const oil = ctx.createRadialGradient(cx, cy + 8, rx * 0.15, cx, cy + 8, rx * 1.12);
    oil.addColorStop(0, kind === 'chicken' ? 'rgba(140, 72, 16, 0.55)' : 'rgba(68, 20, 6, 0.65)');
    oil.addColorStop(0.7, 'rgba(115, 42, 12, 0.24)');
    oil.addColorStop(1, 'rgba(115, 42, 12, 0)');
    ctx.fillStyle = oil;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, rx * 1.12, ry * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();

    // Organic mound shadow & base
    const baseG = ctx.createRadialGradient(cx - 10, cy - 12, 8, cx, cy, rx);
    if (kind === 'chicken') {
      baseG.addColorStop(0, '#c77a32');
      baseG.addColorStop(0.6, '#8c4716');
      baseG.addColorStop(1, '#4a2108');
    } else {
      baseG.addColorStop(0, '#8f3314');
      baseG.addColorStop(0.6, '#521a09');
      baseG.addColorStop(1, '#260a03');
    }
    ctx.fillStyle = baseG;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.92, ry * 0.86, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hundreds of shaded organic meat fibers & glossy sauce highlights!
    const count = minced ? 290 : 85;
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.60);
      const px = cx + Math.cos(ang) * rx * 0.86 * d;
      const py = cy + Math.sin(ang) * ry * 0.82 * d - (1 - d) * 11;
      const sz = minced ? (2.8 + rand() * 4.8) : (7.8 + rand() * 10.5);
      const rot = rand() * Math.PI;

      // Ambient occlusion shadow under each piece
      ctx.fillStyle = 'rgba(22, 6, 2, 0.48)';
      ctx.beginPath();
      ctx.ellipse(px + 1.4, py + 2.0, sz, sz * 0.64, rot, 0, Math.PI * 2);
      ctx.fill();

      const useChicken = kind === 'chicken' || (kind === 'mixed' && rand() > 0.48);
      const sr = rand();
      let col;
      if (useChicken) {
        col = sr < 0.25 ? '#f0c486' : sr < 0.60 ? '#c97830' : sr < 0.86 ? '#994d18' : '#6b2f0b';
      } else {
        col = sr < 0.15 ? '#e4bc90' : sr < 0.46 ? '#a33e19' : sr < 0.80 ? '#6e230e' : '#421206';
      }

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(px, py, sz, sz * (minced ? 0.58 : 0.72), rot, 0, Math.PI * 2);
      ctx.fill();

      // Fibrous muscle strands
      if (rand() > 0.45) {
        ctx.strokeStyle = useChicken ? 'rgba(255, 232, 190, 0.32)' : 'rgba(232, 158, 96, 0.28)';
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(px - sz * 0.48, py - 0.6);
        ctx.lineTo(px + sz * 0.48, py + 0.6);
        ctx.stroke();
      }

      // Glossy oil Fresnel glint
      if (rand() > 0.55) {
        ctx.fillStyle = 'rgba(255, 246, 222, 0.72)';
        ctx.beginPath();
        ctx.ellipse(px - sz * 0.24, py - sz * 0.22, Math.max(1.0, sz * 0.22), Math.max(0.7, sz * 0.13), rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    return c;
  }

  // ==================== REALISTIC ADD-IN TRAYS: TELUR, CUMI CINCIN, TAHU ====================
  _makeEggTray(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#332820';
    ctx.fillRect(0, 0, w, h);

    // 3 realistic shaded brown Indonesian chicken eggs + 1 cracked sunny yolk & fluffy egg!
    const eggs = [[w * 0.24, h * 0.46], [w * 0.52, h * 0.36], [w * 0.78, h * 0.48]];
    eggs.forEach(([ex, ey], i) => {
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(ex + 2, ey + 4, 14, 17, i * 0.2 - 0.2, 0, Math.PI * 2);
      ctx.fill();

      const g = ctx.createRadialGradient(ex - 5, ey - 6, 2, ex, ey, 19);
      g.addColorStop(0, '#f5d7b0');
      g.addColorStop(0.45, '#cb8b53');
      g.addColorStop(0.85, '#8f5226');
      g.addColorStop(1, '#592e12');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 13.5, 17, i * 0.2 - 0.2, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = 'rgba(255,250,240,0.55)';
      ctx.beginPath();
      ctx.ellipse(ex - 4, ey - 6, 3.2, 5.2, -0.3, 0, Math.PI * 2);
      ctx.fill();
    });
    return c;
  }

  _makeSquidTray(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(711);
    ctx.fillStyle = '#232830';
    ctx.fillRect(0, 0, w, h);

    // Realistic pearlescent Indonesian sliced squid rings (Cumi Cincin Segar) with purple-pink skin flecks!
    for (let i = 0; i < 11; i++) {
      const sx = 16 + r() * (w - 32);
      const sy = 14 + r() * (h - 28);
      const rad = 10 + r() * 5.5;
      const rot = r() * Math.PI;

      // Shadow
      ctx.strokeStyle = 'rgba(0,0,0,0.45)';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.ellipse(sx + 1.5, sy + 2.5, rad, rad * 0.74, rot, 0, Math.PI * 2);
      ctx.stroke();

      // Pearlescent glossy squid ring flesh
      ctx.strokeStyle = '#f6efe6';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rad, rad * 0.74, rot, 0, Math.PI * 2);
      ctx.stroke();

      // Subtle pinkish-purple outer squid membrane edge
      ctx.strokeStyle = 'rgba(176, 86, 110, 0.58)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(sx, sy, rad + 2.4, rad * 0.74 + 2.0, rot, 0, Math.PI * 2);
      ctx.stroke();

      // Wet specular highlight on squid ring
      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.ellipse(sx - 1.5, sy - 1.5, rad * 0.85, rad * 0.62, rot, Math.PI * 1.1, Math.PI * 1.7);
      ctx.stroke();
    }
    return c;
  }

  _makeTahuTray(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(722);
    ctx.fillStyle = '#2b2016';
    ctx.fillRect(0, 0, w, h);

    // Realistic Indonesian fried golden-brown diced tofu cubes (Tahu Goreng / Bacem Potong Dadu!)
    for (let i = 0; i < 12; i++) {
      const tx = 14 + r() * (w - 28);
      const ty = 14 + r() * (h - 28);
      const sz = 13 + r() * 6;
      const rot = r() * 1.2;

      ctx.save();
      ctx.translate(tx, ty);
      ctx.rotate(rot);
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.roundRect(-sz / 2 + 2, -sz / 2 + 3, sz, sz * 0.88, 3);
      ctx.fill();

      // Crispy fried golden-brown tofu skin
      const g = ctx.createLinearGradient(-sz / 2, -sz / 2, sz / 2, sz / 2);
      g.addColorStop(0, '#e3a857');
      g.addColorStop(0.55, '#b87128');
      g.addColorStop(1, '#784112');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.roundRect(-sz / 2, -sz / 2, sz, sz * 0.88, 3);
      ctx.fill();

      // Soft creamy-white cut interior face on half the cubes!
      if (i % 2 === 0) {
        ctx.fillStyle = '#f8f0dc';
        ctx.beginPath();
        ctx.roundRect(-sz * 0.36, -sz * 0.32, sz * 0.72, sz * 0.60, 2);
        ctx.fill();
      }
      ctx.fillStyle = 'rgba(255,244,210,0.42)';
      ctx.fillRect(-sz * 0.38, -sz * 0.38, sz * 0.32, 2.2);
      ctx.restore();
    }
    return c;
  }

  // ==================== 10 REALISTIC LOCAL INDONESIAN BASIN SPRITES ====================
  _makeBasinChili(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(801);
    ctx.fillStyle = '#1b2618';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const x = 6 + r() * (w - 12);
      const y = 6 + r() * (h - 12);
      const isRed = r() < 0.42;
      const rad = 4.2 + r() * 3.0;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath(); ctx.ellipse(x + 1, y + 1.5, rad, rad * 0.78, r() * 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = isRed ? '#dc2626' : '#2ea83b';
      ctx.beginPath(); ctx.ellipse(x, y, rad, rad * 0.78, r() * 3, 0, Math.PI * 2); ctx.fill();
      // Pale inner core + tiny yellow chili seeds!
      ctx.fillStyle = isRed ? '#fca5a5' : '#bbf7d0';
      ctx.beginPath(); ctx.arc(x, y, rad * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.fillRect(x - 1, y - 1, 1.4, 1.4);
      ctx.fillRect(x + 0.8, y + 0.4, 1.3, 1.3);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.beginPath(); ctx.arc(x - rad * 0.35, y - rad * 0.3, 1.1, 0, Math.PI * 2); ctx.fill();
    }
    return c;
  }

  _makeBasinScallion(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(802);
    ctx.fillStyle = '#1c2b1a';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 48; i++) {
      const x = 6 + r() * (w - 12);
      const y = 6 + r() * (h - 12);
      const rad = 4 + r() * 2.8;
      ctx.strokeStyle = r() > 0.25 ? '#4ade80' : '#f0fdf4';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(x, y, rad, rad * 0.72, r() * 3, 0, Math.PI * 2);
      ctx.stroke();
    }
    return c;
  }

  _makeBasinCelery(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(803);
    ctx.fillStyle = '#142615';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 65; i++) {
      const x = 5 + r() * (w - 10);
      const y = 5 + r() * (h - 10);
      ctx.fillStyle = r() > 0.4 ? '#228b38' : '#4ade80';
      ctx.beginPath();
      ctx.ellipse(x, y, 4.5 + r() * 3.5, 2.2 + r() * 1.8, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    return c;
  }

  _makeBasinFriedShallot(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(804);
    ctx.fillStyle = '#3d220b';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 72; i++) {
      const x = 5 + r() * (w - 10);
      const y = 5 + r() * (h - 10);
      ctx.strokeStyle = r() > 0.35 ? '#d98a2b' : (r() > 0.5 ? '#facc6b' : '#8a4612');
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      const a = r() * 6;
      ctx.arc(x, y, 4.5 + r() * 3, a, a + 1.8);
      ctx.stroke();
    }
    return c;
  }

  _makeBasinAcar(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(805);
    ctx.fillStyle = '#384226';
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 42; i++) {
      const x = 6 + r() * (w - 12);
      const y = 6 + r() * (h - 12);
      const isCarrot = r() < 0.44;
      const sz = 6 + r() * 4;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(r() * 3);
      ctx.fillStyle = isCarrot ? '#f97316' : '#a3e635';
      ctx.beginPath();
      ctx.roundRect(-sz / 2, -sz / 2, sz, sz * 0.85, 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.fillRect(-sz * 0.35, -sz * 0.35, sz * 0.35, 1.5);
      ctx.restore();
    }
    return c;
  }

  _makeBasinLiquid(w, h, kind) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(kind === 'sambal' ? 810 : 811);
    const g = ctx.createRadialGradient(w * 0.42, h * 0.42, 4, w * 0.5, h * 0.5, w * 0.68);
    if (kind === 'sambal') {
      g.addColorStop(0, '#ff4d1c');
      g.addColorStop(0.55, '#c4180c');
      g.addColorStop(1, '#5c0804');
    } else {
      g.addColorStop(0, '#6e2d10');
      g.addColorStop(0.55, '#331206');
      g.addColorStop(1, '#140602');
    }
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    if (kind === 'sambal') {
      for (let i = 0; i < 38; i++) {
        ctx.fillStyle = r() > 0.35 ? '#7f0a06' : '#fde047';
        ctx.fillRect(6 + r() * (w - 12), 6 + r() * (h - 12), 2.8, 2.2);
      }
    } else {
      for (let i = 0; i < 6; i++) {
        ctx.strokeStyle = 'rgba(255, 210, 140, 0.25)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.ellipse(16 + r() * (w - 32), 14 + r() * (h - 28), 6 + r() * 7, 4 + r() * 4, 0.2, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    // Glossy liquid reflection & stainless ladle handle
    ctx.fillStyle = 'rgba(255, 245, 224, 0.35)';
    ctx.beginPath();
    ctx.ellipse(w * 0.32, h * 0.28, w * 0.22, h * 0.12, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#dce4ec';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(w * 0.55, h * 0.58);
    ctx.lineTo(w * 0.94, h * 0.10);
    ctx.stroke();
    return c;
  }

  _makeBasinSpice(w, h, mid, hi, dark, seed) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const r = seededRand(seed);
    const g = ctx.createRadialGradient(w * 0.5, h * 0.5, 4, w * 0.5, h * 0.5, w * 0.65);
    g.addColorStop(0, hi);
    g.addColorStop(0.65, mid);
    g.addColorStop(1, dark);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 95; i++) {
      ctx.fillStyle = r() > 0.5 ? hi : dark;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(r() * w, r() * h, 1.8, 1.8);
    }
    ctx.globalAlpha = 1;
    return c;
  }

  // ==================== CART SURFACES & UPGRADABLE PROPS ====================
  _makeStainless(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(101);
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, '#969ea6');
    g.addColorStop(0.28, '#cfd6dc');
    g.addColorStop(0.55, '#868e96');
    g.addColorStop(0.82, '#bcc4cb');
    g.addColorStop(1, '#757d85');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y++) {
      const a = 0.025 + rand() * 0.055;
      ctx.fillStyle = rand() > 0.5 ? `rgba(255,255,255,${a})` : `rgba(18,22,26,${a})`;
      ctx.fillRect(0, y, w, 1);
    }
    return c;
  }

  _makeHotZincPlate(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(202);
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#858d95');
    base.addColorStop(0.24, '#bdc6cf');
    base.addColorStop(0.50, '#939ca5');
    base.addColorStop(0.78, '#c5ced7');
    base.addColorStop(1, '#727a82');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 360; i++) {
      const y = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(18,22,26,0.06)';
      ctx.fillRect(0, y, w, 1);
    }
    const p1 = ctx.createRadialGradient(w * 0.39, h * 0.48, 12, w * 0.39, h * 0.48, w * 0.34);
    p1.addColorStop(0, 'rgba(110, 48, 12, 0.48)');
    p1.addColorStop(0.48, 'rgba(155, 86, 26, 0.25)');
    p1.addColorStop(1, 'rgba(155, 86, 26, 0)');
    ctx.fillStyle = p1;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 120; i++) {
      const mx = w * 0.14 + rand() * (w * 0.52);
      const my = h * 0.16 + rand() * (h * 0.62);
      const len = 7 + rand() * 22;
      const ang = (rand() - 0.5) * 1.1;
      ctx.strokeStyle = rand() > 0.35 ? 'rgba(38, 28, 20, 0.24)' : 'rgba(255, 248, 232, 0.16)';
      ctx.lineWidth = 0.8 + rand() * 0.7;
      ctx.beginPath();
      ctx.moveTo(mx - Math.cos(ang) * len * 0.5, my - Math.sin(ang) * len * 0.5);
      ctx.lineTo(mx + Math.cos(ang) * len * 0.5, my + Math.sin(ang) * len * 0.5);
      ctx.stroke();
    }
    return c;
  }

  _makeQrisDanaStand(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(888);
    ctx.fillStyle = '#0c4a8a';
    ctx.beginPath(); ctx.roundRect(w * 0.12, h * 0.84, w * 0.76, h * 0.12, 5); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.roundRect(w * 0.14, h * 0.08, w * 0.72, h * 0.78, 8); ctx.fill(); ctx.stroke();
    const hdr = ctx.createLinearGradient(0, h * 0.08, w, h * 0.28);
    hdr.addColorStop(0, '#108ee9'); hdr.addColorStop(1, '#0264c8');
    ctx.fillStyle = hdr;
    ctx.beginPath(); ctx.roundRect(w * 0.15, h * 0.09, w * 0.70, h * 0.21, [7, 7, 0, 0]); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px -apple-system, sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('DANA', w * 0.5, h * 0.19);
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 11px -apple-system, sans-serif';
    ctx.fillText('QRIS', w * 0.5, h * 0.35);
    const qx = w * 0.25, qy = h * 0.41, qs = w * 0.50, cells = 9, cs = qs / cells;
    ctx.fillStyle = '#0f172a';
    for (let r = 0; r < cells; r++) {
      for (let col = 0; col < cells; col++) {
        const isCorner = (r < 3 && col < 3) || (r < 3 && col >= cells - 3) || (r >= cells - 3 && col < 3);
        if (isCorner || rand() > 0.45) ctx.fillRect(qx + col * cs, qy + r * cs, cs - 0.5, cs - 0.5);
      }
    }
    return c;
  }

  _makeOilKecapBottles(w, h, upgraded) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    if (upgraded) {
      // Upgraded stainless bottle caddy rack!
      ctx.fillStyle = '#94a3b8';
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(w * 0.06, h * 0.62, w * 0.88, h * 0.34, 6); ctx.fill(); ctx.stroke();
    }
    const ox = w * 0.30;
    const og = ctx.createLinearGradient(ox - 16, 0, ox + 16, 0);
    og.addColorStop(0, '#b45309'); og.addColorStop(0.45, '#fbbf24'); og.addColorStop(1, '#78350f');
    ctx.fillStyle = og;
    ctx.beginPath(); ctx.roundRect(ox - 16, h * 0.34, 32, h * 0.56, 8); ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.moveTo(ox - 10, h * 0.34); ctx.lineTo(ox - 2, h * 0.10); ctx.lineTo(ox + 2, h * 0.10); ctx.lineTo(ox + 10, h * 0.34); ctx.closePath(); ctx.fill();
    const kx = w * 0.72;
    const kg = ctx.createLinearGradient(kx - 15, 0, kx + 15, 0);
    kg.addColorStop(0, '#140905'); kg.addColorStop(0.45, '#451a08'); kg.addColorStop(1, '#120704');
    ctx.fillStyle = kg;
    ctx.beginPath(); ctx.roundRect(kx - 15, h * 0.32, 30, h * 0.58, 7); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(kx - 15, h * 0.50, 30, h * 0.22);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(kx - 11, h * 0.56, 22, 8);
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.roundRect(kx - 7, h * 0.10, 14, 9, 2); ctx.fill();
    return c;
  }

  _makeTissueAndCloth(w, h, upgraded) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    if (upgraded) {
      // Upgraded glass kerupuk jar + wooden tissue box!
      ctx.fillStyle = 'rgba(235, 246, 255, 0.38)';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(w * 0.08, h * 0.12, w * 0.44, h * 0.76, 8); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fde68a';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath(); ctx.arc(w * 0.22 + (i % 2) * 14, h * 0.42 + Math.floor(i / 2) * 14, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#dc2626';
      ctx.beginPath(); ctx.roundRect(w * 0.12, h * 0.06, w * 0.36, 10, 3); ctx.fill();
    } else {
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.roundRect(w * 0.08, h * 0.34, w * 0.48, h * 0.54, 6); ctx.fill();
      ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
      for (let x = w * 0.12; x < w * 0.54; x += 12) ctx.fillRect(x, h * 0.34, 4, h * 0.54);
      for (let y = h * 0.40; y < h * 0.86; y += 12) ctx.fillRect(w * 0.08, y, w * 0.48, 3.5);
    }
    ctx.fillStyle = upgraded ? '#92400e' : '#e2e8f0';
    ctx.strokeStyle = upgraded ? '#f59e0b' : '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(w * 0.58, h * 0.24, w * 0.34, h * 0.64, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.moveTo(w * 0.64, h * 0.26); ctx.quadraticCurveTo(w * 0.74, h * 0.04, w * 0.86, h * 0.24); ctx.closePath(); ctx.fill();
    return c;
  }

  _makeLpgCylinder(w, h, brightGas) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const cx = w / 2;
    ctx.strokeStyle = brightGas ? '#f472b6' : '#4ade80';
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(cx, h * 0.24, w * 0.21, Math.PI * 0.9, Math.PI * 2.1); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath(); ctx.roundRect(cx - 10, h * 0.15, 20, 14, 3); ctx.fill();
    const g = ctx.createLinearGradient(w * 0.15, 0, w * 0.85, 0);
    if (brightGas) {
      g.addColorStop(0, '#831843'); g.addColorStop(0.45, '#f472b6'); g.addColorStop(1, '#500724');
    } else {
      g.addColorStop(0, '#14532d'); g.addColorStop(0.45, '#4ade80'); g.addColorStop(1, '#052e16');
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.roundRect(w * 0.16, h * 0.26, w * 0.68, h * 0.64, 24); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w * 0.18, h * 0.37, w * 0.64, 7);
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.roundRect(w * 0.28, h * 0.32, 9, h * 0.50, 4); ctx.fill();
    return c;
  }
}

export const sprites = new SpriteManager();
