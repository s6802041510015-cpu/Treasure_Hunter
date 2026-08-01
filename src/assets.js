/**
 * Assets.js - Asset Loader & Procedural Pixel/Vector Texture Generator
 * Generates rich top-down graphics procedurally on Offscreen Canvas
 * ensuring 100% reliable graphics without missing file dependencies.
 */

import { CONFIG } from './config.js';

export class AssetManager {
  constructor() {
    this.images = {};
    this.canvases = {};
    this.loaded = false;
  }

  async loadAll() {
    // Generate procedural tile map textures & spritesheets
    this.generateProceduralTiles();
    this.generateProceduralPlayerSprite();
    this.loaded = true;
    return true;
  }

  // Helper to generate a tile canvas
  createCanvas(width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  generateProceduralTiles() {
    const ts = CONFIG.TILE_SIZE;
    
    // 1. Grass Tile
    const grassCanvas = this.createCanvas(ts, ts);
    const ctxG = grassCanvas.getContext('2d');
    ctxG.fillStyle = '#48b543';
    ctxG.fillRect(0, 0, ts, ts);
    // Grass blades pattern
    ctxG.fillStyle = '#3ca037';
    ctxG.fillRect(4, 4, 3, 6);
    ctxG.fillRect(18, 12, 3, 6);
    ctxG.fillRect(10, 22, 3, 6);
    ctxG.fillRect(24, 20, 3, 6);
    ctxG.fillStyle = '#5ac755';
    ctxG.fillRect(6, 3, 2, 4);
    ctxG.fillRect(20, 11, 2, 4);
    ctxG.fillRect(12, 21, 2, 4);
    this.canvases['grass'] = grassCanvas;

    // 2. Sand Tile
    const sandCanvas = this.createCanvas(ts, ts);
    const ctxS = sandCanvas.getContext('2d');
    ctxS.fillStyle = '#e8d28a';
    ctxS.fillRect(0, 0, ts, ts);
    ctxS.fillStyle = '#dac075';
    ctxS.fillRect(3, 8, 2, 2);
    ctxS.fillRect(14, 19, 3, 2);
    ctxS.fillRect(25, 6, 2, 3);
    ctxS.fillRect(9, 27, 2, 2);
    this.canvases['sand'] = sandCanvas;

    // 3. Water Tile
    const waterCanvas = this.createCanvas(ts, ts);
    const ctxW = waterCanvas.getContext('2d');
    ctxW.fillStyle = '#2b7cc4';
    ctxW.fillRect(0, 0, ts, ts);
    ctxW.fillStyle = '#3c8ed6';
    ctxW.fillRect(2, 6, 12, 3);
    ctxW.fillRect(16, 20, 10, 3);
    ctxW.fillRect(8, 26, 14, 3);
    this.canvases['water'] = waterCanvas;

    // 4. Deep Water Tile
    const deepWaterCanvas = this.createCanvas(ts, ts);
    const ctxDW = deepWaterCanvas.getContext('2d');
    ctxDW.fillStyle = '#1c558c';
    ctxDW.fillRect(0, 0, ts, ts);
    ctxDW.fillStyle = '#2567a5';
    ctxDW.fillRect(4, 10, 14, 4);
    ctxDW.fillRect(12, 22, 12, 4);
    this.canvases['deep_water'] = deepWaterCanvas;

    // 5. Dirt Path Tile
    const dirtCanvas = this.createCanvas(ts, ts);
    const ctxD = dirtCanvas.getContext('2d');
    ctxD.fillStyle = '#8f6842';
    ctxD.fillRect(0, 0, ts, ts);
    ctxD.fillStyle = '#785533';
    ctxD.fillRect(5, 5, 4, 3);
    ctxD.fillRect(20, 14, 5, 4);
    ctxD.fillRect(10, 24, 3, 3);
    ctxD.fillStyle = '#a1784d';
    ctxD.fillRect(12, 8, 2, 2);
    ctxD.fillRect(24, 22, 2, 2);
    this.canvases['dirt_path'] = dirtCanvas;

    // 6. Wooden Bridge Tile
    const bridgeCanvas = this.createCanvas(ts, ts);
    const ctxB = bridgeCanvas.getContext('2d');
    ctxB.fillStyle = '#7a4e28';
    ctxB.fillRect(0, 0, ts, ts);
    // Plank lines
    ctxB.fillStyle = '#543417';
    ctxB.fillRect(0, 7, ts, 2);
    ctxB.fillRect(0, 15, ts, 2);
    ctxB.fillRect(0, 23, ts, 2);
    ctxB.fillRect(0, 31, ts, 1);
    // Rope rails
    ctxB.fillStyle = '#bfa15f';
    ctxB.fillRect(0, 0, 3, ts);
    ctxB.fillRect(ts - 3, 0, 3, ts);
    this.canvases['bridge'] = bridgeCanvas;

    // 7. Tree Tile (Overlaid on Grass)
    const treeCanvas = this.createCanvas(ts, ts);
    const ctxT = treeCanvas.getContext('2d');
    // Draw base grass
    ctxT.drawImage(grassCanvas, 0, 0);
    // Shadow
    ctxT.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctxT.beginPath();
    ctxT.ellipse(16, 28, 12, 4, 0, 0, Math.PI * 2);
    ctxT.fill();
    // Trunk
    ctxT.fillStyle = '#52341b';
    ctxT.fillRect(13, 18, 6, 11);
    // Canopy layers
    ctxT.fillStyle = '#1e7323';
    ctxT.beginPath();
    ctxT.arc(16, 12, 13, 0, Math.PI * 2);
    ctxT.fill();
    ctxT.fillStyle = '#298c2f';
    ctxT.beginPath();
    ctxT.arc(14, 10, 10, 0, Math.PI * 2);
    ctxT.fill();
    ctxT.fillStyle = '#3fb347';
    ctxT.beginPath();
    ctxT.arc(12, 8, 6, 0, Math.PI * 2);
    ctxT.fill();
    this.canvases['tree'] = treeCanvas;

    // 8. Rock Tile
    const rockCanvas = this.createCanvas(ts, ts);
    const ctxR = rockCanvas.getContext('2d');
    ctxR.drawImage(grassCanvas, 0, 0);
    // Shadow
    ctxR.fillStyle = 'rgba(0, 0, 0, 0.25)';
    ctxR.beginPath();
    ctxR.ellipse(16, 26, 11, 5, 0, 0, Math.PI * 2);
    ctxR.fill();
    // Rock Body
    ctxR.fillStyle = '#6b7280';
    ctxR.beginPath();
    ctxR.ellipse(16, 18, 11, 9, 0, 0, Math.PI * 2);
    ctxR.fill();
    // Highlights & Crevices
    ctxR.fillStyle = '#9ca3af';
    ctxR.beginPath();
    ctxR.ellipse(13, 15, 6, 4, 0, 0, Math.PI * 2);
    ctxR.fill();
    ctxR.fillStyle = '#4b5563';
    ctxR.fillRect(18, 17, 5, 2);
    ctxR.fillRect(10, 20, 4, 2);
    this.canvases['rock'] = rockCanvas;

    // 9. Flower Grass Tile
    const flowerCanvas = this.createCanvas(ts, ts);
    const ctxF = flowerCanvas.getContext('2d');
    ctxF.drawImage(grassCanvas, 0, 0);
    // Flowers
    const drawFlower = (x, y, color) => {
      ctxF.fillStyle = color;
      ctxF.fillRect(x - 2, y, 5, 1);
      ctxF.fillRect(x, y - 2, 1, 5);
      ctxF.fillStyle = '#fef08a';
      ctxF.fillRect(x, y, 1, 1);
    };
    drawFlower(8, 10, '#ef4444');
    drawFlower(22, 14, '#3b82f6');
    drawFlower(14, 24, '#f43f5e');
    this.canvases['flower_grass'] = flowerCanvas;

    // 10. Volcanic Soil
    const volcanoCanvas = this.createCanvas(ts, ts);
    const ctxV = volcanoCanvas.getContext('2d');
    ctxV.fillStyle = '#372e29';
    ctxV.fillRect(0, 0, ts, ts);
    ctxV.fillStyle = '#261f1c';
    ctxV.fillRect(4, 6, 6, 5);
    ctxV.fillRect(18, 18, 8, 6);
    ctxV.fillStyle = '#dc2626';
    ctxV.fillRect(10, 12, 2, 2);
    ctxV.fillRect(24, 26, 3, 2);
    this.canvases['volcanic_soil'] = volcanoCanvas;

    // 11. Lava Tile
    const lavaCanvas = this.createCanvas(ts, ts);
    const ctxL = lavaCanvas.getContext('2d');
    ctxL.fillStyle = '#b91c1c';
    ctxL.fillRect(0, 0, ts, ts);
    ctxL.fillStyle = '#ea580c';
    ctxL.fillRect(2, 4, 12, 6);
    ctxL.fillRect(16, 18, 12, 8);
    ctxL.fillStyle = '#facc15';
    ctxL.fillRect(4, 6, 6, 2);
    ctxL.fillRect(20, 20, 6, 3);
    this.canvases['lava'] = lavaCanvas;

    // 12. Temple Stone
    const templeCanvas = this.createCanvas(ts, ts);
    const ctxTP = templeCanvas.getContext('2d');
    ctxTP.fillStyle = '#64748b';
    ctxTP.fillRect(0, 0, ts, ts);
    ctxTP.fillStyle = '#475569';
    ctxTP.fillRect(0, 0, ts, 1);
    ctxTP.fillRect(0, 0, 1, ts);
    ctxTP.fillRect(16, 0, 1, ts);
    ctxTP.fillRect(0, 16, ts, 1);
    ctxTP.fillStyle = '#94a3b8';
    ctxTP.fillRect(2, 2, 12, 12);
    ctxTP.fillRect(18, 18, 12, 12);
    this.canvases['temple_stone'] = templeCanvas;

    // 13. Cave Wall
    const caveCanvas = this.createCanvas(ts, ts);
    const ctxC = caveCanvas.getContext('2d');
    ctxC.fillStyle = '#1e293b';
    ctxC.fillRect(0, 0, ts, ts);
    ctxC.fillStyle = '#0f172a';
    ctxC.fillRect(3, 4, 10, 12);
    ctxC.fillRect(16, 14, 12, 14);
    ctxC.fillStyle = '#334155';
    ctxC.fillRect(8, 2, 4, 2);
    ctxC.fillRect(20, 10, 6, 2);
    this.canvases['cave_wall'] = caveCanvas;

    // 14. Stone Bridge
    const stoneBridgeCanvas = this.createCanvas(ts, ts);
    const ctxSB = stoneBridgeCanvas.getContext('2d');
    ctxSB.fillStyle = '#475569';
    ctxSB.fillRect(0, 0, ts, ts);
    ctxSB.fillStyle = '#334155';
    ctxSB.fillRect(0, 0, ts, 2);
    ctxSB.fillRect(0, ts - 2, ts, 2);
    ctxSB.fillRect(8, 0, 2, ts);
    ctxSB.fillRect(24, 0, 2, ts);
    ctxSB.fillStyle = '#94a3b8';
    ctxSB.fillRect(2, 4, 5, 8);
    ctxSB.fillRect(12, 16, 8, 8);
    this.canvases['stone_bridge'] = stoneBridgeCanvas;

    // 15. Cave Floor
    const caveFloorCanvas = this.createCanvas(ts, ts);
    const ctxCF = caveFloorCanvas.getContext('2d');
    ctxCF.fillStyle = '#334155';
    ctxCF.fillRect(0, 0, ts, ts);
    ctxCF.fillStyle = '#1e293b';
    ctxCF.fillRect(4, 4, 6, 4);
    ctxCF.fillRect(18, 18, 8, 5);
    ctxCF.fillStyle = '#475569';
    ctxCF.fillRect(12, 8, 3, 3);
    this.canvases['cave_floor'] = caveFloorCanvas;

    // 16. Crystal
    const crystalCanvas = this.createCanvas(ts, ts);
    const ctxCR = crystalCanvas.getContext('2d');
    ctxCR.drawImage(caveFloorCanvas, 0, 0);
    // Glowing Cyan Crystal cluster
    ctxCR.fillStyle = '#38bdf8';
    ctxCR.beginPath();
    ctxCR.moveTo(16, 4); ctxCR.lineTo(22, 16); ctxCR.lineTo(16, 26); ctxCR.lineTo(10, 16);
    ctxCR.closePath(); ctxCR.fill();
    ctxCR.fillStyle = '#bae6fd';
    ctxCR.beginPath();
    ctxCR.moveTo(16, 4); ctxCR.lineTo(19, 16); ctxCR.lineTo(16, 26);
    ctxCR.closePath(); ctxCR.fill();
    this.canvases['crystal'] = crystalCanvas;

    // 17. Bush
    const bushCanvas = this.createCanvas(ts, ts);
    const ctxBS = bushCanvas.getContext('2d');
    ctxBS.drawImage(grassCanvas, 0, 0);
    ctxBS.fillStyle = '#15803d';
    ctxBS.beginPath(); ctxBS.arc(16, 18, 11, 0, Math.PI * 2); ctxBS.fill();
    ctxBS.fillStyle = '#22c55e';
    ctxBS.beginPath(); ctxBS.arc(14, 15, 8, 0, Math.PI * 2); ctxBS.fill();
    this.canvases['bush'] = bushCanvas;

    // 18. Campfire
    const campfireCanvas = this.createCanvas(ts, ts);
    const ctxCFire = campfireCanvas.getContext('2d');
    ctxCFire.drawImage(dirtCanvas, 0, 0);
    // Logs
    ctxCFire.fillStyle = '#451a03';
    ctxCFire.fillRect(8, 20, 16, 4);
    ctxCFire.fillRect(10, 16, 4, 10); ctxCFire.fillRect(18, 16, 4, 10);
    // Fire Base
    ctxCFire.fillStyle = '#ea580c';
    ctxCFire.beginPath(); ctxCFire.arc(16, 16, 7, 0, Math.PI * 2); ctxCFire.fill();
    ctxCFire.fillStyle = '#facc15';
    ctxCFire.beginPath(); ctxCFire.arc(16, 15, 4, 0, Math.PI * 2); ctxCFire.fill();
    this.canvases['campfire'] = campfireCanvas;

    // 19. Wooden Sign
    const signCanvas = this.createCanvas(ts, ts);
    const ctxSG = signCanvas.getContext('2d');
    ctxSG.drawImage(grassCanvas, 0, 0);
    // Post
    ctxSG.fillStyle = '#52341b';
    ctxSG.fillRect(14, 16, 4, 12);
    // Wooden Board
    ctxSG.fillStyle = '#a16207';
    ctxSG.fillRect(6, 6, 20, 12);
    ctxSG.fillStyle = '#fef08a';
    ctxSG.fillRect(8, 8, 16, 1); ctxSG.fillRect(8, 12, 12, 1);
    this.canvases['sign'] = signCanvas;
  }

  generateProceduralPlayerSprite() {
    // Generate a full spritesheet for Player (32x32 per frame)
    // Rows: 0: Down, 1: Up, 2: Left, 3: Right
    // Columns: 0: Idle, 1: Walk Step 1, 2: Walk Step 2, 3: Walk Step 3
    const frameW = 32;
    const frameH = 32;
    const sheetW = frameW * 4;
    const sheetH = frameH * 4;

    const sheetCanvas = this.createCanvas(sheetW, sheetH);
    const ctx = sheetCanvas.getContext('2d');

    const directions = ['down', 'up', 'left', 'right'];

    directions.forEach((dir, row) => {
      for (let col = 0; col < 4; col++) {
        const x = col * frameW;
        const y = row * frameH;

        ctx.save();
        ctx.translate(x, y);

        // Shadow at feet
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.beginPath();
        ctx.ellipse(16, 29, 8, 3, 0, 0, Math.PI * 2);
        ctx.fill();

        // Leg offsets based on walking frame
        let legLOffset = 0;
        let legROffset = 0;
        let bodyYOffset = 0;

        if (col === 1) {
          legLOffset = -3;
          legROffset = 3;
          bodyYOffset = -1;
        } else if (col === 2) {
          legLOffset = 0;
          legROffset = 0;
          bodyYOffset = 0;
        } else if (col === 3) {
          legLOffset = 3;
          legROffset = -3;
          bodyYOffset = -1;
        }

        // Boots / Legs
        ctx.fillStyle = '#3f2212'; // Brown boots
        if (dir === 'down' || dir === 'up') {
          ctx.fillRect(11, 24 + legLOffset, 4, 5);
          ctx.fillRect(17, 24 + legROffset, 4, 5);
        } else if (dir === 'left') {
          ctx.fillRect(12 + legLOffset, 24, 4, 5);
          ctx.fillRect(16 + legROffset, 24, 4, 5);
        } else {
          ctx.fillRect(12 + legROffset, 24, 4, 5);
          ctx.fillRect(16 + legLOffset, 24, 4, 5);
        }

        // Tunic / Body (Green hero tunic)
        ctx.fillStyle = '#15803d';
        ctx.fillRect(10, 14 + bodyYOffset, 12, 11);
        ctx.fillStyle = '#eab308'; // Gold belt
        ctx.fillRect(10, 21 + bodyYOffset, 12, 2);

        // Head / Skin
        ctx.fillStyle = '#fed7aa'; // Skin tone
        ctx.fillRect(11, 7 + bodyYOffset, 10, 8);

        // Eyes & Hair based on direction
        ctx.fillStyle = '#1e293b'; // Hair dark
        if (dir === 'down') {
          // Hair top
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(10, 5 + bodyYOffset, 12, 4);
          // Eyes
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(13, 11 + bodyYOffset, 2, 2);
          ctx.fillRect(17, 11 + bodyYOffset, 2, 2);
        } else if (dir === 'up') {
          // Full hair behind
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(10, 5 + bodyYOffset, 12, 9);
        } else if (dir === 'left') {
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(11, 5 + bodyYOffset, 10, 4);
          ctx.fillRect(10, 7 + bodyYOffset, 3, 6);
          // Eye
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(12, 11 + bodyYOffset, 2, 2);
        } else if (dir === 'right') {
          ctx.fillStyle = '#854d0e';
          ctx.fillRect(11, 5 + bodyYOffset, 10, 4);
          ctx.fillRect(19, 7 + bodyYOffset, 3, 6);
          // Eye
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(18, 11 + bodyYOffset, 2, 2);
        }

        // Adventurer Hat / Cap
        ctx.fillStyle = '#166534';
        ctx.beginPath();
        ctx.moveTo(8, 7 + bodyYOffset);
        ctx.lineTo(24, 7 + bodyYOffset);
        ctx.lineTo(16, 2 + bodyYOffset);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }
    });

    this.canvases['player_spritesheet'] = sheetCanvas;
  }

  getTileCanvas(name) {
    return this.canvases[name] || this.canvases['grass'];
  }
}

export const assets = new AssetManager();
