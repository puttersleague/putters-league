/**
 * Puttshack MVP POC — Sheet-Primary Lite Apps Script
 *
 * Combined file:
 *   - setup() / clearScores() — Sheet initialization and reset
 *   - Tab builders — Players (seed 100), Scores (headers), Leaderboard (formulas)
 *   - getDummyNames() — 100 seed names
 *   - doPost / doGet — Web App endpoints (Hub -> Apps Script -> Sheet)
 *   - onFormSubmitHandler — Google Form -> Scores trigger
 *
 * Deployment:
 *   1. Paste this file into the Apps Script editor bound to the POC Sheet.
 *   2. Set SHEET_ID and SHARED_SECRET constants (below getDummyNames).
 *   3. Save.
 *   4. Run setup() once from the function dropdown to create tabs.
 *   5. Deploy -> New deployment -> Web app
 *        Execute as: Me
 *        Who has access: Anyone
 *      Capture the /exec URL for curl testing.
 *   6. Install the form-submit trigger:
 *        Triggers (clock icon) -> Add Trigger
 *          Function: onFormSubmitHandler
 *          Deployment: Head
 *          Source: From spreadsheet
 *          Event type: On form submit
 *        Authorize when prompted.
 *
 * Scores schema (9 columns):
 *   A=submission_id, B=player_id, C=player_name, D=league_night_id,
 *   E=course_id, F=points, G=submitted_at, H=edited_by, I=edited_at
 *
 * POC only; throwaway code.
 */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Insert a temp sheet first so we can safely delete named sheets even if
  // they would otherwise be the last remaining tab. Google Sheets does not
  // allow deleting the final tab in a spreadsheet.
  const tempName = '_setup_temp_' + new Date().getTime();
  const tempSheet = ss.insertSheet(tempName);

  // Idempotency: delete existing named tabs if they exist. Skip tabs that
  // are linked to a Google Form — unlink the Form first before rerunning.
  ['Players', 'Scores', 'Leaderboard'].forEach(function (name) {
    const existing = ss.getSheetByName(name);
    if (!existing) return;
    if (existing.getFormUrl && existing.getFormUrl()) {
      Logger.log('Skipping ' + name + ' — linked to a Google Form. Unlink the Form first.');
      return;
    }
    ss.deleteSheet(existing);
  });

  setupPlayersTab(ss);
  setupScoresTab(ss);
  setupLeaderboardTab(ss);

  // Remove the temp sheet now that named tabs exist.
  ss.deleteSheet(tempSheet);

  // Clean up default 'Sheet1' if still present and empty.
  const sheet1 = ss.getSheetByName('Sheet1');
  if (sheet1 && sheet1.getLastRow() === 0) {
    ss.deleteSheet(sheet1);
  }

  SpreadsheetApp.getUi().alert(
    'Setup complete. Three tabs created: Players (100 rows), ' +
    'Scores (headers only), Leaderboard (formula-driven).'
  );
}

function clearScores() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = ss.getSheetByName('Scores');
  if (!sheet) {
    SpreadsheetApp.getUi().alert('Scores tab not found. Run `setup` first.');
    return;
  }
  const lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
  }
  SpreadsheetApp.getUi().alert('Scores cleared. Headers preserved.');
}

/* -------------------------------------------------------------------------- */
/*  Tab builders                                                              */
/* -------------------------------------------------------------------------- */

function setupPlayersTab(ss) {
  const sheet = ss.insertSheet('Players');
  const headers = ['player_id', 'name', 'email', 'phone'];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  const names = getDummyNames();
  const areaCodes = ['212', '312', '415', '617', '702'];

  const rows = [];
  for (let i = 0; i < 100; i++) {
    const playerId = 'P' + String(i + 1).padStart(3, '0');
    const first = names[i][0];
    const last = names[i][1];
    const fullName = first + ' ' + last;

    // Email: firstname.lastname@example.com, lowercased, diacritics stripped,
    // non-alpha characters removed (e.g., apostrophes, hyphens, spaces).
    const email = (first + '.' + last)
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z.]/g, '') + '@example.com';

    // Phone: +1 <area_code> <7-digit local>, deterministic per index.
    const areaCode = areaCodes[i % 5];
    const localRaw = 5550000 + (i * 37);
    const localNum = String(localRaw).padStart(7, '0').slice(-7);
    const phone = '+1' + areaCode + localNum;

    rows.push([playerId, fullName, email, phone]);
  }

  sheet.getRange(2, 1, 100, 4).setValues(rows);

  // Formatting: bold header, freeze header, auto-size.
  sheet.getRange(1, 1, 1, 4).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, 4);
}

