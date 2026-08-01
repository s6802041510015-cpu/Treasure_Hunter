/**
 * quiz.js - RPG Question Popup Interface
 * Displays educational HTML puzzle modal when player interacts with chests, temple doors, or ancient statues.
 */

import { QuestionRandomizer } from './randomizer.js';
import { scoreManager } from './score.js';
import { feedbackManager } from './feedback.js';
import { coinEngine } from './coin.js';
import { inventoryEngine } from './inventory.js';
import { UnlockEngine } from './unlock.js';
import { soundEngine } from './audio.js';
import { cloudSaveManager } from './cloudSave.js';
import { autoSaveManager } from './autosave.js';

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export class QuizEngine {
  constructor() {
    this.sessionQuestions = [];
    this.currentIndex = 0;
    this.requiredCount = 3; // 3 questions per spot, 5 for major spots
    this.activeQuestion = null;
    this.activeTarget = null; // Object triggering quiz (e.g., chest, door, statue)
    this.onSuccessCallback = null;
    this.container = null;
    this.eliminatedChoices = new Set();

    this.initDOM();
  }

  initSessionQuestions(requiredCount = 3) {
    this.requiredCount = requiredCount;
    this.sessionQuestions = QuestionRandomizer.getUniqueQuestions(requiredCount);
    this.currentIndex = 0;
  }

  getQuestionForTarget() {
    if (this.currentIndex >= this.sessionQuestions.length) {
      return null;
    }
    return this.sessionQuestions[this.currentIndex];
  }

  initDOM() {
    let elem = document.getElementById('rpg-quiz-modal');
    if (!elem) {
      elem = document.createElement('div');
      elem.id = 'rpg-quiz-modal';
      elem.className = 'rpg-quiz-overlay';
      elem.style.display = 'none';

      elem.innerHTML = `
        <div class="rpg-quiz-card">
          <!-- Quiz Top Header -->
          <div class="rpg-quiz-header">
            <div class="rpg-quiz-header-left">
              <span id="rpg-quiz-progress-badge" class="rpg-badge rpg-badge-progress">คำถาม 1 / 3</span>
              <span id="rpg-quiz-diff-badge" class="rpg-badge rpg-badge-easy">EASY +10</span>
            </div>
            <div class="rpg-quiz-header-right">
              <span id="rpg-quiz-score" class="rpg-quiz-score-val">⭐ คะแนน: 0</span>
              <button id="rpg-quiz-close-btn" class="rpg-quiz-close">✕</button>
            </div>
          </div>

          <!-- Category Banner -->
          <div class="rpg-quiz-category" id="rpg-quiz-category">หมวดหมู่: โครงสร้าง HTML</div>

          <!-- Question & Illustration Box -->
          <div class="rpg-quiz-body">
            <div class="rpg-quiz-illustration" id="rpg-quiz-illustration">🌐</div>
            <h2 class="rpg-quiz-question" id="rpg-quiz-question">คำถามจะแสดงที่นี่...</h2>
          </div>

          <!-- Helper Items Action Bar -->
          <div class="rpg-quiz-helper-bar" id="rpg-quiz-helper-bar">
            <!-- Hint Scroll & Treasure Key buttons inserted dynamically -->
          </div>

          <!-- Choices List -->
          <div class="rpg-quiz-choices" id="rpg-quiz-choices">
            <!-- Choice buttons inserted dynamically -->
          </div>
        </div>
      `;

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(elem);
    }

    this.container = elem;

    document.getElementById('rpg-quiz-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
  }

  openQuiz(target, targetTitle, onSuccess, requiredCount = 3) {
    this.activeTarget = target;
    this.onSuccessCallback = onSuccess;
    this.eliminatedChoices.clear();

    this.initSessionQuestions(requiredCount);
    this.activeQuestion = this.getQuestionForTarget();

    this.renderQuizUI();
    this.container.style.display = 'flex';
    soundEngine.playClick();
  }

  renderQuizUI() {
    if (!this.activeQuestion) return;

    const q = this.activeQuestion;
    const stats = scoreManager.getStats();

    // Badges & Info
    const progressElem = document.getElementById('rpg-quiz-progress-badge');
    const diffElem = document.getElementById('rpg-quiz-diff-badge');
    const scoreElem = document.getElementById('rpg-quiz-score');
    const categoryElem = document.getElementById('rpg-quiz-category');
    const illustrationElem = document.getElementById('rpg-quiz-illustration');
    const questionElem = document.getElementById('rpg-quiz-question');
    const choicesContainer = document.getElementById('rpg-quiz-choices');
    const helperBar = document.getElementById('rpg-quiz-helper-bar');

    if (progressElem) progressElem.textContent = `ข้อ ${Math.min(this.currentIndex + 1, this.requiredCount)} / ${this.requiredCount}`;
    if (scoreElem) scoreElem.textContent = `⭐ คะแนน: ${stats.score} | 🪙 เหรียญ: ${coinEngine.getCoins()}`;
    if (categoryElem) categoryElem.textContent = `องค์ความรู้ HTML: ${q.category}`;
    if (illustrationElem) illustrationElem.textContent = q.illustration || '🧩';
    if (questionElem) questionElem.textContent = q.question;

    // Difficulty badge color
    if (diffElem) {
      if (q.difficulty === 'EASY') {
        diffElem.textContent = '🟢 ง่าย (+10 คะแนน, +10 เหรียญ)';
        diffElem.className = 'rpg-badge rpg-badge-easy';
      } else if (q.difficulty === 'MEDIUM') {
        diffElem.textContent = '🟡 ปานกลาง (+20 คะแนน, +20 เหรียญ)';
        diffElem.className = 'rpg-badge rpg-badge-medium';
      } else {
        diffElem.textContent = '🔴 ยาก (+30 คะแนน, +30 เหรียญ)';
        diffElem.className = 'rpg-badge rpg-badge-hard';
      }
    }

    // Helper Bar Items
    if (helperBar) {
      helperBar.innerHTML = '';

      const keys = inventoryEngine.getItemCount('treasure_key');
      const hints = inventoryEngine.getItemCount('hint_scroll');

      if (keys > 0) {
        const keyBtn = document.createElement('button');
        keyBtn.className = 'rpg-btn rpg-btn-next';
        keyBtn.innerHTML = `🔑 ใช้กุญแจสมบัติข้ามข้อนี้ (มี ${keys} ชิ้น)`;
        keyBtn.onclick = (e) => {
          e.stopPropagation();
          if (inventoryEngine.useItem('treasure_key')) {
            this.handleDirectSuccess('ข้ามข้อสอบด้วยกุญแจสมบัติโบราณ!');
          }
        };
        helperBar.appendChild(keyBtn);
      }

      if (hints > 0) {
        const hintBtn = document.createElement('button');
        hintBtn.className = 'rpg-btn rpg-btn-skip';
        hintBtn.innerHTML = `📜 ใช้ม้วนคัมภีร์คำใบ้ตัดตัวเลือกผิด (มี ${hints} ชิ้น)`;
        hintBtn.onclick = (e) => {
          e.stopPropagation();
          this.applyHintScroll();
        };
        helperBar.appendChild(hintBtn);
      }
    }

    // Render Choices safely escaping HTML special characters
    if (choicesContainer) {
      choicesContainer.innerHTML = '';
      q.choices.forEach((choiceText, idx) => {
        if (this.eliminatedChoices.has(idx)) return; // Skip eliminated wrong answer

        const btn = document.createElement('button');
        btn.className = 'rpg-choice-btn';
        const prefix = q.type === 'TRUE_FALSE' ? '' : `${String.fromCharCode(65 + idx)}. `;
        const safeText = escapeHTML(choiceText);
        btn.innerHTML = `<span class="rpg-choice-prefix">${prefix}</span><span class="rpg-choice-text">${safeText}</span>`;

        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleAnswerSelection(idx);
        });

        choicesContainer.appendChild(btn);
      });
    }
  }

  applyHintScroll() {
    const q = this.activeQuestion;
    const wrongIndices = [];
    q.choices.forEach((_, idx) => {
      if (idx !== q.correctIndex && !this.eliminatedChoices.has(idx)) {
        wrongIndices.push(idx);
      }
    });

    if (wrongIndices.length > 0) {
      inventoryEngine.useItem('hint_scroll');
      const pickRandomWrong = wrongIndices[Math.floor(Math.random() * wrongIndices.length)];
      this.eliminatedChoices.add(pickRandomWrong);
      this.renderQuizUI();
    }
  }

  handleDirectSuccess(reasonText) {
    const q = this.activeQuestion;
    this.container.style.display = 'none';

    // Reward Coins
    const coinReward = q.difficulty === 'EASY' ? 10 : q.difficulty === 'MEDIUM' ? 20 : 30;
    coinEngine.addCoins(coinReward, 'คำตอบถูกต้อง');
    scoreManager.addScore(q.score, q.id);
    this.currentIndex++;
    this.eliminatedChoices.clear();

    UnlockEngine.evaluateAll();

    // Log & AutoSave
    cloudSaveManager.logQuestionAnswer(q, q.correctIndex, true);
    autoSaveManager.onCorrectAnswer();

    const isComplete = this.currentIndex >= this.requiredCount;
    const remainingCount = this.requiredCount - this.currentIndex;

    feedbackManager.showFeedback({
      isCorrect: true,
      explanation: `${reasonText}\n\n💡 เฉลย: ${q.explanation}${isComplete ? '\n\n🎉 คุณผ่านแบบทดสอบของจุดนี้ครบแล้ว!' : `\n\n🎯 ตอบถูกแล้ว! เหลืออีก ${remainingCount} ข้อเพื่อทำภารกิจสำเร็จ`}`,
      onContinue: () => {
        if (isComplete) {
          if (this.onSuccessCallback) {
            const cb = this.onSuccessCallback;
            this.onSuccessCallback = null;
            cb();
          }
        } else {
          this.activeQuestion = this.getQuestionForTarget();
          this.renderQuizUI();
          this.container.style.display = 'flex';
        }
      }
    });
  }

  handleAnswerSelection(selectedIndex) {
    const q = this.activeQuestion;
    const isCorrect = selectedIndex === q.correctIndex;

    this.container.style.display = 'none';

    if (isCorrect) {
      const coinReward = q.difficulty === 'EASY' ? 10 : q.difficulty === 'MEDIUM' ? 20 : 30;
      coinEngine.addCoins(coinReward, 'คำตอบถูกต้อง');
      scoreManager.addScore(q.score, q.id);
      this.currentIndex++;
      this.eliminatedChoices.clear();

      UnlockEngine.evaluateAll();

      // Log & AutoSave
      cloudSaveManager.logQuestionAnswer(q, selectedIndex, true);
      autoSaveManager.onCorrectAnswer();

      const isComplete = this.currentIndex >= this.requiredCount;
      const remainingCount = this.requiredCount - this.currentIndex;

      feedbackManager.showFeedback({
        isCorrect: true,
        explanation: `${q.explanation}${isComplete ? '\n\n🎉 คุณผ่านแบบทดสอบของจุดนี้ครบแล้ว!' : `\n\n🎯 ตอบถูกแล้ว! เหลืออีก ${remainingCount} ข้อเพื่อทำภารกิจสำเร็จ`}`,
        onContinue: () => {
          if (isComplete) {
            if (this.onSuccessCallback) {
              const cb = this.onSuccessCallback;
              this.onSuccessCallback = null;
              cb();
            }
          } else {
            this.activeQuestion = this.getQuestionForTarget();
            this.renderQuizUI();
            this.container.style.display = 'flex';
          }
        }
      });
    } else {
      scoreManager.recordWrongAnswer(q.id);

      // Log & AutoSave
      cloudSaveManager.logQuestionAnswer(q, selectedIndex, false);
      autoSaveManager.onWrongAnswer();

      feedbackManager.showFeedback({
        isCorrect: false,
        explanation: `คำตอบที่ถูกต้องคือ: "${escapeHTML(q.choices[q.correctIndex])}"\n\n💡 คำอธิบาย: ${q.explanation}`,
        onRetry: () => {
          this.container.style.display = 'flex';
        }
      });
    }
  }

  close() {
    if (this.container) {
      this.container.style.display = 'none';
    }
  }
}

export const quizEngine = new QuizEngine();
export const quizSystem = quizEngine;
