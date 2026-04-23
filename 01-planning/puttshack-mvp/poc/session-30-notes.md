# Session 30 POC Notes — Sheet-Primary Lite

**Date:** 2026-04-20
**Thread 1:** Google Sheet + Apps Script scaffold. **Green, with caveats.**
**Thread 2:** Vercel leaderboard (Pattern A — gviz JSON). **Green.**

## Artifacts

- **Google Sheet** (throwaway Gmail account): sheet ID `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8`, sharing set to "Anyone with the link → Viewer"
- **Vercel production URL:** https://leaderboard-web-chi.vercel.app (alias of `leaderboard-3qtjz48r8-joshs-projects-811658fe.vercel.app`)
- **Next.js project:** `01-planning/puttshack-mvp/poc/leaderboard-web/` — server component, `revalidate: 60`, no client JS for data fetch
- **Env var:** `NEXT_PUBLIC_SHEET_ID` set on Vercel for all three environments

## What worked

- `setup()` scaffold successfully built three tabs (Players with 100 seeded multicultural dummy players, Scores with headers-only, Leaderboard formula-driven) after recovery from transient failures.
- Leaderboard `QUERY` aggregates correctly across two courses per player, `ORDER BY SUM(F) DESC` matches Puttshack points-based scoring.
- Pre-populated roster workflow validated end-to-end (Stage 1–4 admin flow — see below).
- `clearScores()` resets to headers-only cleanly.
- Vercel page renders live Sheet data; edits to points cells propagate within ~60s (revalidate window).
- Display format adjusted mid-session: `First L` (e.g., `Sofia R`) — both podium and standings list.

## What broke

### Apps Script: `Service Spreadsheets failed` (×2)
Two independent failures today on `setupScoresTab` at the `ss.insertSheet('Scores')` call — the second of three consecutive tab insertions. First failure around 3:39 PM during initial setup; second around 5:35 PM during stability testing. Both recovered after closing all tabs and re-running from a clean state. Error text:

```
Exception: Service Spreadsheets failed while accessing document
with id 13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8.
setupScoresTab @ Code.gs:93
setup @ Code.gs:17
```

Pattern is consistent enough (2-for-2 on the same line, hours apart, single user, idle account) to treat as a stability signal rather than noise. Implication: any admin operation that touches Apps Script needs a retry wrapper; `insertSheet` in rapid succession is a known-flaky path.

### Multi-account browser session collision
Extensions → Apps Script failed with "Sorry, unable to open the file at this time" because `script.google.com` was routing to the default Google account (`/u/0/`, personal Gmail) rather than the throwaway account that owns the Sheet. Resolved by opening the Sheet in a separate Incognito window signed into only the throwaway account.

### Orphan write under concurrent admin action (headline finding)
Two browser tabs open on the same Sheet. Tab A had an uncommitted edit (`599` typed into an empty Scores cell, cursor still active). A third tab triggered `clearScores()` from Apps Script. The clear succeeded and wiped all data rows. Tab A's in-progress edit was invisible to Apps Script (Google Sheets does not broadcast uncommitted local edits across clients). When Tab A eventually committed via Enter, the `599` landed in a row that now had **no player_id, no player_name, no course_id, no league_night_id** — a ghost row that still passed the Leaderboard's `WHERE F IS NOT NULL` filter.

Concrete failure mode for a dual-admin live event. Directly supports Variant B/C over Variant A: any write path that goes through a validated API route (not raw cell edits) makes this failure structurally impossible.

## Schema friction

### `WHERE B IS NOT NULL` → `WHERE F IS NOT NULL`
Original QUERY filter checked `player_id` presence. Under the pre-populated-roster admin workflow (rows created in advance with `player_id`/`course_id`/etc., `points` filled during the night), this double-counted every player as `rounds_played: 2` before they'd entered a single score. Changed to filter on `points` column instead. `sheet-primary-setup.gs:181` modified; verified with partial-round test (rows 1-of-2 correctly show `rounds_played: 1`).

### 6-column Leaderboard tab reality vs 5-column QUERY output
Leaderboard column A is populated by a separate `ARRAYFORMULA` (rank), not the QUERY. gviz therefore sees 6 columns in the tab, but the QUERY emits 5. Added `&headers=1` to the gviz URL to force gviz to use Sheet row 1 as headers (not auto-detect), giving a predictable `cols[].label` shape: `rank, player_id, player_name, rounds_played, total_points, avg_per_round`. Parser in `app/page.tsx` reads from this fixed positional map.

## Validation coverage

Manual admin workflow — all green:
1. Pre-populate roster (10 rows, blank `points`) → Leaderboard empty. ✅
2. Single score entered → player appears, `rounds_played: 1`. ✅
3. First course complete (5 scores) → DESC sort, all `rounds_played: 1`. ✅
4. Both courses complete (10 scores) → DESC sort by summed points, `rounds_played: 2`. ✅
5. Edit existing score (dispute simulation) → Leaderboard re-sorts immediately. ✅
6. `clearScores()` → header-only reset. ✅
7. Display format change (full name → `First L`) → deployed, verified. ✅

Stability smoke tests — 3 of 5 executed:
- Check 1 (setup repeatability, 5 runs): invalidated after 2 failures in 2 attempts; recovery required clean-state procedure. Finding is "flaky" regardless of remaining runs.
- Check 2 (clearScores concurrency): see orphan-write finding above.
- Check 3 (cold-start latency, 30-min idle): **skipped.** Diminishing returns; findings already sufficient.

## Status at end of session

- Variant B is **viable** but **not free of operational hazard**. Orphan-write finding and Apps Script transient failures are real and demand mitigation design (retry wrappers, pre-commit validation, locked-row patterns) — exactly the design work Variant C sidesteps by making Supabase the system of record.
- Variant A (bare Sheet, no `/admin`) is **further weakened** by today's findings. Non-technical admins editing cells directly on phones during a live event would trip these failure modes under normal use.
- Session 31 (200-write load test) remains planned but is **no longer the only decision input**. Even if load test passes, the dual-admin concurrency bug and Apps Script transient failures are already material.

## Recommendation for Session 31 brief

- Run the load test as planned — its output is still the dominant Variant B viability question.
- **Add a concurrency test track:** two simulated admin clients writing to adjacent rows in the same window, measure orphan-row rate. If orphan writes are reproducible under load, Variant B's case weakens further.
- Document retry-wrapper requirements for all Apps Script operations (`setup`, `clearScores`, any future admin functions) even if Variant C is selected — the POC Sheet may need to survive Workspace migration and other one-time ops.
