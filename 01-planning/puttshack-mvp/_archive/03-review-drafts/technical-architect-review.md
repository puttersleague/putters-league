# Technical Architect Review Brief

**Putters League Puttshack MVP**
**Prepared:** April 16, 2026
**For:** External technical architect (third-party reviewer)
**Prepared by:** Josh Searcy, Putters League
**Status:** Draft for review. Pre-development. Target MVP build window: ~10-13 developer-days.

---

## 1. Purpose of This Review

Putters League has an approved MVP plan and is about to begin development. Before writing code, we want an independent technical architect to validate the approach and identify risks or flaws.

Specifically, we want you to:

1. **Stress-test the architecture.** Is the Next.js on Vercel + Supabase + WeLevel stack appropriate for this workload and operating profile? Are there simpler, more robust, or cheaper alternatives we should consider?
2. **Identify hidden risks.** What can go wrong in production that isn't obvious from the plan? What are the failure modes during a live league night with 100 players on venue Wi-Fi?
3. **Pressure-test the integrations.** Fever API (enrollment), WeLevel (email/SMS and marketing site), Puttshack (manual roster email, no API). Are the handoffs resilient?
4. **Validate the data model and scale assumptions.** MVP is one venue, 100 players, weekly league nights. Post-MVP target is multi-venue (3+), 150-200 concurrent players. Will the MVP architecture carry forward?
5. **Flag any over-engineering or under-engineering** relative to the MVP scope.

A written response with observations, risks (ranked by severity), and recommended changes is the ideal deliverable. Optionally a short working session after the written review.

---

## 2. Context Summary

**What PL is building.** A player-facing web app (PWA) where players manage their mini-golf league experience: check-in, score entry, verification, leaderboard, profile. A private admin dashboard (same app, role-gated) runs group assignment, roster export, and dispute resolution. Players authenticate once; SMS and email reminders link back into the same app.

**Launch partner.** Puttshack (20 mini-golf entertainment locations, targeting 200 within 36 months). MVP = one venue, weekly league nights, 100 players maximum per night, 4-week season, $75 per player. Format: two 9-hole courses per session (18 holes total), points-based scoring (HIO=50, etc.).

**For full product context** see `hub-approach-summary.md` (same folder). That's the canonical product spec. This document is a technical companion for the architect review.

---

## 3. Architecture at a Glance

**Primary player-facing app:** `play.puttersleague.com` (PL-MVP). PWA, installable to home screen, no app-store distribution.

**Admin dashboard:** `play.puttersleague.com/admin`. Same Next.js app, role-gated via Supabase Auth. Not a separate deployment.

**Data flow:**

```
Player discovery
    |
Fever (ticketing)
    |
Fever API  --->  PL Database (Supabase, PostgreSQL, system of record)
                         |
                         |---> WeLevel (email + SMS, distribution channel)
                         |            [bounce / unsubscribe events sync back]
                         |
                         |---> PL-MVP (player + admin, Next.js on Vercel)
                         |         [Supabase Realtime broadcasts for live leaderboard]
                         |
                         |---> Puttshack (email roster, manual; no integration)
```

Key principle: **PL Database is the single source of truth.** Fever is a collection point. WeLevel is a distribution channel. Puttshack is a manual, email-based handoff. All player interaction goes through authenticated API calls hitting the PL Database.

**System-level visual diagrams** are at `flow-diagrams/index.html` (4 tabs: Discovery & Registration, Pre-Event Setup, League Night, Re-Engagement).

---

## 4. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Frontend + API | Next.js on Vercel | Solo-dev velocity; serverless routes; PWA-friendly; free tier sufficient at MVP scale |
| Database | Supabase (managed PostgreSQL) | Canonical data store; standard SQL; portable |
| Auth | Supabase Auth | Google, Apple, Facebook, email; role-gated routes; reduces custom auth work |
| Real-time | Supabase Realtime | Leaderboard updates pushed to open sessions as scores submit |
| Email + SMS | WeLevel | Already in place, handles marketing site, workflow builder for campaigns |
| Payments (new players) | Fever | Contract partner; handles discovery, listing, ticket sales, fee collection |
| Payments (tournaments, Phase 2 re-enrollment) | Stripe | Direct PL revenue; bypasses Fever's 30% renewal fee |
| Hosting / infra cost at launch | ~$0-15/month | Primary cost is developer time |

