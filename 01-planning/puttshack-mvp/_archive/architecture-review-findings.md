# PL-MVP Architecture Review Findings

Reviewer: Senior Technical Architect (pre-build review)
Scope: `technical-architect-review.md` Sections 5, 6, 8, 9. Product context from `hub-approach-summary.md`, stack rationale from `Technology-Plan.md`, risks from `Risk-Mitigation-Plan.md`.

## 1. Executive Summary

**Verdict: Build with conditions.** The core stack (Supabase + Next.js on Vercel + PWA + Supabase Realtime) is appropriate for a solo developer targeting 100 players on a single league night, and it carries forward cleanly to the 3-venue phase. None of the 8 key decisions require a redesign. However, four of them need specific guardrails in place before Week 1 of Season 1: the Realtime/standings write path (D3), offline identity and idempotency (D4), Fever webhook resilience on Vercel's serverless runtime (D5), and the per-ticket redemption cap on invite links (D6). The largest unaddressed issue is operational surface area: each integration has its own failure mode, and the solo developer will be debugging blind on league night without a minimal health dashboard. Scale to 200 venues is not at risk from the stack itself; it is at risk from two specific implementation choices (row-level Realtime amplification and a greedy pairing algorithm without fairness inputs) that are cheap to get right now and expensive to retrofit later.

## 2. Findings by Decision

### D1. Supabase as system of record

- **Verdict:** Validated
- **Reasoning:** MVP scale (100 concurrent, ~200 score writes per night, ~5,200 per year) is well within Supabase free-tier limits. The 36-month target (~1M scores/year at 200 venues) is still trivially within PostgreSQL capability. The move away from Google Sheets + Apps Script is the right call and is well justified in `Technology-Plan.md` (no cold starts, ACID, managed auth, RLS, standard SQL for portability). Portability concern addressed by standard PostgreSQL schema and minimal vendor-specific surface.
- **Caveat (not a condition):** Confirm which Supabase plan is in effect at launch. The free-tier Realtime concurrent connection ceiling becomes a live issue at the 3+ venue phase, not at MVP. Budget for the Pro tier before the second venue goes live.

JS NOTE: Proceeding with Supabase Free for launch, but lets also scope the build for Pro Tier time and subscription costs.

### D2. One Next.js app, role-gated for player + admin

- **Verdict:** Validated with conditions
- **Reasoning:** Combining `play.puttersleague.com` and `/admin` in a single Next.js app is correct for a solo developer: one deployment, one auth layer, one code base. The known post-MVP transition (player routes move to React Native, admin stays on web) is cleanly supported. The real risk is the failure mode the brief itself flagged: a player accidentally admin-authorized.
- **Conditions:**
  1. Enforce admin role in both Supabase RLS and Next.js middleware (defense in depth). Middleware alone is not sufficient if any client ever reaches the database with a user JWT.
  2. Add an automated test that a non-admin session receives 403 on every admin API route. This test should run in CI and fail the build on regression.
  3. Keep admin routes on a distinct path prefix (`/admin/*`) so route-level gating is mechanical, not per-page.
- **Tradeoff:** The condition adds roughly half a day of test scaffolding. The alternative (separate apps) doubles deployment surface area and duplicates auth wiring. The conditions are the cheaper path.

JS NOTE: Agreed

### D3. Real-time leaderboard via Supabase Realtime

- **Verdict:** Validated with conditions
- **Reasoning:** 100 concurrent subscribers is well under Supabase Realtime's documented limits. The design intent is sound. Two specific implementation risks need to be resolved before build:
  1. **Source-of-change ambiguity.** The brief (Section 8 D3) says standings push on score submit. `Technology-Plan.md` says Postgres triggers recompute standings. These imply different subscription targets and different broadcast volumes. Clients subscribing to raw `scores` inserts will see every submit; clients subscribing to a derived `standings` table will see recomputed rows per affected player per submit. Without a decision, the team will build whichever is easiest and discover the volume problem during league night.
  2. **Broadcast amplification.** Naive "row-level Realtime on standings after every score" can fan out to thousands of events per night at 100 players. At MVP scale it will work; at 3-venue scale it will not.
