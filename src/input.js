/**
 * Input.js - Reusable Keyboard & Mobile Touch Control Manager
 */

import { soundEngine } from './audio.js';
import { dialogueSystem } from './dialogue.js';

// Shared Touch States across all InputManager instances
const globalTouchDirections = { up: false, down: false, left: false, right: false };
const globalTouchActions = { actionE: false, actionSpace: false, toggleDebug: false };

let isOverlayBound = false;

export class InputManager {
  constructor() {
    this.keys = {};
    this.previousKeys = {};

    this.setupKeyboardListeners();
    this.setupTouchOverlay();
  }

  setupKeyboardListeners() {
    window.addEventListener('keydown', (e) => {
      // Prevent scrolling for game controls
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'KeyW', 'KeyA', 'KeyS', 'KeyD'].includes(e.code)) {
        if (e.code !== 'F12' && e.code !== 'F5') {
          e.preventDefault();
        }
      }

      // Handle F3 Debug toggle
      if (e.code === 'F3') {
        e.preventDefault();
      }

      this.keys[e.code] = true;
    });

    window.addEventListener('keyup', (e) => {
      this.keys[e.code] = false;
    });

    // Clear keys when window loses focus
    window.addEventListener('blur', () => {
      this.keys = {};
      this.previousKeys = {};
    });
  }

  // Create responsive mobile touch overlay
  setupTouchOverlay() {
    let container = document.getElementById('mobile-controls-container');

    if (!container) {
      container = document.createElement('div');
      container.id = 'mobile-controls-container';
      container.className = 'mobile-controls';

      container.innerHTML = `
        <div class="dpad-container">
          <button id="btn-up" class="dpad-btn dpad-up">▲</button>
          <div class="dpad-middle">
            <button id="btn-left" class="dpad-btn dpad-left">◄</button>
            <div class="dpad-center"></div>
            <button id="btn-right" class="dpad-btn dpad-right">►</button>
          </div>
          <button id="btn-down" class="dpad-btn dpad-down">▼</button>
        </div>

        <div class="action-buttons-container">
          <button id="btn-debug" class="action-btn debug-btn">F3 Debug</button>
          <button id="btn-e" class="action-btn">E (สำรวจ)</button>
          <button id="btn-space" class="action-btn space-btn">SPACE</button>
        </div>
      `;

      const parent = document.getElementById('game-container') || document.body;
      parent.appendChild(container);
    }

    if (isOverlayBound) return;
    isOverlayBound = true;

    // Attach touch handlers for D-Pad
    const bindTouchDir = (btnId, dir) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;

      const start = (e) => {
        if (e.cancelable) e.preventDefault();
        globalTouchDirections[dir] = true;
        btn.classList.add('active');
      };
      const end = (e) => {
        if (e.cancelable) e.preventDefault();
        globalTouchDirections[dir] = false;
        btn.classList.remove('active');
      };

      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    };

    bindTouchDir('btn-up', 'up');
    bindTouchDir('btn-down', 'down');
    bindTouchDir('btn-left', 'left');
    bindTouchDir('btn-right', 'right');

    // Attach touch handlers for Action Buttons
    const bindTouchAction = (btnId, actionKey) => {
      const btn = document.getElementById(btnId);
      if (!btn) return;

      const start = (e) => {
        if (e.cancelable) e.preventDefault();
        globalTouchActions[actionKey] = true;
        btn.classList.add('active');
        soundEngine.playClick();

        // Advance dialogue if active
        if (dialogueSystem && dialogueSystem.active) {
          dialogueSystem.handleNext();
        }
      };
      const end = (e) => {
        if (e.cancelable) e.preventDefault();
        globalTouchActions[actionKey] = false;
        btn.classList.remove('active');
      };

      btn.addEventListener('touchstart', start, { passive: false });
      btn.addEventListener('touchend', end, { passive: false });
      btn.addEventListener('touchcancel', end, { passive: false });
      btn.addEventListener('mousedown', start);
      btn.addEventListener('mouseup', end);
      btn.addEventListener('mouseleave', end);
    };

    bindTouchAction('btn-e', 'actionE');
    bindTouchAction('btn-space', 'actionSpace');
    bindTouchAction('btn-debug', 'toggleDebug');
  }

  // Called at the end of each frame
  update() {
    this.previousKeys = { ...this.keys };
  }

  // Check if key is currently held down
  isKeyDown(code) {
    return !!this.keys[code];
  }

  // Check if key was freshly pressed in this frame
  isKeyPressed(code) {
    return !!this.keys[code] && !this.previousKeys[code];
  }

  // Check directional input combining keyboard & touch
  getMovementAxis() {
    let dx = 0;
    let dy = 0;

    if (this.isKeyDown('KeyW') || this.isKeyDown('ArrowUp') || globalTouchDirections.up) {
      dy -= 1;
    }
    if (this.isKeyDown('KeyS') || this.isKeyDown('ArrowDown') || globalTouchDirections.down) {
      dy += 1;
    }
    if (this.isKeyDown('KeyA') || this.isKeyDown('ArrowLeft') || globalTouchDirections.left) {
      dx -= 1;
    }
    if (this.isKeyDown('KeyD') || this.isKeyDown('ArrowRight') || globalTouchDirections.right) {
      dx += 1;
    }

    return { dx, dy };
  }

  isActionPressed() {
    const pressed = this.isKeyPressed('KeyE') || this.isKeyPressed('Space') || globalTouchActions.actionE || globalTouchActions.actionSpace;
    if (globalTouchActions.actionE) globalTouchActions.actionE = false;
    if (globalTouchActions.actionSpace) globalTouchActions.actionSpace = false;
    return pressed;
  }

  // Check F3 debug toggle trigger
  isDebugToggled() {
    const pressed = this.isKeyPressed('F3') || globalTouchActions.toggleDebug;
    if (globalTouchActions.toggleDebug) {
      globalTouchActions.toggleDebug = false; // Reset mobile trigger
    }
    return pressed;
  }
}

