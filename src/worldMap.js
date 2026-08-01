/**
 * WorldMap.js - Master World Map System Manager
 * Orchestrates Terrain, Bridges, Portals, Weather, Day/Night Lighting, Minimap, and HUD.
 */

import { CONFIG } from './config.js';
import { TileMap } from './tilemap.js';
import { TerrainGenerator } from './terrain.js';
import { BridgeManager } from './bridge.js';
import { PortalManager } from './portal.js';
import { DayNightCycle } from './dayNight.js';
import { WeatherEngine } from './weather.js';
import { Minimap } from './minimap.js';
import { tileRenderer } from './tiles.js';

import { coinEngine } from './coin.js';
import { badgeManager } from './badges.js';
import { questManager } from './quest.js';
import { inventoryEngine } from './inventory.js';
import { bridgeUnlockEngine } from './bridgeUnlock.js';

export class WorldMap {
  constructor() {
    this.tileMap = new TileMap(CONFIG.MAP_WIDTH, CONFIG.MAP_HEIGHT);
    this.bridgeManager = new BridgeManager();
    this.tileMap.bridgeManager = this.bridgeManager;
    this.portalManager = new PortalManager();
    this.dayNight = new DayNightCycle(240);
    this.weather = new WeatherEngine();
    this.minimap = new Minimap(this.tileMap);

    this.initMapAndEntities();
    bridgeUnlockEngine.setWorldMap(this);
  }

  initMapAndEntities() {
    // 1. Generate 5 Islands & Props
    TerrainGenerator.generateWorld(this.tileMap.grid, this.tileMap.decorLayer);
    this.minimap.renderStaticTerrain();

    // 2. Setup Bridges
    // Bridge 1: Island 1 -> Cave Island (CLOSED by default until unlocked)
    this.bridgeManager.addBridge({
      id: 'bridge_cave_closed',
      tileX: 33, tileY: 35, length: 18,
      direction: 'horizontal', type: 'wooden', isOpen: false,
      label: 'สะพานเกาะถ้ำลับ'
    });

    // Bridge 2: Cave Island -> Forest Island (CLOSED)
    this.bridgeManager.addBridge({
      id: 'bridge_forest_closed',
      tileX: 54, tileY: 25, length: 15,
      direction: 'horizontal', type: 'wooden', isOpen: false,
      label: 'สะพานเกาะป่าไม้'
    });

    // Bridge 3: Cave Island -> Temple Island (CLOSED)
    this.bridgeManager.addBridge({
      id: 'bridge_temple_closed',
      tileX: 50, tileY: 37, length: 36,
      direction: 'vertical', type: 'stone', isOpen: false,
      label: 'สะพานวิหารโบราณ'
    });

    // Bridge 4: Island 1 -> Volcano Island (CLOSED)
    this.bridgeManager.addBridge({
      id: 'bridge_volcano_closed',
      tileX: 22, tileY: 61, length: 16,
      direction: 'vertical', type: 'wooden', isOpen: false,
      label: 'สะพานเกาะภูเขาไฟ'
    });

    // 3. Setup Portals
    this.portalManager.addPortal({
      id: 'portal_cave',
      tileX: 49, tileY: 20,
      destinationName: 'ประตูมิติถ้ำลับ',
      isLocked: true
    });

    this.portalManager.addPortal({
      id: 'portal_temple',
      tileX: 77, tileY: 71,
      destinationName: 'ซุ้มประตูวิหารโบราณ',
      isLocked: true
    });

    this.portalManager.addPortal({
      id: 'portal_volcano',
      tileX: 23, tileY: 75,
      destinationName: 'ประตูเพลิงภูเขาไฟ',
      isLocked: true
    });
  }

  getSpawnPoint() {
    const ts = CONFIG.TILE_SIZE;
    // Spawn at center of Island 1 (Beginner Island Plaza)
    return {
      x: 22 * ts,
      y: 50 * ts
    };
  }

  update(dt, player) {
    tileRenderer.update(dt);
    this.dayNight.update(dt);
    this.weather.update(dt);
    this.minimap.update(dt);

    this.bridgeManager.update(dt, player);
    this.portalManager.update(dt, player);
  }