- **Conditions:**
  1. Pick the subscription target explicitly: subscribe to a `standings` table (or materialized view) updated by a single trigger per score submit, not to raw `scores`.
  2. Debounce recompute on the server side (e.g., 500-1000ms batch window) so a burst of simultaneous submissions produces one standings update per affected session, not one per score.
  3. Include a "last updated" timestamp in the standings payload so clients can reconcile after reconnect without re-subscribing from scratch.
- **Tradeoff:** Adds ~1 day of trigger and materialized-view work vs. the "subscribe to scores, recompute client-side" shortcut. The shortcut will not survive the 3-venue phase; doing it now means one migration instead of two.

JS Question: I need some help understanding this in non technical terms but the Tradeoff seems like it is worth doing.

### D4. Offline queue-and-sync for score entry

- **Verdict:** Validated with conditions
- **Reasoning:** IndexedDB via a PWA service worker is more than sufficient for the volume (2 scores per player per night). The design intent (queue locally, sync on connect, admin-always-wins) is correct. Three issues remain unresolved in the source docs:
  1. **Identity model.** If a player's Supabase JWT has expired while offline, what happens when the queued score syncs? The source docs do not specify. The flow needs a defined re-auth path (silent refresh, re-prompt, or server-side "trust but verify" with client-generated submission metadata).
  2. **Idempotency key.** Retries on flaky Wi-Fi will duplicate writes unless each queued score carries a client-generated UUID used as the idempotency key on the server. Do not rely on server-side primary keys.
  3. **Course-reset interaction.** Puttshack's scoreboard resets between Course 1 and Course 2. "Sync later" is not always available: if the player's device is offline during the 5-10 minute course transition and they advance to Course 2, Course 1 scores become unrecoverable from the venue scoreboard. The operational mitigation (on-site coordinator enforces capture per Risk Mitigation Plan Risk 3) is the real backstop; the tech is secondary. Add a forced-flush prompt in the UI before the "I'm starting Course 2" action so unsynced scores surface visibly.
- **Conditions:** All three items above must be specified before the offline code path is written, not retrofitted.
- **Tradeoff:** Specifying these up front adds roughly half a day of design work and saves multi-hour debugging on a live league night when the first duplicate or lost score lands in the dispute queue.

### D5. Fever API integration pattern

- **Verdict:** Validated with conditions
- **Reasoning:** Webhook push + idempotency on Fever's transaction ID is the standard pattern and is correct. Two concrete risks are specific to the Vercel + Fever combination:
  1. **Cold starts and retry storms.** Vercel serverless functions can cold-start, adding seconds to first response. If Fever retries aggressively on slow responses, a cold start can amplify one event into several. The webhook handler must ack with 200 as early as possible (before the DB write), then process asynchronously, or tune `maxDuration` and warm-up to keep the cold-start window below Fever's retry threshold.
  2. **Dual-mode ingestion surface area.** Running both webhook (happy path) and CSV import (fallback) as live code paths doubles the solo developer's maintenance burden. Risk Mitigation Plan Risk 5 already scopes a WeLevel/Stripe fallback at 4-6 hours; the CSV fallback is a separate question.
- **Conditions:**
  1. Ack 200 before DB write; process asynchronously. Do not hold the webhook open across the full insert path.
  2. Treat CSV import as a documented operational procedure (one-time script + runbook), not a maintained code path. Only promote it to a live code path if the webhook is proven unreliable in production.
  3. Persist raw Fever payloads to a staging table keyed by transaction ID. This gives a cheap replay path without needing a dead-letter queue service.
- **Tradeoff:** Keeping CSV as a script rather than a live code path saves ongoing maintenance at the cost of a 15-30 minute spin-up if the webhook fails during a league week. Given founders are on-site and a Fever outage during a single registration week is recoverable, this is the right tradeoff for MVP.
- **Contract reminder (not a condition):** The brief flags the Fever contract as unsigned at build start. If the contract slips, the welcome-email-in-minutes promise depends on the CSV script being immediately runnable, not "to be written."

### D6. Multi-ticket invite link flow

