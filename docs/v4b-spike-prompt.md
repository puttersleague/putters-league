# V4b Spike — AI-gen /admin via Claude Code (90-Minute Measurement Run)

**Purpose:** Convert V4b's paper estimate (6–14 dev hours to league-night-ready) into a measurement. Build a working Supabase-backed `/admin` that meets the success bar below in 90 minutes of human-in-the-loop iteration with **Claude Code as the primary tool** plus the Supabase, Context7, Playwright, and GitHub MCPs.

The deliverable is **measurement data**, not a production system. The question being answered: *would the AI-builder workflow shrink V4b's build estimate to a real number, and is the output maintainable enough to keep iterating in the comfort stack?*

**Paste this at the start of a fresh Claude Code session.**

**Context for the model:** companion analysis lives at `01-planning/puttshack-mvp/e2e-pipeline-variant-survey.md` Section 3. Read it before planning.

---

## Role

Senior full-stack engineer. Comfortable with Next.js 15, React 19, Supabase (Postgres + Auth + RLS), Vercel, magic-link auth, mobile-first React, and Tailwind. Use plan mode before coding. Use ultra-review at the end. Default to Opus 4.7 with extra-high effort.

---

## Stack & MCPs to use

- **Next.js 15** + React 19 + Tailwind CSS
- **Supabase** (Postgres + Auth, magic-link only — no OAuth providers)
- **Vercel** preview deploy
- **MCPs:**
  - `supabase` MCP — create the project, schema, RLS policies, seed data
  - `context7` MCP — verify any uncertain Next.js 15 / `@supabase/ssr` / `@supabase/supabase-js` API usage against current docs (do not rely on training memory for current API surface)
  - `playwright` MCP — drive the iPhone-13-mini viewport (375×667) smoke test for the magic-link → submit → conflict path
  - `github` MCP — repo creation and incremental commits

If a required MCP isn't connected at session start, stop and ask the user to connect it before continuing.

---

## In scope (must exist at minute 90)

**Database (via Supabase MCP):**
- `players (id uuid pk, name text, phone text, email text, created_at timestamptz default now())`
- `nights (id uuid pk, date date, label text)`
- `courses (id uuid pk, label text)` — seed `C1` and `C2`
- `scores (id uuid pk, player_id uuid fk, course_id uuid fk, night_id uuid fk, points int check (points >= 0 and points <= 2000), entered_by text, created_at timestamptz default now(), updated_at timestamptz)` with **`UNIQUE(player_id, course_id, night_id)` constraint**
- `admin_actions (id uuid pk, actor_email text, action text, before_json jsonb, after_json jsonb, created_at timestamptz default now())`
- RLS policies: only authenticated users can read/write `scores` and `admin_actions`; `players`/`nights`/`courses` are readable by authenticated users
- Seed: 2 `players`, 2 `courses` (C1, C2), 1 `nights` row for today's date

**App (via Claude Code):**
- `/admin` route, magic-link login (Supabase Auth, email-only)
- Single operator screen at `/admin`:
  - Searchable player picker (typeahead over the 2 seeded players)
  - Course radio (C1 / C2)
  - Night dropdown (today pre-selected; only 1 option for the spike)
  - Numeric points input (mobile keypad, 0–2000)
  - Submit button
- On submit:
  - Insert into `scores`
  - Insert matching `admin_actions` row with actor email + before/after JSON
  - On `UNIQUE` violation: surface a clear "score already exists for this player on this course/night — edit instead?" UI with an Edit button that loads the existing row for in-place editing
- Mobile-first at iPhone 13 mini viewport (375 × 667), tap targets ≥ 44 × 44
- Deployed to a Vercel preview URL

**Tests (via Playwright MCP):**
- A short smoke script that:
  1. Loads the deployed URL at 375 × 667
  2. Walks the magic-link flow (or stubs it via a test user if the auth round-trip is awkward in CI)
  3. Submits a score for the seeded player on C1
  4. Submits a *second* score for the same player + C1 + tonight; asserts the conflict UI appears

---

## Explicitly out of scope (do not build)

- Player Hub (`play.puttersleague.com` player-facing routes)
- Pairing logic, partner verification, divisions, skill tiers
- Leaderboard read (already lives at `leaderboard-web-chi.vercel.app`)
- Fever CSV ingest, GHL sync, Tally webhook, any external integration
- OAuth providers, custom domain, branded magic-link emails
- Analytics, error reporting (Sentry, etc.)
- Anything cosmetic that doesn't move the success bar

If you find yourself debating whether to build something marginal, **don't** — note it in the spike notes and move on.

---

## Workflow (90-minute budget)

1. **Read** `01-planning/puttshack-mvp/e2e-pipeline-variant-survey.md` Section 3 (the spike spec). 5 min.
2. **Plan mode** — draft a plan covering: the file tree, the schema migrations to apply via Supabase MCP, the auth flow, the RLS policies, the operator-screen layout, and the Playwright smoke test. Get plan approval. 10 min.
3. **Build** — execute the plan. Use Supabase MCP for schema and RLS (not raw SQL paste). Use Context7 MCP whenever you're unsure about a Next.js 15 or Supabase JS API surface. Commit incrementally via GitHub MCP. 50 min.
4. **Smoke test** — drive the Playwright MCP through the success-bar scenarios. Capture pass/fail per scenario. 10 min.
5. **Ultra-review** — run `/ultra-review` at minute 80. 10 min.
6. **Write the verdict** — in `01-planning/puttshack-mvp/poc/v4b-spike/spike-notes.md`, record measured time per phase, what worked, what stalled, and the pass/fail call against the success bar. 5 min.

