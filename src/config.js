/**
 * Config.js - Game Configuration and Constants
 */

export const CONFIG = {
  TILE_SIZE: 32,
  MAP_WIDTH: 100, // 100 tiles wide
  MAP_HEIGHT: 100, // 100 tiles high
  
  // Display settings
  VIEWPORT_WIDTH: 960,
  VIEWPORT_HEIGHT: 640,
  ASPECT_RATIO: 16 / 9,
  
  // Player settings
  PLAYER_SPEED: 160, // Pixels per second
  PLAYER_WIDTH: 32,
  PLAYER_HEIGHT: 32,
  
  // Camera settings
  CAMERA_LERP: 0.12, // Smooth camera movement factor
  
  // Tile ID definitions
  TILES: {
    DEEP_WATER: 0,
    WATER: 1,
    SAND: 2,
    GRASS: 3,
    DIRT_PATH: 4,
    WOODEN_BRIDGE: 5,
    TREE: 6,
    ROCK: 7,
    FLOWER_GRASS: 8,
    VOLCANIC_SOIL: 9,
    TEMPLE_STONE: 10,
    CAVE_WALL: 11,
    LAVA: 12,
    STONE_BRIDGE: 13,
    CAVE_FLOOR: 14,
    CRYSTAL: 15,
    BUSH: 16,
    FENCE: 17,
    STATUE: 18,
    CAMPFIRE: 19,
    SIGN: 20,
  },
  
  // Solid tile IDs for collision checks
  SOLID_TILES: new Set([0, 1, 6, 7, 11, 12, 15, 17, 18]),
  
  // Island Names
  ISLANDS: {
    BEGINNER: "🏝️ เกาะเริ่มต้น (Beginner Island)",
    FOREST: "🌲 เกาะป่าไม้ (Forest Island)",
    VOLCANO: "🌋 เกาะภูเขาไฟ (Volcano Island)",
    TEMPLE: "🏛️ เกาะวิหารโบราณ (Temple Island)",
    CAVE: "🔮 ถ้ำลับใต้ดิน (Hidden Cave)"
  },

  // UI Thai Strings
  TEXT: {
    GAME_TITLE: "Treasure Hunter - โลกผจญภัยสำรวจแมพ",
    DEBUG_TITLE: "โหมดตรวจสอบระบบ (กด F3 เพื่อปิด)",
    DEBUG_OFF_HINT: "กด F3 เพื่อเปิดโหมดตรวจสอบระบบ (Debug Mode)",
    CONTROLS_HINT: "การควบคุม: ปุ่ม WASD / Arrow Keys เดินสำรวจโลก",
    BRIDGE_CLOSED: "สะพานนี้ยังไม่เปิด",
    PORTAL_LOCKED: "ยังไม่สามารถใช้งานได้"
  }
};
