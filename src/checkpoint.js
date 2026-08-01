/**
 * Checkpoint.js - Manages automatic game state checkpoints
 */

import { StorageManager } from './storage.js';

export class CheckpointManager {
  constructor() {
    this.key = 'th_rpg_checkpoint_data';
  }

  saveCheckpoint(worldData) {
    if (!worldData) return;
    const checkpoint = {
      timestamp: Date.now(),
      islandId: worldData.islandId || 'island_1',
      playerX: worldData.playerX,
      playerY: worldData.playerY,
      coins: worldData.coins || 0,
      score: worldData.score || 0,
      unlockedIslands: worldData.unlockedIslands || ['island_1'],
      openedChests: worldData.openedChests || [],
      completedQuests: worldData.completedQuests || [],
      unlockedBadges: worldData.unlockedBadges || []
    };

    try {
      localStorage.setItem(this.key, JSON.stringify(checkpoint));
    } catch (e) {}
  }

  loadCheckpoint() {
    try {
      const data = localStorage.getItem(this.key);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  hasCheckpoint() {
    return !!this.loadCheckpoint();
  }

  clearCheckpoint() {
    try {
      localStorage.removeItem(this.key);
    } catch (e) {}
  }
}

export const checkpointManager = new CheckpointManager();
