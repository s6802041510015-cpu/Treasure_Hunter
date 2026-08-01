/**
 * dashboard.js - Learning Dashboard UI & Modal Engine
 * Displays student learning metrics, completion %, inventory, badges, statistics, and leaderboard.
 */

import { PlayerProfile } from './profile.js';
import { scoreManager } from './score.js';
import { coinEngine } from './coin.js';
import { questManager } from './quest.js';
import { badgeManager } from './badges.js';
import { inventoryEngine } from './inventory.js';
import { chestManager } from './chest.js';
import { StatisticsEngine } from './statistics.js';
import { LeaderboardManager } from './leaderboard.js';
import { cloudSaveManager } from './cloudSave.js';
import { soundEngine } from './audio.js';

export class DashboardEngine {
  constructor() {
    this.container = null;
    this.activeTab = 'SUMMARY'; // 'SUMMARY' | 'STATS' | 'LEADERBOARD'
    this.initDOM();
    this.attachKeyListener();
  }

  attachKeyListener() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'b' || e.key === 'B' || e.key === 'l' || e.key === 'L') {
        this.toggle();
      }
    });
  }

  toggle() {
    if (this.container && this.container.style.display === 'flex') {
      this.close();
    } else {
      this.open();
    }
  }

  initDOM() {
    let elem = document.getElementById('rpg-dashboard-modal');
    if (!elem) {
      elem = document.createElement('div');
      elem.id = 'rpg-dashboard-modal';
      elem.className = 'rpg-dashboard-overlay';
      elem.style.display = 'none';

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(elem);
    }
    this.container = elem;
  }

  open() {
    soundEngine.playClick();
    this.render();
    this.container.style.display = 'flex';
  }

  close() {
    soundEngine.playClick();
    this.container.style.display = 'none';
  }

  render() {
    const profile = PlayerProfile.load() || {
      fullName: 'ผู้ผจญภัยนิรนาม',
      studentId: 'GUEST',
      className: 'ทั่วไป',
      nickname: 'ผู้กล้า'
    };

    const stats = StatisticsEngine.getStats();
    const activeQuest = questManager.getActiveQuest();
    const unlockedBadges = badgeManager.getUnlockedList();
    const inventoryState = inventoryEngine.getSavedState();
    const playTimeStr = cloudSaveManager.getFormattedPlayTime();

    // Calculate Completion %
    const totalQuestions = stats.totalQuestions; // 16
    const answered = stats.questionsAnswered;
    const completionPercentage = Math.min(100, Math.round((answered / totalQuestions) * 100));

    this.container.innerHTML = `
      <div class="rpg-dashboard-card">
        <!-- Header -->
        <div class="rpg-dashboard-header">
          <div class="rpg-dashboard-header-title">
            <span class="dash-icon">📊</span>
            <h2>แผงควบคุมการเรียนรู้ (Learning Dashboard)</h2>
          </div>
          <button id="dash-close-btn" class="rpg-dash-close">&times;</button>
        </div>

        <!-- Student Profile Banner -->
        <div class="rpg-dash-profile-banner">
          <div class="dash-avatar">🧙‍♂️</div>
          <div class="dash-user-info">
            <h3>${profile.nickname} (${profile.fullName})</h3>
            <p>🎓 รหัสนักศึกษา: <strong>${profile.studentId}</strong> | ชั้นเรียน: <span class="dash-class-badge">${profile.className}</span></p>
          </div>
          <div class="dash-time-badge">
            🕒 เวลาเล่นรวม: <strong>${playTimeStr}</strong>
          </div>
        </div>

        <!-- Navigation Tabs -->
        <div class="rpg-dash-tabs">
          <button id="dash-tab-summary" class="dash-tab-btn ${this.activeTab === 'SUMMARY' ? 'active' : ''}">
            📋 สรุปผลภาพรวม
          </button>
          <button id="dash-tab-stats" class="dash-tab-btn ${this.activeTab === 'STATS' ? 'active' : ''}">
            📈 สถิติคำถาม & หีบสมบัติ
          </button>
          <button id="dash-tab-leaderboard" class="dash-tab-btn ${this.activeTab === 'LEADERBOARD' ? 'active' : ''}">
            🏆 ตารางอันดับผู้กล้า
          </button>
        </div>

        <!-- Main Body Content -->
        <div class="rpg-dash-body">
          ${this.renderActiveTabContent({
            stats,
            activeQuest,
            unlockedBadges,
            inventoryState,
            completionPercentage
          })}
        </div>
      </div>
    `;

    // Attach Event Listeners
    document.getElementById('dash-close-btn')?.addEventListener('click', () => this.close());

    document.getElementById('dash-tab-summary')?.addEventListener('click', () => {
      this.activeTab = 'SUMMARY';
      this.render();
    });

    document.getElementById('dash-tab-stats')?.addEventListener('click', () => {
      this.activeTab = 'STATS';
      this.render();
    });

    document.getElementById('dash-tab-leaderboard')?.addEventListener('click', () => {
      this.activeTab = 'LEADERBOARD';
      this.render();
    });
  }

  renderActiveTabContent({ stats, activeQuest, unlockedBadges, inventoryState, completionPercentage }) {
    if (this.activeTab === 'SUMMARY') {
      return `
        <div class="dash-grid-metrics">
          <div class="metric-card metric-completion">
            <span class="m-label">🎯 ความคืบหน้าการเรียนรู้</span>
            <div class="m-progress-bar-bg">
              <div class="m-progress-bar-fill" style="width: ${completionPercentage}%"></div>
            </div>
            <strong class="m-value">${completionPercentage}%</strong>
          </div>

          <div class="metric-card">
            <span class="m-label">🗺️ เกาะปัจจุบัน</span>
            <strong class="m-value">เกาะที่ ${stats.currentLevel}</strong>
          </div>

          <div class="metric-card">
            <span class="m-label">📜 ภารกิจปัจจุบัน</span>
            <strong class="m-value-sm">${activeQuest ? activeQuest.title : 'ไม่มีภารกิจ'}</strong>
          </div>

          <div class="metric-card">
            <span class="m-label">🪙 เหรียญทองสะสม</span>
            <strong class="m-value-gold">${coinEngine.getCoins()} เหรียญ</strong>
          </div>

          <div class="metric-card">
            <span class="m-label">⭐ คะแนนรวม</span>
            <strong class="m-value-score">${stats.highestScore} คะแนน</strong>
          </div>

          <div class="metric-card">
            <span class="m-label">🎯 อัตราความแม่นยำ</span>
            <strong class="m-value-green">${stats.accuracyPercentage}%</strong>
          </div>
        </div>

        <!-- Badges & Inventory Row -->
        <div class="dash-two-columns">
          <div class="dash-sub-panel">
            <h4>🏆 ตราประทับเกียรติยศ (${unlockedBadges.filter(b => b.unlocked).length} / ${unlockedBadges.length})</h4>
            <div class="dash-badge-flex">
              ${unlockedBadges.map(b => `
                <div class="dash-badge-item ${b.unlocked ? 'unlocked' : 'locked'}">
                  <span class="b-icon">${b.icon}</span>
                  <span class="b-title">${b.title}</span>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="dash-sub-panel">
            <h4>🎒 ไอเทมในสัมภาระ</h4>
            <div class="dash-inventory-list">
              <div class="dash-inv-row"><span>🧭 เข็มทิศชี้นำทาง:</span> <strong>${inventoryState.compass ? 'มีใช้งาน' : 'ไม่มี'}</strong></div>
              <div class="dash-inv-row"><span>📜 ม้วนคัมภีร์คำใบ้:</span> <strong>${inventoryState.hintScrolls} ชิ้น</strong></div>
              <div class="dash-inv-row"><span>🔑 กุญแจสมบัติโบราณ:</span> <strong>${inventoryState.treasureKeys} ชิ้น</strong></div>
            </div>
          </div>
        </div>
      `;
    }

    if (this.activeTab === 'STATS') {
      return `
        <div class="dash-stats-panel">
          <div class="stats-row-box">
            <div class="stat-item">
              <span class="st-icon">✅</span>
              <div>
                <small>ตอบถูกต้อง</small>
                <strong>${stats.correctCount} ข้อ</strong>
              </div>
            </div>

            <div class="stat-item">
              <span class="st-icon">❌</span>
              <div>
                <small>ตอบผิด</small>
                <strong>${stats.wrongCount} ข้อ</strong>
              </div>
            </div>

            <div class="stat-item">
              <span class="st-icon">❓</span>
              <div>
                <small>คำถามที่เหลือ</small>
                <strong>${stats.questionsRemaining} ข้อ</strong>
              </div>
            </div>

            <div class="stat-item">
              <span class="st-icon">🎁</span>
              <div>
                <small>หีบสมบัติที่เปิดแล้ว</small>
                <strong>${stats.openedChests} / ${stats.totalChests} หีบ</strong>
              </div>
            </div>
          </div>

          <div class="dash-sub-panel margin-top">
            <h4>📊 สรุปความก้าวหน้าตามบทเรียน HTML</h4>
            <p style="font-size: 13px; color: #94a3b8; margin-top: 4px;">
              คำถามตอบแล้วรวม ${stats.questionsAnswered} จาก ${stats.totalQuestions} ข้อ
              | ด่านปลดล็อกแล้ว: เกาะที่ 1 ถึง ${stats.unlockedIslands}
            </p>
          </div>
        </div>
      `;
    }

    if (this.activeTab === 'LEADERBOARD') {
      const topScores = LeaderboardManager.getTopScoreList();
      const topCoins = LeaderboardManager.getTopCoinsList();

      return `
        <div class="dash-leaderboard-container">
          <div class="dash-sub-panel">
            <h4>⭐ ผู้กล้าที่มีคะแนนรวมสูงสุด</h4>
            <table class="rpg-table">
              <thead>
                <tr>
                  <th>อันดับ</th>
                  <th>ผู้ผจญภัย</th>
                  <th>ชั้นเรียน</th>
                  <th>คะแนน</th>
                </tr>
              </thead>
              <tbody>
                ${topScores.map((item, idx) => `
                  <tr>
                    <td>${idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1}</td>
                    <td><strong>${item.name}</strong></td>
                    <td>${item.className}</td>
                    <td><strong style="color: #fef08a;">${item.score}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>

          <div class="dash-sub-panel">
            <h4>🪙 ผู้กล้าที่มีเหรียญทองสูงสุด</h4>
            <table class="rpg-table">
              <thead>
                <tr>
                  <th>อันดับ</th>
                  <th>ผู้ผจญภัย</th>
                  <th>เหรียญทอง</th>
                  <th>หีบสมบัติ</th>
                </tr>
              </thead>
              <tbody>
                ${topCoins.map((item, idx) => `
                  <tr>
                    <td>${idx === 0 ? '🥇 1' : idx === 1 ? '🥈 2' : idx === 2 ? '🥉 3' : idx + 1}</td>
                    <td><strong>${item.name}</strong></td>
                    <td><strong style="color: #facc15;">${item.coins}</strong></td>
                    <td>${item.chests} หีบ</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    }

    return '';
  }
}

export const dashboardEngine = new DashboardEngine();
