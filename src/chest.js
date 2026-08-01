/**
 * chest.js - Treasure Chest Entity & Interaction System
 * Renders closed and opened chests across the world map.
 * Includes Legendary Final Treasure Chest.
 */

import { CONFIG } from './config.js';
import { StorageManager } from './storage.js';
import { soundEngine } from './audio.js';
import { coinEngine } from './coin.js';
import { autoSaveManager } from './autosave.js';
import { checkpointManager } from './checkpoint.js';
import { achievementsManager } from './achievements.js';
import { endingSystem } from './ending.js';

export class TreasureChest {
  constructor({ id, tileX, tileY, storyTitle = 'หีบสมบัติโบราณ', storyMessage = '', isLegendary = false }) {
    this.id = id;
    this.tileX = tileX;
    this.tileY = tileY;
    this.x = tileX * CONFIG.TILE_SIZE;
    this.y = tileY * CONFIG.TILE_SIZE;
    this.storyTitle = storyTitle;
    this.storyMessage = storyMessage;
    this.isLegendary = isLegendary;
    this.isOpen = false;
    this.interactionRadius = 40;
    this.openAnimTimer = 0;
  }

  getBounds() {
    return {
      x: this.x,
      y: this.y,
      width: CONFIG.TILE_SIZE,
      height: CONFIG.TILE_SIZE
    };
  }

  getCenter() {
    return {
      x: this.x + CONFIG.TILE_SIZE / 2,
      y: this.y + CONFIG.TILE_SIZE / 2
    };
  }

  isPlayerInRadius(playerBox) {
    const center = this.getCenter();
    const playerCenter = {
      x: playerBox.x + playerBox.width / 2,
      y: playerBox.y + playerBox.height / 2
    };
    const dist = Math.hypot(center.x - playerCenter.x, center.y - playerCenter.y);
    return dist <= this.interactionRadius;
  }

  open() {
    if (this.isOpen) return false;
    this.isOpen = true;
    this.openAnimTimer = 1.0;
    soundEngine.playTreasure();
    achievementsManager.unlock('first_treasure');
    return true;
  }

  update(dt) {
    if (this.openAnimTimer > 0) {
      this.openAnimTimer -= dt;
    }
  }

