# POC Plan: Sheet-Primary Lite Challenger Test

**Date:** 2026-04-20
**Status:** Planning only. POC not yet built.
**Subject:** Two-phase, fail-fast proof-of-concept that pressure-tests Variants A (Sheet-Primary Lite bare) and B (Sheet-Primary Lite + /admin) against the standing Session 29 recommendation (Variant C: Hub Lite + /admin). The POC produces empirical data for a go/no-go rubric. It does not write or pre-commit any MVP code.

See companions: `admin-surface-options.md`, `architecture-decision-matrix.md`, `HANDOFF.md`.

---

## 1. Why this POC exists

The Session 29 architecture decision matrix recommends Hub Lite + /admin at 47/60 vs Sheet-Primary Lite at 41/60. That recommendation rests on two empirical assumptions that have never been tested:

1. Apps Script will struggle at 100-player concurrent write load during a league night.
2. /admin-over-Sheets-API is UX-clunky enough on a phone that operators will bypass it for direct-cell edits.

If both assumptions hold, Variant C is correct. If either is wrong, Variant B gets 18 to 29 hours cheaper and the architecture choice flips to a cost-based decision. The POC exists to either confirm or overturn the recommendation through direct measurement, not through further analysis.

---

## 2. Goals

- **Primary.** Produce empirical data on three questions that currently rest on assumptions: Apps Script concurrency, dual-schema cost, /admin phone UX.
- **Secondary.** Surface a realistic hours-to-build number for Variant B's /admin add-on. The 12-22 hour estimate in `admin-surface-options.md` is a guess.
- **Success definition.** POC produces a binary go/no-go rubric answer, not a recommendation document.

---

## 3. What the POC must answer

Four testable hypotheses, each with measurable pass/fail:

| ID  | Question                                  | Pass condition                                        |
|-----|-------------------------------------------|-------------------------------------------------------|
| Q-A | Does Apps Script handle 100 submissions in a 30-min window with a second writer editing rows? | <1% failed writes, no lock timeouts under burst, <30s p95 latency |
| Q-B | How painful is keeping Sheet + GHL schemas in sync under one realistic change? | Under 3 hrs total, under 5 touchpoints, zero data corruption |
| Q-C | Is /admin-over-Sheets-API on a phone fast and crisp enough that operators will not bypass it? | <3s page-load on 4G, <2s write round-trip median, graceful error handling |
| Q-D | How much of the projected 12-22 hrs for Variant B's /admin add-on is real, and where are the unknowns? | Actual hours logged per work-item; variance <25% vs estimate |

---

## 4. Two-phase, fail-fast design

Phase 1 is a cheap spine test that kills Variants A and B early if the foundation is weak. Phase 2 only runs if Phase 1 passes. This saves 8 to 13 hours if the Sheet-Primary spine is brittle.

### Phase 1: Spine Smoke Test (7-11 hrs)

Goal: answer "is the Sheet-Primary spine viable at all?" before investing in pressure tests.

**Shared setup:**
- Google Sheet with three tabs: `Players` (100 seeded dummy rows), `Scores` (schema only, empty), `Leaderboard` (formula-driven, reads from `Scores`).
- Apps Script project bound to the Sheet, deployed as Web App, with two endpoints:
  - `doPost(e)` parses JSON, validates a shared-secret header, appends to `Scores`. Returns `{ok, submission_id}`.
  - `doGet(e)` reads `Leaderboard` range, returns JSON.
- No Supabase, no Next.js, no Vercel in Phase 1. Caller is curl or a minimal HTML fetch page.

**Test 1A: Spine smoke (2-3 hrs)**

- POST one score via curl. Confirm row appears in `Scores` tab.
- GET `/leaderboard`. Confirm JSON shape is usable for a future Hub to consume.
- Edit a `hole_7` value directly in the Sheet from a phone. Confirm `Leaderboard` tab recomputes. Confirm next GET returns updated rank.
- Measure: GET round-trip latency (median, p95). Leaderboard recalc visible delay after direct edit.
- **Pass threshold:** GET p95 <2s. Direct-edit visible in GET within 5s. No quota errors on 10 sequential POSTs. Sheet feels editable on a 4G phone without visible jank.

**Test 1B: Light concurrency sanity (4-6 hrs)**

- Node script fires 100 POSTs over 30 min with two arrival shapes: (a) uniform, (b) burst (40 in a 3-min window).
- Second writer: manual Sheet edits from a phone every couple minutes during the burst.
- Metrics: failed writes, Apps Script execution-log errors, lock timeouts, Sheets API 429s, end-to-end latency.
- **Pass threshold:** <1% failed writes. No lock timeouts under burst. <30s p95 latency. No manual intervention needed.

