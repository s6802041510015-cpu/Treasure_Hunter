/**
 * bridgeUnlock.js - Bridge Unlock System Manager
 * Manages unlock requirements for bridges and portals connecting the 5 islands.
 */

import { StorageManager } from './storage.js';
import { coinEngine } from './coin.js';
import { scoreManager } from './score.js';
import { chestManager } from './chest.js';
import { badgeManager } from './badges.js';
import { soundEngine } from './audio.js';
import { autoSaveManager } from './autosave.js';

export class BridgeUnlockEngine {
  constructor() {
    this.unlockedBridges = new Set();
    this.unlockedIslands = new Set(['Island 1 (Beginner Village)']);
    this.worldMap = null;

    this.loadState();
  }

  setWorldMap(worldMap) {
    this.worldMap = worldMap;
    this.syncWorldMapState();
  }

  checkUnlockConditions() {
    let stateChanged = false;

    // Check Badge when bridges are unlocked
    if (this.unlockedBridges.has('bridge_forest_closed')) {
      this.unlockedIslands.add('Island 2 (Forest Island)');
      badgeManager.unlockBadge('explorer');
    }

    if (this.unlockedBridges.has('bridge_temple_closed')) {
      this.unlockedIslands.add('Island 4 (Temple Island)');
      badgeManager.unlockBadge('html_expert');
    }

    if (this.unlockedBridges.has('bridge_volcano_closed')) {
      this.unlockedIslands.add('Island 3 (Volcano Island)');
    }

    // Legend Badge if all 4 main bridges unlocked
    if (this.unlockedBridges.size >= 4) {
      badgeManager.unlockBadge('legend');
      stateChanged = true;
    }

    if (stateChanged) {
      this.saveState();
    }
  }

  unlockBridge(bridgeId, islandName) {
    if (this.unlockedBridges.has(bridgeId)) return false;

    this.unlockedBridges.add(bridgeId);

    if (this.worldMap && this.worldMap.bridgeManager) {
      this.worldMap.bridgeManager.openBridge(bridgeId);
    }

    soundEngine.playVictory();
    this.showBridgeUnlockBanner(islandName);
    this.saveState();
    autoSaveManager.onIslandUnlock();
    return true;
  }

  syncWorldMapState() {
    if (!this.worldMap || !this.worldMap.bridgeManager) return;

    this.unlockedBridges.forEach(bridgeId => {
      this.worldMap.bridgeManager.openBridge(bridgeId);
    });

    // Also unlock portals
    if (this.worldMap.portalManager) {
      this.worldMap.portalManager.unlockPortal('portal_cave');
      this.worldMap.portalManager.unlockPortal('portal_temple');
      this.worldMap.portalManager.unlockPortal('portal_volcano');
    }
  }

  getUnlockedBridges() {
    return Array.from(this.unlockedBridges);
  }

  isBridgeUnlocked(bridgeId) {
    return this.unlockedBridges.has(bridgeId);
  }

  showBridgeUnlockBanner(islandName) {
    const banner = document.createElement('div');
    banner.className = 'rpg-bridge-unlock-toast';
    banner.innerHTML = `
      <div class="rpg-bridge-toast-content">
        <span class="rpg-bridge-toast-icon">🌉</span>
        <div>
          <small>✨ สะพานหินโบราณถูกเชื่อมต่อแล้ว!</small>
          <strong>ปลดล็อกเส้นทางสู่: ${islandName}</strong>
        </div>
      </div>
    `;

    document.body.appendChild(banner);

    setTimeout(() => {
      banner.remove();
    }, 4000);
  }

  saveState() {
    const progress = StorageManager.getProgress() || {};
    progress.unlockedBridges = Array.from(this.unlockedBridges);
    progress.unlockedIslands = Array.from(this.unlockedIslands);
    StorageManager.saveProgress(progress);
  }

  loadState() {
    const progress = StorageManager.getProgress();
    if (progress) {
      if (Array.isArray(progress.unlockedBridges)) {
        this.unlockedBridges = new Set(progress.unlockedBridges);
      }
      if (Array.isArray(progress.unlockedIslands)) {
        this.unlockedIslands = new Set(progress.unlockedIslands);
      }
    }
  }
}

export const bridgeUnlockEngine = new BridgeUnlockEngine();
