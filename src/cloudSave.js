/** Dual localStorage + Google Sheets save coordinator for game events. */

import { StorageManager } from './storage.js';
import { PlayerProfile } from './profile.js';
import { scoreManager } from './score.js';
import { coinEngine } from './coin.js';
import { questManager } from './quest.js';
import { chestManager } from './chest.js';
import { badgeManager } from './badges.js';
import { inventoryEngine } from './inventory.js';
import { bridgeUnlockEngine } from './bridgeUnlock.js';
import { syncManager } from './sync.js';
import {
  registerPlayer,
  saveQuestion,
  saveSession,
  startSession,
  updateProgress,
  finishGame as finishGameApi,
  resumePlayer
} from './api.js';

export class CloudSaveManager {
  constructor() {
    const progress = StorageManager.getProgress() || {};
    this.totalPlayTimeSeconds = Number(progress.playTimeSeconds) || 0;
    this.sessionPlayTimeSeconds = 0;
    this.sessionStartTime = null;
    this.currentSessionId = null;
    this.questionLogs = this.loadQuestionLogs();
    setInterval(() => {
      this.totalPlayTimeSeconds += 1;
      if (this.sessionStartTime) this.sessionPlayTimeSeconds += 1;
    }, 1000);
  }

  getFormattedPlayTime() {
    const hours = Math.floor(this.totalPlayTimeSeconds / 3600);
    const minutes = Math.floor((this.totalPlayTimeSeconds % 3600) / 60);
    const seconds = this.totalPlayTimeSeconds % 60;
    return hours ? `${hours} ชั่วโมง ${minutes} นาที ${seconds} วินาที` : `${minutes} นาที ${seconds} วินาที`;
  }

  loadQuestionLogs() {
    try { return JSON.parse(localStorage.getItem('th_question_logs') || '[]'); }
    catch (_) { return []; }
  }

  saveQuestionLogsLocally() {
    try { localStorage.setItem('th_question_logs', JSON.stringify(this.questionLogs)); }
    catch (error) { console.error('[CloudSave] Could not store question log:', error); }
  }

  getIslandName(stage) {
    return ({
      1: 'Beginner Island',
      2: 'Village Island',
      3: 'Treasure Beach Island',
      4: 'Volcano Island',
      5: 'Temple Island'
    })[stage] || 'Beginner Island';
  }

  getPlayersRowPayload(gameStatus = 'In Progress') {
    const profile = PlayerProfile.load() || {
      id: 'PLAYER_GUEST', studentId: 'GUEST', fullName: 'Guest Player', nickname: 'Guest', className: ''
    };
    const stats = scoreManager.getStats();
    const answered = (stats.correctCount || 0) + (stats.wrongCount || 0);
    const openedChests = chestManager.chests
      ? chestManager.chests.filter(chest => chest.isOpen).map(chest => chest.id)
      : [];
    const unlockedIslands = bridgeUnlockEngine.unlockedIslands
      ? Array.from(bridgeUnlockEngine.unlockedIslands)
      : [this.getIslandName(stats.stage)];
    const activeQuest = questManager.getActiveQuest();

    return {
      Timestamp: new Date().toISOString(),
      PlayerID: profile.id || `PLAYER_${profile.studentId}`,
      StudentID: profile.studentId || 'GUEST',
      FullName: profile.fullName || '',
      Nickname: profile.nickname || '',
      Class: profile.className || '',
      CurrentIsland: this.getIslandName(stats.stage || 1),
      CurrentQuest: activeQuest?.title || '',
      CurrentStage: stats.stage || 1,
      Score: stats.score || 0,
      MaxScore: Math.max(10, answered) * 30,
      Correct: stats.correctCount || 0,
      Wrong: stats.wrongCount || 0,
      Percentage: answered ? (stats.correctCount || 0) / answered : 0,
      Coins: coinEngine.getCoins() || 0,
      Lives: 3,
      Badges: badgeManager.getUnlockedList().filter(b => b.unlocked).map(b => b.id),
      Inventory: inventoryEngine.getSavedState(),
      OpenedChests: openedChests,
      UnlockedIslands: unlockedIslands,
      PlayTime: this.totalPlayTimeSeconds,
      GameStatus: gameStatus,
      LastLogin: new Date().toISOString()
    };
  }

  async savePlayerRegistration(profile) {
    if (profile) StorageManager.saveProfile(profile);
    const payload = this.getPlayersRowPayload('Registered');
    if (profile) {
      payload.PlayerID = profile.id;
      payload.StudentID = profile.studentId;
      payload.FullName = profile.fullName;
      payload.Nickname = profile.nickname;
      payload.Class = profile.className;
    }
    return syncManager.pushSave('registerPlayer', payload, registerPlayer);
  }

