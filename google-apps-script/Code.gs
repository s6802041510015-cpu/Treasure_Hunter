/**
 * Treasure Hunter - Google Sheets backend
 * Paste this entire file into the Apps Script editor as Code.gs.
 */

const SPREADSHEET_ID = '1cYRk_4EP7Q_M7c_QRDOXBmhGV5szzlSu8HOld-ye_e0';

const TABLES = Object.freeze({
  Players: [
    'Timestamp', 'PlayerID', 'StudentID', 'FullName', 'Nickname', 'Class',
    'CurrentIsland', 'CurrentQuest', 'CurrentStage', 'Score', 'MaxScore',
    'Correct', 'Wrong', 'Percentage', 'Coins', 'Lives', 'Badges', 'Inventory',
    'OpenedChests', 'UnlockedIslands', 'PlayTime', 'GameStatus', 'LastLogin'
  ],
  GameSessions: [
    'SessionID', 'PlayerID', 'StudentID', 'StartTime', 'EndTime', 'PlayTime',
    'FinalScore', 'MaxScore', 'Correct', 'Wrong', 'Coins', 'IslandReached',
    'QuestReached', 'Badges', 'Status'
  ],
  QuestionLogs: [
    'Timestamp', 'PlayerID', 'StudentID', 'QuestionID', 'Category', 'Difficulty',
    'QuestionType', 'Question', 'SelectedAnswer', 'CorrectAnswer', 'Result',
    'Score', 'TimeUsed'
  ]
});

const DASHBOARD_ROWS = Object.freeze([
  ['Metric', 'Value'],
  ['Total Players', '=COUNTA(Players!C2:C)'],
  ['Total Sessions', '=COUNTA(GameSessions!A2:A)'],
  ['Average Score', '=IFERROR(AVERAGE(Players!J2:J),0)'],
  ['Highest Score', '=IFERROR(MAX(Players!J2:J),0)'],
  ['Lowest Score', '=IFERROR(MIN(FILTER(Players!J2:J,Players!J2:J<>"")),0)'],
  ['Average Accuracy', '=IFERROR(AVERAGE(Players!N2:N),0)'],
  ['Average Play Time', '=IFERROR(AVERAGE(Players!U2:U),0)'],
  ['Total Correct Answers', '=SUM(Players!L2:L)'],
  ['Total Wrong Answers', '=SUM(Players!M2:M)']
]);

function doGet(e) {
  try {
    setupDatabase_();
    const params = (e && e.parameter) || {};
    if (params.studentId || params.StudentID) {
      const player = findPlayer_(params.studentId || params.StudentID);
      return jsonResponse_({ success: true, player: player, found: !!player });
    }
    return jsonResponse_({
      success: true,
      service: 'Treasure Hunter Google Sheets API',
      spreadsheetId: SPREADSHEET_ID,
      message: 'Backend is ready. Send JSON commands with POST.'
    });
  } catch (error) {
    return errorResponse_(error);
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);
    setupDatabase_();
    const request = parseRequest_(e);
    const result = dispatch_(request);
    SpreadsheetApp.flush();
    return jsonResponse_({ success: true, action: request.action, ...result });
  } catch (error) {
    return errorResponse_(error);
  } finally {
    if (lock.hasLock()) lock.releaseLock();
  }
}

// Kept for clients/proxies that explicitly probe OPTIONS. Browser clients should
// still use text/plain JSON POSTs, which are CORS-simple and avoid preflight.
function doOptions() {
  return jsonResponse_({ success: true, methods: ['GET', 'POST', 'OPTIONS'] });
}

/** Run this once from the editor if you want to initialize sheets before deploy. */
function setupTreasureHunterDatabase() {
  setupDatabase_();
  return 'Treasure Hunter database is ready: ' + SPREADSHEET_ID;
}

function dispatch_(request) {
  const action = String(request.action || '').trim();
  const data = request.data && typeof request.data === 'object'
    ? { ...request.data, ...withoutEnvelope_(request) }
    : withoutEnvelope_(request);

  switch (action) {
    case 'setup':
    case 'health':
      return { ready: true, spreadsheetId: SPREADSHEET_ID };

    case 'registerPlayer':
    case 'savePlayer':
    case 'updatePlayer':
    case 'updateProgress':
    case 'finishGame':
      return { player: upsertPlayer_(data), saved: true };

    case 'loginPlayer':
    case 'resumePlayer':
    case 'resumeGame':
    case 'getPlayer':
      return loginOrResumePlayer_(data, action);

    case 'saveQuestion':
      return { questionLog: appendQuestion_(data), saved: true };

    case 'startSession':
      return { session: appendSession_(data), created: true };

    case 'saveSession':
    case 'updateSession':
      return saveSession_(data);

    case 'syncCloud':
    case 'syncCloudBatch':
      return syncBatch_(request.queue || data.queue || []);

    default:
      throw new Error('Unknown action: ' + (action || '(missing)'));
  }
}