**Phase 1 exit criteria:**
- PASS → proceed to Phase 2.
- FAIL → Variants A and B are dead. Commit to Variant C. Skip Phase 2.

### Phase 2: Challenger Pressure Tests (8-13 hrs)

Only run if Phase 1 passes. These tests are Variant-B-specific and measure the harder questions.

**Test 2A: Dual-schema change walk-through (2-4 hrs)**

- Scenario: mid-season, owners decide to add `skill_level` (beginner/intermediate/advanced) to player records.
- Touchpoints to time: (1) Sheet column + header + validation, (2) GHL contact custom field + tags, (3) leaderboard surface/filter, (4) /admin player lookup view, (5) reconcile existing players.
- Metrics: wall-clock hours, distinct edit locations, manual reconciliation steps, failure modes.
- **Pass threshold:** Under 3 hrs total. Under 5 touchpoints. Zero data corruption. Fail if reconciliation requires custom scripting.

**Test 2B: /admin-over-Sheets-API phone UX (5-8 hrs)**

- Build: thinnest-possible Next.js page. Service-account auth to Google Sheets API. One screen: search by name → show row → edit one field → commit + write to an `action_log` tab.
- Measurements: cold page-load on iPhone (4G + Wi-Fi), write round-trip latency, behavior under rate-limit (force with a loop), behavior during concurrent Apps Script mutations, visible jank.
- **Pass threshold:** <3s page-load on 4G. <2s write round-trip median. Graceful error handling (visible error, not silent failure) on rate-limit or concurrent-write conflict.

---

## 5. Go/no-go rubric

```
+--------------------------------------+--------------------------------------+
| Outcome                              | Decision                             |
+--------------------------------------+--------------------------------------+
| Phase 1 FAIL                         | Variants A and B dead. Variant C     |
|                                      | stands. Stop. Saves 8-13 hrs.        |
+--------------------------------------+--------------------------------------+
| Phase 1 PASS + Phase 2 all-pass      | Variant B viable. Architecture       |
|                                      | choice becomes cost-based            |
|                                      | (18-29 hrs saved over C). Owner      |
|                                      | preference breaks the tie.           |
+--------------------------------------+--------------------------------------+
| Phase 1 PASS + Phase 2 any-fail      | Variant C stands and planning        |
|                                      | commits to it.                       |
+--------------------------------------+--------------------------------------+
```

Partial-failure interpretation:
- Phase 1 fails → Variants A and B both dead.
- Phase 1 passes, 2A fails → Sheet-primary viable in principle but schema churn makes ongoing ops a tax. Lean Variant C.
- Phase 1 passes, 2A passes, 2B fails → Variant A still viable if owners accept raw-cell editing risk; Variant B not (the /admin value prop breaks). Unlikely call to make.
- All pass → B vs C is purely cost and Season-2-path. Owner preference decides.

---

## 6. Hours estimate

```
+--------------------------------------+-------------+
| Phase 1 (mandatory)                  | 7-11 hrs    |
+--------------------------------------+-------------+
| Sheet + Apps Script setup            | 2-3 hrs     |
| (generated from prompt, see §9)      |             |
| Test 1A smoke + direct-edit          | 0.5-1 hr    |
| Test 1B load harness build           | 3-4 hrs     |
| Test 1B execution + analysis         | 1.5-2 hrs   |
| Phase 1 writeup + go/no-go call      | 0.5-1 hr    |
+--------------------------------------+-------------+

+--------------------------------------+-------------+
| Phase 2 (conditional)                | 8-13 hrs    |
+--------------------------------------+-------------+
| Test 2A walkthrough + measurement    | 2-4 hrs     |
| Test 2B Next.js + service account +  | 5-8 hrs     |
|   deploy + phone test                |             |
| Phase 2 writeup + final rubric       | 1-2 hrs     |
+--------------------------------------+-------------+

Envelope:
  If Phase 1 fails   ->  7-11 hrs total (stop early)
  If Phase 1 passes  -> 15-24 hrs total (full POC)
  Expected value     -> ~11-17 hrs depending on Apps Script holding up
```

---

## 7. Scope boundaries

Explicitly out of scope for the POC:

- No Supabase setup. Variant C is not being tested.
- No magic-link auth build. Test 2B uses a service account; real /admin auth is a separate open item.
- No Fever API or CSV integration.
- No GHL SMS/email builds.
- No player-facing UI beyond what Test 2B requires.
- Throwaway code. Nothing from the POC ships to Season 1.

---

## 8. Open questions to resolve before building

