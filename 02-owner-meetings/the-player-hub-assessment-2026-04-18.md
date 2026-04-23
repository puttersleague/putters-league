# The Player Hub — Slide-by-Slide Assessment

**Date:** 2026-04-18 (Session 26b)
**Deck:** `02-owner-meetings/the-player-hub.pptx` (20 slides)
**Purpose:** Surface what needs updating before today's Amanda + Bryan meeting in light of Session 26 Phase 0 decisions.
**Mode:** Assessment only — no edits made to the deck.

---

## TL;DR

One slide is factually wrong as written (Slide 6 — identity model). One slide has a contradictory number versus the rest of the deck (Slide 20 — polling cadence). Three slides are thin on context that will come up in conversation and may need spoken augmentation (Slides 7, 10, 17). Everything else holds up.

**Must-fix before showing the deck:** Slide 6.
**Should-fix for internal consistency:** Slide 20.
**Consider verbal add:** Slides 7, 10, 17.

---

## Slide-by-Slide

### Slide 1 — Title ("The Player Hub")
No change. Copy is correct.

### Slide 2 — The Hub ("One login for League Players")
No change. "No app store. No duplicate accounts. Every SMS and email lands here." still reads cleanly.

### Slide 3 — The Ecosystem ("The Hub is the center")
No change. Four-partner ecosystem diagram still correct.

### Slide 4 — System of Record ("How the systems fit")
**Holds.** "Purchase and attendee data flows in via Reporting API polling every 30–60 minutes" matches the Phase 0 polling-permanent decision. GHL is correctly framed as distribution channel, not system of record. No on-slide update required. Verbal nuance worth carrying: PL now uses the official GHL TypeScript SDK and `ContactDndUpdate` webhooks for bounce/unsubscribe — not visible on this slide but relevant if Amanda/Bryan probe on vendor lock-in.

### Slide 5 — Surface Area ("Two websites, two purposes")
No change.

### Slide 6 — Q1 · Registration Data ("Fever registration into the PL DB") — **MUST-FIX**
**Issue:** Step 4 reads:
> "R4 identity resolve — Phone is primary. Email is secondary. Admin manual-merge is the fallback."

**This is now inverted.** Session 26 Phase 0 decision: **email is the primary authoritative key, phone is the tier-2 tiebreaker, name + creation-timestamp is tier-3, admin merge is the final fallback.** See `Product-Summary.md` FR-22 and `Technology-Plan.md` §4 R4 for the updated 3-tier model.

**Suggested rewrite in place:**
> "R4 identity resolve — Email is primary. Phone is the tier-2 tiebreaker (required at profile creation). Admin manual-merge is the fallback."

**Also worth confirming on this slide:**
- "Fever API poll 30–60 min" — still correct (matches Phase 0 polling-permanent decision).
- "fever_staging" — still correct (this is the staging table now populated via the `upsert_fever_staging` Postgres function).
- "Rows reconcile with idempotency keys. Duplicates and retries converge." — still correct.
- "Open Question: Fever API delivery — live at contract signing, or delivered on a defined deadline?" — still the live ask for Amanda/Bryan.

### Slide 7 — Player Experience · Registration in four steps
**Holds with a caveat.** Step 3 reads:
> "Sign in and complete profile — Name, phone, skill level, partner preference."

This is correct but understates. Phase 0 locked in **phone REQUIRED at profile creation on every creation path — Hub onboarding, invite registration, walk-up, and admin Create Player.** No "phone pending" state. Profile Edit rejects attempts to clear phone.

**Verbal add:** "Phone is mandatory — the form won't submit without it. That guarantees the R4 tier-2 tiebreaker works for every player."

### Slide 8 — Q2 · Pairings
No change on content. Minor layout critique: the 6-step algorithm list and the 3 open-question pairs interleave awkwardly in text extraction — worth eyeballing the rendered slide before the meeting to confirm visual hierarchy still reads clearly. Open questions on group composition and assignment timing are still live.

### Slide 9 — Player Experience · League night, seven stops
No change. "Scoreboard resets between courses. Hub blocks course 2 until course 1 submits." correctly reflects R2 forced-flush.

### Slide 10 — Q3 · Score Loop
**Holds on-slide, suggest verbal augment.** The dispute-queue mock shows "ACCEPT ORIGINAL / OVERRIDE" buttons, which is the right user-facing framing. What's NOT on the slide is the Phase 0 soft-status data contract:

- `scores.score_status` enum: `valid | pending_verification | disputed | disputed_overridden`.
- Override is a soft-status action: original row UPDATEd to `disputed_overridden`; replacement row INSERTed with `supersedes` FK pointing at the overridden row.
- **Never DELETE from `scores`.** Clients subscribe to INSERT and UPDATE on `scores`, never DELETE (Supabase Realtime cannot filter DELETE events).

This is deliberately not on the slide (too technical for an owner-level deck) but is worth having loaded if Amanda/Bryan ask "what happens to the wrong score." Short verbal answer: "The wrong score stays in the database flagged as overridden, and the corrected score is inserted alongside it with a pointer back. We keep the full audit trail. Players only ever see the current score on the leaderboard."

