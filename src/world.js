/**
 * World.js - World Manager & Entity Handler
 * Integrates Enemies, Hazards, Boss, Hearts, Checkpoints, and Visual Effects Engine.
 */

import { WorldMap } from './worldMap.js';
import { Player } from './player.js';
import { npcManager } from './npc.js';
import { chestManager } from './chest.js';
import { interactionManager } from './interaction.js';
import { dialogueSystem } from './dialogue.js';
import { objectiveTracker } from './objective.js';
import { storyController } from './story.js';
import { questGuide } from './questGuide.js';

import { enemyManager } from './enemy.js';
import { obstacleManager } from './obstacles.js';
import { bossSystem } from './boss.js';
import { heartsSystem } from './hearts.js';
import { checkpointManager } from './checkpoint.js';
import { effectsEngine } from './effects.js';
import { achievementsManager } from './achievements.js';

export class World {
  constructor() {
    this.worldMap = new WorldMap();
    this.tileMap = this.worldMap.tileMap;

    const spawn = this.worldMap.getSpawnPoint();
    this.player = new Player(spawn.x, spawn.y);
    this.entities = [];

    this.currentIslandId = 'island_1';
    this.lastIslandName = '';

    // Initial Load for Island 1 Enemies & Obstacles
    enemyManager.loadForIsland('island_1');
    obstacleManager.loadForIsland('island_1');

    // Handle Game Over callbacks
    heartsSystem.onGameOverCallback = (action) => {
      if (action === 'checkpoint') {
        const cp = checkpointManager.loadCheckpoint();
        if (cp && cp.playerX && cp.playerY) {
          this.player.x = cp.playerX;
          this.player.y = cp.playerY;
        } else {
          const s = this.worldMap.getSpawnPoint();
          this.player.x = s.x;
          this.player.y = s.y;
        }
      } else if (action === 'restart') {
        const s = this.worldMap.getSpawnPoint();
        this.player.x = s.x;
        this.player.y = s.y;
      }
    };

    storyController.triggerBeginningStoryIfNeeded();
  }

  update(dt, inputManager, collisionEngine) {
    if (heartsSystem.isGameOver) return;

    // 1. Update player physics and invincibility
    heartsSystem.update(dt);
    this.player.update(dt, inputManager, collisionEngine);

    // 2. Update World Map systems (weather, day/night, bridges, portals)
    this.worldMap.update(dt, this.player);

    // Island transition check
    const islandName = this.worldMap.getCurrentIsland(this.player);
    if (islandName !== this.lastIslandName) {
      this.lastIslandName = islandName;

      let newId = 'island_1';
      if (islandName.includes('ถ้ำ') || islandName.includes('Cave')) newId = 'island_4';
      else if (islandName.includes('วิหาร') || islandName.includes('Temple')) newId = 'island_2';
      else if (islandName.includes('ภูเขาไฟ') || islandName.includes('Volcano')) newId = 'island_3';
      else if (islandName.includes('ป่า') || islandName.includes('Forest')) newId = 'island_1';

      if (newId !== this.currentIslandId) {
        this.currentIslandId = newId;
        enemyManager.loadForIsland(newId);
        obstacleManager.loadForIsland(newId);

        achievementsManager.unlock('first_island');
        checkpointManager.saveCheckpoint({
          islandId: newId,
          playerX: this.player.x,
          playerY: this.player.y
        });
      }
    }

    // 3. Update Enemies, Obstacles, Boss
    enemyManager.update(dt, this.player);
    obstacleManager.update(dt, this.player);
    bossSystem.update(dt);

    // 4. Update NPCs, Chests, Interactions & Dialogue
    npcManager.update(dt);
    chestManager.update(dt);
    interactionManager.update(this.player, this.worldMap, inputManager);
    dialogueSystem.update(dt);

    // 5. Update Effects Engine & Ambient Particles
    effectsEngine.update(dt, this.currentIslandId);

    // 6. Quest direction guide update
    questGuide.update(dt);

    // 7. Update story locks & unlocks
    storyController.updateWorldStoryUnlocks(this.worldMap);
  }

  render(ctx, camera) {
    const shakeOffset = effectsEngine.getShakeOffset();
    ctx.save();
    ctx.translate(shakeOffset.x, shakeOffset.y);

    // 1. Render World Map ground, bridges, portals, lighting, weather, minimap & HUD
    this.worldMap.render(ctx, camera, this.player, camera.viewportWidth, camera.viewportHeight);

    // 2. Render Chests, NPCs, Boss
    chestManager.render(ctx, camera);
    npcManager.render(ctx, camera);
    bossSystem.render(ctx, camera);

    // 3. Render Enemies & Hazards/Obstacles
    enemyManager.render(ctx, camera);
    obstacleManager.render(ctx, camera);

    // 4. Render Player (with invincibility flash alpha)
    ctx.save();
    ctx.globalAlpha = heartsSystem.getFlashAlpha();
    this.player.render(ctx, camera);
    ctx.restore();

    // 5. Quest direction arrow & destination beacon around/above player
    questGuide.render(ctx, camera, this.player);

    // 6. Render Environmental Particles & Screen Effects
    effectsEngine.render(ctx, camera, camera.viewportWidth, camera.viewportHeight);

    // 7. Render Floating Interaction Prompt above player when near target
    interactionManager.renderPrompt(ctx, camera, this.player);

    // 8. Render Objective Tracker HUD overlay (top-left)
    objectiveTracker.render(ctx, camera.viewportWidth, camera.viewportHeight);

    ctx.restore();
  }
}
