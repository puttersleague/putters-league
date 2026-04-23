# The Player Hub: How Putters League Works

**April 18, 2026 | For: Amanda, Bryan, Veronica, Josh | Status: Approved for build (architecture review conditions applied; Phase 0 partner-docs audit propagated)**

---

## What Is the Putters League Puttshack MVP?

The Putters League MVP for Puttshack will be a website at **play.puttersleague.com** where players do everything league-related: check in, enter scores, view the leaderboard, and manage their profile. It works on phones, tablets, and desktops. Players can add it to their home screen so it looks and feels like a native app, but there's nothing to download from the App Store. This may also be referred to as 'the Hub'.

Every player creates one account (Google, Apple, or email magic-link sign-in; Facebook is pending App Review and ships behind a feature flag when approval lands). Once logged in, they see their upcoming session, their group assignment, any pending actions, and live standings. SMS and email reminders link to the Putters League MVP, so players always land in the same place.

Putters League MVP will also have a private dashboard for PL Admins to assign groups, export groups to share with Puttshack, and resolve score disputes.

---

## How It Fits with Our Existing Partners

The Putters League MVP experience is the player-facing product. It connects Fever Ticketing Sales, the WeLevel Marketing Website, CRM and email/SMS campaigns. 

**Fever** handles discovery and ticket sales. 
**WeLevel/WL** sends all emails and SMS. 
**Puttshack** runs the kiosk, RFID balls, and on-site operations. Score entry is player self-report. Groups are pre-assigned with tee times. Amanda and Bryan coordinate on-site for MVP.

## How the Systems Fit Together

**Putters League owns all player data.** The Putters League database (Supabase) is the single source of truth for every player field: email, phone, scores, standings, group assignments, etc.

Each system has a defined role, and PL controls where data goes:

- **Fever** is a collection point. Purchase data flows to PL automatically via Fever's Reporting API, polled every 30-60 minutes and reconciled into a `fever_staging` table keyed on `fever_transaction_id` (idempotent upsert). Fever does not expose public webhooks, so polling is permanent for MVP and a webhook offer is a Phase 2 contract ask. Fever records carry `name` and `email` on buyers and attendees, both nullable; orders with missing email drop into an admin-review queue for manual match. CSV import from Fever's partner portal is the runbook fallback if API credentials lag contract signing.
- **WL/WeLevel** is a distribution channel. PL pushes contact data to WL for email and SMS campaigns. Bounce and unsubscribe events sync back to the PL database so PL knows when a player's contact info is invalid. The WL/GoHighLevel integration uses the official GoHighLevel TypeScript SDK, which handles OAuth token refresh, webhook signature verification, and app install/uninstall lifecycle out of the box; PL owns per-location token persistence and webhook-replay protection.
- **Puttshack** receives the roster via email before each league night. 
- **The Putters League MVP** is where all player interactions happen: Registration, check-in, scores, leaderboard, profile. Every action flows through authenticated API calls to the PL database.

The database is standard PostgreSQL. Data can be exported to CSV, JSON, or connected to any tool. If PL ever moves away from WeLevel/WL, it's an easy port over to the replacement.

---

## The Player Experience

### Registration

1. Player discovers the league (Online Search, Fever, puttersleague.com, QR code at Puttshack) and purchases a league pass ($75) through Fever.
2. When a player purchases, PL pulls the enrollment data from Fever's Reporting API on a 30-60 minute cadence and reconciles into a `fever_staging` table with idempotency keys. The system creates the player record and triggers the welcome email within one polling cycle, no manual step required. Identity resolution follows the Phase 0 tiered model (R4): email is the primary key (player-confirmed at sign-in), phone is the tier-2 tiebreaker (captured at profile completion and stored E.164), name plus account-creation timestamp is tier-3 (informational for admin review), and admin manual-merge is the tier-4 fallback. If API credentials are delayed during contract setup, CSV import from Fever's partner portal serves as the runbook fallback.
3. Player receives a welcome email with a link to the Putters League MVP. They sign in, complete their profile (display name, phone number **required** per PL-080, skill level, partner preferences), and are prompted to add the Putters League MVP to their home screen. The phone field blocks profile completion on collision (409) so the identity-model tier-2 invariant always holds.
4. Multi-ticket buyers get an invite link to share with friends. Each friend creates their own Putters League account.

### League Night

