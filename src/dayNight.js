/**
 * DayNight.js - Day & Night Cycle Lighting Engine
 * Manages smooth visual time transitions (Dawn -> Day -> Dusk -> Night)
 * with localized ambient light source illumination (campfires, glowing crystals).
 */

import { CONFIG } from './config.js';

export class DayNightCycle {
  constructor(dayLengthSeconds = 240) {
    this.dayLength = dayLengthSeconds; // 240 seconds per full 24-hour cycle
    this.time = 0.35; // Start at 08:24 AM
    this.offscreenCanvas = document.createElement('canvas');
  }

  update(dt) {
    this.time += dt / this.dayLength;
    if (this.time >= 1.0) {
      this.time %= 1.0;
    }
  }

  getFormattedTime() {
    const totalMinutes = Math.floor(this.time * 24 * 60);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const hoursStr = String(hours).padStart(2, '0');
    const minsStr = String(minutes).padStart(2, '0');
    return `${hoursStr}:${minsStr} น.`;
  }

  getTimeOfDayName() {
    const hour = this.time * 24;
    if (hour >= 5 && hour < 8) return '🌅 ยามเช้า (Dawn)';
    if (hour >= 8 && hour < 17) return '☀️ กลางวัน (Day)';
    if (hour >= 17 && hour < 20) return '🌇 ยามเย็น (Dusk)';
    return '🌙 กลางคืน (Night)';
  }

  getLightingOverlay() {
    const hour = this.time * 24;
    // Calculate light level and color
    let r = 0, g = 0, b = 0, alpha = 0;

    if (hour >= 6 && hour < 8) {
      // Dawn transition (Warm sunrise)
      const progress = (hour - 6) / 2;
      r = 245; g = 158; b = 11;
      alpha = 0.25 * (1 - progress);
    } else if (hour >= 8 && hour < 17) {
      // Full Day (Clear light)
      alpha = 0.0;
    } else if (hour >= 17 && hour < 20) {
      // Dusk transition (Purple Sunset)
      const progress = (hour - 17) / 3;
      r = 124; g = 58; b = 237;
      alpha = 0.35 * progress;
    } else {
      // Night time (Dark Deep Navy Blue)
      let nightIntensity = 0.55;
      if (hour >= 23 || hour < 4) nightIntensity = 0.65;
      r = 15; g = 23; b = 42;
      alpha = nightIntensity;
    }

    return { r, g, b, alpha };
  }

  renderOverlay(ctx, viewportWidth, viewportHeight, lightSources = [], camera) {
    const { r, g, b, alpha } = this.getLightingOverlay();
    if (alpha <= 0.02) return; // Full daylight, no overlay needed

    ctx.save();

    if (lightSources.length === 0 || alpha < 0.2) {
      // Simple color fill overlay
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      ctx.fillRect(0, 0, viewportWidth, viewportHeight);
    } else {
      // Advanced Night Lighting with Light Cutout Radii for campfires & crystals
      if (this.offscreenCanvas.width !== viewportWidth || this.offscreenCanvas.height !== viewportHeight) {
        this.offscreenCanvas.width = viewportWidth;
        this.offscreenCanvas.height = viewportHeight;
      }
      const offCtx = this.offscreenCanvas.getContext('2d');
      offCtx.clearRect(0, 0, viewportWidth, viewportHeight);

      offCtx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
      offCtx.fillRect(0, 0, viewportWidth, viewportHeight);

      offCtx.globalCompositeOperation = 'destination-out';

      lightSources.forEach(source => {
        const screenX = source.x - camera.x;
        const screenY = source.y - camera.y;

        if (
          screenX > -100 &&
          screenX < viewportWidth + 100 &&
          screenY > -100 &&
          screenY < viewportHeight + 100
        ) {
          const grad = offCtx.createRadialGradient(
            screenX, screenY, 10,
            screenX, screenY, source.radius || 90
          );
          grad.addColorStop(0, 'rgba(0, 0, 0, 1.0)');
          grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.6)');
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          offCtx.fillStyle = grad;
          offCtx.beginPath();
          offCtx.arc(screenX, screenY, source.radius || 90, 0, Math.PI * 2);
          offCtx.fill();
        }
      });

      ctx.drawImage(this.offscreenCanvas, 0, 0);
    }

    ctx.restore();
  }
}
