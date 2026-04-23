# Pilot MVP: Scope and Build Activities

**Date:** April 2, 2026
**Goal:** Run one real Puttshack league night with 50-100 players using the PL app.
**Timeline:** 10-12 weeks
**Scoring mode:** Puttshack round-total only (points, higher is better)

---

## Build Blocks

### Block 1: Foundation (Weeks 1-2)

**What it is:** A running app on a real phone with auth, navigation, and a connected backend. No features yet, just the skeleton everything else attaches to.

**Activities:**

1. Initialize git repo at project root
2. Scaffold Expo project with TypeScript and Expo Router (file-based routing)
3. Set up the design system: colors, typography, spacing from the Kinetic Course spec
4. Create Supabase project: database, auth, storage bucket
5. Run database migrations for core tables:
   - `players` — user accounts
   - `locations` — venues (Puttshack locations)
   - `courses` — specific courses at a venue
   - `leagues` — multi-week league definitions
   - `enrollments` — player-to-league registration + payment status
   - `events` — single league nights
   - `rounds` — rounds within an event
   - `pairings` — player pairs per round
   - `scores` — the main scoring table with verification fields
   - `push_tokens` — notification device tokens
   - `admin_actions` — audit trail
6. Configure Row-Level Security policies on all tables
7. Build auth flow: Apple Sign-In + Google Sign-In + email magic link via Supabase Auth
8. Build player profile creation on first sign-in (auto-create player record from auth)
9. Build bottom tab navigation: Events, My Leagues, Leaderboard, Profile
10. Build Profile screen: name, display name, division selection
11. Deploy Next.js API project to Vercel (empty routes, connected to Supabase via service role)

**Done when:** You can sign in on your phone, see tabs with empty screens, and your player record exists in Supabase.

**Key files created:**
- `app/(tabs)/` — tab screens
- `app/auth/` — sign-in screens
- `src/lib/supabase.ts` — client init
- `src/stores/auth.ts` — Zustand auth store
- `supabase/migrations/` — SQL migration files
- `api/` — Next.js API project root

---

### Block 2: League Discovery and Enrollment (Weeks 3-4)

**What it is:** A player finds a league, pays $75, and is enrolled. This is the revenue engine.

**Activities:**

1. Build league listing screen — browse available leagues, filtered by location
2. Build league detail screen — venue info, dates, time, price, player count, divisions
3. Set up Stripe: create product + price for league fee, configure webhook endpoint
4. Build `/api/payments/create-checkout` — creates Stripe Checkout session for a league
5. Build `/api/payments/webhook` — receives Stripe payment confirmation, creates enrollment record, marks payment as `paid`
6. Build enrollment confirmation screen + prompt for push notification opt-in
7. Build "My Leagues" tab — enrolled leagues, upcoming nights, enrollment status
8. Build QR code deep linking: `puttersleague.com/join/{league_id}` opens league detail screen
9. Seed test data: create a Puttshack location, a course, and a test league in Supabase

**Done when:** You can scan a QR code, see a Puttshack league, pay $75 in Stripe test mode, and see yourself enrolled in My Leagues.

**Key files created/modified:**
- `app/(tabs)/events/` — league listing and detail
- `app/(tabs)/leagues/` — My Leagues view
- `api/payments/create-checkout.ts`
- `api/payments/webhook.ts`
- `src/services/stripe.ts`

**Risk:** Stripe integration. First-time setup involves Stripe Dashboard configuration, webhook signing secret, Apple Pay entitlement. Budget extra time for testing every payment state (success, failure, refund).

---

### Block 3: Puttshack Round-Total Scoring (Weeks 5-7)

**What it is:** The core product. A player enters their Puttshack point total, their partner verifies it, the score is finalized. This block has the most moving parts.

**Subblock 3A: Score Entry (Week 5)**

1. Build round-total scorecard screen: two inputs for 9-hole point totals, computed 18-hole total
2. Build local SQLite score queue (offline-first):
   - Create on-device `score_queue` table
   - Score saves to SQLite instantly on submit
   - Display sync status indicator ("Saved" / "Syncing" / "Synced")
3. Build score submission flow: tap Submit, confirm dialog, lock editing
4. Build `/api/scores/sync` — batch upload from offline queue with validation
   - Validate point ranges (each 9-hole session: 100-500)
   - Upsert to `scores` table
   - Return sync results per score
5. Build sync trigger logic: on submit, on app foreground, on connectivity change

**Subblock 3B: Partner Verification (Week 6)**

1. Build partner score view: read-only display of your partner's submitted score
2. Build verify button: partner taps to confirm the score is accurate
3. Build `/api/scores/verify` — marks score as `verified_by_partner`, timestamps it
4. Build admin escalation: if partner doesn't verify within 30 minutes, score auto-locks and enters admin queue
   - Background timer or server-side scheduled check
   - Set `auto_locked = true`, `auto_locked_at` timestamp
