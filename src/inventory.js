/**
 * inventory.js - Inventory Engine & RPG Bag UI Modal
 * Handles inventory item quantities, usage logic, badge showcase, and 'I' shortcut listener.
 */

import { StorageManager } from './storage.js';
import { ITEM_CATALOG } from './items.js';
import { coinEngine } from './coin.js';
import { badgeManager } from './badges.js';
import { soundEngine } from './audio.js';
import { autoSaveManager } from './autosave.js';

export class InventoryEngine {
  constructor() {
    this.items = {
      compass: 0,
      hint_scroll: 0,
      treasure_key: 0,
      extra_heart: 0
    };
    this.activeTab = 'items'; // 'items' | 'badges'
    this.isOpen = false;
    this.compassActive = false;

    this.loadInventory();
    this.initDOM();
    this.attachKeyListener();
  }

  getItemCount(itemId) {
    return this.items[itemId] || 0;
  }

  getSavedState() {
    return { ...this.items };
  }

  addItem(itemId, amount = 1) {
    if (this.items[itemId] !== undefined) {
      this.items[itemId] += amount;
      this.saveInventory();
      return true;
    }
    return false;
  }

  useItem(itemId) {
    if (this.getItemCount(itemId) <= 0) return false;

    if (itemId === 'compass') {
      this.compassActive = !this.compassActive;
      soundEngine.playItemPickup();
      const msg = this.compassActive ? '🧭 เปิดระบบเข็มทิศทัศนาค้นหาหีบสมบัติแล้ว!' : '🧭 ปิดระบบเข็มทิศทัศนา';
      coinEngine.showFloatingCoinAnimation(0, msg);
      return true;
    } else if (itemId === 'treasure_key') {
      // Used inside quiz modal or chest interaction
      this.items.treasure_key--;
      this.saveInventory();
      soundEngine.playVictory();
      return true;
    } else if (itemId === 'hint_scroll') {
      this.items.hint_scroll--;
      this.saveInventory();
      soundEngine.playClick();
      return true;
    } else if (itemId === 'extra_heart') {
      this.items.extra_heart--;
      this.saveInventory();
      soundEngine.playVictory();
      return true;
    }
    return false;
  }

  initDOM() {
    let elem = document.getElementById('rpg-inventory-modal');
    if (!elem) {
      elem = document.createElement('div');
      elem.id = 'rpg-inventory-modal';
      elem.className = 'rpg-inventory-overlay';
      elem.style.display = 'none';

      elem.innerHTML = `
        <div class="rpg-inventory-card">
          <div class="rpg-inventory-header">
            <div class="rpg-inventory-title">
              <span>🎒 กระเป๋าสัมภาระนักผจญภัย</span>
            </div>
            <div class="rpg-inventory-coins">
              <span id="rpg-inv-coin-val">🪙 0 เหรียญ</span>
              <button id="rpg-inv-close-btn" class="rpg-quiz-close">✕</button>
            </div>
          </div>

          <!-- Tabs -->
          <div class="rpg-inventory-tabs">
            <button id="rpg-tab-items" class="rpg-inv-tab active">📦 ไอเทมใช้งาน</button>
            <button id="rpg-tab-badges" class="rpg-inv-tab">🎖️ ตราตั้งเกียรติยศ</button>
          </div>

          <!-- Body Content -->
          <div class="rpg-inventory-body" id="rpg-inv-body">
            <!-- Dynamic Grid -->
          </div>
        </div>
      `;

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(elem);
    }
    this.container = elem;

    // Listeners
    document.getElementById('rpg-inv-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });

    document.getElementById('rpg-tab-items')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.activeTab = 'items';
      this.updateTabs();
      this.renderBody();
    });

