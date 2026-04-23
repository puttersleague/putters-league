# Putters League: Risk Mitigation Plan

**Date:** April 17, 2026 (updated per architecture review conditions: 100-concurrent load test, Fever polling + staging reconciliation, R3 league-night health dashboard)
**Context:** Addresses the 5 risks most likely to kill the Season 1 pilot, identified via adversarial architecture review. Risk 1 resolved: founders are the MVP on-site coordinators. Risk 2 eliminated by migration to Supabase backend. Risk 3 now explicitly mitigated by a single-pane league-night health admin route (R3 from architecture review April 10).

---

## Risk 1: No One Can Operate the System on Day 1

**Status: RESOLVED.** Amanda and Bryan will attend all MVP league nights as on-site coordinators. Remote admin tasks will be handled by the founders with a founder-proof tooling design.

### The Problem

Two gaps, not one:

1. **On-site coordinator (league nights):** Someone must be physically present at Puttshack to handle player check-in, group assignments, no-show adjustments, and dispute escalation. Puttshack's standard kiosk person handles their own event ops — they have not agreed to serve as PL's coordinator. This is an assumption, not a commitment.
2. **Remote admin (between league nights):** Fever CSV import, pairing generation/review, score dispute resolution, GHL workflow monitoring, and Puttshack roster delivery. The founders have stated they lack the capacity and skill set. Hiring a remote admin is not an option for the pilot.

### Mitigation Plan

**A. Split the role in two.** The current plan conflates two different jobs:

| Role | When | Where | Who | Cost |
|---|---|---|---|---|
| **League Night Coordinator** | League nights only (3-4 hrs/week) | On-site at Puttshack | Founders (Amanda + Bryan) for all MVP league nights. Post-MVP: evaluate MyPanda or Puttshack staff assignment. | $0 for MVP. |
| **Remote Admin Tasks** | Between league nights (1-2 hrs/week) | Remote | Founders (Amanda or Bryan) — no hire | $0. Time cost only. |

The on-site coordinator needs people skills and phone literacy. The remote admin tasks need someone who can follow a step-by-step runbook. Hiring a remote admin is not an option for the pilot — this means the founders must be able to execute the weekly admin tasks, which puts hard constraints on how simple the tooling must be.

**B. Make the admin tooling founder-proof.** Since the founders are the remote admin, every admin task must be achievable by a non-technical person in under 15 minutes with no ambiguity. This is a design constraint on the build, not just a training problem.

The bar: if Amanda or Bryan can't complete a task by following the runbook on their first try without calling Josh, the tooling is too complex and must be simplified.

Specific implications for the build:

| Admin Task | Supabase + Next.js Design | Founder-Proof Implementation |
|---|---|---|
| Fever API integration | Fever API access (contract requirement for MVP) | Single "Sync from Fever" button on admin page triggers API polling. Supabase validates and inserts. Green checkmark or red error with plain-English message. Manual CSV import is temporary fallback only if API provisioning is delayed. |
| Pairing generation | Admin dashboard triggers algorithm, queries Supabase | "Generate Pairings" button. Output displayed as a simple list in the dashboard. "Looks good? Publish." One-click to send to players and Puttshack. |
| Score dispute review | Query Supabase for flagged scores with attached photos | Dispute queue on admin page: photo on left, scores on right, "Accept" or "Override" buttons. No external tool interaction. |
| Puttshack roster delivery | Export from Supabase via admin dashboard | "Send Roster to Puttshack" button generates and emails a formatted PDF to the venue contact. |
| Real-time workflow monitoring | Admin dashboard queries Supabase for delivery status | Admin page shows: "12/12 group assignment emails sent. 12/12 SMS reminders sent." Red flag if any failed. All data sourced from Supabase. |

**C. Build the admin runbook before building the admin tools.** Write the runbook first — each step described as "click this, see this, do this." If a step can't be described that simply, the tool design needs to change. The runbook is the spec for the admin UI, not documentation written after the fact.

Runbook sections:
1. Weekly Fever API sync (one click, verify count matches Fever) — CSV import is fallback only if API provisioning delayed
2. Pairing generation and review (one click, scan the list, publish)
3. Score dispute review (photo + scores side by side, accept or override)
4. Puttshack roster delivery (one click to send formatted roster)
5. GHL workflow verification (check the status dashboard, flag failures)
6. Escalation path (when to contact Josh, how)

