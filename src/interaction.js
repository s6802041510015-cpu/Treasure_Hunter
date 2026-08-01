/**
 * interaction.js - Master Interaction & Interaction Prompt Engine
 * Detects nearby interactable targets (NPCs, Chests, Boss, Signs, Portals, Bridges)
 * and renders floating prompts & handles 'E' key / touch inputs.
 */

import { CONFIG } from './config.js';
import { npcManager } from './npc.js';
import { chestManager } from './chest.js';
import { dialogueSystem } from './dialogue.js';
import { questManager } from './quest.js';
import { quizEngine } from './quiz.js';
import { shopEngine } from './shop.js';
import { soundEngine } from './audio.js';
import { bossSystem } from './boss.js';
import { bridgeUnlockEngine } from './bridgeUnlock.js';

export class InteractionManager {
  constructor() {
    this.currentTarget = null;
    this.signs = [
      { tileX: 19, tileY: 49, title: 'ป้ายบอกทางเกาะเริ่มต้น', text: '→ ทางไปสะพานเกาะถ้ำลับ\n↓ ทางไปเกาะภูเขาไฟ\n← ลานกว้างหมู่บ้าน' },
      { tileX: 28, tileY: 51, title: 'ป้ายสะพานไม้เก่า', text: '↑ สะพานไม้ข้ามทะเลไปยังเกาะถ้ำลับ\n(โปรดระวังอันตรายระว่างเดินทาง)' },
      { tileX: 21, tileY: 50, title: 'ป้ายเกาะถ้ำลับ', text: '🌀 ถ้ำคริสตัลโบราณ\n→ ทางเชื่อมไปยังเกาะป่าไม้' },
      { tileX: 77, tileY: 72, title: 'ป้ายวิหารโบราณ', text: '⛩️ เขตวิหารศักดิ์สิทธิ์แห่งผู้พิทักษ์' }
    ];

    this.specialObjects = [
      { id: 'statue_ancient', tileX: 22, tileY: 45, title: 'รูปปั้นศิลาโบราณ', icon: '🗿', label: 'ไขปริศนารูปปั้นศิลา' },
      { id: 'stone_mystery', tileX: 48, tileY: 22, title: 'หินอักขระเวทมนตร์', icon: '🔮', label: 'ไขอักขระลึกลับ' },
      { id: 'forest_shrine', tileX: 78, tileY: 20, title: 'แท่นอธิษฐานแห่งป่าไม้', icon: '⛩️', label: 'อธิษฐานตอบคำถามป่าไม้' },
      { id: 'volcano_forge', tileX: 26, tileY: 78, title: 'เตาหลอมเพลิงภูเขาไฟ', icon: '🔥', label: 'ไขปริศนาเตาหลอมเพลิง' }
    ];

    this.mobileBtn = null;
    this.initMobileButton();
    this.attachKeyListener();
  }

