/**
 * Renderer.js - Canvas Rendering & Debug Overlay Manager
 */

import { CONFIG } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    
    // Pixel art crisp rendering settings
    this.ctx.imageSmoothingEnabled = false;

    this.debugMode = false;
  }

  toggleDebug() {
    this.debugMode = !this.debugMode;
  }

  clear() {
    this.ctx.fillStyle = '#1c558c'; // Ocean blue background
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
  }

  render(world, camera, collisionEngine, fps) {
    this.clear();

    // 1. Render World & Entities
    world.render(this.ctx, camera);

    // 2. Render Debug Overlay if toggled
    if (this.debugMode) {
      this.renderDebugOverlay(world, camera, collisionEngine, fps);
    } else {
      this.renderMinimalHUD();
    }
  }

  renderMinimalHUD() {
    const ctx = this.ctx;
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
    ctx.fillRect(330, 12, 330, 22);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '11px "Sarabun", "Tahoma", sans-serif';
    ctx.fillText(CONFIG.TEXT.DEBUG_OFF_HINT, 338, 27);
    ctx.restore();
  }

  renderDebugOverlay(world, camera, collisionEngine, fps) {
    const ctx = this.ctx;
    const player = world.player;
    const ts = CONFIG.TILE_SIZE;

    ctx.save();

    // --- A. Render Solid Collision Boxes around player ---
    const bounds = player.getBounds();
    const collidingTiles = collisionEngine.checkTileCollision({
      x: bounds.x - ts * 2,
      y: bounds.y - ts * 2,
      width: bounds.width + ts * 4,
      height: bounds.height + ts * 4
    });

    // Draw Red Tile Colliders
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.8)';
    ctx.lineWidth = 2;
    collidingTiles.forEach(tile => {
      const screenX = Math.round(tile.box.x - camera.x);
      const screenY = Math.round(tile.box.y - camera.y);
      ctx.strokeRect(screenX, screenY, ts, ts);
      ctx.fillStyle = 'rgba(239, 68, 68, 0.2)';
      ctx.fillRect(screenX, screenY, ts, ts);
    });

    // Draw Green Player Collider
    const playerScreenX = Math.round(bounds.x - camera.x);
    const playerScreenY = Math.round(bounds.y - camera.y);
    ctx.strokeStyle = '#22c55e';
    ctx.lineWidth = 2;
    ctx.strokeRect(playerScreenX, playerScreenY, bounds.width, bounds.height);
    ctx.fillStyle = 'rgba(34, 197, 94, 0.3)';
    ctx.fillRect(playerScreenX, playerScreenY, bounds.width, bounds.height);

    // --- B. Debug Info Panel ---
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(10, 10, 340, 150);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1;
    ctx.strokeRect(10, 10, 340, 150);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px "Sarabun", "Tahoma", sans-serif';
    ctx.fillText(CONFIG.TEXT.DEBUG_TITLE, 20, 32);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '12px monospace';

    const tileX = Math.floor(player.x / ts);
    const tileY = Math.floor(player.y / ts);

    const debugLines = [
      `FPS (เฟรมต่อวินาที): ${fps}`,
      `พิกัดผู้เล่น (World X, Y): ${Math.round(player.x)}, ${Math.round(player.y)}`,
      `ตำแหน่งไทล์ (Tile X, Y): ${tileX}, ${tileY}`,
      `พิกัดกล้อง (Camera X, Y): ${Math.round(camera.x)}, ${Math.round(camera.y)}`,
      `ความเร็วผู้เล่น (Velocity): X: ${Math.round(player.vx)}, Y: ${Math.round(player.vy)}`,
      `ทิศทาง: ${player.direction.toUpperCase()} | สถานะ: ${player.state.toUpperCase()}`
    ];

    debugLines.forEach((line, i) => {
      ctx.fillText(line, 20, 54 + i * 16);
    });

    ctx.restore();
  }
}