function setupScoresTab(ss) {
  const sheet = ss.insertSheet('Scores');

  // Per-course submission schema. One row per player per course (two courses
  // per league night). `points` is the final course total as displayed on
  // the Puttshack kiosk, including supertubes bonus. Higher wins.
  const headers = [
    'submission_id',
    'player_id',
    'player_name',
    'league_night_id',
    'course_id',
    'points',
    'submitted_at',
    'edited_by',
    'edited_at'
  ];
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]);

  // Integer format on points column (col 6 = F).
  sheet.getRange('F:F').setNumberFormat('0');

  // Formatting: bold header, freeze header, auto-size.
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  sheet.setFrozenRows(1);
  sheet.autoResizeColumns(1, headers.length);
}

function setupLeaderboardTab(ss) {
  const sheet = ss.insertSheet('Leaderboard');

  // Column A: rank header + row-based rank formula.
  sheet.getRange('A1').setValue('rank');
  const rankFormula =
    '=ARRAYFORMULA(IF(LEN(B2:B)>0, ROW(B2:B)-1, ""))';
  sheet.getRange('A2').setFormula(rankFormula);

  // Columns B-F: QUERY aggregates Scores by player, sorted DESCENDING by
  // total points (higher wins in the Puttshack scoring model). LABEL clause
  // provides headers that land in B1:F1. IFERROR fallback returns a header-
  // only row when Scores is empty so the Leaderboard always shows column
  // titles.
  //
  // Scores column map:
  //   A=submission_id, B=player_id, C=player_name, D=league_night_id,
  //   E=course_id, F=points, G=submitted_at, H=edited_by, I=edited_at
  const queryFormula =
    '=IFERROR(' +
      'QUERY(Scores!B2:F, ' +
        '"SELECT B, C, COUNT(B), SUM(F), AVG(F) ' +
        'WHERE F IS NOT NULL ' +
        'GROUP BY B, C ' +
        'ORDER BY SUM(F) DESC ' +
        'LABEL B \'player_id\', C \'player_name\', ' +
        'COUNT(B) \'rounds_played\', SUM(F) \'total_points\', ' +
        'AVG(F) \'avg_per_round\'", 0),' +
      '{"player_id","player_name","rounds_played","total_points","avg_per_round"})';
  sheet.getRange('B1').setFormula(queryFormula);

  // Formatting: bold header row, freeze header, number formats.
  sheet.getRange(1, 1, 1, 6).setFontWeight('bold');
  sheet.setFrozenRows(1);

  // Integer format on rounds_played (D) and total_points (E).
  sheet.getRange('D:D').setNumberFormat('0');
  sheet.getRange('E:E').setNumberFormat('0');
  // Two-decimal format on avg_per_round (F) for readability.
  sheet.getRange('F:F').setNumberFormat('0.00');

  sheet.autoResizeColumns(1, 6);
}

/* -------------------------------------------------------------------------- */
/*  Seed data                                                                 */
/* -------------------------------------------------------------------------- */

/**
 * 100 realistic dummy names spanning a mix of cultures and origins.
 * Returned as [first, last] tuples. Accents and special characters are
 * preserved; email generation normalizes them.
 */