**D. Founders operate all 4 weeks of the pilot.** Weeks 1-2 in person at the venue (already planned). Weeks 3-4 remote admin only — the on-site coordinator handles venue ops. This gives the founders 4 full cycles to internalize the admin routine and identify pain points before Season 2.

**E. MVP on-site coordinator — RESOLVED.**

Amanda and Bryan will attend all MVP league nights as the primary on-site coordinators. This eliminates the blocking dependency on Puttshack staff assignment or MyPanda sourcing for the MVP.

Post-MVP scaling: Once the model is validated in the pilot, evaluate whether MyPanda or a Puttshack staff assignment can sustain the coordinator role at multiple locations.

### Acceptance Criteria

- [ ] Admin runbook drafted as a tool design spec — before admin UI is built
- [ ] Every admin task completable in <15 min by a non-technical person (tested by a founder)
- [x] **RESOLVED:** On-site coordinator confirmed — Amanda and Bryan attending all MVP league nights
- [x] Founders committed to operating all 4 weeks of the pilot (all weeks on-site as coordinators)

---

## Risk 2: Backend Infrastructure Fails Under League-Night Load

**Status: ELIMINATED.** Apps Script has been replaced with Supabase (PostgreSQL + Realtime). Risk profile shifts from concurrency/quota limits to Supabase free tier constraints and Vercel cold starts.

### The Problem (Old Architecture — Resolved)

Apps Script Web Apps had: 2-8 second cold starts, concurrent write issues to Sheets, no native CORS support, daily quota limits, and unreliable sub-minute timing for the 30-minute auto-accept window. Apps Script is **no longer in the architecture**.

### New Architecture

**Supabase replaces Apps Script and Google Sheets as the canonical data store:**

| Component | Role | Characteristics |
|---|---|---|
| **Supabase (PostgreSQL + Auth + Realtime)** | Canonical data store for players, groups, scores, pairings | ACID transactions, real-time subscriptions, no cold starts, 100K rows included in free tier |
| **Next.js on Vercel** | Frontend + API layer | Handles serverless cold starts (2-5s first call only); all API routes query Supabase directly |
| **Player Hub** | Single PWA at `play.puttersleague.com` | Persistent login, real-time group/score updates via Supabase Realtime |

### New Mitigation Plan

**A. Supabase free tier capacity limits.**

Supabase free tier includes 500MB storage, 2M realtime messages/month, and 100K rows. At 100 players × 4 weeks × 3 fields (group, tee time, score) = 1.2K rows of player data. Well within limits for MVP. Risk: if score data explodes (photos, detailed history), may hit storage cap mid-season. Mitigation: store photo metadata only (timestamp, player ID), not the image itself. Images uploaded to Vercel Blob.

**B. Vercel cold start delays on first API call.**

Next.js on Vercel has 2-5 second cold start on the first call to an endpoint (after deployment or long inactivity). On league night, this happens once per endpoint, not per request. Mitigation: pre-warm endpoints 10 minutes before tee time by calling a health check endpoint.

**C. Supabase Realtime connection limits.**

Free tier supports unlimited concurrent connections but with 2M realtime message quota per month. At 100 players submitting scores over 30 minutes = ~100 messages. 4 weeks × 100 messages = 400 total. Well within quota. Risk: if players refresh frequently or multiple simultaneous score submissions spike, messages could exceed quota. Mitigation: batch score submissions server-side (Vercel API debounces at 1-second granularity before writing to Supabase).

**D. Load test before the pilot — at the real MVP target, not a sample.**

Run a k6 scenario that holds **100 concurrent Supabase Realtime subscribers** (PWA sessions) for the full 90-minute league window, while injecting ~200 score inserts via the same API the real PWA uses. Stretch: re-run at 200 subscribers to cover two-device-per-player cases. Pass criteria: broadcast latency < 3s end-to-end, zero dropped connections, all subscribers receive every update. Run against a dedicated staging Supabase project on the tier under evaluation (Free for the default path; re-run on Pro if Free fails). A 12-concurrent smoke test is insufficient — 100 is the actual MVP ceiling. ~1 dev-day (0.5 to script, 0.5 to run and analyze). Test both cold-start (post-deploy) and warm (rapid-fire) conditions. If Free tier fails, pre-authorized Pro migration executes before Week 1 (see Technology-Plan Section 13 / PL-009).

**E. 30-minute auto-accept runs as a scheduled job.**

Supabase no longer relies on Apps Script timers. Use Vercel Cron (or a separate scheduler like EasyCron) to run a function every 5 minutes: query Supabase for scores with status "pending_confirmation" where `submitted_at` is >30 minutes ago, auto-accept in batch. This is reliable and scales.