function setupDatabase_() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  Object.keys(TABLES).forEach(function(name) {
    ensureTable_(ss, name, TABLES[name]);
  });
  ensureDashboard_(ss);
}

function ensureTable_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  ensureSize_(sheet, 2, headers.length);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length)
    .setFontWeight('bold')
    .setBackground('#1f4e78')
    .setFontColor('#ffffff');
  if (name === 'Players') {
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange('N:N').setNumberFormat('0.00%');
    sheet.getRange('U:U').setNumberFormat('[h]:mm:ss');
    sheet.getRange('W:W').setNumberFormat('yyyy-mm-dd hh:mm:ss');
  } else if (name === 'GameSessions') {
    sheet.getRange('D:E').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange('F:F').setNumberFormat('[h]:mm:ss');
  } else if (name === 'QuestionLogs') {
    sheet.getRange('A:A').setNumberFormat('yyyy-mm-dd hh:mm:ss');
    sheet.getRange('M:M').setNumberFormat('[h]:mm:ss');
  }
  return sheet;
}

function ensureDashboard_(ss) {
  let sheet = ss.getSheetByName('Dashboard');
  if (!sheet) sheet = ss.insertSheet('Dashboard');
  ensureSize_(sheet, DASHBOARD_ROWS.length, 2);
  sheet.getRange(1, 1, DASHBOARD_ROWS.length, 2).setValues(DASHBOARD_ROWS);
  sheet.setFrozenRows(1);
  sheet.getRange('A1:B1').setFontWeight('bold').setBackground('#1f4e78').setFontColor('#ffffff');
  sheet.getRange('A2:A10').setFontWeight('bold');
  sheet.getRange('B7').setNumberFormat('0.00%');
  sheet.getRange('B8').setNumberFormat('[h]:mm:ss');
  sheet.autoResizeColumns(1, 2);
}

function ensureSize_(sheet, rows, columns) {
  if (sheet.getMaxRows() < rows) sheet.insertRowsAfter(sheet.getMaxRows(), rows - sheet.getMaxRows());
  if (sheet.getMaxColumns() < columns) sheet.insertColumnsAfter(sheet.getMaxColumns(), columns - sheet.getMaxColumns());
}

function upsertPlayer_(data) {
  const sheet = getSheet_('Players');
  const studentId = required_(pick_(data, ['StudentID', 'studentId']), 'StudentID');
  const existingRow = findRowByValue_(sheet, 3, studentId);
  const existing = existingRow ? rowToObject_(sheet, existingRow, TABLES.Players) : {};
  const merged = { ...existing, ...normalizePlayer_(data, existing) };
  const row = TABLES.Players.map(function(header) { return valueForCell_(merged[header]); });

  if (existingRow) sheet.getRange(existingRow, 1, 1, row.length).setValues([row]);
  else sheet.appendRow(row);
  return serializeObject_(merged);
}

