# E2E Pipeline Variant Survey — Advisory Output

**Date:** 2026-04-21
**Status:** Standalone advisory. Non-blocking. No architecture commit today.
**Companion prompt:** `docs/e2e-pipeline-variant-survey-prompt.md`
**Related:** `01-planning/puttshack-mvp/admin-surface-options.md`, `poc/score-entry-alternatives.md`, `summaries/spine-explained-plain-language.md`

---

## 1. Ranked Recommendation

**#1 — Two-track plan: run the AI-gen `/admin` spike first, then commit to V4b' (AI-gen `/admin` over Supabase + Tally onboarding form for Leg 2 + Apps Script glue for Fever CSV + GHL retained for Leg 3). If the spike fails, fall back to V1' (Skinniest-MVP spine + Tally onboarding form + manual roster sync) for Season 1 and revisit architecture in Season 2.**

The spike costs 90 minutes and ~$20–40 in tooling. If it succeeds, you ship a production-grade four-leg pipeline in 25–45 dev hours instead of 100–161, and Phase 2 becomes additive instead of a rewrite. If it fails, you've lost almost nothing — the spine plus Tally is a clean Season-1 bridge that won't embarrass you on a 4-night MVP.

**One-sentence case against:** AI-builder output is reversibility-poor — though running the spike on **Claude Code (with Supabase + Context7 + Playwright MCPs)** rather than a hosted scaffolder largely defuses this risk, since code lands in your repo in your conventions from minute 1 (see Section 3 for the revised tool choice).

**Ranking summary (top 5):**

1. **V4b' — AI-gen /admin + Tally + Supabase + GHL** (conditional on spike success)
2. **V3' — Hand-built Supabase-direct minimal /admin + Tally + GHL** (the no-spike fallback that still solves the structural problems)
3. **V1' — Skinniest-MVP spine + Tally onboarding + Apps Script glue** (the bridge if architecture commit must slip)
4. **V4i' — Glide on Supabase + Tally + GHL** (sidesteps custom code; pay $25–99/mo; lock-in real)
5. **V4 — Full Player Hub on Supabase as originally scoped** (correct long-term architecture; overbuilt for a 4-night MVP)

Variant B (Sheet-Primary + /admin) drops out of the top 5 because the structural Apps Script concurrency + Sheets-API rate-limit costs aren't fixed by the /admin layer. Variant A is dead per Sessions 30–31 mobile UX + orphan-write findings. V4a (SMS+LLM) is interesting but high-variance for a one-person shop running its first season.

The **prime mover** in this ranking is Leg 2 (One-Buyer-Multiple-Tickets onboarding), not Leg 4. Every top-ranked variant pairs a Supabase- or Sheets-based system of record with **Tally** as the onboarding-form layer because it solves Leg 2 in <2 hrs of setup with logic-driven branching, conditional fields, free-tier capacity (200 submissions/mo on Free), and a webhook to anywhere. The differences among #1–#5 are about how the score-entry surface is built, not about how players get onboarded.

---

## 2. Variant Profiles

Each variant covers all four legs (Fever ingest, player onboarding, GHL comms, score entry) plus dev hours, structural risk, reversibility, vendor lock-in, ongoing cost, Phase 2 path, and a one-sentence kill criterion. Profiles are 150–300 words. Variants are grouped: prior-named variants first, then newly surfaced.

### V1 — Skinniest-MVP (Forms + Apps Script + Sheets + Vercel, as built)

**Stack:** Google Form → Apps Script `onFormSubmit` → Google Sheet (Scores tab) → gviz JSON → Vercel Next.js leaderboard. Live at `leaderboard-web-chi.vercel.app`. System of record: the Sheet.

- **Leg 1 (Fever):** No native ingest. Daily CSV manually downloaded from Fever, opened in Sheets, pasted into a Players tab. Schema enforced by hand (column order, name normalization). Realistic at 100 players/season; dies at 3+ venues.
- **Leg 2 (Onboarding):** **Unsolved.** Spine has no mechanism for One-Buyer-Multiple-Tickets. Buyer is captured via Fever CSV; the other N–1 players have no path into the Sheet beyond Amanda manually emailing the buyer to ask for names + phones, then typing them in. Fallback for unsubmitted: stub rows entered at Puttshack check-in, manually backfilled. This is the variant's principal weakness end-to-end.
- **Leg 3 (GHL):** Not integrated. GHL contacts maintained separately; reconciliation between Sheet and GHL is manual. SMS sends require a parallel CSV upload to GHL.
- **Leg 4 (Score):** **Proven** (Session 33). Mobile UX is good (Forms keypad, dropdown search). No `UNIQUE(player_id, course_id, night_id)` enforcement — duplicate submissions structurally possible (Session 31 finding). No audit trail beyond Sheet version history. Concurrency: orphan-write race documented Session 30. Read latency 2.33s median / 3.05s p95.
- **Dev hours:** ~5–10 hrs of polish for a tighter season-1 run.
- **Cost:** $0/season on free tiers. First paid line item: Supabase Pro ~$25/mo at venue #2.
- **Structural risk / reversibility:** Low risk-to-walk-away (delete the Sheet); high structural risk during the season (no UNIQUE, manual Leg 2).
- **Phase 2 path:** **Rewrite.** Sheet doesn't become Postgres.
- **Kill criterion:** Test 1B shows orphan rows or duplicate rows under dual-admin concurrent load — both unfixable inside the Sheets model.