**F. All admin workflows query Supabase directly.**

No Google Sheets, no Apps Script. Admin dashboard at play.puttersleague.com/admin (same app as player experience, role-gated) queries Supabase for group assignments, pairings, scores, and disputes. Changes in the admin dashboard write back to Supabase immediately.

### Acceptance Criteria

- [ ] Supabase PostgreSQL schema created and tested (players, groups, scores, pairings)
- [ ] Next.js API routes query Supabase (no Apps Script or Sheets)
- [ ] Player Hub PWA deployed to `play.puttersleague.com` with Supabase Auth
- [ ] Realtime subscriptions configured for group/score updates in the UI
- [ ] 30-minute auto-accept runs as a scheduled cron job (not Apps Script trigger)
- [ ] Load test: k6 scenario with **100 concurrent Realtime subscribers held 90 minutes + ~200 score inserts via the live API**; broadcast latency < 3s, zero dropped connections (stretch: 200 subscribers)
- [ ] Admin dashboard queries Supabase for all admin workflows (no Sheets interaction)

---

## Risk 3: Self-Organization Breaks Down Without Environmental Control

**Status:** Significantly mitigated by Player Hub PWA. On-site coordinator remains essential (Amanda + Bryan for MVP). But now players have a persistent, real-time source of truth for group, tee time, and check-in status.

### The Problem

Unlike cornhole (player-controlled environment), PL players are in a commercial venue they don't control, with other customers, assigned groups, and staff who may not understand the league structure. Failure modes: no-show collapses a group, players can't find their group, two groups arrive at the same time, a course is occupied by walk-ins, the Puttshack scoreboard resets between courses.

### Mitigation Plan

**A. Player Hub provides persistent access to group, tee time, and check-in status.**

Player Hub PWA at `play.puttersleague.com` is the single source of truth for each player:
- **Group roster:** "Your group: [names], Course [X], Tee time [Y]"
- **Real-time check-in:** "Check in now" button — player taps, status updates to coordinator + group via Supabase Realtime
- **Score submission:** Direct link to scorecard once check-in is confirmed
- **Current course:** "Currently on Course 1 of 2" — updates after transition (manually by coordinator)

This gives players a persistent place to answer "where do I go, who's in my group, what's my tee time?" without relying on SMS memory or finding staff.

**B. Pre-brief Puttshack staff, don't assume they know.**

