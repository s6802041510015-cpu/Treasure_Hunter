/**
 * questGuide.js - Dynamic Quest Direction Arrow & Waypoint Beacon System
 * Calculates directional vectors to the active quest objective target and
 * renders a glowing directional arrow floating near the player character.
 */

import { CONFIG } from './config.js';
import { questManager } from './quest.js';
import { npcManager } from './npc.js';
import { chestManager } from './chest.js';
import { bossSystem } from './boss.js';
import { bridgeUnlockEngine } from './bridgeUnlock.js';

export class QuestGuide {
  constructor() {
    this.animTime = 0;
  }

  update(dt) {
    this.animTime += dt;
  }

  getCurrentTarget(player) {
    const activeQuest = questManager.getActiveQuest();
    let currentObj = null;

    if (activeQuest && activeQuest.objectives) {
      currentObj = activeQuest.objectives.find(o => !o.completed);
    }

    let rawTarget = null;

    if (currentObj) {
      const objId = currentObj.id;

      if (objId === 'talk_elder') {
        const npc = npcManager.getNPC('elder');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'ผู้เฒ่าประจำเกาะ', icon: '🧙‍♂️', island: 'beginner' };
      }
      if (objId === 'talk_explorer') {
        const npc = npcManager.getNPC('explorer');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'นักสำรวจผู้รอบรู้', icon: '🤠', island: 'beginner' };
      }
      if (objId === 'open_chest_1') {
        const chest = chestManager.chests.find(c => c.id === 'chest_starter');
        if (chest) rawTarget = { x: chest.x + 16, y: chest.y + 16, label: 'หีบสมบัติเกาะเริ่มต้น', icon: '📦', island: 'beginner' };
      }
      if (objId === 'talk_captain') {
        const npc = npcManager.getNPC('captain');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'กัปตันเรือ', icon: '🧔‍♂️', island: 'beginner' };
      }
      if (objId === 'talk_archaeologist') {
        const npc = npcManager.getNPC('archaeologist');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'ดร.วินิจ (เกาะถ้ำลับ)', icon: '🧐', island: 'cave' };
      }
      if (objId === 'open_chest_cave') {
        const chest = chestManager.chests.find(c => c.id === 'chest_cave');
        if (chest) rawTarget = { x: chest.x + 16, y: chest.y + 16, label: 'หีบสมบัติถ้ำลับ', icon: '💎', island: 'cave' };
      }
      if (objId === 'talk_guardian') {
        const npc = npcManager.getNPC('guardian');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'ผู้พิทักษ์วิหาร', icon: '🛡️', island: 'temple' };
      }
      if (objId === 'open_chest_temple') {
        const chest = chestManager.chests.find(c => c.id === 'chest_temple');
        if (chest) rawTarget = { x: chest.x + 16, y: chest.y + 16, label: 'หีบสมบัติวิหาร', icon: '👑', island: 'temple' };
      }
      if (objId === 'talk_hunter') {
        const npc = npcManager.getNPC('hunter');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'นายพรานพงไพร', icon: '🏹', island: 'forest' };
      }
      if (objId === 'pray_forest_shrine') {
        rawTarget = { x: 78 * 32 + 16, y: 20 * 32 + 16, label: 'แท่นอธิษฐานแห่งป่าไม้', icon: '⛩️', island: 'forest' };
      }
      if (objId === 'open_chest_forest') {
        const chest = chestManager.chests.find(c => c.id === 'chest_forest');
        if (chest) rawTarget = { x: chest.x + 16, y: chest.y + 16, label: 'หีบสมบัติป่าไม้', icon: '🌲', island: 'forest' };
      }
      if (objId === 'talk_blacksmith') {
        const npc = npcManager.getNPC('blacksmith');
        if (npc) rawTarget = { x: npc.x + 16, y: npc.y + 16, label: 'ช่างหลอมเพลิง', icon: '⚒️', island: 'volcano' };
      }
      if (objId === 'forge_volcano') {
        rawTarget = { x: 26 * 32 + 16, y: 78 * 32 + 16, label: 'เตาหลอมเพลิงภูเขาไฟ', icon: '🔥', island: 'volcano' };
      }
      if (objId === 'open_chest_volcano') {
        const chest = chestManager.chests.find(c => c.id === 'chest_volcano');
        if (chest) rawTarget = { x: chest.x + 16, y: chest.y + 16, label: 'หีบสมบัติเพลิง', icon: '🔥', island: 'volcano' };
      }
      if (objId === 'defeat_boss') {
        rawTarget = { x: bossSystem.x + 32, y: bossSystem.y + 32, label: 'มหาผู้พิทักษ์ (บอสประจำเกาะ)', icon: '🗿', island: 'temple' };
      }
      if (objId === 'open_legendary_chest') {
        const legChest = chestManager.chests.find(c => c.id === 'chest_legendary');
        if (legChest) rawTarget = { x: legChest.x + 16, y: legChest.y + 16, label: 'มหาสมบัติในตำนาน', icon: '👑', island: 'temple' };
      }
    }

    if (!rawTarget) {
      if (!bossSystem.isDefeated) {
        rawTarget = { x: bossSystem.x + 32, y: bossSystem.y + 32, label: 'มหาผู้พิทักษ์ (บอสประจำเกาะ)', icon: '🗿', island: 'temple' };
      } else {
        const legChest = chestManager.chests.find(c => c.id === 'chest_legendary');
        if (legChest && !legChest.isOpen) {
          rawTarget = { x: legChest.x + 16, y: legChest.y + 16, label: 'มหาสมบัติในตำนาน', icon: '👑', island: 'temple' };
        }
      }
    }

    if (!rawTarget || !player) return rawTarget;

    const ts = CONFIG.TILE_SIZE;
    const playerTileX = Math.floor((player.x + 16) / ts);
    const playerTileY = Math.floor((player.y + 16) / ts);

    // Smart Waypoint Route Resolution depending on current Island vs Target Island

    // 1. Target is on Cave Island:
    if (rawTarget.island === 'cave') {
      const isCaveUnlocked = bridgeUnlockEngine.isBridgeUnlocked('bridge_cave_closed');
      // If player is on Beginner Island:
      if (playerTileX < 33 || (playerTileX < 44 && playerTileY > 36)) {
        return {
          x: 33 * ts + 16,
          y: 35 * ts + 16,
          label: isCaveUnlocked ? `ทางข้ามสะพานเกาะถ้ำ` : `สะพานเกาะถ้ำลับ (ปิดอยู่ 🔒 กด E เพื่อปลดล็อก)`,
          icon: '🌉'
        };
      }
    }

    // 2. Target is on Temple Island:
    if (rawTarget.island === 'temple') {
      const isTempleUnlocked = bridgeUnlockEngine.isBridgeUnlocked('bridge_temple_closed');
      // If player is on Beginner Island: guide to Cave Island Bridge first
      if (playerTileX < 33 || (playerTileX < 44 && playerTileY > 36)) {
        return {
          x: 33 * ts + 16,
          y: 35 * ts + 16,
          label: `ทางไปสะพานเกาะถ้ำ`,
          icon: '🌉'
        };
      }
      // If player is on Cave Island / Bridge 1 and has NOT entered Temple Bridge:
      if (playerTileX < 68 && playerTileY < 37) {
        return {
          x: 50 * ts + 16,
          y: 37 * ts + 16,
          label: isTempleUnlocked ? `สะพานวิหารโบราณ` : `สะพานวิหารโบราณ (ปิดอยู่ 🔒 กด E เพื่อปลดล็อก)`,
          icon: '🏛️'
        };
      }
      // If player is on Cave Island (Y between 31 and 36, X < 48):
      if (playerTileX < 48 && playerTileY < 40) {
        return {
          x: 50 * ts + 16,
          y: 37 * ts + 16,
          label: isTempleUnlocked ? `สะพานวิหารโบราณ` : `สะพานวิหารโบราณ (ปิดอยู่ 🔒 กด E เพื่อปลดล็อก)`,
          icon: '🏛️'
        };
      }
      // If player is heading down the stone bridge (playerTileY < 75, playerTileX < 65):
      if (playerTileY < 75 && playerTileX < 65) {
        return {
          x: 50 * ts + 16,
          y: 78 * ts + 16,
          label: `ทางเดินสู่วิหารโบราณ`,
          icon: '🏛️'
        };
      }
      // If player is on the lower walkway leading to Temple Courtyard (playerTileX < 70):
      if (playerTileX < 70) {
        return {
          x: 75 * ts + 16,
          y: 78 * ts + 16,
          label: `ทางเข้าวิหารโบราณ`,
          icon: '🏛️'
        };
      }
    }

    // 3. Target is on Forest Island:
    if (rawTarget.island === 'forest') {
      const isForestUnlocked = bridgeUnlockEngine.isBridgeUnlocked('bridge_forest_closed');
      if (playerTileX < 33 || (playerTileX < 44 && playerTileY > 36)) {
        return {
          x: 33 * ts + 16,
          y: 35 * ts + 16,
          label: `ทางไปสะพานเกาะถ้ำ`,
          icon: '🌉'
        };
      }
      if (playerTileX < 54) {
        return {
          x: 54 * ts + 16,
          y: 25 * ts + 16,
          label: isForestUnlocked ? `สะพานไปเกาะป่าไม้` : `สะพานเกาะป่าไม้ (ปิดอยู่ 🔒 กด E เพื่อปลดล็อก)`,
          icon: '🌲'
        };
      }
    }

    // 4. Target is on Volcano Island:
    if (rawTarget.island === 'volcano') {
      const isVolcanoUnlocked = bridgeUnlockEngine.isBridgeUnlocked('bridge_volcano_closed');
      if (playerTileY < 61) {
        return {
          x: 22 * ts + 16,
          y: 61 * ts + 16,
          label: isVolcanoUnlocked ? `สะพานไปเกาะภูเขาไฟ` : `สะพานเกาะภูเขาไฟ (ปิดอยู่ 🔒 กด E เพื่อปลดล็อก)`,
          icon: '🌋'
        };
      }
    }

    return rawTarget;
  }

  getDistanceToTarget(player) {
    const target = this.getCurrentTarget(player);
    if (!target) return null;

    const px = player.x + 16;
    const py = player.y + 16;
    const dx = target.x - px;
    const dy = target.y - py;

    const distancePixels = Math.hypot(dx, dy);
    const distanceMeters = Math.round(distancePixels / 16);

    return {
      distancePixels,
      distanceMeters,
      target
    };
  }

  render(ctx, camera, player) {
    const target = this.getCurrentTarget(player);
    if (!target || !player) return;

    const ts = CONFIG.TILE_SIZE;
    const px = player.x + ts / 2;
    const py = player.y + ts / 2;

    const dx = target.x - px;
    const dy = target.y - py;
    const dist = Math.hypot(dx, dy);

    if (dist <= 10) return; // Right on target

    const angle = Math.atan2(dy, dx);
    const screenPx = Math.round(px - camera.x);
    const screenPy = Math.round(py - camera.y);

    const targetScreenX = Math.round(target.x - camera.x);
    const targetScreenY = Math.round(target.y - camera.y);

    ctx.save();

    // 0. Render Ground Pathway Trail Dots leading towards waypoint
    const trailDotsCount = 4;
    for (let i = 1; i <= trailDotsCount; i++) {
      const dotDist = 30 + i * 22;
      if (dotDist < dist - 15) {
        const dotX = screenPx + Math.cos(angle) * dotDist;
        const dotY = screenPy + Math.sin(angle) * dotDist;
        const pulseAlpha = 0.3 + Math.sin(this.animTime * 6 + i * 0.5) * 0.25;

        ctx.fillStyle = `rgba(250, 204, 21, ${pulseAlpha})`;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 1. Render Target Ground Waypoint Ring if target is on or near screen
    const isTargetVisible = (
      targetScreenX >= -100 && targetScreenX <= camera.viewportWidth + 100 &&
      targetScreenY >= -100 && targetScreenY <= camera.viewportHeight + 100
    );

    if (isTargetVisible) {
      const pulseRadius = 20 + Math.sin(this.animTime * 5) * 4;
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(targetScreenX, targetScreenY, pulseRadius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(250, 204, 21, 0.2)';
      ctx.beginPath();
      ctx.arc(targetScreenX, targetScreenY, pulseRadius, 0, Math.PI * 2);
      ctx.fill();

      // Top Icon Marker above target
      ctx.font = '20px sans-serif';
      ctx.textAlign = 'center';
      const bounceY = Math.sin(this.animTime * 6) * 6;
      ctx.fillText('🔻', targetScreenX, targetScreenY - 26 + bounceY);
    }

    // 2. Render Player Quest Arrow (Orbiting around player)
    const orbitRadius = 42;
    const pulseOffset = Math.sin(this.animTime * 6) * 4;
    const arrowDist = orbitRadius + pulseOffset;

    const arrowX = screenPx + Math.cos(angle) * arrowDist;
    const arrowY = screenPy + Math.sin(angle) * arrowDist;

    // Draw Glowing Arrow Body
    ctx.translate(arrowX, arrowY);
    ctx.rotate(angle);

    // Arrow Shadow
    ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
    ctx.beginPath();
    ctx.moveTo(10, 2);
    ctx.lineTo(-8, -7);
    ctx.lineTo(-3, 2);
    ctx.lineTo(-8, 11);
    ctx.closePath();
    ctx.fill();

    // Main Amber Golden Arrow Head
    ctx.fillStyle = '#facc15';
    ctx.strokeStyle = '#92400e';
    ctx.lineWidth = 1.5;

    ctx.beginPath();
    ctx.moveTo(12, 0);       // Tip pointing right (0 rads)
    ctx.lineTo(-8, -9);     // Top tail
    ctx.lineTo(-3, 0);      // Inner notch
    ctx.lineTo(-8, 9);      // Bottom tail
    ctx.closePath();

    ctx.fill();
    ctx.stroke();

    // Inner Highlight Line
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(8, 0);
    ctx.lineTo(-2, 0);
    ctx.stroke();

    ctx.restore();

    // 3. Floating Distance & Target Badge above Player Head
    ctx.save();
    const distanceM = Math.round(dist / 16);
    const badgeText = `${target.icon} ${target.label} (${distanceM}m)`;

    ctx.font = 'bold 11px "Sarabun", sans-serif';
    const textWidth = ctx.measureText(badgeText).width;
    const badgeX = screenPx;
    const badgeY = screenPy - 38;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(badgeX - textWidth / 2 - 8, badgeY - 10, textWidth + 16, 20);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1;
    ctx.strokeRect(badgeX - textWidth / 2 - 8, badgeY - 10, textWidth + 16, 20);

    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(badgeText, badgeX, badgeY + 1);

    ctx.restore();
  }
}

export const questGuide = new QuestGuide();
