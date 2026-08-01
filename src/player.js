/**
 * Player.js - Player Controller with State Machine & Animation
 */

import { Entity } from './entity.js';
import { CONFIG } from './config.js';
import { Animation, AnimationController } from './animation.js';
import { assets } from './assets.js';
import { soundEngine } from './audio.js';

export class Player extends Entity {
  constructor(x = 18 * 32, y = 18 * 32) {
    super(x, y, CONFIG.PLAYER_WIDTH, CONFIG.PLAYER_HEIGHT);

    this.speed = CONFIG.PLAYER_SPEED;
    this.direction = 'down'; // 'down', 'up', 'left', 'right'
    this.state = 'idle'; // 'idle', 'walk'

    // Fine-tuned collision box at player's feet
    this.collisionBox = {
      offsetX: 6,
      offsetY: 18,
      width: 20,
      height: 12
    };

    this.footstepTimer = 0;

    this.setupAnimations();
  }

  setupAnimations() {
    this.animController = new AnimationController();

    // Spritesheet rows: 0: Down, 1: Up, 2: Left, 3: Right
    // Column frames: 0: Idle, 1, 2, 3: Walk
    this.animController.add('idle_down', new Animation([0], 0.15));
    this.animController.add('walk_down', new Animation([0, 1, 2, 3], 0.12));

    this.animController.add('idle_up', new Animation([4], 0.15));
    this.animController.add('walk_up', new Animation([4, 5, 6, 7], 0.12));

    this.animController.add('idle_left', new Animation([8], 0.15));
    this.animController.add('walk_left', new Animation([8, 9, 10, 11], 0.12));

    this.animController.add('idle_right', new Animation([12], 0.15));
    this.animController.add('walk_right', new Animation([12, 13, 14, 15], 0.12));

    this.animController.play('idle_down');
  }

  handleInput(inputManager) {
    const { dx, dy } = inputManager.getMovementAxis();

    if (dx !== 0 || dy !== 0) {
      this.state = 'walk';

      // Normalize diagonal speed vector so diagonal movement isn't faster
      let len = Math.hypot(dx, dy);
      this.vx = (dx / len) * this.speed;
      this.vy = (dy / len) * this.speed;

      // Set primary facing direction
      if (Math.abs(dx) > Math.abs(dy)) {
        this.direction = dx > 0 ? 'right' : 'left';
      } else if (dy !== 0) {
        this.direction = dy > 0 ? 'down' : 'up';
      }
    } else {
      this.state = 'idle';
      this.vx = 0;
      this.vy = 0;
    }
  }

  update(dt, inputManager, collisionEngine) {
    this.handleInput(inputManager);

    // Apply movement with AABB collision and wall-sliding
    if (collisionEngine) {
      collisionEngine.moveAndSlide(this, dt);
    } else {
      super.update(dt);
    }

    // Update animation state
    const animName = `${this.state}_${this.direction}`;
    this.animController.play(animName);
    this.animController.update(dt);

    // Footstep audio timing
    if (this.state === 'walk') {
      this.footstepTimer += dt;
      if (this.footstepTimer >= 0.28) {
        this.footstepTimer = 0;
        let surface = 'grass';
        if (collisionEngine && collisionEngine.tileMap) {
          const ts = CONFIG.TILE_SIZE;
          const tileX = Math.floor((this.x + 16) / ts);
          const tileY = Math.floor((this.y + 24) / ts);
          const tileId = collisionEngine.tileMap.getTileAt(tileX, tileY);
          const { TILES } = CONFIG;
          if (tileId === TILES.WOODEN_BRIDGE || tileId === TILES.FENCE) surface = 'bridge';
          else if (tileId === TILES.TEMPLE_STONE || tileId === TILES.STONE_BRIDGE || tileId === TILES.ROCK || tileId === TILES.CAVE_FLOOR) surface = 'stone';
          else if (tileId === TILES.SAND || tileId === TILES.DIRT_PATH) surface = 'sand';
        }
        soundEngine.playFootstep(surface);
      }
    } else {
      this.footstepTimer = 0;
    }
  }

  render(ctx, camera) {
    const screenX = Math.round(this.x - camera.x);
    const screenY = Math.round(this.y - camera.y);

    const sheetCanvas = assets.getTileCanvas('player_spritesheet');
    const frameIndex = this.animController.getCurrentFrame();

    // Calculate source rect in spritesheet
    const col = frameIndex % 4;
    const row = Math.floor(frameIndex / 4);

    const srcX = col * 32;
    const srcY = row * 32;

    ctx.drawImage(
      sheetCanvas,
      srcX, srcY, 32, 32,
      screenX, screenY, this.width, this.height
    );
  }
}
