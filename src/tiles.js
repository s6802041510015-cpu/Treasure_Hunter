/**
 * Tiles.js - Tile Engine & Surface Definitions
 * Defines tile properties, animations, and procedural textures for all world terrain.
 */

import { CONFIG } from './config.js';
import { assets } from './assets.js';

export const TILE_TYPES = {
  DEEP_WATER: { id: CONFIG.TILES.DEEP_WATER, name: 'Deep Water', solid: true, surface: 'water' },
  WATER: { id: CONFIG.TILES.WATER, name: 'Water', solid: true, surface: 'water' },
  SAND: { id: CONFIG.TILES.SAND, name: 'Sand', solid: false, surface: 'sand' },
  GRASS: { id: CONFIG.TILES.GRASS, name: 'Grass', solid: false, surface: 'grass' },
  DIRT_PATH: { id: CONFIG.TILES.DIRT_PATH, name: 'Dirt Path', solid: false, surface: 'dirt' },
  WOODEN_BRIDGE: { id: CONFIG.TILES.WOODEN_BRIDGE, name: 'Wooden Bridge', solid: false, surface: 'bridge' },
  STONE_BRIDGE: { id: CONFIG.TILES.STONE_BRIDGE, name: 'Stone Bridge', solid: false, surface: 'stone' },
  TREE: { id: CONFIG.TILES.TREE, name: 'Tree', solid: true, surface: 'wood' },
  ROCK: { id: CONFIG.TILES.ROCK, name: 'Rock', solid: true, surface: 'stone' },
  FLOWER_GRASS: { id: CONFIG.TILES.FLOWER_GRASS, name: 'Flower Grass', solid: false, surface: 'grass' },
  VOLCANIC_SOIL: { id: CONFIG.TILES.VOLCANIC_SOIL, name: 'Volcanic Soil', solid: false, surface: 'stone' },
  TEMPLE_STONE: { id: CONFIG.TILES.TEMPLE_STONE, name: 'Temple Stone Floor', solid: false, surface: 'stone' },
  CAVE_WALL: { id: CONFIG.TILES.CAVE_WALL, name: 'Cave Wall', solid: true, surface: 'stone' },
  CAVE_FLOOR: { id: CONFIG.TILES.CAVE_FLOOR, name: 'Cave Floor', solid: false, surface: 'stone' },
  LAVA: { id: CONFIG.TILES.LAVA, name: 'Lava', solid: true, surface: 'lava' },
  CRYSTAL: { id: CONFIG.TILES.CRYSTAL, name: 'Glow Crystal', solid: true, surface: 'crystal' },
  BUSH: { id: CONFIG.TILES.BUSH, name: 'Bush', solid: false, surface: 'grass' },
  FENCE: { id: CONFIG.TILES.FENCE, name: 'Fence', solid: true, surface: 'wood' },
  STATUE: { id: CONFIG.TILES.STATUE, name: 'Ancient Statue', solid: true, surface: 'stone' },
  CAMPFIRE: { id: CONFIG.TILES.CAMPFIRE, name: 'Campfire', solid: false, surface: 'dirt' },
  SIGN: { id: CONFIG.TILES.SIGN, name: 'Wooden Sign', solid: true, surface: 'wood' },
};

export class TileRenderer {
  constructor() {
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
  }

  getTileCanvas(tileId) {
    const { TILES } = CONFIG;
    switch (tileId) {
      case TILES.DEEP_WATER: return assets.getTileCanvas('deep_water');
      case TILES.WATER: return assets.getTileCanvas('water');
      case TILES.SAND: return assets.getTileCanvas('sand');
      case TILES.GRASS: return assets.getTileCanvas('grass');
      case TILES.DIRT_PATH: return assets.getTileCanvas('dirt_path');
      case TILES.WOODEN_BRIDGE: return assets.getTileCanvas('bridge');
      case TILES.STONE_BRIDGE: return assets.getTileCanvas('stone_bridge') || assets.getTileCanvas('temple_stone');
      case TILES.TREE: return assets.getTileCanvas('tree');
      case TILES.ROCK: return assets.getTileCanvas('rock');
      case TILES.VOLCANIC_SOIL: return assets.getTileCanvas('volcanic_soil');
      case TILES.LAVA: return assets.getTileCanvas('lava');
      case TILES.TEMPLE_STONE: return assets.getTileCanvas('temple_stone');
      case TILES.CAVE_WALL: return assets.getTileCanvas('cave_wall');
      case TILES.CAVE_FLOOR: return assets.getTileCanvas('cave_floor') || assets.getTileCanvas('dirt_path');
      case TILES.CRYSTAL: return assets.getTileCanvas('crystal') || assets.getTileCanvas('rock');
      default: return assets.getTileCanvas('grass');
    }
  }

  // Draw dynamic procedural animations over animated tiles (Water shimmer, Lava bubble, Flower sway)
  renderTileAnimationOverlay(ctx, tileId, screenX, screenY, ts) {
    const { TILES } = CONFIG;
    const time = this.animTime;

    if (tileId === TILES.WATER || tileId === TILES.DEEP_WATER) {
      // Water Shimmer Animation
      const waveOffset = Math.sin(time * 3 + screenX * 0.05 + screenY * 0.05) * 3;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(screenX + 4 + waveOffset, screenY + 8, 12, 2);
      ctx.fillRect(screenX + 16 - waveOffset, screenY + 22, 10, 2);
    } else if (tileId === TILES.LAVA) {
      // Lava Pulse & Glowing Bubbles
      const pulse = (Math.sin(time * 4 + screenX) + 1) * 0.5;
      ctx.fillStyle = `rgba(250, 204, 21, ${0.2 + pulse * 0.4})`;
      ctx.beginPath();
      ctx.arc(screenX + 12 + Math.cos(time * 2) * 4, screenY + 16 + Math.sin(time * 2) * 4, 3 + pulse * 2, 0, Math.PI * 2);
      ctx.fill();
    } else if (tileId === TILES.TREE) {
      // Gentle Tree Sway
      const sway = Math.sin(time * 2 + screenX * 0.1) * 1.5;
      ctx.fillStyle = 'rgba(74, 222, 128, 0.25)';
      ctx.beginPath();
      ctx.arc(screenX + 16 + sway, screenY + 10, 6, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

export const tileRenderer = new TileRenderer();
