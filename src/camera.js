/**
 * Camera.js - Smooth Follow Camera System
 */

import { CONFIG } from './config.js';

export class Camera {
  constructor(viewportWidth = CONFIG.VIEWPORT_WIDTH, viewportHeight = CONFIG.VIEWPORT_HEIGHT) {
    this.x = 0;
    this.y = 0;
    this.viewportWidth = viewportWidth;
    this.viewportHeight = viewportHeight;
    this.target = null;
    
    this.worldWidth = CONFIG.MAP_WIDTH * CONFIG.TILE_SIZE;
    this.worldHeight = CONFIG.MAP_HEIGHT * CONFIG.TILE_SIZE;
    
    this.lerpSpeed = CONFIG.CAMERA_LERP;
  }

  setViewportSize(width, height) {
    this.viewportWidth = width;
    this.viewportHeight = height;
  }

  setWorldBounds(width, height) {
    this.worldWidth = width;
    this.worldHeight = height;
  }

  follow(target) {
    this.target = target;
    if (this.target) {
      // Snap immediately to target on initial follow
      this.x = this.target.x + this.target.width / 2 - this.viewportWidth / 2;
      this.y = this.target.y + this.target.height / 2 - this.viewportHeight / 2;
      this.clamp();
    }
  }

  update(dt) {
    if (!this.target) return;

    // Target center coordinates
    const targetCenterX = this.target.x + this.target.width / 2;
    const targetCenterY = this.target.y + this.target.height / 2;

    // Desired camera top-left position
    const desiredX = targetCenterX - this.viewportWidth / 2;
    const desiredY = targetCenterY - this.viewportHeight / 2;

    // Smooth linear interpolation (lerp)
    this.x += (desiredX - this.x) * (1 - Math.exp(-this.lerpSpeed * 60 * dt));
    this.y += (desiredY - this.y) * (1 - Math.exp(-this.lerpSpeed * 60 * dt));

    this.clamp();
  }

  clamp() {
    // Clamp X axis
    if (this.worldWidth <= this.viewportWidth) {
      this.x = (this.worldWidth - this.viewportWidth) / 2;
    } else {
      this.x = Math.max(0, Math.min(this.x, this.worldWidth - this.viewportWidth));
    }

    // Clamp Y axis
    if (this.worldHeight <= this.viewportHeight) {
      this.y = (this.worldHeight - this.viewportHeight) / 2;
    } else {
      this.y = Math.max(0, Math.min(this.y, this.worldHeight - this.viewportHeight));
    }
  }

  worldToScreen(worldX, worldY) {
    return {
      x: Math.round(worldX - this.x),
      y: Math.round(worldY - this.y)
    };
  }

  screenToWorld(screenX, screenY) {
    return {
      x: screenX + this.x,
      y: screenY + this.y
    };
  }
}
