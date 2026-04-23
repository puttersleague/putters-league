/**
 * Puttshack MVP - Sheet-Primary Lite POC Setup
 *
 * Purpose:
 *   Scaffolds a blank Google Sheet with the three-tab spine needed for the
 *   Sheet-Primary Lite POC (Variant B in admin-surface-options.md). Creates
 *   Players (seeded with 100 dummy records), Scores (headers only), and
 *   Leaderboard (formula-driven from Scores, recomputes on mutation).
 *
 * Scoring model (Puttshack):
 *   Points-based, higher wins. Each hole yields points per the Puttshack
 *   table: HIO=50, 2=40, 3=35, 4=30, 5=25, 6=20, 7=18, 8=16, 9+=15.
 *   Supertubes add up to ~50 bonus points per round. Two courses per league
 *   night, 9 holes per course (scoreboard resets between courses), so each
 *   submission represents one 9-hole course with a single final points total
 *   as shown on the Puttshack kiosk.
 *
 *   This POC schema stores only the per-course `points` total, not hole-by-
 *   hole detail. Rationale: the POC is testing concurrent writes, dual-schema
 *   cost, and /admin UX - not scoring audit fidelity. The hole-level breakdown
 *   is a production concern for dispute resolution, not a POC concern.
 *
 * How to run:
 *   1. Open a blank Google Sheet.
 *   2. Extensions -> Apps Script. Paste this file into Code.gs (replace default).
 *   3. Save. Select the `setup` function from the dropdown, click Run.
 *   4. Authorize when prompted (first run only).
 *   5. Return to the Sheet. Three tabs should now exist.
 *
 * Functions:
 *   setup()        Build or rebuild all three tabs. Idempotent - any existing
 *                  tab named Players, Scores, or Leaderboard is deleted and
 *                  recreated from scratch. Safe to re-run any time.
 *   clearScores()  Empty the Scores tab (headers preserved). Use between POC
 *                  test runs to reset without rebuilding Players or Leaderboard.
 *
 * No external dependencies. Pure Apps Script + built-in SpreadsheetApp.
 */

function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  // Insert a temp sheet first so we can safely delete named sheets even if
  // they would otherwise be the last remaining tab. Google Sheets does not
  // allow deleting the final tab in a spreadsheet.
  const tempName = '_setup_temp_' + new Date().getTime();
  const tempSheet = ss.insertSheet(tempName);

  // Idempotency: delete existing named tabs if they exist.
  ['Players', 'Scores', 'Leaderboard'].forEach(function (name) {
    const existing = ss.getSheetByName(name);
    if (existing) ss.deleteSheet(existing);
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
        'WHERE B IS NOT NULL ' +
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
