// First-Person POV Two-Hands Animator & Renderer
// Features Signature Indonesian Roujiamo DUAL CLEAVERS (Dua Pisau Cincang Kembar Kiri-Kanan!)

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

    // Current smooth positions (normalized 0..1 of canvas width/height)
    // Rest cleanly below the LPG & flame controls when idle so ZERO buttons/text are ever covered!
    this.left = { x: 0.08, y: 1.02, rot: 0.24, tool: 'none' };
    this.right = { x: 0.92, y: 1.02, rot: -0.24, tool: 'none' };

    // Alternating dual-cleaver slam impulse
    this.leftChopSwing = 0;
    this.rightChopSwing = 0;
    this.lastChopSide = 0; // 0 = left, 1 = right
    this.cleaverLevel = 1;
  }

  trigger(action, data = {}) {
    this.action = action;
    this.actionTimer = 0;
    this.actionData = data;
    switch (action) {
      case 'dualChop':
        this.actionDuration = 0.28;
        this.lastChopSide = data.side ?? (1 - this.lastChopSide);
        if (this.lastChopSide === 0) this.leftChopSwing = 1.0;
        else this.rightChopSwing = 1.0;
        break;
      case 'sliceBun':
        this.actionDuration = 0.40;
        break;
      case 'grabBun':
        this.actionDuration = 0.32;
        break;
      case 'addMeatBatch':
        this.actionDuration = 0.42;
        break;
      case 'addTopping':
        this.actionDuration = 0.34;
        break;
      case 'stuffBun':
        this.actionDuration = 0.40;
        break;
      case 'wrapBun':
        this.actionDuration = 0.42;
        break;
      case 'slideGlass':
        this.actionDuration = 0.34;
        break;
      case 'deliverToBag':
        this.actionDuration = 0.72;
        break;
      default:
        this.actionDuration = 0.25;
    }
  }

  update(dt, layout, cleaverLevel = 1) {
    this.time += dt;
    this.cleaverLevel = cleaverLevel;
    this.leftChopSwing = Math.max(0, this.leftChopSwing - dt * 6.0);
    this.rightChopSwing = Math.max(0, this.rightChopSwing - dt * 6.0);

    const idleBobL = Math.sin(this.time * 2.0) * 0.004;
    const idleBobR = Math.cos(this.time * 1.8) * 0.004;

    // Rest neatly along the bottom 22px edge below stoveBay so LPG & Flame buttons are 100% unobstructed!
    let lx = 0.08;
    let ly = 1.025 + idleBobL;
    let lrot = 0.24;
    let rx = 0.92;
    let ry = 1.025 + idleBobR;
    let rrot = -0.24;
    let lTool = 'none';
    let rTool = 'none';

    if (this.action !== 'idle') {
      this.actionTimer += dt;
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const ease = Math.sin(p * Math.PI);

      const toNormX = (px) => (px !== undefined ? px / layout.w : 0.5);
      const toNormY = (py) => (py !== undefined ? py / layout.h : 0.7);

      const activeZone = (this.actionData.panKey && layout.meatZones && layout.meatZones[this.actionData.panKey]) || layout.meatZone;
      const meatX = toNormX(activeZone.cx);
      const meatY = toNormY(activeZone.cy);
      const bunSpotX = toNormX(layout.bunSpot.cx);
      const bunSpotY = toNormY(layout.bunSpot.cy);

      if (this.action === 'dualChop') {
        // BOTH HANDS hold gleaming cleavers and alternate rapid rhythmic strikes!
        const liftL = this.lastChopSide === 0 ? Math.sin(p * Math.PI) : Math.sin(p * Math.PI) * 0.32;
        const liftR = this.lastChopSide === 1 ? Math.sin(p * Math.PI) : Math.sin(p * Math.PI) * 0.32;

        lx = meatX - 0.11 + (this.lastChopSide === 0 ? 0.025 : -0.01);
        ly = meatY + 0.02 - liftL * 0.085;
        lrot = 0.28 - liftL * 0.38;
        lTool = 'cleaver';

        rx = meatX + 0.11 + (this.lastChopSide === 1 ? -0.025 : 0.01);
        ry = meatY + 0.02 - liftR * 0.085;
        rrot = -0.28 + liftR * 0.38;
        rTool = 'cleaver';
      } else if (this.action === 'grabBun') {
        const gx = toNormX(layout.bunWarmZone.cx);
        const gy = toNormY(layout.bunWarmZone.cy);
        rx = p < 0.5 ? lerp(0.86, gx, p * 2) : lerp(gx, bunSpotX + 0.04, (p - 0.5) * 2);
        ry = p < 0.5 ? lerp(0.95, gy + 0.04, p * 2) : lerp(gy + 0.04, bunSpotY + 0.04, (p - 0.5) * 2);
        rrot = -0.35;
        rTool = 'tongs';
      } else if (this.action === 'sliceBun') {
        lx = lerp(0.16, bunSpotX - 0.10, Math.min(1, p * 2.5));
        ly = lerp(0.95, bunSpotY + 0.02, Math.min(1, p * 2.5));
        lrot = 0.44;
        const saw = Math.sin(p * Math.PI * 3.5) * 0.045;
        rx = bunSpotX + 0.10 + saw;
        ry = bunSpotY + 0.03 + Math.cos(p * Math.PI * 2) * 0.01;
        rrot = -0.78 + saw * 2;
        rTool = 'knife';
      } else if (this.action === 'addMeatBatch') {
        lx = lerp(0.14, meatX - 0.08, ease);
        ly = lerp(0.95, meatY + 0.05, ease);
        rx = lerp(0.86, meatX + 0.08, ease);
        ry = lerp(0.95, meatY + 0.03, ease);
        rTool = 'spatula';
      } else if (this.action === 'addTopping') {
        const tx = toNormX(this.actionData.tx);
        const ty = toNormY(this.actionData.ty);
        const dx = toNormX(this.actionData.dx ?? layout.meatZone.cx);
        const dy = toNormY(this.actionData.dy ?? layout.meatZone.cy);
        if (p < 0.44) {
          const t = p / 0.44;
          rx = lerp(0.84, tx + 0.02, t);
          ry = lerp(0.94, ty + 0.05, t);
        } else {
          const t = (p - 0.44) / 0.56;
          rx = lerp(tx + 0.02, dx + 0.04, t);
          ry = lerp(ty + 0.05, dy + 0.02, t) - Math.sin(t * Math.PI) * 0.04;
        }
        rrot = -0.35 - ease * 0.25;
        rTool = this.actionData.tool || 'tongs';
      } else if (this.action === 'stuffBun') {
        lx = lerp(0.16, bunSpotX - 0.10, ease);
        ly = lerp(0.95, bunSpotY + 0.03, ease);
        lrot = 0.4;
        rx = lerp(meatX + 0.06, bunSpotX + 0.08, Math.min(1, p * 1.4));
        ry = lerp(meatY + 0.02, bunSpotY + 0.02, Math.min(1, p * 1.4)) - ease * 0.03;
        rrot = -0.62;
        rTool = 'cleaver_scoop';
      } else if (this.action === 'wrapBun') {
        const wrX = toNormX(layout.wrapper.cx);
        const wrY = toNormY(layout.wrapper.cy);
        lx = lerp(0.16, bunSpotX - 0.08, ease);
        ly = lerp(0.95, bunSpotY + 0.04, ease);
        lrot = 0.5;
        rx = p < 0.4 ? lerp(0.84, wrX, p / 0.4) : lerp(wrX, bunSpotX + 0.08, (p - 0.4) / 0.6);
        ry = p < 0.4 ? lerp(0.94, wrY + 0.03, p / 0.4) : lerp(wrY + 0.03, bunSpotY + 0.04, (p - 0.4) / 0.6);
        rrot = -0.5;
      } else if (this.action === 'slideGlass') {
        const gx = toNormX(this.actionData.gx ?? layout.w * 0.5);
        const gy = toNormY(this.actionData.gy ?? layout.streetH * 0.72);
        rx = lerp(0.84, gx, ease);
        ry = lerp(0.94, gy + 0.04, ease);
        rrot = -0.18;
      } else if (this.action === 'deliverToBag') {
        // Reaches smoothly UP through the opened sliding glass into the customer's plastic bag!
        const bagX = toNormX(this.actionData.bagX ?? layout.w * 0.36);
        const bagY = toNormY(this.actionData.bagY ?? layout.streetH * 0.78);
        if (p < 0.22) {
          // Wait briefly as glass slides open while lifting bun
          const t = p / 0.22;
          rx = lerp(bunSpotX + 0.04, bagX + 0.02, t * 0.35);
          ry = lerp(bunSpotY + 0.02, bagY + 0.16, t);
          rTool = 'wrapped_bun';
        } else if (p < 0.58) {
          const t = (p - 0.22) / 0.36;
          rx = lerp(bunSpotX + 0.02, bagX + 0.02, t);
          ry = lerp(bagY + 0.16, bagY + 0.02, t) - Math.sin(t * Math.PI) * 0.02;
          rTool = 'wrapped_bun';
        } else if (p < 0.78) {
          const t = (p - 0.58) / 0.20;
          rx = bagX + 0.02;
          ry = lerp(bagY + 0.02, bagY + 0.08, t);
          rTool = t < 0.5 ? 'wrapped_bun' : 'none';
        } else {
          const t = (p - 0.78) / 0.22;
          rx = lerp(bagX + 0.02, 0.86, t);
          ry = lerp(bagY + 0.08, 0.96, t);
          rTool = 'none';
        }
        lx = lerp(0.14, 0.22, ease);
        ly = lerp(0.96, 0.90, ease);
        rrot = -0.18;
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
    this._drawHand(
      ctx,
      this.left.x * w,
      this.left.y * h,
      w * 0.04,
      h + 62,
      this.left.rot,
      'left',
      this.left.tool,
      scale
    );

    this._drawHand(
      ctx,
      this.right.x * w,
      this.right.y * h,
      w * 0.96,
      h + 62,
      this.right.rot,
      'right',
      this.right.tool,
      scale
    );
    ctx.restore();
  }

  _drawHand(ctx, hx, hy, anchorX, anchorY, rot, side, tool, scale) {
    const isLeft = side === 'left';
    const flip = isLeft ? 1 : -1;
    const s = Math.max(0.75, Math.min(1.18, scale));

    ctx.save();

    // Soft cast shadow on aluminum table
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
    armGrad.addColorStop(0, '#b57b52');
    armGrad.addColorStop(0.45, '#dfa77f');
    armGrad.addColorStop(0.8, '#c68d65');
    armGrad.addColorStop(1, '#8c5736');

    ctx.beginPath();
    ctx.moveTo(0, -14 * s);
    ctx.lineTo(armLen * 0.56, -20 * s);
    ctx.lineTo(armLen * 0.56, 20 * s);
    ctx.lineTo(0, 14 * s);
    ctx.closePath();
    ctx.fillStyle = armGrad;
    ctx.fill();

    const sleeveStart = Math.min(armLen * 0.44, 72 * s);
    const sleeveGrad = ctx.createLinearGradient(0, -26 * s, 0, 26 * s);
    sleeveGrad.addColorStop(0, '#18222e');
    sleeveGrad.addColorStop(0.45, '#2d3d52');
    sleeveGrad.addColorStop(1, '#10161f');
    ctx.beginPath();
    ctx.moveTo(sleeveStart, -22 * s);
    ctx.lineTo(armLen + 20, -30 * s);
    ctx.lineTo(armLen + 20, 30 * s);
    ctx.lineTo(sleeveStart, 22 * s);
    ctx.closePath();
    ctx.fillStyle = sleeveGrad;
    ctx.fill();
    ctx.restore();

    // Held tool + Hand
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(rot);

    if (tool === 'cleaver' || tool === 'cleaver_scoop') {
      this._drawCleaver(ctx, s, isLeft, tool === 'cleaver_scoop');
    } else if (tool === 'knife') {
      this._drawParingKnife(ctx, s);
    } else if (tool === 'spatula') {
      this._drawSpatula(ctx, s);
    } else if (tool === 'tongs') {
      this._drawTongs(ctx, s);
    } else if (tool === 'ladle') {
      this._drawLadle(ctx, s, this.actionData.color || '#8c2b10');
    } else if (tool === 'shaker') {
      this._drawShaker(ctx, s, this.actionData.color || '#d6a452');
    } else if (tool === 'wrapped_bun') {
      this._drawHeldWrappedBun(ctx, s);
    }

    // Anatomical Palm & Fingers
    const skinGrad = ctx.createRadialGradient(-4 * flip * s, -8 * s, 4, 0, 0, 30 * s);
    skinGrad.addColorStop(0, '#ecc09f');
    skinGrad.addColorStop(0.58, '#d49a72');
    skinGrad.addColorStop(1, '#a56b46');

    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 20 * s, 21 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = skinGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(95, 52, 28, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const holding = tool !== 'none';
    const fingerLen = holding ? 15 * s : 21 * s;
    const fingerOffsets = [-12.5, -4.2, 4.2, 12.5];
    fingerOffsets.forEach((fx, idx) => {
      const fLen = fingerLen - (idx === 0 || idx === 3 ? 3.2 * s : 0);
      ctx.save();
      ctx.translate(fx * s, -14 * s);
      ctx.rotate((fx * 0.012) * flip);
      ctx.beginPath();
      ctx.roundRect(-4 * s, -fLen, 8 * s, fLen + 5 * s, 4 * s);
      ctx.fillStyle = skinGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(95, 52, 28, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 232, 218, 0.46)';
      ctx.beginPath();
      ctx.ellipse(0, -fLen + 3 * s, 2.4 * s, 2.0 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Thumb
    ctx.save();
    ctx.translate(17 * flip * s, -3 * s);
    ctx.rotate(-0.55 * flip);
    ctx.beginPath();
    ctx.roundRect(-4.8 * s, -15 * s, 9.6 * s, 19 * s, 4.8 * s);
    ctx.fillStyle = skinGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(95, 52, 28, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // Twin Forged Cleaver (mirrors cleanly for Left Hand & Right Hand!)
  _drawCleaver(ctx, s, isLeft, hasMeat = false) {
    ctx.save();
    if (isLeft) {
      ctx.scale(-1, 1);
    }
    ctx.translate(-10 * s, -18 * s);
    ctx.rotate(-0.48);

    const swing = isLeft ? this.leftChopSwing : this.rightChopSwing;
    if (swing > 0.15 && !hasMeat) {
      ctx.save();
      ctx.globalAlpha = swing * 0.45;
      ctx.fillStyle = '#fff8e6';
      ctx.beginPath();
      ctx.arc(-34 * s, -22 * s, 42 * s, -0.9, 0.5);
      ctx.fill();
      ctx.restore();
    }

    // Wooden handle
    const handleGrad = ctx.createLinearGradient(0, -6 * s, 0, 6 * s);
    handleGrad.addColorStop(0, '#78411f');
    handleGrad.addColorStop(0.5, '#a86335');
    handleGrad.addColorStop(1, '#522810');
    ctx.fillStyle = handleGrad;
    ctx.beginPath();
    ctx.roundRect(-4 * s, -5.5 * s, 30 * s, 11 * s, 5 * s);
    ctx.fill();
    ctx.strokeStyle = '#331708';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#bfc8d1';
    ctx.fillRect(-10 * s, -6.5 * s, 8 * s, 13 * s);

    // Rectangular forged steel blade
    const bladeGrad = ctx.createLinearGradient(-72 * s, -30 * s, -8 * s, 16 * s);
    const isUpgraded = this.cleaverLevel >= 3;
    bladeGrad.addColorStop(0, isUpgraded ? '#3a4149' : '#6f7882');
    bladeGrad.addColorStop(0.55, isUpgraded ? '#9aa6b2' : '#c6cfd6');
    bladeGrad.addColorStop(0.84, '#eef3f7');
    bladeGrad.addColorStop(1, '#ffffff');

    ctx.beginPath();
    ctx.roundRect(-74 * s, -25 * s, 66 * s, 38 * s, [4 * s, 3 * s, 2 * s, 6 * s]);
    ctx.fillStyle = bladeGrad;
    ctx.fill();
    ctx.strokeStyle = '#404850';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(-64 * s, -16 * s, 3 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#1b120e';
    ctx.fill();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 1.8 * s;
    ctx.beginPath();
    ctx.moveTo(-70 * s, 11.5 * s);
    ctx.lineTo(-10 * s, 11.5 * s);
    ctx.stroke();

    if (hasMeat) {
      ctx.fillStyle = '#8b2f15';
      ctx.beginPath();
      ctx.ellipse(-42 * s, -4 * s, 19 * s, 11 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38a13c';
      ctx.beginPath();
      ctx.arc(-46 * s, -6 * s, 3 * s, 0, Math.PI * 2);
      ctx.arc(-35 * s, -3 * s, 2.6 * s, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  _drawParingKnife(ctx, s) {
    ctx.save();
    ctx.translate(-8 * s, -14 * s);
    ctx.rotate(-0.3);
    ctx.fillStyle = '#4a2511';
    ctx.beginPath();
    ctx.roundRect(-4 * s, -5 * s, 26 * s, 10 * s, 4 * s);
    ctx.fill();

    const grad = ctx.createLinearGradient(-54 * s, 0, -4 * s, 0);
    grad.addColorStop(0, '#eef4f8');
    grad.addColorStop(1, '#9ca6b0');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-4 * s, -5 * s);
    ctx.lineTo(-54 * s, 0);
    ctx.lineTo(-4 * s, 6 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#58626b';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  _drawSpatula(ctx, s) {
    ctx.save();
    ctx.translate(-10 * s, -18 * s);
    ctx.rotate(-0.5);
    ctx.strokeStyle = '#cfd6dc';
    ctx.lineWidth = 4 * s;
    ctx.beginPath();
    ctx.moveTo(12 * s, 0);
    ctx.lineTo(-42 * s, 0);
    ctx.stroke();
    ctx.fillStyle = '#b4bec7';
    ctx.beginPath();
    ctx.roundRect(-62 * s, -11 * s, 24 * s, 22 * s, 4 * s);
    ctx.fill();
    ctx.strokeStyle = '#5e666e';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();
  }

  _drawTongs(ctx, s) {
    ctx.save();
    ctx.translate(-10 * s, -16 * s);
    ctx.rotate(-0.55);
    ctx.strokeStyle = '#d8e0e8';
    ctx.lineWidth = 3.2 * s;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10 * s, 0);
    ctx.quadraticCurveTo(-24 * s, -12 * s, -50 * s, -4 * s);
    ctx.moveTo(10 * s, 0);
    ctx.quadraticCurveTo(-24 * s, 12 * s, -50 * s, 4 * s);
    ctx.stroke();
    ctx.restore();
  }

  _drawLadle(ctx, s, liquidColor) {
    ctx.save();
    ctx.translate(-10 * s, -16 * s);
    ctx.rotate(-0.55);
    ctx.strokeStyle = '#d3dbe3';
    ctx.lineWidth = 3.8 * s;
    ctx.beginPath();
    ctx.moveTo(14 * s, 0);
    ctx.lineTo(-44 * s, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-50 * s, 0, 12 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#9aa5af';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-50 * s, 0, 9 * s, 0, Math.PI * 2);
    ctx.fillStyle = liquidColor;
    ctx.fill();
    ctx.restore();
  }

  _drawShaker(ctx, s, spiceColor) {
    ctx.save();
    ctx.translate(-12 * s, -22 * s);
    ctx.rotate(-0.85);
    ctx.fillStyle = '#c5ced6';
    ctx.beginPath();
    ctx.roundRect(-11 * s, -22 * s, 22 * s, 32 * s, 5 * s);
    ctx.fill();
    ctx.fillStyle = spiceColor;
    ctx.fillRect(-9 * s, -10 * s, 18 * s, 14 * s);
    ctx.fillStyle = '#eef4f8';
    ctx.beginPath();
    ctx.roundRect(-10 * s, -28 * s, 20 * s, 8 * s, 3 * s);
    ctx.fill();
    ctx.restore();
  }

  _drawHeldWrappedBun(ctx, s) {
    ctx.save();
    ctx.translate(-6 * s, -42 * s);
    const packed = sprites.get('packedRoujiamo');
    if (packed) {
      ctx.drawImage(packed, -36 * s, -36 * s, 72 * s, 72 * s);
    } else {
      const bunImg = sprites.get('bunWhole');
      const wrapImg = sprites.get('wrapper');
      if (bunImg && wrapImg) {
        ctx.drawImage(bunImg, -34 * s, -36 * s, 68 * s, 54 * s);
        ctx.drawImage(wrapImg, -35 * s, -16 * s, 70 * s, 74 * s);
      }
    }
    ctx.restore();
  }
}