    document.getElementById('rpg-tab-badges')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.activeTab = 'badges';
      this.updateTabs();
      this.renderBody();
    });
  }

  attachKeyListener() {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'i' || e.key === 'I') {
        this.toggle();
      }
    });
  }

  toggle() {
    if (this.isOpen) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.isOpen = true;
    this.container.style.display = 'flex';
    this.updateCoinsDisplay();
    this.updateTabs();
    this.renderBody();
    soundEngine.playClick();
  }

  close() {
    this.isOpen = false;
    this.container.style.display = 'none';
  }

  updateCoinsDisplay() {
    const coinElem = document.getElementById('rpg-inv-coin-val');
    if (coinElem) {
      coinElem.textContent = `🪙 ${coinEngine.getCoins()} เหรียญ`;
    }
  }

  updateTabs() {
    const tabItems = document.getElementById('rpg-tab-items');
    const tabBadges = document.getElementById('rpg-tab-badges');

    if (tabItems && tabBadges) {
      tabItems.className = `rpg-inv-tab ${this.activeTab === 'items' ? 'active' : ''}`;
      tabBadges.className = `rpg-inv-tab ${this.activeTab === 'badges' ? 'active' : ''}`;
    }
  }

  renderBody() {
    const body = document.getElementById('rpg-inv-body');
    if (!body) return;

    body.innerHTML = '';

    if (this.activeTab === 'items') {
      const grid = document.createElement('div');
      grid.className = 'rpg-inv-grid';

      Object.values(ITEM_CATALOG).forEach(item => {
        const count = this.getItemCount(item.id);
        const card = document.createElement('div');
        card.className = `rpg-inv-item-card ${count > 0 ? 'owned' : 'empty'}`;

        card.innerHTML = `
          <div class="rpg-inv-item-icon">${item.icon}</div>
          <div class="rpg-inv-item-details">
            <div class="rpg-inv-item-name">${item.name}</div>
            <div class="rpg-inv-item-desc">${item.description}</div>
            <div class="rpg-inv-item-count">ครอบครอง: ${count} ชิ้น</div>
          </div>
        `;

        if (count > 0 && item.id === 'compass') {
          const btn = document.createElement('button');
          btn.className = `rpg-btn ${this.compassActive ? 'rpg-btn-skip' : 'rpg-btn-next'}`;
          btn.textContent = this.compassActive ? 'ปิดเข็มทิศ' : 'เปิดเข็มทิศ';
          btn.onclick = (e) => {
            e.stopPropagation();
            this.useItem('compass');
            this.renderBody();
          };
          card.appendChild(btn);
        }

        grid.appendChild(card);
      });

      body.appendChild(grid);
    } else {
      // Badges Tab
      const grid = document.createElement('div');
      grid.className = 'rpg-inv-grid';

      const badges = badgeManager.getUnlockedList();
      badges.forEach(b => {
        const card = document.createElement('div');
        card.className = `rpg-inv-badge-card ${b.unlocked ? 'unlocked' : 'locked'}`;

        card.innerHTML = `
          <div class="rpg-inv-badge-icon">${b.unlocked ? b.icon : '🔒'}</div>
          <div class="rpg-inv-badge-info">
            <div class="rpg-inv-badge-title">${b.title}</div>
            <div class="rpg-inv-badge-desc">${b.description}</div>
            <span class="rpg-badge ${b.unlocked ? 'rpg-badge-easy' : 'rpg-badge-hard'}">
              ${b.unlocked ? 'ปลดล็อกแล้ว' : 'ยังไม่เปิดใช้งาน'}
            </span>
          </div>
        `;

        grid.appendChild(card);
      });

      body.appendChild(grid);
    }
  }

  saveInventory() {
    const progress = StorageManager.getProgress() || {};
    progress.inventory = this.items;
    StorageManager.saveProgress(progress);
    autoSaveManager.onInventoryChange();
  }

  loadInventory() {
    const progress = StorageManager.getProgress();
    if (progress && progress.inventory) {
      this.items = { ...this.items, ...progress.inventory };
    }
  }
}

export const inventoryEngine = new InventoryEngine();
