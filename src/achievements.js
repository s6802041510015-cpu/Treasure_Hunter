/**
 * Achievements.js - Achievement Unlocking & Notification System
 */

import { soundEngine } from './audio.js';

export const ACHIEVEMENTS = [
  { id: 'first_treasure', title: 'First Treasure', desc: 'เปิดหีบสมบัติใบแรก', icon: '🎁' },
  { id: 'first_island', title: 'First Island', desc: 'ออกเดินทางข้ามเกาะแรก', icon: '⛵' },
  { id: 'html_beginner', title: 'HTML Beginner', desc: 'ตอบคำถาม HTML ถูกต้อง 3 ข้อ', icon: '📜' },
  { id: 'html_expert', title: 'HTML Expert', desc: 'เอาชนะมหาผู้พิทักษ์ (ตอบถูกครบ 5 ข้อ)', icon: '🎓' },
  { id: 'perfect_score', title: 'Perfect Score', desc: 'ตอบคำถามควิซโดยไม่ผิดเลย', icon: '⭐' },
  { id: 'treasure_master', title: 'Treasure Master', desc: 'เก็บหีบสมบัติครบทุกใบ', icon: '👑' },
  { id: 'legend_explorer', title: 'Legend Explorer', desc: 'พิชิตเกม Treasure Hunter สำเร็จ', icon: '🏆' }
];

export class AchievementsManager {
  constructor() {
    this.storageKey = 'th_rpg_unlocked_achievements';
    this.unlocked = new Set();
    this.load();
  }

  load() {
    try {
      const saved = localStorage.getItem(this.storageKey);
      if (saved) {
        const arr = JSON.parse(saved);
        arr.forEach(id => this.unlocked.add(id));
      }
    } catch (e) {}
  }

  save() {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(Array.from(this.unlocked)));
    } catch (e) {}
  }

  unlock(id) {
    if (this.unlocked.has(id)) return;

    const ach = ACHIEVEMENTS.find(a => a.id === id);
    if (!ach) return;

    this.unlocked.add(id);
    this.save();

    soundEngine.playTreasure();
    this.showToast(ach);
  }

  isUnlocked(id) {
    return this.unlocked.has(id);
  }

  getUnlockedList() {
    return Array.from(this.unlocked);
  }

  showToast(ach) {
    let toastContainer = document.getElementById('rpg-toast-container');
    if (!toastContainer) {
      toastContainer = document.createElement('div');
      toastContainer.id = 'rpg-toast-container';
      toastContainer.className = 'rpg-toast-container';
      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(toastContainer);
    }

    const toast = document.createElement('div');
    toast.className = 'rpg-achievement-toast';
    toast.innerHTML = `
      <span class="ach-icon">${ach.icon}</span>
      <div class="ach-text">
        <span class="ach-badge-label">ปลดล็อกความสำเร็จ!</span>
        <span class="ach-title">${ach.title}</span>
        <span class="ach-desc">${ach.desc}</span>
      </div>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('fade-out');
      setTimeout(() => toast.remove(), 500);
    }, 3500);
  }
}

export const achievementsManager = new AchievementsManager();
