/**
 * Reusable Treasure Hunter Google Sheets API.
 * All writes use JSON in a CORS-simple text/plain POST. Failed writes are kept
 * in localStorage and retried by syncCloud().
 */

export const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbyiJR5plwo3HJYsANjgaaF_h9K8V9oOdhzG20bPUtgE_wYcCjj9wpES3cWWUbNUf4M/exec';
export const GOOGLE_SHEET_ID = '1cYRk_4EP7Q_M7c_QRDOXBmhGV5szzlSu8HOld-ye_e0';

export const OFFLINE_QUEUE_KEY = 'th_offline_sync_queue';
const PROFILE_KEY = 'th_player_profile';
// Apps Script can take several seconds on a cold start while validating sheets.
const REQUEST_TIMEOUT_MS = 30000;
let syncPromise = null;

function uuid(prefix = 'EVT') {
  if (globalThis.crypto?.randomUUID) return `${prefix}_${globalThis.crypto.randomUUID()}`;
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function getOfflineQueue() {
  try {
    const parsed = JSON.parse(localStorage.getItem(OFFLINE_QUEUE_KEY) || '[]');
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

export function setOfflineQueue(queue) {
  try {
    localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(Array.isArray(queue) ? queue : []));
    return true;
  } catch (error) {
    console.error('[Sheets API] Unable to persist offline queue:', error);
    return false;
  }
}

export function queueCloudAction(action, data = {}) {
  const queue = getOfflineQueue();
  const item = {
    id: uuid(action.toUpperCase()),
    action,
    data,
    queuedAt: new Date().toISOString()
  };
  queue.push(item);
  setOfflineQueue(queue);
  return item;
}

function localProfile() {
  try {
    return JSON.parse(localStorage.getItem(PROFILE_KEY) || 'null');
  } catch (_) {
    return null;
  }
}

/** Low-level POST. It never reports opaque/no-cors requests as successful. */
export async function sendApiRequest(action, data = {}, options = {}) {
  if (!WEB_APP_URL) throw new Error('Google Apps Script Web App URL is not configured');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeoutMs || REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(WEB_APP_URL, {
      method: 'POST',
      // text/plain is a CORS-safelisted content type and prevents an OPTIONS preflight.
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify({
        action,
        data,
        spreadsheetId: GOOGLE_SHEET_ID
      }),
      redirect: 'follow',
      cache: 'no-store',
      keepalive: options.keepalive === true,
      signal: controller.signal
    });

    if (!response.ok) throw new Error(`HTTP ${response.status} ${response.statusText}`);
    const responseText = await response.text();
    let json;
    try {
      json = JSON.parse(responseText);
    } catch (_) {
      const isMissingHandler = responseText.includes('doGet') ||
        responseText.includes('doPost') ||
        responseText.includes('ไม่พบฟังก์ชัน');
      if (isMissingHandler) {
        throw new Error('Apps Script deployment is outdated: doGet/doPost is missing. Deploy Code.gs as a new Web App version.');
      }
      throw new Error('Apps Script returned HTML instead of JSON. Check Web App deployment access and URL.');
    }
    if (!json || json.success !== true) throw new Error(json?.error || 'Invalid API response');
    return { success: true, data: json, ...json };
  } catch (error) {
    const message = error?.name === 'AbortError' ? 'Google Sheets request timed out' : (error?.message || String(error));
    throw new Error(message);
  } finally {
    clearTimeout(timeout);
  }
}

async function writeOrQueue(action, data) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    const item = queueCloudAction(action, data);
    return { success: false, offline: true, queued: true, queueId: item.id };
  }
  try {
    return await sendApiRequest(action, data);
  } catch (error) {
    const item = queueCloudAction(action, data);
    console.warn(`[Sheets API] ${action} queued for retry:`, error.message);
    return { success: false, offline: true, queued: true, queueId: item.id, error: error.message };
  }
}

export function registerPlayer(playerData) {
  return writeOrQueue('registerPlayer', playerData);
}

export function savePlayer(playerData) {
  return writeOrQueue('savePlayer', playerData);
}

export function updatePlayer(playerData) {
  return writeOrQueue('updatePlayer', playerData);
}

// Backward-compatible name used by the current game.
export function updateProgress(playerData) {
  return updatePlayer(playerData);
}

export function saveQuestion(questionData) {
  return writeOrQueue('saveQuestion', questionData);
}

/**
 * Creates or updates a session. New SessionIDs append; an existing SessionID
 * updates that same session row.
 */
export function saveSession(sessionData) {
  return writeOrQueue('saveSession', sessionData);
}

export function startSession(sessionData) {
  return writeOrQueue('startSession', sessionData);
}

export function finishGame(playerData) {
  return writeOrQueue('finishGame', { ...playerData, GameStatus: 'Finished' });
}

async function loadPlayerAction(action, studentId) {
  const data = { StudentID: String(studentId || '').trim() };
  if (!data.StudentID) return { success: false, error: 'StudentID is required' };
  try {
    return await sendApiRequest(action, data);
  } catch (error) {
    // Login/resume is also an event, so remember it for synchronization while
    // returning the local profile immediately to keep offline play available.
    queueCloudAction(action, data);
    return {
      success: false,
      offline: true,
      queued: true,
      error: error.message,
      player: localProfile(),
      data: { success: false, offline: true, player: localProfile() }
    };
  }
}

export function loginPlayer(studentId) {
  return loadPlayerAction('loginPlayer', studentId);
}

export function resumePlayer(studentId) {
  return loadPlayerAction('resumePlayer', studentId);
}

// Backward-compatible aliases.
export const resumeGame = resumePlayer;
export const loadPlayer = resumePlayer;

/**
 * Flushes queued writes. Only server-confirmed event IDs are removed. The Apps
 * Script remembers recent IDs, making a retry safe if a response was lost.
 */
export async function syncCloud(explicitQueue) {
  if (syncPromise) return syncPromise;
  syncPromise = (async () => {
    const storedQueue = getOfflineQueue();
    const queue = Array.isArray(explicitQueue) ? explicitQueue : storedQueue;
    if (!queue.length) return { success: true, processedIds: [], remaining: storedQueue.length };
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { success: false, offline: true, processedIds: [], remaining: storedQueue.length };
    }

    try {
      const response = await sendApiRequest('syncCloudBatch', { queue });
      const processedIds = response.data?.processedIds || [];
      const processed = new Set(processedIds.map(String));
      const remainingQueue = storedQueue.filter(item => !processed.has(String(item.id)));
      setOfflineQueue(remainingQueue);
      return {
        success: (response.data?.failedIds || []).length === 0,
        processedIds,
        failedIds: response.data?.failedIds || [],
        results: response.data?.results || [],
        remaining: remainingQueue.length,
        data: response.data
      };
    } catch (error) {
      return { success: false, offline: true, error: error.message, processedIds: [], remaining: storedQueue.length };
    }
  })();

  try {
    return await syncPromise;
  } finally {
    syncPromise = null;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('online', () => { syncCloud(); });
}
