# PL-MVP Architecture Review Synthesis

**For:** Amanda (owner), Josh (PM)
**Date:** April 17, 2026 (updated to reflect JS Notes and JS Questions in `architecture-review-findings.md`)
**Source:** `architecture-review-findings.md` (external architect review) and `technical-architect-review.md` (the brief). This document is a decision companion, not a technical reread. Findings are referenced by their D# (decisions) and R# (risks) in the source doc.

---

## 1. The Bottom Line

Yes, the team can start the 12-14 week PL-MVP build now. The architect's verdict is "Build with conditions" and none of the 8 key decisions require a redesign. Josh has confirmed the architect's recommended scope additions (see Section 5.1): the Realtime fix (R1), forced-flush UI for Course 1/Course 2 transition (R2), a league-night health admin route (R3), the identity-resolution doc (R4), the Phase 2 must-revisit list (R5), and the D8 roster-redundancy enhancement. Seven open items remain where Josh asked for proposals or plain-language explanations; Section 5.2 addresses each one with a recommended answer.

One discovery from reading `Fever-API-Integration-Reference.md`: Fever does not publicly expose webhook endpoints. The architect's D5 assumed webhook delivery, but PL's own research says the realistic MVP path is either polling the Reporting API on a short interval or CSV import. This is a material tension that needs resolving with Fever during contract negotiation. Section 5.2 Q3 treats this as the single largest open technical dependency.

---

## 2. Impact on the MVP Timeline

### Findings that add build time

| Finding | Added effort | Why it is non-negotiable |
|---|---|---|
| D3. Standings via trigger + materialized view + server-side debounce | ~1 day | The "subscribe to raw scores" shortcut works at 100 players and breaks at 3-venue scale. Retrofitting after clients ship costs two migrations instead of one. |
| D4. Offline design (idempotency key, re-auth path, forced-flush before Course 2) | ~0.5 day design + small implementation delta | Duplicate writes on flaky Wi-Fi, and lost Course 1 scores after the scoreboard resets, are the single-most-likely live-night failure modes. |
| D5. Fever webhook resilience (ack-200-first, staging table, CSV as runbook not code path) | Small net add | Vercel cold starts can amplify Fever retries. Staging table makes replay cheap. CSV-as-script saves ongoing maintenance. |
| D6. Invite-link cap at DB level + expiry at league-night start + signing-secret rotation | Hours | Application-only enforcement races on concurrent redemption. |
| R3. League-night health admin route (5 signals on one page) | Few hours | Highest-leverage ops mitigation for a solo developer. Collapses "check five dashboards" into one. |
| R4. Identity-resolution doc | One afternoon, zero code | The single substrate under D4, D5, and D6. Writing it once prevents it being mis-specified three times. |

**Total:** roughly 2-3 developer-days added to the ~10-13 day build estimate in `hub-approach-summary.md`. The 12-14 week wall-clock window absorbs this without stretching, provided the design work happens in Week 1.

### Now in scope (per Josh's confirmations)

Each of these needs a line item in `scope-tracker.xlsx`:

1. **R1.** Trigger + materialized `standings` view + server-side debounce (Supabase Realtime write path).
2. **R2.** Forced-flush UI prompt before "advance to Course 2" action.
3. **R3.** League-night health admin route with 5 signals (last Fever ingest, unsynced score count, Realtime connection count, last WeLevel push, Supabase Auth reachability).
4. **R4.** Identity-resolution doc (one page, before D4/D5/D6 code).
5. **R5.** Post-MVP must-revisit list appended to `Technology-Plan.md`.
6. **D8 enhancement.** Roster as shared read-only Google Sheet or signed PDF URL in addition to email.
7. **D2 conditions.** Admin RLS + Next.js middleware + CI test that fails the build when a non-admin session hits an admin route.
8. **Supabase Pro migration (contingent).** Scope the Pro-tier migration effort and ~$25/month subscription as a contingent line item. Trigger for execution: load test (Q5) reveals Free-tier ceiling is insufficient, or the second venue goes live. See Section 5.2 Q2.