  getCurrentIsland(player) {
    const ts = CONFIG.TILE_SIZE;
    const tileX = Math.floor(player.x / ts);
    const tileY = Math.floor(player.y / ts);
    return TerrainGenerator.getIslandNameAt(tileX, tileY);
  }

  getLightSources() {
    const ts = CONFIG.TILE_SIZE;
    return [
      // Island 1 Campfire
      { x: 22 * ts + 16, y: 47 * ts + 16, radius: 110 },
      // Volcano Campfire
      { x: 24 * ts + 16, y: 76 * ts + 16, radius: 130 },
      // Cave Crystals
      { x: 48 * ts + 16, y: 22 * ts + 16, radius: 90 },
      { x: 52 * ts + 16, y: 22 * ts + 16, radius: 90 },
      // Portals
      { x: 50 * ts, y: 21 * ts, radius: 100 },
      { x: 78 * ts, y: 72 * ts, radius: 100 },
      { x: 24 * ts, y: 76 * ts, radius: 100 }
    ];
  }

  render(ctx, camera, player, viewportWidth, viewportHeight) {
    // 1. Render Base TileMap Ground
    this.tileMap.render(ctx, camera);

    // 2. Render Bridges
    this.bridgeManager.render(ctx, camera);

    // 3. Render Portals
    this.portalManager.render(ctx, camera);

    // 4. Render Day/Night Lighting Overlay with Campfire Light Cutouts
    const lights = this.getLightSources();
    // Add player light source
    lights.push({ x: player.x + 16, y: player.y + 16, radius: 75 });
    this.dayNight.renderOverlay(ctx, viewportWidth, viewportHeight, lights, camera);

    // 5. Render Weather Overlay (Rain / Cloud Shadows)
    this.weather.render(ctx, viewportWidth, viewportHeight);

    // 6. Render Minimap (Top Right)
    const currentIsland = this.getCurrentIsland(player);
    this.minimap.render(ctx, viewportWidth, player, currentIsland);

    // 7. Render In-Game HUD (Top-Left & Bottom-Left)
    this.renderHUD(ctx, player, currentIsland);
  }

  renderHUD(ctx, player, currentIsland) {
    const ts = CONFIG.TILE_SIZE;
    const tileX = Math.floor(player.x / ts);
    const tileY = Math.floor(player.y / ts);

    ctx.save();

    // --- Top-Left Panel: Location, Clock, Weather ---
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(12, 12, 310, 82);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 2;
    ctx.strokeRect(12, 12, 310, 82);

    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 14px "Sarabun", sans-serif';
    ctx.fillText(`${currentIsland}`, 22, 34);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '12px "Sarabun", monospace';
    ctx.fillText(`📍 ตำแหน่งพิกัด (Tile): X: ${tileX}, Y: ${tileY}`, 22, 54);
    ctx.fillText(`🕒 ${this.dayNight.getFormattedTime()} (${this.dayNight.getTimeOfDayName()})`, 22, 70);
    ctx.fillText(`${this.weather.getWeatherName()}`, 22, 86);

    // --- Bottom-Left Panel: Quest, Coins, Badges & Inventory Shortcut ---
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(12, CONFIG.VIEWPORT_HEIGHT - 100, 310, 88);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(12, CONFIG.VIEWPORT_HEIGHT - 100, 310, 88);

    const activeQuest = questManager.getActiveQuest();
    const questText = activeQuest ? `${activeQuest.title}` : 'ไม่มีภารกิจ';

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 12px "Sarabun", sans-serif';
    ctx.fillText(`📜 ภารกิจหลัก: ${questText}`, 22, CONFIG.VIEWPORT_HEIGHT - 80);

    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 13px "Sarabun", sans-serif';
    ctx.fillText(`🪙 เหรียญทอง: ${coinEngine.getCoins()} เหรียญ`, 22, CONFIG.VIEWPORT_HEIGHT - 60);

    const unlockedCount = badgeManager.getUnlockedList().filter(b => b.unlocked).length;
    ctx.fillStyle = '#38bdf8';
    ctx.font = '12px "Sarabun", sans-serif';
    ctx.fillText(`🏆 ตราประทับ: ${unlockedCount}/5 | 🎒 สัมภาระ [I] | 📊 แดชบอร์ด [B]`, 22, CONFIG.VIEWPORT_HEIGHT - 40);

    ctx.restore();
  }
}
