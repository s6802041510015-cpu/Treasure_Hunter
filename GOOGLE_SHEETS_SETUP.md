# Treasure Hunter Google Sheets backend

## PART 1 — Google Apps Script

The complete paste-ready script is [google-apps-script/Code.gs](./google-apps-script/Code.gs). It contains:

- `doGet`, `doPost`, and `doOptions`
- automatic creation and header repair for `Players`, `GameSessions`, `QuestionLogs`, and `Dashboard`
- one-row-per-`StudentID` player upserts
- append-only question logging
- one-row-per-`SessionID` game sessions
- live dashboard formulas and formats
- locked concurrent writes, validation, JSON errors, and retry-safe batch synchronization

### Paste and deploy

1. Open the spreadsheet with ID `1cYRk_4EP7Q_M7c_QRDOXBmhGV5szzlSu8HOld-ye_e0`.
2. Select **Extensions → Apps Script**.
3. Replace everything in `Code.gs` with the entire contents of `google-apps-script/Code.gs`.
4. Save the project.
5. Select `setupTreasureHunterDatabase` in the function menu and click **Run** once. Approve spreadsheet access. This immediately creates/repairs all four sheets.
6. Select **Deploy → Manage deployments → Edit** (or **New deployment → Web app**).
7. Set **Execute as** to **Me** and **Who has access** to **Anyone**.
8. Deploy, authorize, and make sure the `/exec` URL is:
   `https://script.google.com/macros/s/AKfycbyiJR5plwo3HJYsANjgaaF_h9K8V9oOdhzG20bPUtgE_wYcCjj9wpES3cWWUbNUf4M/exec`
9. Every later Apps Script change requires creating a new deployment version through **Manage deployments → Edit → New version → Deploy**.

Apps Script `ContentService` does not expose arbitrary response-header setters. The client therefore posts JSON with the CORS-safelisted `text/plain` content type, avoiding a browser `OPTIONS` preflight while retaining a real JSON response. Do not change it to `application/json` in the browser client.

## PART 2 — Game JavaScript API

The full reusable API is [src/api.js](./src/api.js). It exports:

```js
registerPlayer(player)
loginPlayer(studentId)
resumePlayer(studentId)
savePlayer(player)
saveQuestion(question)
saveSession(session)
startSession(session)
updatePlayer(player)
syncCloud()
```

The current game is already connected through [src/cloudSave.js](./src/cloudSave.js), [src/sync.js](./src/sync.js), and [src/autosave.js](./src/autosave.js). Local game state remains in localStorage. Failed cloud events remain in `th_offline_sync_queue`, retry when the browser comes online, and retry every 30 seconds while online.

Example direct use:

```js
import {
  registerPlayer,
  loginPlayer,
  resumePlayer,
  savePlayer,
  saveQuestion,
  saveSession,
  updatePlayer,
  syncCloud
} from './api.js';

await registerPlayer({
  PlayerID: 'PLAYER_65001',
  StudentID: '65001',
  FullName: 'Ada Learner',
  Nickname: 'Ada',
  Class: 'M.6/1',
  GameStatus: 'Registered'
});

const login = await loginPlayer('65001');
const resumed = await resumePlayer('65001');

await savePlayer({ StudentID: '65001', PlayerID: 'PLAYER_65001', Score: 50 });
await updatePlayer({ StudentID: '65001', Coins: 25, CurrentStage: 2 });

await saveQuestion({
  Timestamp: new Date().toISOString(),
  PlayerID: 'PLAYER_65001',
  StudentID: '65001',
  QuestionID: 'HTML_001',
  Category: 'HTML',
  Difficulty: 'Easy',
  QuestionType: 'Multiple Choice',
  Question: 'Which tag creates a link?',
  SelectedAnswer: '<a>',
  CorrectAnswer: '<a>',
  Result: 'Correct',
  Score: 10,
  TimeUsed: 8
});

await saveSession({
  SessionID: 'SESS_65001_001',
  PlayerID: 'PLAYER_65001',
  StudentID: '65001',
  StartTime: new Date().toISOString(),
  PlayTime: 120,
  FinalScore: 50,
  MaxScore: 100,
  Correct: 5,
  Wrong: 1,
  Coins: 25,
  IslandReached: 'Village Island',
  QuestReached: 'Quest 2',
  Badges: ['explorer'],
  Status: 'Finished',
  EndTime: new Date().toISOString()
});

await syncCloud();
```

All durations sent by the game are seconds. Apps Script stores them as numeric spreadsheet durations and formats them as `[h]:mm:ss`. Accuracy is stored as a numeric fraction (for example, `0.8` is displayed as `80.00%`). Arrays and objects are stored as JSON text.

## PART 3 — Test the API

### Browser test

Open the deployed `/exec` URL. A successful response resembles:

```json
{"success":true,"service":"Treasure Hunter Google Sheets API","message":"Backend is ready. Send JSON commands with POST."}
```

Then run this in the game page's browser console:

```js
const url = 'https://script.google.com/macros/s/AKfycbyiJR5plwo3HJYsANjgaaF_h9K8V9oOdhzG20bPUtgE_wYcCjj9wpES3cWWUbNUf4M/exec';
const response = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
  body: JSON.stringify({
    action: 'registerPlayer',
    data: {
      PlayerID: 'PLAYER_TEST_001',
      StudentID: 'TEST_001',
      FullName: 'API Test Player',
      Nickname: 'Tester',
      Class: 'TEST',
      GameStatus: 'Registered'
    }
  })
});
console.log(await response.json());
```

Run it twice with the same `StudentID`. `Players` must still contain only one `TEST_001` row. Change the action to `saveQuestion` with the required question fields and run twice; `QuestionLogs` must gain two rows. Use a new `SessionID` for every new play session; reuse that ID to update/finish the same session.

### PowerShell test

```powershell
$url = 'https://script.google.com/macros/s/AKfycbyiJR5plwo3HJYsANjgaaF_h9K8V9oOdhzG20bPUtgE_wYcCjj9wpES3cWWUbNUf4M/exec'
$body = @{
  action = 'registerPlayer'
  data = @{
    PlayerID = 'PLAYER_TEST_002'
    StudentID = 'TEST_002'
    FullName = 'PowerShell Test'
    Nickname = 'PS Test'
    Class = 'TEST'
    GameStatus = 'Registered'
  }
} | ConvertTo-Json -Depth 5
Invoke-RestMethod -Method Post -Uri $url -ContentType 'text/plain;charset=UTF-8' -Body $body
```

The game automatically calls the system at registration, resume/login, session start, every answer, coin change, chest opening, inventory change, badge unlock, island unlock, quest/objective transition, periodic/player save, game finish, and page exit.
