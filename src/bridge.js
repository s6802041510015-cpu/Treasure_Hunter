/**
 * Bridge.js - Bridge Manager & Collision Gate System
 * Manages open/closed bridges across islands and displays Thai toast notifications when blocked.
 */

import { CONFIG } from './config.js';
import { soundEngine } from './audio.js';

export class Bridge {
  constructor({ id, tileX, tileY, length, direction = 'horizontal', type = 'wooden', isOpen = true, label = '' }) {
    this.id = id;
    this.tileX = tileX;
    this.tileY = tileY;
    this.length = length;
    this.direction = direction; // 'horizontal' or 'vertical'
    this.type = type; // 'wooden' or 'stone'
    this.isOpen = isOpen;
    this.label = label;
    this.blockedMessage = CONFIG.TEXT.BRIDGE_CLOSED;
  }

  getBounds() {
    const ts = CONFIG.TILE_SIZE;
    if (this.direction === 'horizontal') {
      return {
        x: this.tileX * ts,
        y: this.tileY * ts,
        width: this.length * ts,
        height: ts
      };
    } else {
      return {
        x: this.tileX * ts,
        y: this.tileY * ts,
        width: ts,
        height: this.length * ts
      };
    }
  }

  // Check if player is attempting to cross closed bridge
  checkCollision(playerBox) {
    if (this.isOpen) return false;

    const b = this.getBounds();
    // Expand detection box slightly to detect approach
    return (
      playerBox.x < b.x + b.width + 8 &&
      playerBox.x + playerBox.width > b.x - 8 &&
      playerBox.y < b.y + b.height + 8 &&
      playerBox.y + playerBox.height > b.y - 8
    );
  }

  render(ctx, camera) {
    const ts = CONFIG.TILE_SIZE;
    const screenX = this.tileX * ts - camera.x;
    const screenY = this.tileY * ts - camera.y;

    ctx.save();

    if (!this.isOpen) {
      // Draw closed gate barrier over bridge
      ctx.fillStyle = 'rgba(239, 68, 68, 0.35)';
      const b = this.getBounds();
      ctx.fillRect(b.x - camera.x, b.y - camera.y, b.width, b.height);

      // Draw Wooden Gate Barrier Post & Lock
      const centerX = screenX + (this.direction === 'horizontal' ? (this.length * ts) / 2 : ts / 2);
      const centerY = screenY + (this.direction === 'vertical' ? (this.length * ts) / 2 : ts / 2);

      // Lock Icon
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.arc(centerX, centerY - 6, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🔒', centerX, centerY - 2);

      // Label Banner
      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.fillRect(centerX - 50, centerY + 10, 100, 18);
      ctx.strokeStyle = '#f87171';
      ctx.lineWidth = 1;
      ctx.strokeRect(centerX - 50, centerY + 10, 100, 18);

      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px "Sarabun", sans-serif';
      ctx.fillText('สะพานยังไม่เปิด', centerX, centerY + 23);
    }

    ctx.restore();
  }
}

export class BridgeManager {
  constructor() {
    this.bridges = [];
    this.activeNotification = null;
    this.notificationTimer = 0;
  }

  addBridge(config) {
    const bridge = new Bridge(config);
    this.bridges.push(bridge);
    return bridge;
  }

  openBridge(bridgeId) {
    const bridge = this.bridges.find(b => b.id === bridgeId);
    if (bridge) {
      bridge.isOpen = true;
    }
  }

  update(dt, player) {
    if (this.notificationTimer > 0) {
      this.notificationTimer -= dt;
      if (this.notificationTimer <= 0) {
        this.activeNotification = null;
      }
    }

    const playerBox = player.getBounds();
    this.bridges.forEach(bridge => {
      if (!bridge.isOpen && bridge.checkCollision(playerBox)) {
        this.activeNotification = {
          text: `🔒 ${bridge.blockedMessage} (${bridge.label})`,
          x: player.x,
          y: player.y - 30
        };
        this.notificationTimer = 1.2;
        soundEngine.playBump();
      }
    });
  }

  isBridgeOpenAt(tileX, tileY) {
    const bridge = this.bridges.find(b => {
      if (b.direction === 'horizontal') {
        return tileY === b.tileY && tileX >= b.tileX && tileX < b.tileX + b.length;
      } else {
        return tileX === b.tileX && tileY >= b.tileY && tileY < b.tileY + b.length;
      }
    });

    return bridge ? bridge.isOpen : true;
  }

  render(ctx, camera) {
    this.bridges.forEach(b => b.render(ctx, camera));

    // Render floating toast alert if player bumped into closed bridge
    if (this.activeNotification) {
      const screenX = this.activeNotification.x - camera.x;
      const screenY = this.activeNotification.y - camera.y;

      ctx.save();
      ctx.fillStyle = 'rgba(185, 28, 28, 0.95)';
      ctx.fillRect(screenX - 90, screenY - 24, 180, 26);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.strokeRect(screenX - 90, screenY - 24, 180, 26);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px "Sarabun", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.activeNotification.text, screenX, screenY - 7);
      ctx.restore();
    }
  }
}
