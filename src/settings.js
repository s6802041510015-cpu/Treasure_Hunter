/**
 * Settings.js - Audio & Controls Configuration Manager
 */

import { StorageManager } from './storage.js';
import { soundEngine } from './audio.js';

export class SettingsManager {
  constructor() {
    this.settings = StorageManager.getSettings();
    this.applySettings();
  }

  applySettings() {
    soundEngine.enabled = this.settings.soundEnabled;
  }

  toggleSound() {
    this.settings.soundEnabled = !this.settings.soundEnabled;
    this.applySettings();
    StorageManager.saveSettings(this.settings);
    return this.settings.soundEnabled;
  }

  setVolume(volume) {
    this.settings.volume = Math.max(0, Math.min(1, volume));
    StorageManager.saveSettings(this.settings);
  }

  getSettings() {
    return this.settings;
  }
}

export const settingsManager = new SettingsManager();
