/**
 * unlock.js - Island & Bridge Condition Verification Module
 * Coordinates system-wide triggers to evaluate when new islands or bridges unlock.
 */

import { bridgeUnlockEngine } from './bridgeUnlock.js';
import { badgeManager } from './badges.js';
import { scoreManager } from './score.js';
import { chestManager } from './chest.js';

export class UnlockEngine {
  static evaluateAll() {
    bridgeUnlockEngine.checkUnlockConditions();

    // Check Badge Criteria
    const stats = scoreManager.getStats();

    // Knowledge Hunter Badge: Correct 10 questions
    if (stats.correctCount >= 10) {
      badgeManager.unlockBadge('knowledge_hunter');
    }

    // Treasure Master Badge: Open all 3 chests
    if (chestManager.getOpenedCount() >= 3) {
      badgeManager.unlockBadge('treasure_master');
    }

    // HTML Expert Badge: Score >= 100
    if (stats.score >= 100) {
      badgeManager.unlockBadge('html_expert');
    }
  }
}
