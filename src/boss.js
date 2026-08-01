/**
 * Boss.js - Ancient Guardian Boss & 5-Question HTML Final Challenge
 * NO combat! The player must answer 5 difficult HTML questions.
 */

import { soundEngine } from './audio.js';
import { endingSystem } from './ending.js';
import { achievementsManager } from './achievements.js';
import { questManager } from './quest.js';
import { cloudSaveManager } from './cloudSave.js';

function escapeHTML(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export class Boss {
  constructor(x = 78 * 32, y = 73 * 32) {
    this.x = x;
    this.y = y;
    this.width = 64;
    this.height = 64;
    this.name = 'Ancient Guardian';
    this.isDefeated = false;
    this.barrierActive = true;
    this.animTimer = 0;

    // 5 Difficult HTML Questions
    this.questions = [
      {
        question: "1. แท็ก HTML5 ใดใช้สำหรับแสดงเนื้อหาอิสระที่สามารถนำไปแชร์หรือใช้งานซ้ำได้ (เช่น บทความบล็อก)?",
        options: ["<section>", "<article>", "<aside>", "<div>"],
        answer: 1
      },
      {
        question: "2. คุณลักษณะ (Attribute) ใดในแท็ก <img> ที่ช่วยเรื่อง SEO และ Accessibility เมื่อรูปภาพโหลดไม่ขึ้น?",
        options: ["title", "src", "alt", "description"],
        answer: 2
      },
      {
        question: "3. ในการสร้างฟอร์ม HTML แท็กใดใช้เพื่อรวมกลุ่มองค์ประกอบฟอร์มและใส่หัวข้อด้วย <legend>?",
        options: ["<fieldset>", "<group>", "<form-group>", "<container>"],
        answer: 0
      },
      {
        question: "4. Semantic HTML Tag ใดเหมาะที่สุดสำหรับการระบุลิงก์นำทางหลักของเว็บไซต์?",
        options: ["<menu>", "<nav>", "<header>", "<links>"],
        answer: 1
      },
      {
        question: "5. แท็ก <script> ที่มีคุณลักษณะ 'defer' จะทำงานอย่างไร?",
        options: [
          "ดาวน์โหลดและเบราว์เซอร์จะหยุดรัน HTML จนกว่าสคริปต์จะทำงานเสร็จ",
          "ดาวน์โหลดแบบขนาน และรันสคริปต์ทันทีที่โหลดเสร็จ",
          "ดาวน์โหลดแบบขนาน และรันสคริปต์หลังจาก HTML พาร์สเสร็จสิ้นเรียบร้อย",
          "ไม่โหลดสคริปต์เลยจนกว่าผู้ใช้จะคลิก"
        ],
        answer: 2
      }
    ];

    this.preparedQuestions = [];
    this.currentQuestionIdx = 0;
    this.correctCount = 0;
  }

  shuffleQuestionOptions(q) {
    const items = q.options.map((opt, idx) => ({
      text: opt,
      isCorrect: idx === q.answer
    }));

    for (let i = items.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }

    return {
      question: q.question,
      options: items.map(item => item.text),
      answer: items.findIndex(item => item.isCorrect)
    };
  }

  update(dt) {
    this.animTimer += dt;
  }

  triggerBossChallenge(onSuccess) {
    if (this.isDefeated) return;
    soundEngine.playBossSound();
    this.preparedQuestions = this.questions.map(q => this.shuffleQuestionOptions(q));
    this.currentQuestionIdx = 0;
    this.correctCount = 0;
    this.showBossModal(onSuccess);
  }

  showBossModal(onSuccess) {
    let modal = document.getElementById('rpg-boss-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'rpg-boss-modal';
      modal.className = 'rpg-modal-overlay';
      const gameContainer = document.getElementById('game-container') || document.body;
      gameContainer.appendChild(modal);
    }

    const qList = this.preparedQuestions.length > 0 ? this.preparedQuestions : this.questions;
    const q = qList[this.currentQuestionIdx];

    modal.innerHTML = `
      <div class="rpg-boss-card">
        <div class="boss-header">
          <span class="boss-avatar">👑🗿</span>
          <div>
            <h3>${this.name}</h3>
            <p class="boss-subtitle">บททดสอบมหาผู้พิทักษ์ (ข้อที่ ${this.currentQuestionIdx + 1}/5)</p>
          </div>
        </div>

        <div class="boss-question-box">
          <p class="boss-q-text">${escapeHTML(q.question)}</p>
        </div>

        <div class="boss-options-grid">
          ${q.options.map((opt, idx) => `
            <button class="boss-opt-btn" data-idx="${idx}">${String.fromCharCode(65 + idx)}. ${escapeHTML(opt)}</button>
          `).join('')}
        </div>
      </div>
    `;
    modal.style.display = 'flex';

    const btns = modal.querySelectorAll('.boss-opt-btn');
    btns.forEach(btn => {
      btn.onclick = () => {
        const selected = parseInt(btn.getAttribute('data-idx'));
        const isCorrect = selected === q.answer;
        cloudSaveManager.logQuestionAnswer(q, selected, isCorrect);
        if (isCorrect) {
          soundEngine.playCorrect();
          this.correctCount++;
          btn.classList.add('correct');
        } else {
          soundEngine.playWrong();
          btn.classList.add('wrong');
        }

        setTimeout(() => {
          this.currentQuestionIdx++;
          if (this.currentQuestionIdx < this.questions.length) {
            this.showBossModal(onSuccess);
          } else {
            this.finishChallenge(modal, onSuccess);
          }
        }, 800);
      };
    });
  }

  finishChallenge(modal, onSuccess) {
    if (this.correctCount === 5) {
      soundEngine.playTreasure();
      this.isDefeated = true;
      this.barrierActive = false;

      achievementsManager.unlock('html_expert');
      achievementsManager.unlock('perfect_score');
      questManager.completeObjective('q6_boss', 'defeat_boss');
      cloudSaveManager.finishGame();

      modal.innerHTML = `
        <div class="rpg-boss-card">
          <div class="boss-header">
            <span class="boss-avatar">🗿✨</span>
            <div>
              <h3>${this.name}</h3>
              <p class="boss-subtitle" style="color: #4ade80;">พิชิตบททดสอบสำเร็จ!</p>
            </div>
          </div>
          <p style="text-align:center; margin: 16px 0;">ยอดเยี่ยมมาก! คุณตอบถูกครบ 5/5 ข้อ มหาผู้พิทักษ์ยินยอมเปิดทางสู่ขุมทรัพย์ในตำนาน!</p>
          <div style="display: flex; gap: 12px; justify-content: center; margin-top: 16px;">
            <button id="btn-close-boss" class="rpg-btn btn-primary" style="padding: 10px 24px; font-size: 15px;">เสร็จสิ้น ✔</button>
          </div>
        </div>
      `;

      document.getElementById('btn-close-boss').onclick = () => {
        modal.style.display = 'none';
        if (onSuccess) onSuccess();
      };
    } else {
      soundEngine.playWrong();
      modal.innerHTML = `
        <div class="rpg-boss-card">
          <div class="boss-header">
            <span class="boss-avatar">🗿</span>
            <div>
              <h3>${this.name}</h3>
              <p class="boss-subtitle">การทดสอบล้มเหลว!</p>
            </div>
          </div>
          <p style="text-align:center; margin: 16px 0;">คุณตอบถูก ${this.correctCount}/5 ข้อ มหาผู้พิทักษ์ยังคงคุ้มกันขุมทรัพย์อยู่!</p>
          <div style="display: flex; gap: 12px; justify-content: center; margin-top: 16px;">
            <button id="btn-retry-boss" class="rpg-btn btn-primary" style="padding: 10px 20px;">ลองใหม่อีกครั้ง</button>
            <button id="btn-close-boss" class="rpg-btn btn-secondary" style="padding: 10px 20px;">เสร็จสิ้น</button>
          </div>
        </div>
      `;
      document.getElementById('btn-retry-boss').onclick = () => {
        this.triggerBossChallenge(onSuccess);
      };
      document.getElementById('btn-close-boss').onclick = () => {
        modal.style.display = 'none';
      };
    }
  }

  render(ctx, camera) {
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    ctx.save();
    
    // Draw Boss Barrier if active
    if (this.barrierActive) {
      const pulse = Math.sin(this.animTimer * 5) * 0.2 + 0.8;
      ctx.strokeStyle = `rgba(168, 85, 247, ${pulse})`;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(screenX + 32, screenY + 32, 48, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Boss Avatar
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '48px sans-serif';
    ctx.fillText(this.isDefeated ? '🗿✨' : '🗿', screenX + 32, screenY + 32);

    // Name tag
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px sans-serif';
    ctx.fillText(this.name, screenX + 32, screenY - 12);

    ctx.restore();
  }
}

export const bossSystem = new Boss(78 * 32, 73 * 32);