**Not in scope for MVP:** Native iOS/Android, multi-venue concurrent operations, volunteer-run on-site ops (MyPanda, Puttshack staff, or League Captain). Phase 2+.

---

## 5. System Boundaries & Integrations

### 5.1 Fever (contract partner, inbound)

- **Purpose:** Sell league tickets, run geo-targeted discovery. Fever's own platform documents event-driven APIs for partners and transactional services; a third-party (TicketingHub) already integrates commercially.
- **Integration mode (MVP):** Fever API push to PL Database on every purchase. Automatic, within minutes. Contract requirement.
- **Fallback:** CSV import from Fever's partner portal. Temporary only, if API provisioning is delayed during contract setup. Manual admin action, ~15 minutes per import, minimum 2x/week.
- **Fields exchanged:** Buyer name, email (primary key), phone, ticket count, league/date enrolled, purchase timestamp. OAuth-provided emails (Facebook/Google) may not be the player's primary email; PL-MVP captures phone + confirms email at profile completion.
- **Contract status as of April 16, 2026:** Not yet signed but "very likely." Amanda (PL) is negotiating. API access is a contract requirement, not a negotiation point.
- **Reference doc:** `Fever-API-Integration-Reference.md` (same folder) documents AsyncAPI specs and evidence of Fever's commercial API offering.

### 5.2 WeLevel (marketing + comms, bidirectional)

- **Purpose:** Hosts `puttersleague.com` marketing site. Sends all email + SMS: welcome, league-night reminders (30-60 min before), post-night recap (links to live leaderboard, never embedded), weekly reminders, end-of-season, re-enrollment.
- **Data flow:** PL Database pushes contact data to WeLevel. WeLevel writes back bounce and unsubscribe events so PL Database knows if a contact method is invalid.
- **Authoring:** Workflows configured in WeLevel's builder (not in PL-MVP admin). No code written against WeLevel APIs beyond the contact sync pipeline.

### 5.3 Puttshack (venue, manual handoff)

- **Purpose:** Runs the physical venue: kiosk check-in, RFID balls, Trackaball scoring on venue scoreboards, course rotation.
- **Integration mode:** **None.** Roster is delivered by email. Puttshack manually loads it into their kiosk. No API between PL and Puttshack.
- **On-site operations:** Amanda + Bryan (PL founders) are physically present at all MVP league nights to coordinate group assembly, no-shows, walk-ups (if policy allows), and course rotation.
- **Hard constraint:** **The Puttshack scoreboard resets between Course 1 and Course 2.** PL-MVP must capture each group's Course 1 scores before Course 2 starts. Drives the per-course score-entry flow.

### 5.4 Stripe (tournaments, Phase 2 re-enrollment)

- **MVP scope:** Not used for leagues. Reserved for tournament registration (separate product line, not part of this MVP).
- **Phase 2:** Authenticated players can re-enroll directly via Stripe, bypassing Fever's 30% fee on renewals. Fever remains for new player acquisition. Contingent on Fever contract review.

---

## 6. Data Architecture

**Database:** PostgreSQL via Supabase.

**Core entities (draft, confirm with `Technology-Plan.md` §3 Data Model):**

