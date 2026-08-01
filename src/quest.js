/**
 * quest.js - Quest Engine & Quest Manager System
 * Manages quest definitions, active status, sub-objectives, progress tracking,
 * and persistence.
 */

import { StorageManager } from './storage.js';
import { soundEngine } from './audio.js';
import { coinEngine } from './coin.js';
import { UnlockEngine } from './unlock.js';
import { autoSaveManager } from './autosave.js';
import { checkpointManager } from './checkpoint.js';
import { achievementsManager } from './achievements.js';
import { bridgeUnlockEngine } from './bridgeUnlock.js';

export class Quest {
  constructor({ id, title, description, objectives = [] }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.status = 'NOT_STARTED'; // 'NOT_STARTED', 'IN_PROGRESS', 'COMPLETED'
    this.objectives = objectives; // Array of { id: string, text: string, completed: boolean }
  }

  isCompleted() {
    return this.status === 'COMPLETED' || this.objectives.every(o => o.completed);
  }

  completeObjective(objId) {
    const obj = this.objectives.find(o => o.id === objId);
    if (obj && !obj.completed) {
      obj.completed = true;
      if (this.status === 'NOT_STARTED') {
        this.status = 'IN_PROGRESS';
      }
      if (this.objectives.every(o => o.completed)) {
        this.status = 'COMPLETED';
        soundEngine.playTreasure();
        coinEngine.addCoins(100, 'สำเร็จภารกิจ');
        UnlockEngine.evaluateAll();
        checkpointManager.saveCheckpoint({ completedQuests: [this.id] });
        achievementsManager.unlock('html_beginner');
      } else {
        soundEngine.playItemPickup();
      }
      return true;
    }
    return false;
  }
}

export class QuestManager {
  constructor() {
    this.quests = new Map();
    this.activeQuestId = null;
    this.initDefaultQuests();
    this.loadQuestProgress();
  }

  initDefaultQuests() {
    // Quest 1: First Island Exploration
    const q1 = new Quest({
      id: 'q1_starter',
      title: 'สำรวจเกาะแรก',
      description: 'ก้าวแรกของนักผจญภัย ออกพูดคุยกับผู้คน และตามหาหีบสมบัติแรก',
      objectives: [
        { id: 'talk_elder', text: 'พูดคุยกับผู้เฒ่าประจำเกาะ', completed: false },
        { id: 'talk_explorer', text: 'พูดคุยกับนักสำรวจผู้รอบรู้', completed: false },
        { id: 'open_chest_1', text: 'ค้นหาและเปิดหีบสมบัติแรก', completed: false }
      ]
    });

    // Quest 2: Crossing to Cave Island
    const q2 = new Quest({
      id: 'q2_cave',
      title: 'มุ่งสู่เกาะถ้ำลับ',
      description: 'ข้ามสะพานไปยังเกาะถ้ำลับและไขปริศนาคริสตัล',
      objectives: [
        { id: 'talk_captain', text: 'พูดคุยกับกัปตันเรือบริเวณสะพาน', completed: false },
        { id: 'talk_archaeologist', text: 'สำรวจเกาะถ้ำและพูดคุยกับ ดร.วินิจ', completed: false },
        { id: 'open_chest_cave', text: 'ค้นหาและเปิดหีบสมบัติถ้ำลับ', completed: false }
      ]
    });

    // Quest 3: Ancient Temple Journey
    const q3 = new Quest({
      id: 'q3_temple',
      title: 'เปิดเส้นทางสู่วิหารโบราณ',
      description: 'เดินทางไปยังวิหารโบราณเพื่อค้นพบความลับศักดิ์สิทธิ์',
      objectives: [
        { id: 'talk_guardian', text: 'พูดคุยกับผู้พิทักษ์วิหารโบราณ', completed: false },
        { id: 'open_chest_temple', text: 'ค้นหาและเปิดหีบสมบัติวิหาร', completed: false }
      ]
    });

    // Quest 4: Forest Island Secrets
    const q4 = new Quest({
      id: 'q4_forest',
      title: 'ความลับแห่งเกาะป่าไม้',
      description: 'เดินทางข้ามสะพานไม้สู่เกาะป่าไม้ และไขปริศนาแห่งธรรมชาติ',
      objectives: [
        { id: 'talk_hunter', text: 'พูดคุยกับนายพรานพงไพรบนเกาะป่าไม้', completed: false },
        { id: 'pray_forest_shrine', text: 'ตอบคำถามที่แท่นอธิษฐานแห่งป่าไม้', completed: false },
        { id: 'open_chest_forest', text: 'ค้นหาและเปิดหีบสมบัติป่าไม้', completed: false }
      ]
    });

    // Quest 5: Volcano Forge Trial
    const q5 = new Quest({
      id: 'q5_volcano',
      title: 'บททดสอบเตาหลอมเพลิง',
      description: 'ข้ามสะพานไปยังเกาะภูเขาไฟและไขปริศนาเตาหลอมเพลิงโบราณ',
      objectives: [
        { id: 'talk_blacksmith', text: 'พูดคุยกับช่างหลอมเพลิงภูเขาไฟ', completed: false },
        { id: 'forge_volcano', text: 'ตอบคำถามไขปริศนาเตาหลอมเพลิง', completed: false },
        { id: 'open_chest_volcano', text: 'ค้นหาและเปิดหีบสมบัติเพลิงภูเขาไฟ', completed: false }
      ]
    });

    // Quest 6: Challenge Guardian Boss
    const q6 = new Quest({
      id: 'q6_boss',
      title: 'การท้าทายมหาผู้พิทักษ์',
      description: 'ทดสอบความรู้ HTML ทั้งหมดกับมหาผู้พิทักษ์และครอบครองมหาสมบัติในตำนาน',
      objectives: [
        { id: 'defeat_boss', text: 'พิชิตมหาผู้พิทักษ์แห่งวิหารโบราณ (5 ข้อ)', completed: false },
        { id: 'open_legendary_chest', text: 'ค้นหาและเปิดมหาสมบัติในตำนาน', completed: false }
      ]
    });

    this.quests.set(q1.id, q1);
    this.quests.set(q2.id, q2);
    this.quests.set(q3.id, q3);
    this.quests.set(q4.id, q4);
    this.quests.set(q5.id, q5);
    this.quests.set(q6.id, q6);

    this.activeQuestId = q1.id;
    q1.status = 'IN_PROGRESS';
  }