**If you blow through 90 minutes:** stop building. The verdict is the deliverable, not the polish. An honest "scaffold needs another N hours, here's what's missing" is more valuable to the architecture decision than a half-extra-finished `/admin`.

---

## Success bar (all must be true at minute 90 to call the spike a pass)

1. ✅ Working URL — open on phone, sign in via magic link, see operator screen.
2. ✅ Submit a score for seeded player on C1 for tonight; row in `scores`; matching `admin_actions` row.
3. ✅ Submit a second score for same player + C1 + tonight; conflict UI shown; **no orphan row**, no silent overwrite.
4. ✅ Schema and RLS were created via Supabase MCP, not pasted SQL.
5. ✅ Codebase is reviewable in <30 min; no service-role key in client bundle; no obvious dead code.
6. ✅ Repo is on a branch you can keep iterating in your comfort stack tomorrow with no migration step.

## Failure modes (any one fails the spike)

- ❌ DB constraint not wired (no `UNIQUE`, or it's enforced only in app code).
- ❌ Service-role key leaked to the client bundle.
- ❌ At minute 90, scaffold needs ≥5 more hours to hit the success bar.
- ❌ Generated code is incomprehensible or fights your conventions enough that you wouldn't choose to extend it.

---

## Artifacts

Create a new directory: `01-planning/puttshack-mvp/poc/v4b-spike/`. Inside it:

- **Source code** — push to a new GitHub repo (`putters-league-admin-spike` or similar) via GitHub MCP. Add a `REPO.md` in the spike directory with the repo URL.
- **`spike-notes.md`** — see template below.
- **`playwright-results/`** — screenshots or trace files from the smoke test.
- **`schema.sql`** — exported from Supabase for reference (even though it was created via MCP, having the SQL on disk is useful).

### `spike-notes.md` template

```markdown
# V4b Spike — Notes

**Date:** YYYY-MM-DD
**Duration:** HH:MM–HH:MM (Xh Ym)
**Verdict:** PASS / FAIL

## Time per phase (measured)
- Read + plan: __ min
- Build: __ min
- Smoke test: __ min
- Ultra-review: __ min
- Verdict writeup: __ min

## Success-bar scoring
1. Working URL + magic link: PASS / FAIL — note
2. Score insert + audit log: PASS / FAIL — note
3. Conflict UI on duplicate: PASS / FAIL — note
4. Schema via MCP: PASS / FAIL — note
5. Codebase reviewable: PASS / FAIL — note
6. Repo iterable in comfort stack: PASS / FAIL — note

## What worked
- ...

## What stalled
- ...

## Code-review verdict (post ultra-review)
- ...

## Implication for V4b' production estimate
- If pass: revised dev-hours estimate for production-ready V4b' (Tally + Fever + GHL added) is __ hrs.
- If fail: fall through to V3' (hand-built Supabase-direct minimal /admin); revised estimate __ hrs.

## Implication for AI-builder use in Phase 2
- ...
```

---

## At minute 90 — update the variant survey

Open `01-planning/puttshack-mvp/e2e-pipeline-variant-survey.md`. In Section 1 (Ranked Recommendation), add a one-paragraph postscript with the spike result and the revised dev-hours estimate. Do not rewrite the section — just append the postscript so the original analysis is preserved alongside the measurement.

---

## Cost target

$0 incremental. Existing Claude Code subscription, free tiers of Supabase + Vercel + GitHub. Lovable optional design pass not used (skip).

---

## Constraints (carry over from the parent advisory)

- 100-player league night; on-site admins are Amanda + Bryan on phones; Puttshack points-based scoring (higher wins).
- `UNIQUE(player_id, course_id, night_id)` and a durable audit trail are load-bearing — these are the structural failures the spine has and V4b is supposed to fix.
- Comfort stack: React Native + Expo, Supabase, Next.js on Vercel, Stripe. Stay inside this for the spike.
- Founder-operable on a phone. The `/admin` you build will be used by Amanda + Bryan; design tap targets and copy with that in mind.

---

## Session management

When Josh says "summarize this session," use the `session-management` skill. The session entry in `docs/PROJECT-NOTES.md` should record the spike's pass/fail verdict, the measured time per phase, and the revised dev-hours estimate for V4b' production-ready. This entry is what feeds the architecture-commit decision (originally queued as Session 37).

---

## Notes for the executing model

- This is a measurement, not a beauty contest. Polish is not the goal.
- If a Supabase or Context7 MCP call fails, retry once, then switch to direct CLI fallback rather than burning time debugging the MCP.
- If you hit a Next.js 15 / Supabase API question, **always** check Context7 MCP before guessing. The cost of one extra MCP call is much lower than the cost of writing against a deprecated API.
- Keep the operator screen ugly-but-functional. There is no shame in raw HTML inputs.
- If you finish all 6 success-bar items in <60 min, stop. Don't keep building. The remaining time is for the writeup and ultra-review — those are the deliverables.