5. Build partner dispute flow: partner taps "Dispute" instead of verify
   - Partner enters their version of the score + optional notes
   - Both versions stored, score enters admin queue
   - Build `/api/scores/dispute`
6. Build score status tracker screen: shows current state of your score (submitted, awaiting verification, verified, disputed, admin review)
7. Wire up Supabase Realtime subscription: player gets instant update when partner verifies or disputes

**Subblock 3C: Admin Score Controls (Week 7)**

1. Build admin score queue view: list of scores needing attention (auto-locked, disputed, flagged)
2. Build admin score override: admin can set final score with required reason field
3. Build `/api/admin/scores/override` — updates score, logs to `admin_actions`, increments version
4. Build notification to player when their score is overridden (in-app + push)

**Done when:** Two players on two phones enter round-total scores, partner verifies, scores appear as finalized in the database. Admin can override a disputed score.

**Key files created/modified:**
- `app/scoring/round-total.tsx` — score entry
- `app/scoring/partner-verify.tsx` — verification flow
- `app/scoring/score-status.tsx` — status tracker
- `app/admin/score-queue.tsx` — admin review queue
- `src/lib/offline/` — SQLite queue + sync engine
- `src/stores/scoring.ts` — Zustand scoring store
- `api/scores/sync.ts`, `api/scores/verify.ts`, `api/scores/dispute.ts`
- `api/admin/scores/override.ts`

**Risk:** Partner verification timing. The 30-minute auto-lock needs either a server-side cron job (Vercel Cron) or a client-side check that runs when the admin opens the queue. Server-side is more reliable.

---

### Block 4: Random Pairing + Admin Override (Week 8)

**What it is:** Before a league night starts, the system pairs players into groups of 2 and assigns tee times. Admin can manually adjust.

**Activities:**

1. Build `/api/admin/pairings/generate` — random pairing algorithm:
   - Takes all enrolled players for an event
   - Shuffles the list
   - Pairs into groups of 2 (odd player out gets paired with admin or added to a group of 3)
   - Assigns sequential tee times based on venue start time + interval
   - Writes to `pairings` table
2. Build admin pairings view: shows generated pairs with tee times, drag-to-swap or manual edit
3. Build admin manual pair adjustment: swap players between pairs, change tee times
4. Build player pairing notification: after pairings are generated, notify players of their partner and tee time
5. Build "My Pairing" view in the player app: who your partner is, your tee time, for the upcoming event

**Done when:** Admin generates pairings for a test event. Players see their partner and tee time. Admin can swap players between pairs.

**Key files created/modified:**
- `api/admin/pairings/generate.ts`
- `app/admin/pairings.tsx` — admin pairing management
- `app/(tabs)/leagues/pairing-detail.tsx` — player's view of their pairing

**Complexity note:** For the pilot, this is a simple random shuffle. No friend requests, no group-of-4 logic. If a player insists on being with someone specific, the admin swaps manually. This is a deliberate simplification. The friend-request pairing engine is Phase 1 scope.

---

### Block 5: Per-Night Leaderboard (Weeks 9-10)

**What it is:** A live leaderboard that updates as scores come in during a league night. Grouped by division.

**Activities:**

