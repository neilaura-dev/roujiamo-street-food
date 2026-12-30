// First-Person POV Two-Hands Animator & Renderer — Martabak Telor Kaki Lima (v26)
// Authentic Indonesian Abang Martabak Gestures:
// - Banting-Putar Kulit (two-hand dough toss/spin)
// - Kocok Gelas Stainless (left grip + right fork rapid whisking)
// - Tuang Kocokan ke Wajan (tilting mug)
// - Lipat 4 Sisi / Siram Minyak / Balik Martabak (wide stainless Sutil!)
// - Potong Kotak Krispi (square steel Kape Martabak!)
// - Serahkan Dus Martabak Batik ke Kantong Pembeli!

import { sprites } from './sprites.js';

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export class FirstPersonHands {
  constructor() {
    this.time = 0;
    this.action = 'idle';
    this.actionTimer = 0;
    this.actionDuration = 0.35;
    this.actionData = {};

    this.left = { x: 0.08, y: 1.025, rot: 0.24, tool: 'none' };
    this.right = { x: 0.92, y: 1.025, rot: -0.24, tool: 'none' };

    this.leftChopSwing = 0;
    this.rightChopSwing = 0;
    this.lastChopSide = 0;
    this.cleaverLevel = 1;
  }

  trigger(action, data = {}) {
    this.action = action;
    this.actionTimer = 0;
    this.actionData = data;
    switch (action) {
      case 'tossDough':
        this.actionDuration = 0.32;
        break;
      case 'spreadDough':
        this.actionDuration = 0.42;
        break;
      case 'whiskCup':
        this.actionDuration = 0.30;
        this.rightChopSwing = 1.0;
        break;
      case 'pourCup':
        this.actionDuration = 0.42;
        break;
      case 'foldMartabak':
      case 'splashOil':
      case 'flipMartabak':
        this.actionDuration = 0.36;
        this.rightChopSwing = 1.0;
        break;
      case 'cutMartabak':
        this.actionDuration = 0.30;
        this.rightChopSwing = 1.0;
        break;
      case 'packBox':
        this.actionDuration = 0.40;
        break;
      case 'addTopping':
        this.actionDuration = 0.32;
        break;
      case 'slideGlass':
        this.actionDuration = 0.34;
        break;
      case 'deliverToBag':
        this.actionDuration = 0.72;
        break;
      default:
        this.actionDuration = 0.28;
    }
  }

  update(dt, layout, toolLevel = 1) {
    this.time += dt;
    this.cleaverLevel = toolLevel;
    this.leftChopSwing = Math.max(0, this.leftChopSwing - dt * 5.8);
    this.rightChopSwing = Math.max(0, this.rightChopSwing - dt * 5.8);

    const idleBobL = Math.sin(this.time * 2.0) * 0.004;
    const idleBobR = Math.cos(this.time * 1.8) * 0.004;

    const isLand = !!(layout && layout.w > layout.h * 1.1);
    let lx = isLand ? 0.34 : 0.08, ly = (isLand ? 1.065 : 1.025) + idleBobL, lrot = 0.24;
    let rx = isLand ? 0.52 : 0.92, ry = (isLand ? 1.065 : 1.025) + idleBobR, rrot = -0.24;
    let lTool = 'none', rTool = 'none';

    if (this.action !== 'idle' && layout) {
      this.actionTimer += dt;
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const ease = Math.sin(p * Math.PI);
      const nx = (px) => (px !== undefined ? px / layout.w : 0.5);
      const ny = (py) => (py !== undefined ? py / layout.h : 0.7);

      const doughX = nx(layout.doughZone?.cx);
      const doughY = ny(layout.doughZone?.cy);
      const cupX = nx(layout.cupZone?.cx);
      const cupY = ny(layout.cupZone?.cy);
      const cutX = nx(layout.cutZone?.cx);
      const cutY = ny(layout.cutZone?.cy);
      const wokIdx = this.actionData.slotIndex ?? 0;
      const wokSlot = (layout.wokSlots && layout.wokSlots[wokIdx]) || layout.wokZone || layout.plate;
      const wokX = nx(wokSlot.cx);
      const wokY = ny(wokSlot.cy);

      if (this.action === 'tossDough') {
        // Both hands toss & stretch the white dough sheet in circular flair!
        const ang = p * Math.PI * 2;
        lx = doughX - 0.09 + Math.cos(ang) * 0.04;
        ly = doughY + 0.02 - ease * 0.05 + Math.sin(ang) * 0.02;
        lrot = 0.35 + Math.sin(ang) * 0.3;
        rx = doughX + 0.09 - Math.cos(ang) * 0.04;
        ry = doughY + 0.02 - ease * 0.05 - Math.sin(ang) * 0.02;
        rrot = -0.35 - Math.sin(ang) * 0.3;
      } else if (this.action === 'spreadDough') {
        lx = lerp(doughX - 0.06, wokX - 0.08, p);
        ly = lerp(doughY, wokY + 0.02, p) - ease * 0.05;
        lrot = 0.3;
        rx = lerp(doughX + 0.06, wokX + 0.08, p);
        ry = lerp(doughY, wokY + 0.02, p) - ease * 0.05;
        rrot = -0.3;
      } else if (this.action === 'whiskCup') {
        // Left hand grips cup, right hand rapidly beats fork inside!
        lx = lerp(0.14, cupX - 0.07, Math.min(1, p * 2.5));
        ly = lerp(0.96, cupY + 0.03, Math.min(1, p * 2.5));
        lrot = 0.42;
        const beat = Math.sin(p * Math.PI * 6) * 0.022;
        rx = cupX + 0.05 + beat;
        ry = cupY - 0.01 + Math.cos(p * Math.PI * 6) * 0.016;
        rrot = -0.52 + beat * 6;
        rTool = 'fork';
      } else if (this.action === 'pourCup') {
        rx = lerp(cupX, wokX + 0.06, Math.min(1, p * 1.4));
        ry = lerp(cupY, wokY - 0.02, Math.min(1, p * 1.4)) - ease * 0.03;
        rrot = -0.78 * ease;
        rTool = 'cup';
      } else if (this.action === 'foldMartabak') {
        // Silky smooth directional Sutil sweep matching each of the 4 folded edges (0=Top, 1=Bottom, 2=Left, 3=Right)!
        const fi = this.actionData.foldIdx ?? 0;
        const dirs = [
          { sx: 0, sy: -0.11, ex: 0, ey: 0.02, rot: -0.22 },
          { sx: 0, sy: 0.11, ex: 0, ey: -0.02, rot: -0.58 },
          { sx: -0.10, sy: 0, ex: 0.03, ey: 0, rot: -0.18 },
          { sx: 0.10, sy: 0, ex: -0.03, ey: 0, rot: -0.64 }
        ];
        const d = dirs[fi % 4];
        const sweep = p < 0.7 ? (p / 0.7) : 1;
        const sm = sweep < 0.5 ? 2 * sweep * sweep : 1 - Math.pow(-2 * sweep + 2, 2) / 2;
        rx = wokX + lerp(d.sx, d.ex, sm) + 0.03;
        ry = wokY + lerp(d.sy, d.ey, sm) + 0.02 - Math.sin(sm * Math.PI) * 0.03;
        rrot = d.rot - Math.sin(sm * Math.PI) * 0.18;
        rTool = 'sutil';
      } else if (this.action === 'splashOil' || this.action === 'flipMartabak') {
        const swipe = Math.sin(p * Math.PI * 2) * 0.04;
        rx = lerp(0.84, wokX + 0.05 + swipe, ease);
        ry = lerp(0.95, wokY + 0.03 - ease * 0.03, ease);
        rrot = this.action === 'flipMartabak' ? (-0.45 - ease * 0.65) : (-0.35 + swipe * 4);
        rTool = 'sutil';
      } else if (this.action === 'cutMartabak') {
        lx = lerp(0.14, cutX - 0.08, ease);
        ly = lerp(0.95, cutY + 0.03, ease);
        lrot = 0.4;
        const chopY = Math.sin(p * Math.PI) * 0.06;
        rx = cutX + 0.06;
        ry = cutY + 0.02 - chopY;
        rrot = -0.35 + chopY * 4;
        rTool = 'kape';
      } else if (this.action === 'packBox') {
        const bx = nx(layout.boxZone?.cx);
        const by = ny(layout.boxZone?.cy);
        lx = lerp(0.16, cutX - 0.07, ease);
        ly = lerp(0.95, cutY + 0.03, ease);
        lrot = 0.45;
        rx = p < 0.45 ? lerp(0.86, bx, p / 0.45) : lerp(bx, cutX + 0.07, (p - 0.45) / 0.55);
        ry = p < 0.45 ? lerp(0.95, by + 0.02, p / 0.45) : lerp(by + 0.02, cutY + 0.03, (p - 0.45) / 0.55);
        rrot = -0.45;
      } else if (this.action === 'addTopping') {
        const tx = nx(this.actionData.tx);
        const ty = ny(this.actionData.ty);
        const dx = nx(this.actionData.dx ?? layout.cupZone?.cx);
        const dy = ny(this.actionData.dy ?? layout.cupZone?.cy);
        if (p < 0.44) {
          const t = p / 0.44;
          rx = lerp(0.84, tx + 0.02, t);
          ry = lerp(0.94, ty + 0.04, t);
        } else {
          const t = (p - 0.44) / 0.56;
          rx = lerp(tx + 0.02, dx + 0.04, t);
          ry = lerp(ty + 0.04, dy + 0.01, t) - Math.sin(t * Math.PI) * 0.04;
        }
        rrot = -0.35 - ease * 0.25;
        rTool = this.actionData.tool || 'tongs';
      } else if (this.action === 'slideGlass') {
        const gx = nx(this.actionData.gx ?? layout.w * 0.5);
        const gy = ny(this.actionData.gy ?? layout.streetH * 0.72);
        rx = lerp(0.84, gx, ease);
        ry = lerp(0.94, gy + 0.04, ease);
        rrot = -0.18;
      } else if (this.action === 'deliverToBag') {
        const bagX = nx(this.actionData.bagX ?? layout.w * 0.36);
        const bagY = ny(this.actionData.bagY ?? layout.streetH * 0.78);
        if (p < 0.22) {
          const t = p / 0.22;
          rx = lerp(cutX + 0.04, bagX + 0.02, t * 0.35);
          ry = lerp(cutY + 0.02, bagY + 0.16, t);
          rTool = 'martabak_box';
        } else if (p < 0.58) {
          const t = (p - 0.22) / 0.36;
          rx = lerp(cutX + 0.02, bagX + 0.02, t);
          ry = lerp(bagY + 0.16, bagY + 0.02, t) - Math.sin(t * Math.PI) * 0.02;
          rTool = 'martabak_box';
        } else if (p < 0.78) {
          const t = (p - 0.58) / 0.20;
          rx = bagX + 0.02;
          ry = lerp(bagY + 0.02, bagY + 0.08, t);
          rTool = t < 0.5 ? 'martabak_box' : 'none';
        } else {
          const t = (p - 0.78) / 0.22;
          rx = lerp(bagX + 0.02, 0.86, t);
          ry = lerp(bagY + 0.08, 0.96, t);
          rTool = 'none';
        }
        lx = lerp(0.14, 0.22, ease);
        ly = lerp(0.96, 0.90, ease);
        rrot = -0.16;
      }

      if (this.actionTimer >= this.actionDuration) {
        this.action = 'idle';
      }
    }

    const follow = Math.min(1, dt * 19);
    this.left.x = lerp(this.left.x, lx, follow);
    this.left.y = lerp(this.left.y, ly, follow);
    this.left.rot = lerp(this.left.rot, lrot, follow);
    this.left.tool = lTool;

    this.right.x = lerp(this.right.x, rx, follow);
    this.right.y = lerp(this.right.y, ry, follow);
    this.right.rot = lerp(this.right.rot, rrot, follow);
    this.right.tool = rTool;
  }

  draw(ctx, layout) {
    const w = layout.w;
    const h = layout.h;
    const scale = Math.min(w / 400, h / 760);
    const isIdle = this.action === 'idle';

    ctx.save();
    if (isIdle) ctx.globalAlpha = 0.62;
    this._drawHand(ctx, this.left.x * w, this.left.y * h, w * 0.04, h + 62, this.left.rot, 'left', this.left.tool, scale);
    this._drawHand(ctx, this.right.x * w, this.right.y * h, w * 0.96, h + 62, this.right.rot, 'right', this.right.tool, scale);
    ctx.restore();
  }

  _drawHand(ctx, hx, hy, anchorX, anchorY, rot, side, tool, scale) {
    const isLeft = side === 'left';
    const flip = isLeft ? 1 : -1;
    const s = Math.max(0.75, Math.min(1.18, scale));

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(hx + (isLeft ? 8 : -8), hy + 18 * s, 30 * s, 14 * s, rot * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.fill();

    // Forearm & rolled street-vendor sleeve
    const angleToAnchor = Math.atan2(anchorY - hy, anchorX - hx);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angleToAnchor);
    const armLen = Math.hypot(anchorX - hx, anchorY - hy);

    const armGrad = ctx.createLinearGradient(0, -18 * s, 0, 18 * s);
    armGrad.addColorStop(0, '#b57b52'); armGrad.addColorStop(0.45, '#dfa77f');
    armGrad.addColorStop(0.8, '#c68d65'); armGrad.addColorStop(1, '#8c5736');
    ctx.beginPath();
    ctx.moveTo(0, -14 * s); ctx.lineTo(armLen * 0.56, -20 * s);
    ctx.lineTo(armLen * 0.56, 20 * s); ctx.lineTo(0, 14 * s);
    ctx.closePath(); ctx.fillStyle = armGrad; ctx.fill();

    const sleeveStart = Math.min(armLen * 0.44, 72 * s);
    const sleeveGrad = ctx.createLinearGradient(0, -26 * s, 0, 26 * s);
    sleeveGrad.addColorStop(0, '#18222e'); sleeveGrad.addColorStop(0.45, '#2d3d52'); sleeveGrad.addColorStop(1, '#10161f');
    ctx.beginPath();
    ctx.moveTo(sleeveStart, -22 * s); ctx.lineTo(armLen + 20, -30 * s);
    ctx.lineTo(armLen + 20, 30 * s); ctx.lineTo(sleeveStart, 22 * s);
    ctx.closePath(); ctx.fillStyle = sleeveGrad; ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(rot);

    if (tool === 'kape') this._drawKapeMartabak(ctx, s);
    else if (tool === 'sutil') this._drawSutilMartabak(ctx, s);
    else if (tool === 'fork') this._drawWhiskFork(ctx, s);
    else if (tool === 'cup') this._drawHeldCup(ctx, s);
    else if (tool === 'tongs') this._drawTongs(ctx, s);
    else if (tool === 'ladle') this._drawLadle(ctx, s, this.actionData.color || '#8c2b10');
    else if (tool === 'shaker') this._drawShaker(ctx, s, this.actionData.color || '#d6a452');
    else if (tool === 'martabak_box') this._drawHeldMartabakBox(ctx, s);

    // Anatomical Palm & Fingers
    const skinGrad = ctx.createRadialGradient(-4 * flip * s, -8 * s, 4, 0, 0, 30 * s);
    skinGrad.addColorStop(0, '#ecc09f'); skinGrad.addColorStop(0.58, '#d49a72'); skinGrad.addColorStop(1, '#a56b46');
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 20 * s, 21 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = skinGrad; ctx.fill();
    ctx.strokeStyle = 'rgba(95, 52, 28, 0.45)'; ctx.lineWidth = 1.4; ctx.stroke();

    const holding = tool !== 'none';
    const fingerLen = holding ? 15 * s : 21 * s;
    [-12.5, -4.2, 4.2, 12.5].forEach((fx, idx) => {
      const fLen = fingerLen - (idx === 0 || idx === 3 ? 3.2 * s : 0);
      ctx.save();
      ctx.translate(fx * s, -14 * s);
      ctx.rotate((fx * 0.012) * flip);
      ctx.beginPath(); ctx.roundRect(-4 * s, -fLen, 8 * s, fLen + 5 * s, 4 * s);
      ctx.fillStyle = skinGrad; ctx.fill();
      ctx.strokeStyle = 'rgba(95, 52, 28, 0.42)'; ctx.lineWidth = 1.1; ctx.stroke();
      ctx.fillStyle = 'rgba(255, 232, 218, 0.46)';
      ctx.beginPath(); ctx.ellipse(0, -fLen + 3 * s, 2.4 * s, 2.0 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    });

    ctx.save();
    ctx.translate(17 * flip * s, -3 * s);
    ctx.rotate(-0.55 * flip);
    ctx.beginPath(); ctx.roundRect(-4.8 * s, -15 * s, 9.6 * s, 19 * s, 4.8 * s);
    ctx.fillStyle = skinGrad; ctx.fill();
    ctx.strokeStyle = 'rgba(95, 52, 28, 0.45)'; ctx.lineWidth = 1.2; ctx.stroke();
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // Authentic wide stainless Sutil / Spatula Martabak for folding, oil basting & flipping!
  _drawSutilMartabak(ctx, s) {
    ctx.save();
    ctx.translate(-10 * s, -18 * s);
    ctx.rotate(-0.48);
    ctx.fillStyle = '#78411f';
    ctx.beginPath(); ctx.roundRect(-2 * s, -4.5 * s, 24 * s, 9 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = '#cfd6dc'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(-2 * s, 0); ctx.lineTo(-42 * s, 0); ctx.stroke();
    const bg = ctx.createLinearGradient(-72 * s, -14 * s, -40 * s, 14 * s);
    bg.addColorStop(0, '#eef4f8'); bg.addColorStop(0.5, '#b8c4ce'); bg.addColorStop(1, '#7d8892');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(-72 * s, -14 * s, 32 * s, 28 * s, 4 * s); ctx.fill();
    ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.3; ctx.stroke();
    ctx.restore();
  }

  // Authentic Indonesian Kape Martabak (wide flat square steel pastry chopper!)
  _drawKapeMartabak(ctx, s) {
    ctx.save();
    ctx.translate(-8 * s, -22 * s);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#8b4e24';
    ctx.beginPath(); ctx.roundRect(-14 * s, -4 * s, 28 * s, 10 * s, 4 * s); ctx.fill();
    const bg = ctx.createLinearGradient(-28 * s, -44 * s, 28 * s, -4 * s);
    bg.addColorStop(0, '#ffffff'); bg.addColorStop(0.45, '#d5dee6'); bg.addColorStop(1, '#84909c');
    ctx.fillStyle = bg;
    ctx.beginPath(); ctx.roundRect(-28 * s, -44 * s, 56 * s, 40 * s, 3 * s); ctx.fill();
    ctx.strokeStyle = '#3f4852'; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.moveTo(-26 * s, -42 * s); ctx.lineTo(26 * s, -42 * s); ctx.stroke();
    ctx.restore();
  }

  // Shiny stainless fork whipping eggs in the mug!
  _drawWhiskFork(ctx, s) {
    ctx.save();
    ctx.translate(-8 * s, -16 * s);
    ctx.rotate(-0.55);
    ctx.strokeStyle = '#dde5ed'; ctx.lineWidth = 3.2 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10 * s, 0); ctx.lineTo(-34 * s, 0); ctx.stroke();
    [-5, -1.7, 1.7, 5].forEach((dy) => {
      ctx.beginPath(); ctx.moveTo(-34 * s, dy * s); ctx.lineTo(-50 * s, dy * s); ctx.stroke();
    });
    ctx.restore();
  }

  _drawHeldCup(ctx, s) {
    ctx.save();
    ctx.translate(-12 * s, -34 * s);
    const cup = sprites.get('martabakCup');
    if (cup) ctx.drawImage(cup, -24 * s, -24 * s, 48 * s, 48 * s);
    ctx.restore();
  }

  _drawTongs(ctx, s) {
    ctx.save();
    ctx.translate(-10 * s, -16 * s);
    ctx.rotate(-0.55);
    ctx.strokeStyle = '#d8e0e8'; ctx.lineWidth = 3.2 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10 * s, 0); ctx.quadraticCurveTo(-24 * s, -12 * s, -50 * s, -4 * s);
    ctx.moveTo(10 * s, 0); ctx.quadraticCurveTo(-24 * s, 12 * s, -50 * s, 4 * s);
    ctx.stroke();
    ctx.restore();
  }

  _drawLadle(ctx, s, liquidColor) {
    ctx.save();
    ctx.translate(-10 * s, -16 * s);
    ctx.rotate(-0.55);
    ctx.strokeStyle = '#d3dbe3'; ctx.lineWidth = 3.8 * s;
    ctx.beginPath(); ctx.moveTo(14 * s, 0); ctx.lineTo(-44 * s, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(-50 * s, 0, 12 * s, 0, Math.PI * 2); ctx.fillStyle = '#9aa5af'; ctx.fill();
    ctx.beginPath(); ctx.arc(-50 * s, 0, 9 * s, 0, Math.PI * 2); ctx.fillStyle = liquidColor; ctx.fill();
    ctx.restore();
  }

  _drawShaker(ctx, s, spiceColor) {
    ctx.save();
    ctx.translate(-12 * s, -22 * s);
    ctx.rotate(-0.85);
    ctx.fillStyle = '#c5ced6'; ctx.beginPath(); ctx.roundRect(-11 * s, -22 * s, 22 * s, 32 * s, 5 * s); ctx.fill();
    ctx.fillStyle = spiceColor; ctx.fillRect(-9 * s, -10 * s, 18 * s, 14 * s);
    ctx.fillStyle = '#eef4f8'; ctx.beginPath(); ctx.roundRect(-10 * s, -28 * s, 20 * s, 8 * s, 3 * s); ctx.fill();
    ctx.restore();
  }

  _drawHeldMartabakBox(ctx, s) {
    ctx.save();
    ctx.translate(-6 * s, -42 * s);
    const box = sprites.get('martabakBoxClosed') || sprites.get('packedRoujiamo');
    if (box) ctx.drawImage(box, -40 * s, -30 * s, 80 * s, 60 * s);
    ctx.restore();
  }
}
