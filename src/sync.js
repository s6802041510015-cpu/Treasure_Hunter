/** Non-blocking cloud status UI around the reusable API's durable queue. */

import {
  getOfflineQueue,
  queueCloudAction,
  syncCloud
} from './api.js';

export class SyncManager {
  constructor() {
    this.status = 'IDLE';
    this.statusElement = null;
    this.syncTimeout = null;
    this.flushing = false;
    this.initUI();
    window.addEventListener('online', () => this.flushQueue());
    this.autoRetryInterval = setInterval(() => {
      if (getOfflineQueue().length && navigator.onLine) this.flushQueue();
    }, 30000);
    if (navigator.onLine && getOfflineQueue().length) queueMicrotask(() => this.flushQueue());
  }

  initUI() {
    let element = document.getElementById('rpg-sync-status');
    if (!element) {
      element = document.createElement('div');
      element.id = 'rpg-sync-status';
      element.className = 'rpg-sync-badge sync-idle';
      element.innerHTML = '<span class="sync-icon">☁️</span><span class="sync-text" id="rpg-sync-text">พร้อมใช้งาน</span>';
      (document.getElementById('game-container') || document.body).appendChild(element);
    }
    this.statusElement = element;
  }

  setStatus(status, message = '') {
    this.status = status;
    const text = document.getElementById('rpg-sync-text');
    if (!this.statusElement || !text) return;
    if (this.syncTimeout) clearTimeout(this.syncTimeout);
    this.statusElement.style.display = 'flex';

    const config = {
      SYNCING: ['sync-syncing', message || 'กำลังซิงค์...'],
      SUCCESS: ['sync-success', message || 'ซิงค์สำเร็จ'],
      OFFLINE: ['sync-failed', message || 'กำลังเล่นแบบออฟไลน์'],
      FAILED: ['sync-failed', message || 'รอซิงค์อีกครั้ง']
    }[status];
    if (!config) {
      this.statusElement.style.display = 'none';
      return;
    }
    this.statusElement.className = `rpg-sync-badge ${config[0]}`;
    text.textContent = config[1];
    if (status !== 'SYNCING') {
      this.syncTimeout = setTimeout(() => {
        if (this.statusElement) this.statusElement.style.display = 'none';
        this.status = 'IDLE';
      }, status === 'SUCCESS' ? 3000 : 4000);
    }
  }

  getQueue() { return getOfflineQueue(); }
  enqueue(action, data) { return queueCloudAction(action, data); }

  async flushQueue() {
    if (this.flushing || !getOfflineQueue().length) return;
    this.flushing = true;
    this.setStatus('SYNCING', 'กำลังซิงค์ข้อมูลออฟไลน์...');
    try {
      const result = await syncCloud();
      if (result.success || result.processedIds?.length) {
        this.setStatus(result.remaining ? 'FAILED' : 'SUCCESS', result.remaining ? `เหลือ ${result.remaining} รายการ` : 'ซิงค์คลาวด์เรียบร้อย');
      } else {
        this.setStatus('OFFLINE');
      }
      return result;
    } finally {
      this.flushing = false;
    }
  }

  /** API functions already queue failed writes, so this wrapper never duplicates. */
  async pushSave(_action, payload, apiFunction) {
    this.setStatus('SYNCING');
    const result = await apiFunction(payload);
    if (result?.success) this.setStatus('SUCCESS');
    else if (result?.error?.includes('deployment is outdated') || result?.error?.includes('doGet/doPost')) {
      this.setStatus('FAILED', 'Apps Script ยังไม่ได้ Deploy เวอร์ชันใหม่');
    } else if (result?.error?.includes('returned HTML')) {
      this.setStatus('FAILED', 'ตรวจสอบสิทธิ์และ URL ของ Apps Script');
    } else {
      this.setStatus('OFFLINE');
    }
    return result;
  }
}

export const syncManager = new SyncManager();