1. Build leaderboard computation logic:
   - Query all verified scores for the active event's round(s)
   - Sort descending (higher points = better for Puttshack)
   - Group by division (Pro, Amateur, Women's)
   - Compute rank within division
2. Build leaderboard screen: ranked list with player name, score, division, rank position
3. Build "Your Position" indicator: highlight current player's row, show "You are 5th of 32"
4. Wire up Supabase Realtime: leaderboard recomputes when any score in the event changes
5. Build `/api/leaderboard/:eventId` — server-computed leaderboard as fallback/initial load
6. Handle unverified scores in display: show with "pending verification" indicator, don't include in final rankings

**Done when:** During a simulated league night, scores entered on one phone update the leaderboard on another phone within seconds. Division filtering works.

**Key files created/modified:**
- `app/(tabs)/leaderboard/` — leaderboard screens
- `src/lib/scoring.ts` — leaderboard computation utility
- `api/leaderboard/[eventId].ts`

---

### Block 6: Admin Event Controls (Week 10)

**What it is:** The tools PL staff need to run a league night from their phone.

**Activities:**

1. Build admin event creation screen: pick league, set date, course, start time
2. Build admin round controls: Start Round (sets status to `active`), End Round (sets to `completed`)
3. Build admin all-scores dashboard: grid showing every player's status:
   - Not started / Scoring in progress / Submitted / Awaiting verification / Verified / Disputed
   - Color-coded for at-a-glance status during a live event
4. Build admin broadcast notification: send push to all players in an event ("Round 1 starting in 10 minutes")
5. Build admin event status view: player count, scores submitted vs total, pairings generated status

**Done when:** Admin can create an event, generate pairings, start a round, monitor all scores in real time, end the round, and broadcast a message.

**Key files created/modified:**
- `app/admin/events/` — create/manage events
- `app/admin/dashboard.tsx` — live event monitoring
- `api/admin/events/create.ts`
- `api/admin/rounds/start.ts`, `api/admin/rounds/end.ts`
- `api/admin/notify.ts`

---

### Block 7: Offline Sync and Push Notifications (Week 11)

**What it is:** Hardening the offline score queueing (basic version built in Block 3) and wiring up push notifications end-to-end.

**Activities — Offline:**

1. Add sync retry with exponential backoff: 5s, 15s, 30s, 60s, then every 5 minutes
2. Add background sync on connectivity change (NetInfo listener)
3. Add sync status badge on the app tab bar ("2 scores pending")
4. Add conflict notification: if admin overrode a score while player was offline, show what changed and why
5. Test airplane mode flow end-to-end: enter score offline, turn off airplane mode, verify score appears on leaderboard

**Activities — Push Notifications:**

1. Set up Expo Notifications + FCM configuration
2. Build push token registration: on login and on notification opt-in, save Expo push token to `push_tokens` table
3. Build server-side push send utility (Expo Push API)
4. Wire up notification triggers:
   - Pairings posted (your partner and tee time)
   - Round starting
   - Partner submitted a score (go verify)
   - Your score was verified
   - Your score was disputed
   - Admin override applied to your score
   - Admin broadcast message
5. Build in-app notification display for when the app is in the foreground

**Done when:** Full offline cycle works. Push notifications fire for all triggers. Tested on a real device.

---

### Block 8: Polish and Pilot Prep (Week 12)

**What it is:** Getting from "works in testing" to "works at a real Puttshack with 50-100 players."

**Activities:**

1. UI polish pass:
   - Loading states for every async operation
   - Empty states ("No leagues available in your area")
   - Error states with retry actions
   - Pull-to-refresh on lists
   - Keyboard avoidance on input screens
2. Performance test with realistic data: seed 100 player records, 50 pairings, 100 scores. Verify leaderboard renders quickly.
3. App Store prep:
   - App icon and splash screen
   - Screenshots for App Store listing
   - App description and keywords
   - Privacy policy (data collected: name, email, scores)
   - Submit to Apple for review (budget 1-2 weeks for approval)
4. TestFlight distribution to PL team for internal testing
5. Create venue instruction sheet: one-pager for the Puttshack kiosk person explaining the app, QR codes, how to help players, who to escalate to
6. Dry run: run a mock league night with 5-10 friends. Full flow from registration through scoring to leaderboard. Document every issue.
7. Schedule the real pilot date at Puttshack

**Done when:** App is on TestFlight, dry run completed with issues fixed, pilot date is on the calendar.

---

## What's Explicitly Not Built

These are conscious scope cuts, not oversights. Each one has a reason.

| Feature | Reason it waits |
|---------|----------------|
| Hole-by-hole scoring | Puttshack uses round-total points. No venue needs this mode yet. |
| Fever webhook | Spec not finalized. Direct Stripe registration works for pilot. |
| WeLevel leaderboard sync | Integration format TBD. Results live in-app only. |
| Friend-request pairing | Adds constraint satisfaction complexity. Random + admin swap covers pilot. |
| Per-league cumulative leaderboard | Requires multiple weeks of data. Build after first league night. |
| Photo verification upload | Optional fallback. Not critical for pilot where kiosk person is present. |
| Tournament registration | Separate flow from leagues. Leagues are the pilot focus. |
| National leaderboard | Phase 2. |
| Social features | Phase 2. |

---

## Dependencies and Blockers

| Dependency | Status | Impact if unresolved |
|-----------|--------|---------------------|
| Supabase project created | Not started | Blocks all backend work |
| Stripe account + test mode | Not started | Blocks Block 2 (enrollment) |
| Apple Developer account | Assumed active | Blocks App Store submission and Apple Sign-In |
| Puttshack venue details (address, course names, scoring) | Partially known | Need exact data to seed the database |
| Pilot date confirmed with Puttshack | Not scheduled | Need 2-3 weeks of App Store buffer before pilot |

---

## Rough Hour Estimates per Block

| Block | Scope | Hours |
|-------|-------|-------|
| 1. Foundation | Scaffold, DB, auth, nav | 50-70 |
| 2. League Discovery + Stripe | Browse, pay, enroll | 50-70 |
| 3. Scoring Engine | Entry, verification, admin override | 80-110 |
| 4. Pairing | Random pairs, admin swap, tee times | 25-35 |
| 5. Leaderboard | Per-night, real-time, divisions | 35-50 |
| 6. Admin Controls | Event mgmt, monitoring, broadcast | 35-50 |
| 7. Offline + Push | Sync hardening, notifications | 40-55 |
| 8. Polish + Pilot Prep | UI, App Store, dry run | 35-50 |
| **Total** | | **350-490** |

This is roughly 40% less than the original 550-700 hour estimate because we removed Fever, WeLevel sync, hole-by-hole scoring, friend-request pairing, and the full verification state machine.
