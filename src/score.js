/**
 * score.js - Score & Quiz Progress Engine
 * Manages player score, answer statistics (correct, wrong, stage), and persistence.
 */

import { StorageManager } from './storage.js';

export class ScoreManager {
  constructor() {
    this.score = 0;
    this.answeredCount = 0;
    this.correctCount = 0;
    this.wrongCount = 0;
    this.currentStage = 1; // Stage / Island level
    this.answeredQuestionIds = new Set();

    this.loadState();
  }

  addScore(points, questionId) {
    this.score += points;
    this.correctCount++;
    this.answeredCount++;
    if (questionId) this.answeredQuestionIds.add(questionId);

    this.saveState();
    this.showScoreFloatAnimation(points);
  }

  recordWrongAnswer(questionId) {
    this.wrongCount++;
    this.answeredCount++;
    this.saveState();
  }

  isQuestionAnswered(questionId) {
    return this.answeredQuestionIds.has(questionId);
  }

  getStats() {
    return {
      score: this.score,
      answeredCount: this.answeredCount,
      correctCount: this.correctCount,
      wrongCount: this.wrongCount,
      stage: this.currentStage
    };
  }

  saveState() {
    const progress = StorageManager.getProgress() || {};
    progress.quizData = {
      score: this.score,
      answeredCount: this.answeredCount,
      correctCount: this.correctCount,
      wrongCount: this.wrongCount,
      stage: this.currentStage,
      answeredIds: Array.from(this.answeredQuestionIds)
    };
    StorageManager.saveProgress(progress);
  }

  loadState() {
    const progress = StorageManager.getProgress();
    if (progress && progress.quizData) {
      const qd = progress.quizData;
      this.score = qd.score || 0;
      this.answeredCount = qd.answeredCount || 0;
      this.correctCount = qd.correctCount || 0;
      this.wrongCount = qd.wrongCount || 0;
      this.currentStage = qd.stage || 1;
      this.answeredQuestionIds = new Set(qd.answeredIds || []);
    }
  }

  showScoreFloatAnimation(points) {
    const toast = document.createElement('div');
    toast.className = 'rpg-score-toast';
    toast.innerHTML = `🌟 +${points} คะแนน!`;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.remove();
    }, 2000);
  }
}

export const scoreManager = new ScoreManager();
