# Tech Stack Validation Prototype

## Context

The adversarial review of the v2 Company Z architecture flagged Apps Script Web Apps as a reliability risk under league-night load (12 groups submitting scores within ~30 minutes). The proposed mitigation replaces direct Apps Script calls with a Vercel KV buffer layer. This prototype is an A/B test that produces real numbers — either the concern is validated and the mitigation works, or the concern is theoretical at pilot scale and the simpler architecture is fine. Either outcome is actionable.

**What we're comparing:**
- **Architecture A (Original):** Browser → Vercel API route → Apps Script Web App → Google Sheets
- **Architecture B (Mitigated):** Browser → Vercel API route → Vercel KV (instant) → Apps Script batch pull every 2 min → Google Sheets

**Time estimate:** 3-4 hours to build, deploy, and run the tests.

---

## Pass/Fail Criteria (define before building)

| Test | Pass | Fail |
|------|------|------|
| Arch A: 12 concurrent writes | All 12 rows in Sheets, median response <3s | Missing rows OR median >5s |
| Arch B: 12 concurrent writes to KV | All 12 in KV, median response <200ms | Missing entries OR median >500ms |
| Arch B: batch sync to Sheets | All 12 rows in Sheets within 4 min | Missing rows OR >6 min delay |
| Leaderboard read from KV | <200ms | >1s |
| Leaderboard read from Sheets via Apps Script | <3s | >8s or timeout |
| Auto-accept batch (30-min stale scores) | Marked within 10 min of crossing threshold | Not marked or trigger didn't fire |

**If Architecture A passes cleanly**, the simpler stack is fine for a 48-player pilot. No mitigation needed yet.
**If Architecture A fails**, the KV buffer is validated as necessary and we build with Architecture B from the start.

---

## Infrastructure (3 things to set up)

### 1. Google Sheet — "PL Validation Prototype"

Create manually in browser. Two tabs:

**Tab `Scores_A`** (Architecture A — direct writes):
`submission_id | player_id | group_id | session_id | score | status | submitted_at | received_at`

**Tab `Scores_B`** (Architecture B — batch writes):
Same columns.

That's it. No other sheets from the 9-sheet model. We're only testing write reliability.

### 2. Apps Script (bound to the spreadsheet) — `Code.gs`

Three functions:

| Function | Trigger | Purpose |
|----------|---------|---------|
| `doPost(e)` | Web App endpoint (HTTP) | Arch A: receives score JSON, appends row to `Scores_A`, returns success/failure + timestamp |
| `pullFromKV()` | Time-driven, every 2 min | Arch B: GETs pending scores from Vercel endpoint, batch-writes to `Scores_B`, POSTs back to mark them synced |
| `autoAcceptStaleScores()` | Time-driven, every 5 min | Reads `Scores_B` rows where status=`pending` and submitted_at >30 min ago, updates to `auto_accepted` |

Also add a `doGet(e)` that reads `Scores_A` and returns JSON — used for the leaderboard-from-Sheets latency test.

**Important:** Build two versions of `doPost` — one naive (no locking) and one with `LockService.getScriptLock()`. Test both to see if locking alone prevents data loss, or if the KV buffer is necessary regardless.

Deploy as Web App: "Execute as: Me", "Anyone with the link".

### 3. Vercel Project — `pl-validation`

New Next.js project with Vercel KV (Upstash Redis, free tier — add from Vercel dashboard > Storage).

```
pl-validation/
├── app/
│   ├── api/
│   │   ├── score-direct/route.ts      # POST → forwards to Apps Script Web App
│   │   ├── score-buffered/route.ts    # POST → writes to Vercel KV
│   │   ├── kv/
│   │   │   ├── pending-scores/route.ts  # GET → returns pending scores (called by Apps Script)
│   │   │   └── mark-synced/route.ts     # POST → removes synced entries from KV
│   │   └── leaderboard/
│   │       ├── from-kv/route.ts       # GET → reads sorted set from KV
│   │       └── from-sheets/route.ts   # GET → calls Apps Script doGet
│   └── page.tsx                       # Test dashboard — 3 buttons, results table
├── .env.local                         # APPS_SCRIPT_URL, KV_REST_API_URL, KV_REST_API_TOKEN, AUTH_SECRET
└── package.json
```

~8 source files total. No styling, no design system. Plain HTML table for results.

---

## API Route Details

| Route | Method | What it does |
|-------|--------|-------------|
| `/api/score-direct` | POST | Receives `{player_id, group_id, session_id, score}`. Forwards to Apps Script Web App URL. Returns round-trip time + success/failure. |
| `/api/score-buffered` | POST | Same payload. Generates UUID. Pushes to KV `pending_scores` list, sets `score:{id}` hash, updates `leaderboard:session_1` sorted set. Returns <100ms. |
| `/api/kv/pending-scores` | GET | Returns all items on `pending_scores` list as JSON. Requires bearer token. Called by Apps Script. |
| `/api/kv/mark-synced` | POST | Receives `{submission_ids: [...]}`. Removes from `pending_scores` list. Called by Apps Script after Sheets write. |
| `/api/leaderboard/from-kv` | GET | Reads `leaderboard:session_1` sorted set. Returns sorted scores + timing. |
| `/api/leaderboard/from-sheets` | GET | Calls Apps Script `doGet`. Returns scores + timing. |

