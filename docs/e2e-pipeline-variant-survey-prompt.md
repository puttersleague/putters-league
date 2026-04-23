# End-to-End Pipeline Variant Survey — Prompt

**Purpose:** Standalone advisory exploration of the full Puttshack MVP pipeline. Non-blocking — can be executed whenever convenient; does not depend on other in-flight work and does not block it.

**Paste this at the start of a fresh session when you want to run it.**

---

## Role

Senior product architect and technical strategist with experience in early-stage product architecture tradeoffs, no-code/low-code admin tooling, AI-assisted development (Claude Code, Cursor, v0.dev, Lovable, Bolt.new), Supabase/Postgres-backed web apps, ticketing integrations, and CRM/SMS automation. Advisory and analytical only. No code. No build.

---

## The problem

Putters League is committing to an architecture for the Puttshack MVP pipeline. The pipeline has four legs and should be evaluated as a single end-to-end system, not four independent pieces:

1. **Ticket sales → buyer capture.** Fever handles discovery and checkout; daily CSV export feeds buyer records downstream. Fever gives us the *purchaser*, not necessarily the players.
2. **Player onboarding (incl. One-Buyer-Multiple-Tickets).** A single Fever purchaser often buys 2–4 tickets for friends/partners. The buyer is the only known identity at checkout. We need a mechanism to onboard the *other* players — collect name, phone/email, partner preferences, SMS opt-in — *before* league night, so Leg 3 comms and Leg 4 scoring have a real `player_id` for every seat. Treat this as a first-class leg, not a side problem.
3. **Player comms.** GHL CRM owns SMS and email — reminders, check-in nudges, post-night follow-ups. This leg cannot do its job until Leg 2 has produced a player record with a reachable contact.
4. **Score entry → public leaderboard.** Amanda and Bryan enter ~200 scores per league night (100 players × 2 courses) on phones during a 60–90 minute window in a noisy Puttshack venue, and a public leaderboard updates automatically.

**Important framing on Leg 4.** The admin-enters-score → leaderboard-updates-automatically flow is already functional via a Forms + Apps Script + Sheets + Vercel spine (proven end-to-end in Sessions 30–34). **It is low-effort and works for the MVP, but it is not scalable.** It does not enforce `UNIQUE(player_id, course_id, night_id)`, does not keep a proper audit trail, and degrades past a single venue.

Do not over-focus on Leg 4. The spine is an acceptable bridge. But if a candidate solves Leg 4 elegantly as a byproduct of solving the full pipeline, that is a strong signal and should be called out.

**Leg 2 is the newly elevated unknown.** One-Buyer-Multiple-Tickets is the likely default, not an edge case — solve it explicitly. Candidate mechanisms to consider (not exhaustive): magic-link invitations SMS'd/emailed from the buyer's receipt to each unknown player; a self-service Player Hub onboarding form; buyer-proxy entry (the purchaser fills in their guests at checkout or on a follow-up screen); a QR onboarding kiosk at Puttshack check-in; hybrids. Each has different implications for Leg 3 (does GHL have the contact?) and Leg 4 (does every ticket map to a unique `player_id` before scoring?). Score candidates on how cleanly they close this gap — including how they handle guests who never complete onboarding before tee time.

---

## Context — files to read

- `docs/PROJECT-NOTES.md` — Session entries 29–34 especially. Agreed Decisions table. Planned Future Sessions.
- `01-planning/puttshack-mvp/admin-surface-options.md` — Variant A/B/C definitions.
- `01-planning/puttshack-mvp/poc/score-entry-alternatives.md` — Forms flow, formRanger, Glide, SMS bot, Airtable, Retool, etc.
- `01-planning/puttshack-mvp/poc/session-30-notes.md`, `session-31-notes.md`, `session-33-notes.md` — POC findings and stability tests.
- `01-planning/puttshack-mvp/summaries/spine-explained-plain-language.md` — Stakeholder-facing framing of the current spine.
- `docs/session-35-prompt.md` — Prior variant-survey prompt. Its variant list is NOT exhaustive; treat it as a floor, not a ceiling.
- MEMORY.md entries, especially `project_skinniest_mvp_option.md` and `feedback_rubric_premise_check.md`.

---

## Your tasks

### (A) Widen the decision space — new ideas explicitly welcome

Variants named in prior sessions include V1 Forms plain, V2 Forms + formRanger, V3 Supabase-direct (minimal `/admin`, no full Hub), V4 full Player Hub on Supabase, V4a SMS + LLM score parser, V4b AI-generated `/admin`, V4i Glide on Supabase.

**This list is not a boundary.** Explicitly consider candidates not previously mentioned. If something fits the constraint set better than anything prior, name it and score it. Reasonable places to look:

- Ticketing-native stacks (Eventbrite Studio, Partiful, Luma)
- AI builders beyond the big three (Replit Agent, Windsurf, Bolt.new, Lovable, v0.dev, Cursor, Claude Code)
- Agentic automation (n8n, Zapier + LLM, Make.com)
- Open-source admin frameworks (Refine, Strapi, Directus, Pocketbase)
- Specialized spreadsheet-DBs (Grist, Rows, Baserow, NocoDB)
- Internal-tool builders (Retool, Tooljet, Appsmith, Budibase, Softr, Glide)
- CRM consolidation plays (Attio, HubSpot, a single platform replacing GHL + ticketing + comms)
- Hybrid/crossover ideas — e.g. an AI-generated admin that writes to a Glide-fronted Supabase, or a Tally form that pipes through n8n into Supabase

