/**
 * Loading.js - Animated Loading Screen
 * Displays loading bar, animated character, and smoothly transitions to gameplay
 */

import { assets } from './assets.js';

export class LoadingScreen {
  constructor(containerElement, onComplete) {
    this.container = containerElement;
    this.onComplete = onComplete;
    this.progress = 0;
    this.loadingDiv = null;
    this.animationFrame = null;
  }

  show() {
    this.loadingDiv = document.createElement('div');
    this.loadingDiv.id = 'loading-screen';
    this.loadingDiv.className = 'loading-screen-overlay';

    this.loadingDiv.innerHTML = `
      <div class="loading-card">
        <div class="loading-character-sprite">
          <div class="pixel-hero-walk"></div>
        </div>
        <h2 class="loading-title">กำลังเตรียมการผจญภัย...</h2>
        <div class="loading-bar-container">
          <div id="loading-bar-fill" class="loading-bar-fill" style="width: 0%;"></div>
        </div>
        <div id="loading-text-percent" class="loading-percent">0%</div>
        <p class="loading-subhint">กำลังโหลดเกาะ และแผนที่โลก 2D...</p>
      </div>
    `;

    document.body.appendChild(this.loadingDiv);

    this.animateLoading();
  }

  animateLoading() {
    let current = 0;
    const interval = setInterval(() => {
      current += Math.random() * 15 + 10;
      if (current >= 100) {
        current = 100;
        clearInterval(interval);
        
        const fill = document.getElementById('loading-bar-fill');
        const text = document.getElementById('loading-text-percent');
        if (fill) fill.style.width = '100%';
        if (text) text.innerText = '100% พร้อมออกผจญภัย!';

        setTimeout(() => {
          this.hide();
          if (this.onComplete) this.onComplete();
        }, 500);
      } else {
        const fill = document.getElementById('loading-bar-fill');
        const text = document.getElementById('loading-text-percent');
        if (fill) fill.style.width = `${Math.floor(current)}%`;
        if (text) text.innerText = `${Math.floor(current)}%`;
      }
    }, 120);
  }

  hide() {
    if (this.loadingDiv && this.loadingDiv.parentNode) {
      this.loadingDiv.parentNode.removeChild(this.loadingDiv);
    }
  }
}