### Slide 11 — Player Experience · Between sessions
No change.

### Slide 12 — Q4 · Support across lifecycle
No change. 14-touch cadence (before / during / after) still correct.

### Slide 13 — The Stack · Five rows
No change on-slide. Verbal nuance if asked: the Supabase row now carries SSR conventions (`createBrowserClient` / `createServerClient` + `getClaims()`, RLS predicates wrapping `auth.uid()` as `(select auth.uid())`) and the WL row carries the official GHL TypeScript SDK. Neither belongs on the slide.

### Slide 14 — Admin · Pre-season · Three jobs
No change.

### Slide 15 — Admin · League night · Five on-site, one remote
No change. "Monitor MVP health — single-pane admin route, readable in under 30 seconds" still maps to PL-091-admin.

### Slide 16 — Decisions Needed · Open questions
**Holds.** Four open questions still live: (1) Fever API delivery timeline, (2) group composition, (3) registration cutoff + walk-ups, (4) group assignment timing. PL recommendations unchanged.

### Slide 17 — Build Scope · The work items
**Holds with a caveat.** Items 1–12 are all still in scope. Item 02 "Auth providers — Google · Apple · Facebook OAuth" is correct at this abstraction level but hides the Phase 0 footnotes:

- Apple Sign-In `.p8` private key requires a **6-month rotation runbook** (operational commitment).
- Google One-Tap ships with the **FedCM flag** enabled.
- Facebook App Review remains a pending risk (G-S-2 in Risk-Mitigation).

Item 10 "GHL sync pipeline — Contacts out. Bounce + unsubscribe back." is correct; the Phase 0 upgrade (official GHL TypeScript SDK + `ContactDndUpdate` webhook + `AppInstall`/`AppUninstall` lifecycle via `oauth_tokens` keyed on `location_id`) lives inside this item and doesn't need to be surfaced on-slide.

**Verbal readiness:** If Amanda/Bryan ask "are we locked in to these vendors," the honest answer is now richer: the GHL SDK is officially supported by their team, Supabase is standard Postgres + exportable, and the oauth_tokens table gives us a clean re-install path if we switch GHL accounts.

### Slide 18 — What this sets up
No change. Four post-MVP paths (native app, Stripe direct re-enroll, multi-venue, player ratings) all still valid.

### Slide 19 — Appendix (title card)
No change.

### Slide 20 — Architecture · Six systems, one brain — **SHOULD-FIX**
**Issue:** The "Background Jobs" tile reads:
> "Vercel Cron · Fever poll · reminder dispatch · roster sync"

and the edge label below it reads:
> "↑ 5-MIN POLLING"

**This contradicts Slide 6**, which correctly says "Fever API poll 30–60 min." Phase 0 confirmed 30–60 min polling (permanent for MVP). 5-min polling would exceed Fever's rate-limit comfort zone and isn't what we've architected.

**Suggested rewrite in place:**
> "↑ 30–60 MIN POLLING"

(Or drop the numeric cadence entirely on the appendix slide and rely on Slide 6 for the number.)

---

## Summary Table

| Slide | Status | Action |
|---|---|---|
| 1 | Holds | None |
| 2 | Holds | None |
| 3 | Holds | None |
| 4 | Holds | None |
| 5 | Holds | None |
| **6** | **Wrong** | **Must-fix: flip "Phone is primary. Email is secondary" to "Email is primary. Phone is tier-2 tiebreaker."** |
| 7 | Holds | Verbal add: phone mandatory at submit, no "phone pending." |
| 8 | Holds | Eyeball the rendered layout; numbered lists interleave awkwardly in text view. |
| 9 | Holds | None |
| 10 | Holds | Verbal answer ready for "what happens to the wrong score" (soft-status contract). |
| 11 | Holds | None |
| 12 | Holds | None |
| 13 | Holds | None |
| 14 | Holds | None |
| 15 | Holds | None |
| 16 | Holds | None |
| 17 | Holds | Verbal readiness on Apple `.p8` rotation, Google FedCM, Facebook App Review, GHL SDK. |
| 18 | Holds | None |
| 19 | Holds | None |
| **20** | **Contradicts** | **Should-fix: change "5-MIN POLLING" to "30–60 MIN POLLING" to match Slide 6.** |

---

## Notes for the meeting

- The deck's four open-question slides (Q1 Fever API timeline, Q2 pairings, Q3 score loop, Q4 support lifecycle) plus Slide 16's decisions-needed grid are all still the live asks. Phase 0 didn't close any of them — it closed implementation-level decisions that sat underneath them.
- If Amanda/Bryan ask why phone moved from primary to secondary in the identity model, short answer: email is what every upstream system (Fever, OAuth, invite links) already carries, so anchoring on email removes a tier of reconciliation. Phone is still mandatory at profile creation, so we keep 100% phone coverage for SMS — we just don't key the identity graph on it.
