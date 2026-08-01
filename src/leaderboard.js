/**
 * leaderboard.js - Local & Online Compatible Leaderboard System
 * Tracks top scores, top coins, fastest completion, and most treasure chests.
 */

import { PlayerProfile } from './profile.js';
import { scoreManager } from './score.js';
import { coinEngine } from './coin.js';
import { chestManager } from './chest.js';
import { cloudSaveManager } from './cloudSave.js';

const LEADERBOARD_KEY = 'th_local_leaderboard';

export class LeaderboardManager {
  static getLocalLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  static recordCurrentPlayer() {
    const profile = PlayerProfile.load();
    if (!profile) return;

    const stats = scoreManager.getStats();
    const coins = coinEngine.getCoins();
    const chests = chestManager.getOpenedCount ? chestManager.getOpenedCount() : 0;
    const playTime = cloudSaveManager.getFormattedPlayTime();

    const entry = {
      playerId: profile.id,
      studentId: profile.studentId,
      name: profile.nickname || profile.fullName,
      className: profile.className,
      score: stats.score,
      coins: coins,
      chests: chests,
      playTime: playTime,
      timestamp: new Date().toISOString()
    };

    const board = this.getLocalLeaderboard();
    const existingIndex = board.findIndex(item => item.studentId === profile.studentId);

    if (existingIndex >= 0) {
      // Update entry if score/coins higher
      if (stats.score >= board[existingIndex].score) {
        board[existingIndex] = entry;
      }
    } else {
      board.push(entry);
    }

    try {
      localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(board));
    } catch (e) {
      console.error('[Leaderboard] Failed to save entry:', e);
    }
  }

  static getTopScoreList() {
    this.recordCurrentPlayer();
    const board = this.getLocalLeaderboard();
    return board.sort((a, b) => b.score - a.score).slice(0, 5);
  }

  static getTopCoinsList() {
    this.recordCurrentPlayer();
    const board = this.getLocalLeaderboard();
    return board.sort((a, b) => b.coins - a.coins).slice(0, 5);
  }

  static getMostChestsList() {
    this.recordCurrentPlayer();
    const board = this.getLocalLeaderboard();
    return board.sort((a, b) => b.chests - a.chests).slice(0, 5);
  }
}