### V2 — Forms + formRanger + Sheet + Vercel

**Stack:** V1 plus the formRanger Google Forms add-on populating Player and Night dropdowns from Sheet ranges, closing the player_id schema gap.

- **Leg 1 (Fever):** Same as V1 — manual CSV import.
- **Leg 2 (Onboarding):** **Same gap as V1.** formRanger only refreshes dropdowns from existing Sheet rows; it doesn't create rows. Buyer-to-N-players flow remains manual.
- **Leg 3 (GHL):** Same as V1 — separate, manual.
- **Leg 4 (Score):** Better than V1 by one structural rung. Dropdowns now carry `P015 — Chidinma Okafor` and `LN001 — 2026-05-06` formats, so helper ARRAYFORMULAs can split combined fields back to `player_id` / `league_night_id`. `UNIQUE` still not enforceable; duplicate-prevention via post-hoc `QUERY GROUP BY` dedup. Audit trail still absent. Mobile UX same as V1.
- **Dev hours:** ~7–14 hrs (V1 baseline + 2–4 hrs formRanger + helper formulas).
- **Cost:** $0/season. formRanger free.
- **Structural risk / reversibility:** Same as V1.
- **Phase 2 path:** Rewrite.
- **Kill criterion:** Same as V1 — concurrency or duplicates make a season-night unrecoverable.

### Variant B — Sheet-Primary Lite + Next.js /admin

**Stack:** V1 spine plus a thin Next.js `/admin` page on Vercel writing to the Sheet via Sheets API (service account), magic-link auth, partial audit log appended to a Sheet tab.

- **Leg 1 (Fever):** Same manual CSV path as V1, optionally automated via Apps Script CSV importer (~2 hrs).
- **Leg 2 (Onboarding):** **Unsolved by /admin alone.** /admin is a back-office surface for two operators, not a player-facing onboarding form. Pairing with Tally for Leg 2 (see V1' / V3') would address it; baseline Variant B does not.
- **Leg 3 (GHL):** Same manual reconciliation as V1.
- **Leg 4 (Score):** Better than V1/V2 — disputes editable in /admin without raw-cell editing. But Apps Script concurrency + Sheets API rate limit (300 reads/min) are inherited unchanged. Partial audit only — direct Sheet edits bypass it. `UNIQUE` requires post-hoc dedup logic.
- **Dev hours:** 82–132 hrs (per `admin-surface-options.md` scope).
- **Cost:** $0/season on free tiers; same first-paid trigger as V1.
- **Structural risk / reversibility:** Highest hidden cost of the Sheet-anchored variants — you've spent 80+ hours on a /admin that's tied to a system of record you're going to throw away.
- **Phase 2 path:** Rewrite. /admin code partially salvageable if rewired to Supabase, but the Sheet-API integration layer is throwaway.
- **Kill criterion:** /admin write under load creates conflicts with concurrent Form writes that can't be reconciled in 60s polling window.

### V3 — Supabase-direct minimal /admin (no Player Hub)

**Stack:** Supabase canonical for players + scores. Next.js `/admin` on Vercel with magic-link auth, score-entry form, dispute queue, `admin_actions` audit table. No player-facing Hub. Leaderboard reads Supabase via `supabase-js`.

- **Leg 1 (Fever):** CSV-to-Supabase importer (Apps Script or Vercel cron) ingesting daily Fever export into a `buyers` table with `tickets_purchased` column. ~3–6 hrs.
- **Leg 2 (Onboarding):** Pair with Tally. Buyer receives an email/SMS the day after purchase: "complete your group's profiles." Tally form collects name, phone, email, partner pref per player; submits via webhook to a Vercel API route that creates `players` rows and links them to the `buyer_id`. Fallback for unsubmitted: Amanda creates stub `players` rows in /admin at Puttshack check-in.
- **Leg 3 (GHL):** Webhook from Supabase (`players` insert trigger) → GHL contact-create endpoint. SMS/email composition stays in GHL.
- **Leg 4 (Score):** Proper Postgres `UNIQUE(player_id, course_id, night_id)` constraint at DB layer. `admin_actions` audit table writes on every score insert/update. Concurrency surfaces conflict instead of orphaning. Read latency sub-500ms. Mobile UX as good as you build it.
- **Dev hours:** ~30–55 hrs (Supabase setup ~3, /admin ~18–29 per `admin-surface-options.md` Variant C scope minus Hub-side work, Tally + webhook glue ~3–6, Fever ingest ~3–6, GHL sync ~3–8).
- **Cost:** Supabase free tier (500MB, 50K MAU) sufficient for season 1. Tally Free (200 submissions/mo) covers 100-player onboarding. First paid trigger: Supabase Pro $25/mo at venue #2.
- **Structural risk / reversibility:** Low. Code lives on your comfort stack; every line is yours to rewrite. Schema in Postgres is portable.
- **Phase 2 path:** **Extend.** Add Hub routes, partner verification, divisions on top of the same Supabase + /admin foundation.
- **Kill criterion:** /admin build comes in materially over 30 hrs with no AI assist — at that point V4 becomes the rational endpoint.

