/**
 * Effects.js - Environmental Particles & Visual Effects Engine
 */

export class Particle {
  constructor(x, y, vx, vy, color, life, size = 3, type = 'particle') {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.life = life;
    this.maxLife = life;
    this.size = size;
    this.type = type; // 'leaf', 'butterfly', 'bird', 'fish', 'lava', 'ripple', 'dust', 'sparkle', 'coin'
    this.angle = Math.random() * Math.PI * 2;
  }

  update(dt) {
    this.life -= dt;
    this.x += this.vx * dt * 60;
    this.y += this.vy * dt * 60;

    if (this.type === 'butterfly' || this.type === 'leaf') {
      this.x += Math.sin(this.life * 5) * 0.8;
    } else if (this.type === 'fish') {
      this.x += Math.cos(this.life * 3) * 0.5;
    }
  }

  render(ctx, camera) {
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);
    const alpha = Math.max(0, this.life / this.maxLife);

    ctx.save();
    ctx.globalAlpha = alpha;

    if (this.type === 'leaf') {
      ctx.fillStyle = this.color || '#22c55e';
      ctx.beginPath();
      ctx.ellipse(screenX, screenY, this.size, this.size * 0.5, Math.PI / 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'butterfly') {
      ctx.fillStyle = this.color || '#f43f5e';
      const wing = Math.sin(Date.now() / 100) * this.size;
      ctx.beginPath();
      ctx.ellipse(screenX - 2, screenY, Math.abs(wing), this.size, 0, 0, Math.PI * 2);
      ctx.ellipse(screenX + 2, screenY, Math.abs(wing), this.size, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'coin' || this.type === 'sparkle') {
      ctx.fillStyle = this.color || '#fbbf24';
      ctx.beginPath();
      ctx.arc(screenX, screenY, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (this.type === 'ripple') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.lineWidth = 1.5;
      const radius = (1 - alpha) * 16;
      ctx.beginPath();
      ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
      ctx.stroke();
    } else if (this.type === 'lava') {
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(screenX, screenY, this.size, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = this.color || '#ffffff';
      ctx.beginPath();
      ctx.arc(screenX, screenY, this.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }
}

export class EffectsEngine {
  constructor() {
    this.particles = [];
    this.shakeDuration = 0;
    this.shakeIntensity = 0;
    this.fadeAlpha = 0; // 0: clear, 1: fully opaque
    this.fadeTarget = 0;
    this.fadeSpeed = 2;
  }

  // Camera Shake
  shake(duration = 0.3, intensity = 6) {
    this.shakeDuration = duration;
    this.shakeIntensity = intensity;
  }

  getShakeOffset() {
    if (this.shakeDuration <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * this.shakeIntensity * 2,
      y: (Math.random() - 0.5) * this.shakeIntensity * 2
    };
  }

  // Screen Fade In / Out
  fadeTo(targetAlpha = 1.0, speed = 2.0) {
    this.fadeTarget = targetAlpha;
    this.fadeSpeed = speed;
  }

  // Coin Explosion FX
  spawnCoinExplosion(x, y, count = 16) {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      const speed = Math.random() * 2 + 1;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed - 1;
      this.particles.push(
        new Particle(x, y, vx, vy, '#fbbf24', Math.random() * 0.5 + 0.5, 4, 'coin')
      );
    }
  }

  // Treasure Shine FX
  spawnTreasureShine(x, y) {
    for (let i = 0; i < 12; i++) {
      const vx = (Math.random() - 0.5) * 1.5;
      const vy = (Math.random() - 0.5) * 1.5;
      this.particles.push(
        new Particle(x, y, vx, vy, '#38bdf8', Math.random() * 0.6 + 0.4, 3, 'sparkle')
      );
    }
  }

  // Ambient Environment Spawner
  spawnAmbientForIsland(islandId, bounds) {
    if (Math.random() > 0.3) return; // Limit spawn rate

    const rx = Math.random() * (bounds.width || 1000);
    const ry = Math.random() * (bounds.height || 1000);

    if (islandId === 'island_1') { // Forest
      if (Math.random() < 0.5) {
        this.particles.push(new Particle(rx, ry, -0.2, 0.4, '#4ade80', 3.0, 3, 'leaf'));
      } else {
        this.particles.push(new Particle(rx, ry, 0.3, -0.1, '#f43f5e', 2.5, 3, 'butterfly'));
      }
    } else if (islandId === 'island_2') { // Temple Ruins
      this.particles.push(new Particle(rx, ry, 0.1, -0.2, '#cbd5e1', 2.0, 2, 'dust'));
    } else if (islandId === 'island_3') { // Volcano
      this.particles.push(new Particle(rx, ry, (Math.random() - 0.5) * 0.4, -0.6, '#ef4444', 1.5, 3, 'lava'));
    } else if (islandId === 'island_4') { // Water / Cave
      this.particles.push(new Particle(rx, ry, 0, 0, '#ffffff', 1.2, 1, 'ripple'));
    }
  }

  update(dt, islandId = 'island_1') {
    // Camera shake
    if (this.shakeDuration > 0) {
      this.shakeDuration -= dt;
      if (this.shakeDuration < 0) this.shakeDuration = 0;
    }

    // Fade animation
    if (this.fadeAlpha !== this.fadeTarget) {
      if (this.fadeAlpha < this.fadeTarget) {
        this.fadeAlpha = Math.min(this.fadeTarget, this.fadeAlpha + this.fadeSpeed * dt);
      } else {
        this.fadeAlpha = Math.max(this.fadeTarget, this.fadeAlpha - this.fadeSpeed * dt);
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.update(dt);
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }

    // Spawn ambient particles
    this.spawnAmbientForIsland(islandId, { width: 32 * 36, height: 32 * 36 });
  }

  render(ctx, camera, viewportWidth = 800, viewportHeight = 600) {
    // Render particles
    this.particles.forEach(p => p.render(ctx, camera));

    // Render Fade overlay if active
    if (this.fadeAlpha > 0.01) {
      ctx.save();
      ctx.fillStyle = `rgba(0, 0, 0, ${this.fadeAlpha})`;
      ctx.fillRect(0, 0, viewportWidth, viewportHeight);
      ctx.restore();
    }
  }
}

export const effectsEngine = new EffectsEngine();