  render(ctx, camera) {
    const ts = CONFIG.TILE_SIZE;
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    ctx.save();

    // Shadow below chest
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(screenX + 2, screenY + ts - 6, ts - 4, 6);

    if (this.isOpen) {
      // --- OPENED CHEST SPRITE ---
      ctx.fillStyle = this.isLegendary ? '#b45309' : '#78350f';
      ctx.fillRect(screenX + 4, screenY + 12, ts - 8, ts - 14);

      // Interior Glow
      ctx.fillStyle = '#fde047';
      ctx.fillRect(screenX + 6, screenY + 14, ts - 12, 6);

      // Opened Lid
      ctx.fillStyle = '#92400e';
      ctx.fillRect(screenX + 2, screenY + 2, ts - 4, 10);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(screenX + 4, screenY + 4, ts - 8, 2);

      // Golden Hinges
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(screenX + 6, screenY + 12, 3, 10);
      ctx.fillRect(screenX + ts - 9, screenY + 12, 3, 10);

      if (this.openAnimTimer > 0) {
        for (let i = 0; i < 5; i++) {
          const sparkX = screenX + ts / 2 + Math.cos(i * 1.2 + this.openAnimTimer * 10) * 16;
          const sparkY = screenY + 8 - (1.0 - this.openAnimTimer) * 20;

          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.arc(sparkX, sparkY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else {
      // --- CLOSED CHEST SPRITE ---
      ctx.fillStyle = this.isLegendary ? '#ea580c' : '#92400e';
      ctx.fillRect(screenX + 4, screenY + 10, ts - 8, ts - 12);

      // Dark Wood Texture Stripes
      ctx.fillStyle = '#78350f';
      ctx.fillRect(screenX + 6, screenY + 12, ts - 12, 2);
      ctx.fillRect(screenX + 6, screenY + 18, ts - 12, 2);

      // Golden Metal Trim & Edges
      ctx.fillStyle = this.isLegendary ? '#facc15' : '#f59e0b';
      ctx.fillRect(screenX + 4, screenY + 10, ts - 8, 3);
      ctx.fillRect(screenX + 4, screenY + ts - 5, ts - 8, 3);
      ctx.fillRect(screenX + 4, screenY + 10, 3, ts - 12);
      ctx.fillRect(screenX + ts - 7, screenY + 10, 3, ts - 12);

      // Golden Lock Keyhole in Center
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(screenX + ts / 2 - 3, screenY + 15, 6, 7);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(screenX + ts / 2 - 1, screenY + 17, 2, 3);
    }

    ctx.restore();
  }
}

export class ChestManager {
  constructor() {
    this.chests = [];
    this.initDefaultChests();
    this.loadChestStates();
  }

  initDefaultChests() {
    // Chest 1: Island 1 Starter Chest
    this.chests.push(new TreasureChest({
      id: 'chest_starter',
      tileX: 24,
      tileY: 46,
      storyTitle: 'หีบสมบัติเกาะเริ่มต้น',
      storyMessage: 'คุณพบหีบสมบัติโบราณแห่งเกาะเริ่มต้น! ภายในมีแผนที่โบราณสลักเส้นทางมุ่งสู่เกาะถ้ำลับ'
    }));

    // Chest 2: Island 2 Hidden Cave Chest
    this.chests.push(new TreasureChest({
      id: 'chest_cave',
      tileX: 52,
      tileY: 23,
      storyTitle: 'หีบสมบัติถ้ำลับ',
      storyMessage: 'คุณพบหีบสมบัติถ้ำลับ! ศิลาเวทมนตร์ภายในเปล่งแสง ปลดล็อกสะพานไปสู่วิหารโบราณ!'
    }));

    // Chest 3: Temple Chest
    this.chests.push(new TreasureChest({
      id: 'chest_temple',
      tileX: 80,
      tileY: 78,
      storyTitle: 'หีบสมบัติวิหารโบราณ',
      storyMessage: 'คุณเปิดหีบสมบัติวิหารโบราณสำเร็จ! ตราประทับแห่งเกาะศักดิ์สิทธิ์ส่องสว่าง ยินดีด้วยคุณได้พิสูจน์ตนเองแล้ว!'
    }));

    // Chest 5: Forest Island Chest
    this.chests.push(new TreasureChest({
      id: 'chest_forest',
      tileX: 75,
      tileY: 20,
      storyTitle: 'หีบสมบัติลึกในป่าไม้',
      storyMessage: 'คุณค้นพบหีบสมบัติป่าไม้โบราณ! ภายในบรรจุม้วนคำใบ้ศักดิ์สิทธิ์ และเหรียญทองคำบริสุทธิ์!'
    }));

    // Chest 6: Volcano Island Chest
    this.chests.push(new TreasureChest({
      id: 'chest_volcano',
      tileX: 25,
      tileY: 82,
      storyTitle: 'หีบสมบัติแห่งเพลิงภูเขาไฟ',
      storyMessage: 'คุณเปิดหีบสมบัติเพลิงภูเขาไฟสำเร็จ! ได้รับคัมภีร์เวทมนตร์และเหรียญรางวัลพิเศษ!'
    }));

    // Chest 4: Legendary Final Treasure Chest behind Boss
    this.chests.push(new TreasureChest({
      id: 'chest_legendary',
      tileX: 78,
      tileY: 70,
      isLegendary: true,
      storyTitle: 'Legendary Treasure',
      storyMessage: 'คุณได้เปิดมหาสมบัติในตำนาน! รับรางวัล 500 Gold Coins และตราประทับระดับตํานาน Legend Badge!'
    }));
  }

  getNearbyChest(playerBox) {
    return this.chests.find(c => c.isPlayerInRadius(playerBox));
  }

  getOpenedCount() {
    return this.chests.filter(c => c.isOpen).length;
  }

  openChest(chest, worldData = {}) {
    if (chest.open()) {
      const coinReward = chest.isLegendary ? 500 : 50;
      coinEngine.addCoins(coinReward, chest.isLegendary ? 'มหาสมบัติในตำนาน' : 'โบนัสหีบสมบัติ');
      this.saveChestStates();
      autoSaveManager.onChestOpened();

      // Checkpoint save
      checkpointManager.saveCheckpoint({
        ...worldData,
        openedChests: this.chests.filter(c => c.isOpen).map(c => c.id)
      });

      if (this.getOpenedCount() >= 4) {
        achievementsManager.unlock('treasure_master');
      }

      if (chest.isLegendary) {
        setTimeout(() => {
          endingSystem.triggerEnding({
            coins: coinEngine.getCoins(),
            score: 1500,
            accuracy: 100,
            treasuresOpened: `${this.getOpenedCount()}/${this.chests.length} (100%)`
          });
        }, 1500);
      }

      return true;
    }
    return false;
  }

  saveChestStates() {
    const openedIds = this.chests.filter(c => c.isOpen).map(c => c.id);
    const progress = StorageManager.getProgress() || {};
    progress.openedChests = openedIds;
    StorageManager.saveProgress(progress);
  }

  loadChestStates() {
    const progress = StorageManager.getProgress();
    if (!progress || !progress.openedChests) return;

    progress.openedChests.forEach(id => {
      const chest = this.chests.find(c => c.id === id);
      if (chest) chest.isOpen = true;
    });
  }

  update(dt) {
    this.chests.forEach(c => c.update(dt));
  }

  render(ctx, camera) {
    this.chests.forEach(c => c.render(ctx, camera));
  }
}

export const chestManager = new ChestManager();
