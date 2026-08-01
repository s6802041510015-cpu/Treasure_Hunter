/**
 * Ending.js - Game Completion Screen & Victory Summary
 */

import { soundEngine } from './audio.js';
import { achievementsManager } from './achievements.js';
import { cloudSaveManager } from './cloudSave.js';

export class EndingSystem {
  constructor() {
    this.startTime = Date.now();
  }

  triggerEnding(gameStats = {}) {
    soundEngine.playEnding();
    achievementsManager.unlock('legend_explorer');
    cloudSaveManager.finishGame();

    const totalSeconds = Math.floor((Date.now() - (gameStats.startTime || this.startTime)) / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    const timeFormatted = `${mins} นาที ${secs} วินาที`;

    let modal = document.getElementById('rpg-ending-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'rpg-ending-modal';
      modal.className = 'rpg-modal-overlay';
      const gameContainer = document.getElementById('game-container') || document.body;
      gameContainer.appendChild(modal);
    }

    const coins = gameStats.coins || 500;
    const score = gameStats.score || 1200;
    const accuracy = gameStats.accuracy !== undefined ? `${gameStats.accuracy}%` : '100%';
    const treasuresOpened = gameStats.treasuresOpened || '5/5 (100%)';
    const unlockedBadges = achievementsManager.getUnlockedList().length;

    modal.innerHTML = `
      <div class="rpg-ending-card">
        <div class="ending-header">
          <div class="ending-trophy">🏆✨</div>
          <h1 class="ending-title">ขอแสดงความยินดี!</h1>
          <h2 class="ending-subtitle">คุณพิชิต Treasure Hunter สำเร็จแล้ว</h2>
        </div>

        <div class="ending-stats-grid">
          <div class="ending-stat-item">
            <span class="stat-icon">🪙</span>
            <span class="stat-val">${coins}</span>
            <span class="stat-lbl">เหรียญทอง</span>
          </div>
          <div class="ending-stat-item">
            <span class="stat-icon">⭐</span>
            <span class="stat-val">${score}</span>
            <span class="stat-lbl">คะแนนสะสม</span>
          </div>
          <div class="ending-stat-item">
            <span class="stat-icon">🎯</span>
            <span class="stat-val">${accuracy}</span>
            <span class="stat-lbl">ความแม่นยำ</span>
          </div>
          <div class="ending-stat-item">
            <span class="stat-icon">⏱️</span>
            <span class="stat-val">${timeFormatted}</span>
            <span class="stat-lbl">เวลาที่ใช้</span>
          </div>
          <div class="ending-stat-item">
            <span class="stat-icon">🎁</span>
            <span class="stat-val">${treasuresOpened}</span>
            <span class="stat-lbl">ขุมทรัพย์ที่ค้นพบ</span>
          </div>
          <div class="ending-stat-item">
            <span class="stat-icon">🎖️</span>
            <span class="stat-val">${unlockedBadges}/7</span>
            <span class="stat-lbl">ตราความสำเร็จ</span>
          </div>
        </div>

        <div class="ending-actions">
          <button id="btn-ending-restart" class="rpg-btn btn-primary">เล่นใหม่อีกครั้ง</button>
        </div>
      </div>
    `;

    modal.style.display = 'flex';

    document.getElementById('btn-ending-restart').onclick = () => {
      modal.style.display = 'none';
      window.location.reload();
    };
  }
}

export const endingSystem = new EndingSystem();