function normalizePlayer_(data, existing) {
  const now = new Date();
  const studentId = String(pick_(data, ['StudentID', 'studentId']) || existing.StudentID || '').trim();
  const playerId = pick_(data, ['PlayerID', 'playerId']) || existing.PlayerID || ('PLAYER_' + studentId);
  const answered = number_(pick_(data, ['Correct', 'correct']), number_(existing.Correct, 0)) +
    number_(pick_(data, ['Wrong', 'wrong']), number_(existing.Wrong, 0));
  let percentage = pick_(data, ['Percentage', 'percentage', 'Accuracy', 'accuracy']);
  if (percentage === undefined || percentage === null || percentage === '') {
    percentage = answered ? number_(pick_(data, ['Correct', 'correct']), number_(existing.Correct, 0)) / answered : number_(existing.Percentage, 0);
  }
  percentage = normalizePercentage_(percentage);

  return {
    Timestamp: date_(pick_(data, ['Timestamp', 'timestamp']), existing.Timestamp || now),
    PlayerID: String(playerId),
    StudentID: studentId,
    FullName: pick_(data, ['FullName', 'fullName']) ?? existing.FullName ?? '',
    Nickname: pick_(data, ['Nickname', 'nickname']) ?? existing.Nickname ?? '',
    Class: pick_(data, ['Class', 'className', 'class']) ?? existing.Class ?? '',
    CurrentIsland: pick_(data, ['CurrentIsland', 'currentIsland']) ?? existing.CurrentIsland ?? '',
    CurrentQuest: pick_(data, ['CurrentQuest', 'currentQuest']) ?? existing.CurrentQuest ?? '',
    CurrentStage: number_(pick_(data, ['CurrentStage', 'currentStage']), number_(existing.CurrentStage, 1)),
    Score: number_(pick_(data, ['Score', 'score']), number_(existing.Score, 0)),
    MaxScore: number_(pick_(data, ['MaxScore', 'maxScore']), number_(existing.MaxScore, 0)),
    Correct: number_(pick_(data, ['Correct', 'correct']), number_(existing.Correct, 0)),
    Wrong: number_(pick_(data, ['Wrong', 'wrong']), number_(existing.Wrong, 0)),
    Percentage: percentage,
    Coins: number_(pick_(data, ['Coins', 'coins']), number_(existing.Coins, 0)),
    Lives: number_(pick_(data, ['Lives', 'lives']), number_(existing.Lives, 0)),
    Badges: stringifyList_(pick_(data, ['Badges', 'badges']) ?? existing.Badges ?? ''),
    Inventory: stringifyList_(pick_(data, ['Inventory', 'inventory']) ?? existing.Inventory ?? ''),
    OpenedChests: stringifyList_(pick_(data, ['OpenedChests', 'openedChests']) ?? existing.OpenedChests ?? ''),
    UnlockedIslands: stringifyList_(pick_(data, ['UnlockedIslands', 'unlockedIslands']) ?? existing.UnlockedIslands ?? ''),
    PlayTime: duration_(pick_(data, ['PlayTime', 'playTime', 'playTimeSeconds']) ?? existing.PlayTime),
    GameStatus: pick_(data, ['GameStatus', 'gameStatus', 'Status', 'status']) ?? existing.GameStatus ?? 'In Progress',
    LastLogin: date_(pick_(data, ['LastLogin', 'lastLogin']), now)
  };
}

function loginOrResumePlayer_(data, action) {
  const studentId = required_(pick_(data, ['StudentID', 'studentId']), 'StudentID');
  const sheet = getSheet_('Players');
  const row = findRowByValue_(sheet, 3, String(studentId).trim());
  if (!row) return { found: false, player: null };
  // Update only event fields. This preserves numeric duration/percentage values
  // exactly as stored instead of round-tripping formatted spreadsheet values.
  if (action !== 'getPlayer') {
    sheet.getRange(row, 22).setValue(action.indexOf('login') >= 0 ? 'Logged In' : 'Resumed');
  }
  sheet.getRange(row, 23).setValue(new Date());
  return { found: true, player: serializeObject_(rowToObject_(sheet, row, TABLES.Players)) };
}

function findPlayer_(studentId) {
  const sheet = getSheet_('Players');
  const row = findRowByValue_(sheet, 3, String(studentId).trim());
  return row ? serializeObject_(rowToObject_(sheet, row, TABLES.Players)) : null;
}

function appendQuestion_(data) {
  const record = {
    Timestamp: date_(pick_(data, ['Timestamp', 'timestamp']), new Date()),
    PlayerID: String(pick_(data, ['PlayerID', 'playerId']) || ''),
    StudentID: String(required_(pick_(data, ['StudentID', 'studentId']), 'StudentID')),
    QuestionID: String(required_(pick_(data, ['QuestionID', 'questionId']), 'QuestionID')),
    Category: pick_(data, ['Category', 'category']) || '',
    Difficulty: pick_(data, ['Difficulty', 'difficulty']) || '',
    QuestionType: pick_(data, ['QuestionType', 'questionType', 'type']) || '',
    Question: pick_(data, ['Question', 'question']) || '',
    SelectedAnswer: stringifyList_(pick_(data, ['SelectedAnswer', 'selectedAnswer']) ?? ''),
    CorrectAnswer: stringifyList_(pick_(data, ['CorrectAnswer', 'correctAnswer']) ?? ''),
    Result: pick_(data, ['Result', 'result']) || '',
    Score: number_(pick_(data, ['Score', 'score']), 0),
    TimeUsed: duration_(pick_(data, ['TimeUsed', 'timeUsed', 'timeUsedSeconds']))
  };
  getSheet_('QuestionLogs').appendRow(TABLES.QuestionLogs.map(function(h) { return valueForCell_(record[h]); }));
  return serializeObject_(record);
}

