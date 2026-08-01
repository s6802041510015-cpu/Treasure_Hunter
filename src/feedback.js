/**
 * feedback.js - Answer Validation & Explanation Feedback Modal
 * Displays instant feedback ("✅ ตอบถูก" / "❌ ยังไม่ถูก"), explanation, and Retry or Continue actions.
 */

import { soundEngine } from './audio.js';

export class FeedbackManager {
  constructor() {
    this.container = null;
    this.initDOM();
  }

  initDOM() {
    let elem = document.getElementById('rpg-feedback-modal');
    if (!elem) {
      elem = document.createElement('div');
      elem.id = 'rpg-feedback-modal';
      elem.className = 'rpg-feedback-overlay';
      elem.style.display = 'none';

      elem.innerHTML = `
        <div class="rpg-feedback-card" id="rpg-feedback-card">
          <div class="rpg-feedback-header" id="rpg-feedback-header">
            <span class="rpg-feedback-icon" id="rpg-feedback-icon">✅</span>
            <h2 id="rpg-feedback-title" class="rpg-feedback-title">ตอบถูกต้อง!</h2>
          </div>
          <div class="rpg-feedback-body">
            <p id="rpg-feedback-explanation" class="rpg-feedback-explanation">คำอธิบายรายละเอียดเฉลย...</p>
          </div>
          <div class="rpg-feedback-footer">
            <button id="rpg-feedback-btn" class="rpg-btn rpg-btn-next">ตกลง ▶</button>
          </div>
        </div>
      `;

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(elem);
    }
    this.container = elem;
  }

  showFeedback({ isCorrect, explanation, onContinue, onRetry }) {
    const card = document.getElementById('rpg-feedback-card');
    const header = document.getElementById('rpg-feedback-header');
    const icon = document.getElementById('rpg-feedback-icon');
    const title = document.getElementById('rpg-feedback-title');
    const text = document.getElementById('rpg-feedback-explanation');
    const btn = document.getElementById('rpg-feedback-btn');

    if (!card || !header || !icon || !title || !text || !btn) return;

    text.textContent = explanation || '';

    if (isCorrect) {
      soundEngine.playVictory();
      card.className = 'rpg-feedback-card success';
      icon.textContent = '✅';
      title.textContent = 'ตอบถูกต้อง!';
      title.style.color = '#4ade80';
      btn.textContent = 'ดำเนินการต่อ ▶';
      btn.className = 'rpg-btn rpg-btn-next';

      btn.onclick = (e) => {
        e.stopPropagation();
        this.hide();
        if (onContinue) onContinue();
      };
    } else {
      soundEngine.playFootstep('water'); // Failure sound cue
      card.className = 'rpg-feedback-card failure';
      icon.textContent = '❌';
      title.textContent = 'ยังไม่ถูกต้อง!';
      title.style.color = '#f87171';
      btn.textContent = 'ลองใหม่อีกครั้ง 🔄';
      btn.className = 'rpg-btn rpg-btn-skip';

      btn.onclick = (e) => {
        e.stopPropagation();
        this.hide();
        if (onRetry) onRetry();
      };
    }

    this.container.style.display = 'flex';
  }

  hide() {
    if (this.container) {
      this.container.style.display = 'none';
    }
  }
}

export const feedbackManager = new FeedbackManager();
