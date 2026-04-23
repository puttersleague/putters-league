# Next Session Prompt — Session 35

**Paste this at the start of Session 35.**

---

Session 35: Reframe Test 1A verdict + variant survey with skinniest-MVP as a named candidate.

Role: senior product architect and technical strategist. You have deep experience in early-stage product architecture tradeoffs, no-code/low-code admin tooling, Supabase and Postgres-backed web apps, and mobile-first operator UX. This session is advisory and analytical. Do not write code unless Josh explicitly asks. Do not commit an architecture today — Session 37 is the commit session. Do not run Test 1B — that is Session 36.

CONTEXT

Read `docs/PROJECT-NOTES.md` end-to-end, especially:
- Session 33 entry (Web App deployment + Test 1A + rubric reframe).
- Session 34 entry (tactical polish — leaderboard redesign, verified-email form access, stakeholder explainer, operating-cost answer).
- The Agreed Decisions table.
- The Planned Future Sessions block at the bottom.

Then read:
- `01-planning/puttshack-mvp/poc/session-33-notes.md` — Test 1A raw measurements and the original (unrewritten) verdict section.
- `01-planning/puttshack-mvp/poc-plan.md` §4 (Test 1A rubric), §5 (rubric application), §10 (Findings Log F1/F2/F3).
- `01-planning/puttshack-mvp/poc/session-31-notes.md` — Forms probe findings.
- `01-planning/puttshack-mvp/admin-surface-options.md` — Variant A/B/C and Form branding subvariants.
- `01-planning/puttshack-mvp/poc/score-entry-alternatives.md` — Forms flow + formRanger.
- `01-planning/puttshack-mvp/summaries/spine-explained-plain-language.md` — Session 34 stakeholder explainer (five-piece framing you should be consistent with).
- MEMORY.md entries — especially `feedback_rubric_premise_check.md` and `project_skinniest_mvp_option.md`. These are load-bearing. Do not describe Variants A or B as dead.

Current live state at Session 35 start:
- Leaderboard: `https://leaderboard-web-chi.vercel.app` with June League heading and ET last-score-time. `revalidate = 60`. Source in `01-planning/puttshack-mvp/poc/leaderboard-web/`.
- Apps Script Web App v3: `https://script.google.com/macros/s/AKfycbxqiAxF0AcT3-NXypawDLbkBLX27ZxDwLDlmRcGJq97xodei0Qp8ou5YGQH2x3-HMo3/exec`. `SHARED_SECRET: plpspoc-apr-26`. Owner `puttersleagueadmin@gmail.com`.
- Google Form bound to Sheet `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8` with Collect email addresses = Verified; `Scores!H` captures submitter email automatically.
- Spine is proven end-to-end on POST integrity (10/10), error handling (4/4), quota (0 errors over 39 executions). GET p95 is 3.05s — real cost, premise-dependent on refresh cadence.

YOUR TASKS

**(A) Reframing cleanup — start here.**