### Findings that can be deferred without real risk

- **R5 Phase 2 readiness gaps.** Skill-level input to the pairing algorithm, and Realtime connection scaling for 3+ concurrent venues. Correct to defer. Must be logged as known Phase 2 work in `Technology-Plan.md` so they are not surprises at the inflection point.
- **D8 optional enhancement.** Roster as a shared Google Sheet or signed PDF URL alongside email. Useful, not required.
- **D7 skill-level surfacing in the admin drag-to-adjust view.** Small (a few hours), worth doing now to avoid a later schema migration, but does not block MVP.

### Sequencing changes worth making

1. **R4 identity-resolution doc first, before any D4/D5/D6 code.** Those three decisions share one identity substrate. Getting it wrong in one of them is what creates duplicate player records in production.
2. **Decide the D3 subscription target before writing any client subscription code.** Is the client subscribing to a `standings` table updated by a Postgres trigger, or to raw `scores` inserts? The review flags that `Technology-Plan.md` and the brief imply different answers. Pick one.
3. **Run a 100-player load test at least once before Week 1 of Season 1.** The current 12-concurrent-submission test in the Risk Mitigation Plan does not cover the real target. This is inexpensive and blocks a whole class of "found out on league night" failures.

---

## 3. Impact on the Open Owner Questions (Section 10 of the Brief)

Four questions in Section 10. One is constrained by the architecture findings. The other three are not.

### Q1. Fever API delivery timeline (live at signing vs. contractual deadline)

**Classification: Don't affect it.** Still a contract and business call.

The findings reinforce the direction you already have: API is the durable path, CSV stays a runbook (D5 condition). This strengthens the case for a contractual deadline rather than accepting an indefinite CSV bridge. Nothing in the architecture review changes the decision itself.

### Q2. Group composition (two-person groups vs. larger groups up to 6)

**Classification: Don't affect it.** The D7 greedy pairing algorithm handles either without redesign.

Minor note: larger groups slightly reduce the "group of 1" edge-case surface (fewer groups to balance). Not a decisive input.

### Q3. Registration cutoff and walk-up policy

**Classification: Constrain the answer.**

Walk-ups are where the architecture review puts pressure. The invite link flow (D6) recommends expiring links at league-night start. The identity model (R4) is load-bearing and fragile at onboarding boundaries. Same-day walk-ups introduce a live account-creation path concurrent with league-night operations, which is exactly where identity drift shows up in production.

**Recommendation:** Hold to the existing default of "hard close 24 hours before, allow walk-ups into open slots on the night," with one addition. Build a distinct walk-up intake (not a route through the marketing site). This also addresses the Medium risk in Section 9.4 of the brief: the current "walk-up QR routes to `puttersleague.com`" path was already flagged as a likely onboarding dropoff.

### Q4. Group assignment timing (48 hours vs. 24 hours)

**Classification: Don't affect it** directly.

The recommended split (tee times at 48h, group assignments at 24h) stays workable. The architecture review does not push against it.

---

## 4. Team and Execution Implications

### Skills the build plan should confirm

These are not hiring signals. They are "spend time on this before Week 1" signals for the solo developer. If any are unfamiliar, budget a learning pass into the design week:

- Postgres triggers and materialized views. Required by D3.
- Row-Level Security policies plus CI-level tests that fail the build when a non-admin session hits an admin route. Required by the D2 conditions.
- PWA service worker and IndexedDB patterns with a clearly specified idempotency key and re-auth path. Required by D4.
- Webhook idempotency and staging-table replay. Required by D5.

All of these sit within a senior solo-developer scope. The review is not implying you need more hands; it is implying you need design-week time on these specific topics.

### Where operational complexity lands post-launch

