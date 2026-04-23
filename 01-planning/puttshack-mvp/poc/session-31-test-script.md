# Session 31 Test Script + Capture Doc

**Status:** Working document. Fill in the capture slots as you run. Claude synthesizes this into `session-31-notes.md` after you report results.

**Date run:** 2026-04-__
**Tester:** Josh (solo, async — Claude coaches via this doc)
**Phone model:** __________
**Mobile OS:** iOS / Android __________
**Network:** home WiFi / cell / Puttshack WiFi (circle)

---

## Pre-flight

### PF-1. Confirm Apps Script has the Session 30 fix

Your local `sheet-primary-setup.gs` still reads `WHERE B IS NOT NULL` on line 181. Your Apps Script browser session has the edited `WHERE F IS NOT NULL`. **For this session, use the Apps Script browser tab — do not re-paste from the local file** or you'll reintroduce the double-count bug.

Verify before starting: open `script.google.com` via the Incognito window signed into the throwaway account, open your POC script, search for `WHERE` in the `queryFormula` string. Confirm it says `F IS NOT NULL`. ✅ / ❌
Confirmed, It is actually on line 142

> **Capture:** _____

### PF-2. Reset the Sheet

From the Apps Script editor, run `setup()`. This will rebuild all three tabs and wipe any Session 30 test data.

