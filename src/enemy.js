/**
 * Enemy.js - Handles enemies per island with AI patrol, detection, and chase behaviors
 */

import { Entity } from './entity.js';
import { CONFIG } from './config.js';
import { heartsSystem } from './hearts.js';

export class Enemy extends Entity {
  constructor(id, type, x, y, options = {}) {
    super(x, y, 32, 32);
    this.id = id;
    this.type = type; // 'slime', 'guardian', 'fire_spirit', 'ghost'
    this.startX = x;
    this.startY = y;

    this.patrolRadius = options.patrolRadius || 96;
    this.patrolDir = options.patrolDir || 'horizontal'; // 'horizontal' or 'vertical'
    this.speed = options.speed || 40;
    this.detectRadius = options.detectRadius || 120;
    this.maxChaseDistance = options.maxChaseDistance || 180;

    this.dir = 1;
    this.state = 'patrol'; // 'patrol', 'chase', 'returning'
    this.animTimer = 0;
    this.frame = 0;

    // Collision box
    this.collisionBox = {
      offsetX: 4,
      offsetY: 4,
      width: 24,
      height: 24
    };

    // Color & Icon maps based on island
    this.configMap = {
      slime: { name: 'Wild Slime', emoji: '🧪', color: '#22c55e', baseSpeed: 45 },
      guardian: { name: 'Stone Guardian', emoji: '🗿', color: '#94a3b8', baseSpeed: 30 },
      fire_spirit: { name: 'Fire Spirit', emoji: '🔥', color: '#f97316', baseSpeed: 55 },
      ghost: { name: 'Ghost', emoji: '👻', color: '#a855f7', baseSpeed: 50 }
    };
  }

  update(dt, player) {
    this.animTimer += dt;
    if (this.animTimer >= 0.2) {
      this.animTimer = 0;
      this.frame = (this.frame + 1) % 4;
    }

    if (!player) return;

    const distToPlayer = Math.hypot(player.x - this.x, player.y - this.y);
    const distToStart = Math.hypot(this.startX - this.x, this.startY - this.y);

    // State machine
    if (distToPlayer < this.detectRadius && distToStart < this.maxChaseDistance) {
      this.state = 'chase';
    } else if (distToStart > 10) {
      this.state = 'returning';
    } else {
      this.state = 'patrol';
    }

    // AI Movement Logic
    if (this.state === 'chase') {
      const angle = Math.atan2(player.y - this.y, player.x - this.x);
      const chaseSpeed = this.speed * 1.3;
      this.x += Math.cos(angle) * chaseSpeed * dt;
      this.y += Math.sin(angle) * chaseSpeed * dt;
    } else if (this.state === 'returning') {
      const angle = Math.atan2(this.startY - this.y, this.startX - this.x);
      this.x += Math.cos(angle) * this.speed * dt;
      this.y += Math.sin(angle) * this.speed * dt;
    } else {
      // Patrol back and forth
      if (this.patrolDir === 'horizontal') {
        this.x += this.dir * this.speed * dt;
        if (Math.abs(this.x - this.startX) >= this.patrolRadius) {
          this.dir *= -1;
        }
      } else {
        this.y += this.dir * this.speed * dt;
        if (Math.abs(this.y - this.startY) >= this.patrolRadius) {
          this.dir *= -1;
        }
      }
    }

    // Check collision with player
    this.checkPlayerCollision(player);
  }

  checkPlayerCollision(player) {
    if (heartsSystem.isInvincible()) return;

    const eBox = this.getBounds();
    const pBox = player.getBounds();

    if (
      eBox.x < pBox.x + pBox.width &&
      eBox.x + eBox.width > pBox.x &&
      eBox.y < pBox.y + pBox.height &&
      eBox.y + eBox.height > pBox.y
    ) {
      heartsSystem.takeDamage(1);
    }
  }

  render(ctx, camera) {
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    const cfg = this.configMap[this.type] || this.configMap.slime;

    ctx.save();

    // Floating animation offset for Ghost / Fire Spirit
    let bobY = 0;
    if (this.type === 'ghost' || this.type === 'fire_spirit') {
      bobY = Math.sin(Date.now() / 200) * 4;
    }

    // Draw shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctx.beginPath();
    ctx.ellipse(screenX + 16, screenY + 28, 12, 5, 0, 0, Math.PI * 2);
    ctx.fill();

    // Draw enemy avatar
    ctx.font = '22px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(cfg.emoji, screenX + 16, screenY + 16 + bobY);

    // Draw exclamation if chasing
    if (this.state === 'chase') {
      ctx.fillStyle = '#ef4444';
      ctx.font = 'bold 12px sans-serif';
      ctx.fillText('!', screenX + 16, screenY - 4 + bobY);
    }

    ctx.restore();
  }
}

export class EnemyManager {
  constructor() {
    this.enemies = [];
  }

  loadForIsland(islandId) {
    this.enemies = [];

    if (islandId === 'island_1') { // Forest Island
      this.enemies.push(
        new Enemy('slime_1', 'slime', 22 * 32, 12 * 32, { patrolRadius: 96, patrolDir: 'horizontal', speed: 45 }),
        new Enemy('slime_2', 'slime', 10 * 32, 22 * 32, { patrolRadius: 80, patrolDir: 'vertical', speed: 40 })
      );
    } else if (islandId === 'island_2') { // Temple Island
      this.enemies.push(
        new Enemy('guardian_1', 'guardian', 16 * 32, 10 * 32, { patrolRadius: 110, patrolDir: 'horizontal', speed: 30 }),
        new Enemy('guardian_2', 'guardian', 24 * 32, 18 * 32, { patrolRadius: 90, patrolDir: 'vertical', speed: 35 })
      );
    } else if (islandId === 'island_3') { // Volcano Island
      this.enemies.push(
        new Enemy('fire_1', 'fire_spirit', 15 * 32, 12 * 32, { patrolRadius: 120, patrolDir: 'horizontal', speed: 55 }),
        new Enemy('fire_2', 'fire_spirit', 22 * 32, 20 * 32, { patrolRadius: 100, patrolDir: 'vertical', speed: 50 })
      );
    } else if (islandId === 'island_4') { // Hidden Cave
      this.enemies.push(
        new Enemy('ghost_1', 'ghost', 14 * 32, 14 * 32, { patrolRadius: 100, patrolDir: 'horizontal', speed: 50 }),
        new Enemy('ghost_2', 'ghost', 22 * 32, 12 * 32, { patrolRadius: 120, patrolDir: 'vertical', speed: 55 })
      );
    }
  }

  update(dt, player) {
    this.enemies.forEach(e => e.update(dt, player));
  }

  render(ctx, camera) {
    this.enemies.forEach(e => e.render(ctx, camera));
  }
}

export const enemyManager = new EnemyManager();