1. **Timing.** Run after owner Q5 sign-off (target 2026-04-22) and before the full validation window closes (target 2026-04-26)? Or defer until all six validation answers land?
2. **Execution mode.** Josh solo in Claude Code, or paired with Cowork for the writeup passes?
3. **Stakeholder review.** Does the POC outcome need owner (Amanda + Bryan) review before committing the architecture, or is Josh the decider?

---

## 9. Sheet generation prompt

Use this prompt in a fresh Claude or ChatGPT chat to produce the Apps Script that sets up the Phase 1 Sheet. Paste the returned `.gs` into the Apps Script editor of a blank Sheet, then run `setup()` once.

```
Generate a Google Apps Script file that, when run against a blank Google Sheet,
sets up the Puttshack MVP Sheet-Primary Lite POC spine. Include a `setup()`
function that creates three tabs with these exact schemas:

1. "Players" tab — columns: player_id, name, email, phone.
   Seed exactly 100 rows. player_id values are P001 through P100. Use realistic
   varied dummy names (mix of cultures/origins; first + last). Emails are
   firstname.lastname@example.com, lowercased. Phones in E.164 format starting
   with +1, area codes rotating through 212, 312, 415, 617, 702.

2. "Scores" tab — columns: submission_id, player_id, player_name,
   league_night_id, course_id, hole_1, hole_2, hole_3, hole_4, hole_5,
   hole_6, hole_7, hole_8, hole_9, hole_10, hole_11, hole_12, hole_13,
   hole_14, hole_15, hole_16, hole_17, hole_18, total, submitted_at,
   edited_by, edited_at. Headers only; no seed rows.

3. "Leaderboard" tab — columns: rank, player_id, player_name, rounds_played,
   total_strokes, avg_per_round. Formula-driven from Scores using QUERY or
   ARRAYFORMULA so it recomputes automatically when Scores is mutated. Sort
   ascending by total_strokes. Rank column uses RANK or ROW-based numbering.

Formatting: freeze and bold header rows. Auto-size columns. Integer format
on total_strokes and rounds_played.

Also include:
- A comment block at the top explaining what the script does and how to run it.
- A `clearScores()` function that empties the Scores tab (headers intact) for
  easy reset between test runs. Preserves Players and Leaderboard.
- Idempotency: if any of the three tabs already exist, delete and recreate.

Return only the Apps Script code (single .gs file). No external dependencies.
```

After running `setup()`, capture the Sheet ID from the URL for use in the Apps Script POST/GET endpoint code (authored in a separate step during Test 1A).

---

## 10. Phase 1 Findings Log

Running log of observations, decisions, and surfaced architectural costs as Phase 1 is built and tested. Each entry is dated and attributed to a specific test or debugging event. These roll up into the eventual `poc-findings.md` rubric application.

### 2026-04-21 — Google Form "Edit your response" produces orphan Scores rows

**Observation.** During initial spine smoke testing, a Form response edited via Google's built-in "Edit your response" link fired `onFormSubmit` a second time, but `e.namedValues` contained only the changed field (`Score`) plus `Timestamp`. Fields that did not change (`Player`, `Course`, `Entered by`) were absent from the event payload. The handler appended a new Scores row regardless, writing blank strings for `player_id`, `player_name`, and `course_id`. The Leaderboard's QUERY grouped the orphan row into its own bucket (empty player_id/name), collapsing real player data into a misleading aggregate.

**Decision: Option A — disable Form response editing (selected 2026-04-21).**

- Action: Google Form → Settings → Responses → "Allow response editing" turned **OFF**.
- Rationale: Matches Variant A's core value proposition. The Sheet is the admin surface; corrections happen either by editing a Scores cell directly on a phone, or by submitting a new response. Keeps the trigger logic simple and append-only.
- Status: Applied. Spine smoke test resumed cleanly.

**Cost captured against Variants A and B (not visible on the original decision matrix).**

Without update-aware trigger logic, the Form layer silently drops partial updates when edit-response is re-enabled. Any future flow that wants to surface "fix a typo" through the Form (rather than the Sheet) requires custom update logic. This is a concrete operational fragility for Sheet-Primary architectures that should be added to the Phase 1 writeup.

**Deferred alternatives if Form-edit support is needed later.**

- **Option B — Update-in-place on the existing row.**
  - Add a `form_response_id` column to `Scores` (Google stamps a unique ID on each Form response that persists across edits).
  - In `onFormSubmitHandler`, detect edit events by checking whether a row with the incoming `form_response_id` already exists in `Scores`. If so, update that row in place rather than appending.
  - Effort: ~1–2 hrs.
  - Risk: Apps Script lock contention under concurrent writes. Needs to be re-validated during Test 1B load test.
  - Best if: the only scenario is admins correcting their own recent typos, and Scores stays canonical as a single row per submission.