---

## Test Dashboard (`page.tsx`)

Single client component. Three buttons:

1. **"Run Architecture A Test"** — fires 12 concurrent `fetch()` to `/api/score-direct` with player_01–player_12, random Puttshack scores (400-700 points)
2. **"Run Architecture B Test"** — same 12 concurrent calls to `/api/score-buffered`
3. **"Run Leaderboard Comparison"** — parallel calls to both leaderboard endpoints

Results display as an HTML table:

| Metric | Arch A (Direct) | Arch B (KV Buffer) |
|--------|----------------|-------------------|
| Attempted | 12 | 12 |
| Succeeded | ? | ? |
| Failed | ? | ? |
| Fastest (ms) | ? | ? |
| Slowest (ms) | ? | ? |
| Median (ms) | ? | ? |
| Wall clock (ms) | ? | ? |
| Leaderboard read (ms) | ? | ? |

Plus a per-submission log showing individual timings.

---

## Build Sequence (in order — each step is testable before moving on)

### Step 1: Google Sheet + Apps Script (~45-60 min)
1. Create "PL Validation Prototype" spreadsheet with `Scores_A` and `Scores_B` tabs + headers
2. Write `doPost(e)` — naive version (no lock). Deploy as Web App.
3. Test with curl: `curl -L -X POST -H "Content-Type: application/json" -d '{"player_id":"test","score":500}' "WEB_APP_URL"`
4. Verify row appears in `Scores_A`
5. Add `doGet(e)` to read Scores_A and return JSON. Redeploy.
6. Write `pullFromKV()` and `autoAcceptStaleScores()` — these can't be tested until Vercel is up, so just write them.

### Step 2: Vercel project + API routes (~60-90 min)
1. `npx create-next-app pl-validation --typescript --app`
2. Add Vercel KV from dashboard (Storage > Create > KV)
3. Set env vars: `APPS_SCRIPT_URL`, `AUTH_SECRET`
4. Implement routes in this order:
   - `/api/score-direct` → test with curl, verify it hits Apps Script
   - `/api/score-buffered` → test with curl, verify data in KV via Vercel dashboard
   - `/api/kv/pending-scores` → test with curl
   - `/api/kv/mark-synced` → test with curl
   - `/api/leaderboard/from-kv` and `/api/leaderboard/from-sheets`
5. Deploy to Vercel

### Step 3: Connect Apps Script batch triggers (~15 min)
1. Update `pullFromKV()` with the deployed Vercel URL
2. Run `pullFromKV()` manually (Run button in editor). Verify rows appear in `Scores_B`.
3. Set up time-driven triggers: `pullFromKV` every 2 min, `autoAcceptStaleScores` every 5 min
4. Redeploy Web App (new deployment — Apps Script requires this for code changes)

### Step 4: Test dashboard (~30-45 min)
1. Build `page.tsx` — 3 buttons, results table, per-submission log
2. Deploy
3. Smoke test: run each button with 1 submission, verify end-to-end

### Step 5: Run the real tests (~30-45 min)

**Round 1 — Cold start (wait 10+ min after last call):**
1. Clear both Sheets tabs
2. Run Arch A test (12 concurrent). Record results. Check `Scores_A` row count.
3. Clear both tabs. Flush KV.
4. Run Arch B test (12 concurrent). Record results. Wait 2-3 min. Check `Scores_B` row count.
5. Run leaderboard comparison. Record latencies.

**Round 2 — Warm (run immediately after Round 1):**
6. Repeat steps 2-5 without waiting.

**Round 3 — Arch A with LockService:**
7. Update `doPost` to use `LockService.getScriptLock()`. Redeploy.
8. Run Arch A test again. Compare data loss with vs. without locking.

**Round 4 — Auto-accept validation (35 min wait):**
9. Submit 1 score via Arch B with status `pending`.
10. Wait 35 minutes.
11. Check `Scores_B` — status should be `auto_accepted`.
12. Check Apps Script execution logs to verify triggers fired.

---

## What This Does NOT Test

- Auth, photo upload, GHL workflows, Fever integration — orthogonal concerns
- The full 9-sheet data model — only Scores matter for concurrency validation
- Mobile device behavior — browser test is sufficient for backend reliability
- Production-scale load (200+ players) — only testing pilot scale (48 players, 12 groups)

## What To Do With the Results

- **If Arch A fails (missing rows or >5s median):** Build with Arch B from the start. The Vercel KV buffer becomes part of the MVP architecture, not a future optimization.
- **If Arch A passes with LockService:** The simpler architecture works for the pilot. Document the lock requirement. Plan the KV migration for Phase 2 (multi-venue).
- **If Arch A passes without locking:** The adversarial concern was theoretical at this scale. Build the simpler architecture. Revisit at 3+ concurrent venues.

Save the test dashboard — it becomes a regression test for any future architecture changes.

---

## Verification

After building, the complete validation is:
1. Open the deployed test dashboard URL in a browser
2. Click each of the 3 test buttons
3. Compare the results table against the pass/fail criteria above
4. Check Google Sheets to count rows (12 expected per test)
5. Check Apps Script execution logs (Extensions > Apps Script > Executions) to verify batch triggers fired
6. Screenshot the results table — this is the deliverable that answers the adversarial review
