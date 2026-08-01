/**
 * objective.js - Objective Tracker HUD Component
 * Renders active quest title and objective checklist items on the top-left overlay.
 */

import { questManager } from './quest.js';

export class ObjectiveTracker {
  render(ctx, viewportWidth, viewportHeight) {
    const activeQuest = questManager.getActiveQuest();
    if (!activeQuest) return;

    ctx.save();

    // Box Dimensions & Position (Top-Left under Location panel)
    const boxX = 12;
    const boxY = 102;
    const boxWidth = 310;
    const boxHeight = 24 + activeQuest.objectives.length * 20 + 8;

    // Semi-transparent RPG Dark Box
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(boxX, boxY, boxWidth, boxHeight);
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(boxX, boxY, boxWidth, boxHeight);

    // Active Quest Header
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 13px "Sarabun", sans-serif';
    ctx.fillText(`📜 ภารกิจ: ${activeQuest.title}`, boxX + 10, boxY + 18);

    // Objective Items
    activeQuest.objectives.forEach((obj, idx) => {
      const lineY = boxY + 38 + idx * 20;

      if (obj.completed) {
        ctx.fillStyle = '#4ade80'; // Bright Green
        ctx.font = 'bold 12px "Sarabun", sans-serif';
        ctx.fillText(`☑ ${obj.text}`, boxX + 16, lineY);
      } else {
        ctx.fillStyle = '#f8fafc'; // Clean White
        ctx.font = '12px "Sarabun", sans-serif';
        ctx.fillText(`☐ ${obj.text}`, boxX + 16, lineY);
      }
    });

    ctx.restore();
  }
}

export const objectiveTracker = new ObjectiveTracker();
