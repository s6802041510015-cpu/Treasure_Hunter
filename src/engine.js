/**
 * Engine.js - Core Game Engine & Game Loop
 * Features requestAnimationFrame, Delta Time calculation, and separation of Update and Render.
 */

import { CONFIG } from './config.js';
import { World } from './world.js';
import { Camera } from './camera.js';
import { InputManager } from './input.js';
import { CollisionEngine } from './collision.js';
import { Renderer } from './renderer.js';
import { assets } from './assets.js';

export class GameEngine {
  constructor(canvas) {
    this.canvas = canvas;
    
    this.inputManager = new InputManager();
    this.world = new World();
    this.camera = new Camera(canvas.width, canvas.height);
    this.collisionEngine = new CollisionEngine(this.world.tileMap);
    this.renderer = new Renderer(canvas);

    this.camera.follow(this.world.player);

    this.lastTime = 0;
    this.running = false;
    this.fps = 60;
    this.frameCount = 0;
    this.fpsTimer = 0;

    this.handleResize();
    window.addEventListener('resize', () => this.handleResize());
  }

  handleResize() {
    const container = this.canvas.parentElement || document.body;
    const windowW = window.innerWidth;
    const windowH = window.innerHeight;

    // Set canvas dimensions based on aspect ratio
    let targetW = windowW;
    let targetH = windowH;

    // Maintain 16:9 or fit screen nicely
    this.canvas.width = CONFIG.VIEWPORT_WIDTH;
    this.canvas.height = CONFIG.VIEWPORT_HEIGHT;

    this.camera.setViewportSize(this.canvas.width, this.canvas.height);
  }

  async start() {
    await assets.loadAll();
    this.renderer.clear();
    this.running = true;
    this.lastTime = performance.now();
    requestAnimationFrame((time) => this.loop(time));
  }

  stop() {
    this.running = false;
  }

  loop(currentTime) {
    if (!this.running) return;

    // Calculate Delta Time in seconds
    let dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Clamp dt to avoid huge jumps on tab switch or lag spikes (max 100ms)
    if (dt > 0.1) dt = 0.1;

    // FPS Counter
    this.frameCount++;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 1.0) {
      this.fps = this.frameCount;
      this.frameCount = 0;
      this.fpsTimer = 0;
    }

    try {
      // 1. UPDATE LOOP
      this.update(dt);

      // 2. RENDER LOOP
      this.render();

      // 3. Post-frame Input Reset
      this.inputManager.update();
    } catch (err) {
      console.error('[GameEngine] Error in loop frame:', err);
    }

    requestAnimationFrame((time) => this.loop(time));
  }

  update(dt) {
    // Check F3 Debug mode toggle
    if (this.inputManager.isDebugToggled()) {
      this.renderer.toggleDebug();
    }

    // Update World & Player
    this.world.update(dt, this.inputManager, this.collisionEngine);

    // Update Camera position
    this.camera.update(dt);
  }

  render() {
    this.renderer.render(this.world, this.camera, this.collisionEngine, this.fps);
  }
}
