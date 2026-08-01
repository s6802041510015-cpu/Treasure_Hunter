/**
 * Collision.js - Collision Engine & Wall Sliding Response
 */

import { CONFIG } from './config.js';
import { soundEngine } from './audio.js';

export class CollisionEngine {
  constructor(tileMap) {
    this.tileMap = tileMap;
  }

  // Check if two AABB bounding boxes overlap
  checkAABB(boxA, boxB) {
    return (
      boxA.x < boxB.x + boxB.width &&
      boxA.x + boxA.width > boxB.x &&
      boxA.y < boxB.y + boxB.height &&
      boxA.y + boxA.height > boxB.y
    );
  }

  // Check if a specific AABB box collides with any solid tile in the TileMap
  checkTileCollision(box) {
    const ts = CONFIG.TILE_SIZE;
    
    const startTileX = Math.floor(box.x / ts);
    const endTileX = Math.floor((box.x + box.width - 0.01) / ts);
    const startTileY = Math.floor(box.y / ts);
    const endTileY = Math.floor((box.y + box.height - 0.01) / ts);

    const collidingTiles = [];

    for (let ty = startTileY; ty <= endTileY; ty++) {
      for (let tx = startTileX; tx <= endTileX; tx++) {
        if (this.tileMap.isSolid(tx, ty)) {
          collidingTiles.push({
            tx,
            ty,
            box: {
              x: tx * ts,
              y: ty * ts,
              width: ts,
              height: ts
            }
          });
        }
      }
    }

    return collidingTiles;
  }

  // Move entity with axis separation and sliding collision
  moveAndSlide(entity, dt) {
    const ts = CONFIG.TILE_SIZE;
    const worldWidth = this.tileMap.width * ts;
    const worldHeight = this.tileMap.height * ts;

    // --- 1. X-Axis Movement ---
    const originalX = entity.x;
    entity.x += entity.vx * dt;

    // Check Map Boundary Collision (X)
    let bounds = entity.getBounds();
    if (bounds.x < 0) {
      entity.x = -entity.collisionBox.offsetX;
      soundEngine.playBump();
    } else if (bounds.x + bounds.width > worldWidth) {
      entity.x = worldWidth - entity.collisionBox.width - entity.collisionBox.offsetX;
      soundEngine.playBump();
    }

    // Check Tile Collisions (X)
    bounds = entity.getBounds();
    let collisionsX = this.checkTileCollision(bounds);
    if (collisionsX.length > 0) {
      // Revert X movement to previous position
      entity.x = originalX;
      entity.vx = 0;
      soundEngine.playBump();
    }

    // --- 2. Y-Axis Movement ---
    const originalY = entity.y;
    entity.y += entity.vy * dt;

    // Check Map Boundary Collision (Y)
    bounds = entity.getBounds();
    if (bounds.y < 0) {
      entity.y = -entity.collisionBox.offsetY;
      soundEngine.playBump();
    } else if (bounds.y + bounds.height > worldHeight) {
      entity.y = worldHeight - entity.collisionBox.height - entity.collisionBox.offsetY;
      soundEngine.playBump();
    }

    // Check Tile Collisions (Y)
    bounds = entity.getBounds();
    let collisionsY = this.checkTileCollision(bounds);
    if (collisionsY.length > 0) {
      // Revert Y movement to previous position
      entity.y = originalY;
      entity.vy = 0;
      soundEngine.playBump();
    }
  }
}