function appendSession_(data) {
  const record = normalizeSession_(data);
  const sheet = getSheet_('GameSessions');
  const existing = findRowByValue_(sheet, 1, record.SessionID);
  if (existing) return serializeObject_(rowToObject_(sheet, existing, TABLES.GameSessions));
  sheet.appendRow(TABLES.GameSessions.map(function(h) { return valueForCell_(record[h]); }));
  return serializeObject_(record);
}

function saveSession_(data) {
  const record = normalizeSession_(data);
  const sheet = getSheet_('GameSessions');
  const rowNumber = findRowByValue_(sheet, 1, record.SessionID);
  if (!rowNumber) {
    sheet.appendRow(TABLES.GameSessions.map(function(h) { return valueForCell_(record[h]); }));
    return { session: serializeObject_(record), created: true };
  }
  const existing = rowToObject_(sheet, rowNumber, TABLES.GameSessions);
  const merged = { ...existing, ...record, StartTime: existing.StartTime || record.StartTime };
  sheet.getRange(rowNumber, 1, 1, TABLES.GameSessions.length)
    .setValues([TABLES.GameSessions.map(function(h) { return valueForCell_(merged[h]); })]);
  return { session: serializeObject_(merged), created: false, updated: true };
}

function normalizeSession_(data) {
  return {
    SessionID: String(pick_(data, ['SessionID', 'sessionId']) || ('SESSION_' + Utilities.getUuid())),
    PlayerID: String(pick_(data, ['PlayerID', 'playerId']) || ''),
    StudentID: String(required_(pick_(data, ['StudentID', 'studentId']), 'StudentID')),
    StartTime: date_(pick_(data, ['StartTime', 'startTime']), new Date()),
    EndTime: dateOrBlank_(pick_(data, ['EndTime', 'endTime'])),
    PlayTime: duration_(pick_(data, ['PlayTime', 'playTime', 'playTimeSeconds'])),
    FinalScore: number_(pick_(data, ['FinalScore', 'finalScore', 'Score', 'score']), 0),
    MaxScore: number_(pick_(data, ['MaxScore', 'maxScore']), 0),
    Correct: number_(pick_(data, ['Correct', 'correct']), 0),
    Wrong: number_(pick_(data, ['Wrong', 'wrong']), 0),
    Coins: number_(pick_(data, ['Coins', 'coins']), 0),
    IslandReached: pick_(data, ['IslandReached', 'islandReached']) || '',
    QuestReached: pick_(data, ['QuestReached', 'questReached']) || '',
    Badges: stringifyList_(pick_(data, ['Badges', 'badges']) ?? ''),
    Status: pick_(data, ['Status', 'status']) || 'In Progress'
  };
}

function syncBatch_(queue) {
  if (!Array.isArray(queue)) throw new Error('queue must be an array');
  const processed = loadProcessedIds_();
  const processedSet = new Set(processed);
  const results = [];

  queue.forEach(function(item) {
    const id = String(item.id || Utilities.getUuid());
    if (processedSet.has(id)) {
      results.push({ id: id, success: true, duplicate: true });
      return;
    }
    try {
      dispatch_({ action: item.action, data: item.data || item.payload || {} });
      processed.push(id);
      processedSet.add(id);
      results.push({ id: id, success: true });
    } catch (error) {
      results.push({ id: id, success: false, error: error.message || String(error) });
    }
  });
  saveProcessedIds_(processed.slice(-1000));
  return {
    results: results,
    processedIds: results.filter(function(r) { return r.success; }).map(function(r) { return r.id; }),
    failedIds: results.filter(function(r) { return !r.success; }).map(function(r) { return r.id; })
  };
}

function loadProcessedIds_() {
  try {
    return JSON.parse(PropertiesService.getScriptProperties().getProperty('TH_PROCESSED_EVENT_IDS') || '[]');
  } catch (_) {
    return [];
  }
}

function saveProcessedIds_(ids) {
  PropertiesService.getScriptProperties().setProperty('TH_PROCESSED_EVENT_IDS', JSON.stringify(ids));
}

