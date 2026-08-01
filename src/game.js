/**
 * Game.js - Main Game Orchestrator & State Flow
 * Manages state transitions: Title Menu -> Registration/Profile -> Loading Screen -> Game Engine
 */

import { GameEngine } from './engine.js';
import { TitleMenu } from './menu.js';
import { LoadingScreen } from './loading.js';
import { soundEngine } from './audio.js';
import { assets } from './assets.js';
import { autoSaveManager } from './autosave.js';
import { cloudSaveManager } from './cloudSave.js';

window.addEventListener('DOMContentLoaded', async () => {
  const canvas = document.getElementById('game-canvas');
  if (!canvas) {
    console.error('Error: game-canvas element not found');
    return;
  }

  // Pre-load assets for title menu background
  await assets.loadAll();

  // Audio activation listener
  const initAudioOnUserInteraction = () => {
    soundEngine.init();
    window.removeEventListener('click', initAudioOnUserInteraction);
    window.removeEventListener('keydown', initAudioOnUserInteraction);
    window.removeEventListener('touchstart', initAudioOnUserInteraction);
  };

  window.addEventListener('click', initAudioOnUserInteraction);
  window.addEventListener('keydown', initAudioOnUserInteraction);
  window.addEventListener('touchstart', initAudioOnUserInteraction);

  // Function to start gameplay after profile selection/creation
  const launchGameplay = (playerProfile) => {
    console.log('Launching 2D Adventure with Profile:', playerProfile);

    // Initialize Auto-Save & Cloud Sync Engine
    autoSaveManager.init();

    // Each gameplay launch creates exactly one session record. Progress and the
    // final result update that record using its SessionID.
    cloudSaveManager.beginSession(playerProfile);

    // Check Cloud Save on Resume
    cloudSaveManager.checkCloudResume(playerProfile);

    // Show Loading Screen
    const loadingScreen = new LoadingScreen(document.body, () => {
      // Initialize and start main GameEngine
      const engine = new GameEngine(canvas);
      engine.start();
    });

    loadingScreen.show();
  };

  // Instantiate and show Title Menu
  const titleMenu = new TitleMenu(canvas, (profile) => {
    launchGameplay(profile);
  });

  titleMenu.show();
});
