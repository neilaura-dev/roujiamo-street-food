// 60fps Realistic Water, Rain & Culinary Particle Engine:
// - Atmospheric soft falling water droplets (NO harsh flat lines!)
// - Realistic optical-refraction water beads & trickling rivulets clinging to the Sliding Glass!
// - Gravity-swelling water droplets dripping realistically off the Sloped Cart Roof Eaves with splashes!
// - Rich steam wisps, sizzle sparks, dual-cleaver meat & egg bursts, Rupiah popups

export class ParticleSystem {
  constructor() {
    this.steam = [];
    this.bits = [];
    this.rainMist = [];   // Soft atmospheric falling rain droplets in background
    this.glassDrops = []; // Persistent realistic water droplets sliding down the glass pane!
    this.glassTrails = []; // Micro-beads left behind by sliding glass droplets
    this.eaveDrips = [];  // Realistic swelling & detaching water drops along the sloped roof edge
    this.splashes = [];   // Splash crowns & ripples where roof drips land
    this.popups = [];
    this.fireworks = [];  // New Year 2027 & festival fireworks in sky!
    this.fireworkTimer = 1.6;
    this.snowflakes = []; // 4-season real snow for winter locations!
    this._steamSprite = null; // Pre-rendered offscreen soft steam sprite (ZERO per-frame radial gradients -> cool mobile GPU!)
  }

  _getSteamSprite() {
    if (this._steamSprite) return this._steamSprite;
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const gctx = c.getContext('2d');
    if (gctx) {
      const grad = gctx.createRadialGradient(16, 16, 1, 16, 16, 16);
      grad.addColorStop(0, 'rgba(255, 245, 232, 1)');
      grad.addColorStop(0.55, 'rgba(255, 235, 215, 0.45)');
      grad.addColorStop(1, 'rgba(255, 235, 215, 0)');
      gctx.fillStyle = grad;
      gctx.fillRect(0, 0, 32, 32);
    }
    this._steamSprite = c;
    return c;
  }

  spawnSteam(x, y, count = 1, scale = 1, alpha = 0.25) {
    for (let i = 0; i < count; i++) {
      if (this.steam.length > 48) break;
      this.steam.push({
        x: x + (Math.random() - 0.5) * 32 * scale,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 10,
        vy: -(18 + Math.random() * 24) * scale,
        r: (8 + Math.random() * 10) * scale,
        grow: 12 + Math.random() * 14,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.85,
        alpha
      });
    }
  }

  spawnChopBurst(x, y, colors = ['#8c2c13', '#c45b2c', '#38a13c'], count = 11) {
    for (let i = 0; i < count; i++) {
      if (this.bits.length > 170) break;
      const ang = -Math.PI * (0.08 + Math.random() * 0.84);
      const speed = 55 + Math.random() * 140;
      this.bits.push({
        x: x + (Math.random() - 0.5) * 26,
        y: y + (Math.random() - 0.5) * 12,
        vx: Math.cos(ang) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.72,
        vy: -Math.abs(Math.sin(ang) * speed) - 22,
        gravity: 470,
        size: 2.2 + Math.random() * 3.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.25,
        shape: Math.random() > 0.4 ? 'rect' : 'circle'
      });
    }
    this.spawnSteam(x, y - 6, 3, 0.9, 0.28);
  }

  spawnSplash(x, y, color, isPowder = false, count = 15) {
    for (let i = 0; i < count; i++) {
      if (this.bits.length > 170) break;
      this.bits.push({
        x: x + (Math.random() - 0.5) * (isPowder ? 40 : 22),
        y: y - 16 + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * (isPowder ? 55 : 95),
        vy: isPowder ? (25 + Math.random() * 45) : (-45 + Math.random() * 30),
        gravity: isPowder ? 110 : 380,
        size: isPowder ? (1.4 + Math.random() * 2.1) : (2.4 + Math.random() * 3.2),
        color,
        rot: Math.random() * 6,
        vrot: 0,
        life: 0,
        maxLife: isPowder ? 0.45 + Math.random() * 0.25 : 0.32 + Math.random() * 0.2,
        shape: 'circle'
      });
    }
  }

