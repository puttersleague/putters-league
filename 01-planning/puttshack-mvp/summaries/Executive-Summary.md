# Putters League v2: Executive Summary

**Date:** April 17, 2026 (architecture review conditions applied)
**Status:** Pre-development. Architecture reviewed (April 10). Five blocking/critical risks identified with mitigation plans. Eight conditions (R1-R5, D2, D8, Pro-tier contingency) added to scope. One item remains blocking: Fever contract. On-site coordinator resolved for MVP (founders attending all league nights).

---

## The Concept

Putters League sells structured, recurring putting leagues to consumers at Puttshack venues. The business model is simple: PL collects a flat fee from players, runs the league on Puttshack's off-peak nights (Sunday through Wednesday), and Puttshack benefits from increased foot traffic and F&B revenue without paying PL anything. Venues provide space for free. PL keeps the league fee minus Fever's cut.

The v2 approach is a lightweight MVP designed to validate demand before investing in a full native app. The architecture uses Supabase (PostgreSQL + Auth + Realtime) as the canonical data store and auth provider, Next.js on Vercel as the frontend and API layer, and a single Player Hub PWA at play.puttersleague.com replacing standalone SMS-linked pages. GoHighLevel (via WeLevel) is downstream—PL's Supabase database is the system of record, and PL pushes data to GHL for email/SMS campaigns. GHL never writes back, with automated bounce/unsubscribe sync included in MVP. No app download required. Players authenticate once via Google/Apple/Facebook and interact through the Player Hub, email, and SMS.

Build time: ~2.5-3 weeks part-time (architecture review added 2-3 developer-days for R1-R5 scope: standings materialized view, forced-flush UI, league-night health dashboard, identity-resolution doc, post-MVP revisit list). Infrastructure cost: Supabase Free tier for MVP; Pro ($25/mo) is contingent on load-test outcome or adding a second venue. Vercel KV, Apps Script, and Google Sheets are eliminated. Migration path no longer needed—Supabase is the production stack from day one.

---

## How It Works

A league is a venue-specific program tied to a single Puttshack location. A season is a 4-week run of that league with a 100-player cap per league night. Players pay $75 per season (MSRP), get assigned to groups of 2-6 each week, play 9 holes at Puttshack on assigned tee times (6:30–7:00 window), self-report their scores (with photo verification), and compete on a cumulative leaderboard. Puttshack delivers the roster (player names, groups, courses, tee times) via email before each league night and uses a kiosk for check-in, group/course display, and RFID ball distribution. Note: Puttshack's scoreboard resets between courses—score entry and leaderboard updates must respect this hard constraint.

**The player experience in eight steps:**

1. Player discovers the league on Fever's marketplace or the PL website and purchases a season pass ($75 MSRP).
2. PL imports the purchase data from Fever into Supabase. An automated welcome sequence fires through WeLevel: profile form, community invite, first-session guide.
3. Before each league night, PL runs the pairing algorithm. Players who requested partners stay paired for the season (group composition logic—whether partners stay as own group or roll into larger groups—remains an open question for PL Leadership). Solo players rotate groups each week. Group assignments go out via email (48 hours before) and SMS (30-60 min before).
4. Players check in by tapping a link in the SMS reminder or via the Player Hub. This confirms attendance and delivers their group and course assignment.
5. Groups play at Puttshack. Puttshack's RFID-based Trackaball system scores automatically on venue scoreboards. PL has no integration with this system.
6. After the 9-hole round, one player photographs the Puttshack scoreboard and submits scores through the Player Hub (mobile-optimized web). All other group members receive an SMS to confirm or flag the scores. Uncontested scores auto-accept after 30 minutes.
7. Standings recalculate and the real-time leaderboard updates via Supabase Realtime in the Player Hub and on the public PL website.
8. After the final week, season standings are finalized. Top performers recognized. Standings shared via email (link only, never embedded). Next season opens for registration.

---

## Tech Stack

| Layer | Technology | Role | Cost |
|-------|-----------|------|------|
| Discovery & Ticketing | Fever | Marketplace, season pass sales, payment processing | ~30% of true ticket cost (~$19.50-21) |
| Auth & Data Store | Supabase | PostgreSQL, Google/Apple/Facebook OAuth, Realtime subscriptions | $0 (Free tier for MVP); Pro $25/mo contingent on load-test outcome or 2nd venue |
| CRM & Comms | WeLevel (GoHighLevel) | Contacts, email/SMS workflows, website, community | $1,500/month (existing subscription) |
| API & Frontend | Next.js on Vercel | Player Hub (single PWA at play.puttersleague.com), admin dashboard (play.puttersleague.com/admin, role-gated), leaderboard, score entry, check-in, API routes | $0 (free tier) |
| Downstream Integrations | GHL Push Pipeline | PL pushes Supabase data to GHL for email/SMS campaigns; GHL never writes back; automated bounce/unsubscribe sync included (~0.5-1 day build) | Bundled in MVP |