1. **Group assignments published.** In the admin dashboard, admin clicks "Assign Groups." The system takes the registered player list, honors partner/group requests, and distributes players into groups of 2-6 with tee times and course assignments. Admin reviews the result on screen, makes any manual adjustments (e.g., moving a player between groups), then clicks "Publish." At that point, every player sees their group and tee time in the Putters League MVP, WL sends a confirmation message, and the Puttshack roster is ready to export.
2. **Check-in (30-60 min before).** SMS reminder links to the Putters League MVP. Player taps "I'm Here." They can also just open the Putters League MVP URL directly.
3. **Puttshack kiosk.** Player checks in at the venue kiosk, receives RFID ball.
4. **Play Course 1 (9 holes).** Puttshack Trackaball tracks scores on the venue scoreboard.
5. **Score entry, Course 1.** One group member opens the Putters League MVP and enters the group's scores. Other members confirm or flag. **The Puttshack scoreboard resets between courses, so scores must be captured before moving to Course 2.** The Hub enforces this with a forced-flush prompt (R2): course-2 entry is gated on a successful course-1 submission.
6. **Play Course 2 (9 holes) + Score entry.** Same flow. Both course scores are summed automatically. Submissions use an idempotency key on (group_id, session_id, course_number, client_submission_id) so double-taps and retries converge safely.
7. **Leaderboard updates live.** As scores come in throughout the evening, standings update in real time for everyone with the Putters League MVP open. Standings are served from a materialized view (`mv_standings`, R1) refreshed by a debounced Postgres trigger, so the leaderboard stays responsive even under concurrent writes.

### Between Sessions

Players check the Hub anytime for season standings, personal scores, and next week's details. Post-night emails link to the live leaderboard (never embedded standings). End-of-season results and re-enrollment links go out via WL.

---



### Tech Stack

| Layer | Technology | Role |
|---|---|---|
| Player-facing app | Putters League MVP (PWA) | play.puttersleague.com |
| Frontend + API | Next.js on Vercel | Serves the MVP Hub, handles API logic |
| Database + Auth | Supabase | PostgreSQL database, authentication, real-time updates |
| Marketing comms | WL / WeLevel | Email and SMS campaigns (downstream only) |
| Payments | Stripe | Tournament payments (not leagues; Fever handles league passes) |

### Two Websites, Two Purposes

**puttersleague.com** (WeLevel) is the marketing site: it attracts new players and links to Fever for purchase. **play.puttersleague.com** is the player experience: profile, check-in, scores, leaderboard, profile. **play.puttersleague.com/admin** is the admin dashboard: group assignments, roster export, dispute resolution, enrollment monitoring. Players and admins use the same app with the same login; admin features are only visible to authorized accounts. The public leaderboard embeds on the marketing site via iframe.

---

## Admin Responsibilities

*Flat, owner-oriented list lives in [`../../02-owner-meetings/admin-responsibilities.md`](../../02-owner-meetings/admin-responsibilities.md). The groupings below are the narrative view.*

### Pre-Season

- **Fever enrollment sync (automated).** Enrollment data flows from Fever to PL automatically via API. When a player purchases, their record is created and the welcome email triggers within minutes. Admin monitors the sync dashboard for any failed imports or data mismatches. (~15 min/week.) If Fever API delivery is delayed during contract setup, admin falls back to manual CSV import from Fever's partner portal (~15 min per import, minimum 2x/week) until API access is provisioned.
- **Monitor account creation.** The admin dashboard shows a registration tracker: how many players have created Hub accounts vs. still unregistered. Follow up with stragglers via WL. (~10 min/week.)
- **WL campaign setup.** Build and maintain the email/SMS workflows in WL: welcome sequence, weekly reminders, post-night recap (always link to the leaderboard, never embed standings), and re-enrollment campaign. This is configured in WL's workflow builder, not in the PL admin dashboard. Ongoing responsibility.

### Before Each League Night

- **Run group assignment.** Open the admin dashboard, click "Assign Groups." The system generates groups from the registered player list, honoring partner requests. Review the output on screen, drag players between groups if needed, then click "Publish." Players see their assignment in the Hub immediately and WL sends a confirmation message.
- **Send Puttshack roster.** In the admin dashboard, click "Export Roster." This generates a formatted roster (names, groups, tee times, courses) that you email to Puttshack so they can load it into the venue kiosk. A secondary signed-URL or Google Sheet link (D8 roster redundancy) is generated alongside the email so the venue still gets the list if primary email delivery fails.
- **Carry an independent roster.** The on-site coordinator must have their own copy of all player data (admin dashboard on phone/tablet + PDF export). Not dependent on Puttshack's kiosk.

### On League Night

