/**
 * badges.js - Badge System & Achievement Tracker
 * Manages badge definitions, unlock criteria, unlock animations, and persistence.
 */

import { StorageManager } from './storage.js';
import { soundEngine } from './audio.js';
import { autoSaveManager } from './autosave.js';

export const BADGE_CATALOG = [
  {
    id: 'explorer',
    title: 'นักสำรวจเกาะแรก',
    icon: '🧭',
    description: 'สำเร็จภารกิจการสำรวจเกาะแรกและพูดคุยกับผู้เฒ่า'
  },
  {
    id: 'knowledge_hunter',
    title: 'นักล่าความรู้',
    icon: '🎓',
    description: 'ตอบคำถามเกี่ยวกับ HTML ถูกต้องครบ 10 ข้อ'
  },
  {
    id: 'treasure_master',
    title: 'จอมขมังเวทสมบัติ',
    icon: '🏆',
    description: 'เปิดหีบสมบัติโบราณครบทุกหีบในเกาะ'
  },
  {
    id: 'html_expert',
    title: 'ผู้เชี่ยวชาญ HTML',
    icon: '⚡',
    description: 'ทำคะแนนสะสมได้มากกว่า 100 คะแนน'
  },
  {
    id: 'legend',
    title: 'ตํานานแห่งมหาสมบัติ',
    icon: '👑',
    description: 'ปลดล็อกสะพานเชื่อมทุกเกาะในมหาสมบัติ'
  }
];

export class BadgeManager {
  constructor() {
    this.unlockedBadges = new Set();
    this.loadBadges();
  }

  unlockBadge(badgeId) {
    if (this.unlockedBadges.has(badgeId)) return false;

    const badge = BADGE_CATALOG.find(b => b.id === badgeId);
    if (!badge) return false;

    this.unlockedBadges.add(badgeId);
    this.saveBadges();
    soundEngine.playVictory();
    this.showBadgeUnlockAnimation(badge);
    autoSaveManager.onBadgeUnlock();
    return true;
  }

  hasBadge(badgeId) {
    return this.unlockedBadges.has(badgeId);
  }

  getUnlockedList() {
    return BADGE_CATALOG.map(b => ({
      ...b,
      unlocked: this.unlockedBadges.has(b.id)
    }));
  }

  showBadgeUnlockAnimation(badge) {
    const popup = document.createElement('div');
    popup.className = 'rpg-badge-unlock-toast';
    popup.innerHTML = `
      <div class="rpg-badge-toast-inner">
        <span class="rpg-badge-toast-icon">${badge.icon}</span>
        <div class="rpg-badge-toast-info">
          <small>🎉 ปลดล็อกตราตั้งเกียรติยศ!</small>
          <strong>${badge.title}</strong>
        </div>
      </div>
    `;

    document.body.appendChild(popup);

    setTimeout(() => {
      popup.remove();
    }, 3500);
  }

  saveBadges() {
    const progress = StorageManager.getProgress() || {};
    progress.badges = Array.from(this.unlockedBadges);
    StorageManager.saveProgress(progress);
  }

  loadBadges() {
    const progress = StorageManager.getProgress();
    if (progress && Array.isArray(progress.badges)) {
      this.unlockedBadges = new Set(progress.badges);
    }
  }
}

export const badgeManager = new BadgeManager();
