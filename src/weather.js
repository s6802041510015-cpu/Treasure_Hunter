/**
 * Weather.js - Weather Engine & Visual Atmospheric Effects
 * Handles dynamic weather states (Sunny, Cloudy, Light Rain) with canvas particle rendering.
 */

import { CONFIG } from './config.js';
import { soundEngine } from './audio.js';

export class WeatherEngine {
  constructor() {
    this.state = 'SUNNY'; // 'SUNNY', 'CLOUDY', 'RAIN'
    this.stateTimer = 120; // Switch weather every 2 minutes
    this.rainDrops = [];
    this.clouds = [];
    this.initParticles();
  }

  initParticles() {
    // Initialize 80 rain particles
    for (let i = 0; i < 80; i++) {
      this.rainDrops.push({
        x: Math.random() * CONFIG.VIEWPORT_WIDTH,
        y: Math.random() * CONFIG.VIEWPORT_HEIGHT,
        length: Math.random() * 12 + 8,
        speed: Math.random() * 200 + 350
      });
    }

    // Initialize 5 cloud shadows
    for (let i = 0; i < 5; i++) {
      this.clouds.push({
        x: Math.random() * CONFIG.VIEWPORT_WIDTH,
        y: Math.random() * CONFIG.VIEWPORT_HEIGHT,
        width: Math.random() * 180 + 120,
        height: Math.random() * 80 + 50,
        speed: Math.random() * 20 + 10
      });
    }
  }

  update(dt) {
    this.stateTimer -= dt;
    if (this.stateTimer <= 0) {
      // Pick next weather
      const states = ['SUNNY', 'SUNNY', 'CLOUDY', 'RAIN'];
      this.state = states[Math.floor(Math.random() * states.length)];
      this.stateTimer = Math.random() * 90 + 90; // 1.5 - 3 minutes
    }

    // Update Rain Drops
    if (this.state === 'RAIN') {
      this.rainDrops.forEach(drop => {
        drop.y += drop.speed * dt;
        drop.x -= drop.speed * 0.2 * dt; // Angle rain
        if (drop.y > CONFIG.VIEWPORT_HEIGHT) {
          drop.y = -20;
          drop.x = Math.random() * (CONFIG.VIEWPORT_WIDTH + 100);
        }
      });
    }

    // Update Cloud Shadows
    if (this.state === 'CLOUDY' || this.state === 'RAIN') {
      this.clouds.forEach(cloud => {
        cloud.x += cloud.speed * dt;
        if (cloud.x > CONFIG.VIEWPORT_WIDTH + 200) {
          cloud.x = -200;
          cloud.y = Math.random() * CONFIG.VIEWPORT_HEIGHT;
        }
      });
    }
  }

  getWeatherName() {
    switch (this.state) {
      case 'SUNNY': return '☀️ ท้องฟ้าแจ่มใส (Sunny)';
      case 'CLOUDY': return '⛅ มีเมฆมาก (Cloudy)';
      case 'RAIN': return '🌧️ ฝนตกปรอยๆ (Light Rain)';
      default: return '☀️ ท้องฟ้าแจ่มใส';
    }
  }

  render(ctx, viewportWidth, viewportHeight) {
    ctx.save();

    if (this.state === 'CLOUDY' || this.state === 'RAIN') {
      // Draw Floating Cloud Shadows
      ctx.fillStyle = 'rgba(15, 23, 42, 0.12)';
      this.clouds.forEach(cloud => {
        ctx.beginPath();
        ctx.ellipse(cloud.x, cloud.y, cloud.width / 2, cloud.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    if (this.state === 'RAIN') {
      // Rain Darkness Tint
      ctx.fillStyle = 'rgba(15, 23, 42, 0.18)';
      ctx.fillRect(0, 0, viewportWidth, viewportHeight);

      // Draw Rain Lines
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      this.rainDrops.forEach(drop => {
        ctx.moveTo(drop.x, drop.y);
        ctx.lineTo(drop.x - drop.length * 0.2, drop.y + drop.length);
      });
      ctx.stroke();
    }

    ctx.restore();
  }
}
