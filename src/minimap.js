/**
 * Minimap.js - Top-Right Mini Map UI Component
 * Renders scaled overview of the 5 Islands, player location marker, and island labels.
 */

import { CONFIG } from './config.js';
import { inventoryEngine } from './inventory.js';
import { chestManager } from './chest.js';

export class Minimap {
  constructor(tileMap) {
    this.tileMap = tileMap;
    this.width = 140;  // Minimap pixel width
    this.height = 140; // Minimap pixel height
    this.padding = 12;

    // Offscreen canvas for pre-rendered minimap terrain
    this.terrainCanvas = document.createElement('canvas');
    this.terrainCanvas.width = CONFIG.MAP_WIDTH;
    this.terrainCanvas.height = CONFIG.MAP_HEIGHT;
    this.renderStaticTerrain();

    this.pulseTime = 0;
  }

  renderStaticTerrain() {
    const ctx = this.terrainCanvas.getContext('2d');
    const { TILES } = CONFIG;

    for (let y = 0; y < CONFIG.MAP_HEIGHT; y++) {
      for (let x = 0; x < CONFIG.MAP_WIDTH; x++) {
        const tile = this.tileMap.getTileAt(x, y);

        switch (tile) {
          case TILES.GRASS:
            ctx.fillStyle = '#22c55e';
            break;
          case TILES.SAND:
            ctx.fillStyle = '#fde047';
            break;
          case TILES.WATER:
            ctx.fillStyle = '#2563eb';
            break;
          case TILES.DEEP_WATER:
            ctx.fillStyle = '#1e3a8a';
            break;
          case TILES.DIRT_PATH:
            ctx.fillStyle = '#b45309';
            break;
          case TILES.WOODEN_BRIDGE:
          case TILES.STONE_BRIDGE:
            ctx.fillStyle = '#f97316';
            break;
          case TILES.VOLCANIC_SOIL:
            ctx.fillStyle = '#451a03';
            break;
          case TILES.LAVA:
            ctx.fillStyle = '#ef4444';
            break;
          case TILES.TEMPLE_STONE:
            ctx.fillStyle = '#94a3b8';
            break;
          case TILES.CAVE_WALL:
            ctx.fillStyle = '#1e293b';
            break;
          case TILES.CAVE_FLOOR:
            ctx.fillStyle = '#64748b';
            break;
          case TILES.CRYSTAL:
            ctx.fillStyle = '#38bdf8';
            break;
          default:
            ctx.fillStyle = '#1e3a8a';
        }

        ctx.fillRect(x, y, 1, 1);
      }
    }
  }

  update(dt) {
    this.pulseTime += dt * 5;
  }

  render(ctx, viewportWidth, player, currentIslandName = '') {
    const ts = CONFIG.TILE_SIZE;
    const miniX = viewportWidth - this.width - this.padding;
    const miniY = this.padding;

    ctx.save();

    // Minimap Outer Frame Box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(miniX - 4, miniY - 4, this.width + 8, this.height + 24);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(miniX - 4, miniY - 4, this.width + 8, this.height + 24);

    // Render Pre-rendered Terrain Map
    ctx.drawImage(
      this.terrainCanvas,
      0, 0, CONFIG.MAP_WIDTH, CONFIG.MAP_HEIGHT,
      miniX, miniY, this.width, this.height
    );

    // Player Marker on Minimap
    const playerTileX = player.x / ts;
    const playerTileY = player.y / ts;

    // Render Chest Markers if Compass active
    if (inventoryEngine.compassActive) {
      chestManager.chests.forEach(c => {
        if (!c.isOpen) {
          const cx = miniX + (c.tileX / CONFIG.MAP_WIDTH) * this.width;
          const cy = miniY + (c.tileY / CONFIG.MAP_HEIGHT) * this.height;

          ctx.fillStyle = '#f59e0b';
          ctx.beginPath();
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    const playerMiniX = miniX + (playerTileX / CONFIG.MAP_WIDTH) * this.width;
    const playerMiniY = miniY + (playerTileY / CONFIG.MAP_HEIGHT) * this.height;

    // Pulsing Red/Yellow Dot
    const pulseRadius = 3 + Math.sin(this.pulseTime) * 1.5;

    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(playerMiniX, playerMiniY, pulseRadius + 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(playerMiniX, playerMiniY, pulseRadius, 0, Math.PI * 2);
    ctx.fill();

    // Header Label below Minimap
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 10px "Sarabun", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('🗺️ แผนที่โลก 2D', miniX + this.width / 2, miniY + this.height + 15);

    ctx.restore();
  }
}
