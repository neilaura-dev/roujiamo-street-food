// High-Craft Hybrid Sprite & Texture Manager v4
// - Loads real imported assets from The Driver 2 (rxking.webp, ruko_indo.png, ruko_indo_modern.png)
// - Auto-loads optional photorealistic .webp overrides from ./img/sprites/<key>.webp if present
// - Generates hyper-detailed multi-layered organic high-DPI food & street-cart prop bitmaps as crisp instant sprites!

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

class SpriteManager {
  constructor() {
    this.ready = false;
    this.images = {}; // Real loaded Image elements (rxking, ruko1, ruko2, optional webp overrides)
    this.proc = {};   // Pre-rendered high-DPI organic food & prop canvases
  }

  init() {
    if (this.ready) return;
    this.ready = true;

    // 1. Load real sprites copied from The Driver 2
    this._loadImage('rxking', './img/kendaraan/rxking.webp');
    this._loadImage('ruko_indo', './img/lingkungan/ruko_indo.png');
    this._loadImage('ruko_modern', './img/lingkungan/ruko_indo_modern.png');

    // 2. Build ultra-detailed painterly high-DPI offscreen sprites for food & cart props
    this.proc.stainless = this._makeStainless(256, 256);
    this.proc.zincPlate = this._makeHotZincPlate(480, 290);
    this.proc.bunWhole = this._makePhotorealBun(240, 185, false);
    this.proc.bunSliced = this._makePhotorealBun(240, 185, true);
    this.proc.wrapper = this._makeWrapper(180, 190);
    this.proc.meatChunks = this._makeMeatMound(240, 180, false);
    this.proc.meatMinced = this._makeMeatMound(240, 180, true);
    this.proc.qrisStand = this._makeQrisDanaStand(120, 155);
    this.proc.bottles = this._makeOilKecapBottles(110, 125);
    this.proc.tissueCloth = this._makeTissueAndCloth(120, 90);
    this.proc.lpgMelon = this._makeLpgCylinder(110, 145, false);
    this.proc.lpgBright = this._makeLpgCylinder(110, 145, true);
  }