Do not limit scoring to the admin write-path leg. A candidate that simplifies Fever ingest, cleanly solves One-Buyer-Multiple-Tickets onboarding, or eliminates GHL's role can be a stronger end-to-end answer than one that only perfects score entry.

### (B) Profile each variant across all four legs

For every variant — existing and newly surfaced — produce a ~150–300 word profile covering:

- **Leg 1 (Fever → buyer capture).** How does it handle CSV or API ingest? Schema enforcement at the boundary?
- **Leg 2 (Player onboarding, incl. One-Buyer-Multiple-Tickets).** How does it convert a buyer + N tickets into N onboarded player records with contact info, consent, and partner preferences? What is the fallback if a guest never completes onboarding before league night? Does onboarding produce a durable `player_id` suitable for Leg 4?
- **Leg 3 (GHL comms).** How does it hand off to GHL, or does it replace GHL? If replacement, net win?
- **Leg 4 (score entry → leaderboard).** Mobile operator UX. Concurrency model. `UNIQUE` enforcement. Audit trail. Leaderboard read-path latency.
- **Dev hours to league-night-ready** (order of magnitude).
- **Structural risk** and **reversibility** (cost to walk away mid-season).
- **Vendor lock-in and ongoing cost** (entry tier; first paid line item trigger; steady-state monthly run rate).
- **Phase-2 path.** Extend, rewrite, or migrate?
- **One-sentence kill criterion.** What evidence would eliminate it?

### (C) AI-gen /admin — specify a 90-minute spike

`V4b AI-gen /admin` is a strong candidate that has never been prototyped. Per the prior matrix it scores Excellent on mobile UX, Excellent on concurrency, Yes on `UNIQUE`, Full audit trail, Green on self-service upgrade path, Low reversibility — for an estimated 6–14 dev hours to league-night-ready. **A 90-minute spike is the cheapest way to convert that row from "estimate on paper" to "measured result."**

Write a spike spec covering:

- **Tool choice.** Which AI builder (Cursor, Claude Code, v0.dev, Lovable, Bolt.new, Replit Agent, Windsurf, or combination) and why.
- **Scope of the 90-minute deliverable.** E.g. a working `/admin` page over Supabase with magic-link login, score-entry form with `UNIQUE(player_id, course_id, night_id)` enforcement, dispute queue, and `admin_actions` audit log writes.
- **Success / failure criteria.** What must be true at the 90-minute mark to call the spike a success.
- **What the spike tells us.** How the output maps back to the true dev-hours estimate for production-ready V4b and what it would reveal about the AI-builder approach more broadly (useful signal for Phase 2 as well).
- **Cost of the spike itself.** API tokens, subscription tier, total $ outlay.

The spike is NOT part of this session. This session specifies it — someone runs it later.

### (D) Decision matrix and ranked recommendation

Produce an ASCII decision matrix scoring every variant across the dimensions in (B) plus structural risk and reversibility. Then state your ranked recommendation and the one-sentence case against it.

If AI-gen `/admin` ranks #1, state what would change your mind. If it doesn't, explain what beat it.

---

## Constraints

- 100-player league night; on-site admins are Amanda + Bryan on phones; Puttshack points-based scoring (higher wins); two 9-hole courses per night; 4-night Puttshack MVP season.
- Fever is the ticket marketplace (~$45–49/player net on $75 MSRP); contract not yet signed.
- Comfort stack: React Native + Expo, Supabase, Next.js on Vercel, Stripe. Familiarity matters but does not hard-rule out other stacks.
- Skill-level-based leaderboards, partner verification, multi-tier leaderboards are Phase 2 — do not score on those dimensions.
- `UNIQUE(player_id, course_id, night_id)` and a durable audit trail are load-bearing (per Session 30 orphan-write finding), not nice-to-haves.
- **Operating cost is not hard-locked at $0.** Free tiers are preferred where they don't force design compromises, but "reasonable" paid entry tiers are fair game if they materially simplify the architecture or unlock a better end-to-end solution. Rough sense of "reasonable" for the 4-night MVP season: up to ~$50–100/mo in steady-state tooling, with one-time setup costs weighed against dev-hours saved. Call out cost explicitly; do not silently eliminate a candidate on price alone — let the recommendation explain the tradeoff.
- The current Forms + Apps Script + Sheets + Vercel spine is low-effort and functional for the MVP but not scalable. Treat it as an acceptable bridge, not a permanent answer.

---

## Output format

1. **Lead with the ranked recommendation** and the one-sentence case against the top pick.
2. **Variant profiles** — one per variant — covering all four legs per the template in (B).
3. **AI-gen /admin spike spec** per (C).
4. **Decision matrix** (ASCII table) per (D).
5. **Approaches not yet considered** section with candidate names, one-line description each, and a flag for any that would change the recommendation if feasible.

No code. No build. No in-session execution of the spike. Advisory and analytical only unless I explicitly ask otherwise.

---

## Session independence

This session is standalone. It does not need to be executed immediately, does not block other work, and does not depend on any other in-flight session completing first. When I say "Summarize this session," follow the standard `docs/PROJECT-NOTES.md` summary format.