### V4 — Full Player Hub on Supabase (Variant C as originally scoped)

**Stack:** V3 plus the player-facing Hub PWA at `play.puttersleague.com` (Next.js, Supabase Auth, magic-link + OAuth).

- **Leg 1 (Fever):** Same as V3.
- **Leg 2 (Onboarding):** Hub itself becomes the onboarding surface. Buyer receives a magic link to claim their seat and invite N–1 friends; each friend's link routes to a "complete your profile" Hub page that auto-creates their player row. Cleaner than Tally end-to-end, more dev hours.
- **Leg 3 (GHL):** Same as V3.
- **Leg 4 (Score):** Same as V3.
- **Dev hours:** 100–161 hrs (per `admin-surface-options.md`).
- **Cost:** Same as V3.
- **Structural risk / reversibility:** Lowest structural risk of any variant. Highest dev-hour commitment.
- **Phase 2 path:** Pure extension. This is the long-term endpoint you're building anyway.
- **Kill criterion:** Architecture commit slips past league night #1 and you can't ship 100+ hrs of code in time.

### V4a — SMS / LLM score parser → Supabase

**Stack:** Twilio (or similar) inbound SMS endpoint feeds an LLM-backed parser that maps natural-language score reports (`"Wei C1 595"`) to Supabase rows. /admin retains a thin web surface for disputes.

- **Leg 1 (Fever):** Same options as V3 (CSV importer).
- **Leg 2 (Onboarding):** Doesn't help — needs to be paired with Tally or Hub (same as V3).
- **Leg 3 (GHL):** SMS infra is now duplicative with GHL; either consolidate (use Twilio for both score-entry and player comms — replaces GHL on the SMS side) or accept duplicate SMS spend.
- **Leg 4 (Score):** Fastest possible per-score time for a fluent operator. High-variance UX for a learning operator. Parser-error rate is the load-bearing unknown — typos like `"Wei C1 5995"` (typo) vs `"Wei C1 595"` are silently destructive unless the parser confirms back. Twilio inbound + LLM round-trip latency real (~2–4s per message). `UNIQUE` enforced at DB.
- **Dev hours:** 12–25 hrs for the SMS+LLM path on top of a V3 base. Total ~45–80 hrs vs V3's ~30–55.
- **Cost:** Twilio ~$0.0079/SMS inbound + ~$0.0079/SMS confirmation = ~$0.016/score × 200 = ~$3.20/night × 4 nights = ~$13/season for the bot. LLM tokens: ~$1–2/season at modern Claude/GPT prices. Total: ~$15–20/season for the messaging layer.
- **Structural risk / reversibility:** Medium. Parser brittleness is the structural risk; reversibility is fine because you can always disable the SMS path and fall back to /admin.
- **Phase 2 path:** Extend (same Supabase backend).
- **Kill criterion:** Parser misreads >2% of scores in a 200-score test, or operators report it's slower than tap-entry on a phone.

### V4b — AI-generated /admin on Supabase (the recommended candidate, pending spike)

**Stack:** A working /admin built primarily by an AI builder (Lovable + Cursor recommended, see Section 3) on top of Supabase. Magic-link auth, score-entry, dispute queue, audit log, mobile-first.

