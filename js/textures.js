// Procedural offscreen-canvas textures: Hot Aluminum/Zinc Griddle Plate, Stainless Steel,
// Golden Toasted Baiji Mo Flatbread, Street-Food Paper Wrapper

function createCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

class TextureLibrary {
  constructor() {
    this.ready = false;
    this.stainlessCanvas = null;
    this.zincPlateCanvas = null;
    this.bunWhole = null;
    this.bunSliced = null;
    this.wrapperSprite = null;
  }

  init() {
    if (this.ready) return;
    this.stainlessCanvas = this._makeStainlessTexture(256, 256);
    this.zincPlateCanvas = this._makeHotZincPlate(420, 260);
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

    for (let y = 0; y < h; y += 1) {
      const alpha = 0.03 + Math.random() * 0.06;
      ctx.fillStyle = Math.random() > 0.5 ? `rgba(255,255,255,${alpha})` : `rgba(20,25,30,${alpha})`;
      ctx.fillRect(0, y, w, 1);
    }

    const warm = ctx.createRadialGradient(w * 0.5, h * 0.3, 10, w * 0.5, h * 0.5, w * 0.7);
    warm.addColorStop(0, 'rgba(255, 200, 125, 0.14)');
    warm.addColorStop(1, 'rgba(255, 160, 80, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(0, 0, w, h);

    return c;
  }

  // Authentic Heated Zinc / Aluminum Street-Food Griddle Table (Meja Seng / Alumunium Panas)
  _makeHotZincPlate(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    // Brushed aluminum base with subtle warm overhead reflection
    const base = ctx.createLinearGradient(0, 0, w, h);
    base.addColorStop(0, '#8d959d');
    base.addColorStop(0.25, '#bcc5ce');
    base.addColorStop(0.52, '#9aa3ac');
    base.addColorStop(0.78, '#c5ced6');
    base.addColorStop(1, '#79818a');
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);

    // Metallic brushed grain & spatula/cleaver wear lines
    for (let i = 0; i < 240; i++) {
      const y = Math.random() * h;
      ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(20,26,32,0.06)';
      ctx.fillRect(0, y, w, 1.1);
    }

    // Heat-seasoned golden-bronze oil patina directly over the burner zones (center-left meat zone + right bun zone)
    const heatCenter = ctx.createRadialGradient(w * 0.38, h * 0.52, 16, w * 0.38, h * 0.52, w * 0.38);
    heatCenter.addColorStop(0, 'rgba(130, 62, 18, 0.42)');
    heatCenter.addColorStop(0.55, 'rgba(165, 95, 34, 0.22)');
    heatCenter.addColorStop(1, 'rgba(165, 95, 34, 0)');
    ctx.fillStyle = heatCenter;
    ctx.fillRect(0, 0, w, h);

    const bunHeat = ctx.createRadialGradient(w * 0.80, h * 0.45, 10, w * 0.80, h * 0.45, w * 0.22);
    bunHeat.addColorStop(0, 'rgba(148, 86, 28, 0.30)');
    bunHeat.addColorStop(1, 'rgba(148, 86, 28, 0)');
    ctx.fillStyle = bunHeat;
    ctx.fillRect(0, 0, w, h);

    // Authentic twin-cleaver cross-hatch scratch marks on the aluminum chopping surface
    ctx.strokeStyle = 'rgba(42, 34, 28, 0.22)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 85; i++) {
      const mx = w * 0.14 + Math.random() * (w * 0.52);
      const my = h * 0.18 + Math.random() * (h * 0.64);
      const len = 8 + Math.random() * 20;
      const ang = (Math.random() - 0.5) * 0.9;
      ctx.beginPath();
      ctx.moveTo(mx - Math.cos(ang) * len * 0.5, my - Math.sin(ang) * len * 0.5);
      ctx.lineTo(mx + Math.cos(ang) * len * 0.5, my + Math.sin(ang) * len * 0.5);
      ctx.stroke();
    }

    // Specular oil sheen highlight
    const sheen = ctx.createRadialGradient(w * 0.32, h * 0.32, 6, w * 0.35, h * 0.38, w * 0.36);
    sheen.addColorStop(0, 'rgba(255, 240, 200, 0.26)');
    sheen.addColorStop(1, 'rgba(255, 240, 200, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Rivets along outer raised zinc lip
    const rivets = [
      [12, 12], [w - 12, 12], [12, h - 12], [w - 12, h - 12],
      [w * 0.5, 10], [w * 0.5, h - 10]
    ];
    for (const [rx, ry] of rivets) {
      ctx.fillStyle = '#5c646c';
      ctx.beginPath();
      ctx.arc(rx, ry, 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath();
      ctx.arc(rx - 0.8, ry - 0.8, 1.2, 0, Math.PI * 2);
      ctx.fill();
    }

    return c;
  }

  _makeBaijiMo(w, h, sliced) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');
    const cx = w / 2;
    const cy = h * 0.52;
    const rx = w * 0.41;
    const ry = h * 0.34;

    ctx.beginPath();
    ctx.ellipse(cx, cy + 12, rx * 0.96, ry * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0,0,0,0.34)';
    ctx.fill();

    ctx.beginPath();
    ctx.ellipse(cx, cy + 7, rx, ry * 0.96, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#9e5d23';
    ctx.fill();

    if (sliced) {
      ctx.beginPath();
      ctx.ellipse(cx, cy + 4, rx * 0.95, ry * 0.88, 0, 0.08, Math.PI - 0.08);
      ctx.fillStyle = '#f8ecd4';
      ctx.fill();
      ctx.strokeStyle = '#c99757';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, cy + 6, rx * 0.78, ry * 0.42, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#5c3618';
      ctx.fill();
    }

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

  // Indonesian street-food oil-proof kraft paper sleeve ("ROUJIAMO ENAK")
  _makeWrapperSprite(w, h) {
    const c = createCanvas(w, h);
    const ctx = c.getContext('2d');

    ctx.save();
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

    ctx.strokeStyle = 'rgba(130, 96, 56, 0.16)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w * 0.26, h * 0.18);
    ctx.lineTo(w * 0.31, h * 0.93);
    ctx.moveTo(w * 0.74, h * 0.18);
    ctx.lineTo(w * 0.69, h * 0.93);
    ctx.stroke();

    // Authentic Indonesian street-food red stamp (100% local)
    ctx.strokeStyle = '#b9261d';
    ctx.lineWidth = 2.2;
    ctx.strokeRect(w * 0.18, h * 0.35, w * 0.64, h * 0.36);

    ctx.fillStyle = '#b9261d';
    ctx.font = 'bold 14px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('ROUJIAMO', w * 0.5, h * 0.48);
    ctx.font = 'bold 10px -apple-system, sans-serif';
    ctx.fillText('KAKI LIMA', w * 0.5, h * 0.61);
    ctx.restore();

    return c;
  }
}

export const textures = new TextureLibrary();
