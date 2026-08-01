/**
 * shop.js - RPG Shopkeeper Building & Item Purchasing Engine
 * Allows players to interact with the Shopkeeper on Island 1 to buy adventuring items using coins.
 */

import { ITEM_CATALOG } from './items.js';
import { coinEngine } from './coin.js';
import { inventoryEngine } from './inventory.js';
import { soundEngine } from './audio.js';
import { autoSaveManager } from './autosave.js';
import { CONFIG } from './config.js';

export class ShopEngine {
  constructor() {
    this.tileX = 20;
    this.tileY = 44;
    this.x = this.tileX * CONFIG.TILE_SIZE;
    this.y = this.tileY * CONFIG.TILE_SIZE;
    this.interactionRadius = 48;
    this.isOpen = false;
    this.container = null;

    this.initDOM();
  }

  isPlayerInRadius(playerBox) {
    const center = {
      x: this.x + CONFIG.TILE_SIZE / 2,
      y: this.y + CONFIG.TILE_SIZE / 2
    };
    const playerCenter = {
      x: playerBox.x + playerBox.width / 2,
      y: playerBox.y + playerBox.height / 2
    };
    return Math.hypot(center.x - playerCenter.x, center.y - playerCenter.y) <= this.interactionRadius;
  }

  initDOM() {
    let elem = document.getElementById('rpg-shop-modal');
    if (!elem) {
      elem = document.createElement('div');
      elem.id = 'rpg-shop-modal';
      elem.className = 'rpg-shop-overlay';
      elem.style.display = 'none';

      elem.innerHTML = `
        <div class="rpg-shop-card">
          <!-- Header -->
          <div class="rpg-shop-header">
            <div class="rpg-shop-seller-info">
              <span class="rpg-shop-seller-icon">🏪</span>
              <div>
                <h2>ร้านค้าไอเทมของพ่อค้าเกาะ</h2>
                <small>เลือกซื้อสัมภาระที่มีประโยชน์สำหรับการผจญภัย</small>
              </div>
            </div>
            <div class="rpg-shop-coins">
              <span id="rpg-shop-coin-val">🪙 0 เหรียญ</span>
              <button id="rpg-shop-close-btn" class="rpg-quiz-close">✕</button>
            </div>
          </div>

          <!-- Item Catalog Grid -->
          <div class="rpg-shop-grid" id="rpg-shop-grid">
            <!-- Dynamic Items -->
          </div>
        </div>
      `;

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(elem);
    }

    this.container = elem;

    document.getElementById('rpg-shop-close-btn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      this.close();
    });
  }

  open() {
    this.isOpen = true;
    this.container.style.display = 'flex';
    this.updateCoinsDisplay();
    this.renderCatalog();
    soundEngine.playClick();
  }

  close() {
    this.isOpen = false;
    this.container.style.display = 'none';
  }

  updateCoinsDisplay() {
    const elem = document.getElementById('rpg-shop-coin-val');
    if (elem) {
      elem.textContent = `🪙 ${coinEngine.getCoins()} เหรียญ`;
    }
  }

  renderCatalog() {
    const grid = document.getElementById('rpg-shop-grid');
    if (!grid) return;

    grid.innerHTML = '';

    Object.values(ITEM_CATALOG).forEach(item => {
      const owned = inventoryEngine.getItemCount(item.id);
      const canAfford = coinEngine.getCoins() >= item.price;

      const card = document.createElement('div');
      card.className = 'rpg-shop-item-card';

      card.innerHTML = `
        <div class="rpg-shop-item-icon">${item.icon}</div>
        <div class="rpg-shop-item-info">
          <div class="rpg-shop-item-name">${item.name}</div>
          <div class="rpg-shop-item-desc">${item.description}</div>
          <div class="rpg-shop-item-owned">ครอบครองแล้ว: ${owned} ชิ้น</div>
        </div>
        <div class="rpg-shop-item-buy">
          <span class="rpg-shop-price">🪙 ${item.price}</span>
          <button class="rpg-btn ${canAfford ? 'rpg-btn-next' : 'rpg-btn-skip'}" ${!canAfford ? 'disabled' : ''}>
            ${canAfford ? 'ซื้อไอเทม' : 'เหรียญไม่พอ'}
          </button>
        </div>
      `;

      const buyBtn = card.querySelector('button');
      if (buyBtn && canAfford) {
        buyBtn.onclick = (e) => {
          e.stopPropagation();
          this.buyItem(item);
        };
      }

      grid.appendChild(card);
    });
  }

  buyItem(item) {
    if (coinEngine.deductCoins(item.price)) {
      inventoryEngine.addItem(item.id, 1);
      soundEngine.playVictory();
      coinEngine.showFloatingCoinAnimation(0, `ซื้อ ${item.name} สำเร็จ!`);
      this.updateCoinsDisplay();
      this.renderCatalog();
      autoSaveManager.onItemPurchase();
    }
  }

  renderWorldBuilding(ctx, camera) {
    const ts = CONFIG.TILE_SIZE;
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    ctx.save();

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(screenX - 4, screenY + ts - 4, ts + 8, 8);

    // Building Roof & Structure
    ctx.fillStyle = '#b45309';
    ctx.fillRect(screenX - 6, screenY - 12, ts + 12, 16);

    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(screenX - 4, screenY + 4, ts + 8, 20);

    // Banner Text / Icon
    ctx.font = '20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏪', screenX + ts / 2, screenY + 12);

    ctx.restore();
  }
}

export const shopEngine = new ShopEngine();
