/**
 * autosave.js - Auto-Save Trigger System
 * Manages periodic (60s), page unload, and game event auto-saves.
 */

import { cloudSaveManager } from './cloudSave.js';

export class AutoSaveManager {
  constructor() {
    this.intervalId = null;
    this.isInitialized = false;
  }

  init() {
    if (this.isInitialized) return;
    this.isInitialized = true;

    // 1. Every 60 seconds interval save
    this.intervalId = setInterval(() => {
      console.log('[AutoSave] 60-Second Periodic Save...');
      cloudSaveManager.saveProgress('60s Periodic Interval');
    }, 60000);

    // 2. Before leaving the page (unload event)
    window.addEventListener('beforeunload', () => {
      cloudSaveManager.saveProgress('Page Unload');
      cloudSaveManager.saveGameSession('Exited');
    });

    console.log('[AutoSave] Engine initialized (60s timer & event hooks ready).');
  }

  // Trigger helper functions for game events
  onCorrectAnswer() {
    cloudSaveManager.saveProgress('Correct Answer');
  }

  onWrongAnswer() {
    cloudSaveManager.saveProgress('Wrong Answer');
  }

  onQuestCompletion() {
    cloudSaveManager.saveQuestProgress();
  }

  onChestOpened() {
    cloudSaveManager.saveChestOpened();
  }

  onIslandUnlock() {
    cloudSaveManager.saveProgress('Island / Stage Unlocked');
  }

  onBadgeUnlock() {
    cloudSaveManager.saveBadgeUnlocked();
  }

  onItemPurchase() {
    cloudSaveManager.saveProgress('Item Purchased');
  }

  onInventoryChange() {
    cloudSaveManager.saveProgress('Inventory Changed');
  }

  onCoinUpdate() {
    cloudSaveManager.saveCoinUpdate();
  }
}

export const autoSaveManager = new AutoSaveManager();