- **Verdict:** Validated with conditions
- **Reasoning:** Signed short-lived token with single-use redemption is the standard solution for the "buyer bought N tickets, only buyer is known to Fever" problem. The brief correctly flags abuse as the residual risk. At 100 players per night with founders on-site, the abuse surface is small. The technical gap is a cap.
- **Conditions:**
  1. Cap redemptions per invite at the ticket count Fever reported on the purchase. Enforce at the database level (unique constraint on redemption slot) in addition to application logic. Application-only enforcement races on concurrent redemption.
  2. Expire links at league-night start (not 30 days later). A stale link is an attack surface with no offsetting benefit.
  3. Rotate the signing secret per season or per year so old links cannot be reused indefinitely if one leaks.
- **Tradeoff:** Database-level cap adds a uniqueness constraint and a small amount of join logic on redemption. The alternative (application-only) fails silently under concurrent redemption and is not worth the saved effort.

### D7. Group assignment algorithm

- **Verdict:** Validated with conditions
- **Reasoning:** At N=100 with group sizes 2-6, a greedy pairing with constraint honoring (partner requests, tee-time window, Course 1/Course 2 order) is correct. No constraint solver needed at MVP scale. The admin drag-to-adjust review before "Publish" is the right safety net for the cases a greedy solution handles poorly. Two gaps worth naming:
  1. **No fairness input.** `skill_level` exists on the player record but is not named as a pairing input in `Technology-Plan.md`. For MVP this is a deliberate scope cut and acceptable, but it will matter once skill distributions skew at the 3-venue phase.
  2. **"Group of 1" handling.** The brief flags this explicitly. For MVP with founders present, a coordinator-driven manual fix is acceptable; it does not scale to multiple venues running concurrently.
- **Conditions:**
  1. Keep `skill_level` on the player record and surface it in the admin drag-to-adjust view, even if the algorithm does not read it yet. This avoids a schema migration later.
  2. Log the input and output of every pairing run (inputs: registered player list + constraints; output: group assignments) so disputes or regressions can be replayed against the same algorithm version.
- **Tradeoff:** Surfacing skill level in the admin view is a UI-only change (a few hours). It defers the algorithmic fairness question until the data supports it, without costing a migration later.

### D8. Puttshack manual handoff (no API)

- **Verdict:** Validated
- **Reasoning:** The constraint is Puttshack's operational posture, not a PL architecture choice. No API change is available. Independent-roster mitigation for kiosk-down recovery is already covered in the brief. One low-cost robustness improvement worth considering but not required:
- **Optional enhancement:** In addition to the email delivery, post the roster as a shared read-only Google Sheet or signed URL to a PDF that Puttshack can reload on demand. Costs nothing to produce (same data, different channel) and removes the "email was missed" failure mode.
JS NOTE: Agree with the Optional enhancement

## 3. Cross-cutting Risks

Ranked by expected pain during the first 4-week season and the first 12 months. These are risks that span multiple decisions and are not already captured in `Risk-Mitigation-Plan.md`.

### R1. Realtime broadcast amplification plus standings write storm

Spans D1, D3, and the execution of D7. If standings are implemented as per-player row updates on the `standings` table and clients subscribe to raw changes, a 100-player night generates write and broadcast volume roughly an order of magnitude above the naive estimate of 200 score submits. At MVP scale this is uncomfortable; at the 3-venue phase it is a ceiling. The fix (trigger + materialized view + server-side debounce) is cheap to do now and expensive to retrofit once client code is shipped.

JS NOTE: I agree with the proposed fix. This needs to be added to Scope tracking.

### R2. Offline plus course-reset interaction lacks an architectural safety net

Spans D3, D4, and the Puttshack hard constraint in Section 5. The "queue and sync later" model assumes a sync window exists. Scoreboard reset between Course 1 and Course 2 shrinks that window to 5-10 minutes. The current mitigation is entirely operational (coordinator enforces capture). That works at one venue with founders present; it will not survive the 3-venue phase where founders cannot be everywhere. A forced-flush UI prompt before the "advance to Course 2" action is the minimal architectural safety net.

JS NOTE: I agree with A forced-flush UI prompt before the "advance to Course 2" action is the minimal architectural safety net. Add to Scope

### R3. Solo-developer operational surface area has no consolidated observability

