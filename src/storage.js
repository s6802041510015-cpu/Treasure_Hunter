/**
 * Storage.js - LocalStorage Manager for Player Profiles & Game State
 */

const STORAGE_KEYS = {
  PROFILE: 'th_player_profile',
  PROGRESS: 'th_game_progress',
  SETTINGS: 'th_game_settings'
};

export class StorageManager {
  static getProfile() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Failed to read profile from localStorage:', e);
      return null;
    }
  }

  static saveProfile(profile) {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
      return true;
    } catch (e) {
      console.error('Failed to save profile to localStorage:', e);
      return false;
    }
  }

  static hasSaveData() {
    return !!this.getProfile();
  }

  static getSettings() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      return data ? JSON.parse(data) : { soundEnabled: true, musicEnabled: true, volume: 0.8 };
    } catch (e) {
      return { soundEnabled: true, musicEnabled: true, volume: 0.8 };
    }
  }

  static saveSettings(settings) {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      return true;
    } catch (e) {
      return false;
    }
  }

  static getProgress() {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROGRESS);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  }

  static saveProgress(progressData) {
    try {
      localStorage.setItem(STORAGE_KEYS.PROGRESS, JSON.stringify(progressData));
      return true;
    } catch (e) {
      return false;
    }
  }

  static clearAll() {
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
    localStorage.removeItem(STORAGE_KEYS.PROGRESS);
  }
}