  initMobileButton() {
    let btn = document.getElementById('mobile-interact-btn');
    if (!btn) {
      btn = document.createElement('button');
      btn.id = 'mobile-interact-btn';
      btn.className = 'mobile-action-btn';
      btn.style.display = 'none';
      btn.innerHTML = '<span>💬</span><small>โต้ตอบ (E)</small>';

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(btn);
    }

    this.mobileBtn = btn;
    this.mobileBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.triggerInteraction();
    });
  }

  attachKeyListener() {
    window.addEventListener('keydown', (e) => {
      if (dialogueSystem.active) return;
      if (e.key === 'e' || e.key === 'E' || e.key === 'Enter') {
        this.triggerInteraction();
      }
    });
  }

  update(player, worldMap, inputManager) {
    if (dialogueSystem.active || dialogueSystem.justClosed) {
      this.currentTarget = null;
      if (this.mobileBtn) this.mobileBtn.style.display = 'none';
      return;
    }

    const playerBox = player.getBounds();
    let foundTarget = null;

    // 0. Check Boss (Ancient Guardian)
    if (!bossSystem.isDefeated) {
      const bossDist = Math.hypot((playerBox.x + 16) - (bossSystem.x + 32), (playerBox.y + 16) - (bossSystem.y + 32));
      if (bossDist < 64) {
        foundTarget = {
          type: 'boss',
          target: bossSystem,
          label: `เผชิญหน้ากับ ${bossSystem.name}`
        };
      }
    }

    // 1. Check nearby NPCs
    if (!foundTarget) {
      const nearbyNPC = npcManager.getNearbyNPC(playerBox);
      if (nearbyNPC) {
        foundTarget = {
          type: 'npc',
          target: nearbyNPC,
          label: `คุยกับ ${nearbyNPC.name}`
        };
      }
    }

    // 2. Check Shop
    if (!foundTarget && shopEngine.isPlayerInRadius(playerBox)) {
      foundTarget = {
        type: 'shop',
        target: shopEngine,
        label: 'เข้าร้านค้าไอเทม (กด E)'
      };
    }

    // 3. Check nearby Chests
    if (!foundTarget) {
      const nearbyChest = chestManager.getNearbyChest(playerBox);
      if (nearbyChest) {
        foundTarget = {
          type: 'chest',
          target: nearbyChest,
          label: nearbyChest.isOpen ? 'เปิดหีบแล้ว' : (nearbyChest.isLegendary ? 'เปิดหีบมหาสมบัติ Legendary!' : 'ไขปริศนาเปิดหีบสมบัติ')
        };
      }
    }

    // 4. Check Special Objects
    if (!foundTarget) {
      const ts = CONFIG.TILE_SIZE;
      const obj = this.specialObjects.find(s => {
        const sx = s.tileX * ts;
        const sy = s.tileY * ts;
        return Math.hypot((playerBox.x + 16) - (sx + 16), (playerBox.y + 16) - (sy + 16)) < 42;
      });

      if (obj) {
        foundTarget = {
          type: 'special',
          target: obj,
          label: obj.label
        };
      }
    }

    // 5. Check nearby Signs
    if (!foundTarget) {
      const ts = CONFIG.TILE_SIZE;
      const nearbySign = this.signs.find(s => {
        const sx = s.tileX * ts;
        const sy = s.tileY * ts;
        return Math.hypot((playerBox.x + 16) - (sx + 16), (playerBox.y + 16) - (sy + 16)) < 40;
      });

      if (nearbySign) {
        foundTarget = {
          type: 'sign',
          target: nearbySign,
          label: `อ่าน ${nearbySign.title}`
        };
      }
    }

    // 6. Check nearby Closed Bridge Gates
    if (!foundTarget && worldMap && worldMap.bridgeManager) {
      const closedBridges = worldMap.bridgeManager.bridges.filter(b => !b.isOpen);
      
      const nearbyBridge = closedBridges.find(b => {
        const bounds = b.getBounds();
        const playerCenterX = playerBox.x + 16;
        const playerCenterY = playerBox.y + 16;
        const nearestX = Math.max(bounds.x, Math.min(playerCenterX, bounds.x + bounds.width));
        const nearestY = Math.max(bounds.y, Math.min(playerCenterY, bounds.y + bounds.height));
        const dist = Math.hypot(playerCenterX - nearestX, playerCenterY - nearestY);
        return dist < 50;
      });

      if (nearbyBridge) {
        foundTarget = {
          type: 'bridge_gate',
          target: nearbyBridge,
          label: `ปลดล็อก${nearbyBridge.label} (ตอบคำถาม 3 ข้อ)`
        };
      }
    }

    this.currentTarget = foundTarget;

    // Trigger action if E / SPACE / Touch action button pressed
    if (inputManager && inputManager.isActionPressed() && this.currentTarget) {
      this.triggerInteraction();
    }

    // Update Mobile Button
    if (this.mobileBtn) {
      if (this.currentTarget) {
        this.mobileBtn.style.display = 'flex';
      } else {
        this.mobileBtn.style.display = 'none';
      }
    }
  }

  triggerInteraction() {
    if (!this.currentTarget) return;

    const { type, target } = this.currentTarget;

    if (type === 'boss') {
      bossSystem.triggerBossChallenge(() => {
        dialogueSystem.startDialogue(
          { name: bossSystem.name, title: 'มหาผู้พิทักษ์', color: '#a855f7', icon: '🗿' },
          ['เจ้าได้พิสูจน์ความสามารถและความรู้เกี่ยวกับ HTML เรียบร้อยแล้ว! ม่านพลังสลายไป ขุมทรัพย์ในตำนานรอคอยเจ้าอยู่!'],
          null
        );
      });
    } else if (type === 'shop') {
      shopEngine.open();
    } else if (type === 'npc') {
      dialogueSystem.startDialogue(target, target.dialogues, (npc) => {
        if (npc.id === 'elder') {
          questManager.completeObjective('q1_starter', 'talk_elder');
        } else if (npc.id === 'explorer') {
          questManager.completeObjective('q1_starter', 'talk_explorer');
        } else if (npc.id === 'captain') {
          questManager.completeObjective('q2_cave', 'talk_captain');
          bridgeUnlockEngine.unlockBridge('bridge_cave_closed', 'เกาะถ้ำลับ');
        } else if (npc.id === 'archaeologist') {
          questManager.completeObjective('q2_cave', 'talk_archaeologist');
        } else if (npc.id === 'guardian') {
          questManager.completeObjective('q3_temple', 'talk_guardian');
        } else if (npc.id === 'hunter') {
          questManager.completeObjective('q4_forest', 'talk_hunter');
        } else if (npc.id === 'blacksmith') {
          questManager.completeObjective('q5_volcano', 'talk_blacksmith');
        }
      });
    } else if (type === 'bridge_gate') {
      quizEngine.openQuiz(target, `ปลดล็อก ${target.label}`, () => {
        bridgeUnlockEngine.unlockBridge(target.id, target.label);
        dialogueSystem.startDialogue(
          { name: target.label, title: 'สะพานโบราณ', color: '#38bdf8', icon: '🌉' },
          [`คุณตอบคำถามถูกต้องครบ 3 ข้อ! ${target.label} ปลดล็อกเปิดออกเรียบร้อย สามารถเดินทางข้ามไปยังเกาะต่อไปได้เลย!`],
          null
        );
      }, 3);
    } else if (type === 'chest') {
      if (!target.isOpen) {
        if (target.isLegendary) {
          chestManager.openChest(target);
          questManager.completeObjective('q6_boss', 'open_legendary_chest');
          dialogueSystem.startDialogue(
            { name: target.storyTitle, title: 'สมบัติระดับตำนาน', color: '#f59e0b', icon: '👑' },
            [target.storyMessage],
            () => {
              const { endingSystem } = import('./ending.js').then(m => m.endingSystem.showEndingScreen());
            }
          );
        } else {
          quizEngine.openQuiz(target, target.storyTitle, () => {
            chestManager.openChest(target);
            dialogueSystem.startDialogue(
              { name: target.storyTitle, title: 'สมบัติโบราณ', color: '#f59e0b', icon: '💎' },
              [target.storyMessage],
              () => {
                if (target.id === 'chest_starter') {
                  questManager.completeObjective('q1_starter', 'open_chest_1');
                } else if (target.id === 'chest_cave') {
                  questManager.completeObjective('q2_cave', 'open_chest_cave');
                } else if (target.id === 'chest_temple') {
                  questManager.completeObjective('q3_temple', 'open_chest_temple');
                } else if (target.id === 'chest_forest') {
                  questManager.completeObjective('q4_forest', 'open_chest_forest');
                } else if (target.id === 'chest_volcano') {
                  questManager.completeObjective('q5_volcano', 'open_chest_volcano');
                }
              }
            );
          });
        }
      } else {
        dialogueSystem.startDialogue(
          { name: target.storyTitle, title: 'สมบัติโบราณ', color: '#f59e0b', icon: '📦' },
          ['หีบสมบัตินี้ถูกปลดล็อกและเปิดออกแล้ว!'],
          null
        );
      }
    } else if (type === 'special') {
      quizEngine.openQuiz(target, target.title, () => {
        dialogueSystem.startDialogue(
          { name: target.title, title: 'ปริศนาโบราณ', color: '#38bdf8', icon: target.icon },
          ['คุณสามารถไขอักขระปริศนาโบราณได้สำเร็จ! พลังเวทมนตร์แผ่ขยายไปทั่วบริเวณ'],
          () => {
            if (target.id === 'forest_shrine') {
              questManager.completeObjective('q4_forest', 'pray_forest_shrine');
            } else if (target.id === 'volcano_forge') {
              questManager.completeObjective('q5_volcano', 'forge_volcano');
            }
          }
        );
      });
    } else if (type === 'sign') {
      soundEngine.playFootstep('stone');
      dialogueSystem.startDialogue(
        { name: target.title, title: 'ป้ายไม้บอกทาง', color: '#a16207', icon: '🪧' },
        [target.text],
        null
      );
    }
  }

  renderPrompt(ctx, camera, player) {
    shopEngine.renderWorldBuilding(ctx, camera);

    const ts = CONFIG.TILE_SIZE;
    this.specialObjects.forEach(obj => {
      const sx = Math.round(obj.tileX * ts - camera.x);
      const sy = Math.round(obj.tileY * ts - camera.y);

      ctx.save();
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(obj.icon, sx + ts / 2, sy + ts / 2);
      ctx.restore();
    });

    if (!this.currentTarget || dialogueSystem.active) return;

    const screenX = Math.round(player.x + 16 - camera.x);
    const screenY = Math.round(player.y - 12 - camera.y);

    ctx.save();

    const text = `[E] ${this.currentTarget.label}`;
    ctx.font = 'bold 12px "Sarabun", sans-serif';
    const textWidth = ctx.measureText(text).width;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.fillRect(screenX - textWidth / 2 - 10, screenY - 14, textWidth + 20, 24);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(screenX - textWidth / 2 - 10, screenY - 14, textWidth + 20, 24);

    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.fillText(text, screenX, screenY + 2);

    ctx.restore();
  }
}

export const interactionManager = new InteractionManager();