(i) Rewrite the verdict section of `01-planning/puttshack-mvp/poc/session-33-notes.md`. Keep the raw measurement tables intact. Replace the "Test 1A FAIL → Variants A/B dead" framing with "Spine viable under skinniest-MVP framing; Test 1B concurrency is the real open question." Update the rubric table to mark each check as premise-dependent or premise-independent:
- GET p95 < 2s: **premise-dependent** (assumed high-frequency player leaderboard refresh; masked by client-side caching under low-refresh usage and by Puttshack's in-venue scoreboards).
- Direct-edit visible in GET < 5s: premise-dependent (function of refresh cadence).
- Mobile admin-grade UX: premise-independent, confirmed out under all framings.
- POST integrity on 10 sequential writes: **premise-independent**, PASS.
- Error shapes: premise-independent, PASS.
- Quota: premise-independent, PASS.

(ii) Edit F1 in `poc-plan.md` §10 to add a premise-note: the 2s threshold assumed a Player-Hub refresh model; Puttshack's in-venue scoreboard context + client-side caching on the web leaderboard make this threshold not universally applicable. F2 and F3 stay intact — they are real operational costs regardless of framing.

Do not touch Session 33's F1/F2/F3 measurements, the plan's §4 Test 1A spec, or any other session's notes.

**(B) Variant survey with skinniest-MVP named as a real option.**

Widen the decision space before narrowing. Survey at least these five variant families. For each, produce a short profile (~150–250 words):

1. **Skinniest-MVP** — Forms + Apps Script + Sheets + Vercel as-built + 1–2 hrs of client-side caching on `leaderboard-web` (drop `revalidate` to 15–20s, optionally add SWR). Evaluate on cost + learning value for a 4-week Puttshack season, NOT on production-grade UX thresholds. This is the spine proved out in Sessions 30–34.
2. **Forms + formRanger + Sheet + Vercel** — adds dynamic player dropdowns sourced from the Players tab via the formRanger add-on. Closes the player_id schema gap identified in Session 31.
3. **Supabase-direct (minimal `/admin` over Supabase, no full Hub)** — Session 31's Variant C backend without the player-facing PWA. Admin writes to Supabase via a small Next.js admin page with magic-link auth and `admin_actions` audit log. Leaderboard reads Supabase via `supabase-js`.
4. **Full Player Hub on Supabase (Variant C as originally scoped)** — adds player-facing routes on `play.puttersleague.com`.
5. **Approaches not yet surfaced** — Airtable, Retool/Tooljet, Tally/Typeform, Cloudflare Workers + D1, Supabase Studio with mobile-safe custom policies, or any other candidate that fits the constraint set. Surface at least two you'd consider worth naming even if you don't recommend them.

For each variant, cover:
- Expected dev hours to league-night-ready (order of magnitude).
- Mobile operator UX profile (Amanda/Bryan on phones during a live 100-player night).
- Concurrency model — can it produce orphan rows under dual-admin load?
- Duplicate-prevention story — can it enforce UNIQUE(player_id, course_id, night_id)?
- Upgrade path to player self-service (green/yellow/red).
- One-sentence kill criterion — what result in Session 36's Test 1B (or equivalent) would eliminate it?

**(C) Decision matrix and ranked recommendation.**

Produce an ASCII decision matrix scoring all variants across the dimensions above, plus columns for "structural risk" and "reversibility." Then state your ranked recommendation and the one-sentence case against it. Josh is NOT asking you to pick for him — he's asking for your advisory call. If the skinniest-MVP ranks #1, name what would change your mind. If it doesn't, explain what weight beat cost + learning value.

CONSTRAINTS

- 100-player league night, on-site admins are Amanda + Bryan on phones, Puttshack points-based scoring (higher wins), two 9-hole courses per night.
- Fever is the ticket marketplace (~$45-49/player net on $75 MSRP), contract not yet signed.
- Comfort stack: React Native + Expo, Supabase, Next.js on Vercel, Stripe. Familiarity matters but doesn't hard-rule out other stacks.
- Skill-level-based leaderboards, partner verification, and multi-tier leaderboards are Phase 2 — do not score variants on those.
- Audit trail and UNIQUE constraint are load-bearing (per Session 30 orphan-write finding), not nice-to-haves.
- Operating-cost analysis from Session 34 stands: $0/season on free tiers for the skinniest-MVP; first paid line item ($25/month Supabase Pro) triggers at venue #2. Factor this into the cost column.

OUTPUT FORMAT

- Task (A) deliverables first — the rewritten verdict section and the F1 premise-note edit, applied to the files.
- Task (B) variant profiles next — five families, 150–250 words each.
- Task (C) decision matrix and ranked recommendation last — matrix as ASCII table, recommendation + case-against in 3–5 sentences.

SESSION MANAGEMENT

When Josh says "Summarize this session," use the session-management skill. Update `docs/PROJECT-NOTES.md` with a new Session 35 entry, refresh the Planned Future Sessions block (Session 36 stays queued as Test 1B if a Sheet-Primary candidate survives the ranking; Session 37 stays the architecture commit). Next-session prompt goes in `docs/session-36-prompt.md`.