  _loadImage(key, src) {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      this.images[key] = img;
    };
    img.onerror = () => {};
    img.src = src;
  }

  get(key) {
    return this.images[key] || this.proc[key] || null;
  }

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

  // Ultra-detailed seasoned Hot Aluminum/Zinc Griddle Plate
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

    // Fine directional brushed aluminum grain
    for (let i = 0; i < 360; i++) {
      const y = rand() * h;
      ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(18,22,26,0.06)';
      ctx.fillRect(0, y, w, 1);
    }

    // Authentic golden-brown caramelized oil & heat seasoning patina over burner zones
    const p1 = ctx.createRadialGradient(w * 0.39, h * 0.48, 12, w * 0.39, h * 0.48, w * 0.34);
    p1.addColorStop(0, 'rgba(110, 48, 12, 0.48)');
    p1.addColorStop(0.48, 'rgba(155, 86, 26, 0.25)');
    p1.addColorStop(1, 'rgba(155, 86, 26, 0)');
    ctx.fillStyle = p1;
    ctx.fillRect(0, 0, w, h);

    const p2 = ctx.createRadialGradient(w * 0.80, h * 0.36, 10, w * 0.80, h * 0.36, w * 0.22);
    p2.addColorStop(0, 'rgba(138, 78, 24, 0.32)');
    p2.addColorStop(1, 'rgba(138, 78, 24, 0)');
    ctx.fillStyle = p2;
    ctx.fillRect(0, 0, w, h);

    // Realistic cleaver score marks & metallic sheen scratches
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

    // Corner rivets
    [[12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12], [w * 0.5, 10], [w * 0.5, h - 10]].forEach(([rx, ry]) => {
      ctx.fillStyle = '#4e565e';
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.beginPath();
      ctx.arc(rx - 0.8, ry - 0.8, 1.2, 0, Math.PI * 2);
      ctx.fill();
    });

    return c;
  }

  // Hyper-Detailed Golden Crispy Toasted Flatbread (Baiji Mo / Roti Panggang)
  _makePhotorealBun(w, h, sliced) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(sliced ? 309 : 303);
    const cx = w / 2;
    const cy = h * 0.53;
    const rx = w * 0.42;
    const ry = h * 0.35;

    // Grounded soft warm shadow
    const sh = ctx.createRadialGradient(cx, cy + 16, rx * 0.2, cx, cy + 16, rx * 1.05);
    sh.addColorStop(0, 'rgba(18, 8, 2, 0.46)');
    sh.addColorStop(1, 'rgba(18, 8, 2, 0)');
    ctx.fillStyle = sh;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, rx * 1.04, ry * 0.92, 0, 0, Math.PI * 2);
    ctx.fill();

    // Lower golden baked edge
    const lowGrad = ctx.createLinearGradient(cx - rx, cy, cx + rx, cy + 14);
    lowGrad.addColorStop(0, '#8d4c18');
    lowGrad.addColorStop(0.5, '#c27b32');
    lowGrad.addColorStop(1, '#753b10');
    ctx.fillStyle = lowGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 9, rx, ry * 0.95, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sliced open fluffy crumb pocket
    if (sliced) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 5, rx * 0.96, ry * 0.88, 0, 0.05, Math.PI - 0.05);
      ctx.fillStyle = '#f8ecd4';
      ctx.fill();
      ctx.strokeStyle = '#c48d4a';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      // Crumb pore texture
      for (let i = 0; i < 36; i++) {
        const px = cx + (rand() - 0.5) * rx * 1.5;
        const py = cy + 6 + rand() * (ry * 0.65);
        ctx.fillStyle = 'rgba(155, 108, 52, 0.24)';
        ctx.beginPath();
        ctx.arc(px, py, 1 + rand() * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Warm shadowed inner pocket ready for juicy filling
      const cav = ctx.createRadialGradient(cx, cy + 7, 6, cx, cy + 7, rx * 0.8);
      cav.addColorStop(0, '#3a1f0b');
      cav.addColorStop(1, '#6e421d');
      ctx.fillStyle = cav;
      ctx.beginPath();
      ctx.ellipse(cx, cy + 7, rx * 0.80, ry * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    const topY = sliced ? cy - 6 : cy - 1;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    // Layered crispy crust dome
    const crust = ctx.createRadialGradient(cx - rx * 0.2, topY - ry * 0.22, 10, cx, topY, rx * 1.08);
    crust.addColorStop(0, '#fce5b2');
    crust.addColorStop(0.36, '#eab96d');
    crust.addColorStop(0.72, '#c88235');
    crust.addColorStop(0.92, '#99531c');
    crust.addColorStop(1, '#6e360d');
    ctx.fillStyle = crust;
    ctx.fillRect(0, 0, w, h);

    // Subtle concentric pan-toasted tiger-char blisters
    for (let ring = 0; ring < 2; ring++) {
      const rr = ring === 0 ? 0.72 : 0.38;
      const segs = ring === 0 ? 18 : 10;
      for (let i = 0; i < segs; i++) {
        const a = (i / segs) * Math.PI * 2 + rand() * 0.25;
        const bx = cx + Math.cos(a) * rx * rr * (0.9 + rand() * 0.16);
        const by = topY + Math.sin(a) * ry * rr * (0.9 + rand() * 0.16);
        const br = 4 + rand() * 7.5;
        const cg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
        cg.addColorStop(0, 'rgba(84, 34, 8, 0.72)');
        cg.addColorStop(0.65, 'rgba(128, 58, 16, 0.34)');
        cg.addColorStop(1, 'rgba(128, 58, 16, 0)');
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.ellipse(bx, by, br * 1.25, br * 0.8, a, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Baked dough micro-blisters & light flour dusting
    for (let i = 0; i < 95; i++) {
      const ang = rand() * Math.PI * 2;
      const dist = Math.sqrt(rand()) * 0.9;
      const bx = cx + Math.cos(ang) * rx * dist;
      const by = topY + Math.sin(ang) * ry * dist;
      const br = 1.2 + rand() * 3.8;
      ctx.fillStyle = rand() > 0.42 ? 'rgba(255, 246, 224, 0.24)' : 'rgba(105, 48, 14, 0.22)';
      ctx.beginPath();
      ctx.ellipse(bx, by, br, br * 0.75, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Warm buttery specular sheen
    const sheen = ctx.createRadialGradient(cx - rx * 0.28, topY - ry * 0.28, 4, cx - rx * 0.22, topY - ry * 0.22, rx * 0.6);
    sheen.addColorStop(0, 'rgba(255, 250, 232, 0.42)');
    sheen.addColorStop(1, 'rgba(255, 250, 232, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(86, 40, 12, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    return c;
  }

  // Hyper-Detailed Glossy Braised Beef Mound (Chunky vs Finely Minced!)
  _makeMeatMound(w, h, minced) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(minced ? 455 : 411);
    const cx = w / 2;
    const cy = h * 0.54;
    const rx = w * 0.42;
    const ry = h * 0.34;

    // Rich dark soy-oil savory puddle halo
    const oil = ctx.createRadialGradient(cx, cy + 8, rx * 0.2, cx, cy + 8, rx * 1.12);
    oil.addColorStop(0, 'rgba(72, 22, 6, 0.62)');
    oil.addColorStop(0.7, 'rgba(115, 42, 12, 0.28)');
    oil.addColorStop(1, 'rgba(115, 42, 12, 0)');
    ctx.fillStyle = oil;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 8, rx * 1.12, ry * 1.06, 0, 0, Math.PI * 2);
    ctx.fill();

    // Base mound depth
    const baseG = ctx.createRadialGradient(cx - 10, cy - 12, 8, cx, cy, rx);
    baseG.addColorStop(0, '#963918');
    baseG.addColorStop(0.6, '#5c1f0c');
    baseG.addColorStop(1, '#2b0d05');
    ctx.fillStyle = baseG;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx * 0.92, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hundreds of overlapping organic meat fibers/cubes with wet oil glints & tender fat marbling
    const count = minced ? 240 : 68;
    for (let i = 0; i < count; i++) {
      const ang = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.62);
      const px = cx + Math.cos(ang) * rx * 0.86 * d;
      const py = cy + Math.sin(ang) * ry * 0.82 * d - (1 - d) * 10;
      const sz = minced ? (3.2 + rand() * 5.2) : (8.5 + rand() * 11.5);
      const rot = rand() * Math.PI;

      // Shadow under morsel
      ctx.fillStyle = 'rgba(28, 8, 3, 0.45)';
      ctx.beginPath();
      ctx.ellipse(px + 1.5, py + 2, sz, sz * 0.65, rot, 0, Math.PI * 2);
      ctx.fill();

      // Juicy caramelized beef piece
      const shadeRoll = rand();
      const col = shadeRoll < 0.16
        ? '#e3ba8c' // melting fat marbling
        : shadeRoll < 0.48
          ? '#a8441e' // rich glazed mahogany
          : shadeRoll < 0.82
            ? '#742811' // deep braised beef
            : '#4c1709'; // caramelized soy edge

      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(px, py, sz, sz * (minced ? 0.62 : 0.72), rot, 0, Math.PI * 2);
      ctx.fill();

      // Meat fiber grain highlight
      if (!minced && rand() > 0.35) {
        ctx.strokeStyle = 'rgba(235, 168, 108, 0.30)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(px - sz * 0.45, py);
        ctx.lineTo(px + sz * 0.45, py - 1);
        ctx.stroke();
      }

      // Wet glistening oil specular pinpoint
      if (rand() > 0.58) {
        ctx.fillStyle = 'rgba(255, 244, 214, 0.68)';
        ctx.beginPath();
        ctx.ellipse(px - sz * 0.25, py - sz * 0.22, Math.max(1.1, sz * 0.22), Math.max(0.8, sz * 0.13), rot, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    return c;
  }

  _makeWrapper(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.16);
    ctx.lineTo(w * 0.86, h * 0.16);
    ctx.lineTo(w * 0.78, h * 0.92);
    ctx.quadraticCurveTo(w * 0.5, h * 0.98, w * 0.22, h * 0.92);
    ctx.closePath();

    const pGrad = ctx.createLinearGradient(0, h * 0.16, w, h * 0.95);
    pGrad.addColorStop(0, '#f7ebd4');
    pGrad.addColorStop(0.55, '#ead5b0');
    pGrad.addColorStop(1, '#d0b080');
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = '#9b7748';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    ctx.strokeStyle = 'rgba(130, 96, 56, 0.18)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h * 0.16);
    ctx.lineTo(w * 0.31, h * 0.93);
    ctx.moveTo(w * 0.74, h * 0.16);
    ctx.lineTo(w * 0.69, h * 0.93);
    ctx.stroke();

    ctx.strokeStyle = '#b9261d';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(w * 0.18, h * 0.35, w * 0.64, h * 0.36);

    ctx.fillStyle = '#b9261d';
    ctx.font = '900 16px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ROUJIAMO', w * 0.5, h * 0.48);
    ctx.font = '800 11px -apple-system, sans-serif';
    ctx.fillText('KAKI LIMA', w * 0.5, h * 0.61);
    ctx.restore();
    return c;
  }

  // Authentic Tabletop Acrylic QRIS DANA Stand!
  _makeQrisDanaStand(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const rand = seededRand(888);

    // Base stand foot
    ctx.fillStyle = '#0c4a8a';
    ctx.beginPath();
    ctx.roundRect(w * 0.12, h * 0.84, w * 0.76, h * 0.12, 5);
    ctx.fill();

    // Clear acrylic body with DANA blue header
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.roundRect(w * 0.14, h * 0.08, w * 0.72, h * 0.78, 8);
    ctx.fill();
    ctx.stroke();

    // Iconic DANA Blue top header bar
    const hdr = ctx.createLinearGradient(0, h * 0.08, w, h * 0.28);
    hdr.addColorStop(0, '#108ee9');
    hdr.addColorStop(1, '#0264c8');
    ctx.fillStyle = hdr;
    ctx.beginPath();
    ctx.roundRect(w * 0.15, h * 0.09, w * 0.70, h * 0.21, [7, 7, 0, 0]);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 15px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('DANA', w * 0.5, h * 0.19);

    // QRIS sub-label
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 11px -apple-system, sans-serif';
    ctx.fillText('QRIS', w * 0.5, h * 0.35);

    // Realistic QR Matrix Pattern
    const qx = w * 0.25;
    const qy = h * 0.41;
    const qs = w * 0.50;
    const cells = 9;
    const cs = qs / cells;
    ctx.fillStyle = '#0f172a';
    for (let r = 0; r < cells; r++) {
      for (let col = 0; col < cells; col++) {
        const isCorner = (r < 3 && col < 3) || (r < 3 && col >= cells - 3) || (r >= cells - 3 && col < 3);
        if (isCorner || rand() > 0.45) {
          ctx.fillRect(qx + col * cs, qy + r * cs, cs - 0.5, cs - 0.5);
        }
      }
    }
    // Clean white inner finder squares
    [[0, 0], [0, cells - 3], [cells - 3, 0]].forEach(([r, col]) => {
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.6;
      ctx.strokeRect(qx + col * cs + 1.2, qy + r * cs + 1.2, cs * 3 - 2.6, cs * 3 - 2.6);
    });

    // Acrylic specular diagonal sheen
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.moveTo(w * 0.18, h * 0.09);
    ctx.lineTo(w * 0.38, h * 0.09);
    ctx.lineTo(w * 0.18, h * 0.52);
    ctx.closePath();
    ctx.fill();

    return c;
  }

  // Indonesian Street-Food Bottles: Cooking Oil Bottle + Kecap Manis Bottle
  _makeOilKecapBottles(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // 1. Golden Cooking Oil Squeeze Bottle (left)
    const ox = w * 0.30;
    const og = ctx.createLinearGradient(ox - 16, 0, ox + 16, 0);
    og.addColorStop(0, '#b45309');
    og.addColorStop(0.45, '#fbbf24');
    og.addColorStop(0.8, '#d97706');
    og.addColorStop(1, '#78350f');
    ctx.fillStyle = og;
    ctx.beginPath();
    ctx.roundRect(ox - 16, h * 0.36, 32, h * 0.56, 8);
    ctx.fill();
    // Cone squeeze nozzle
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.moveTo(ox - 10, h * 0.36);
    ctx.lineTo(ox - 2, h * 0.12);
    ctx.lineTo(ox + 2, h * 0.12);
    ctx.lineTo(ox + 10, h * 0.36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(ox - 11, h * 0.33, 22, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.42)';
    ctx.fillRect(ox - 10, h * 0.42, 4, h * 0.42);

    // 2. Dark Sweet Soy Sauce (Kecap Manis) Bottle (right)
    const kx = w * 0.72;
    const kg = ctx.createLinearGradient(kx - 15, 0, kx + 15, 0);
    kg.addColorStop(0, '#140905');
    kg.addColorStop(0.45, '#451a08');
    kg.addColorStop(1, '#120704');
    ctx.fillStyle = kg;
    ctx.beginPath();
    ctx.roundRect(kx - 15, h * 0.34, 30, h * 0.58, 7);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(kx - 15, h * 0.52, 30, h * 0.22);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(kx - 11, h * 0.58, 22, 8);
    // Neck & red cap
    ctx.fillStyle = '#291006';
    ctx.fillRect(kx - 6, h * 0.18, 12, h * 0.17);
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.roundRect(kx - 7, h * 0.12, 14, 9, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.fillRect(kx - 9, h * 0.38, 3.5, h * 0.45);

    return c;
  }

  // Street-Food Tissue Stack & Checkered Kitchen Towel (Lap Kain)
  _makeTissueAndCloth(w, h) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');

    // Folded red-white checkered kitchen towel (lap serbet kaki lima!)
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.roundRect(w * 0.08, h * 0.34, w * 0.48, h * 0.54, 6);
    ctx.fill();
    ctx.fillStyle = 'rgba(220, 38, 38, 0.55)';
    for (let x = w * 0.12; x < w * 0.54; x += 12) {
      ctx.fillRect(x, h * 0.34, 4, h * 0.54);
    }
    for (let y = h * 0.40; y < h * 0.86; y += 12) {
      ctx.fillRect(w * 0.08, y, w * 0.48, 3.5);
    }

    // White napkin/tissue holder beside it
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(w * 0.58, h * 0.24, w * 0.34, h * 0.64, 5);
    ctx.fill();
    ctx.stroke();
    // Sticking-out white tissue sheet
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(w * 0.64, h * 0.26);
    ctx.quadraticCurveTo(w * 0.74, h * 0.04, w * 0.86, h * 0.24);
    ctx.closePath();
    ctx.fill();
    return c;
  }

  // Iconic Indonesian LPG 3kg Melon / Bright Gas Pink 12kg Cylinder
  _makeLpgCylinder(w, h, brightGas) {
    const c = makeCanvas(w, h);
    const ctx = c.getContext('2d');
    const cx = w / 2;

    // Protective collar ring
    ctx.strokeStyle = brightGas ? '#f472b6' : '#4ade80';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(cx, h * 0.24, w * 0.21, Math.PI * 0.9, Math.PI * 2.1);
    ctx.stroke();

    // Brass/metallic regulator valve
    ctx.fillStyle = '#cbd5e1';
    ctx.beginPath();
    ctx.roundRect(cx - 10, h * 0.15, 20, 14, 3);
    ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(cx, h * 0.18, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Cylindrical gas tank body
    const g = ctx.createLinearGradient(w * 0.15, 0, w * 0.85, 0);
    if (brightGas) {
      g.addColorStop(0, '#831843');
      g.addColorStop(0.35, '#ec4899');
      g.addColorStop(0.65, '#f472b6');
      g.addColorStop(1, '#500724');
    } else {
      g.addColorStop(0, '#14532d');
      g.addColorStop(0.35, '#22c55e');
      g.addColorStop(0.65, '#4ade80');
      g.addColorStop(1, '#052e16');
    }
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.roundRect(w * 0.16, h * 0.26, w * 0.68, h * 0.64, 24);
    ctx.fill();

    // Red shoulder safety ring
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(w * 0.18, h * 0.37, w * 0.64, 7);

    // Specular cylinder highlight
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath();
    ctx.roundRect(w * 0.28, h * 0.32, 9, h * 0.50, 4);
    ctx.fill();

    // Bottom stand ring
    ctx.fillStyle = brightGas ? '#500724' : '#064e3b';
    ctx.beginPath();
    ctx.roundRect(w * 0.22, h * 0.88, w * 0.56, h * 0.08, 4);
    ctx.fill();

    return c;
  }
}

export const sprites = new SpriteManager();