function getDummyNames() {
  return [
    ['James', 'Smith'],
    ['Maria', 'Garcia'],
    ['Wei', 'Chen'],
    ['Aisha', 'Patel'],
    ['Olumide', 'Adebayo'],
    ['Sofia', 'Rodriguez'],
    ['Kenji', 'Tanaka'],
    ['Fatima', 'Al-Hassan'],
    ['Dmitri', 'Volkov'],
    ['Priya', 'Sharma'],
    ['Jamal', 'Washington'],
    ['Ingrid', 'Lindqvist'],
    ['Rafael', 'Silva'],
    ['Yuki', 'Nakamura'],
    ['Chidinma', 'Okafor'],
    ['Marco', 'Rossi'],
    ['Noor', 'Khan'],
    ['Luca', 'Müller'],
    ['Zainab', 'Ahmed'],
    ['Thiago', 'Santos'],
    ['Elena', 'Petrova'],
    ['Arjun', 'Kumar'],
    ['Emeka', 'Eze'],
    ['Siobhan', "O'Brien"],
    ['Hiroshi', 'Yamamoto'],
    ['Amara', 'Diallo'],
    ['Sebastián', 'Fernández'],
    ['Mei', 'Liu'],
    ['Tariq', 'Mahmoud'],
    ['Astrid', 'Johansson'],
    ['Kofi', 'Mensah'],
    ['Isabella', 'Conti'],
    ['Rashid', 'Karim'],
    ['Anika', 'Desai'],
    ['Carlos', 'Morales'],
    ['Saoirse', 'Murphy'],
    ['Tomás', 'López'],
    ['Lakshmi', 'Rao'],
    ['Oluwaseun', 'Balogun'],
    ['Anastasia', 'Sokolova'],
    ['Jun', 'Park'],
    ['Fatou', 'Diop'],
    ['Matteo', 'Esposito'],
    ['Esperanza', 'Vargas'],
    ['Hassan', 'Ali'],
    ['Greta', 'Berg'],
    ['Mateus', 'Oliveira'],
    ['Kavya', 'Iyer'],
    ['Ahmad', 'Rahman'],
    ['Beatriz', 'Costa'],
    ['Declan', 'Walsh'],
    ['Chiamaka', 'Nwosu'],
    ['Renata', 'Albuquerque'],
    ['Takeshi', 'Suzuki'],
    ['Layla', 'Hussein'],
    ['Finn', 'Sullivan'],
    ['Gabriela', 'Cruz'],
    ['Ade', 'Ogunleye'],
    ['Viktor', 'Novak'],
    ['Sanjana', 'Reddy'],
    ['Ezra', 'Goldstein'],
    ['Aminata', 'Traoré'],
    ['Cheng', 'Wang'],
    ['Imani', 'Thompson'],
    ['Stefano', 'Bianchi'],
    ['Nadia', 'Saleh'],
    ['Rohan', 'Mehta'],
    ['Chinedu', 'Obi'],
    ['Helga', 'Schmidt'],
    ['Camila', 'Herrera'],
    ['Yusuf', 'Ibrahim'],
    ['Rosa', 'Domínguez'],
    ['Kwame', 'Asante'],
    ['Giulia', 'Ricci'],
    ['Sana', 'Malik'],
    ['Jae-won', 'Kim'],
    ['Freya', 'Hansen'],
    ['Diego', 'Medina'],
    ['Zola', 'Ndlovu'],
    ['Hannu', 'Koskinen'],
    ['Meera', 'Bhatt'],
    ['Cillian', 'Gallagher'],
    ['Adaeze', 'Onyeka'],
    ['Xiulan', 'Zhao'],
    ['Tobias', 'Weber'],
    ['Lupita', 'Reyes'],
    ['Oskar', 'Jensen'],
    ['Nia', 'Carter'],
    ['Rustam', 'Aliyev'],
    ['Valentina', 'Ponce'],
    ['Chibueze', 'Ekene'],
    ['Paavo', 'Virtanen'],
    ['Samira', 'El-Sayed'],
    ['Ronan', 'Byrne'],
    ['Bianca', 'Marinelli'],
    ['Hideki', 'Sato'],
    ['Zuri', 'Bankole'],
    ['Amir', 'Farooqi'],
    ['Elisabeth', 'Andersson'],
    ['Joaquín', 'Navarro']
  ];
}

/* -------------------------------------------------------------------------- */
/*  Endpoints — deploy as Web App to expose                                   */
/* -------------------------------------------------------------------------- */

const SHEET_ID = 'PASTE_YOUR_SHEET_ID_HERE';
const SHARED_SECRET = 'plpspoc-apr-26';