- **Option C — Dispute / supersedes model.**
  - Insert a new row with `score_status = valid` and mark the previous row `score_status = superseded`, wired through a self-referential `supersedes` FK. Matches the soft-status dispute pattern in the existing Hub data-model diagram (`diagrams/data-model.md`).
  - Effort: high. Requires adding `score_status` and `supersedes` columns to Scores, updating the Leaderboard QUERY to filter `WHERE score_status = 'valid'`, and adding audit logic to both the Form trigger and the /admin path.
  - Best if: the MVP needs to preserve full edit history for disputes, not just correct a typo. This is the Variant C pattern; re-implementing it on top of a Sheet backend is most of the work of just building Variant C.

### 2026-04-21 — Test 1A findings (Session 33)

Three findings from the Web App deployment + Test 1A smoke test. Full measurements in `01-planning/puttshack-mvp/poc/session-33-notes.md`.

**F1 — GET p95 latency exceeds 2s budget on hot path.** Ten sequential GETs spaced 1s: `1.90, 2.04, 2.09, 2.15, 2.16, 2.49, 2.63, 2.96, 3.05, 3.06` seconds. Median ~2.33s, p95 ~3.05s. Only one sample under 2s. Not a cold-start artifact (first sample was fastest). Apps Script's two-hop redirect path (script.google.com → script.googleusercontent.com/echo) imposes a floor that sits at or above 2s on a warm container. **This is the rubric-killing finding for Variants A and B** per §4 Test 1A pass threshold (GET p95 < 2s).

**F2 — Apps Script POST redirect pattern is POST→302→GET, not POST→302→POST.** Programmatic clients must follow Apps Script's redirect with a GET (the `/echo?user_content_key=<token>` endpoint returns the cached `doPost` response via GET only). `curl -X POST -L` or `curl -L --post301 --post302 --post303` forces POST on the redirect and returns HTTP 405 silently. Correct curl form is `curl -L -d '<body>'` (no `-X POST`). Any Variant A/B spec for a Next.js Player Hub client needs this documented; debugging from scratch cost ~20 minutes this session.

**F3 — Apps Script deployment snapshot lag.** Edits via "Manage deployments → Edit → Version dropdown" silently serve stale code unless "New version" is explicitly selected. Entangled with F2 during diagnosis — both contributed to the initial 405 symptom. Ops tax for any Variant A/B iteration: every `Code.gs` change requires a conscious redeploy step. Variant C (Next.js + Vercel) auto-deploys on git push and structurally lacks this failure mode.

**Verdict.** Phase 1 FAIL per `poc-plan.md` §5 rubric (any-fail rule → any check below threshold = fail). F1 alone closes the verdict; F2 and F3 are additional costs captured against Variants A and B. Phase 2 cancelled for Sheet-Primary spine. Session 34 commits to Variant C (or widens to approaches-not-yet-considered first).

### Other findings to watch for as Phase 1 continues (now moot — Phase 1 closed)

- ~~Apps Script execution quota under the Test 1B burst load shape (40 submissions in 3 minutes).~~ Not tested; Phase 1 failed before Test 1B.
- ~~Leaderboard formula recalc latency visible on a phone after a direct Sheet edit.~~ Functionally fast per Session 33 Test 1A (c); strict < 5s threshold inconclusive at minute-precision commit timestamp.
- ~~Whether `clearScores()` causes any lingering Leaderboard rendering issues.~~ Not tested.
- Form dropdown-sync friction: the Player Name dropdown is currently hand-curated. 100 names is manageable; at scale the list diverges from the seeded `Players` tab. _(Deferred to retrospective if Variant A/B is ever revisited.)_

---

## 11. Next session

After this plan lands:

1. Confirm POC execution timing with Josh (§8 Q1).
2. Run Phase 1 as a standalone session. Apply exit criteria before starting Phase 2.
3. Write findings into `poc-findings.md` and apply the go/no-go rubric.
4. Commit the architecture choice and propagate to `scope-tracker.xlsx` + downstream docs.

---

## Sources

- [admin-surface-options.md](admin-surface-options.md)
- [architecture-decision-matrix.md](architecture-decision-matrix.md)
- [Skinny-MVP-Assessment.md](Skinny-MVP-Assessment.md)
- [comms/skinny-mvp-validation-questions.md](comms/skinny-mvp-validation-questions.md)
- [HANDOFF.md](HANDOFF.md)
- [docs/PROJECT-NOTES.md](../../docs/PROJECT-NOTES.md) Session 28 and 29 entries
