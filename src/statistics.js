/**
 * statistics.js - Learning Statistics Engine
 * Calculates metrics: Questions answered, remaining, current stage, highest score, chests, unlocked islands.
 */

import { scoreManager } from './score.js';
import { chestManager } from './chest.js';
import { QUESTION_DATABASE } from './questions.js';

export class StatisticsEngine {
  static getStats() {
    const stats = scoreManager.getStats();
    const totalQuestions = QUESTION_DATABASE.length; // 16
    const answered = stats.answeredCount;
    const remaining = Math.max(0, totalQuestions - answered);

    const openedChests = chestManager.getOpenedCount ? chestManager.getOpenedCount() : 0;
    const totalChests = chestManager.chests ? chestManager.chests.length : 6;

    const highestScore = stats.score;
    const currentLevel = stats.stage;
    const unlockedIslands = stats.stage;

    const totalAnswered = stats.correctCount + stats.wrongCount;
    const accuracy = totalAnswered > 0 ? Math.round((stats.correctCount / totalAnswered) * 100) : 0;

    return {
      questionsAnswered: answered,
      questionsRemaining: remaining,
      totalQuestions: totalQuestions,
      currentLevel: currentLevel,
      highestScore: highestScore,
      correctCount: stats.correctCount,
      wrongCount: stats.wrongCount,
      accuracyPercentage: accuracy,
      openedChests: openedChests,
      totalChests: totalChests,
      unlockedIslands: unlockedIslands
    };
  }
}