function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || '{}');
    if (body.secret !== SHARED_SECRET) {
      return jsonResponse({ ok: false, error: 'unauthorized' });
    }
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Scores');
    if (!sheet) return jsonResponse({ ok: false, error: 'Scores tab not found' });

    const points = Number(body.points);
    if (isNaN(points)) {
      return jsonResponse({ ok: false, error: 'points must be a number' });
    }

    const submissionId = Utilities.getUuid();
    const now = new Date().toISOString();

    // Scores schema (9 columns):
    //   A=submission_id, B=player_id, C=player_name, D=league_night_id,
    //   E=course_id, F=points, G=submitted_at, H=edited_by, I=edited_at
    const row = [
      submissionId,
      body.player_id || '',
      body.player_name || '',
      body.league_night_id || '',
      body.course_id || '',
      points,
      now,
      body.entered_by || '',
      now
    ];
    sheet.appendRow(row);
    return jsonResponse({ ok: true, submission_id: submissionId, points: points });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (params.secret !== SHARED_SECRET) {
      return jsonResponse({ ok: false, error: 'unauthorized' });
    }
    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName('Leaderboard');
    if (!sheet) return jsonResponse({ ok: false, error: 'Leaderboard tab not found' });

    const values = sheet.getDataRange().getValues();
    if (values.length === 0) {
      return jsonResponse({ ok: true, leaderboard: [], fetched_at: new Date().toISOString() });
    }
    const headers = values[0];
    const rows = values.slice(1)
      .filter(function (r) { return r.some(function (cell) { return cell !== '' && cell !== null; }); })
      .map(function (r) {
        const obj = {};
        headers.forEach(function (h, i) { obj[h] = r[i]; });
        return obj;
      });
    return jsonResponse({
      ok: true,
      leaderboard: rows,
      fetched_at: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* -------------------------------------------------------------------------- */
/*  Form integration — onFormSubmit trigger                                   */
/*                                                                            */
/*  Flow: Google Form -> Form Responses tab (Google-managed) -> this trigger */
/*  fires -> transforms event into Scores schema -> appends to Scores.       */
/*                                                                            */
/*  Install as an installable trigger (NOT a simple trigger):                 */
/*    Triggers (clock icon) -> Add Trigger                                    */
/*      Function: onFormSubmitHandler                                         */
/*      Deployment: Head                                                      */
/*      Source: From spreadsheet                                              */
/*      Event type: On form submit                                            */
/*    Authorize when prompted.                                                */
/*                                                                            */
/*  Update FORM_FIELD_MAP below if the Form's question titles change.         */
/* -------------------------------------------------------------------------- */

// `entered_by` sources from Google's verified-email column on the Form
// response. Requires Form setting: Responses → Collect email addresses: Verified.
// The submitter's email arrives under the namedValues key 'Email Address'.
const FORM_FIELD_MAP = {
  player_name: 'Player',
  course_id:   'Course',
  points:      'Score',
  entered_by:  'Email Address'
};

function onFormSubmitHandler(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const scoresSheet = ss.getSheetByName('Scores');
    if (!scoresSheet) {
      Logger.log('Scores tab not found; aborting form-submit handler.');
      return;
    }

    const nv = (e && e.namedValues) || {};
    Logger.log('Form namedValues: ' + JSON.stringify(nv));

    const get = function (fieldTitle) {
      const vals = nv[fieldTitle];
      return (vals && vals[0]) ? String(vals[0]).trim() : '';
    };

    const playerName = get(FORM_FIELD_MAP.player_name);
    const courseId   = get(FORM_FIELD_MAP.course_id);
    const pointsRaw  = get(FORM_FIELD_MAP.points);
    const enteredBy  = get(FORM_FIELD_MAP.entered_by);

    const playerId = lookupPlayerIdByName_(ss, playerName);
    if (!playerId) {
      Logger.log('Player name not found in Players tab: "' + playerName + '". Row still written with empty player_id.');
    }

    const points = Number(pointsRaw);
    if (isNaN(points)) {
      Logger.log('Non-numeric score submitted: "' + pointsRaw + '"; aborting.');
      return;
    }

    // Derive league_night_id from submission date (POC convention:
    // LN-YYYYMMDD, one league night per calendar day).
    const submittedAt = (nv['Timestamp'] && nv['Timestamp'][0])
      ? new Date(nv['Timestamp'][0])
      : new Date();
    const leagueNightId = 'LN-' + Utilities.formatDate(
      submittedAt, Session.getScriptTimeZone(), 'yyyyMMdd'
    );
    const submittedAtIso = submittedAt.toISOString();

    // Scores schema (9 columns). POC convention: `edited_by` holds the
    // "Entered By" admin on Form submissions, and `edited_at` mirrors
    // `submitted_at`. Every Form submission is admin-entered, so enterer
    // and last-editor collapse at creation time.
    const submissionId = Utilities.getUuid();
    const row = [
      submissionId,
      playerId || '',
      playerName,
      leagueNightId,
      courseId,
      points,
      submittedAtIso,
      enteredBy,
      submittedAtIso
    ];

    scoresSheet.appendRow(row);
    Logger.log(
      'Form submission appended: ' + submissionId +
      ' player="' + playerName + '" course=' + courseId +
      ' points=' + points + ' by="' + enteredBy + '"'
    );
  } catch (err) {
    Logger.log('onFormSubmitHandler error: ' + err.message + '\n' + err.stack);
  }
}

/**
 * Lookup player_id on the Players tab by name (case-insensitive exact).
 * Returns the player_id string or '' if not found.
 */
function lookupPlayerIdByName_(ss, name) {
  if (!name) return '';
  const playersSheet = ss.getSheetByName('Players');
  if (!playersSheet) return '';
  const values = playersSheet.getDataRange().getValues();
  if (values.length < 2) return '';
  const target = name.trim().toLowerCase();
  // Row 0 is headers: [player_id, name, email, phone]
  for (let r = 1; r < values.length; r++) {
    if (String(values[r][1] || '').trim().toLowerCase() === target) {
      return values[r][0];
    }
  }
  return '';
}
