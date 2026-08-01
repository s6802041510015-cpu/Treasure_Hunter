/**
 * Animation.js - Animation & Sprite State Controller
 */

export class Animation {
  constructor(frames, frameDuration = 0.15, loop = true) {
    this.frames = frames; // Array of frame indices (e.g., [0, 1, 2, 3])
    this.frameDuration = frameDuration; // Duration of each frame in seconds
    this.loop = loop;
  }
}

export class AnimationController {
  constructor() {
    this.animations = {};
    this.currentAnim = null;
    this.currentAnimName = '';
    this.elapsedTime = 0;
    this.currentFrameIndex = 0;
  }

  add(name, animation) {
    this.animations[name] = animation;
    if (!this.currentAnim) {
      this.play(name);
    }
  }

  play(name, forceReset = false) {
    if (this.currentAnimName === name && !forceReset) return;

    if (this.animations[name]) {
      this.currentAnimName = name;
      this.currentAnim = this.animations[name];
      this.currentFrameIndex = 0;
      this.elapsedTime = 0;
    }
  }

  update(dt) {
    if (!this.currentAnim) return;

    this.elapsedTime += dt;
    if (this.elapsedTime >= this.currentAnim.frameDuration) {
      this.elapsedTime -= this.currentAnim.frameDuration;

      if (this.currentFrameIndex < this.currentAnim.frames.length - 1) {
        this.currentFrameIndex++;
      } else if (this.currentAnim.loop) {
        this.currentFrameIndex = 0;
      }
    }
  }

  getCurrentFrame() {
    if (!this.currentAnim) return 0;
    return this.currentAnim.frames[this.currentFrameIndex];
  }
}
