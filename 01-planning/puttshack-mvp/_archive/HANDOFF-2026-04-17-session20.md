# Archived Handoff

**Archived:** 2026-04-20 (superseded by Session 29 handoff to Claude Code)
**Original location:** `.claude/HANDOFF.md`

---

# Mode Handoff

**From:** Claude Code (Session 20)
**To:** Cowork
**Project:** Putters League - Puttshack MVP
**Generated:** 2026-04-17
**Status:** active (at time of archive)

## Scope

All work is under `01-planning/puttshack-mvp/`. Do not touch `_archive/` subfolders or `v1-original/`.

## What just shipped (Session 20)

Two new stakeholder-facing summary docs sit above the detailed planning material so a non-engineer can orient in under two minutes.

- `solution-summary.md` - technical version, 488 words, six sections, mentions Next.js / Supabase / Realtime / RLS by name.
- `solution-summary-concept.md` - concept version, 499 words, same six-section shape, plain-language equivalents for every technical term. Josh made inline edits after the initial write (see items 3 and 4 below).

Both drew primarily from:
- `architecture-review-findings.md` (architect review + Josh's inline JS NOTE / JS Question annotations).
- `architecture-review-synthesis.md` (timeline, sequencing, and Josh's dispositions in §5).
- `technical-architect-review.md` (the brief).
- `hub-approach-summary.md` (product intent).

## Why you (Cowork) are getting a handoff

Five supporting-doc updates surfaced during this session. Each is document work - the right tool is Cowork, not Code.

**Source clarification.** Josh's annotated decisions live inline as `JS NOTE:` / `JS Question:` blocks in `architecture-review-findings.md` (one block under each D1-D8, R1-R5, and Section 4 question). The synthesis doc then rolls those dispositions into §5. Treat the findings file as the decisions file; no separate "decisions.md" exists or needs to be created.

---

### 1. Propagate the eight new scope items into `scope-tracker.html`

Per `architecture-review-synthesis.md` §5.1, these need scope-tracker line items:

1. R1 - Trigger + materialized `standings` view + server-side debounce.
2. R2 - Forced-flush UI prompt before "advance to Course 2."
3. R3 - League-night health admin route (5 signals: last Fever ingest, unsynced score count, Realtime connection count, last WeLevel push, Supabase Auth reachability).
4. R4 - One-page identity-resolution doc (written before D4/D5/D6 code).
5. R5 - Post-MVP must-revisit list appended to `Technology-Plan.md` (item 3 below).
6. D2 conditions - RLS + Next.js middleware + CI test on every admin API route.
7. D8 enhancement - Roster as shared Google Sheet or signed PDF URL in addition to email.
8. Supabase Pro migration (contingent) - scope the effort and the ~$25/month subscription as a contingent item triggered by either a failed load test or the second venue going live.

### 2. Append the post-MVP must-revisit list to `Technology-Plan.md`

Per R5. Two items only:
- **Realtime connection scaling at 3+ concurrent venues** (D3 broadcast amplification at multi-venue scale).
- **Pairing algorithm fairness** (D7 - surface `skill_level` as an input once skill distributions skew).

Add a short preamble explaining this list exists so the inflection isn't a surprise.

### 3. Resolve Josh's inline edits to `solution-summary-concept.md`

Josh made three edits post-write that need reconciliation:

- **"(via email?)" on the Puttshack roster handoff bullet.** PROJECT-NOTES has this decision as confirmed: "Email. Puttshack has verbally confirmed this satisfies their registration requirements." (Amanda meeting, Apr 13.) Remove the question mark and state "via email" as decided. If Josh wants a renewed confirmation from Puttshack in writing, that's a separate to-do - add it to the Open Questions one-pager (item 4).
- **Growth wording tension.** Concept doc now says "designed to grow to a handful of Venues/Nights before migrating to Native Apps." Technical doc still says "designed to carry forward to 3+ venues and 200 locations without a rewrite." These tell different stories. Both are defensible but stakeholders shouldn't see two different trajectories in two versions of the same summary. Propose either: (a) both say "3+ venues and 200 locations over 36 months; native iOS/Android planned at the multi-venue inflection" or (b) both defer the 200-locations claim to the scale section and lead with "designed to grow to a handful of venues and nights before the native-app transition." Josh picks.
- **"The Putters League Database" label.** Concept doc now names the database. Technical doc uses "PL Database." Align on one term - recommend "the Putters League Database" in the concept version and "PL Database" in the technical version (each consistent with its audience). No change needed if this is already the state.

### 4. Draft the "Open Questions to review with Amanda and Bryan" one-pager

Josh added this as the first "What's next" bullet in the concept summary, so a deliverable is now expected. Build it by pulling from:
- The four open PL Leadership questions in `hub-approach-summary.md` (Fever API timeline, group composition, registration cutoff + walk-up policy, group assignment timing).
- The synthesis §3 classifications of how each question interacts with the architecture findings.
- The single largest open Fever question: polling vs webhook vs CSV (synthesis §5.2 Q3) - this belongs on the owner list, not just the technical list.
- Whether to reconfirm the Puttshack email-roster handoff in writing (see item 3 above).

Format: one page, each question gets "The question / What Amanda and Bryan need to decide / Recommended default." Non-technical language. Keep it scannable.

### 5. Flag the Fever webhook ask in `Fever-API-Integration-Reference.md`

Section 2 already lists "No webhook documentation" as a confirmed gap. Add a short note under Tier 2 questions (or wherever the reference doc groups contract-negotiation asks) calling out that whether Fever can grant webhook push access as an upgrade is an explicit Amanda-to-Fever ask during contract negotiation, with polling the Reporting API as the accepted default if the answer is no.

---

## Source docs to read first

In this order:
1. `01-planning/puttshack-mvp/architecture-review-findings.md` - architect review with Josh's inline dispositions.
2. `01-planning/puttshack-mvp/architecture-review-synthesis.md` - decisions, scope additions, open items, recommended answers.
3. `01-planning/puttshack-mvp/solution-summary.md` and `solution-summary-concept.md` - what just shipped, for tone alignment on item 5.
4. `01-planning/puttshack-mvp/hub-approach-summary.md` - source for the four PL Leadership questions on item 5.
5. `01-planning/puttshack-mvp/Fever-API-Integration-Reference.md` - Section 2 for the webhook gap, and the Tier 2 questions list for item 6.
6. `docs/PROJECT-NOTES.md` Session 20 entry - full session context.

## Active decisions worth re-reading

- Fever does not publicly offer webhooks. Polling the Reporting API is the default integration plan; CSV stays a runbook only; webhook push is an ask during contract negotiation.
- Supabase Free at launch, load-test first, Pro before the second venue (or sooner if the test fails). Pre-authorize the $25/month.
- Standings path is Option A: Postgres trigger writes a `standings` table; clients subscribe to `standings`, not to raw `scores`.
- Identity resolution R4 doc is written before D4/D5/D6 code. Phone is the primary identity anchor at profile completion; Fever email is the handshake field only.
- Invite redemption uses an `invite_slots` table with atomic row-level redemption and a unique `(invite_token, slot_number)` constraint.

## What NOT to touch

- `solution-summary.md` and `solution-summary-concept.md` are fine as-is for stakeholder distribution, pending Josh's call on item 4's growth-wording tension. Do not rewrite them - just reconcile the one inconsistency.
- `hub-approach-summary.md` remains the product-intent source of truth. Do not rewrite.
- MEMORY.md - no new entries from this session.

## Success criteria

Cowork session is done when:
- `scope-tracker.html` shows the eight new items.
- `Technology-Plan.md` has the post-MVP must-revisit list.
- `solution-summary-concept.md` has the "(via email?)" query resolved and its growth bullet reconciled with the technical version.
- "Open Questions for Amanda and Bryan" one-pager is drafted and in the planning folder.
- `Fever-API-Integration-Reference.md` flags the webhook ask as a contract-negotiation item.
