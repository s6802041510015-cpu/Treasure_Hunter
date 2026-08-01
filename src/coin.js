/**
 * coin.js - Coin Engine & Reward Notification Manager
 * Manages coin balance, persistence, and floating visual animations when coins are earned.
 */

import { StorageManager } from './storage.js';
import { soundEngine } from './audio.js';
import { autoSaveManager } from './autosave.js';

export class CoinEngine {
  constructor() {
    this.coins = 0;
    this.loadCoins();
  }

  getCoins() {
    return this.coins;
  }

  addCoins(amount, source = '') {
    if (amount <= 0) return;
    this.coins += amount;
    this.saveCoins();
    soundEngine.playItemPickup();
    this.showFloatingCoinAnimation(amount, source);
  }

  deductCoins(amount) {
    if (amount <= 0 || this.coins < amount) return false;
    this.coins -= amount;
    this.saveCoins();
    return true;
  }

  saveCoins() {
    const progress = StorageManager.getProgress() || {};
    progress.coins = this.coins;
    StorageManager.saveProgress(progress);
    autoSaveManager.onCoinUpdate();
  }

  loadCoins() {
    const progress = StorageManager.getProgress();
    if (progress && typeof progress.coins === 'number') {
      this.coins = progress.coins;
    }
  }

  showFloatingCoinAnimation(amount, source) {
    const toast = document.createElement('div');
    toast.className = 'rpg-coin-toast';
    toast.innerHTML = `🪙 +${amount} เหรียญ ${source ? `(${source})` : ''}`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2000);
  }
}

export const coinEngine = new CoinEngine();