- **On Amanda and Bryan physically.** On-site coordinator, score-capture enforcement between Course 1 and Course 2, walk-up handling. Already decided and documented.
- **On the solo developer during league-night debugging.** Five integrations with five failure modes: Fever webhook, WeLevel sync, offline score queue, Realtime subscriptions, Supabase Auth. R3 (the league-night health admin route) is the single highest-leverage mitigation in the review. It must ship with MVP, not after.
- **On the Phase 2 transition.** When the 3-venue phase begins, D3 (Realtime amplification) and D7 (pairing fairness and "group of 1" at multi-venue scale) both need revisit. Amanda and Bryan cannot be at three venues on the same night. The coordinator model does not scale. 2027 concern, not 2026, but the owner should know it is coming.

### What the owner should know before signing off on the build

1. **Supabase Free for launch, Pro decision deferred until after the load test.** Launch on Free. Before Week 1, run the Q5 load test against a staging Free-tier project to validate the 100-player + multi-device ceiling. If Free passes, launch Free. If Free fails, migrate to Pro before Week 1. Scope the Pro migration work and ~$25/month subscription as a contingent line item regardless, because the second venue will require Pro.
2. **Four design decisions and one cross-cutting doc must be written before they are coded.** D3, D4, D5, D6, and R4. A half-day to a day each. Not engineering heroics. The review names exactly what needs to be decided for each.
3. **Fever contract remains the largest external dependency.** If signing slips, the CSV runbook must already be written and tested, not "to be built if needed." Consistent with the existing contract-requirement stance.
4. **Phase 2 readiness is at risk from two implementation shortcuts, not from the stack.** Take them (raw-scores subscription at D3, no fairness inputs at D7) and you pay a retrofit cost at the 3-venue inflection. Do them right now and you don't.
5. **The MVP still depends on founders being on-site.** The tech does not replace the on-site coordinator; it supports one.

### A tension worth naming and how to resolve it

The review (D5) prefers keeping CSV import as a script + runbook rather than a maintained live code path, to minimize the solo developer's maintenance surface. The Risk Mitigation Plan scopes a 4-6 hour WeLevel/Stripe fallback, which implies more always-on robustness. Both can be true; they point in slightly different directions.

**Resolution:** Treat CSV import as a tested runbook with a one-command script. Do not promote it to a live code path unless the webhook is proven unreliable in production. This matches the review's tradeoff analysis and is consistent with founders being physically on-site during the MVP. If Fever's webhook holds up through Season 1, the runbook stays dormant. If it does not, promoting the runbook to a live code path is cheap and deliberate at that point.

---

## 5. Owner Input and Open Questions

This section captures Josh's JS Notes and JS Questions from `architecture-review-findings.md`.

### 5.1 Confirmed and added to scope

| Ref | Item | Josh's disposition |
|---|---|---|
| D1 | Launch Supabase Free. Pro migration decision deferred until after the Q5 load test. Scope Pro effort and ~$25/month subscription as a contingent line item. | Confirmed |
| D2 | RLS + Next.js middleware + CI test on every admin API route. | Confirmed |
| D8 | Optional enhancement: roster as shared Google Sheet or signed PDF URL alongside email. | Confirmed |
| R1 | Trigger + materialized `standings` view + server-side debounce. | Confirmed, add to scope tracker |
| R2 | Forced-flush UI prompt before "advance to Course 2." | Confirmed, add to scope tracker |
| R3 | League-night health admin route with 5 signals. | Confirmed, add to scope tracker |
| R4 | One-page identity-resolution doc (written before D4/D5/D6 code). | Confirmed, add to scope tracker |
| R5 | Post-MVP must-revisit list appended to `Technology-Plan.md`. | Confirmed |

### 5.2 Open items with proposed answers

Each item below is a question Josh raised. Each carries a recommended answer and the implication of accepting it.

#### D3 Tradeoff (plain-language)

