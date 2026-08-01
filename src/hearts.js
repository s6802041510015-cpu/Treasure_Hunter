/**
 * Hearts.js - Player Health & Invincibility System & Game Over UI
 */

import { soundEngine } from './audio.js';
import { checkpointManager } from './checkpoint.js';
import { StorageManager } from './storage.js';

export class HeartsSystem {
  constructor(maxHearts = 3) {
    this.maxHearts = maxHearts;
    this.currentHearts = maxHearts;
    this.invincibleTimer = 0;
    this.invincibleDuration = 1.5; // 1.5 seconds invincibility
    this.isGameOver = false;

    this.onGameOverCallback = null;
    this.container = null;
    this.initHUD();
  }

  initHUD() {
    let hud = document.getElementById('rpg-hearts-hud');
    if (!hud) {
      hud = document.createElement('div');
      hud.id = 'rpg-hearts-hud';
      hud.className = 'rpg-hearts-hud';
      const gameContainer = document.getElementById('game-container') || document.body;
      gameContainer.appendChild(hud);
    }
    this.container = hud;
    this.renderHUD();
  }

  renderHUD() {
    if (!this.container) return;
    let html = '';
    for (let i = 0; i < this.maxHearts; i++) {
      if (i < this.currentHearts) {
        html += `<span class="heart-icon full">❤️</span>`;
      } else {
        html += `<span class="heart-icon empty">🖤</span>`;
      }
    }
    this.container.innerHTML = html;
  }

  takeDamage(amount = 1) {
    if (this.invincibleTimer > 0 || this.isGameOver || this.currentHearts <= 0) return false;

    this.currentHearts = Math.max(0, this.currentHearts - amount);
    this.invincibleTimer = this.invincibleDuration;
    soundEngine.playEnemyDamage();
    this.renderHUD();

    if (this.currentHearts <= 0) {
      this.triggerGameOver();
    }
    return true;
  }

  heal(amount = 1) {
    this.currentHearts = Math.min(this.maxHearts, this.currentHearts + amount);
    this.renderHUD();
  }

  reset() {
    this.currentHearts = this.maxHearts;
    this.invincibleTimer = 0;
    this.isGameOver = false;
    this.renderHUD();
    this.closeGameOverModal();
  }

  update(dt) {
    if (this.invincibleTimer > 0) {
      this.invincibleTimer -= dt;
      if (this.invincibleTimer < 0) this.invincibleTimer = 0;
    }
  }

  isInvincible() {
    return this.invincibleTimer > 0;
  }

  // Returns true if entity should flash visually
  getFlashAlpha() {
    if (this.invincibleTimer <= 0) return 1.0;
    // Fast flash every 0.1s
    return Math.floor(this.invincibleTimer * 20) % 2 === 0 ? 0.3 : 1.0;
  }

  triggerGameOver() {
    this.isGameOver = true;
    soundEngine.playWrong();
    this.showGameOverModal();
  }

  showGameOverModal() {
    let overlay = document.getElementById('rpg-game-over-modal');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = 'rpg-game-over-modal';
      overlay.className = 'rpg-modal-overlay';
      const gameContainer = document.getElementById('game-container') || document.body;
      gameContainer.appendChild(overlay);
    }

    overlay.innerHTML = `
      <div class="rpg-game-over-card">
        <div class="game-over-icon">💀</div>
        <h2>คุณหมดพลังแล้ว</h2>
        <p>การผจญภัยยังไม่สิ้นสุด! เลือกลองใหม่อีกครั้ง</p>
        <div class="game-over-buttons">
          <button id="go-btn-restart" class="rpg-btn btn-danger">เริ่มใหม่</button>
          <button id="go-btn-checkpoint" class="rpg-btn btn-primary">เล่นต่อจากจุดล่าสุด</button>
          <button id="go-btn-menu" class="rpg-btn btn-secondary">กลับหน้าหลัก</button>
        </div>
      </div>
    `;
    overlay.style.display = 'flex';

    document.getElementById('go-btn-restart').onclick = () => {
      this.reset();
      if (this.onGameOverCallback) this.onGameOverCallback('restart');
    };

    document.getElementById('go-btn-checkpoint').onclick = () => {
      this.reset();
      if (this.onGameOverCallback) this.onGameOverCallback('checkpoint');
    };

    document.getElementById('go-btn-menu').onclick = () => {
      this.reset();
      if (this.onGameOverCallback) this.onGameOverCallback('menu');
      else window.location.reload();
    };
  }

  closeGameOverModal() {
    const overlay = document.getElementById('rpg-game-over-modal');
    if (overlay) overlay.style.display = 'none';
  }
}

export const heartsSystem = new HeartsSystem(3);