- **On-site coordination.** Amanda + Bryan for MVP. Welcome players, manage group assembly, handle no-shows and walk-ups, coordinate course rotation, resolve issues in real time.
- **Course rotation logistics.** At 100 players in ~17 groups, the transition from Course 1 to Course 2 requires physical coordination: directing groups, ensuring scores are captured before the scoreboard resets, preventing bottlenecks. This needs a venue walkthrough before the first league night.
- **Score dispute resolution.** When a player flags a score, it appears in the admin dashboard's dispute queue. Admin opens the dispute, reviews the submitted photo evidence, and clicks "Accept Original" or "Override" with a corrected score. With authenticated identities, there's no ambiguity about who submitted what. Disputes are soft-status only (`disputed` → `disputed_overridden` with a self-referential `supersedes` link). Score rows are never deleted.
- **League-night health check (R3).** A single-pane admin route shows five live signals: Fever sync lag, check-in rate, score submissions in the last 10 minutes, Realtime connection count, and /api error rate. Designed to be readable in under 30 seconds so the remote admin (or a founder stepping off the floor) can confirm the night is healthy.

---

## Open Questions for PL Leadership

These decisions need input before development starts. Each has a recommended default.

### 1. Fever API Delivery Timeline (Contract)

Fever API access (Reporting API, OAuth 2.0) is a contract requirement, not optional. Fever's own platform documents event-driven APIs for partners and transactions, and third-party integrations (e.g., TicketingHub) already use their API commercially. Fever does not expose public webhooks, so the MVP uses 30-60 minute polling regardless; a webhook offer is a cost-saver, not a build dependency. The question is whether Reporting API credentials must be live at contract signing or can be delivered on a defined timeline. **Recommended:** Include API access as a contractual obligation with a delivery deadline. If Fever needs time to provision credentials, accept a short window where CSV import bridges the gap, but the contract must commit to API delivery, not leave it as a future discussion.

### 2. Group Composition (Groups)

When two people register together as partners, should they play as a 2-person group or be placed into a larger group (up to 6) with their partner request honored? Two-person groups means up to 50 groups at 100 players, more tee time slots needed. Larger groups means ~17 groups, tighter scheduling, more social interaction. **Recommended:** Larger groups for MVP; honor partner requests within them. Revisit based on player feedback.

### 3. Registration Cutoff + Walk-Up Policy (Operations)

When does registration close? And if someone shows up the night of, what happens? These are the same decision. Options range from hard close at 24 hours (no walk-ups) to rolling registration up to event time. **Recommended:** Hard close at 24 hours for clean group assignment, but allow walk-ups on the night as same-day additions to groups with open spots.

### 4. Group Assignment Timing (Timing)

Should group assignments go out 48 hours or 24 hours before league night? Earlier means more prep time for players, but later means more late registrations are included. **Recommended:** Split it: tee times at 48 hours so players know when to arrive, group assignments at 24 hours to include everyone who registered.

---

## Build Scope

| Work Item | Estimated Effort |
|---|---|
| Supabase setup (schema, Auth, Realtime config) | 2-3 days |
| Auth (Google + Apple live; Facebook behind `FEATURE_FACEBOOK_AUTH` flag pending App Review per G-S-2) | 0.5 day |
| Hub shell (tabs, layout, PWA manifest) | 1 day |
| Hub views (check-in, score entry, confirmation, leaderboard) | 1-1.5 days |
| Player context API (powers the home screen) | 0.5 day |
| Profile view + registration (display name, phone **required** E.164, preferences; PL-080 / P3 spec) | 0.5 day |
| Account-purchase linking (Fever email match) | 0.5 day |
| Group assignment algorithm | 1 day |
| Standings calculation | 1 day |
| WL sync pipeline (contacts + bounce/unsubscribe) via official GoHighLevel TypeScript SDK (G-W-2) | 1 day |
| Fever Reporting API polling + `fever_staging` reconciliation (R4 identity model) | 1-1.5 days |
| Architecture review conditions (R1 materialized view, R2 forced-flush, R3 health route, R4 identity doc, R5 revisit list, D2 RLS + middleware + CI test, D8 roster redundancy) | 2-3 days |
| **Total estimated build** | **~12-16 days** |

---

## What This Sets Up for the Future

**Native app:** When PL is ready for iOS/Android (3+ venues, 150+ active players), the Hub's authentication and API routes carry forward directly. Players keep their accounts; zero re-registration.

**Stripe direct for returning players:** Once players are authenticated in the Hub, adding Stripe checkout lets them re-enroll without going through Fever, bypassing the 30% fee on renewals. Fever continues for new player acquisition.

**Multiple venues:** Adding a second Puttshack location is a new row in the database, not a new system.

**Player ratings:** With per-course score data already structured in the database, building a handicap or rating system is straightforward.

---

*Putters League / Player Hub Approach / April 18, 2026*
*Confidential. For internal PL Leadership review only.*
