/**
 * Entity.js - Generic Base Entity Class
 * Base class for Player and future entities (NPCs, Chests, Items)
 */

export class Entity {
  constructor(x = 0, y = 0, width = 32, height = 32) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = height;
    
    this.vx = 0;
    this.vy = 0;
    
    this.active = true;
    
    // Collision box (relative to x, y)
    this.collisionBox = {
      offsetX: 4,
      offsetY: 16,
      width: 24,
      height: 14
    };
  }

  // Get world-space AABB collision box
  getBounds() {
    return {
      x: this.x + this.collisionBox.offsetX,
      y: this.y + this.collisionBox.offsetY,
      width: this.collisionBox.width,
      height: this.collisionBox.height
    };
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
  }

  render(ctx, camera) {
    // Override in subclasses
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    ctx.fillStyle = '#ff00ff';
    ctx.fillRect(screenX, screenY, this.width, this.height);
  }
}