- **Leg 1 (Fever):** Same as V3.
- **Leg 2 (Onboarding):** Pair with Tally (recommended) — same pattern as V3. Optionally, the same AI builder can scaffold a minimal "claim your seat" page in another 30–60 min of generation if you'd rather keep onboarding inside the same codebase.
- **Leg 3 (GHL):** Same as V3.
- **Leg 4 (Score):** Identical structural properties to V3 (since it's the same stack), but built in 6–14 hrs instead of 30–55 if the spike confirms. The variable here is reversibility of the AI-generated code: how easy is it to maintain and extend by hand after generation?
- **Dev hours:** 6–14 hrs paper estimate for /admin core; 25–45 hrs total including Tally setup, Fever ingest, GHL sync, polish. The 90-min spike turns this from estimate into measurement.
- **Cost:** Lovable Pro $20/mo (or one-month tactical spend). Supabase free tier. Tally Free. Vercel free. First paid recurring: Supabase Pro $25/mo at venue #2.
- **Structural risk / reversibility:** Reversibility is the watch-it. If generated code is ugly, opaque, or under-documented, every Season-2 extension fights the generation. Mitigation: review generated code at the 90-min mark; reject if unmaintainable.
- **Phase 2 path:** Extend if generated code is clean; rewrite-in-place if not (which means V4b's hour advantage degrades and the recommendation should pivot to V3 or V4).
- **Kill criterion:** The 90-min spike produces a half-working scaffold needing 5+ additional hours to hit the success bar — at which point the dev-hours advantage over V3 evaporates.

### V4i — Glide on Supabase

**Stack:** Glide (no-code mobile app builder) fronts Supabase. Glide handles the /admin surface; Supabase remains canonical.

- **Leg 1 (Fever):** Same as V3.
- **Leg 2 (Onboarding):** Glide can host a player-facing form too, doubling as a Tally replacement. Single platform for both surfaces.
- **Leg 3 (GHL):** Glide → Supabase webhook → GHL (same as V3).
- **Leg 4 (Score):** Excellent mobile UX out of the box — searchable player list, big tap targets, native iOS/Android feel. Glide owns the write path; no concurrency issues. `UNIQUE` enforced at Supabase.
- **Dev hours:** 6–12 hrs for the admin surface, 3–6 hrs for the player onboarding screen, 3–6 for Fever/GHL glue. Total ~15–30 hrs.
- **Cost:** Glide Maker $25/mo (private apps) or Business $99/mo (more capacity). Plus Supabase free → Pro at venue #2. Steady-state: $25–125/mo. **Within the user's stated $50–100/mo band on the Maker plan.**
- **Structural risk / reversibility:** Vendor lock-in to Glide is real. Migrating off Glide later means rewriting the operator surface from scratch (the Glide schema doesn't export to a Next.js codebase).
- **Phase 2 path:** Extend within Glide is easy; migrate off Glide is a rewrite of the operator surface (not the data — Supabase is portable).
- **Kill criterion:** Glide subscription cost climbs above $99/mo to support more than 2 admins, or required customization (e.g., dispute-queue logic) hits Glide's no-code ceiling.

### V5 (NEW) — Airtable + Interface Designer

**Stack:** Airtable replaces both Sheets and Supabase. Players, Scores, Nights as linked tables. Interface Designer builds the operator surface. No-code admin.

- **Leg 1 (Fever):** Airtable webhook ingests Fever CSV via Make.com or Zapier (~1–2 hrs setup).
- **Leg 2 (Onboarding):** Airtable Forms (built-in) collect player profiles; submissions auto-create Players rows linked to Buyers. Cleanest single-platform Leg 2 of any variant in this list.
- **Leg 3 (GHL):** Airtable automation → GHL webhook on player creation. Or replace GHL entirely with Airtable's email/SMS automations (Mailgun + Twilio) — saves a vendor but adds duplicate work.
- **Leg 4 (Score):** Interface Designer mobile view is good. UNIQUE enforced via Airtable's "primary field unique" trick (compose `player_id|course_id|night_id` as a formula field, mark unique). Audit trail via Airtable revision history (per-record only — no central audit log without paid plan).
- **Dev hours:** 15–30 hrs end-to-end.
- **Cost:** Airtable Pro $24/seat/mo (need ~3 seats: Amanda, Bryan, Josh) = ~$72/mo. **At the upper end of the user's stated cost band.** Free tier limits records (1,200) — sufficient for one season but tight.
- **Structural risk / reversibility:** Vendor lock-in is the headline risk. Airtable schema is exportable as CSV but the linked-table relations and Interface Designer views don't migrate. Reversibility cost: rebuild from scratch elsewhere.
- **Phase 2 path:** Extend within Airtable is great; migrate off is a full rebuild.
- **Kill criterion:** Airtable record-count or seat costs grow faster than venue revenue.

### V6 (NEW) — Tally + n8n + Supabase (hybrid AI-orchestrated)

**Stack:** Tally for all forms (player onboarding, walk-up registration, dispute submission). n8n (self-hosted or cloud) orchestrates Fever CSV ingest → Supabase, Tally webhooks → Supabase, Supabase changes → GHL. Score entry is a thin Tally form OR a small AI-gen /admin on top.

- **Leg 1 (Fever):** n8n cron polls a Fever CSV drop folder (Google Drive, S3, or email attachment), parses, upserts into Supabase `buyers` table. Schema validation in n8n.
- **Leg 2 (Onboarding):** Tally form with conditional logic (number of tickets → number of player profile sections). Webhook to n8n → Supabase. Fallback unsubmitted handled by Amanda in /admin or by a second QR-form at check-in.
- **Leg 3 (GHL):** n8n workflow: on Supabase `players` insert → POST to GHL contact API. Bidirectional sync for unsubscribes.
- **Leg 4 (Score):** Two sub-options. (a) Tally as score entry form — works but one-by-one, no live dispute queue. (b) Pair with V4b's AI-gen /admin for full operator UX. Recommend (b).
- **Dev hours:** 20–35 hrs end-to-end with the Tally + n8n + Supabase backbone, plus 6–14 for the /admin layer if you go (b) = 26–49 hrs total.
- **Cost:** Tally Free (200 submissions/mo) or Pro $29/mo. n8n Cloud Starter $20/mo or self-hosted $0 + ~$5/mo Vercel/Fly. Supabase free → Pro $25/mo. Total: $20–75/mo steady-state.
- **Structural risk / reversibility:** n8n workflows are exportable JSON; Tally forms are rebuildable in a day; Supabase is canonical Postgres. **Highest reversibility of any variant** — every layer can be swapped without touching the others.
- **Phase 2 path:** Extend trivially. n8n becomes the integration backbone for Phase 2 partner-verification, multi-tier leaderboards, etc.
- **Kill criterion:** n8n workflow complexity grows past what Josh wants to maintain solo, and the integration layer becomes its own debugging burden.

### V7 (NEW) — Luma + Supabase + AI-gen /admin (consolidation play)

**Stack:** Luma replaces Fever for ticketing. Luma's native attendee export feeds Supabase. AI-gen /admin handles score entry. GHL retained for SMS.

- **Leg 1 (Luma replacing Fever):** Luma is free for events under 50 RSVPs, $39/mo Pro for unlimited. Native attendee export, public discovery, calendar integrations. **Tradeoff:** Luma's audience is tech/event-curious in major cities; Fever's audience is leisure/entertainment-curious — closer to Puttshack's demographic. Switching may hurt top-of-funnel.
- **Leg 2 (Onboarding):** Luma asks attendees a custom set of questions at RSVP — captures name, phone, partner pref directly. **Solves One-Buyer-Multiple-Tickets natively** if you sell 1 ticket per player (forces each player to register themselves). For bundled purchases, falls back to Tally.
- **Leg 3 (GHL):** Luma → webhook → Supabase → GHL (same pattern as V3).
- **Leg 4 (Score):** Same as V4b.
- **Dev hours:** Same as V4b (~25–45 hrs) plus ~3–5 hrs for Luma migration.
- **Cost:** Luma Pro $39/mo + Supabase Pro $25/mo (later) + Lovable $20/mo (one-month spend). Total: $39–84/mo. **Within band.**
- **Structural risk / reversibility:** **Massive Leg 1 risk** — switching ticketing platforms after Fever contract is in advanced negotiation is a strategic move, not just a stack move. Audience-fit risk too.
- **Phase 2 path:** Extend.
- **Kill criterion:** Luma top-of-funnel converts at <70% of Fever's rate in a side-by-side test, or Fever contract terms turn out to be favorable enough that switching is irrational.

### V8 (NEW) — GHL-as-system-of-record (CRM consolidation)

**Stack:** GHL holds player records, custom objects for scores. GHL's native forms handle Leg 2. Funnel/automation builder handles Fever ingest. Leaderboard reads from GHL via API into a thin Vercel page.

- **Leg 1 (Fever):** GHL Zapier integration for CSV import OR a custom GHL workflow trigger via webhook. Either is feasible.
- **Leg 2 (Onboarding):** GHL's form builder + funnel pages handle player onboarding. SMS opt-in is native. **Strong Leg 2 fit** — this is what GHL is built for.
- **Leg 3 (GHL):** Native. No integration glue at all. Biggest single-vendor consolidation in this list.
- **Leg 4 (Score):** **Weak.** GHL's custom objects are a CRM-shaped tool, not a transactional one. Score entry would be via a custom form or a third-party Zap — neither concurrency-safe nor `UNIQUE`-enforceable in the way Postgres is. Audit trail is GHL's standard activity log, which is per-contact, not centralized.
- **Dev hours:** 20–40 hrs to wire it all up; high variance because GHL custom objects + automations can be quick OR they can fight you.
- **Cost:** GHL agency tier (already paid for) — $0 incremental.
- **Structural risk / reversibility:** **High lock-in.** GHL is opinionated and not easy to leave. Migrating data out of custom objects is painful.
- **Phase 2 path:** Extend within GHL is OK; migrate off is a full rebuild.
- **Kill criterion:** Score-entry implementation in GHL hits a UX or concurrency wall that can't be papered over with a custom funnel page.

---

## 3. AI-gen /admin — 90-Minute Spike Spec

**Goal of the spike:** Convert the V4b row from "estimate on paper" to "measured result." Specifically, answer: *Can an AI builder produce a working, mobile-first /admin over Supabase with magic-link auth, UNIQUE constraint enforcement, conflict UI, and audit log writes in 90 minutes of human-in-the-loop iteration?*

### Tool choice — Claude Code (primary) + MCPs

**Claude Code** as primary, paired with the MCPs already installed in this workspace:
- **Supabase MCP** — provisions schema and RLS directly, no copy-pasting SQL.
- **Context7 MCP** — pulls current Next.js 15 / Supabase JS docs, prevents hallucination against older APIs.
- **Playwright MCP** — drives the iPhone-viewport smoke test of magic-link → submit → conflict path as part of the spike itself.
- **GitHub MCP** — repo creation, commits, PR if desired.

Claude Code wins for *this* spike specifically because:
1. **Reversibility risk evaporates.** Code is in Josh's repo from minute 1, in his conventions — defuses the principal case-against on V4b.
2. **Cost is sunk.** Existing Claude Code subscription; no incremental tooling spend.
3. **Plan-mode + ultra-review workflow fits.** Spike's natural rhythm is plan → execute → review, which is already muscle memory.
4. **Skills already installed** that help directly: `frontend-design`, `superpowers:test-driven-development`, `superpowers:verification-before-completion`.

**Optional pre-spike design pass (15 min):** Use Lovable to generate a polished UI mock for the operator screen at the iPhone viewport. Screenshot it. Hand the screenshots to Claude Code as visual reference. Skip this if you already have a layout in mind.

**Why not the alternatives:**
- *Lovable* — fastest to a deployable preview, but the export-to-repo step adds a reversibility tax that defeats the whole point in this codebase.
- *v0.dev* — component-level focus, weaker on multi-page apps with auth + DB.
- *Bolt.new* — same shape as Lovable; same reversibility tax.
- *Cursor (alone)* — comparable capability to Claude Code but without the MCP integrations Josh has wired up.
- *Replit Agent* — fully autonomous; useful as a Phase-2 experiment, harder to iterate mid-build.

### Scope — what gets built in 90 minutes

**In scope (must have at minute 90):**
- A Next.js 15 + Supabase project deployed to a Vercel preview URL.
- Supabase tables: `players` (id, name, phone, email), `nights` (id, date), `courses` (id, label C1/C2), `scores` (id, player_id, course_id, night_id, points, entered_by, created_at), `admin_actions` (id, actor_id, action, payload_json, created_at). `scores` has `UNIQUE(player_id, course_id, night_id)`.
- Magic-link login on `/admin` (Supabase Auth, email-only, no OAuth).
- One-page operator UX: searchable player picker → course radio (C1/C2) → night dropdown (today's date pre-selected) → numeric points input → submit.
- On submit: insert into `scores`. If unique-constraint violation: show "score already exists for this player on this course/night — edit instead?" with a button that opens the existing row for edit.
- Every successful insert/update writes a row to `admin_actions` with the actor's email and a JSON snapshot of before/after.
- Visible at iPhone-13-mini viewport size (375 × 667). Tap targets ≥ 44 × 44.
- Two seeded players, two courses, one night, so you can submit scores immediately on load.

**Explicitly out of scope:**
- Player-facing Hub.
- Pairing logic.
- Leaderboard read (already exists at `leaderboard-web-chi.vercel.app`).
- Fever ingest, GHL integration, Tally webhook.
- Multi-tier divisions, partner verification, skill-level matchmaking.
- OAuth providers, email branding, custom domain.

### Success / failure criteria

**Success bar (all must be true at minute 90):**
1. Working URL — you open it on your phone, sign in with magic link, see the operator screen.
2. You enter a score for a seeded player on C1 for tonight; row lands in `scores`; `admin_actions` has the matching audit row.
3. You enter a *second* score for the same player + C1 + tonight; UI shows the conflict message, doesn't orphan a row, doesn't silently overwrite.
4. Schema and RLS were provisioned via the Supabase MCP (not pasted SQL) — validates the MCP-driven workflow as repeatable for Phase 2.
5. The codebase is reviewable — you can read it in <30 minutes; no dead code, no leaked secrets, no hardcoded service-role keys in the client bundle.
6. The repo is on a branch you can keep iterating in your comfort stack tomorrow with no migration step.

**Failure modes (any one fails the spike):**
- AI couldn't wire the DB constraint.
- Generated code stores Supabase service-role key client-side.
- At minute 90, scaffold needs another 5+ hrs to hit the success bar.
- Generated code is incomprehensible enough that you wouldn't iterate it by hand.

### What the spike tells you

**If pass:** V4b's 6–14 hr production estimate is real. Total V4b' stack (with Tally + Fever ingest + GHL sync) lands at 25–45 dev hours and becomes the recommendation. Phase-2 signal: AI builders are usable for production scaffolds in this stack.

**If fail:** Either the tool isn't ready for this scope, or the spec was overscoped. Fall through to V3 (hand-built Supabase-direct minimal /admin) with the comfort stack at the original 30–55 hr estimate. AI builders re-evaluated for Phase 2 work, not as primary build path.

**Either way, the spike is a high-information bet** — 90 minutes resolves the question that otherwise dominates the architecture commit.

### Cost

| Item | Cost | Notes |
|---|---|---|
| Claude Code | $0 incremental | Existing subscription |
| Supabase | $0 | Free tier ample for the spike |
| Vercel | $0 | Free tier ample for the spike |
| Lovable Pro (optional design pass) | $0–20 | Skip if you have a layout in mind |
| Spike total | **$0–20 one-time** | |

The spike's worst-case opportunity cost is 90 minutes plus $0–20. Its best case is a 60–120 hour reduction in the V4b' build estimate. Asymmetric in favor of running it.

---

## 4. Decision Matrix

Ratings: **++** excellent · **+** good · **~** acceptable · **−** weak · **−−** failure mode. Hours = midpoint estimate to league-night-ready. Cost = steady-state $/mo at Season 1 venue count (one venue).

```
+--------------------------------+----+----+----+----+--------+--------+--------+--------+----------+
| Variant                        | L1 | L2 | L3 | L4 | Hours  | Risk   | Revers | Lock-in| $/mo S1  |
|                                |Fevr|Onbd|GHL |Scor|        |        |        |        |          |
+--------------------------------+----+----+----+----+--------+--------+--------+--------+----------+
| V1  Skinniest-MVP spine        | -  | -- | -  | +  |   8    | High   | ++     | None   | $0       |
| V2  Forms + formRanger         | -  | -- | -  | +  |  10    | High   | ++     | None   | $0       |
| Var B Sheet+Primary + /admin   | -  | -  | -  | ~  | 105    | High   | -      | Goog   | $0       |
| V3  Supabase-direct /admin     | +  | +  | +  | ++ |  42    | Low    | ++     | None   | $0–25    |
| V4  Full Hub on Supabase       | +  | ++ | +  | ++ | 130    | Low    | ++     | None   | $0–25    |
| V4a SMS+LLM parser             | +  | -  | ~  | ~  |  62    | Med    | +      | Twilio | $15–30   |
| V4b AI-gen /admin (paper)      | +  | +  | +  | ++ |  35    | Low?   | ?      | None   | $0–45    |
| V4i Glide on Supabase          | +  | +  | +  | ++ |  22    | Low    | -      | Glide  | $25–125  |
| V5  Airtable + Interface       | +  | ++ | ~  | +  |  22    | Med    | -      | Atbl   | ~$72     |
| V6  Tally + n8n + Supabase     | +  | ++ | +  | +  |  37    | Low    | ++     | Light  | $20–75   |
| V7  Luma + Supabase + AI/adm   | -- | ++ | +  | ++ |  40    | High*  | ++     | None   | $39–84   |
| V8  GHL-as-system-of-record    | +  | ++ | ++ | -- |  30    | High   | --     | GHL    | $0       |
+--------------------------------+----+----+----+----+--------+--------+--------+--------+----------+

* V7 risk is strategic (replacing Fever mid-negotiation), not technical.
```

**Reading the matrix**

- L1 (Fever ingest) is mostly a wash among Supabase-backed variants — they all get a CSV/webhook importer for ~3–6 hrs.
- L2 (Onboarding) is the variant differentiator. V1 and V2 fail it. V4, V5, V6, V7, V8 solve it natively or near-natively. V3, V4a, V4b, V4i solve it via Tally pairing.
- L4 (Score entry) is **not** the differentiator everyone assumes. Once you accept "anything that owns its write path beats raw Sheets" (per `score-entry-alternatives.md`), the L4 ratings cluster.
- The hour-count and reversibility columns are where #1 (V4b' / V3) separates from #4–#5.
- V1 and V2 are honest with the user only when paired with a separate Leg 2 mechanism; the bare-spine row above understates how much manual work Leg 2 takes when no Tally/Hub/etc. is bolted on.

**Top three after weighting Leg 2 explicitly:**

1. **V4b' (V4b + Tally + ingest + GHL)** — best end-to-end at lowest dev cost, *if* spike succeeds.
2. **V3' (V3 + Tally + ingest + GHL)** — best end-to-end at known cost and known risk.
3. **V1' (V1 + Tally + manual sync)** — bridge for a season if architecture commit slips.

---

## 5. Approaches Not Yet Considered

Candidates that didn't earn full profiles but are worth naming. Each is one sentence; flag at the end indicates whether it would change the recommendation if feasible.

| Candidate | One-line description | Would change rec? |
|---|---|---|
| **Eventbrite Studio replacing Fever** | Better data export and webhook story than Fever, with a known audience for ticketed events. | **Maybe** — only if Fever contract terms turn unfavorable. |
| **Partiful for league discovery** | Group-event-native, social UX; players RSVP and bring friends. | No — too informal for a paid-tier product. |
| **Supabase Studio with mobile-safe custom RLS policies** | Use Studio as the operator surface, gated by RLS so ops can't drop tables. | No — Session 28 ruled Studio out as developer-tool, not operator-tool. |
| **Cloudflare Workers + D1 instead of Supabase** | Edge-deployed, sub-100ms reads, $5/mo flat. | No — sacrifices Realtime, Auth, and Postgres familiarity for marginal latency. |
| **Pocketbase / Directus self-hosted** | Open-source admin frame on SQLite/Postgres, single binary deploy. | No — operational burden of self-hosting on a one-person shop. |
| **HubSpot all-in-one** | Replaces Fever (limited), GHL, and admin in one CRM. | No — ticketing fit is poor; cost > $50/mo Marketing Hub Starter. |
| **Notion + Notion API as canonical store** | Surfaces Sheets-like ergonomics with a real API. | No — write throughput and concurrency same class as Sheets. |
| **Replit Agent fully autonomous build** | "Go and build me a /admin" with zero human-in-the-loop. | No for the spike — better as a Phase-2 experiment. |
| **Retool / Tooljet / Appsmith** for /admin | Internal-tool builders pointed at Supabase. | **Maybe** — could replace V4b's AI-gen path if the spike fails. Worth evaluating as a backup. |
| **Softr on Airtable** | No-code app on Airtable; comparable to Glide-on-Airtable. | No — strictly worse than V5 (Airtable + Interface Designer) for this scope. |
| **Make.com or Zapier in place of n8n in V6** | Hosted automation alternative. | No — same shape as V6, just different vendor. |
| **WhatsApp Business API for player comms** | Replaces or supplements GHL SMS in markets where WhatsApp dominates. | No for US/Atlanta MVP; revisit at international expansion. |

---

## Appendix — How this output maps to the load-bearing constraints

Quick audit against the constraints in the prompt:

- **`UNIQUE(player_id, course_id, night_id)` enforced:** Yes for V3, V4, V4a, V4b, V4i, V6, V7. Workaround-only for V5 (formula-field trick). Not enforceable in V1, V2, Var B, V8.
- **Durable audit trail:** Native in V3, V4, V4b. Limited/per-record in V4a, V4i, V5, V8. Absent in V1, V2; partial in Var B.
- **Cost band ($50–100/mo "reasonable"):** V1, V2, V3, V4, V6 sit at $0–25/mo Season 1. V4b', V7, V4i (Maker), V5, V6 (with paid Tally/n8n) sit in band. V4i (Business) and Var B with full Sheets API quota go above.
- **Founder-operable, <15 min runbook, no remote admin hire:** V3, V4, V4b, V4i, V5, V6 all qualify if the /admin page is the operator surface. V1, V2 require Sheet familiarity (acceptable but skews toward Josh-only ops). V8 inherits GHL's UX.
- **Premise-check applied:** GET p95 latency *not* used as a kill criterion against Sheet-backed variants — listed as a cost in their Leg 4 row only.
- **System-of-record open question:** V8 takes a strong position (GHL owns player records), V5 takes a strong position (Airtable owns), V1/V2/Var B take a position by default (Sheets owns). V3, V4, V4b, V4i, V6 align with the existing Agreed Decision (Supabase canonical). V7 inherits Supabase canonical.
- **Forms Verified per-submit checkbox:** Reflected in V1, V2 Leg 4 mobile UX rating (held at +, not ++).

---

## Companion artifacts referenced

- `01-planning/puttshack-mvp/admin-surface-options.md` — Variant A/B/C source; subvariant scope tables.
- `01-planning/puttshack-mvp/poc/score-entry-alternatives.md` — alternatives matrix; "anything that owns its write path beats raw Sheets" framing.
- `01-planning/puttshack-mvp/poc/session-30-notes.md` — orphan-write race; transient Apps Script failures.
- `01-planning/puttshack-mvp/poc/session-31-notes.md` — Forms duplicate-submission gap; mobile UX comparisons.
- `01-planning/puttshack-mvp/poc/session-33-notes.md` — Test 1A measurements; rubric premise reframe.
- `01-planning/puttshack-mvp/summaries/spine-explained-plain-language.md` — stakeholder framing of the current spine.
- `docs/PROJECT-NOTES.md` — Sessions 29–34 narrative; Agreed Decisions; Planned Future Sessions.
- Memory: `project_skinniest_mvp_option`, `feedback_rubric_premise_check`, `project_key_question_system_of_record`, `feedback_no_remote_admin_hire`, `reference_google_forms_verified_mode`.
