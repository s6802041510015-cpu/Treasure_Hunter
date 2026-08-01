/**
 * Menu.js - Animated Title Screen & Main Menu System
 * Draws animated background (ocean, floating islands, clouds, hero) with pixel-art game UI buttons.
 */

import { CONFIG } from './config.js';
import { assets } from './assets.js';
import { StorageManager } from './storage.js';
import { uiManager } from './ui.js';
import { PlayerProfile } from './profile.js';
import { soundEngine } from './audio.js';
import { cloudSaveManager } from './cloudSave.js';

export class TitleMenu {
  constructor(canvas, onStartAdventure) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onStartAdventure = onStartAdventure;

    this.active = false;
    this.time = 0;
    this.clouds = [
      { x: 50, y: 80, speed: 15, scale: 1.2 },
      { x: 350, y: 120, speed: 22, scale: 0.9 },
      { x: 650, y: 60, speed: 18, scale: 1.1 }
    ];

    this.coins = [
      { x: 180, y: 180, offsetY: 0 },
      { x: 760, y: 220, offsetY: 0 },
      { x: 220, y: 480, offsetY: 0 },
      { x: 720, y: 460, offsetY: 0 }
    ];

    this.menuOverlayDiv = null;
  }

  show() {
    this.active = true;
    this.time = performance.now();
    this.renderOverlayUI();
    this.loop();
  }

  hide() {
    this.active = false;
    if (this.menuOverlayDiv && this.menuOverlayDiv.parentNode) {
      this.menuOverlayDiv.parentNode.removeChild(this.menuOverlayDiv);
    }
  }

  renderOverlayUI() {
    if (this.menuOverlayDiv) {
      if (this.menuOverlayDiv.parentNode) {
        this.menuOverlayDiv.parentNode.removeChild(this.menuOverlayDiv);
      }
    }

    const hasSave = StorageManager.hasSaveData();
    const profile = StorageManager.getProfile();

    const overlay = document.createElement('div');
    overlay.id = 'title-menu-overlay';
    overlay.className = 'title-menu-overlay';

    overlay.innerHTML = `
      <div class="title-logo-box">
        <h1 class="game-logo-text">Treasure Hunter</h1>
        <div class="game-subtitle-badge">เกมผจญภัยทบทวนบทเรียน HTML</div>
      </div>

      <div class="menu-buttons-panel">
        <button id="btn-start-adventure" class="menu-btn menu-btn-start">
          <span class="btn-icon">🗡️</span> เริ่มผจญภัยใหม่
        </button>

        <button id="btn-continue-game" class="menu-btn menu-btn-continue ${hasSave ? '' : 'disabled'}" ${hasSave ? '' : 'disabled'}>
          <span class="btn-icon">📜</span> เล่นต่อ ${profile ? `(${profile.nickname})` : ''}
        </button>

        <button id="btn-how-to-play" class="menu-btn menu-btn-secondary">
          <span class="btn-icon">❓</span> วิธีเล่น & คำแนะนำ
        </button>

        <button id="btn-settings" class="menu-btn menu-btn-secondary">
          <span class="btn-icon">⚙️</span> ตั้งค่า
        </button>
      </div>

      <div class="menu-footer-credit">
        HTML5 Educational 2D Adventure Game Engine
      </div>
    `;

    const parent = document.getElementById('game-container') || document.body;
    parent.appendChild(overlay);
    this.menuOverlayDiv = overlay;

    // Attach Event Listeners
    document.getElementById('btn-start-adventure')?.addEventListener('click', () => {
      soundEngine.playClick();
      uiManager.openRegistrationModal((profile) => {
        this.hide();
        cloudSaveManager.saveGameStart();
        if (this.onStartAdventure) this.onStartAdventure(profile);
      });
    });

    document.getElementById('btn-continue-game')?.addEventListener('click', () => {
      if (!hasSave) return;
      soundEngine.playClick();
      const existingProfile = PlayerProfile.load();
      if (existingProfile) {
        cloudSaveManager.resumeGame(existingProfile.studentId);
      }
      uiManager.showProfileSummaryModal(existingProfile, (profile) => {
        this.hide();
        if (this.onStartAdventure) this.onStartAdventure(profile);
      });
    });

    document.getElementById('btn-how-to-play')?.addEventListener('click', () => {
      uiManager.openHowToPlayModal();
    });

    document.getElementById('btn-settings')?.addEventListener('click', () => {
      uiManager.openSettingsModal();
    });
  }

  loop() {
    if (!this.active) return;

    const now = performance.now();
    const dt = (now - this.time) / 1000;
    this.time = now;

    this.updateBackground(dt);
    this.drawBackground();

    requestAnimationFrame(() => this.loop());
  }

  updateBackground(dt) {
    // Move clouds
    this.clouds.forEach(cloud => {
      cloud.x += cloud.speed * dt;
      if (cloud.x > this.canvas.width + 100) {
        cloud.x = -150;
      }
    });

    // Bob coins up and down
    this.coins.forEach((coin, i) => {
      coin.offsetY = Math.sin(this.time * 0.003 + i) * 6;
    });
  }

  drawBackground() {
    const ctx = this.ctx;
    const w = this.canvas.width;
    const h = this.canvas.height;

    // 1. Ocean Background Gradient
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, h);
    oceanGrad.addColorStop(0, '#1d4ed8');
    oceanGrad.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, w, h);

    // 2. Animated Ocean Waves
    ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
    for (let y = 0; y < h; y += 40) {
      const waveX = Math.sin(this.time * 0.002 + y) * 20;
      ctx.fillRect((waveX + y * 3) % w, y, 60, 4);
    }

    // 3. Central Island
    const islandX = w / 2;
    const islandY = h / 2 + 50;

    // Sand Coast
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(islandX, islandY, 260, 150, 0, 0, Math.PI * 2);
    ctx.fill();

    // Grass Top
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(islandX, islandY - 10, 230, 130, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trees on Island
    const drawTree = (x, y) => {
      ctx.fillStyle = '#78350f';
      ctx.fillRect(x - 4, y, 8, 16);
      ctx.fillStyle = '#15803d';
      ctx.beginPath();
      ctx.arc(x, y - 8, 16, 0, Math.PI * 2);
      ctx.fill();
    };
    drawTree(islandX - 120, islandY - 40);
    drawTree(islandX + 130, islandY - 30);
    drawTree(islandX - 80, islandY + 30);
    drawTree(islandX + 90, islandY + 40);

    // 4. Hero Idle Sprite in Center
    const heroX = islandX - 16;
    const heroY = islandY - 30 + Math.sin(this.time * 0.004) * 3;
    const sheetCanvas = assets.getTileCanvas('player_spritesheet');
    if (sheetCanvas) {
      ctx.drawImage(sheetCanvas, 0, 0, 32, 32, heroX, heroY, 48, 48);
    }

    // 5. Floating Gold Coins
    this.coins.forEach(coin => {
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(coin.x, coin.y + coin.offsetY, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ca8a04';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // 6. Floating Clouds
    this.clouds.forEach(cloud => {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.beginPath();
      ctx.arc(cloud.x, cloud.y, 25 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cloud.x + 20 * cloud.scale, cloud.y - 10 * cloud.scale, 20 * cloud.scale, 0, Math.PI * 2);
      ctx.arc(cloud.x + 40 * cloud.scale, cloud.y, 22 * cloud.scale, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}
