# Mode Handoff

**From:** Cowork (Session 29)
**To:** Claude Code (Session 30)
**Project:** Putters League - Puttshack MVP
**Generated:** 2026-04-20
**Status:** active
**Supersedes:** the earlier Session 29 → Code handoff that scoped POC *planning*. The account is now live — Session 30 is POC *execution*.

(Note: intended location per skill is `.claude/HANDOFF.md`, but that folder is write-protected in this session. Active handoff lives here; prior Session 20 handoff is archived at `_archive/HANDOFF-2026-04-17-session20.md`.)

## What We Were Doing

Session 29 closed the Session 28 architecture investigation. Five MVP architectures were scored in `architecture-decision-matrix.md`; three viable variants were scoped in `admin-surface-options.md`. Standing recommendation is Variant C (Hub Lite + /admin). Josh elected to pressure-test the Sheet-Primary path before committing, so Session 29 also authored an Apps Script scaffold (`poc/sheet-primary-setup.gs`) and set up a dedicated throwaway Gmail account to own the POC scope (Amanda on vacation, Workspace migration deferred).

**The account is live.** Session 30 is the first hands-on POC work: stand up the Sheet and prove the scaffold works, then build the thinnest possible Vercel leaderboard against it.

## Two threads for this session

### Thread 1 — Stand up the Google Sheet and validate the Apps Script

The scaffold file is at `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs`. It creates three tabs (Players, Scores, Leaderboard), seeds 100 multicultural dummy players (P001–P100) with E.164 phones rotating through 212/312/415/617/702, and installs a formula-driven Leaderboard via `QUERY` on the Scores tab.

Steps:
1. In the new throwaway Gmail account, create a blank Google Sheet. Name it something like "PL Puttshack MVP POC — Sheet-Primary Lite".
2. Extensions → Apps Script. Paste the entire contents of `sheet-primary-setup.gs` over the default `Code.gs`. Save.
3. Run `setup()`. Authorize when prompted — the script needs SpreadsheetApp scope.
4. Verify three tabs exist: **Players** (100 rows seeded), **Scores** (headers only), **Leaderboard** (headers + live formula in A2).
5. Write 3–5 manual test rows into Scores (use real `player_id` values from Players, vary `points` and `course_id`). Confirm the Leaderboard recomputes with `DESC` ordering by `total_points` and aggregates correctly across two courses per player.
6. Run `clearScores()` to reset. Confirm Leaderboard recomputes to empty (or the `IFERROR` fallback).

Success criteria: three tabs present, 100 players seeded, Leaderboard formula resolves without `#REF!` / `#N/A`, test rows aggregate correctly with higher points sorted first.

If anything breaks: capture the error, the exact cell/formula, and which step. Schema mismatches usually surface in the `QUERY` LABEL clause.

### Thread 2 — Define and deploy the Vercel leaderboard front-end

Once Thread 1 is working, build the thinnest possible Next.js page that reads the Leaderboard tab and renders it.

Design reference (visual only, not API shape): `01-planning/puttshack-mvp/screens/04-leaderboard.html`. Pull the visual design language from that file — the column set on the page may differ from the scaffold's `total_points / rounds_played / avg_per_round`, and that is fine; the POC's job is to prove the data pipe works, not to ship a pixel-perfect leaderboard.

**Recommended integration pattern: Pattern A (gviz JSON endpoint).**
- No service account, no Apps Script Web App deploy, no API keys.
- Make the Sheet viewable by "anyone with the link" (OK for POC — no PII in the dummy data).
- Fetch URL:
  `https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet=Leaderboard`
- The response is a JSON-ish blob wrapped in a JS callback; strip the wrapper, parse, render.
- Tradeoffs: 1–2 minute staleness is acceptable for the POC; if staleness bites, we can fall back to Pattern B (Apps Script `doGet` Web App) or Pattern C (service account + Sheets API server-side).

Steps:
1. `npx create-next-app@latest` into a new folder under `poc/` or a sibling repo — keep it isolated from the main PL codebase for now.
2. One page. Fetch the gviz URL in `getServerSideProps` or a server component. Parse to rows. Render.
3. Deploy to Vercel. Free tier. Environment variable: `NEXT_PUBLIC_SHEET_ID` (the ID between `/d/` and `/edit` in the Sheet URL).
4. Share the Vercel URL back to the session — this becomes the artifact for stakeholder demo.

Success criteria: Vercel URL loads, shows the Leaderboard, re-renders within a minute when the Sheet is edited, works on a phone.

## What Was Accomplished (Session 29)

