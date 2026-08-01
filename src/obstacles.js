/**
 * Obstacles.js - Environmental Hazards & Traps
 * Rolling Rock, Moving Spike, Falling Lava, Broken Bridge, Water Whirlpool, Swinging Log
 */

import { heartsSystem } from './hearts.js';

export class Obstacle {
  constructor(id, type, x, y, options = {}) {
    this.id = id;
    this.type = type; // 'rock', 'spike', 'lava', 'whirlpool', 'log'
    this.x = x;
    this.y = y;
    this.startX = x;
    this.startY = y;
    this.width = options.width || 32;
    this.height = options.height || 32;
    this.speed = options.speed || 60;
    this.range = options.range || 120;
    this.dir = 1;
    this.timer = 0;
    this.active = true;
  }

  update(dt, player) {
    if (!this.active) return;
    this.timer += dt;

    if (this.type === 'rock') {
      // Rolling Rock moves horizontally
      this.x += this.dir * this.speed * dt;
      if (Math.abs(this.x - this.startX) > this.range) {
        this.dir *= -1;
      }
    } else if (this.type === 'spike') {
      // Moving Spike pops up and down periodically
      this.activeState = Math.sin(this.timer * 4) > 0;
    } else if (this.type === 'lava') {
      // Falling Lava drops vertically
      this.y += this.speed * dt;
      if (this.y - this.startY > this.range) {
        this.y = this.startY;
      }
    } else if (this.type === 'log') {
      // Swinging Log sways back and forth
      this.x = this.startX + Math.sin(this.timer * 3) * (this.range / 2);
    } else if (this.type === 'whirlpool') {
      // Spinning Whirlpool stays in place
    }

    if (player) {
      this.checkPlayerCollision(player);
    }
  }

  checkPlayerCollision(player) {
    if (this.type === 'spike' && !this.activeState) return;
    if (heartsSystem.isInvincible()) return;

    const pBox = player.getBounds();
    const margin = 4;
    const oBox = {
      x: this.x + margin,
      y: this.y + margin,
      width: this.width - margin * 2,
      height: this.height - margin * 2
    };

    if (
      oBox.x < pBox.x + pBox.width &&
      oBox.x + oBox.width > pBox.x &&
      oBox.y < pBox.y + pBox.height &&
      oBox.y + oBox.height > pBox.y
    ) {
      heartsSystem.takeDamage(1);
    }
  }

  render(ctx, camera) {
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (this.type === 'rock') {
      const rot = (this.timer * 5) % (Math.PI * 2);
      ctx.translate(screenX + 16, screenY + 16);
      ctx.rotate(rot);
      ctx.font = '24px sans-serif';
      ctx.fillText('🪨', 0, 0);
    } else if (this.type === 'spike') {
      ctx.font = '22px sans-serif';
      const icon = this.activeState ? '🗡️' : '⚙️';
      ctx.fillText(icon, screenX + 16, screenY + 16);
    } else if (this.type === 'lava') {
      ctx.font = '22px sans-serif';
      ctx.fillText('☄️', screenX + 16, screenY + 16);
    } else if (this.type === 'log') {
      ctx.font = '24px sans-serif';
      ctx.fillText('🪵', screenX + 16, screenY + 16);
    } else if (this.type === 'whirlpool') {
      ctx.translate(screenX + 16, screenY + 16);
      ctx.rotate(this.timer * 4);
      ctx.font = '24px sans-serif';
      ctx.fillText('🌀', 0, 0);
    }

    ctx.restore();
  }
}

export class ObstacleManager {
  constructor() {
    this.obstacles = [];
  }

  loadForIsland(islandId) {
    this.obstacles = [];

    if (islandId === 'island_1') {
      this.obstacles.push(
        new Obstacle('obs_1', 'rock', 14 * 32, 16 * 32, { range: 100, speed: 70 }),
        new Obstacle('obs_2', 'spike', 20 * 32, 15 * 32, {})
      );
    } else if (islandId === 'island_2') {
      this.obstacles.push(
        new Obstacle('obs_3', 'log', 18 * 32, 14 * 32, { range: 120, speed: 80 }),
        new Obstacle('obs_4', 'spike', 12 * 32, 20 * 32, {})
      );
    } else if (islandId === 'island_3') {
      this.obstacles.push(
        new Obstacle('obs_5', 'lava', 16 * 32, 8 * 32, { range: 160, speed: 90 }),
        new Obstacle('obs_6', 'lava', 22 * 32, 10 * 32, { range: 160, speed: 100 })
      );
    } else if (islandId === 'island_4') {
      this.obstacles.push(
        new Obstacle('obs_7', 'whirlpool', 10 * 32, 16 * 32, {}),
        new Obstacle('obs_8', 'rock', 18 * 32, 22 * 32, { range: 140, speed: 75 })
      );
    }
  }

  update(dt, player) {
    this.obstacles.forEach(o => o.update(dt, player));
  }

  render(ctx, camera) {
    this.obstacles.forEach(o => o.render(ctx, camera));
  }
}

export const obstacleManager = new ObstacleManager();