- `players`, one row per player. Auth-linked. Fields: display name, email (Fever-purchase key), phone (required; powers SMS check-in), skill level, partner preferences, account status.
- `leagues`, venue-specific program (e.g., Puttshack Midtown ATL League).
- `seasons`, time-bounded run of a league (e.g., Summer '26, 4 weeks).
- `sessions`, one per league night, per season. Date, tee-time window (6:30-7:00 for MVP).
- `groups`, a session's groups. 2-6 players per group; locked partners persist across courses within a session. Partner-requested pairs locked for the season.
- `scores`, per-player, per-course. `course_number` distinguishes Course 1 / Course 2. Session total = Course 1 + Course 2. Validation range per course (points-based, higher wins: HIO=50, 2=40, 3=35, 4=30, 5=25, 6=20, 7=18, 8=16, 9+=15, plus supertube bonuses).
- `score_disputes`, flagged scores awaiting admin adjudication. Links to photo evidence.
- `standings`, derived; per-night, per-league, per-location, national tiers.

**Scale assumptions:**
- MVP: 1 venue, 1 league, 100 players/week, ~200 scores/week (2 per player), ~5,200 scores/year.
- Post-MVP target: 3+ venues, 150-200 concurrent players per venue, multiple leagues per week.
- 20 Puttshack locations → ~2,000 players → ~100K scores/year.
- 200 Puttshack locations (36-month target) → ~20,000 players → ~1M scores/year.

Well within PostgreSQL / Supabase limits. **Architect validation asks:** (a) Is the `scores` table design flexible enough for future scoring modes (hole-by-hole strokes, round-total points)? (b) Is materializing `standings` vs. computing on read the right call at each scale tier?

---

## 7. Non-Functional Requirements

| Concern | MVP Target | Post-MVP Target |
|---|---|---|
| Concurrency | 100 players, 1 league night / week | 150-200 players per venue, 3+ venues concurrently |
| Real-time leaderboard latency | < 3 seconds from score submit to other players' screens | Same, but across venues (multi-tenancy) |
| Offline tolerance | Score entry must queue locally and sync when connected | Same |
| Venue Wi-Fi assumption | Unreliable. Cellular-only fallback expected on-site | Same |
| Auth downtime tolerance | Players already-authenticated must be able to submit scores if Supabase Auth is temporarily unavailable | Same |
| Admin override | Admin can override any score with a reason logged | Same |
| Score immutability (player) | Players cannot edit after final submit; admin-only corrections | Same |
| Dispute auto-accept | 30-min no-response from verifying partner auto-accepts the submitted score | Same |
| Data portability | Standard PostgreSQL, exportable to CSV / JSON; swap WeLevel without data loss | Same |
| Mobile form-factor | PWA on phones is the primary surface. Tablet/desktop supported for admin | Native iOS/Android when 3+ venues and 150+ active players |

---

## 8. Key Technical Decisions to Validate

These are the decisions we most want an architect to pressure-test.

### 8.1 Supabase as system of record

**Decision:** Supabase is the canonical PostgreSQL store. Replaces an earlier (abandoned) Google Sheets + Apps Script plan.

**Reasoning:** Real-time subscriptions, managed auth, standard SQL for portability, solo-dev operational simplicity.

**Validate:**
- Is Supabase Realtime appropriate for broadcasting leaderboard updates to 100 concurrent subscribers on a single league night? Any known issues at that scale?
- Does Supabase Row-Level Security (RLS) adequately enforce the player / admin split for the combined `play.puttersleague.com` + `/admin` app?
- Is the free/pro tier pricing reasonable at MVP and post-MVP scale? Hidden costs?

### 8.2 One Next.js app for player + admin (role-gated)

**Decision:** Both the player experience and the admin dashboard live in one Next.js app on Vercel. Admin routes gated on an admin role in Supabase Auth.

**Reasoning:** Simpler deployment for a solo developer. When player routes move to React Native (post-MVP), admin routes stay as-is on the web.

**Validate:**
- Does role-gating via Supabase Auth plus Next.js middleware meet a reasonable security bar for admin routes that manage groups, rosters, and disputes?
- Are there failure modes where a player is accidentally admin-authorized? How does the architect suggest testing this?

### 8.3 Real-time leaderboard via Supabase Realtime

**Decision:** Leaderboard updates are pushed via Supabase Realtime subscriptions to all open PL-MVP sessions, on score submit. No polling, no next-day recompute.

**Reasoning:** Players want live standings during the night. Email recaps always link to the live board, never embed a snapshot.

**Validate:**
- At 100 concurrent subscribers, do we need throttling / debouncing on the broadcast? Is there a recalculation step on every score or do we recompute standings only on read?
- What happens when a player with poor connectivity reconnects mid-night? Any gaps in the stream?
- Any concerns about RLS on real-time subscriptions (can a subscriber see scores they shouldn't)?

### 8.4 Offline / queue-and-sync for score entry

**Decision:** Scores entered on the phone queue locally if Wi-Fi is unavailable. Sync when connected. Admin-always-wins for any conflict.

**Reasoning:** Puttshack venue Wi-Fi is not guaranteed. Players will be spread across a large venue. Score entry cannot be blocked by connectivity.

**Validate:**
- Is localStorage / IndexedDB via a PWA service worker sufficient for this? Or do we need a more robust sync primitive?
- What's the right identity model for offline-submitted scores (pre-auth? revalidate on sync?)?
- Any concerns about duplicate submission on retry?

### 8.5 Fever API integration pattern

**Decision:** Webhook push from Fever to a Next.js API route on Vercel, which writes to PL Database. Idempotency via Fever's transaction ID as a unique constraint.

**Reasoning:** Enrollment data needs to flow in within minutes of purchase to trigger the welcome email. Polling adds lag.

**Validate:**
- If Fever is webhook-delivery, do we need a dead-letter / retry queue? Does Vercel's serverless runtime tolerate Fever's retry patterns?
- How should we handle Fever outages: buffer, fail open, fail closed?
- The CSV fallback is manual; is the dual-mode ingestion (webhook happy path + CSV import) worth the additional code, or should CSV import be rebuilt from scratch only if/when needed?

### 8.6 Multi-ticket invite link flow

**Decision:** Buyer purchases N tickets on Fever. PL-MVP generates a post-purchase invite link the buyer shares with friends. Each invitee creates their own PL-MVP account and auto-joins the buyer's group.

**Reasoning:** Resolves the "unknown users" problem (Fever only sees the buyer, not their group members).

**Validate:**
- Single-use vs. reusable links? Expiry? Signed JWT vs. short opaque token in DB?
- What happens if an invitee doesn't redeem before league night? (Current plan: on-site walk-up handling.)
- Any abuse vectors (e.g., buyer sells link on secondary market)?

### 8.7 Group assignment algorithm

**Decision:** Admin clicks "Assign Groups." System auto-pairs groups of 2-6 from the registered player list, honoring partner requests, assigning tee times in the 6:30-7:00 window and Course 1 / Course 2 order. Admin reviews and can drag players between groups before clicking "Publish."

**Reasoning:** Deterministic, reviewable, minimal human judgment required.

**Validate:**
- Is the input space small enough at 100 players that a greedy or brute-force pairing is fine, or do we need a constraint solver (e.g., OR-Tools)?
- Solo player edge case: odd attendance with locked pairings can yield a group of 1. Acceptable (score counts normally, coordinator ensures experience), but flag any gotchas.
- Fairness constraints we might be missing (skill level balance across groups, for example)?

### 8.8 Puttshack handoff (no API)

**Decision:** Admin emails a formatted roster to Puttshack (names, groups, courses, tee times) before each league night. Puttshack loads it into their venue kiosk manually. PL admin also carries an independent roster on phone + PDF.

**Reasoning:** Puttshack has no API. Email is what they've verbally confirmed works.

**Validate:**
- Any robustness improvements possible within the constraint (e.g., a shared Google Sheet Puttshack can reload on-demand)?
- If Puttshack's kiosk goes down mid-night, what's the recovery? (Current answer: admin has independent roster; manual check-in continues.)

---

## 9. Known Risks & Current Mitigations

Ranked by severity for architect triage. (For a fuller treatment see `Risk-Mitigation-Plan.md`.)

### High

| Risk | Mitigation | Architect: please stress-test |
|---|---|---|
| Fever contract not signed at MVP build start | API delivery is written as contract requirement with delivery deadline. CSV import fallback scoped. | Is the dual-mode (API + CSV) too much surface area for MVP? |
| Venue Wi-Fi unreliable at Puttshack | PWA + offline score queue. Cellular fallback assumed. | Is the offline model robust enough? Where does it break first? |
| Scoreboard reset between courses causes score loss | Per-course score entry, hard constraint surfaced in UI, on-site coordinator enforces capture | What's the recovery path if a group moves to Course 2 without capturing Course 1? |
| Solo founder is the only developer | Lean stack, managed services (Vercel, Supabase, WeLevel) | Is there a single-point-of-failure area where operational burden will exceed one person? |

### Medium

| Risk | Mitigation | Architect: please stress-test |
|---|---|---|
| Supabase Realtime scale ceiling | MVP is 100 concurrent subscribers; well under documented limits | Will this change in Phase 2 at 3+ venues running simultaneously? |
| Dispute queue backlog on a busy night | 30-min auto-accept limits growth; admin dashboard queue surfaces priorities | Is 30 min the right default? Any race conditions with auto-accept? |
| OAuth-email mismatch (Fever buyer authenticated via Facebook/Google; email not the one they check) | PL-MVP profile step captures phone + confirms email | Is this resilient or does it create onboarding drop-off? |
| Walk-up QR path creates an "unknown user" branch | Walk-up QR routes to marketing site (`puttersleague.com`) only, not directly into PL-MVP | Should walk-ups have a distinct, purpose-built intake (not the marketing site)? |

### Low / deferred

| Risk | Mitigation |
|---|---|
| WeLevel vendor lock-in | PostgreSQL portability; contact sync is one-way push + minimal write-back |
| Stripe-direct re-enrollment blocked by Fever contract terms | Phase 2 concern; reviewed as part of contract negotiation |
| Native iOS/Android demand arrives early | Architecture (auth, API routes) designed to carry forward without re-registration |

---

## 10. Open Questions for PL Leadership (architect context)

These are product/policy decisions under active discussion with Amanda and Bryan. The architect doesn't need to answer them, but some may influence technical recommendations.

1. **Fever API delivery timeline.** Live at signing vs. delivered on a contractual deadline. Recommended: contract obligation with deadline, CSV bridge if needed.
2. **Group composition.** Two-person couples as their own group vs. placed in a larger group (up to 6) with partner request honored. Recommended: larger groups for MVP.
3. **Registration cutoff + walk-up policy.** Hard close at 24h vs. rolling registration. Recommended: hard close at 24h, allow same-day walk-ups into groups with open spots.
4. **Group assignment timing.** Tee times 48h before vs. group assignments 24h before. Recommended: split it.

Full discussion: `hub-approach-summary.md` §Open Questions for PL Leadership.

---

## 11. What to Ignore

To keep the review focused:

- **Do not review** the marketing site copy, visual design of PL-MVP, or brand guidelines. These are separate tracks.
- **Do not review** tournament platform (separate product line, not part of this MVP).
- **Do not review** native iOS/Android architecture. Explicitly out of MVP scope.
- **Do not review** WeLevel workflow authoring. That's product work inside WeLevel's builder; we're not building against WeLevel APIs beyond the contact sync pipeline.

---

## 12. References

Same folder (`01-planning/puttshack-mvp/`) unless noted:

| Document | Purpose |
|---|---|
| `hub-approach-summary.md` | Canonical product spec. Start here if you haven't read it yet. |
| `Technology-Plan.md` | Detailed technology plan, data model, feature-by-feature specs, phased rollout. Deep reference. |
| `Risk-Mitigation-Plan.md` | Full risk register with mitigations and owners. |
| `Fever-API-Integration-Reference.md` | Evidence and specifics on Fever's API capability. |
| `Executive-Summary.md` | Business context (helpful for framing, not required for architect review). |
| `Validation-Report.md` | Market and product validation evidence. |
| `../../flow-diagrams/index.html` | System-flow swim-lane diagrams across 4 phases (Discovery, Pre-Event, League Night, Re-Engagement). |
| `hub-section-systems.html`, `hub-section-player-experience.html` | In-progress visual explainers for PL Leadership (not technical). |

Project-wide:
- `../../docs/PROJECT-NOTES.md`, session-by-session decision log. Exhaustive. Useful for provenance of any specific decision.

---

## 13. How to Submit Feedback

Preferred: a written response organized by sections 8 (Decisions to Validate), 9 (Risks), and any other concerns surfaced during review. Rank findings as Blocker / High / Medium / Low.

If helpful, a 60-minute working session after the written review to walk through findings.

Contact: Josh Searcy, <josh.searcy@gmail.com>.