> **Result:** clean rebuild / `Service Spreadsheets failed` (if this happens, close all tabs, wait 30s, retry — it's Finding A from Session 30 reproducing)
> **Attempts needed:** _____
> **Notes:** _____

### PF-3. Confirm Google Sheets mobile app is signed into the throwaway account

Open the Google Sheets app on your phone. Tap the profile avatar top-right. Confirm the throwaway account is active (or add it and switch). This matters — the POC Sheet is only accessible from that identity.

> **Account switching friction:** _____ (seconds lost, any multi-account confusion?)

### PF-4. Open the POC Sheet in the mobile app

Paste the Sheet URL into Safari/Chrome on the phone, it should hand off to the Sheets app. (URL: your Session 30 POC Sheet — ID `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8`.)

> **Load time (seconds from tap to Scores tab fully rendered):** _____
> **Any errors / permissions prompts:** _____

### PF-5. Start screen recording on your phone

iOS: Control Center → Screen Record (tap, 3-second countdown).
Android: Quick Settings → Screen Record.

Keep it running through all three test blocks below. You'll review it after to pull exact seconds-per-score numbers rather than trying to stopwatch in real time. Labels like "1A START" should be spoken aloud into the recording at the start of each timed block so you can locate them later.

---

## Task 1A — Raw Sheets mobile UX test

**Goal:** Time how long an operator actually needs to enter 20 scores on a phone, and capture the friction.

### 1A.1 Pre-populate the roster paste block

In your **desktop** browser (not phone — this is prep), open the POC Sheet, go to the Scores tab, click cell A2, paste this block. (Tab-separated; Sheets will split into 9 columns.)

```
S001	P001	James Smith	LN001	C1		2026-04-20T18:30:00Z		
S002	P001	James Smith	LN001	C2		2026-04-20T18:30:00Z		
S003	P002	Maria Garcia	LN001	C1		2026-04-20T18:30:00Z		
S004	P002	Maria Garcia	LN001	C2		2026-04-20T18:30:00Z		
S005	P003	Wei Chen	LN001	C1		2026-04-20T18:30:00Z		
S006	P003	Wei Chen	LN001	C2		2026-04-20T18:30:00Z		
S007	P004	Aisha Patel	LN001	C1		2026-04-20T18:30:00Z		
S008	P004	Aisha Patel	LN001	C2		2026-04-20T18:30:00Z		
S009	P005	Olumide Adebayo	LN001	C1		2026-04-20T18:30:00Z		
S010	P005	Olumide Adebayo	LN001	C2		2026-04-20T18:30:00Z		
S011	P006	Sofia Rodriguez	LN001	C1		2026-04-20T18:30:00Z		
S012	P006	Sofia Rodriguez	LN001	C2		2026-04-20T18:30:00Z		
S013	P007	Kenji Tanaka	LN001	C1		2026-04-20T18:30:00Z		
S014	P007	Kenji Tanaka	LN001	C2		2026-04-20T18:30:00Z		
S015	P008	Fatima Al-Hassan	LN001	C1		2026-04-20T18:30:00Z		
S016	P008	Fatima Al-Hassan	LN001	C2		2026-04-20T18:30:00Z		
S017	P009	Dmitri Volkov	LN001	C1		2026-04-20T18:30:00Z		
S018	P009	Dmitri Volkov	LN001	C2		2026-04-20T18:30:00Z		
S019	P010	Priya Sharma	LN001	C1		2026-04-20T18:30:00Z		
S020	P010	Priya Sharma	LN001	C2		2026-04-20T18:30:00Z		
```

20 rows, column F (points) blank, column G (submitted_at) filled, columns H/I blank. Players P001-P010, each with a C1 and C2 row.

Verify after paste: Leaderboard tab should still be empty (no scores → QUERY returns nothing).

> **Paste result:** clean / off-by-one / needed fiddling: _____
> **Leaderboard state after paste:** empty ✅ / unexpected content (describe): _____

### 1A.2 Switch to phone. Open Scores tab in Sheets mobile app.

Navigate to column F, row 2 (first `points` cell, which is for S001 = P001 C1).

### 1A.3 Score list to enter (memorize or keep visible on a second screen)

Enter these 20 points in row order (2→21). Target values were selected to give a realistic spread across Puttshack's 400–650 typical range:

| Row | Player | Course | Points |
|-----|--------|--------|--------|
| 2 | P001 James Smith | C1 | 485 |
| 3 | P001 James Smith | C2 | 520 |
| 4 | P002 Maria Garcia | C1 | 540 |
| 5 | P002 Maria Garcia | C2 | 475 |
| 6 | P003 Wei Chen | C1 | 625 |
| 7 | P003 Wei Chen | C2 | 580 |
| 8 | P004 Aisha Patel | C1 | 395 |
| 9 | P004 Aisha Patel | C2 | 430 |
| 10 | P005 Olumide Adebayo | C1 | 510 |
| 11 | P005 Olumide Adebayo | C2 | 555 |
| 12 | P006 Sofia Rodriguez | C1 | 585 |
| 13 | P006 Sofia Rodriguez | C2 | 610 |
| 14 | P007 Kenji Tanaka | C1 | 445 |
| 15 | P007 Kenji Tanaka | C2 | 490 |
| 16 | P008 Fatima Al-Hassan | C1 | 565 |
| 17 | P008 Fatima Al-Hassan | C2 | 535 |
| 18 | P009 Dmitri Volkov | C1 | 420 |
| 19 | P009 Dmitri Volkov | C2 | 465 |
| 20 | P010 Priya Sharma | C1 | 500 |
| 21 | P010 Priya Sharma | C2 | 525 |

### 1A.4 Timing protocol

1. Say "1A START" into the recording with the phone pointed at the Sheet.
2. Enter all 20 scores in row order.
3. "Enter a score" = tap cell → open keyboard if not already → type points → commit (Enter/Next/tap away) → move to next cell.
4. If you tap the wrong cell, fat-finger a number, or enter the wrong value, **let it happen and correct it in stream**. Don't restart — the goal is to measure real friction.
5. Also simulate "dual admin coordination": say aloud (for the recording) every 5 scores, something like "Amanda, I just did P003 C1 540" — this forces the cognitive overhead of verbal handoff that a real league night will have.
6. Say "1A END" into the recording after committing score 20.

### 1A.5 Cognitive-friction check-ins (speak into recording, don't stop entering)

- After score 3: "Did I have to think about which row P002 C2 was on?"
- After score 10: "Am I getting faster or still searching?"
- After score 15: "What's the worst part of this workflow right now?"
- After score 20: "Would I trust Amanda to do 100 of these on a live league night with people waiting?"

### 1A.6 Capture (fill in after reviewing the recording)

> **Total elapsed time, "1A START" to "1A END":** _____ seconds
>
> **Seconds per score (total / 20):** _____
>
> **Fat-finger events (count anything where you corrected a number, mis-tapped a cell, or typed in the wrong row — even if caught):** _____
>
> **Wrong-row incidents specifically (typed a value into the wrong player's row and had to undo):** _____
>
> **First 5 scores avg (rows 2-6):** _____ sec each
> **Last 5 scores avg (rows 17-21):** _____ sec each
> **(Learning curve — is the gap big? If last-5 is still >20s each, it's not a learning problem.)**
>
> **Cognitive-friction notes (transcribe your voice memos):**
> - Score 3: _____
> - Score 10: _____
> - Score 15: _____
> - Score 20: _____
>
> **Most painful specific friction (free text):** _____
>
> **Verdict — would you put Amanda on a phone in front of 100 players with this?** YES / NO / MAYBE WITH HELP — _____

### 1A.7 Verify Leaderboard recomputed

Open the Vercel URL (`https://leaderboard-web-chi.vercel.app`) on your phone after all 20 scores land. Wait for next 60s revalidate (or hard-refresh).

> **Leaderboard shows all 10 players with `rounds_played: 2`:** ✅ / ❌
> **Top 3 by total points match expectation (P003 should lead at 1205, P006 second at 1195, P008 third at 1100):** ✅ / ❌
> **Any glitches, partial rows, slow render:** _____

---

## Task 2 — Stability: bad-data type resilience

Still on raw Sheets. Do not reset the Sheet — you want the 20 scores from 1A to stay so you can observe how bad data interacts with good data.

### 2.1 Add 4 test rows

On the **desktop** (easier for this specific test), paste these 4 rows at the bottom of Scores (cell A22):

```
S101	P011	Test Alpha	LN001	C1	520 pts	2026-04-20T19:00:00Z		
S102	P012	Test Beta	LN001	C1	520.5	2026-04-20T19:00:00Z		
S103	P013	Test Gamma	LN001	C1		2026-04-20T19:00:00Z		
S104	P014	Test Delta	LN001	C1	abc	2026-04-20T19:00:00Z		
```

(Note: for row S103 the points column is intentionally empty after paste; also go back and manually `Delete` the cell content if the paste left a zero, then tab out. The goal is a truly empty/null cell.)

### 2.2 Observe Leaderboard behavior for each

After each row lands, check the Leaderboard tab AND the Vercel leaderboard (wait 60s for the Vercel refresh).

> **`520 pts` (S101/P011):**
> - Does P011 appear on Leaderboard? ✅ / ❌
> - If yes, what's the `total_points` value? _____
> - If no, is it silently dropped by the QUERY (no error) or a visible `#VALUE!` error? _____
>
> **`520.5` (S102/P012):**
> - Does P012 appear? ✅ / ❌
> - `total_points` value: _____
> - Is it rounded or preserved as-is? _____
> - The points column has a `0` number format applied (integer) — does the QUERY still sum it correctly? _____
>
> **Empty string (S103/P013):**
> - Does P013 appear? ✅ / ❌
> - (Expected: NO, because `WHERE F IS NOT NULL` should filter it. Confirm.)
>
> **`abc` (S104/P014):**
> - Does P014 appear? ✅ / ❌
> - `total_points` value: _____
> - Is it a string sum artifact (e.g., `"abc"` concatenated), a `#VALUE!` error, or silently dropped? _____

### 2.3 Interpretation prompt

> **Which of these 4 values actually corrupt the Leaderboard's output in a way a real user might miss?** _____
>
> **Which ones are caught by the existing schema well enough?** _____

### 2.4 Clean up

Delete rows 22-25 before moving on, so they don't pollute 1B testing.

> **Cleanup done:** ✅ / ❌

---

## Task 3 — Stability: delete-row recovery

### 3.1 Pick a mid-roster row

On the phone (since this tests the worst-case "admin fumbles on mobile" scenario): go to the Scores tab. Pick row 12 (should be P006 Sofia Rodriguez, C1, points 585 from 1A).

### 3.2 Delete the entire row

On mobile Sheets: tap the row number 12 to select, then the overflow menu → **Delete row** (NOT "Clear contents" — those are different operations and you want the hard delete).

> **Delete executed cleanly:** ✅ / ❌
> **Any mobile-specific friction (context menu hard to find, mis-taps):** _____

### 3.3 Observe recovery

Check both the in-Sheet Leaderboard and the Vercel leaderboard (wait 60s).

> **P006 Sofia Rodriguez:**
> - Disappears entirely? ✅ (if only one row remained) / ❌
> - Or appears with `rounds_played: 1` and `total_points: 610` (just the C2 row left)? _____
> - (Expected: appears with rounds_played: 1, total: 610)
>
> **Any `#REF!` or `#N/A` propagation anywhere on Leaderboard:** ✅ / ❌
>
> **ARRAYFORMULA rank column (A) still computes cleanly:** ✅ / ❌

### 3.4 Re-add the deleted row (for 1B cleanliness)

On desktop, re-paste `S011	P006	Sofia Rodriguez	LN001	C1	585	2026-04-20T18:30:00Z		` in row 12 (insert a row if needed, or just paste at bottom — position doesn't matter for QUERY).

> **Re-add done:** ✅ / ❌

---

## DECISION GATE — bail on 1B or keep going?

At this point you've finished 1A, Task 2, Task 3 on the raw Sheets path. Before investing 45 min in 1B (Forms build + Forms test), sanity-check whether it's still worth it:

- **If 1A was unambiguously painful (seconds-per-score > 20, fat-finger rate > 2 per 20, cognitive-friction notes trend "this is bad"):** 1B is still worth running — you want the A/B delta quantified so Session 32 scope is clear. **Proceed to 1B.**
- **If 1A was unambiguously fine (seconds-per-score < 12, zero fat-fingers, Amanda-would-be-fine vibe):** 1B is still worth running — but now the experiment is "can Forms make it *even better*, or does Forms add tap overhead?" A different question, still worth ~45 min. **Proceed to 1B.**
- **If 1A was somewhere in between:** 1B is the decider. **Proceed to 1B.**
- **If you're out of time / energy:** STOP HERE. Report 1A + Task 2 + Task 3 results. Claude writes up "Session 31 partial" and we schedule 1B separately.

> **Your call:** PROCEED TO 1B / STOP HERE — _____

---

## Task 1B — Google Forms A/B comparison (build + test)

Only proceed if you hit PROCEED above.

### 1B.1 Build the form (~30-45 min, desktop work)

Follow `score-entry-alternatives.md` ("Setup steps" section, lines 194-211) exactly. Key steps recap:

1. POC Sheet → Tools → **Create a form**. Name it `PL Puttshack MVP — Score Entry`.
2. Add 5 questions in this order:
   - **Player** — Dropdown. Type in all 10 test players manually for this POC (skip formRanger for now to save time — add it only if the form is slow or you want to prove out dynamic dropdown):
     - `P001 — James Smith`
     - `P002 — Maria Garcia`
     - `P003 — Wei Chen`
     - `P004 — Aisha Patel`
     - `P005 — Olumide Adebayo`
     - `P006 — Sofia Rodriguez`
     - `P007 — Kenji Tanaka`
     - `P008 — Fatima Al-Hassan`
     - `P009 — Dmitri Volkov`
     - `P010 — Priya Sharma`
   - **Course** — Multiple choice. Options: `C1`, `C2`.
   - **League Night** — Short answer, pre-filled default `LN001` (or Dropdown with one option if you want the drop-down UX feel).
   - **Points** — Short answer. **Response validation: Number → Between → 0 and 2000.** Custom error message: "Enter integer points 0-2000."
   - **Entered By** — Multiple choice. Options: `Amanda`, `Bryan`, `Josh (testing)`.
3. Form settings (gear icon):
   - Presentation → "Show link to submit another response" ON.
   - Responses → "Collect email addresses" OFF (skip auth friction for test; revisit for prod).
   - Responses → "Allow response editing" ON (for last-response typo recovery — test this in 1B.8).
4. Link form responses to this Sheet: top of form responses tab → green Sheets icon → "Create a new spreadsheet" NO, "Select existing spreadsheet" YES → pick the POC Sheet.
5. A new tab `Form Responses 1` appears. **Decision: Strategy A or Strategy B from score-entry-alternatives.md.**
   - **Recommend Strategy B** for this test: leave old Scores tab alone, let Forms write to `Form Responses 1`. No Leaderboard QUERY rewrite needed for this session — you'll manually verify the raw rows landed correctly. (Rewriting QUERY just to prove Forms writes is over-engineering for a UX comparison.)
6. Get the form URL: top-right of form editor → "Send" → link icon → Shorten URL → Copy.
7. Bookmark the form URL on the phone (add to home screen for PWA-like launch).

> **Build time (actual, from "create a form" to "bookmarked on phone"):** _____ min
> **Friction encountered during build:** _____
> **Any formRanger-equivalent need surfaced (e.g., "I want this dropdown to pull from Players tab automatically"):** _____

### 1B.2 Timing protocol (same as 1A)

Open the form on the phone via the home-screen bookmark. Same screen recording protocol, same cognitive-friction check-ins, same 20 scores.

Say "1B START" into the recording. Enter all 20 scores using the form. Say "1B END" after the last Submit.

**Important:** Forms will loop you back to question 1 after each Submit (via "Submit another response"). Don't close the form between scores — measure the full loop.

### 1B.3 Capture

Use the same 20-score table from 1A.3 above. Enter the same 20 values in the same order.

> **Total elapsed time, "1B START" to "1B END":** _____ seconds
>
> **Seconds per score:** _____
>
> **Fat-finger events:** _____
>
> **Wrong-player dropdown selections (did the search-to-type-first-letters actually work?):** _____
>
> **Validation errors triggered (times the form rejected your input):** _____
>
> **Tap count per score (estimate — Forms' multi-screen flow vs. raw-cell single-type):** _____
>
> **First 5 avg / Last 5 avg:** _____ / _____
>
> **Cognitive-friction notes:**
> - Score 3: _____
> - Score 10: _____
> - Score 15: _____
> - Score 20: _____

### 1B.4 Verify rows landed in Form Responses 1

On desktop, open the Form Responses 1 tab. Expect 20 rows. Check:

> **Row count:** _____ (should be 20)
> **Any missing fields on any row:** _____
> **Timestamp column populated for all:** ✅ / ❌
> **Points column is numeric (not string):** ✅ / ❌

### 1B.5 Concurrency test — dual-phone simultaneous submit

You need a second phone, second tab/browser, or laptop with the form open.

1. Open the form on two devices/tabs simultaneously.
2. Fill in both — one for P001 C1 score 999, other for P002 C1 score 888.
3. Hit Submit on both within ~1 second of each other (count down: "3... 2... 1... submit").
4. Check Form Responses 1. Both rows should appear, no merging, no dropped submission.

Both submissions landed

> **Both submissions landed:** ✅ / ❌
> **Any ordering weirdness / missing data:** _____
> **Timestamp delta between the two:** _____ ms
>
> **Session 30 Finding B (orphan-row race): reproducible under Forms?** YES / NO
> (Expected: NO — Forms writes are atomic, there's no uncommitted-cell-edit state to leak.)

### 1B.6 Concurrency test — clearScores during in-flight submit

1. Set up: Admin #1 (you) has the form open on phone, filled out for P003 C1 score 777, cursor on the Submit button but **not tapped yet**.
2. Set up: Admin #2 (you in a desktop browser tab) has the Apps Script IDE open with `clearScores()` selected.
3. Admin #2: click Run on `clearScores()`. Wait for the "Scores cleared" dialog.
4. **Note:** `clearScores()` only clears the `Scores` tab. It does NOT touch `Form Responses 1`. So this test is less direct than Session 30's — but it's still the right test if Form Responses 1 becomes the canonical scores tab (Strategy A). For this POC we're on Strategy B, so `clearScores()` won't affect Forms data at all. That's worth noting.
5. Admin #1: tap Submit now.
6. Check Form Responses 1 for the P003 C1 score 777 row.

> **P003 C1 score 777 row appeared in Form Responses 1:** ✅ / ❌
> **Row is complete (no null fields):** ✅ / ❌
> **Session 30 Finding B (orphan-row race) reproducible under Forms:** YES / NO
> (Expected: NO. Forms' write is atomic at the Forms backend, independent of whatever else is touching the Sheet.)
>
> **Observation on Strategy A vs Strategy B implications:** _____

### 1B.7 Bad-data resilience via Forms validation

Try to submit the same 4 bad values from Task 2, one at a time via the form:

> **`520 pts` (string with trailing text):**
> - Form behavior: silently accepts / inline error / submit blocked
> - Text of error shown: _____
>
> **`520.5` (decimal):**
> - Form behavior: _____
> - (Depends on validation config — if you said "Number → Between 0 and 2000" without "Whole number", decimals pass. Noteworthy either way.)
>
> **Empty string:**
> - Form behavior: _____
> - (If the field is required, this should block at form level without even hitting Submit.)
>
> **`abc`:**
> - Form behavior: _____
> - (Number validation should reject.)

### 1B.8 Edit-previous-submission test

You enabled "Allow response editing" in 1B.1 step 3. Test it:

1. After a fresh submission, on the confirmation screen, look for "Edit your response" link.
2. Tap it. Change the points value. Re-submit.
3. Check Form Responses 1 — does the original row update, or does a new row append?

> **Edit result:** original row updates / new row appends / unclear
> **Time to complete an edit vs. a fresh submit:** _____
> **Useful for dispute resolution?** _____ (answer in light of: a dispute might surface 30 min after submit, not immediately — does "last submission only" cover that?)

---

## Final synthesis (fill in after all tests)

### Seconds-per-score comparison

|                    | Raw Sheets (1A) | Forms (1B) |
|--------------------|-----------------|------------|
| Total time (s)     | _____           | _____      |
| Avg s/score        | _____           | _____      |
| First 5 avg        | _____           | _____      |
| Last 5 avg         | _____           | _____      |
| Fat-finger count   | _____           | _____      |
| Wrong-row count    | _____           | _____      |

### Scaled to 200-score league night

Raw Sheets projection (avg × 200 × 1 admin): _____ minutes
Raw Sheets projection with 2 admins in parallel: _____ minutes
Forms projection (avg × 200 × 1 admin): _____ minutes
Forms projection with 2 admins in parallel: _____ minutes

### Variant A go/no-go

> **Would you put Amanda on a phone in front of 100 players with raw Sheets editing?**
> YES / NO / WITH HELP — _____

### Variant B qualitative judgment

> **If an `/admin` page can cover the mobile UX gap, does the Sheet-Primary data model still buy anything?**
> _____

> **Did Forms' write-path-ownership fix the Session 30 concurrency bugs in a way you trust?** _____
>
> **Does Forms alone replace the need for `/admin`, or is it a partial solution?** _____
>
> **Implication for Session 32 (load test):** _____
> (i.e., does Session 32 still need to run at full scope, or can some of its tests be skipped because Session 31 answered them?)

### Surprises / new failure modes

> **Any new stability finding not already in Session 30's three?** _____

---

## When you're done

Fill in everything above, save this file, and prompt Claude with "1A/1B test complete — synthesize into session-31-notes.md." Claude will:

1. Read this filled-in doc.
2. Write `session-31-notes.md` (or append to `session-30-notes.md` per the session prompt's options).
3. Update `docs/PROJECT-NOTES.md` with a Session 31 entry.
4. Flag any new stability findings with Session 30-equivalent rigor.
5. Draft implications for Session 32 scope.

---

## Sources

- [01-planning/puttshack-mvp/poc/session-30-notes.md](session-30-notes.md)
- [01-planning/puttshack-mvp/poc/score-entry-alternatives.md](score-entry-alternatives.md)
- [01-planning/puttshack-mvp/admin-surface-options.md](../admin-surface-options.md)
- [01-planning/puttshack-mvp/poc/sheet-primary-setup.gs](sheet-primary-setup.gs)
- [docs/PROJECT-NOTES.md](../../../docs/PROJECT-NOTES.md)