  spawnCrumbs(x, y) {
    this.spawnChopBurst(x, y, ['#f3cc86', '#c98638', '#fff0cf'], 9);
  }

  spawnSizzleSparks(x, y, count = 6) {
    for (let i = 0; i < count; i++) {
      if (this.bits.length > 170) break;
      this.bits.push({
        x: x + (Math.random() - 0.5) * 56,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 50,
        vy: -(38 + Math.random() * 68),
        gravity: 240,
        size: 1.5 + Math.random() * 2.0,
        color: Math.random() > 0.3 ? '#ffd98a' : '#ff903b',
        rot: 0,
        vrot: 0,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.2,
        shape: 'circle'
      });
    }
  }

  spawnPopup(x, y, text, color = '#ffe082', size = 15) {
    if (this.popups.length >= 22) this.popups.shift();
    // Stagger Y cleanly when rapid taps spawn multiple popups near the same station so text never overlaps!
    let sy = y;
    for (let guard = 0; guard < 5; guard++) {
      const clash = this.popups.some((p) => p.life < 0.55 && Math.abs(p.x - x) < 72 && Math.abs(p.y - sy) < 16);
      if (!clash) break;
      sy -= 16;
    }
    this.popups.push({
      x,
      y: sy,
      vy: -40,
      text,
      color,
      size,
      life: 0,
      maxLife: 1.25
    });
  }

