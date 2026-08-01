/**
 * Terrain.js - Detailed 5-Island World Map Generator
 * Generates Island 1 (Beginner), Island 2 (Forest), Island 3 (Volcano),
 * Island 4 (Temple), Island 5 (Hidden Cave) and decorative props.
 */

import { CONFIG } from './config.js';

export class TerrainGenerator {
  static generateWorld(grid, decorLayer) {
    const { TILES, ISLANDS } = CONFIG;
    const w = CONFIG.MAP_WIDTH;
    const h = CONFIG.MAP_HEIGHT;

    // 1. Fill base ocean
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (x < 4 || y < 4 || x >= w - 4 || y >= h - 4) {
          grid[y][x] = TILES.DEEP_WATER;
        } else {
          grid[y][x] = TILES.WATER;
        }
      }
    }

    // Helper to draw oval islands with sand coasts
    const drawIsland = (centerX, centerY, radiusX, radiusY, groundTile, outerSand = true) => {
      for (let y = centerY - radiusY - 3; y <= centerY + radiusY + 3; y++) {
        for (let x = centerX - radiusX - 3; x <= centerX + radiusX + 3; x++) {
          if (x < 0 || y < 0 || x >= w || y >= h) continue;

          const dx = (x - centerX) / radiusX;
          const dy = (y - centerY) / radiusY;
          const distSq = dx * dx + dy * dy;

          if (distSq <= 0.72) {
            grid[y][x] = groundTile;
          } else if (distSq <= 1.0 && outerSand) {
            grid[y][x] = TILES.SAND;
          }
        }
      }
    };

    // --- Island 1: Beginner Island (Center-West, X: 22, Y: 50) ---
    drawIsland(22, 50, 15, 14, TILES.GRASS);
    // Crossroads Dirt Paths on Island 1
    for (let x = 12; x <= 32; x++) grid[50][x] = TILES.DIRT_PATH;
    for (let y = 40; y <= 60; y++) grid[y][22] = TILES.DIRT_PATH;
    // Circular Plaza
    for (let y = 48; y <= 52; y++) {
      for (let x = 20; x <= 24; x++) {
        grid[y][x] = TILES.DIRT_PATH;
      }
    }

    // --- Island 2: Forest Island (North-East, X: 75, Y: 24) ---
    drawIsland(75, 24, 16, 14, TILES.GRASS);
    // Inner dense forest path
    for (let x = 65; x <= 85; x++) grid[24][x] = TILES.DIRT_PATH;
    for (let y = 14; y <= 34; y++) grid[y][75] = TILES.DIRT_PATH;
    // Small Forest River
    for (let y = 18; y <= 30; y++) grid[y][70] = TILES.WATER;

    // --- Island 3: Volcano Island (South-West, X: 24, Y: 80) ---
    drawIsland(24, 80, 16, 12, TILES.VOLCANIC_SOIL);
    // Volcanic Soil Paths
    for (let x = 12; x <= 35; x++) grid[80][x] = TILES.DIRT_PATH;
    // Central Lava Crater
    for (let y = 77; y <= 83; y++) {
      for (let x = 21; x <= 27; x++) {
        if (Math.hypot(x - 24, y - 80) < 3.2) {
          grid[y][x] = TILES.LAVA;
        }
      }
    }

    // --- Island 4: Temple Island (South-East, X: 78, Y: 78) ---
    drawIsland(78, 78, 16, 14, TILES.TEMPLE_STONE);
    // Temple Stone Floor Courtyard
    for (let y = 68; y <= 84; y++) {
      for (let x = 70; x <= 86; x++) {
        grid[y][x] = TILES.TEMPLE_STONE;
      }
    }

    // --- Island 5: Hidden Cave Island (North-West / Center, X: 50, Y: 25) ---
    drawIsland(50, 25, 12, 10, TILES.CAVE_WALL);
    // Underground Cave Floor Core
    for (let y = 20; y <= 30; y++) {
      for (let x = 44; x <= 56; x++) {
        if (Math.hypot(x - 50, y - 25) < 6.5) {
          grid[y][x] = TILES.CAVE_FLOOR;
        }
      }
    }
    // Crystal Lake inside cave
    for (let y = 24; y <= 26; y++) {
      for (let x = 48; x <= 52; x++) {
        grid[y][x] = TILES.WATER;
      }
    }

    // --- Connecting Bridges & Walkable Paths on World Map ---
    // 1. Island 1 -> Center Hidden Cave Island (Wooden Bridge & Connecting Paths)
    for (let x = 33; x <= 50; x++) grid[35][x] = TILES.WOODEN_BRIDGE;
    for (let y = 35; y <= 50; y++) grid[y][33] = TILES.DIRT_PATH;
    // Cave Island Land Connecting Path
    for (let y = 20; y <= 36; y++) grid[y][50] = TILES.DIRT_PATH;
    for (let x = 44; x <= 56; x++) grid[25][x] = TILES.DIRT_PATH;

    // 2. Hidden Cave Island -> Island 2 Forest Island (Wooden Bridge & Path)
    for (let x = 54; x <= 68; x++) grid[25][x] = TILES.WOODEN_BRIDGE;
    for (let x = 68; x <= 75; x++) grid[25][x] = TILES.DIRT_PATH;

    // 3. Hidden Cave Island -> Island 4 Temple Island (Stone Bridge & Path)
    for (let y = 37; y <= 78; y++) grid[y][50] = TILES.STONE_BRIDGE;
    for (let x = 50; x <= 78; x++) grid[78][x] = TILES.STONE_BRIDGE;

    // 4. Island 1 -> Island 3 Volcano Island (Wooden Bridge & Path)
    for (let y = 61; y <= 76; y++) grid[y][22] = TILES.WOODEN_BRIDGE;
    for (let y = 76; y <= 80; y++) grid[y][22] = TILES.DIRT_PATH;
    for (let x = 22; x <= 24; x++) grid[80][x] = TILES.DIRT_PATH;

    // --- Add Decorative Props across Islands ---
    // Island 1 Decorations: Trees, Flowers, Campfire, Signs, Fences
    grid[47][22] = TILES.CAMPFIRE;
    grid[49][19] = TILES.SIGN;
    grid[51][28] = TILES.SIGN;

    // Fences near spawn
    for (let x = 16; x <= 20; x++) {
      grid[45][x] = TILES.FENCE;
      grid[55][x] = TILES.FENCE;
    }

    // Trees and Rocks around Island 1
    const addRingObjects = (centerX, centerY, radius, tileType, count) => {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const ox = Math.round(centerX + Math.cos(angle) * radius);
        const oy = Math.round(centerY + Math.sin(angle) * radius);
        if (
          grid[oy] && grid[oy][ox] &&
          grid[oy][ox] !== TILES.DIRT_PATH &&
          grid[oy][ox] !== TILES.WOODEN_BRIDGE &&
          grid[oy][ox] !== TILES.STONE_BRIDGE
        ) {
          grid[oy][ox] = tileType;
        }
      }
    };

    addRingObjects(22, 50, 11, TILES.TREE, 20);
    addRingObjects(22, 50, 8, TILES.ROCK, 10);

    // Flowers on Island 1
    for (let y = 38; y <= 62; y++) {
      for (let x = 12; x <= 34; x++) {
        if (grid[y][x] === TILES.GRASS && (x * 3 + y * 7) % 5 === 0) {
          decorLayer[y][x] = TILES.FLOWER_GRASS;
        }
      }
    }

    // Island 2 Forest: Dense Trees, Bushes
    addRingObjects(75, 24, 12, TILES.TREE, 28);
    addRingObjects(75, 24, 7, TILES.BUSH, 14);
    grid[23][76] = TILES.SIGN;

    // Island 3 Volcano: Dark Rocks, Campfire
    addRingObjects(24, 80, 12, TILES.ROCK, 24);
    grid[76][24] = TILES.CAMPFIRE;
    grid[78][18] = TILES.SIGN;

    // Island 4 Temple: Ancient Statues, Pillars
    grid[74][74] = TILES.STATUE;
    grid[74][82] = TILES.STATUE;
    grid[82][74] = TILES.STATUE;
    grid[82][82] = TILES.STATUE;
    grid[77][72] = TILES.SIGN;

    // Island 5 Hidden Cave: Crystals
    grid[22][48] = TILES.CRYSTAL;
    grid[22][52] = TILES.CRYSTAL;
    grid[28][48] = TILES.CRYSTAL;
    grid[28][52] = TILES.CRYSTAL;
    grid[21][50] = TILES.SIGN;
  }

  static getIslandNameAt(tileX, tileY) {
    const { ISLANDS } = CONFIG;
    // Island 1: Beginner
    if (Math.hypot(tileX - 22, tileY - 50) < 16) return ISLANDS.BEGINNER;
    // Island 2: Forest
    if (Math.hypot(tileX - 75, tileY - 24) < 17) return ISLANDS.FOREST;
    // Island 3: Volcano
    if (Math.hypot(tileX - 24, tileY - 80) < 17) return ISLANDS.VOLCANO;
    // Island 4: Temple
    if (Math.hypot(tileX - 78, tileY - 78) < 17) return ISLANDS.TEMPLE;
    // Island 5: Cave
    if (Math.hypot(tileX - 50, tileY - 25) < 13) return ISLANDS.CAVE;

    return "🌊 มหาสมุทร (Ocean)";
  }
}
