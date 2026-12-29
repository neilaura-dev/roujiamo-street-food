// First-Person POV Two-Hands Animator & Renderer
// Only the player's two hands are visible at the bottom foreground, dynamically holding
// a Chinese cleaver, paring knife, tongs, ladle, spice shaker, or wrapped Roujiamo!

import { textures } from './textures.js';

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
    this.left = { x: 0.14, y: 0.96, rot: 0.28, tool: 'none', grip: 0 };
    this.right = { x: 0.86, y: 0.96, rot: -0.28, tool: 'none', grip: 0 };

    // Target positions
    this.leftTarget = { x: 0.14, y: 0.96, rot: 0.28 };
    this.rightTarget = { x: 0.86, y: 0.96, rot: -0.28 };

    // Chopping slam impulse
    this.chopSwing = 0;
    this.cleaverLevel = 1;
  }

  trigger(action, data = {}) {
    this.action = action;
    this.actionTimer = 0;
    this.actionData = data;
    switch (action) {
      case 'sliceBun':
        this.actionDuration = 0.42;
        break;
      case 'grabBun':
        this.actionDuration = 0.34;
        break;
      case 'scoopMeat':
        this.actionDuration = 0.36;
        break;
      case 'stirWarmer':
        this.actionDuration = 0.48;
        break;
      case 'chop':
        this.actionDuration = 0.24;
        this.chopSwing = 1.0;
        break;
      case 'addTopping':
        this.actionDuration = 0.36;
        break;
      case 'stuffBun':
        this.actionDuration = 0.42;
        break;
      case 'wrapBun':
        this.actionDuration = 0.45;
        break;
      case 'deliverToBag':
        this.actionDuration = 0.62;
        break;
      default:
        this.actionDuration = 0.25;
    }
  }

  update(dt, layout, cleaverLevel = 1) {
    this.time += dt;
    this.cleaverLevel = cleaverLevel;
    this.chopSwing = Math.max(0, this.chopSwing - dt * 5.8);

    const idleBobL = Math.sin(this.time * 2.1) * 0.008;
    const idleBobR = Math.cos(this.time * 1.9) * 0.008;

    // Default relaxed POV hand rest positions framing bottom corners cleanly without covering buttons
    let lx = 0.14;
    let ly = 0.962 + idleBobL;
    let lrot = 0.32;
    let rx = 0.86;
    let ry = 0.962 + idleBobR;
    let rrot = -0.32;
    let rTool = 'none';
    let lTool = 'none';

    if (this.action !== 'idle') {
      this.actionTimer += dt;
      const p = Math.min(1, this.actionTimer / this.actionDuration);
      const ease = Math.sin(p * Math.PI); // 0 -> 1 -> 0 smooth reach

      const toNormX = (px) => (px !== undefined ? px / layout.w : 0.5);
      const toNormY = (py) => (py !== undefined ? py / layout.h : 0.7);

      const boardX = toNormX(layout.board.cx);
      const boardY = toNormY(layout.board.cy);
      const bunSpotX = toNormX(layout.bunSpot.cx);
      const bunSpotY = toNormY(layout.bunSpot.cy);

      if (this.action === 'grabBun') {
        const gx = toNormX(layout.grill.cx);
        const gy = toNormY(layout.grill.cy);
        rx = p < 0.5 ? lerp(0.80, gx, p * 2) : lerp(gx, bunSpotX + 0.04, (p - 0.5) * 2);
        ry = p < 0.5 ? lerp(0.92, gy + 0.04, p * 2) : lerp(gy + 0.04, bunSpotY + 0.04, (p - 0.5) * 2);
        rrot = -0.35;
        rTool = 'tongs';
      } else if (this.action === 'sliceBun') {
        // Left hand firmly steadies the crispy Baiji Mo, Right hand saws across with knife
        lx = lerp(0.20, bunSpotX - 0.11, Math.min(1, p * 2.5));
        ly = lerp(0.92, bunSpotY + 0.02, Math.min(1, p * 2.5));
        lrot = 0.45;
        const saw = Math.sin(p * Math.PI * 3.5) * 0.045;
        rx = bunSpotX + 0.1 + saw;
        ry = bunSpotY + 0.03 + Math.cos(p * Math.PI * 2) * 0.012;
        rrot = -0.78 + saw * 2;
        rTool = 'knife';
      } else if (this.action === 'scoopMeat') {
        const wx = toNormX(layout.warmer.cx);
        const wy = toNormY(layout.warmer.cy);
        rx = p < 0.48 ? lerp(0.76, wx + 0.04, p / 0.48) : lerp(wx + 0.04, boardX + 0.04, (p - 0.48) / 0.52);
        ry = p < 0.48 ? lerp(0.91, wy + 0.03, p / 0.48) : lerp(wy + 0.03, boardY + 0.04, (p - 0.48) / 0.52);
        rrot = -0.45;
        rTool = 'spatula';
      } else if (this.action === 'stirWarmer') {
        const wx = toNormX(layout.warmer.cx);
        const wy = toNormY(layout.warmer.cy);
        rx = wx + 0.05 + Math.cos(p * Math.PI * 3) * 0.05;
        ry = wy + 0.03 + Math.sin(p * Math.PI * 3) * 0.025;
        rrot = -0.5 + Math.cos(p * Math.PI * 3) * 0.25;
        rTool = 'spatula';
      } else if (this.action === 'chop') {
        // Classic Xi'an vendor posture: left hand gathers meat, right hand slams cleaver!
        lx = boardX - 0.13;
        ly = boardY + 0.03;
        lrot = 0.48;
        const lift = Math.sin(p * Math.PI);
        rx = boardX + 0.09 + (Math.random() - 0.5) * 0.008;
        ry = boardY + 0.01 - lift * 0.075;
        rrot = -0.25 + lift * 0.35;
        rTool = 'cleaver';
      } else if (this.action === 'addTopping') {
        const tx = toNormX(this.actionData.tx);
        const ty = toNormY(this.actionData.ty);
        const dx = toNormX(this.actionData.dx ?? layout.board.cx);
        const dy = toNormY(this.actionData.dy ?? layout.board.cy);
        if (p < 0.45) {
          const t = p / 0.45;
          rx = lerp(0.76, tx + 0.02, t);
          ry = lerp(0.91, ty + 0.05, t);
        } else {
          const t = (p - 0.45) / 0.55;
          rx = lerp(tx + 0.02, dx + 0.05, t);
          ry = lerp(ty + 0.05, dy + 0.02, t) - Math.sin(t * Math.PI) * 0.04;
        }
        rrot = -0.35 - ease * 0.28;
        rTool = this.actionData.tool || 'tongs';
      } else if (this.action === 'stuffBun') {
        // Left holds open bun pocket, right scoops chopped meat on flat cleaver blade into bun
        lx = lerp(0.22, bunSpotX - 0.11, ease);
        ly = lerp(0.92, bunSpotY + 0.03, ease);
        lrot = 0.4;
        rx = lerp(boardX + 0.08, bunSpotX + 0.09, Math.min(1, p * 1.4));
        ry = lerp(boardY + 0.02, bunSpotY + 0.02, Math.min(1, p * 1.4)) - ease * 0.03;
        rrot = -0.65;
        rTool = 'cleaver_scoop';
      } else if (this.action === 'wrapBun') {
        const wrX = toNormX(layout.wrapper.cx);
        const wrY = toNormY(layout.wrapper.cy);
        lx = lerp(0.22, bunSpotX - 0.08, ease);
        ly = lerp(0.92, bunSpotY + 0.04, ease);
        lrot = 0.52;
        rx = p < 0.4 ? lerp(0.78, wrX, p / 0.4) : lerp(wrX, bunSpotX + 0.08, (p - 0.4) / 0.6);
        ry = p < 0.4 ? lerp(0.92, wrY + 0.03, p / 0.4) : lerp(wrY + 0.03, bunSpotY + 0.04, (p - 0.4) / 0.6);
        rrot = -0.52;
        rTool = 'none';
      } else if (this.action === 'deliverToBag') {
        // Reach UP over the counter right into the customer's held plastic bag!
        const bagX = toNormX(this.actionData.bagX ?? layout.w * 0.5);
        const bagY = toNormY(this.actionData.bagY ?? layout.h * 0.24);
        if (p < 0.55) {
          const t = p / 0.55;
          rx = lerp(bunSpotX + 0.05, bagX + 0.02, t);
          ry = lerp(bunSpotY + 0.04, bagY + 0.03, t) - Math.sin(t * Math.PI) * 0.03;
          rTool = 'wrapped_bun';
        } else if (p < 0.78) {
          // Tuck smoothly down inside plastic bag
          const t = (p - 0.55) / 0.23;
          rx = bagX + 0.02;
          ry = lerp(bagY + 0.03, bagY + 0.08, t);
          rTool = t < 0.55 ? 'wrapped_bun' : 'none';
        } else {
          const t = (p - 0.78) / 0.22;
          rx = lerp(bagX + 0.02, 0.80, t);
          ry = lerp(bagY + 0.08, 0.92, t);
          rTool = 'none';
        }
        lx = lerp(0.20, 0.26, ease);
        ly = lerp(0.92, 0.86, ease);
        rrot = -0.18;
      }

      if (this.actionTimer >= this.actionDuration) {
        this.action = 'idle';
      }
    }

    const follow = Math.min(1, dt * 18);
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

    // Draw Left Hand (from bottom-left corner)
    this._drawHand(
      ctx,
      this.left.x * w,
      this.left.y * h,
      w * 0.08,
      h + 50,
      this.left.rot,
      'left',
      this.left.tool,
      scale
    );

    // Draw Right Hand (from bottom-right corner)
    this._drawHand(
      ctx,
      this.right.x * w,
      this.right.y * h,
      w * 0.92,
      h + 50,
      this.right.rot,
      'right',
      this.right.tool,
      scale
    );
  }

  _drawHand(ctx, hx, hy, anchorX, anchorY, rot, side, tool, scale) {
    const isLeft = side === 'left';
    const flip = isLeft ? 1 : -1;
    const s = Math.max(0.75, Math.min(1.22, scale));

    ctx.save();

    // Soft cast shadow on counter underneath hand
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(hx + (isLeft ? 8 : -8), hy + 18 * s, 32 * s, 16 * s, rot * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
    ctx.fill();
    ctx.restore();

    // Forearm & rolled street-vendor apron/shirt sleeve extending from bottom screen edge
    const angleToAnchor = Math.atan2(anchorY - hy, anchorX - hx);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angleToAnchor);

    const armLen = Math.hypot(anchorX - hx, anchorY - hy);

    // Bare lower forearm skin
    const armGrad = ctx.createLinearGradient(0, -19 * s, 0, 19 * s);
    armGrad.addColorStop(0, '#c68d65');
    armGrad.addColorStop(0.42, '#ebb992');
    armGrad.addColorStop(0.78, '#d49d74');
    armGrad.addColorStop(1, '#9c6642');

    ctx.beginPath();
    ctx.moveTo(0, -15 * s);
    ctx.lineTo(armLen * 0.55, -21 * s);
    ctx.lineTo(armLen * 0.55, 21 * s);
    ctx.lineTo(0, 15 * s);
    ctx.closePath();
    ctx.fillStyle = armGrad;
    ctx.fill();

    // Rolled dark indigo/charcoal vendor work sleeve
    const sleeveStart = Math.min(armLen * 0.45, 76 * s);
    const sleeveGrad = ctx.createLinearGradient(0, -28 * s, 0, 28 * s);
    sleeveGrad.addColorStop(0, '#1a202c');
    sleeveGrad.addColorStop(0.45, '#333e50');
    sleeveGrad.addColorStop(1, '#141821');

    ctx.beginPath();
    ctx.moveTo(sleeveStart, -23 * s);
    ctx.lineTo(armLen + 20, -32 * s);
    ctx.lineTo(armLen + 20, 32 * s);
    ctx.lineTo(sleeveStart, 23 * s);
    ctx.closePath();
    ctx.fillStyle = sleeveGrad;
    ctx.fill();

    // Cuff rim highlight
    ctx.strokeStyle = 'rgba(255, 215, 165, 0.22)';
    ctx.lineWidth = 3 * s;
    ctx.beginPath();
    ctx.moveTo(sleeveStart, -22 * s);
    ctx.lineTo(sleeveStart, 22 * s);
    ctx.stroke();
    ctx.restore();

    // Draw held tool BEHIND fingers if appropriate
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(rot);

    if (tool === 'cleaver' || tool === 'cleaver_scoop') {
      this._drawChineseCleaver(ctx, s, tool === 'cleaver_scoop');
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

    // Palm & Fingers (Anatomical warm-lit hand)
    const skinGrad = ctx.createRadialGradient(-4 * flip * s, -8 * s, 4, 0, 0, 32 * s);
    skinGrad.addColorStop(0, '#f7ccb0');
    skinGrad.addColorStop(0.58, '#e3ad86');
    skinGrad.addColorStop(1, '#b67b54');

    // Back of palm
    ctx.beginPath();
    ctx.ellipse(0, 2 * s, 21 * s, 22 * s, 0, 0, Math.PI * 2);
    ctx.fillStyle = skinGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 62, 34, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // Four curled fingers
    const holding = tool !== 'none';
    const fingerLen = holding ? 16 * s : 23 * s;
    const fingerOffsets = [-13, -4.5, 4.5, 13];
    fingerOffsets.forEach((fx, idx) => {
      const fLen = fingerLen - (idx === 0 || idx === 3 ? 3.5 * s : 0);
      ctx.save();
      ctx.translate(fx * s, -15 * s);
      ctx.rotate((fx * 0.012) * flip);
      ctx.beginPath();
      ctx.roundRect(-4.2 * s, -fLen, 8.4 * s, fLen + 5 * s, 4.2 * s);
      ctx.fillStyle = skinGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(110, 62, 34, 0.42)';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Subtle knuckle crease & fingernail highlight
      ctx.fillStyle = 'rgba(255, 232, 218, 0.48)';
      ctx.beginPath();
      ctx.ellipse(0, -fLen + 3.2 * s, 2.5 * s, 2.2 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // Thumb on the inner side
    ctx.save();
    ctx.translate(18 * flip * s, -3 * s);
    ctx.rotate(-0.55 * flip);
    ctx.beginPath();
    ctx.roundRect(-5 * s, -16 * s, 10 * s, 20 * s, 5 * s);
    ctx.fillStyle = skinGrad;
    ctx.fill();
    ctx.strokeStyle = 'rgba(110, 62, 34, 0.45)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  // Iconic Rectangular Chinese Cleaver (菜刀)
  _drawChineseCleaver(ctx, s, hasMeat = false) {
    ctx.save();
    ctx.translate(-12 * s, -18 * s);
    ctx.rotate(-0.52);

    // Motion blur arc during chop impact!
    if (this.chopSwing > 0.15 && !hasMeat) {
      ctx.save();
      ctx.globalAlpha = this.chopSwing * 0.4;
      ctx.fillStyle = '#fff5e0';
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
    ctx.roundRect(-4 * s, -6 * s, 32 * s, 12 * s, 5 * s);
    ctx.fill();
    ctx.strokeStyle = '#331708';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Steel collar bolster
    ctx.fillStyle = '#bfc8d1';
    ctx.fillRect(-10 * s, -7 * s, 8 * s, 14 * s);

    // Heavy rectangular forged steel blade
    const bladeGrad = ctx.createLinearGradient(-74 * s, -32 * s, -8 * s, 16 * s);
    const isUpgraded = this.cleaverLevel >= 3;
    bladeGrad.addColorStop(0, isUpgraded ? '#3a4149' : '#6f7882');
    bladeGrad.addColorStop(0.55, isUpgraded ? '#9aa6b2' : '#c6cfd6');
    bladeGrad.addColorStop(0.84, '#eef3f7');
    bladeGrad.addColorStop(1, '#ffffff');

    ctx.beginPath();
    ctx.roundRect(-78 * s, -26 * s, 70 * s, 40 * s, [4 * s, 3 * s, 2 * s, 6 * s]);
    ctx.fillStyle = bladeGrad;
    ctx.fill();
    ctx.strokeStyle = '#404850';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Forged steel hanging hole
    ctx.beginPath();
    ctx.arc(-68 * s, -17 * s, 3.2 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#1b120e';
    ctx.fill();

    // Razor edge glint
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-74 * s, 12.5 * s);
    ctx.lineTo(-10 * s, 12.5 * s);
    ctx.stroke();

    // If scooping meat onto bun, draw juicy chopped mound resting on flat cleaver blade!
    if (hasMeat) {
      ctx.fillStyle = '#8b2f15';
      ctx.beginPath();
      ctx.ellipse(-44 * s, -5 * s, 20 * s, 12 * s, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38a13c';
      ctx.beginPath();
      ctx.arc(-48 * s, -7 * s, 3.2 * s, 0, Math.PI * 2);
      ctx.arc(-37 * s, -4 * s, 2.8 * s, 0, Math.PI * 2);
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

    const grad = ctx.createLinearGradient(-56 * s, 0, -4 * s, 0);
    grad.addColorStop(0, '#eef4f8');
    grad.addColorStop(1, '#9ca6b0');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(-4 * s, -5 * s);
    ctx.lineTo(-56 * s, 0);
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
    ctx.lineTo(-44 * s, 0);
    ctx.stroke();
    ctx.fillStyle = '#b4bec7';
    ctx.beginPath();
    ctx.roundRect(-64 * s, -11 * s, 24 * s, 22 * s, 4 * s);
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
    ctx.quadraticCurveTo(-24 * s, -12 * s, -52 * s, -4 * s);
    ctx.moveTo(10 * s, 0);
    ctx.quadraticCurveTo(-24 * s, 12 * s, -52 * s, 4 * s);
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
    ctx.lineTo(-46 * s, 0);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(-52 * s, 0, 12 * s, 0, Math.PI * 2);
    ctx.fillStyle = '#9aa5af';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(-52 * s, 0, 9 * s, 0, Math.PI * 2);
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
    ctx.translate(-6 * s, -40 * s);
    if (textures.bunWhole && textures.wrapperSprite) {
      ctx.drawImage(textures.bunWhole, -34 * s, -36 * s, 68 * s, 54 * s);
      ctx.drawImage(textures.wrapperSprite, -35 * s, -16 * s, 70 * s, 74 * s);
    }
    ctx.restore();
  }
}