- `architecture-decision-matrix.md` scored 5 architectures across 11 criteria. Hub Lite = 49; Sheet-Primary Lite = 45; Full Hub = 43.
- Ruled out Supabase Studio as the operator surface. Any Hub variant needs `/admin`.
- Scoped three variants with stack tables in `admin-surface-options.md`:
  - Variant A (Sheet-Primary Lite bare): 70–110 hrs — not an MVP endpoint.
  - Variant B (Sheet-Primary Lite + /admin): 82–132 hrs — the POC target.
  - Variant C (Hub Lite + /admin): 100–161 hrs — **standing recommendation.**
- Authored `poc/sheet-primary-setup.gs`. Initial 27-col schema (hole_1..hole_18 + total) was wrong for Puttshack; corrected to 9-col points-based per-course schema with `QUERY … ORDER BY SUM(F) DESC`.
- Throwaway Gmail account created for POC ownership. Workspace migration deferred until Amanda is back from vacation.
- Prior Session 20 handoff archived to `_archive/HANDOFF-2026-04-17-session20.md`.

## Key Decisions (carry into Session 30)

- **Supabase Studio is not the admin surface.** Every Hub variant needs a thin `/admin` Next.js page.
- **Variant A is ruled out as an MVP endpoint.** Bare-Sheet editing by non-technical operators on a phone during a live event is too risky. If Sheet-Primary wins, it wins as Variant B.
- **Standing recommendation: Variant C (Hub Lite + /admin).** POC exists to challenge this recommendation, not ratify it.
- **Schema is points-based, per-course.** Scores has one `points` column and one row per (player_id, course_id, league_night_id). Leaderboard sorts `DESC`, not `ASC`. This matches the Puttshack scoring + 9-hole-course Agreed Decisions.
- **POC Sheet lives in the throwaway Gmail account, not Josh's personal Gmail.** When Workspace is ready, migrate the Sheet; do not rebuild.

## Relevant Files

- `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs` — the Apps Script. **Start here.**
- `01-planning/puttshack-mvp/admin-surface-options.md` — the three scoped variants and standing recommendation.
- `01-planning/puttshack-mvp/architecture-decision-matrix.md` — full 5-architecture weighted comparison.
- `01-planning/puttshack-mvp/screens/04-leaderboard.html` — visual reference for the Vercel front-end.
- `01-planning/puttshack-mvp/screens/02-score-entry.html` — score-entry visual reference (not in scope for this session but useful to peek at).
- `docs/PROJECT-NOTES.md` — Session 29 entry has the full context.
- `memory/glossary.md` — PL terminology (Puttshack scoring, per-course submission, etc.).

## Open Questions & Blockers

- Six Skinny MVP validation questions (Q1 WeLevel personal page, Q2 A2P 10DLC, Q3 Fever CSV, Q4 Puttshack QR, Q5 pairings in-scope, Q6 waiver) are still Open. None blocks the POC execution but all block committing any MVP architecture.
- Apps Script concurrency behavior at 100-player write load is unproven. The manual validation in Thread 1 is a smoke test; the real load test is Session 31.
- Dual-schema cost (Sheet + GHL) is unknown until someone maintains both through one change cycle. Not measured in Session 30.
- Workspace / `@puttersleague.com` mailbox is blocked on Amanda's return from vacation. POC Sheet will need to migrate to that account once stood up; keep the Apps Script self-contained so the migration is an import-export.

## Suggested Next Steps (in order)

1. **Thread 1 — validate the scaffold.** Paste `sheet-primary-setup.gs` into a blank Sheet in the new Gmail account, run `setup()`, confirm the three tabs and the Leaderboard formula. Write test rows. Run `clearScores()`. Capture screenshots of each state.
2. **Thread 2 — Vercel leaderboard.** Thinnest possible Next.js page, Pattern A (gviz JSON), deployed to Vercel free tier. Visual design pulled from `screens/04-leaderboard.html`. Environment-variable-driven Sheet ID so the same build works against the eventual Workspace Sheet.
3. **Short write-up.** `01-planning/puttshack-mvp/poc/session-30-notes.md` — what worked, what broke, any schema friction, the Vercel URL. Under a page.
4. **Do not run the load test yet.** That is Session 31 — only run it once Thread 1 and Thread 2 are both green.
5. **Do not touch `03-dev/`, `solution-summary.md`, `solution-summary-concept.md`, or `hub-approach-summary.md`.** Architecture is still an investigation; those documents reflect the Session 17 decisions and stay put until a commit session.
