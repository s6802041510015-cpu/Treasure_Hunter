/**
 * Profile.js - Player Profile Data Model
 */

import { StorageManager } from './storage.js';

export class PlayerProfile {
  constructor({
    id = null,
    fullName = '',
    studentId = '',
    className = '',
    nickname = '',
    createdAt = null,
    lastLogin = null
  }) {
    this.id = id || `PLAYER_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    this.fullName = fullName.trim();
    this.studentId = studentId.trim();
    this.className = className.trim();
    this.nickname = nickname.trim();
    this.createdAt = createdAt || new Date().toISOString();
    this.lastLogin = lastLogin || new Date().toISOString();
  }

  static create(fullName, studentId, className, nickname) {
    const profile = new PlayerProfile({
      fullName,
      studentId,
      className,
      nickname,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    });

    StorageManager.saveProfile(profile);
    return profile;
  }

  static load() {
    const raw = StorageManager.getProfile();
    if (!raw) return null;

    const profile = new PlayerProfile(raw);
    profile.updateLastLogin();
    return profile;
  }

  updateLastLogin() {
    this.lastLogin = new Date().toISOString();
    StorageManager.saveProfile(this);
  }

  isValid() {
    return (
      this.fullName.length > 0 &&
      this.studentId.length > 0 &&
      this.className.length > 0 &&
      this.nickname.length > 0
    );
  }
}