**Question:** Josh needs a non-technical read on the D3 tradeoff and whether it is worth the cost.

**Recommendation:** Yes, do it. Here is the plain-language version:

- **Option A (recommended, ~1 day extra build).** Every time a score is submitted, the database quietly updates a single "scoreboard" table. Every player's phone is subscribed to that scoreboard. When it changes, the phone just redraws. One update per score, one broadcast, everyone sees the same thing.
- **Option B (the shortcut, avoided).** Every phone is subscribed to the raw firehose of score submissions. Each phone rebuilds its own scoreboard every time any score comes in. Faster to build by half a day. But the phones do duplicative work, the network carries more traffic, and at 3 venues running the same night, the broadcast volume spikes by an order of magnitude.

The 1-day investment buys us: less traffic at MVP, a design that carries forward to 3 venues without a rewrite, and easier debugging because "what changed" is one table not many. Recommend proceeding with Option A.

JS NOTE: Agreed

#### Q1 Standings update path

**Question:** Architect noted the brief and `Technology-Plan.md` imply two different paths. Josh needs help understanding.

**Recommendation:** Pick Option A (Postgres trigger writes to a `standings` table; clients subscribe to `standings`, not to raw `scores`). This matches the answer above. It is the version the `Technology-Plan.md` already implies, so choose it as the canonical path and update the brief's D3 wording to match. One-line decision, prevents a downstream design drift.

JS NOTE: Agreed

#### Q2 Supabase tier validation

**Question:** Free Tier is the working assumption but has not been tested. How do we validate it, or justify moving to Pro?

**Decision (Josh, April 17, 2026):** Path A. Defer the Pro decision until after the load test.

**Path A plan:**

1. Before Week 1 of Season 1, run the Q5 load test against a dedicated staging Supabase project on the Free tier.
2. Pass criteria: 100 concurrent Realtime subscribers stable for 90 minutes, broadcast latency under 3 seconds per the Section 7 NFR, no dropped connections under score-insert load. Stretch: 200 subscribers (multi-device headroom).
3. **If Free passes:** launch Free. Re-test before the second venue goes live, which is the next expected ceiling pressure point.
4. **If Free fails:** migrate the staging project to Pro, re-run the test, and launch on Pro. Pre-authorize the $25/month cost now so the migration is not blocked on approval.
5. Regardless of outcome, Pro is required before the second venue. Scope the migration work as a contingent line item.

**Why this is the right call:** The load test has to happen either way (Q5 independently matters), so Path A folds two decisions into one. The risk is low because the decision point is before Week 1, not mid-season. Pre-authorizing the Pro cost removes the only scenario where Path A is worse than Path B: a failed load test with no fallback budget.

JS NOTE: Agreed

#### Q3 Fever webhook retry policy (and a larger tension)

**Question:** What is Fever's retry behavior? Josh pointed to `Fever-API-Integration-Reference.md` as the source document.

**Finding from that document:** Fever does not publicly expose webhooks. `Fever-API-Integration-Reference.md` Section 2 explicitly lists "No webhook documentation" as a confirmed gap. The AsyncAPI specs portal hints that event-driven capability exists internally, but partners do not have access. The only documented partner integration is the Reporting API (OAuth 2.0, polling) or CSV export from FeverZone.

**The larger tension the architect review did not surface:** The architect's D5 section assumed a webhook-push model. PL's own research says that is not what Fever actually offers. If the MVP integration is polling the Reporting API every 30-60 minutes, D5's cold-start + retry-storm analysis does not apply in the same way. The staging-table pattern still applies (replay is always cheap insurance), but the cold-start urgency drops significantly.

**Recommendation:**