**Data ownership:** Supabase is the canonical system of record. PL owns this data fully. Fever and WeLevel are downstream systems. Email and Supabase user ID are the primary linking keys. Monthly data exports from Supabase recommended as standard practice.

**No migration needed:** Supabase is the production stack from day one. Vercel KV, Apps Script, and Google Sheets are eliminated.

---

## Unit Economics

**Pricing breakdown per player:**
- MSRP (what player pays): $75
- True ticket cost after Fever service fee: ~$65-70
- Fever takes (~30% of true cost): ~$19.50-21
- PL net per player: ~$45-49

**Revenue per location (pre-Fever cut):** $7,500/month at 100 players per league, with 3-4 leagues per week possible. **PL net post-Fever:** ~$4,500-5,900/month at 100 players per league.

**Operating costs during an active season:**

| Item | Monthly Cost | Notes |
|------|-------------|-------|
| WeLevel (GoHighLevel) | $1,500 | Existing subscription |
| Fever commission | $1,900-2,100 | ~30% of true ticket cost (~$19.50-21) x 100 players |
| Insurance | $40-125 | $500-1,500/year, amortized |
| Admin ops (on-site + remote) | $0 | Founders (Amanda + Bryan) operating all MVP league nights |
| Infrastructure | $0 | All free tiers |
| **Total** | **$3,440-3,740** | |

**Puttshack scale math (pre-Fever cut):** 20 locations x $7,500/month = $1.5M-$3M+ annually. At 200 locations, multiply by 10x. Fever's 20-30% cut is the largest variable cost per player and the primary lever for improving margins in Phase 2.

---

## Five Critical Risks

An adversarial architecture review (April 10) identified the five risks most likely to kill the Season 1 pilot. Each has a mitigation plan with acceptance criteria. The review also added eight scope conditions (R1-R5, D2, D8, Pro-tier contingency) now tracked in the scope tracker.

### Risk 1: No One Can Operate the System on Day 1

The founders lack capacity and technical comfort for admin tasks. No remote admin hire is planned for the pilot. Two separate gaps exist: an on-site coordinator for league nights (3-4 hours/week, physically at Puttshack) and remote admin tasks between league nights (1-2 hours/week).

**Mitigation:** Split the role. Remote admin tasks fall to the founders, constrained by a design requirement that every task is completable in under 15 minutes by a non-technical person. The admin runbook is written before the admin tools are built, serving as the UI spec. R3 adds a single-pane league-night health dashboard (five live signals: Fever sync lag, check-in rate, score submissions, Realtime connection count, API error rate) so the remote operator knows at a glance whether the night is healthy.

**Status:** On-site coordinator RESOLVED — Amanda and Bryan attend all MVP league nights. Remote admin tooling is still pre-build; acceptance gate is the 15-minute task ceiling plus the R3 health route.

### Risk 2: Real-Time Leaderboard and Concurrent Submissions

Real-time leaderboard updates and concurrent score submissions require reliable infrastructure. At a 100-player cap, Supabase Realtime must support up to 100 concurrent subscribers across a 90-minute league-night window, with ~200 score inserts, without data loss, inconsistency, or lagged leaderboard updates.

**Mitigation:** Score submissions go directly to Supabase via Next.js API routes with idempotency keys on (group_id, session_id, course_number, client_submission_id). Standings are served from a materialized view (R1, `mv_standings`) refreshed on score insert/update via a debounced Postgres trigger, decoupling leaderboard reads from write contention. A forced-flush UI prompt (R2) gates course-2 score entry on a successful course-1 submission, aligning the app with Puttshack's between-course scoreboard reset. The 30-minute auto-accept timer runs as a Supabase scheduled job (every 5 minutes). k6 load test before pilot: 100 concurrent Realtime subscribers, p95 leaderboard propagation under 3 seconds; stretch target 200 subscribers. If the test fails Free-tier limits, trigger the Supabase Pro contingency ($25/mo).

### Risk 3: Self-Organization Breaks Down

Unlike cornhole (player-controlled environment), PL players are in a commercial venue with other customers, assigned courses, and staff who may not understand the league. Failure modes: no-shows collapse groups, players can't find their course, walk-ins occupy league courses.

**Mitigation:** Pre-brief Puttshack staff with a one-page cheat sheet. Over-communicate to players with a "What to Expect on League Night" guide. Build a no-show SMS protocol into the system. Define measurable success/fail criteria and evaluate after Week 2. If two weeks both hit "fail" on 2+ metrics, elevate the coordinator to a paid role.

### Risk 4: No Written Agreement with Puttshack

Course reservation, insurance requirements, and conflict escalation are all verbal. If a venue GM has to choose between walk-ins (immediate revenue) and a league group (already paid through Fever), the walk-ins win.

**Mitigation:** Get a written confirmation (email minimum) covering course reservation, walk-in restrictions during league hours, a named staff contact, and contingency for unavailable courses. Bundle on-site staffing (Risk 1) into the same conversation. Choose the quietest night based on Puttshack's own traffic data. Have a backup Puttshack location identified.