  getActiveQuest() {
    if (!this.activeQuestId) return null;
    return this.quests.get(this.activeQuestId);
  }

  completeObjective(questId, objId) {
    const quest = this.quests.get(questId);
    if (!quest) return false;

    const updated = quest.completeObjective(objId);
    if (updated) {
      // Auto advance active quest if completed
      if (quest.isCompleted()) {
        if (questId === 'q1_starter') {
          this.activeQuestId = 'q2_cave';
          this.quests.get('q2_cave').status = 'IN_PROGRESS';
          bridgeUnlockEngine.unlockBridge('bridge_cave_closed', 'เกาะถ้ำลับ');
        } else if (questId === 'q2_cave') {
          this.activeQuestId = 'q3_temple';
          this.quests.get('q3_temple').status = 'IN_PROGRESS';
          bridgeUnlockEngine.unlockBridge('bridge_forest_closed', 'เกาะป่าไม้');
          bridgeUnlockEngine.unlockBridge('bridge_temple_closed', 'วิหารโบราณ');
        } else if (questId === 'q3_temple') {
          this.activeQuestId = 'q4_forest';
          this.quests.get('q4_forest').status = 'IN_PROGRESS';
          bridgeUnlockEngine.unlockBridge('bridge_forest_closed', 'เกาะป่าไม้');
          bridgeUnlockEngine.unlockBridge('bridge_volcano_closed', 'เกาะภูเขาไฟ');
        } else if (questId === 'q4_forest') {
          this.activeQuestId = 'q5_volcano';
          this.quests.get('q5_volcano').status = 'IN_PROGRESS';
          bridgeUnlockEngine.unlockBridge('bridge_volcano_closed', 'เกาะภูเขาไฟ');
        } else if (questId === 'q5_volcano') {
          this.activeQuestId = 'q6_boss';
          this.quests.get('q6_boss').status = 'IN_PROGRESS';
          bridgeUnlockEngine.unlockBridge('bridge_temple_closed', 'วิหารโบราณ');
        }
      }
      this.saveQuestProgress();
      // Persist every quest/objective transition, not only final completion.
      autoSaveManager.onQuestCompletion();
    }
    return updated;
  }

  saveQuestProgress() {
    const data = {
      activeQuestId: this.activeQuestId,
      questsData: Array.from(this.quests.values()).map(q => ({
        id: q.id,
        status: q.status,
        objectives: q.objectives
      }))
    };

    const saved = StorageManager.getProgress() || {};
    saved.quests = data;
    StorageManager.saveProgress(saved);
  }

  loadQuestProgress() {
    const progress = StorageManager.getProgress();
    if (!progress || !progress.quests) return;

    const savedQuests = progress.quests;
    if (savedQuests.activeQuestId) {
      this.activeQuestId = savedQuests.activeQuestId;
    }

    if (savedQuests.questsData) {
      savedQuests.questsData.forEach(sq => {
        const quest = this.quests.get(sq.id);
        if (quest) {
          quest.status = sq.status;
          sq.objectives.forEach(so => {
            const obj = quest.objectives.find(o => o.id === so.id);
            if (obj) obj.completed = so.completed;
          });
        }
      });
    }
  }
}

export const questManager = new QuestManager();