  spawnFirework(width, eaveY, streetH) {
    const palettes = [
      ['#fde047', '#f59e0b', '#fffbeb'],
      ['#f43f5e', '#fb7185', '#fde68a'],
      ['#38bdf8', '#7dd3fc', '#ffffff'],
      ['#4ade80', '#a7f3d0', '#fef08a'],
      ['#c084fc', '#f472b6', '#ffffff']
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const cx = width * (0.14 + Math.random() * 0.72);
    const cy = eaveY + (streetH - eaveY) * (0.14 + Math.random() * 0.30);
    const count = 18 + Math.floor(Math.random() * 10);
    for (let i = 0; i < count; i++) {
      if (this.fireworks.length > 110) break;
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
      const spd = 28 + Math.random() * 68;
      this.fireworks.push({
        x: cx,
        y: cy,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 12,
        color: pal[i % pal.length],
        size: 1.4 + Math.random() * 1.9,
        life: 0,
        maxLife: 0.75 + Math.random() * 0.55
      });
    }
  }

  update(dt, width, streetH, eaveY, isRaining, opts = {}) {
    const isSnowing = !!opts.isSnowing;
    const fireworksActive = !!opts.fireworksActive;

    // Fireworks update & periodic launch during New Year 2027 / Festive Nights!
    if (fireworksActive) {
      this.fireworkTimer -= dt;
      if (this.fireworkTimer <= 0) {
        this.fireworkTimer = 1.6 + Math.random() * 2.4;
        this.spawnFirework(width, eaveY, streetH);
        opts.onFirework?.();
      }
    }
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      fw.life += dt;
      if (fw.life >= fw.maxLife) {
        this.fireworks.splice(i, 1);
        continue;
      }
      fw.vy += 42 * dt;
      fw.vx *= 0.985;
      fw.x += fw.vx * dt;
      fw.y += fw.vy * dt;
    }

    // 4-Season Snowfall
    if (isSnowing && this.snowflakes.length < 95 && Math.random() < dt * 28) {
      this.snowflakes.push({
        x: Math.random() * (width + 40) - 20,
        y: eaveY - 8,
        r: 1.2 + Math.random() * 2.3,
        vy: 26 + Math.random() * 38,
        drift: Math.random() * Math.PI * 2,
        alpha: 0.55 + Math.random() * 0.42
      });
    }
    for (let i = this.snowflakes.length - 1; i >= 0; i--) {
      const sn = this.snowflakes[i];
      sn.drift += dt * 2.1;
      sn.x += Math.sin(sn.drift) * 18 * dt;
      sn.y += sn.vy * dt;
      if (sn.y > streetH + 6) this.snowflakes.splice(i, 1);
    }
    // Steam
    for (let i = this.steam.length - 1; i >= 0; i--) {
      const p = this.steam[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.steam.splice(i, 1);
        continue;
      }
      p.x += (p.vx + Math.sin(p.life * 4 + i) * 9) * dt;
      p.y += p.vy * dt;
      p.r += p.grow * dt;
    }

    // Culinary bits
    for (let i = this.bits.length - 1; i >= 0; i--) {
      const b = this.bits[i];
      b.life += dt;
      if (b.life >= b.maxLife) {
        this.bits.splice(i, 1);
        continue;
      }
      b.vy += b.gravity * dt;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rot += b.vrot * dt;
    }

    // Popups
    for (let i = this.popups.length - 1; i >= 0; i--) {
      const f = this.popups[i];
      f.life += dt;
      if (f.life >= f.maxLife) {
        this.popups.splice(i, 1);
        continue;
      }
      f.y += f.vy * dt;
      f.vy *= 0.96;
    }

    // ===== 1) SOFT ATMOSPHERIC BACKGROUND RAIN DROPLETS (Thermal-optimized mobile caps!) =====
    if (isRaining) {
      for (let k = 0; k < 3; k++) {
        if (this.rainMist.length < 68) {
          const depth = Math.random(); // 0 = far bokeh mist, 1 = mid-ground glistening droplet
          this.rainMist.push({
            x: Math.random() * (width + 80),
            y: eaveY - 12 - Math.random() * 25,
            depth,
            speed: 220 + depth * 280,
            r: 0.7 + depth * 1.15,
            stretch: 4.5 + depth * 9.5,
            alpha: 0.10 + depth * 0.22
          });
        }
      }

      // ===== 2) REALISTIC WATER DROPLETS LANDING & SLIDING ON THE SLIDING GLASS =====
      if (this.glassDrops.length < 30 && Math.random() < dt * 9) {
        // Normalized coords (nx: 0..1 of glass pane width, ny: 0..1 of glass height)
        const r = 1.4 + Math.random() * 2.5;
        this.glassDrops.push({
          nx: 0.04 + Math.random() * 0.92,
          ny: 0.03 + Math.random() * 0.72,
          r,
          vy: 0,
          wigglePhase: Math.random() * Math.PI * 2,
          moving: r > 3.1,
          age: 0,
          trailTick: 0
        });
      }

      // ===== 3) REALISTIC WATER DROPLETS ACCUMULATING & DRIPPING OFF SLOPED CART ROOF =====
      if (this.eaveDrips.length < 22 && Math.random() < dt * 8.5) {
        // Align drips along the corrugated valleys of the sloped cart roof lip
        const valleys = 16;
        const idx = Math.floor(Math.random() * valleys);
        const x = (width / valleys) * (idx + 0.5) + (Math.random() - 0.5) * 3;
        this.eaveDrips.push({
          x,
          y: eaveY + 1,
          vy: 0,
          swell: 0.15,          // 0..1 swelling phase hanging on roof edge
          swellSpeed: 0.9 + Math.random() * 0.9,
          maxR: 2.3 + Math.random() * 1.3,
          falling: false
        });
      }
    }

    // Update atmospheric rain droplets
    for (let i = this.rainMist.length - 1; i >= 0; i--) {
      const r = this.rainMist[i];
      r.x -= r.speed * 0.18 * dt;
      r.y += r.speed * dt;
      if (r.y > streetH + 10) {
        if (r.depth > 0.65 && Math.random() < 0.25 && this.splashes.length < 34) {
          this.splashes.push({
            x: r.x,
            y: streetH - 2,
            r: 1.2,
            maxR: 5 + Math.random() * 4,
            life: 0,
            maxLife: 0.28,
            crown: false
          });
        }
        this.rainMist.splice(i, 1);
      }
    }

    // Update persistent water droplets on the glass pane!
    for (let i = this.glassDrops.length - 1; i >= 0; i--) {
      const gd = this.glassDrops[i];
      gd.age += dt;
      if (isRaining) {
        // Slowly collect mist until heavy enough to break surface tension & roll down!
        if (!gd.moving && Math.random() < dt * 0.55) {
          gd.r += 0.35 + Math.random() * 0.45;
          if (gd.r >= 3.2) gd.moving = true;
        }
      } else {
        // Gradually evaporate after rain stops
        gd.r -= dt * 0.22;
        if (gd.r <= 0.45) {
          this.glassDrops.splice(i, 1);
          continue;
        }
      }

      if (gd.moving) {
        gd.vy = Math.min(0.42, gd.vy + dt * 0.55);
        // Subtle organic stick-slip wiggle as droplet slides down glass
        const wobble = Math.sin(gd.age * 9 + gd.wigglePhase) * 0.004;
        gd.nx = Math.max(0.02, Math.min(0.98, gd.nx + wobble));
        gd.ny += gd.vy * dt * (0.55 + Math.abs(Math.sin(gd.age * 5)) * 0.7);

        // Leave tiny clinging wet micro-droplet trail behind!
        gd.trailTick += dt;
        if (gd.trailTick > 0.09 && this.glassTrails.length < 75) {
          gd.trailTick = 0;
          this.glassTrails.push({ nx: gd.nx, ny: gd.ny - 0.012, r: 0.8 + Math.random() * 0.7, life: 0, maxLife: 4.5 });
        }

        if (gd.ny > 0.99) {
          this.glassDrops.splice(i, 1);
        }
      }
    }

    for (let i = this.glassTrails.length - 1; i >= 0; i--) {
      const tr = this.glassTrails[i];
      tr.life += dt;
      if (tr.life >= tr.maxLife || (!isRaining && tr.life > 1.8)) {
        this.glassTrails.splice(i, 1);
      }
    }

    // Update sloped roof eave water drips!
    for (let i = this.eaveDrips.length - 1; i >= 0; i--) {
      const d = this.eaveDrips[i];
      if (!d.falling) {
        d.swell += d.swellSpeed * dt;
        if (d.swell >= 1.0) {
          d.falling = true;
          d.vy = 48;
        }
      } else {
        d.vy += 860 * dt;
        d.y += d.vy * dt;
        d.x -= 16 * dt;
        if (d.y > streetH + 1) {
          if (this.splashes.length < 40) {
            this.splashes.push({
              x: d.x,
              y: streetH - 1.5,
              r: 1.4,
              maxR: 9.5,
              life: 0,
              maxLife: 0.34,
              crown: true
            });
          }
          this.eaveDrips.splice(i, 1);
        }
      }
    }

    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const sp = this.splashes[i];
      sp.life += dt;
      if (sp.life >= sp.maxLife) {
        this.splashes.splice(i, 1);
        continue;
      }
      sp.r = 1.4 + (sp.life / sp.maxLife) * sp.maxR;
    }
  }

  drawFireworksAndSnow(ctx) {
    if (this.fireworks.length) {
      ctx.save();
      for (const fw of this.fireworks) {
        const alpha = Math.max(0, 1 - fw.life / fw.maxLife);
        const rad = fw.size * (0.65 + alpha * 0.45);
        // Fast translucent halo glow instead of GPU-melting ctx.shadowBlur!
        ctx.fillStyle = fw.color;
        ctx.globalAlpha = alpha * 0.28;
        ctx.beginPath(); ctx.arc(fw.x, fw.y, rad * 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.globalAlpha = alpha;
        ctx.beginPath(); ctx.arc(fw.x, fw.y, rad, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }
    if (this.snowflakes.length) {
      ctx.save();
      for (const sn of this.snowflakes) {
        ctx.fillStyle = `rgba(244, 250, 255, ${sn.alpha})`;
        ctx.beginPath();
        ctx.arc(sn.x, sn.y, sn.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Soft atmospheric falling rain droplets (zero per-drop gradient allocs -> cool phone CPU/GPU!)
  drawRainBackdrop(ctx) {
    if (!this.rainMist.length) return;
    ctx.save();
    ctx.lineCap = 'round';
    for (const r of this.rainMist) {
      const dx = -r.stretch * 0.18;
      const dy = r.stretch;
      ctx.strokeStyle = `rgba(215, 236, 254, ${r.alpha * 0.72})`;
      ctx.lineWidth = r.r * 1.1;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x + dx, r.y + dy);
      ctx.stroke();

      if (r.depth > 0.55) {
        ctx.fillStyle = `rgba(240, 249, 255, ${r.alpha * 0.92})`;
        ctx.beginPath();
        ctx.arc(r.x + dx, r.y + dy, r.r * 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  // Draw photorealistic refracting water droplets & sliding wet trails directly onto the Glass Pane (gradient-free fast GPU!)
  drawGlassDroplets(ctx, paneX, paneY, paneW, paneH) {
    if (paneW < 12 || (!this.glassDrops.length && !this.glassTrails.length)) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(paneX + 2, paneY + 2, paneW - 4, paneH - 4);
    ctx.clip();

    // Micro-bead wet trails left by sliding drops
    for (const tr of this.glassTrails) {
      const x = paneX + tr.nx * paneW;
      const y = paneY + tr.ny * paneH;
      const fade = Math.max(0, 1 - tr.life / tr.maxLife);
      ctx.fillStyle = `rgba(225, 244, 255, ${0.34 * fade})`;
      ctx.beginPath();
      ctx.arc(x, y, tr.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Realistic optical-refraction water beads clinging to the glass
    for (const gd of this.glassDrops) {
      const x = paneX + gd.nx * paneW;
      const y = paneY + gd.ny * paneH;
      const rx = gd.r * (gd.moving ? 0.86 : 1.0);
      const ry = gd.r * (gd.moving ? 1.38 : 1.08);

      ctx.fillStyle = 'rgba(10, 18, 28, 0.28)';
      ctx.beginPath(); ctx.ellipse(x + 0.6, y + 1.1, rx * 1.05, ry * 1.02, 0, 0, Math.PI * 2); ctx.fill();

      ctx.fillStyle = 'rgba(205, 232, 252, 0.42)';
      ctx.strokeStyle = 'rgba(40, 62, 84, 0.38)';
      ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      ctx.strokeStyle = 'rgba(255, 250, 235, 0.68)';
      ctx.lineWidth = Math.max(0.7, rx * 0.25);
      ctx.beginPath(); ctx.arc(x, y, rx * 0.70, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.beginPath(); ctx.arc(x - rx * 0.32, y - ry * 0.34, Math.max(0.6, rx * 0.26), 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  // Draw realistic swelling & detaching water droplets dripping off the sloped cart roof lip + splash crowns!
  drawRoofEaveDripsAndSplashes(ctx) {
    ctx.save();

    for (const d of this.eaveDrips) {
      const r = d.maxR * Math.min(1, d.swell);
      if (!d.falling) {
        // Swelling water drop clinging under the sloped zinc roof lip (gradient-free fast mobile GPU!)
        const stretch = 1 + Math.pow(d.swell, 2.2) * 0.95;
        const dy = d.y + r * stretch * 0.8;

        ctx.fillStyle = 'rgba(198, 228, 252, 0.68)';
        ctx.strokeStyle = 'rgba(65, 95, 128, 0.42)';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        // Realistic meniscus neck attached to roof edge
        ctx.moveTo(d.x - r * 0.85, d.y);
        ctx.quadraticCurveTo(d.x - r * 0.55, dy, d.x, dy + r * stretch * 0.9);
        ctx.quadraticCurveTo(d.x + r * 0.55, dy, d.x + r * 0.85, d.y);
        ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Crisp specular light catch
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath();
        ctx.arc(d.x - r * 0.22, dy + r * 0.15, Math.max(0.7, r * 0.32), 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Realistic falling glossy water teardrop (gradient-free fast mobile GPU!)
        const tail = Math.min(14, 4.5 + d.vy * 0.016);
        ctx.fillStyle = 'rgba(220, 240, 255, 0.72)';
        ctx.beginPath();
        ctx.moveTo(d.x, d.y - tail);
        ctx.quadraticCurveTo(d.x + r * 1.08, d.y, d.x, d.y + r * 1.15);
        ctx.quadraticCurveTo(d.x - r * 1.08, d.y, d.x, d.y - tail);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.beginPath();
        ctx.arc(d.x - r * 0.25, d.y + r * 0.15, Math.max(0.7, r * 0.32), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Realistic glistening splash ripples & tiny water crown droplets
    for (const sp of this.splashes) {
      const t = sp.life / sp.maxLife;
      const a = Math.max(0, 1 - t) * 0.62;
      ctx.strokeStyle = `rgba(220, 240, 255, ${a})`;
      ctx.lineWidth = 1.15;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (sp.crown && t < 0.55) {
        const up = Math.sin((t / 0.55) * Math.PI) * 7.5;
        ctx.fillStyle = `rgba(235, 248, 255, ${a * 1.2})`;
        ctx.beginPath();
        ctx.arc(sp.x - sp.r * 0.55, sp.y - up, 1.15, 0, Math.PI * 2);
        ctx.arc(sp.x + sp.r * 0.55, sp.y - up * 0.9, 1.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.restore();
  }

  drawSteam(ctx) {
    if (!this.steam.length) return;
    const spr = this._getSteamSprite();
    ctx.save();
    for (const p of this.steam) {
      const t = p.life / p.maxLife;
      const fade = Math.sin(t * Math.PI) * p.alpha;
      if (fade <= 0.005) continue;
      if (spr) {
        ctx.globalAlpha = fade;
        const d = p.r * 2;
        ctx.drawImage(spr, p.x - p.r, p.y - p.r, d, d);
      } else {
        ctx.fillStyle = `rgba(255, 240, 224, ${fade * 0.7})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawBits(ctx) {
    if (!this.bits.length) return;
    ctx.save();
    for (const b of this.bits) {
      const alpha = Math.max(0, 1 - b.life / b.maxLife);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = b.color;
      if (b.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(b.x, b.y);
        ctx.rotate(b.rot);
        ctx.fillRect(-b.size, -b.size * 0.65, b.size * 2, b.size * 1.3);
        ctx.restore();
      }
    }
    ctx.restore();
  }

  drawPopups(ctx, canvasW = 390) {
    if (!this.popups.length) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of this.popups) {
      const t = f.life / f.maxLife;
      const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
      const scale = t < 0.14 ? 0.75 + (t / 0.14) * 0.3 : 1.0;
      const maxW = Math.max(120, canvasW - 20);
      ctx.font = `900 ${f.size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      const halfW = Math.min(maxW, ctx.measureText(f.text).width) * 0.5;
      const safeX = Math.max(halfW + 10, Math.min(canvasW - halfW - 10, f.x));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(safeX, f.y);
      ctx.scale(scale, scale);
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20, 7, 4, 0.88)';
      ctx.strokeText(f.text, 0, 0, maxW);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0, maxW);
      ctx.restore();
    }
    ctx.restore();
  }
}
