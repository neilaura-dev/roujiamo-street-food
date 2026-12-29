// Procedural offscreen-canvas textures for realistic Chinese street food visuals

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class TextureLibrary {
  constructor() {
    this.ready = false;
    this.stainlessPattern = null;
    this.woodCounterPattern = null;
    this.butcherBlock = null;
    this.bunWhole = null;
    this.bunSliced = null;
    this.wrapperSprite = null;
  }

  init() {
    if (this.ready) return;
    this.stainlessCanvas = this._makeStainlessTexture(256, 256);
    this.woodCounterCanvas = this._makeDarkWoodTexture(256, 256);
    this.butcherBlock = this._makeButcherBlock(320, 220);
    this.bunWhole = this._makeBaijiMo(180, 140, false);
    this.bunSliced = this._makeBaijiMo(180, 140, true);
    this.wrapperSprite = this._makeWrapperSprite(150, 160);
    this.ready = true;
  }

  _makeStainlessTexture(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#9fa6ad');
    grad.addColorStop(0.28, '#cfd6dc');
    grad.addColorStop(0.55, '#899199');
    grad.addColorStop(0.82, '#bcc4cb');
    grad.addColorStop(1, '#7a828a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Fine brushed horizontal grain
    for (let y = 0; y < h; y += 1) {
      const alpha = 0.03 + Math.random() * 0.06;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(20,25,30,${alpha})`;
      ctx.fillRect(0, y, w, 1);
    }

    // Warm night-market lamp reflection tint
    const warm = ctx.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.5, w * 0.7);
    warm.addColorStop(0, 'rgba(255, 200, 125, 0.14)');
    warm.addColorStop(1, 'rgba(255, 160, 80, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    return c;
  }

  _makeDarkWoodTexture(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#3a2216');
    grad.addColorStop(0.5, '#2b180f');
    grad.addColorStop(1, '#1e100a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 90; i++) {
      const y = Math.random() * h;
      ctx.strokeStyle = Math.random() > 0.5 ? 'rgba(90, 52, 28, 0.22)' : 'rgba(10, 5, 3, 0.25)';
      ctx.lineWidth = 1 + Math.random() * 2.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(w * 0.33, y + (Math.random() - 0.5) * 8, w * 0.66, y + (Math.random() - 0.5) * 8, w, y);
      ctx.stroke();
    }
    return c;
  }

  // Thick round/oval traditional Chinese wooden butcher block (砧板)
  _makeButcherBlock(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    const cx = w / 2;
    const cy = h * 0.45;
    const rx = w * 0.45;
    const ry = h * 0.36;
    const thickness = h * 0.16;

    // Ground contact shadow
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + thickness + 8, rx * 1.03, ry * 0.98, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fill();
    ctx.restore();

    // Thick wood side cylinder (bark/oiled timber side)
    const sideGrad = ctx.createLinearGradient(cx - rx, 0, cx + rx, 0);
    sideGrad.addColorStop(0, '#4a2915');
    sideGrad.addColorStop(0.25, '#7c4b27');
    sideGrad.addColorStop(0.5, '#965c32');
    sideGrad.addColorStop(0.8, '#63391d');
    sideGrad.addColorStop(1, '#3d2010');

    ctx.beginPath();
    ctx.ellipse(cx, cy + thickness, rx, ry, 0, 0, Math.PI);
    ctx.lineTo(cx - rx, cy);
    ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, 0, true);
    ctx.closePath();
    ctx.fillStyle = sideGrad;
    ctx.fill();

    // Metal reinforcement hoop around the butcher block (classic Xi'an street block!)
    ctx.beginPath();
    ctx.ellipse(cx, cy + thickness * 0.58, rx * 1.005, ry * 1.005, 0, 0.08, Math.PI - 0.08);
    ctx.strokeStyle = '#9aa3ac';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy + thickness * 0.58, rx * 1.005, ry * 1.005, 0, 0.15, Math.PI - 0.15);
    ctx.strokeStyle = 'rgba(255,245,220,0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Top surface base
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    const topGrad = ctx.createRadialGradient(cx - rx * 0.15, cy - ry * 0.18, 12, cx, cy, rx * 1.08);
    topGrad.addColorStop(0, '#d7a56e');
    topGrad.addColorStop(0.45, '#be844d');
    topGrad.addColorStop(0.82, '#996030');
    topGrad.addColorStop(1, '#6f3f1d');
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, w, h);

    // End-grain tree growth rings
    for (let r = 12; r < rx * 1.05; r += 8.5) {
      ctx.beginPath();
      ctx.ellipse(cx + (Math.random() - 0.5) * 4, cy + (Math.random() - 0.5) * 3, r, r * (ry / rx), 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(92, 48, 18, ${0.09 + (r / rx) * 0.12})`;
      ctx.lineWidth = 1.2 + Math.random() * 1.2;
      ctx.stroke();
    }

    // Well-seasoned center patina from braised meat juices
    const patina = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx * 0.62);
    patina.addColorStop(0, 'rgba(72, 28, 10, 0.38)');
    patina.addColorStop(0.65, 'rgba(92, 42, 16, 0.16)');
    patina.addColorStop(1, 'rgba(92, 42, 16, 0)');
    ctx.fillStyle = patina;
    ctx.fillRect(0, 0, w, h);

    // Authentic cleaver chop marks & grain scratches in center
    ctx.strokeStyle = 'rgba(54, 24, 9, 0.26)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 65; i++) {
      const mx = cx + (Math.random() - 0.5) * rx * 1.1;
      const my = cy + (Math.random() - 0.5) * ry * 0.95;
      const len = 8 + Math.random() * 20;
      const ang = (Math.random() - 0.5) * 0.55;
      ctx.beginPath();
      ctx.moveTo(mx - Math.cos(ang) * len * 0.5, my - Math.sin(ang) * len * 0.5);
      ctx.lineTo(mx + Math.cos(ang) * len * 0.5, my + Math.sin(ang) * len * 0.5);
      ctx.stroke();
    }

    // Subtle specular oil sheen from overhead lamp
    const sheen = ctx.createRadialGradient(cx - rx * 0.28, cy - ry * 0.3, 4, cx - rx * 0.2, cy - ry * 0.2, rx * 0.55);
    sheen.addColorStop(0, 'rgba(255, 234, 190, 0.22)');
    sheen.addColorStop(1, 'rgba(255, 234, 190, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // Rim bevel
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 224, 175, 0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();

    return c;
  }

  // Crispy Golden-Brown Baiji Mo (白吉馍) with Xi'an tiger-stripe iron griddle char marks
  _makeBaijiMo(w, h, sliced) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    const cx = w / 2;
    const cy = h * 0.52;
    const rx = w * 0.41;
    const ry = h * 0.34;

    // Soft shadow
    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, rx * 0.96, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.36)';
    ctx.fill();

    // Lower crust thickness
    ctx.beginPath();
    ctx.ellipse(cx, cy + 7, rx, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#9e5d23';
    ctx.fill();

    // If sliced, draw fluffy white steamed pocket opening along the front edge
    if (sliced) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, rx * 0.95, ry * 0.88, 0, 0.08, Math.PI - 0.08);
      ctx.fillStyle = '#f8ecd4';
      ctx.fill();
      ctx.strokeStyle = '#c99757';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner dark pocket cavity
      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, rx * 0.78, ry * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#5c3618';
      ctx.fill();
    }

    // Top golden domed crust
    const topY = sliced ? cy - 5 : cy - 1;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    const crust = ctx.createRadialGradient(cx - rx * 0.18, topY - ry * 0.2, 8, cx, topY, rx * 1.05);
    crust.addColorStop(0, '#fae0a8');
    crust.addColorStop(0.45, '#e5b265');
    crust.addColorStop(0.82, '#be7a30');
    crust.addColorStop(1, '#854614');
    ctx.fillStyle = crust;
    ctx.fillRect(0, 0, w, h);

    // Classic Xi'an "Iron Ring, Tiger Back, Chrysanthemum Heart" char blisters
    ctx.strokeStyle = 'rgba(116, 52, 14, 0.62)';
    ctx.lineWidth = 5;
    ctx.setLineDash([14, 9, 8, 7]);
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx * 0.74, ry * 0.68, 0, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 4;
    ctx.setLineDash([9, 8]);
    ctx.beginPath();
    ctx.ellipse(cx, topY, rx * 0.4, ry * 0.36, 0.2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Toasted brown blister spots & flour specks
    for (let i = 0; i < 28; i++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = Math.random() * 0.82;
      const bx = cx + Math.cos(ang) * rx * dist;
      const by = topY + Math.sin(ang) * ry * dist;
      const br = 2 + Math.random() * 5.5;
      ctx.beginPath();
      ctx.ellipse(bx, by, br, br * 0.72, Math.random() * Math.PI, 0, Math.PI * 2);
      ctx.fillStyle = Math.random() > 0.32 ? 'rgba(102, 44, 11, 0.34)' : 'rgba(255, 244, 218, 0.28)';
      ctx.fill();
    }

    // Crisp rim highlight
    const hl = ctx.createRadialGradient(cx - rx * 0.25, topY - ry * 0.28, 3, cx - rx * 0.2, topY - ry * 0.2, rx * 0.65);
    hl.addColorStop(0, 'rgba(255, 248, 224, 0.36)');
    hl.addColorStop(1, 'rgba(255, 248, 224, 0)');
    ctx.fillStyle = hl;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    ctx.beginPath();
    ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(95, 45, 13, 0.55)';
    ctx.lineWidth = 2;
    ctx.stroke();

    return c;
  }

  // Authentic oil-proof kraft street food sleeve with vintage crimson Chinese stamp
  _makeWrapperSprite(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    ctx.save();
    // Pocket trapezoid shape
    ctx.beginPath();
    ctx.moveTo(w * 0.14, h * 0.18);
    ctx.lineTo(w * 0.86, h * 0.18);
    ctx.lineTo(w * 0.78, h * 0.92);
    ctx.quadraticCurveTo(w * 0.5, h * 0.98, w * 0.22, h * 0.92);
    ctx.closePath();

    const pGrad = ctx.createLinearGradient(0, h * 0.18, w, h * 0.95);
    pGrad.addColorStop(0, '#f7ebd4');
    pGrad.addColorStop(0.55, '#ebd6b2');
    pGrad.addColorStop(1, '#d3b587');
    ctx.fillStyle = pGrad;
    ctx.fill();
    ctx.strokeStyle = '#9f7d4f';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Subtle greaseproof paper fibers & fold lines
    ctx.strokeStyle = 'rgba(130, 96, 56, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h * 0.18);
    ctx.lineTo(w * 0.31, h * 0.93);
    ctx.moveTo(w * 0.74, h * 0.18);
    ctx.lineTo(w * 0.69, h * 0.93);
    ctx.stroke();

    // Red traditional Chinese street-food stamp
    ctx.strokeStyle = '#b9261d';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(w * 0.26, h * 0.36, w * 0.48, h * 0.34);
    ctx.strokeStyle = 'rgba(185, 38, 29, 0.45)';
    ctx.lineWidth = 1;
    ctx.strokeRect(w * 0.29, h * 0.39, w * 0.42, h * 0.28);

    ctx.fillStyle = '#b9261d';
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('肉夹馍', w * 0.5, h * 0.51);
    ctx.font = 'bold 8.5px sans-serif';
    ctx.fillText('正宗夜市小吃', w * 0.5, h * 0.63);
    ctx.restore();

    return c;
  }
}

export const textures = new TextureLibrary();
