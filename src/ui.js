/**
 * UI.js - In-Game Popup UI & Modal Manager
 * Designed as a rich adventure game UI panel system (no standard browser forms)
 */

import { PlayerProfile } from './profile.js';
import { settingsManager } from './settings.js';
import { soundEngine } from './audio.js';
import { cloudSaveManager } from './cloudSave.js';

export class UIManager {
  constructor() {
    this.overlayContainer = null;
    this.initOverlayContainer();
  }

  initOverlayContainer() {
    let container = document.getElementById('game-ui-overlay');
    if (!container) {
      container = document.createElement('div');
      container.id = 'game-ui-overlay';
      container.className = 'game-ui-overlay-container';
      container.style.display = 'none';
      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(container);
    }
    this.overlayContainer = container;
  }

  // Clear active modal
  closeModal() {
    soundEngine.playClick();
    if (this.overlayContainer) {
      this.overlayContainer.innerHTML = '';
      this.overlayContainer.style.display = 'none';
    }
  }

  // Create a modal window element
  createModalFrame(titleText, contentHTML, buttonsHTML = '') {
    this.overlayContainer.style.display = 'flex';
    this.overlayContainer.innerHTML = `
      <div class="game-modal-backdrop">
        <div class="game-modal-frame">
          <div class="game-modal-header">
            <span class="modal-icon">⚔️</span>
            <h2 class="game-modal-title">${titleText}</h2>
            <button id="modal-close-x" class="modal-close-btn">&times;</button>
          </div>
          <div class="game-modal-body">
            ${contentHTML}
          </div>
          ${buttonsHTML ? `<div class="game-modal-footer">${buttonsHTML}</div>` : ''}
        </div>
      </div>
    `;

    const closeBtn = document.getElementById('modal-close-x');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => this.closeModal());
    }
  }

  // --- 1. Custom In-Game Warning Popup (Replaces browser alert()) ---
  showWarning(title, message) {
    soundEngine.playBump();
    const content = `
      <div class="warning-popup-body">
        <div class="warning-icon">⚠️</div>
        <p class="warning-message">${message}</p>
      </div>
    `;
    const buttons = `
      <button id="warning-ok-btn" class="game-btn game-btn-primary">ตกลง (OK)</button>
    `;

    this.createModalFrame(title || 'แจ้งเตือน', content, buttons);

    document.getElementById('warning-ok-btn')?.addEventListener('click', () => {
      this.closeModal();
    });
  }

  // --- 2. Registration Popup Panel ---
  openRegistrationModal(onSuccess) {
    soundEngine.playClick();
    const content = `
      <form id="registration-form" class="adventure-form" onsubmit="return false;">
        <div class="form-instruction">
          กรอกข้อมูลนักเรียนเพื่อเริ่มต้นสร้างโปรไฟล์ผู้ผจญภัย
        </div>

        <div class="form-group">
          <label for="input-fullname"><span class="req-star">*</span> ชื่อ - นามสกุล:</label>
          <input type="text" id="input-fullname" class="game-input" placeholder="ตัวอย่าง: สมชาย ขยันเรียน" required autocomplete="off" />
        </div>

        <div class="form-group">
          <label for="input-student-id"><span class="req-star">*</span> รหัสนักเรียน / นักศึกษา:</label>
          <input type="text" id="input-student-id" class="game-input" placeholder="ตัวอย่าง: 6802041510015" required autocomplete="off" />
        </div>

        <div class="form-group">
          <label for="input-class"><span class="req-star">*</span> ชั้นเรียน (พิมพ์ได้自由):</label>
          <input type="text" id="input-class" class="game-input" placeholder="ตัวอย่าง: ปวช.1/1, ปวส.1, ม.6/2" required autocomplete="off" />
          <span class="field-hint">สามารถพิมพ์ระบุระดับชั้นเรียนได้ทุกรูปแบบ</span>
        </div>

        <div class="form-group">
          <label for="input-nickname"><span class="req-star">*</span> ชื่อเล่น / ชื่อในเกม:</label>
          <input type="text" id="input-nickname" class="game-input" placeholder="ตัวอย่าง: ผู้กล้าสมชาย" required autocomplete="off" />
        </div>
      </form>
    `;

    const buttons = `
      <button id="reg-cancel-btn" class="game-btn game-btn-secondary">ยกเลิก</button>
      <button id="reg-submit-btn" class="game-btn game-btn-success">ยืนยันลงทะเบียน 🚀</button>
    `;

    this.createModalFrame('ลงทะเบียนผู้ผจญภัยใหม่', content, buttons);

    document.getElementById('reg-cancel-btn')?.addEventListener('click', () => this.closeModal());

    document.getElementById('reg-submit-btn')?.addEventListener('click', () => {
      const fullName = document.getElementById('input-fullname')?.value || '';
      const studentId = document.getElementById('input-student-id')?.value || '';
      const className = document.getElementById('input-class')?.value || '';
      const nickname = document.getElementById('input-nickname')?.value || '';

      // Validation
      if (!fullName.trim()) {
        this.showWarning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอก "ชื่อ - นามสกุล" ให้เรียบร้อย');
        return;
      }
      if (!studentId.trim()) {
        this.showWarning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอก "รหัสนักเรียน / นักศึกษา" ให้เรียบร้อย');
        return;
      }
      if (!className.trim()) {
        this.showWarning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอก "ชั้นเรียน" (เช่น ปวช.1/1, ม.6) ให้เรียบร้อย');
        return;
      }
      if (!nickname.trim()) {
        this.showWarning('ข้อมูลไม่ครบถ้วน', 'กรุณากรอก "ชื่อเล่น / ชื่อในเกม" ให้เรียบร้อย');
        return;
      }

      // Save Profile
      const profile = PlayerProfile.create(fullName, studentId, className, nickname);
      cloudSaveManager.savePlayerRegistration(profile);
      this.closeModal();

      if (onSuccess) {
        onSuccess(profile);
      }
    });
  }

  // --- 3. How To Play Modal ---
  openHowToPlayModal() {
    soundEngine.playClick();
    const content = `
      <div class="how-to-play-container">
        <div class="htp-section">
          <h3>🎯 เป้าหมายของเกม</h3>
          <p>ออกสำรวจดินแดนทั้ง 5 เกาะ ค้นหาหีบสมบัติ พบปะกับ NPC เพื่อตอบคำถามทบทวนบทเรียน HTML เก็บสะสมเหรียญรางวัล และปลดล็อกดินแดนใหม่!</p>
        </div>

        <div class="htp-section">
          <h3>🎮 การควบคุมตัวละคร</h3>
          <div class="htp-grid">
            <div class="htp-card">
              <div class="key-badge">W A S D</div>
              <div class="key-badge">ปุ่มทิศทาง ↑ ↓ ← →</div>
              <span>บังคับทิศทางการเดิน</span>
            </div>
            <div class="htp-card">
              <div class="key-badge">E</div>
              <div class="key-badge">Spacebar</div>
              <span>โต้ตอบกับ NPC / เปิดหีบสมบัติ</span>
            </div>
            <div class="htp-card">
              <div class="key-badge">I</div>
              <span>เปิดกระเป๋าเป้เก็บไอเทม (Inventory)</span>
            </div>
            <div class="htp-card">
              <div class="key-badge">ESC</div>
              <span>หยุดเกม / เมนู</span>
            </div>
          </div>
        </div>

        <div class="htp-section">
          <h3>💡 ระบบเกมเพลย์</h3>
          <ul class="htp-list">
            <li><strong>สำรวจเกาะ:</strong> เดินสำรวจภูมิประเทศทั้ง 5 เกาะ (หมู่บ้าน, ชายหาด, ภูเขาไฟ, วิหารโบราณ, ถ้ำปริศนา)</li>
            <li><strong>หีบสมบัติ & NPC:</strong> ตอบคำถาม HTML เพื่อรับเหรียญทองและไอเทมพิเศษ</li>
            <li><strong>ร้านค้า:</strong> นำเหรียญทองไปแลกซื้อเข็มทิศ คัมภีร์ใบ้ และกุญแจสมบัติ</li>
          </ul>
        </div>
      </div>
    `;

    const buttons = `
      <button id="htp-close-btn" class="game-btn game-btn-primary">เข้าใจแล้ว (ปิดหน้าต่าง)</button>
    `;

    this.createModalFrame('วิธีเล่น & คำแนะนำการผจญภัย', content, buttons);
    document.getElementById('htp-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  // --- 4. Settings Modal ---
  openSettingsModal() {
    soundEngine.playClick();
    const settings = settingsManager.getSettings();

    const content = `
      <div class="settings-container">
        <div class="settings-row">
          <span>🔊 เสียงเอฟเฟกต์ (Sound Effects):</span>
          <button id="btn-toggle-sound" class="game-btn ${settings.soundEnabled ? 'game-btn-success' : 'game-btn-secondary'}">
            ${settings.soundEnabled ? 'เปิดอยู่ (ON)' : 'ปิดอยู่ (OFF)'}
          </button>
        </div>

        <div class="settings-row">
          <span>🎮 ปุ่มควบคุมบนมือถือ (Touch Overlay):</span>
          <span class="setting-badge">เปิดใช้งานอัตโนมัติ</span>
        </div>

        <div class="settings-row">
          <span>🛠️ โหมดตรวจสอบระบบ (Debug Mode):</span>
          <span class="setting-badge">กดปุ่ม F3 ระหว่างเล่น</span>
        </div>
      </div>
    `;

    const buttons = `
      <button id="settings-close-btn" class="game-btn game-btn-primary">บันทึก & ปิด</button>
    `;

    this.createModalFrame('การตั้งค่าเกม (Settings)', content, buttons);

    document.getElementById('btn-toggle-sound')?.addEventListener('click', (e) => {
      const state = settingsManager.toggleSound();
      e.target.className = `game-btn ${state ? 'game-btn-success' : 'game-btn-secondary'}`;
      e.target.innerText = state ? 'เปิดอยู่ (ON)' : 'ปิดอยู่ (OFF)';
    });

    document.getElementById('settings-close-btn')?.addEventListener('click', () => this.closeModal());
  }

  // --- 5. Profile Info Popup (for Continuation or Display) ---
  showProfileSummaryModal(profile, onStartGame) {
    soundEngine.playClick();
    const content = `
      <div class="profile-card-container">
        <div class="profile-avatar">🧙‍♂️</div>
        <div class="profile-details">
          <div class="p-row"><strong>ผู้ผจญภัย:</strong> ${profile.nickname}</div>
          <div class="p-row"><strong>ชื่อ-นามสกุล:</strong> ${profile.fullName}</div>
          <div class="p-row"><strong>รหัสนักศึกษา:</strong> ${profile.studentId}</div>
          <div class="p-row"><strong>ชั้นเรียน:</strong> <span class="class-tag">${profile.className}</span></div>
          <div class="p-row"><strong>เข้าเล่นล่าสุด:</strong> ${new Date(profile.lastLogin).toLocaleString('th-TH')}</div>
        </div>
      </div>
    `;

    const buttons = `
      <button id="prof-switch-btn" class="game-btn game-btn-secondary">สร้างโปรไฟล์ใหม่</button>
      <button id="prof-continue-btn" class="game-btn game-btn-success">เข้าสู่โลกผจญภัย 🗺️</button>
    `;

    this.createModalFrame('โปรไฟล์ผู้ผจญภัยปัจจุบัน', content, buttons);

    document.getElementById('prof-switch-btn')?.addEventListener('click', () => {
      this.closeModal();
      this.openRegistrationModal(onStartGame);
    });

    document.getElementById('prof-continue-btn')?.addEventListener('click', () => {
      this.closeModal();
      if (onStartGame) onStartGame(profile);
    });
  }
}

export const uiManager = new UIManager();
