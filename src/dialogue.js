/**
 * dialogue.js - Modern RPG Dialogue System
 * Renders sleek dialogue box with animated text typing effect, NPC portrait, name,
 * Continue and Skip controls.
 */

import { soundEngine } from './audio.js';

export class DialogueSystem {
  constructor() {
    this.active = false;
    this.justClosed = false;
    this.npc = null;
    this.lines = [];
    this.currentLineIndex = 0;
    this.typedText = '';
    this.fullText = '';
    this.typeIndex = 0;
    this.isTyping = false;
    this.typeSpeed = 0.03; // Seconds per character
    this.timer = 0;
    this.onCompleteCallback = null;

    this.container = null;
    this.initDOM();
  }

  initDOM() {
    let elem = document.getElementById('rpg-dialogue-modal');
    if (!elem) {
      elem = document.createElement('div');
      elem.id = 'rpg-dialogue-modal';
      elem.className = 'rpg-dialogue-box';
      elem.style.display = 'none';

      elem.innerHTML = `
        <div class="rpg-dialogue-inner">
          <div class="rpg-dialogue-portrait" id="rpg-portrait-box">
            <span id="rpg-npc-icon">🧙‍♂️</span>
          </div>
          <div class="rpg-dialogue-content">
            <div class="rpg-dialogue-header">
              <span id="rpg-npc-name" class="rpg-npc-name">ชื่อ NPC</span>
              <span id="rpg-npc-title" class="rpg-npc-title">ตำแหน่ง</span>
            </div>
            <div class="rpg-dialogue-text" id="rpg-dialogue-text-body">...</div>
            <div class="rpg-dialogue-actions">
              <button id="rpg-btn-skip" class="rpg-btn rpg-btn-skip">ข้าม ⏭</button>
              <button id="rpg-btn-next" class="rpg-btn rpg-btn-next">ถัดไป ▶ [Space/E]</button>
            </div>
          </div>
        </div>
      `;

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(elem);
    }

    this.container = elem;

    // Attach button listeners
    document.getElementById('rpg-btn-next')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleNext();
    });

    document.getElementById('rpg-btn-skip')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.handleSkip();
    });

    // Keyboard listener for Space/E key to advance dialogue
    window.addEventListener('keydown', (e) => {
      if (!this.active) return;
      if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        this.handleNext();
      }
    });
  }

  startDialogue(npc, lines, onComplete) {
    if (!lines || lines.length === 0) return;

    this.npc = npc;
    this.lines = lines;
    this.currentLineIndex = 0;
    this.onCompleteCallback = onComplete;
    this.active = true;

    // Update NPC Info in DOM
    const nameElem = document.getElementById('rpg-npc-name');
    const titleElem = document.getElementById('rpg-npc-title');
    const iconElem = document.getElementById('rpg-npc-icon');
    const portraitBox = document.getElementById('rpg-portrait-box');

    if (nameElem) nameElem.textContent = npc.name || 'NPC';
    if (titleElem) titleElem.textContent = npc.title || '';
    if (iconElem) iconElem.textContent = npc.icon || '👤';
    if (portraitBox) portraitBox.style.borderColor = npc.color || '#3b82f6';

    this.container.style.display = 'block';
    this.loadLine(0);
  }

  loadLine(index) {
    this.currentLineIndex = index;
    this.fullText = this.lines[index] || '';
    this.typedText = '';
    this.typeIndex = 0;
    this.isTyping = true;
    this.timer = 0;

    const textBody = document.getElementById('rpg-dialogue-text-body');
    if (textBody) textBody.textContent = '';

    const nextBtn = document.getElementById('rpg-btn-next');
    if (nextBtn) {
      if (index === this.lines.length - 1) {
        nextBtn.textContent = 'เสร็จสิ้น ✔ [Space/E]';
      } else {
        nextBtn.textContent = 'ถัดไป ▶ [Space/E]';
      }
    }

    soundEngine.playClick();
  }

  update(dt) {
    if (!this.active || !this.isTyping) return;

    this.timer += dt;
    if (this.timer >= this.typeSpeed) {
      this.timer %= this.typeSpeed;
      if (this.typeIndex < this.fullText.length) {
        this.typeIndex++;
        this.typedText = this.fullText.substring(0, this.typeIndex);

        const textBody = document.getElementById('rpg-dialogue-text-body');
        if (textBody) textBody.textContent = this.typedText;

        // Play subtle tick sound every few chars
        if (this.typeIndex % 3 === 0) {
          soundEngine.playFootstep('stone');
        }
      } else {
        this.isTyping = false;
      }
    }
  }

  handleNext() {
    if (this.isTyping) {
      // Instant finish typing current line
      this.isTyping = false;
      this.typedText = this.fullText;
      const textBody = document.getElementById('rpg-dialogue-text-body');
      if (textBody) textBody.textContent = this.fullText;
    } else {
      // Advance to next line
      if (this.currentLineIndex < this.lines.length - 1) {
        this.loadLine(this.currentLineIndex + 1);
      } else {
        // End dialogue
        this.closeDialogue();
      }
    }
  }

  handleSkip() {
    // Instantly close dialogue and fire callback
    this.closeDialogue();
  }

  closeDialogue() {
    this.active = false;
    this.justClosed = true;
    if (this.container) {
      this.container.style.display = 'none';
    }

    setTimeout(() => {
      this.justClosed = false;
    }, 400);

    if (this.onCompleteCallback) {
      const cb = this.onCompleteCallback;
      this.onCompleteCallback = null;
      cb(this.npc);
    }
  }
}

export const dialogueSystem = new DialogueSystem();
