// 60fps Particle & Visual FX System (Steam, Sizzle, Chopped Bits, Rain, Floating Rewards)

export class ParticleSystem {
  constructor() {
    this.steam = [];
    this.bits = [];
    this.rain = [];
    this.popups = [];
  }

  spawnSteam(x, y, count = 1, scale = 1, alpha = 0.24) {
    for (let i = 0; i < count; i++) {
      if (this.steam.length > 95) break;
      this.steam.push({
        x: x + (Math.random() - 0.5) * 28 * scale,
        y: y + (Math.random() - 0.5) * 10,
        vx: (Math.random() - 0.5) * 12,
        vy: -(18 + Math.random() * 24) * scale,
        r: (8 + Math.random() * 10) * scale,
        grow: 12 + Math.random() * 14,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.9,
        alpha
      });
    }
  }

  spawnChopBurst(x, y, colors = ['#8c2c13', '#c45b2c', '#38a13c'], count = 11) {
    for (let i = 0; i < count; i++) {
      if (this.bits.length > 160) break;
      const ang = -Math.PI * (0.1 + Math.random() * 0.8);
      const speed = 55 + Math.random() * 135;
      this.bits.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + (Math.random() - 0.5) * 10,
        vx: Math.cos(ang) * speed * (Math.random() > 0.5 ? 1 : -1) * 0.7,
        vy: -Math.abs(Math.sin(ang) * speed) - 25,
        gravity: 460,
        size: 2.2 + Math.random() * 3.8,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 12,
        life: 0,
        maxLife: 0.34 + Math.random() * 0.25,
        shape: Math.random() > 0.4 ? 'rect' : 'circle'
      });
    }
    this.spawnSteam(x, y - 6, 3, 0.85, 0.26);
  }

  spawnSplash(x, y, color, isPowder = false, count = 14) {
    for (let i = 0; i < count; i++) {
      if (this.bits.length > 160) break;
      this.bits.push({
        x: x + (Math.random() - 0.5) * (isPowder ? 34 : 18),
        y: y - 16 + (Math.random() - 0.5) * 12,
        vx: (Math.random() - 0.5) * (isPowder ? 55 : 90),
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
      if (this.bits.length > 160) break;
      this.bits.push({
        x: x + (Math.random() - 0.5) * 44,
        y: y + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 50,
        vy: -(40 + Math.random() * 70),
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

  spawnPopup(x, y, text, color = '#ffe082', size = 16) {
    this.popups.push({
      x,
      y,
      vy: -42,
      text,
      color,
      size,
      life: 0,
      maxLife: 1.25
    });
  }

  update(dt, width, topZoneHeight, isRaining) {
    // Update steam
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

    // Update bits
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

    // Update popups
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

    // Night rain streaks in top street zone
    if (isRaining) {
      for (let k = 0; k < 3; k++) {
        if (this.rain.length < 75) {
          this.rain.push({
            x: Math.random() * (width + 60),
            y: -15 - Math.random() * 40,
            len: 10 + Math.random() * 14,
            speed: 360 + Math.random() * 180,
            alpha: 0.22 + Math.random() * 0.28
          });
        }
      }
    }
    for (let i = this.rain.length - 1; i >= 0; i--) {
      const r = this.rain[i];
      r.x -= r.speed * 0.16 * dt;
      r.y += r.speed * dt;
      if (r.y > topZoneHeight + 12) {
        this.rain.splice(i, 1);
      }
    }
  }

  drawRain(ctx) {
    if (!this.rain.length) return;
    ctx.save();
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (const r of this.rain) {
      ctx.strokeStyle = `rgba(195, 222, 255, ${r.alpha})`;
      ctx.beginPath();
      ctx.moveTo(r.x, r.y);
      ctx.lineTo(r.x - r.len * 0.16, r.y + r.len);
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
