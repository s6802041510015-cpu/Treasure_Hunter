/**
 * TileMap.js - Tile Map Engine & Island Generator
 * Handles 2D tile matrix, solid collisions, and tile rendering
 */

import { CONFIG } from './config.js';
import { tileRenderer } from './tiles.js';
import { assets } from './assets.js';

export class TileMap {
  constructor(width = CONFIG.MAP_WIDTH, height = CONFIG.MAP_HEIGHT) {
    this.width = width;
    this.height = height;
    this.tileSize = CONFIG.TILE_SIZE;
    
    // Base tile layer matrix
    this.grid = Array.from({ length: this.height }, () => new Array(this.width).fill(CONFIG.TILES.WATER));
    
    // Decorative overlay layer matrix
    this.decorLayer = Array.from({ length: this.height }, () => new Array(this.width).fill(null));
  }

  isSolid(tileX, tileY) {
    if (tileX < 0 || tileY < 0 || tileX >= this.width || tileY >= this.height) {
      return true; // Outside map bounds is solid
    }
    const tileId = this.grid[tileY][tileX];

    // Check if tile is a bridge tile that is currently closed
    if (this.bridgeManager) {
      if (tileId === CONFIG.TILES.WOODEN_BRIDGE || tileId === CONFIG.TILES.STONE_BRIDGE) {
        if (!this.bridgeManager.isBridgeOpenAt(tileX, tileY)) {
          return true; // Closed bridge is solid!
        }
      }
    }

    return CONFIG.SOLID_TILES.has(tileId);
  }

  getTileAt(tileX, tileY) {
    if (tileX < 0 || tileY < 0 || tileX >= this.width || tileY >= this.height) {
      return CONFIG.TILES.DEEP_WATER;
    }
    return this.grid[tileY][tileX];
  }

  render(ctx, camera) {
    const ts = this.tileSize;
    
    // Calculate visible tile range
    const startCol = Math.max(0, Math.floor(camera.x / ts));
    const endCol = Math.min(this.width - 1, Math.ceil((camera.x + camera.viewportWidth) / ts));
    const startRow = Math.max(0, Math.floor(camera.y / ts));
    const endRow = Math.min(this.height - 1, Math.ceil((camera.y + camera.viewportHeight) / ts));

    const { TILES } = CONFIG;

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        const tileId = this.grid[row][col];
        const screenX = Math.round(col * ts - camera.x);
        const screenY = Math.round(row * ts - camera.y);

        let canvasAsset = tileRenderer.getTileCanvas(tileId);

        if (canvasAsset) {
          ctx.drawImage(canvasAsset, screenX, screenY, ts, ts);
        }

        // Render ambient animations (water shimmer, tree sway, lava pulse)
        tileRenderer.renderTileAnimationOverlay(ctx, tileId, screenX, screenY, ts);

        // Render decorative overlay if present (e.g. flowers)
        const decorId = this.decorLayer[row][col];
        if (decorId === TILES.FLOWER_GRASS) {
          ctx.drawImage(assets.getTileCanvas('flower_grass'), screenX, screenY, ts, ts);
        }
      }
    }
  }
}