function getSheet_(name) {
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(name);
  if (!sheet) throw new Error('Missing sheet: ' + name);
  return sheet;
}

function findRowByValue_(sheet, column, value) {
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return 0;
  const target = String(value).trim().toLowerCase();
  const values = sheet.getRange(2, column, lastRow - 1, 1).getDisplayValues();
  for (let i = 0; i < values.length; i++) {
    if (String(values[i][0]).trim().toLowerCase() === target) return i + 2;
  }
  return 0;
}

function rowToObject_(sheet, row, headers) {
  const values = sheet.getRange(row, 1, 1, headers.length).getValues()[0];
  return headers.reduce(function(obj, header, i) { obj[header] = values[i]; return obj; }, {});
}

function parseRequest_(e) {
  if (!e || !e.postData || !e.postData.contents) throw new Error('POST body is required');
  try {
    const parsed = JSON.parse(e.postData.contents);
    if (!parsed || typeof parsed !== 'object') throw new Error('JSON object required');
    return parsed;
  } catch (error) {
    throw new Error('Invalid JSON body: ' + error.message);
  }
}

function withoutEnvelope_(request) {
  const copy = { ...request };
  ['action', 'data', 'queue', 'spreadsheetId', 'sheetId'].forEach(function(key) { delete copy[key]; });
  return copy;
}

function pick_(object, keys) {
  for (let i = 0; i < keys.length; i++) {
    if (Object.prototype.hasOwnProperty.call(object || {}, keys[i])) return object[keys[i]];
  }
  return undefined;
}

function required_(value, name) {
  if (value === undefined || value === null || String(value).trim() === '') throw new Error(name + ' is required');
  return value;
}

function number_(value, fallback) {
  if (value === undefined || value === null || value === '') return fallback || 0;
  const n = Number(String(value).replace(/,/g, '').replace(/%$/, ''));
  return Number.isFinite(n) ? n : (fallback || 0);
}

function normalizePercentage_(value) {
  if (typeof value === 'string' && value.trim().endsWith('%')) return number_(value, 0) / 100;
  const n = number_(value, 0);
  return n > 1 ? n / 100 : n;
}

function date_(value, fallback) {
  if (value instanceof Date && !isNaN(value.getTime())) return value;
  if (value !== undefined && value !== null && value !== '') {
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) return parsed;
  }
  return fallback instanceof Date ? fallback : new Date(fallback || Date.now());
}

function dateOrBlank_(value) {
  return value === undefined || value === null || value === '' ? '' : date_(value, new Date());
}

function duration_(value) {
  if (value === undefined || value === null || value === '') return 0;
  if (typeof value === 'number') return Math.max(0, value) / 86400;
  const text = String(value).trim();
  if (/^\d+(\.\d+)?s$/i.test(text)) return parseFloat(text) / 86400;
  if (/^\d+(\.\d+)?$/.test(text)) return parseFloat(text) / 86400;
  const clock = text.match(/^(\d+):(\d{1,2})(?::(\d{1,2}))?$/);
  if (clock) {
    const seconds = clock[3] === undefined
      ? Number(clock[1]) * 60 + Number(clock[2])
      : Number(clock[1]) * 3600 + Number(clock[2]) * 60 + Number(clock[3]);
    return seconds / 86400;
  }
  const hours = Number((text.match(/(\d+(?:\.\d+)?)\s*(?:hours?|hrs?|ชั่วโมง)/i) || [0, 0])[1]);
  const minutes = Number((text.match(/(\d+(?:\.\d+)?)\s*(?:minutes?|mins?|นาที)/i) || [0, 0])[1]);
  const seconds = Number((text.match(/(\d+(?:\.\d+)?)\s*(?:seconds?|secs?|วินาที)/i) || [0, 0])[1]);
  return (hours * 3600 + minutes * 60 + seconds) / 86400;
}

function stringifyList_(value) {
  if (value === undefined || value === null) return '';
  return typeof value === 'string' ? value : JSON.stringify(value);
}

function valueForCell_(value) {
  return value === undefined || value === null ? '' : value;
}

function serializeObject_(object) {
  return Object.keys(object).reduce(function(result, key) {
    const value = object[key];
    result[key] = value instanceof Date ? value.toISOString() : value;
    return result;
  }, {});
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

function errorResponse_(error) {
  console.error(error && error.stack ? error.stack : error);
  return jsonResponse_({
    success: false,
    error: error && error.message ? error.message : String(error)
  });
}