### Risk 5: Fever Deal Doesn't Close — BLOCKING

Fever is NOT YET SIGNED as of April 17. Amanda is negotiating with contract considerations. Multiple open questions remain: signing timeline, season pass product mapping, data export terms, revenue split. Without Fever, PL loses the discovery channel and must drive all traffic itself. The Fever Reporting API (polling, 30-60 min intervals) is the MVP default; Fever does not expose public webhooks, so a webhook is a contract ask rather than a build assumption. CSV export is kept as a runbook fallback only.

**Mitigation:** Set a Fever decision deadline at 3 weeks before the target Season 1 start date. Build the WeLevel/Stripe fallback in parallel (4-6 hours of work, not a contingency plan). Activate non-Fever demand channels (in-venue QR codes, WeLevel social media, local geo-targeted ads, email to existing 44 contacts). Protect the data relationship regardless of outcome by confirming four contract terms: full data export, direct contact rights, data retention on termination, no data resale. Reconcile Fever → Supabase via a `fever_staging` table with an idempotency key so repeated polls converge safely and replays are a one-click admin action. The identity-resolution model (R4: phone primary, email secondary, admin manual-merge fallback) is documented before any import or player-hub code is written.

---

## Blocking Items (Owner Decisions Required)

These must be resolved before the build starts:

1. **Fever contract.** Sign it or commit to the WeLevel/Stripe fallback. Get the exact commission rate and the four data terms in writing.
2. **Puttshack written agreement.** Course reservation, insurance, and a named staff contact. An email from the COO or regional manager is the minimum. Roster delivery and kiosk process confirmed verbally by Puttshack; no additional written requirement.
3. **On-site coordinator for MVP.** RESOLVED: Amanda and Bryan will attend all MVP league nights as on-site coordinators. Post-MVP: evaluate need for MyPanda or Puttshack staff assignment. Tracked on the post-MVP must-revisit list (R5).
4. **Insurance.** Confirm existing coverage extends to recurring league operations at a third-party commercial venue with founders as on-site staff. Get a quote for additional coverage if needed.
5. **Cancellation/refund policy.** Recommended: season passes are non-refundable after Week 1. Pre-season cancellations get a full refund through Fever.

---

## Implementation Timeline

Measured in weeks before the Season 1 target date. Build estimates reflect Supabase-based architecture (Next.js API, PostgreSQL, Realtime):

**Week -6:** Set Fever deadline. Start building WeLevel/Stripe fallback. Request Puttshack written confirmation (bundle: courses, insurance, staffing). Begin drafting admin runbook. Spin up Supabase project and schema.

**Week -5:** Fever decision deadline hits; commit to Fever or fallback. Choose league night based on Puttshack traffic data. Build Supabase schema (Leagues, Seasons, Players, Groups, Scores, Standings). Set up Next.js API routes and auth (Google/Apple/Facebook via Supabase).

**Week -4:** Registration goes live (via Player Hub). Build score submission and leaderboard on Player Hub with Realtime subscriptions. Activate non-Fever demand channels. Complete admin runbook. Build GHL sync pipeline (~0.5-1 day for bounce/unsubscribe sync).

**Week -3:** Founders dry-run the admin runbook against test data. Build no-show SMS workflows. k6 load test: 100 concurrent Realtime subscribers across a 90-minute window, p95 leaderboard propagation under 3 seconds. Implement scheduled job for auto-accept timer. Ship R3 league-night health dashboard.

**Week -2:** Deliver Puttshack staff briefing. Send "What to Expect" guide to registered players. Founders walk through the full admin runbook. Build cancellation/reschedule SMS templates. Confirm success/fail metrics.

**Week -1:** Final registration count (go/no-go at 20+ players). Generate pairings and send roster to Puttshack. Coordinator meets Puttshack staff contact. Full systems check (auth, Realtime, GHL sync, auto-accept timer).

**Weeks 1-4:** League nights. Founders (Amanda + Bryan) attend in person as on-site coordinators for all MVP league nights.

---

## What This Plan Does Not Address

Tracked as lower-priority risks:

- **Pricing sensitivity.** $75 MSRP for 4 weeks may be too high or too low. Watch conversion rate in the first 48 hours of the listing.
- **Score photography failure rate.** Puttshack scoreboards may cycle or be hard to read. Include photo instructions in the player guide. Note: Puttshack scoreboard reset between courses is a hard constraint—verify photo includes both course scores or implement two-submission flow.
- **GHL workflow reliability.** Test every SMS/email workflow end-to-end with real phone numbers before Week 1.
- **Multi-ticket onboarding.** When one person buys multiple passes, only the buyer is in the system. The other players need an onboarding path. Solution designed but not built.
- **Group composition logic.** Whether players registered together as partners stay as their own group or roll into larger groups is an open question for PL Leadership. Decision impacts pairing algorithm and group display. Recommend decision by Week -3.