Before Week 1, deliver to the Puttshack venue manager:
1. A one-page "League Night Cheat Sheet" — what PL is, how many groups, tee time sequence, which courses, check-in process, coordinator contact
2. The league roster with group assignments and course assignments
3. The League Night Coordinator's name and phone number
4. A clear statement of what PL needs from Puttshack staff (reserve courses, don't assign walk-ins to league courses, confirm course availability before tee time, notify coordinator if a course is unavailable)

**C. Over-communicate to players before Week 1.**

The welcome sequence should include a "What to Expect on League Night" guide that answers every question a player will have when they walk into Puttshack:
- Where to go when you arrive (front desk, give your name, or tap "Check In" in Player Hub)
- How to find your group (open Player Hub, see group roster and assigned course)
- What to do if your group member isn't there (wait 10 min, tap "Not Here" in Player Hub to notify coordinator)
- How score submission works (one person photographs the score at 9 holes, submits via link in Player Hub)
- What the coordinator looks like and where they'll be
- **Course transition:** "After 9 holes, you'll move to Course 2. Player Hub will show you when the transition happens."

**D. Build a no-show protocol into the system, not just the runbook.**

| Scenario | System Response |
|---|---|
| Player doesn't check in by start time | Player Hub notification + SMS: "Your group is waiting. Tap 'Check In' in Player Hub or let us know you can't make it." |
| Player confirms absence via Player Hub or SMS | Coordinator notified in real-time. If group drops below 2, merge with another group (target 2-6 per group). Update Puttshack staff on course changes. |
| Player no-response 15 min after start | Auto-marked absent in Player Hub. Coordinator handles group adjustment manually. **Override rule:** if a player marked absent later submits a score (at 9-hole mark), attendance auto-corrects to "played" (score-proves-attendance). |
| Group has 3 or fewer players after adjustments | Merge with nearest group (target 2-6 per group, max 6 per Puttshack course). Coordinator handles on-site. Update groups in Player Hub and notify affected players. |
| Odd total attendance + locked pairings prevent balanced groups | A solo player group of 1 is allowed. Player plays the league night solo and their score counts normally. Coordinator ensures the solo player is aware and has a good experience (no "asterisk"). |

For the MVP pilot: group adjustments are manual (coordinator + admin). Automate in Phase 2 if the pattern is predictable.

**E. Course rotation logistics — the most complex physical moment of the evening.**

At ~100 players in ~17 groups, the 9-hole transition between Course 1 and Course 2 is the highest-risk moment. All groups finish within a 15-20 minute window. Coordinator must:
1. Clear Course 1 (collect scorecards, ensure Puttshack staff resets equipment if needed)
2. Brief arriving groups on Course 2 location and rules
3. Re-sync course assignments in Player Hub (all groups now show "Course 2")
4. Monitor for stragglers or group conflicts during transition

**Mitigation:**
- **Transition buffer:** Leave 5-10 minutes between the last Course 1 group finishing and the first Course 2 group starting. Stagger tee times if needed to avoid all-at-once transition.
- **Player Hub visibility:** Update all group records to show "Course 2" before any group starts. Players see the transition in real-time, reducing "where do I go?" confusion.
- **Puttshack coordination:** Brief venue staff on the transition timeline before Week 1. Designate a staff member as the Course 2 guide (directs incoming groups).
- **Coordinator positioning:** One founder (Amanda or Bryan) manages Course 1 wrap-up. The other meets incoming groups at Course 2 entrance.
- **Success metric:** All groups started on Course 2 within 15 minutes of the first group finishing Course 1. No group waits >10 minutes for Course 2 to be ready.

**F. League-night health admin route (R3) — single pane, five live signals.**

The coordinator plus the founders plus the solo developer cannot tail five separate dashboards during a live league night. The admin route at `/admin/health` collapses the five things most likely to fail into one view that can be glanced at every few minutes from the venue floor:

1. **Fever sync lag** — minutes since the last successful Reporting API poll (green <5 min, yellow 5-15, red >15).
2. **Check-in rate vs. expected roster** — "56/72 checked in (78%)" with late-arrival trend.
3. **Score submissions per group vs. expected** — flags groups that finished a course but have not submitted, which is the R2 failure surface.
4. **Realtime subscription connection count** — current open subscriptions, compared to expected PWA sessions.
5. **/api error rate (last 5 min)** — non-2xx responses across all API routes, rolling 5-minute window.

Page is admin-only (D2 conditions apply: RLS + middleware + CI auth test). ~1 dev-day. This is the single highest-leverage operational mitigation the review identified for a solo-developer ops model, and it ships with MVP, not after.

**G. Define success metrics for on-site coordinator model.**

| Metric | Success | Warning | Fail |
|---|---|---|---|
| Score submission compliance | >90% same night | 70-90% within 24h | <70% or admin chasing |
| Check-in usage | >80% self-check-in | 60-80% | <60% |
| Score disputes | <5% flagged | 5-15% | >15% |
| Player satisfaction (post-season) | >4/5 avg | 3-4/5 | <3/5 |
| Group assembly time | Groups playing <15 min after tee time | Some confusion, coordinator resolves within 15 min | Coordinator overwhelmed, founders intervening |

If Week 1 and Week 2 both hit "Fail" on 2+ metrics, expand coordinator responsibilities or add a second coordinator for Week 3 onward. Don't wait until end of season. After Season 1, evaluate whether a volunteer League Captain model (Phase 2) can maintain these metrics at lower cost.

### Acceptance Criteria

- [ ] Player Hub PWA deployed and tested with player authentication
- [ ] Real-time "Check In" button functional in Player Hub (writes to Supabase, notifies coordinator)
- [ ] Course transition workflow tested: Player Hub shows "Course 2" after 9-hole submission
- [ ] Puttshack staff briefing delivered before Week 1 (includes transition timeline and Course 2 guide)
- [ ] "What to Expect" player guide included in welcome sequence (mentions Player Hub, course transition, 9-hole scoring)
- [ ] No-show notifications integrated into Player Hub (not just SMS)
- [ ] Success/fail metrics documented and shared with founders before Week 1
- [ ] Transition timeline stress-tested with mock 17-group setup
- [ ] Week 2 debrief scheduled to evaluate metrics and course transition execution

---

## Risk 4: Puttshack Capacity Conflict With No Written Agreement

**Status:** Open. Puttshack "open access" is verbal. No written confirmation of course reservation, insurance requirements, or conflict escalation.

### The Problem

On any given league night, Puttshack could be unexpectedly busy. Walk-in customers generate immediate revenue; league players already paid (through Fever). If a venue GM has to choose between turning away walk-ins or disrupting a league group, the walk-ins win every time. A single disrupted league night where players can't play damages trust permanently.

### Mitigation Plan

**A. Get a written agreement — but scope it practically.**

A full legal contract is ideal but may not be realistic for a pilot. At minimum, get an email from the Puttshack COO or regional manager confirming:

1. PL can use [X specific courses] on [specific day/time] for league play
2. Puttshack will not assign walk-ins to reserved league courses during league hours
3. A named Puttshack staff contact for league night coordination
4. What happens if a course is unavailable (equipment failure, unexpected event): PL gets an alternate course, or the session is rescheduled
5. **Check-in and kiosk process:** Confirmed verbally by Puttshack (players check in via name lookup on kiosk; kiosk displays group assignment and course; RFID ball distribution works as expected).

An email is not a contract, but it creates a documented expectation. If Puttshack won't put this in writing, that's a signal about how reliable the arrangement is.

**B. Choose off-peak nights that minimize conflict and send check-in reminders 30-60 minutes before event.**

The plan says "Sunday-Wednesday." Pick the single quietest night based on Puttshack's own traffic data. Ask the venue manager: "Which night has the most unused course capacity?" That's your league night. Don't pick the least-bad night — pick the night where conflict is nearly impossible.

Send players a check-in reminder 30-60 minutes before tee time: "Your group starts in [X] minutes at [course]. Tap Player Hub to check in or let us know if you can't make it." This gives latecomers time to confirm or the coordinator time to adjust groups.

**C. Build a cancellation/reschedule protocol before you need it.**

| Scenario | Who Decides | Player Communication | Financial Impact |
|---|---|---|---|
| Course unavailable, alternate course available | Coordinator + Puttshack staff | SMS + Player Hub: "Course change tonight — you're now on [X]. Same time, same group." Update Player Hub in real-time. | None |
| Venue unexpectedly closed or fully booked | Founders | SMS + Player Hub notification: "Tonight's session postponed to [date]. Your season extended by one week." | Season extends. No refunds. |
| Recurring capacity conflicts (2+ in a season) | Founders | Direct communication. Offer options. | Evaluate venue viability. Consider alternate Puttshack location. |

**D. Have a backup venue identified.**

Not a formal agreement — just know which other Puttshack location in the DMA could host a league night if the primary location has persistent issues. This is a 30-minute research task, not a commitment.

### Acceptance Criteria

- [ ] Written confirmation (email minimum) from Puttshack contact for course reservation on league nights
- [ ] Specific night and time chosen based on Puttshack traffic data
- [ ] Named Puttshack staff contact for league night coordination
- [x] On-site staffing resolved: Founders (Amanda + Bryan) attending all MVP league nights. Post-MVP: evaluate Puttshack staff or MyPanda.
- [ ] Check-in reminder workflow configured in GHL (30-60 min before tee time)
- [ ] Cancellation/reschedule notifications integrated into Player Hub + SMS templates pre-built in GHL
- [ ] Backup Puttshack location identified (not committed, just identified)

---

## Risk 5: Fever Deal Doesn't Close or Doesn't Support the League Model

**Status:** Fever NOT YET SIGNED as of April 13. Amanda is negotiating with contract considerations. Multiple open questions (signing timeline, season pass product mapping, data export terms, revenue split). WeLevel/Stripe fallback identified but not built. Integration mode resolved (April 17, confirmed Session 26 Phase 0): **polling the Reporting API every 30-60 min is permanent for MVP** per Fever-API-Integration-Reference.md. Fever does not expose public webhooks today; webhook delivery is a Phase 2 roadmap ask, not an MVP assumption. CSV remains a tested runbook, not a live code path.

### The Problem

Fever provides two things: discovery (marketplace audience) and payment processing. If Fever doesn't sign, PL loses the discovery channel and must drive all traffic itself. The fallback (WeLevel + Stripe) handles payment but not discovery. Without Fever's marketplace, filling 24-48 seats at Season 1 depends entirely on PL's own marketing, which has no proven channel.

### Mitigation Plan

**A. Set a Fever decision deadline.**

Fever is blocking the build timeline. Every week without a signed agreement is a week the registration listing can't go live. Set a deadline: if Fever is not signed by [date], switch to the WeLevel/Stripe fallback and commit to that path. Don't hold the pilot hostage to a partnership negotiation.

Recommended deadline: 3 weeks before the target Season 1 start date. This gives 1 week to set up the WeLevel registration funnel + 2 weeks of registration window before Week 1.

**B. Build the WeLevel/Stripe fallback in parallel, not as a contingency.**

The fallback is not complex. WeLevel already has:
- Stripe connected
- A "Putters League" 3-step funnel (landing page -> payment -> group setup)
- Email/SMS workflow capability

Building the fallback means:
1. Configure the existing PL funnel for league enrollment ($75 Stripe product)
2. Set up a post-purchase GHL workflow (confirmation email, profile form, welcome sequence)
3. Connect the Stripe webhook to create a row in Google Sheets (via GHL webhook or Zapier)

Estimated effort: 4-6 hours. This is cheap insurance. If Fever signs, you don't use it. If Fever doesn't sign, you launch on time.

**C. Solve discovery independently of Fever.**

Even if Fever signs, PL should not depend entirely on Fever for filling seats. Season 1 demand generation options that don't require Fever:

| Channel | Effort | Expected Reach | Cost |
|---|---|---|---|
| Puttshack in-venue QR codes (already exist) | Low — update destination URL | Everyone at that Puttshack location | $0 |
| Puttshack cross-promotion (staff mentions, signage) | Low — depends on Puttshack relationship | Existing Puttshack customers | $0 |
| WeLevel social media (already contracted) | Low — WeLevel handles execution | PL's existing social audience | $0 (included in WeLevel contract) |
| Local Facebook/Instagram ads (geo-targeted to venue DMA) | Moderate — create ad, set targeting | 5,000-20,000 impressions per $50 | $50-200 |
| Word of mouth from past PL tournament players | Low — email blast | PL's existing player base (44 contacts in WeLevel) | $0 |

If Fever provides 50%+ of registrations, great. If Fever provides 0%, PL still has paths to 24 players. The 24-player minimum is achievable through direct channels for a single location.

**D. Reconcile Fever → Supabase with a staging table and idempotency key, regardless of delivery mode.**

Whether MVP runs on polling (default), webhook (if Fever agrees in contract), or CSV runbook (fallback), the reconciliation pattern is the same and provides cheap insurance against double-writes, missed rows, and retry storms:

1. **Staging table (`fever_staging`)** receives every raw payload with a unique constraint on `fever_transaction_id`. Re-delivery of the same transaction is a no-op.
2. **Idempotent resolution step** reads from staging, creates or updates the canonical `players` and `enrollments` rows, and marks the staging row `processed_at`.
3. **Ack-fast design for any inbound call** (if webhooks land): respond 200 as soon as the staging row is written. Do not block on downstream GHL sync.
4. **Replay is a one-command admin action**: re-run the resolution step against any staging rows where `processed_at IS NULL` or `processing_error IS NOT NULL`.

This pattern means "what delivery mode is Fever actually using?" becomes a deployment detail, not a design decision. Polling, webhook, and CSV all drop rows into the same staging table. The resolution logic is unchanged.

**E. Protect the data relationship regardless of Fever outcome.**

Whether Fever signs or not, PL must own the player relationship from the moment of registration:

- If Fever: confirm the 4 contract terms (export, direct contact, retention, no resale) before signing. If Fever won't agree, use Fever for discovery only and capture player identity through the PL onboarding form (email + phone collected independently).
- If WeLevel/Stripe: PL owns all data by default. No third-party data risk.

### Acceptance Criteria

- [ ] Fever decision deadline set and communicated to owners
- [ ] WeLevel/Stripe fallback funnel configured and tested (4-6 hours of work)
- [ ] At least 2 non-Fever demand generation channels activated before registration opens
- [ ] Fever contract terms (if signed) include the 4 data requirements
- [ ] Registration can go live within 1 week of the Fever decision, regardless of outcome

---

## Operational Maintenance Items

Items tied to auth-provider and partner-integration cadence that must be tracked as recurring operational work, not one-time MVP tasks. These are not severe enough to kill the pilot, but silent failure modes mean they must live in a maintenance log, not a one-time checklist.

### Apple Sign-In: `.p8` Key Rotation (6-month cadence)

Apple's web-based OAuth flow requires regenerating the Supabase Auth client secret from the `.p8` signing key every 6 months. If the secret expires, every "Sign in with Apple" attempt fails (Supabase returns an auth error; the button appears broken to the user). The failure is silent for anyone not actively attempting Apple sign-in, which means it surfaces as a drop-off in Apple-authed player registrations, not an alert.

**Mitigation:**
- Recurring calendar reminder at month 5.5 from the Supabase Auth provider configuration date. Owner: Josh.
- Regeneration steps: download `.p8` from developer.apple.com → generate client secret JWT → paste into Supabase Auth Settings → Apple provider.
- Do not run the regeneration flow in Safari; the browser-based secret-generation tool fails there. Use Chrome or Firefox.
- Covered under PL-008 (Auth Defense in Depth) acceptance criteria.

### Apple Sign-In: First-Sign-In Name Capture

Apple returns the user's full name on the first sign-in only. On every subsequent sign-in, the name payload is null. If the auth callback does not persist the name on first sign-in, Apple-authed players permanently lose their full name in the `players` table; they appear as "Apple User" or with blank name fields.

**Mitigation:**
- Auth callback reads `user.name` on first Apple sign-in and calls `supabase.auth.updateUser({ data: { full_name } })` before redirecting to the Player Hub profile.
- CI test: mock a first-sign-in payload and a second-sign-in payload, verify `full_name` is persisted on first and unchanged on second.
- Covered under PL-008 acceptance criteria.

### Fever Data-Completeness Monitoring

`Buyer.email` and `Owner.email` are nullable on every Fever Reporting API record. If Fever's fill rate on these fields degrades (for example, after a Fever checkout UX change), the `fever_staging` admin-review queue backs up and founders must resolve identity manually before players can complete onboarding.

**Mitigation:**
- Admin dashboard exposes "partial-PII orders" counter (see Technology-Plan §4 Partial-PII handling).
- Monthly review: if the partial-PII rate exceeds 5% of incoming Fever rows, escalate to Amanda as a Fever contract-ask (data-completeness SLA).
- Covered under PL-020 (Fever integration) and PL-080 (admin dashboard) scope.

### GHL Webhook Signature and Replay Protection (G-W-2)

GoHighLevel signs webhook payloads with **RSA-SHA256** (not HMAC) against a published public key delivered in the `x-wh-signature` header. A handler that defaults to HMAC validation fails silently for every event. GHL warns the public key can rotate. Replay protection is not documented at the GHL layer.

**How this splits between the SDK and PL:**

The official GoHighLevel TypeScript SDK (`@gohighlevel/api-client`, adopted during Session 26 Phase 0) owns signature verification end-to-end. PL does not hand-roll RSA verification. The SDK's webhook helper verifies the signature, raises on mismatch, and exposes the parsed payload to PL's handler.

What stays on PL's side:

1. **Public-key rotation runbook.** Monitor GHL partner announcements (Slack, email newsletter, partner portal) for key-rotation notices. On notice, fetch the new PEM via the SDK's key-loader helper, persist it in Supabase config (not hardcoded in code), and alert if any webhook fails verification during the cutover window. Owner: Josh. Cadence: reactive, not scheduled.
2. **Replay protection.** PL's webhook handler dedupes on `webhookId` using a Supabase table (or a short-TTL cache) and rejects any event whose `timestamp` field is more than 5 minutes in the past. This is PL code, not SDK code.
3. **`AppInstall` / `AppUninstall` lifecycle handling.** Each install writes a new row to `oauth_tokens` keyed on `location_id`; each uninstall deletes the row. Contact-sync code must resolve the token by `location_id` before calling, and surface a clear error in the admin dashboard if no token exists.

**Covered under:** PL-008 (Auth Defense in Depth) and PL-090-new (GHL Sync Pipeline).

### Facebook Sign-In: App Review Pending (G-S-2)

Facebook Login requires App Review (1 to 5 business days) before a Facebook App can request the `email` permission from non-developer users. Without a completed review, Facebook returns no email to Supabase Auth and sign-in fails silently for every non-tester. The `email` Use Case must also be explicitly enabled in the Facebook dashboard under Use Cases → Authentication and Account Creation.

**MVP posture:** Google and Apple ship at launch. Facebook is hidden from the sign-in screen until App Review clears. Two paths forward:

- **Path A (default).** Ship MVP with Google and Apple only. File the Facebook App Review package during Phase 7 (Development Kickoff). Enable Facebook in a follow-up release once `public_profile` and `email` both show "Ready for testing" in the Facebook dashboard. This is the current PL recommendation and does not block the Season 1 launch.
- **Path B.** Delay public launch until Facebook App Review clears. Only recommended if Fever or player acquisition data shows a meaningful segment of prospective players who sign in with Facebook but not Google or Apple. No evidence for this today.

**Mitigation:**
- Supabase Auth Facebook provider left unconfigured at MVP launch.
- App Review submission package (privacy policy URL, data-use declaration, short demo video, test account) assembled during Phase 7. Owner: Josh.
- Verification step before enabling: confirm in Facebook dashboard that both `public_profile` and `email` show "Ready for testing."
- Calendar reminder at 14-day mark post-submission to check status.
- Covered under PL-005 (Supabase Auth) and PL-089 (Supabase Auth Integration).

---

## Implementation Sequence

These risks are not independent. The mitigation work has dependencies:

```
Week -6 (6 weeks before Season 1 target):
├── Set Fever decision deadline (Risk 5A)
├── Begin building WeLevel/Stripe fallback (Risk 5B)
├── Request Puttshack written confirmation — course reservation + insurance (Risk 4A)
└── Start drafting admin runbook (Risk 1B)

Week -5:
├── Fever decision deadline hits → commit to Fever or fallback
├── Choose league night based on Puttshack traffic data (Risk 4B)
└── Design Supabase schema and Player Hub authentication (Risk 2A, Risk 3A)

Week -4:
├── Registration goes live (Fever or WeLevel/Stripe)
├── Build Supabase backend (players, groups, scores, pairings tables)
├── Deploy Player Hub PWA to `play.puttersleague.com` (Risk 3A)
├── Build admin dashboard (Fever import, pairings, dispute review)
├── Activate non-Fever demand channels (Risk 5C)
└── Complete admin runbook (Risk 1B)

Week -3:
├── Founders dry run admin dashboard against real test data (Risk 1D)
├── Build no-show notification workflows in Player Hub + GHL SMS (Risk 3C, Risk 3D)
├── Test course transition in Player Hub (Risk 3E)
└── Load test score submission to Supabase (Risk 2D)

Week -2:
├── Deliver Puttshack staff briefing (includes course transition timeline) (Risk 3B)
├── Send "What to Expect" guide to registered players (includes Player Hub walkthrough) (Risk 3C)
├── Founders dry run: walk through the entire admin dashboard workflow (Risk 1D)
├── Configure check-in reminder workflow (30-60 min before tee time) (Risk 4B)
├── Build cancellation/reschedule notification templates (Player Hub + SMS) (Risk 4C)
└── Confirm success/fail metrics with founders (Risk 3D)

Week -1:
├── Final registration count check (go/no-go at 20+ players)
├── Generate pairings in admin dashboard, publish to Supabase + Player Hub
├── Founders + Puttshack staff contact pre-brief (course reservation, transition plan)
├── Pre-warm Vercel endpoints (health check call 10 min before tee time)
└── Pre-league-night systems check (Player Hub login, Supabase data, GHL workflows, admin dashboard)

Weeks 1-4: League nights. Founders (Amanda + Bryan) attend in person as on-site coordinators.
```

---

## What This Plan Does NOT Address

These are real risks that don't make the top 5 but should be tracked:

- **Pricing sensitivity.** $75/player for 4 weeks of mini golf may be too high or too low. No way to know until registration opens. Mitigation: watch conversion rate in the first 48 hours of the listing. If <10 signups in week 1, consider a lower price point or early-bird discount.
- **Score photography failure rate at 9-hole mark.** Puttshack scoreboards reset between courses. Players must photograph the Course 1 scorecard before the reset. If the board cycles early, the score is lost. Mitigation: include "photograph your scorecard before moving to Course 2" in the player guide. Consider a backup: allow manual score entry in Player Hub if the photo is not readable.
- **GHL workflow reliability + Player Hub outage.** SMS/email delivery is dependent on WeLevel's GHL instance. If a critical SMS (group assignment, check-in reminder) doesn't deliver, or if Player Hub is down, players show up uninformed. Mitigation: test every workflow end-to-end with real phone numbers before Week 1. Have backup phone communication plan (founders call/text stragglers on league night if Player Hub or GHL fails). Consider pre-sending group assignments 2 days before (not just day-of).
- **Multi-ticket onboarding (PL-023).** ~~A buyer purchases 4 passes. Only the buyer is in the system.~~ **Resolved (Session 12).** Feature spec written in Technology-Plan section 4C-2: buyer receives post-purchase invite link → forwards to group → each person creates account and auto-joins group → pre-formed pairing. Included in MVP scope and effort estimate.
