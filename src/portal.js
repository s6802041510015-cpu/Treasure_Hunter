/**
 * Portal.js - Mystic Portal Gates System
 * Renders animated glowing portal gates across the world map.
 * Locked portals show "ยังไม่สามารถใช้งานได้" on proximity.
 */

import { CONFIG } from './config.js';
import { soundEngine } from './audio.js';

export class PortalGate {
  constructor({ id, tileX, tileY, destinationName = '', isLocked = true }) {
    this.id = id;
    this.tileX = tileX;
    this.tileY = tileY;
    this.destinationName = destinationName;
    this.isLocked = isLocked;
    this.animTime = Math.random() * 10;
  }

  getBounds() {
    const ts = CONFIG.TILE_SIZE;
    return {
      x: this.tileX * ts,
      y: this.tileY * ts,
      width: ts * 2,
      height: ts * 2
    };
  }

  update(dt) {
    this.animTime += dt;
  }

  checkProximity(playerBox) {
    const b = this.getBounds();
    return (
      playerBox.x < b.x + b.width + 12 &&
      playerBox.x + playerBox.width > b.x - 12 &&
      playerBox.y < b.y + b.height + 12 &&
      playerBox.y + playerBox.height > b.y - 12
    );
  }

  render(ctx, camera) {
    const ts = CONFIG.TILE_SIZE;
    const screenX = this.tileX * ts - camera.x;
    const screenY = this.tileY * ts - camera.y;

    ctx.save();

    // Portal Outer Arch Stone Pillars
    ctx.fillStyle = '#475569';
    ctx.fillRect(screenX, screenY + ts, 10, ts);
    ctx.fillRect(screenX + ts * 2 - 10, screenY + ts, 10, ts);
    ctx.fillRect(screenX, screenY, ts * 2, 10);

    // Portal Inner Energy Swirl
    const swirlRadius = ts * 0.75;
    const centerX = screenX + ts;
    const centerY = screenY + ts;

    const energyGrad = ctx.createRadialGradient(
      centerX, centerY, 2,
      centerX, centerY, swirlRadius
    );

    if (this.isLocked) {
      energyGrad.addColorStop(0, 'rgba(239, 68, 68, 0.8)');
      energyGrad.addColorStop(0.6, 'rgba(185, 28, 28, 0.5)');
      energyGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
    } else {
      energyGrad.addColorStop(0, 'rgba(56, 189, 248, 0.9)');
      energyGrad.addColorStop(0.6, 'rgba(14, 165, 233, 0.5)');
      energyGrad.addColorStop(1, 'rgba(3, 105, 161, 0)');
    }

    ctx.fillStyle = energyGrad;
    ctx.beginPath();
    ctx.arc(centerX, centerY, swirlRadius, 0, Math.PI * 2);
    ctx.fill();

    // Animated Particles
    for (let i = 0; i < 6; i++) {
      const angle = this.animTime * 3 + i * (Math.PI / 3);
      const r = swirlRadius * 0.6;
      const px = centerX + Math.cos(angle) * r;
      const py = centerY + Math.sin(angle) * r;

      ctx.fillStyle = this.isLocked ? '#fca5a5' : '#bae6fd';
      ctx.beginPath();
      ctx.arc(px, py, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Portal Name Banner
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(centerX - 60, screenY - 22, 120, 20);
    ctx.strokeStyle = this.isLocked ? '#f87171' : '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(centerX - 60, screenY - 22, 120, 20);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 11px "Sarabun", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`🌀 ${this.destinationName}`, centerX, screenY - 8);

    ctx.restore();
  }
}

export class PortalManager {
  constructor() {
    this.portals = [];
    this.activeNotification = null;
    this.notificationTimer = 0;
  }

  addPortal(config) {
    const portal = new PortalGate(config);
    this.portals.push(portal);
    return portal;
  }

  unlockPortal(portalId) {
    const portal = this.portals.find(p => p.id === portalId);
    if (portal) {
      portal.isLocked = false;
    }
  }

  update(dt, player) {
    this.portals.forEach(portal => portal.update(dt));

    if (this.notificationTimer > 0) {
      this.notificationTimer -= dt;
      if (this.notificationTimer <= 0) {
        this.activeNotification = null;
      }
    }

    const playerBox = player.getBounds();
    this.portals.forEach(portal => {
      if (portal.checkProximity(playerBox)) {
        this.activeNotification = {
          text: `🌀 ${portal.destinationName}: ${CONFIG.TEXT.PORTAL_LOCKED}`,
          x: player.x,
          y: player.y - 32
        };
        this.notificationTimer = 1.0;
      }
    });
  }

  render(ctx, camera) {
    this.portals.forEach(p => p.render(ctx, camera));

    // Render portal interaction notification toast
    if (this.activeNotification) {
      const screenX = this.activeNotification.x - camera.x;
      const screenY = this.activeNotification.y - camera.y;

      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
      ctx.fillRect(screenX - 110, screenY - 26, 220, 26);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2;
      ctx.strokeRect(screenX - 110, screenY - 26, 220, 26);

      ctx.fillStyle = '#fde047';
      ctx.font = 'bold 12px "Sarabun", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(this.activeNotification.text, screenX, screenY - 8);
      ctx.restore();
    }
  }
}
