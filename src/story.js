/**
 * story.js - Story Events & Progression Controller
 * Manages beginning story dialogues, intro sequences, and story unlocks.
 */

import { dialogueSystem } from './dialogue.js';
import { questManager } from './quest.js';
import { StorageManager } from './storage.js';
import { bridgeUnlockEngine } from './bridgeUnlock.js';

export class StoryController {
  constructor() {
    this.introShown = false;
    this.loadStoryState();
  }

  loadStoryState() {
    const progress = StorageManager.getProgress();
    if (progress && progress.introShown) {
      this.introShown = true;
    }
  }

  saveStoryState() {
    const progress = StorageManager.getProgress() || {};
    progress.introShown = true;
    StorageManager.saveProgress(progress);
  }

  triggerBeginningStoryIfNeeded() {
    if (this.introShown) return;

    this.introShown = true;
    this.saveStoryState();

    // Intro Dialogue
    const introNPC = {
      name: 'ผู้พิทักษ์ตำนานเกาะ',
      title: 'จิตวิญญาณแห่งเกาะ',
      color: '#f59e0b',
      icon: '✨'
    };

    const lines = [
      'ยินดีต้อนรับนักผจญภัยผู้กล้าหาญสู่ดินแดนเกาะมหาสมบัติ!',
      'เกาะแห่งนี้ซ่อนสมบัติโบราณและอารยธรรมลึกลับที่สาบสูญไปนานนับพันปี...',
      'แต่ก่อนที่เจ้าจะก้าวสู่การค้นหาสมบัติ เจ้าต้องพิสูจน์ตนเองเสียก่อน',
      'ภารกิจแรกของเจ้าคือ: ออกสำรวจเกาะเริ่มต้น พูดคุยกับชาวเมือง และตามหาหีบสมบัติใบแรก!'
    ];

    setTimeout(() => {
      dialogueSystem.startDialogue(introNPC, lines, () => {
        questManager.saveQuestProgress();
      });
    }, 500);
  }

  updateWorldStoryUnlocks(worldMap) {
    if (!worldMap || !worldMap.bridgeManager) return;

    // Check quest 1 completion -> unlock Cave Bridge
    const q1 = questManager.quests.get('q1_starter');
    if (q1 && q1.isCompleted()) {
      bridgeUnlockEngine.unlockBridge('bridge_cave_closed', 'เกาะถ้ำลับ');
    }

    // Check quest 2 completion -> unlock Forest Bridge & Temple Bridge
    const q2 = questManager.quests.get('q2_cave');
    if (q2 && q2.isCompleted()) {
      bridgeUnlockEngine.unlockBridge('bridge_forest_closed', 'เกาะป่าไม้');
      bridgeUnlockEngine.unlockBridge('bridge_temple_closed', 'วิหารโบราณ');
    }

    // Check quest 3 or 4 completion -> unlock Volcano Bridge
    const q3 = questManager.quests.get('q3_temple');
    const q4 = questManager.quests.get('q4_forest');
    if ((q3 && q3.isCompleted()) || (q4 && q4.isCompleted())) {
      bridgeUnlockEngine.unlockBridge('bridge_volcano_closed', 'เกาะภูเขาไฟ');
    }
  }
}

export const storyController = new StoryController();
