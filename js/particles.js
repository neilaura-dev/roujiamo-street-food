// 60fps Particle System: Steam, Sizzle, Dual-Cleaver Bits, Multi-Layer Realistic Rain,
// Cart Roof Eave Dripping Water Droplets & Splash Rings, Floating Rewards

export class ParticleSystem {
  constructor() {
    this.steam = [];
    this.bits = [];
    this.rainFar = [];
    this.rainNear = [];
    this.eaveDrips = []; // Water drops forming & falling from the lower cart roof eaves!
    this.splashes = [];  // Tiny splash rings where roof drips land
    this.popups = [];
  }

  spawnSteam(x, y, count = 1, scale = 1, alpha = 0.25) {
    for (let i = 0; i < count; i++) {
      if (this.steam.length > 95) break;
      this.steam.push({
        x: x + (Math.random() - 0.5) * 32 * scale,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 11,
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
    this.popups.push({
      x,
      y,
      vy: -42,
      text,
      color,
      size,
      life: 0,
      maxLife: 1.35
    });
  }

  update(dt, width, streetH, eaveY, isRaining) {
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

    // Bits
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

    // Multi-layer Realistic Rain (Far background mist streaks + Near sharp slanted streaks)
    if (isRaining) {
      for (let k = 0; k < 4; k++) {
        if (this.rainFar.length < 95) {
          this.rainFar.push({
            x: Math.random() * (width + 90),
            y: eaveY - 8 - Math.random() * 25,
            len: 9 + Math.random() * 11,
            speed: 310 + Math.random() * 140,
            alpha: 0.14 + Math.random() * 0.16
          });
        }
      }
      for (let k = 0; k < 3; k++) {
        if (this.rainNear.length < 65) {
          this.rainNear.push({
            x: Math.random() * (width + 110),
            y: eaveY - 4 - Math.random() * 20,
            len: 16 + Math.random() * 18,
            speed: 490 + Math.random() * 220,
            alpha: 0.28 + Math.random() * 0.28
          });
        }
      }

      // Water droplets forming & hanging on the corrugated cart roof eaves, then dripping down!
      if (this.eaveDrips.length < 18 && Math.random() < dt * 7.5) {
        // Align drips to realistic corrugated zinc valleys along the roof edge
        const slots = 14;
        const idx = Math.floor(Math.random() * slots);
        const x = (width / slots) * (idx + 0.5) + (Math.random() - 0.5) * 4;
        this.eaveDrips.push({
          x,
          y: eaveY,
          vy: 0,
          hangTimer: 0.25 + Math.random() * 0.45, // swells on roof edge before falling
          radius: 1.2,
          falling: false
        });
      }
    }

    for (let i = this.rainFar.length - 1; i >= 0; i--) {
      const r = this.rainFar[i];
      r.x -= r.speed * 0.22 * dt;
      r.y += r.speed * dt;
      if (r.y > streetH + 8) this.rainFar.splice(i, 1);
    }
    for (let i = this.rainNear.length - 1; i >= 0; i--) {
      const r = this.rainNear[i];
      r.x -= r.speed * 0.24 * dt;
      r.y += r.speed * dt;
      if (r.y > streetH + 10) {
        if (Math.random() < 0.28 && this.splashes.length < 30) {
          this.splashes.push({ x: r.x, y: streetH - 2, r: 1, maxR: 6 + Math.random() * 4, life: 0, maxLife: 0.26 });
        }
        this.rainNear.splice(i, 1);
      }
    }

    // Update roof eave water drips
    for (let i = this.eaveDrips.length - 1; i >= 0; i--) {
      const d = this.eaveDrips[i];
      if (!d.falling) {
        d.hangTimer -= dt;
        d.radius = Math.min(3.0, d.radius + dt * 3.8);
        if (d.hangTimer <= 0) {
          d.falling = true;
          d.vy = 65;
        }
      } else {
        d.vy += 880 * dt;
        d.y += d.vy * dt;
        d.x -= 28 * dt;
        if (d.y > streetH + 2) {
          if (this.splashes.length < 35) {
            this.splashes.push({ x: d.x, y: streetH - 1, r: 1.5, maxR: 9, life: 0, maxLife: 0.3 });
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
      sp.r = 1.5 + (sp.life / sp.maxLife) * sp.maxR;
    }
  }

  drawRainFar(ctx) {
    if (!this.rainFar.length) return;
    ctx.save();
    ctx.lineWidth = 0.9;
    ctx.lineCap = 'round';
    for (const r of this.rainFar) {
      ctx.strokeStyle = `rgba(180, 212, 250, ${r.alpha})`;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.22, r.y + r.len);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawRainNearAndEaveDrips(ctx) {
    ctx.save();
    // Near bright slanted rain streaks
    if (this.rainNear.length) {
      ctx.lineWidth = 1.35;
      ctx.lineCap = 'round';
      for (const r of this.rainNear) {
        ctx.strokeStyle = `rgba(215, 236, 255, ${r.alpha})`;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x - r.len * 0.24, r.y + r.len);
        ctx.stroke();
      }
    }

    // Realistic tear-shaped water droplets dripping off the lower cart roof eaves!
    for (const d of this.eaveDrips) {
      ctx.fillStyle = 'rgba(218, 240, 255, 0.85)';
      ctx.beginPath();
      if (!d.falling) {
        ctx.ellipse(d.x, d.y + d.radius * 0.9, d.radius * 0.82, d.radius * 1.25, 0, 0, Math.PI * 2);
      } else {
        // Elongated falling water teardrop with tiny specular gleam
        ctx.moveTo(d.x, d.y - d.radius * 2.5);
        ctx.quadraticCurveTo(d.x + d.radius * 1.1, d.y, d.x, d.y + d.radius * 1.2);
        ctx.quadraticCurveTo(d.x - d.radius * 1.1, d.y, d.x, d.y - d.radius * 2.5);
      }
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(d.x - 0.6, d.y, Math.max(0.7, d.radius * 0.35), 0, Math.PI * 2);
      ctx.fill();
    }

    // Splash ripples on counter sill / street edge
    for (const sp of this.splashes) {
      const a = Math.max(0, 1 - sp.life / sp.maxLife) * 0.55;
      ctx.strokeStyle = `rgba(215, 238, 255, ${a})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(sp.x, sp.y, sp.r, sp.r * 0.35, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  drawSteam(ctx) {
    if (!this.steam.length) return;
    ctx.save();
    for (const p of this.steam) {
      const t = p.life / p.maxLife;
      const fade = Math.sin(t * Math.PI) * p.alpha;
      if (fade <= 0.005) continue;
      const grad = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, p.r);
      grad.addColorStop(0, `rgba(255, 245, 232, ${fade})`);
      grad.addColorStop(0.55, `rgba(255, 235, 215, ${fade * 0.45})`);
      grad.addColorStop(1, 'rgba(255, 235, 215, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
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

  drawPopups(ctx) {
    if (!this.popups.length) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (const f of this.popups) {
      const t = f.life / f.maxLife;
      const alpha = t < 0.72 ? 1 : Math.max(0, 1 - (t - 0.72) / 0.28);
      const scale = t < 0.14 ? 0.75 + (t / 0.14) * 0.3 : 1.0;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(f.x, f.y);
      ctx.scale(scale, scale);
      ctx.font = `900 ${f.size}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(20, 7, 4, 0.88)';
      ctx.strokeText(f.text, 0, 0);
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
}