  /** A gameplay launch creates one row; later calls update it by SessionID. */
  async beginSession(profile, status = 'In Progress') {
    if (this.currentSessionId) return this.currentSessionId;
    const currentProfile = profile || PlayerProfile.load() || { id: 'PLAYER_GUEST', studentId: 'GUEST' };
    this.sessionStartTime = Date.now();
    this.sessionPlayTimeSeconds = 0;
    this.currentSessionId = `SESS_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    await syncManager.pushSave('startSession', {
      SessionID: this.currentSessionId,
      PlayerID: currentProfile.id || `PLAYER_${currentProfile.studentId}`,
      StudentID: currentProfile.studentId || 'GUEST',
      StartTime: new Date(this.sessionStartTime).toISOString(),
      PlayTime: 0,
      Status: status
    }, startSession);
    return this.currentSessionId;
  }

  async saveGameSession(status = 'In Progress') {
    const profile = PlayerProfile.load() || { id: 'PLAYER_GUEST', studentId: 'GUEST' };
    if (!this.currentSessionId) await this.beginSession(profile, status);
    const stats = scoreManager.getStats();
    const answered = (stats.correctCount || 0) + (stats.wrongCount || 0);
    return syncManager.pushSave('saveSession', {
      SessionID: this.currentSessionId,
      PlayerID: profile.id || `PLAYER_${profile.studentId}`,
      StudentID: profile.studentId || 'GUEST',
      StartTime: new Date(this.sessionStartTime).toISOString(),
      EndTime: status === 'In Progress' ? '' : new Date().toISOString(),
      PlayTime: this.sessionPlayTimeSeconds,
      FinalScore: stats.score || 0,
      MaxScore: Math.max(10, answered) * 30,
      Correct: stats.correctCount || 0,
      Wrong: stats.wrongCount || 0,
      Coins: coinEngine.getCoins() || 0,
      IslandReached: this.getIslandName(stats.stage || 1),
      QuestReached: questManager.getActiveQuest()?.title || '',
      Badges: badgeManager.getUnlockedList().filter(b => b.unlocked).map(b => b.id),
      Status: status
    }, saveSession);
  }

  saveGameStart() {
    return this.saveProgress('Game Started', 'Started');
  }

  async logQuestionAnswer(questionData, selectedAnswerIndex, isCorrect, timeUsedSeconds = 0) {
    const profile = PlayerProfile.load() || { id: 'PLAYER_GUEST', studentId: 'GUEST' };
    const choices = questionData.choices || questionData.options || [];
    const correctIndex = questionData.correctIndex ?? questionData.answer;
    const questionLog = {
      Timestamp: new Date().toISOString(),
      PlayerID: profile.id || `PLAYER_${profile.studentId}`,
      StudentID: profile.studentId || 'GUEST',
      QuestionID: questionData.id || questionData.questionId || `Q_${Date.now()}`,
      Category: questionData.category || 'HTML',
      Difficulty: questionData.difficulty || 'EASY',
      QuestionType: questionData.type || 'MULTIPLE_CHOICE',
      Question: questionData.question || '',
      SelectedAnswer: choices[selectedAnswerIndex] ?? selectedAnswerIndex,
      CorrectAnswer: choices[correctIndex] ?? correctIndex,
      Result: isCorrect ? 'Correct' : 'Wrong',
      Score: isCorrect ? (questionData.score || 10) : 0,
      TimeUsed: Number(timeUsedSeconds) || 0
    };
    this.questionLogs.push(questionLog);
    this.saveQuestionLogsLocally();
    await syncManager.pushSave('saveQuestion', questionLog, saveQuestion);
    return this.saveProgress('Answer Submitted');
  }

  saveChestOpened() { return this.saveProgress('Treasure Chest Opened'); }
  saveQuestProgress() { return this.saveProgress('Quest Updated'); }
  saveBadgeUnlocked() { return this.saveProgress('Badge Unlocked'); }
  saveCoinUpdate() { return this.saveProgress('Coin Updated'); }

  async finishGame() {
    const payload = this.getPlayersRowPayload('Finished');
    const progress = StorageManager.getProgress() || {};
    StorageManager.saveProgress({
      ...progress,
      finishedAt: new Date().toISOString(),
      playTimeSeconds: this.totalPlayTimeSeconds
    });
    const [playerResult, sessionResult] = await Promise.all([
      syncManager.pushSave('finishGame', payload, finishGameApi),
      this.saveGameSession('Finished')
    ]);
    return { success: !!(playerResult?.success && sessionResult?.success), playerResult, sessionResult };
  }

  checkCloudResume(profile) {
    return this.resumeGame(profile?.studentId);
  }

  async resumeGame(studentId) {
    const profile = PlayerProfile.load();
    const sid = studentId || profile?.studentId || 'GUEST';
    const response = await resumePlayer(sid);
    const cloudPlayer = response?.data?.player || response?.player;
    if (!cloudPlayer) return null;
    StorageManager.saveProfile({
      ...(profile || {}),
      id: cloudPlayer.PlayerID || profile?.id,
      studentId: cloudPlayer.StudentID || sid,
      fullName: cloudPlayer.FullName || profile?.fullName || '',
      nickname: cloudPlayer.Nickname || profile?.nickname || '',
      className: cloudPlayer.Class || profile?.className || '',
      lastLogin: cloudPlayer.LastLogin || new Date().toISOString()
    });
    return cloudPlayer;
  }

  async saveProgress(reason = 'AutoSave', gameStatus = 'In Progress') {
    const payload = this.getPlayersRowPayload(gameStatus);
    const existing = StorageManager.getProgress() || {};
    StorageManager.saveProgress({
      ...existing,
      quizData: scoreManager.getStats(),
      coins: coinEngine.getCoins(),
      inventory: inventoryEngine.getSavedState(),
      playTimeSeconds: this.totalPlayTimeSeconds,
      savedAt: new Date().toISOString(),
      saveReason: reason
    });
    return syncManager.pushSave('updatePlayer', payload, updateProgress);
  }

  saveAll(reason = 'AutoSave') { return this.saveProgress(reason); }
}

export const cloudSaveManager = new CloudSaveManager();