1. **Treat "webhook vs. polling vs. CSV" as the single largest open Fever technical question.** Amanda should raise Tier 2 Q10 from `Fever-API-Integration-Reference.md` ("Does Fever support push notifications on purchase events?") explicitly in the contract conversation. The answer rewrites D5.
2. **Plan for polling as the default.** Next.js scheduled function (or Vercel cron) hitting the Reporting API every 30-60 minutes. Idempotency on Fever transaction ID. Staging table for replay. This is consistent with `Fever-API-Integration-Reference.md` Section 3.
3. **Keep the CSV import as a runbook only.** Only used if Reporting API credentials are delayed. Not a maintained live code path.
4. **If Fever confirms webhook access during negotiation, switch to webhook + staging table and keep polling as fallback.**

**What does not change regardless of the mode:** staging table, idempotency key on Fever transaction ID, ack-fast design. These are cheap insurance under any delivery mode.

#### Q4 Identity key best practice

**Question:** When OAuth email differs from Fever purchase email, what is the authoritative key?

**Recommendation:** Three-layer model, written into the R4 identity doc:

1. **Primary authoritative key: phone number** (captured in the PL profile after OAuth sign-in, mandatory on both registration paths per PROJECT-NOTES). Reasons: carriers enforce uniqueness per person; email services do not; OAuth emails are frequently unused aliases (Facebook's `@facebook.com`, inactive Google inboxes); SMS flows already depend on phone; the player actively typed it, so they own it.
2. **Secondary key: confirmed email** (the one the player re-enters in their profile, not the Fever-reported OAuth email). Use as a tiebreaker and for email delivery only.
3. **Fallback: admin manual-merge tool** in the admin dashboard for edge cases. A few hours of build; use for unavoidable duplicates that surface in the dispute queue.

Fever's purchase email remains the initial handshake field, but phone takes over as the identity anchor at profile completion. This is what the R4 document should state.

#### Q5 Load test approach

**Question:** Propose an approach to validate the 100-player target before Week 1.

**Recommendation:**

- **Tool:** k6 (JavaScript, open source, solid WebSocket support for Supabase Realtime). Alternative: Artillery.
- **Scenario (minimum):** 100 simulated PWA sessions each holding a Supabase Realtime subscription for 90 minutes. Inject ~200 score inserts into the `scores` table over that window via the same API the real PWA uses.
- **Scenario (headroom):** Re-run at 200 subscribers to cover the "player with two devices" case.
- **Measures:** connection stability, time from insert to broadcast arrival, broadcast reach (did every subscriber receive the update).
- **Environment:** a dedicated staging Supabase project on the tier under evaluation (Free for Path A above, Pro for Path B). Do not test against prod.
- **Effort:** ~0.5 day to script, ~0.5 day to run and analyze. Run once before Week 1 of Season 1; re-run if the Supabase tier changes.

#### Q6 Invite link redemption cap

**Question:** Propose the best way to enforce the per-invite cap.

**Recommendation:** `invite_slots` table pattern with atomic row-level redemption.

- **Schema sketch:**
  - `invite_slots` table. Columns: `slot_id` (PK), `invite_token` (indexed), `slot_number` (1 to N), `redeemed_by_player_id` (nullable), `redeemed_at` (nullable).
  - Unique constraint on (`invite_token`, `slot_number`).
  - Populated at purchase: for an N-ticket purchase, insert N rows with `slot_number` 1 through N and `redeemed_by_player_id` NULL.
- **Redemption flow (atomic):**
  - `UPDATE invite_slots SET redeemed_by_player_id = :player, redeemed_at = now() WHERE invite_token = :token AND redeemed_by_player_id IS NULL LIMIT 1 RETURNING slot_number`.
  - If zero rows returned, the cap is reached. Show "this invite is full" in the UI.
  - If a row is returned, the invitee is now attached to that slot.
- **Why this works:** the UPDATE is atomic at the row level. Two invitees redeeming at the same moment cannot both claim the last slot. No application-level race condition.
- **Combined with D6 conditions:** expire links at league-night start and rotate the signing secret per season. This addresses the full D6 condition set.

---

*Putters League - Architecture Review Synthesis - April 17, 2026*