Spans D2, D5, Risk Mitigation Plan Risk 1 (founder-proof tooling). Each integration has its own failure mode: Fever webhook, WeLevel sync, offline score queue, Realtime subscriptions, Supabase Auth. On league night the founder will need to know within seconds whether any of these is degraded. There is no consolidated view defined in the source docs. Recommend a single "league-night health" admin route surfacing 5 signals: last Fever webhook received at, count of unsynced scores in IndexedDB across connected sessions (approximated via heartbeat), Realtime connection count, last WeLevel push succeeded at, Supabase Auth reachable. This is a few hours of work and collapses the debugging blast radius from "check five dashboards" to "open one page."

JS NOTE: I agree with creating a "league-night health" admin route surfacing 5 signals: last Fever webhook received at, count of unsynced scores in IndexedDB across connected sessions (approximated via heartbeat), Realtime connection count, last WeLevel push succeeded at, Supabase Auth reachable. Add to Scope

### R4. Identity resolution across OAuth, Fever email, invite flow, and offline submit is specified in fragments, not as one model

Spans D2, D4, D5, D6. The source docs treat each path separately: OAuth email may not equal Fever purchase email (D5); invitees create their own accounts and join buyer's group (D6); offline scores may be submitted before profile completion (D4); admin must be distinguishable from player (D2). No single document states how a submitted score reaches the correct player record in every combination of these paths. This is a cheap document to write (one afternoon), and the absence of it is how duplicate player records and mis-attributed scores appear in production.

JS NOTE: I agree with creating this doc. Add to Scope.

### R5. Phase 2 readiness gaps are not flagged as known future work

Spans D3 and D7. At 3+ venues concurrently running with 150-200 players each, the Realtime connection footprint and the greedy pairing algorithm both need revisit. The source docs treat these as fine for MVP, which is correct, but do not flag them as explicit Phase 2 work items. Add both to a "post-MVP must-revisit" list in `Technology-Plan.md` so they are not surprises at the inflection.

JS NOTE: I agree to add both a "post-MVP must-revisit" list in `Technology-Plan.md

## 4. Questions Back to the Team

These are questions where additional information would change the assessment above. Distinct from the product questions in Section 10 of the brief.

1. **Standings update path.** Which is the implementation intent: (a) Postgres trigger recomputes a `standings` table on every `scores` insert, and clients subscribe to `standings`, or (b) Next.js API computes standings on submit and broadcasts via a server-side Realtime channel? `Technology-Plan.md` implies (a); the brief D3 implies (b). Answer changes the Realtime subscription design and the load profile.

JS Question: I need help understanding this. 

2. **Supabase tier at launch.** Is the plan to launch on free tier or Pro? If free tier, has the concurrent Realtime connection ceiling been confirmed against the 100-player target (and the common case of a player having the PWA open on two devices)? A late migration to Pro mid-season is avoidable.

JS NOTE: The current assumption is Free Tier, but it has not been tested/validated. We need to do this and/or justify the move to Pro Tier.

3. **Fever webhook retry policy.** What is Fever's documented retry behavior (backoff, max attempts, dead-letter or equivalent)? This determines whether the webhook handler's cold-start tolerance is 2 seconds or 30 seconds, and whether a staging table is a nice-to-have or required.

JS NOTE: We have a document from Fever Fever-API-Integration-Reference.md that is currently the known information. I need help identifying how to answer this question.

4. **Identity key for Fever-to-PL account join.** When OAuth email differs from Fever purchase email, what is the authoritative key: phone number (captured at profile completion), confirmed email, or an admin manual-merge step? This is load-bearing for D4, D5, and D6 and should be written down.

JS Question: What is the recommendation/best practice?

5. **Load test plan beyond the current target.** Risk Mitigation Plan Risk 2 cites a 12-concurrent-submission load test. The MVP target is 100 players on a single night. What is the plan to validate the real target, at least once, before Week 1 of Season 1?

JS Question: Please propose an approach to test this for 100 players on a league night.

6. **Invite link redemption cap.** Is the per-invite cap specified, and where is it enforced (database constraint, application logic, or both)? This is the single most important detail for D6 robustness.

JS Question: Please propose the best way to address this.
