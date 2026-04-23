## **Product Summary**

The Putters League Puttshack (PLPS) MVP is a web-based solution that sells structured, recurring putting leagues (League-in-a-Box) to consumers and drives traffic to Puttshack venues. 

Players pay $75 per season (MSRP) with a 100-player cap per league night, get assigned to groups of 2-6, play 18 holes (2 nine-hole courses) at Puttshack on off-peak nights (Sunday through Wednesday) with tee times in the 6:30–7:00 window, self-report scores (9 holes per course, 18-200 points per course) with photo verification, and compete on a live cumulative leaderboard throughout the season. Puttshack delivers the roster via email (player names, groups, courses, tee times) and uses a kiosk for check-in, group/course display, and RFID ball distribution. 

Puttshack provides venue space for free and benefits from increased food and beverage revenue.

## **Elevator Pitch**

* For competitive and casual putting players 

* Who have no way to play in organized leagues at their local putting venue

* Putters League is a turnkey putting league platform

* That provides weekly structured competition, group pairings, live leaderboards, and season standings

* And gives players a reason to come back every week

* Unlike Puttshack's current model (no leagues, no cross-visit tracking, no community)

* Putters League turns one-time visitors into weekly regulars with a competitive social experience

# **2\. Objectives & Success Metrics**

## **Business Goals**

Validate the league-in-a-box model at a single Puttshack location by proving:

* Consumers will pay $75 for a 4-week putting league,   
* The lightweight tech stack can support league operations, and   
* The business model is durable and scalable to multiple locations and leagues

## **Primary KPIs (Season 1 Pilot)**

* **Registration conversion:** N players registered before Week 1 

* **Player retention:** X%+ of registered players attend all league nights

* **Score submission compliance:** \>X% of scores submitted same night

* **Player satisfaction:** \>4.0/5.0 average on post-season survey

## **Secondary KPIs**

* **Check-in usage:** \>80% of players self-check-in via SMS link

* **Group assembly:** Groups assembled and playing within 15 minutes of arrival with coordinator assistance

* **Re-enrollment intent:** \>50% of Season 1 players express interest in Season 2

# **3\. User Stories and Use Cases**

| ID | User Story | Priority | Notes |
| :---- | :---- | :---- | :---- |
| **US-1** | As a player, I want to discover and purchase a league season pass so I can join a league at my local Puttshack. | High | Fever marketplace or PL website. $75 MSRP. |
| **US-2** | As a buyer of multiple passes, I want to invite my group members after purchase so we can all be registered and paired together. | High | Multi-ticket onboarding. Post-purchase link flow. |
| **US-3** | As a player, I want to request a specific group member(s) at registration so I can play with my friends every week. | High | Group composition question (2 registered-together people: own group or rolled into group of 6?) flagged as open question for PL Leadership team. |
| **US-4** | As a player, I want to receive my group assignment and tee time before league night so I know when and where to show up. | High | Email 48h before, SMS 30-60 min before event. Hub also allows proactive check-in. |
| **US-5** | As a player, I want to check in via SMS on league night so my group knows I'm coming. | High | Tap link in SMS reminder. Confirms attendance. |
| **US-6** | As a player, I want to photograph the Puttshack scoreboard and submit my group's scores so they count toward the leaderboard. | High | Mobile web page. Photo \+ score entry. Puttshack points system. |
| **US-7** | As a group member, I want to confirm or dispute the submitted scores so the system prevents cheating. | High | SMS-based verification. 30-min auto-accept. Disputes go to admin. |
| **US-8** | As a player, I want to view the live leaderboard so I can see where I stand in the season. | High | Real-time updates via Supabase Realtime. Embedded on PL website. |
| **US-9** | As an admin, I want Fever purchase data to sync automatically so players get added to the system. | High | Fever Reporting API polling (30-60 min) is the MVP default; Fever does not expose public webhooks, so webhook delivery is a contract ask rather than a build assumption. Polls reconcile into a `fever_staging` table with idempotency keys. CSV import via play.puttersleague.com/admin is runbook fallback only. |
| **US-10** | As an admin, I want to generate pairings and publish them with one click so players receive their group assignments. | High | Pairing algorithm respects partner requests. One-click publish. |
| **US-11** | As an admin, I want to review and resolve score disputes so contested scores don't block the leaderboard. | Medium | Photo on left, scores on right, Accept/Override buttons. Score status indicators: pending, disputed, confirmed, admin override. |
| **US-12** | As an admin, I want to maintain and view an independent roster so I have full control of player data and attendance. | Medium | Admin dashboard view + PDF export. On-site coordinator carries independent roster. Roster delivery has a redundancy path (D8: signed PDF URL or Google Sheet link) so the venue still gets the list if primary email delivery fails. |
| **US-13** | As an admin, I want a single health view on league night so I can see at a glance whether the night is running cleanly. | High | R3 health dashboard: Fever sync lag, check-in rate, score submissions in the last 10 min, Realtime connection count, /api error rate. |

# **4\. Functional Requirements**

## **Core Platform**

| ID | Requirement | Priority | Notes |
| :---- | :---- | :---- | :---- |
| **FR-1** | Poll Fever Reporting API (30-60 min) using async-search two-call pattern; upsert into `fever_staging` via Postgres function `upsert_fever_staging` (`ON CONFLICT (fever_transaction_id) DO UPDATE`); resolve into `players`/`enrollments` via R4 identity model. | High | Player-confirmed email is primary identity key (R4); phone (required at profile creation) is tier-2 tiebreaker; name + order timestamp is tier-3; admin manual-merge fallback. Partial-PII orders (null Buyer/Owner email) sit in admin-review queue. CSV drag-and-drop remains as runbook fallback only. |
| **FR-2** | Trigger onboarding workflow on new player import (welcome email, profile form, community invite). | High | Backend API creates contact in WeLevel/GHL via API. |
| **FR-3** | Run group assignment algorithm: respects group composition requests, solo players re-assigned each week. | High | Groups of 2-6. Manual review before publish. |
| **FR-4** | Publish group assignments and tee times to players via email (48h) and SMS (30-60 min before event). | High | One-click from admin page. |
| **FR-5** | Player check-in: SMS link (30-60 min before) or proactive via Hub. Confirm attendance, receive group and course assignment. | High | Tap link or Hub check-in. Confirms 'I'm Here.' |
| **FR-6** | Score entry via Player Hub: player photographs Puttshack scoreboard, enters 9-hole course total (18-200 points). Per-course submission with a forced-flush prompt between courses (R2). | High | Puttshack scoreboard resets between courses — course-2 entry is gated on a successful course-1 submission. Scores table includes course_number; idempotency key on (group_id, session_id, course_number, client_submission_id). Session total computed. |
| **FR-7** | Score verification via SMS/Hub: group members confirm or dispute submitted scores. 30-min auto-accept. | High | Batch job checks pending scores. |
| **FR-8** | Standings recalculation after score acceptance. Cumulative points across sessions. | High | Standings served from `mv_standings` materialized view (R1) refreshed by debounced Postgres trigger on score insert/update; decouples leaderboard reads from write contention. |
| **FR-9** | Public leaderboard on Player Hub. Per-night and per-league views. Embedded on PL website via iframe. | High | Real-time updates via Supabase Realtime subscribing to `mv_standings`. Reads from Supabase, system of record. |
| **FR-10** | Admin dispute queue: view photo \+ scores side by side. Accept or override. Dispute resolution is **soft-status only**: original row is UPDATEd to `score_status = 'disputed_overridden'` and a replacement row is INSERTed with `supersedes` FK pointing at the overridden row. **Never DELETE from `scores`.** | Medium | Founder-operable. No Sheets interaction required. Admin player view surfaces a `skill_level` field (nullable string, seeded from Fever attribute or edited manually) to support grouping decisions. DELETE events on `scores` would fan out via Supabase Realtime to every connected player (cannot be filtered by RLS/cohort/payload). Clients subscribe to INSERT and UPDATE on `scores` only. |
| **FR-11** | Admin roster delivery: one-click PDF email to Puttshack venue contact, plus a secondary redundancy path (signed PDF URL or Google Sheet link, D8) so the venue still gets the list if primary email delivery fails. | Medium | Weekly roster \+ nightly pairings/tee times. |
| **FR-12** | No-show protocol: reminder 15 min after start time, auto-mark absent if no response. Score submission by a no-show player auto-corrects attendance to "played." | Medium | GHL workflow. On-site coordinator handles group adjustments. |

## **Registration Paths**

| ID | Requirement | Priority | Notes |
| :---- | :---- | :---- | :---- |
| **FR-13** | Puttshack league registration via Fever marketplace or PL website routing to Fever. | High | Fever handles payment ($75 MSRP, NOT YET SIGNED but very likely). PL imports data. |
| **FR-14** | Multi-ticket onboarding: buyer receives post-purchase link, invites group, each person creates account. | High | MVP-critical. Website makes this frictionless. |
| **FR-15** | WeLevel/Stripe fallback registration if Fever deal does not close. | High | 4-6 hours to build. Existing PL funnel in GHL. |
| **FR-16** | Walk-up registration via QR code at venue, routing to PL website. | Medium | Existing QR codes at test Puttshack location. |
| **FR-17** | Tournament registration via PL website with Stripe payment (separate from leagues). | Low | Not MVP. PL-owned end-to-end. No Fever. |

## **Admin & Operations**

| ID | Requirement | Priority | Notes |
| :---- | :---- | :---- | :---- |
| **FR-18** | On-site coordinator roster management: admin dashboard view + PDF export (independent of Puttshack roster). | High | Founders (Amanda + Bryan) for MVP. MyPanda/Puttshack staff post-MVP. |
| **FR-19** | WeLevel/GHL drip campaign setup for post-league nurture. | High | Admin responsibility (ongoing, not one-time setup). Downstream of Supabase. |
| **FR-20** | League-night health dashboard (R3): single-pane admin view with five live signals — Fever sync lag, check-in rate, score submissions in last 10 min, Realtime connection count, /api error rate. | High | Role-gated under play.puttersleague.com/admin. Designed to be readable in under 30 seconds. |
| **FR-21** | Auth defense in depth (D2): Supabase Row-Level Security on all player- and admin-scoped tables, Next.js middleware guarding /admin routes, and a CI auth test that exercises unauthenticated/wrong-role access. | High | Three-layer gate: RLS + middleware + CI test must all pass before production deploy. RLS predicates wrap `auth.uid()` as `(select auth.uid())` for caching; every RLS-referenced column ships with an index in the same migration. Server code reads auth via `getClaims()`, never `getSession()`. |
| **FR-22** | Phone number required at profile creation on every creation path: Player Hub self-serve onboarding AND admin-created profiles. Inline validation; no "phone pending" state. | High | Guarantees R4 tier-2 tiebreaker coverage. Admin console form rejects submission with empty phone (same as Hub). A Fever order with no resolvable phone match does not create a `players` row on its own; it sits in the partial-PII admin-review queue until an admin matches or creates with phone. |
| **FR-23** | GHL integration via official GoHighLevel TypeScript SDK. SDK owns OAuth token rotation, RSA-SHA256 webhook signature verification, and AppInstall/AppUninstall lifecycle. PL owns webhook replay protection (`webhookId` dedupe + 5-min timestamp window) and public-key rotation runbook. | High | Per-location tokens persist in `oauth_tokens` table keyed on `location_id`. Hand-rolled GHL API calls are not used. `ContactDndUpdate` is the authoritative DND event; PL ignores `dnd` field on `ContactUpdate`. |

# **5\. UX/UI Requirements**

Wireframes and working HTML prototypes exist in `/screens/` (check-in, score entry, score verification, leaderboard, invite registration, invite status, walk-up landing, profile registration, community join). The visual system is defined in **DESIGN.md** — "The Kinetic Course": Lexend (headers) + Plus Jakarta Sans (body), a verdant green palette anchored on `primary` `#206d00` and `primary-container` `#38b000`, no 1px borders (surface-shift hierarchy), ambient shadows, and a 430px max-width mobile frame. DESIGN.md is the source of truth for all visual decisions; this section describes *functional* UX requirements only.

| ID | Requirement | Priority | Notes |
| :---- | :---- | :---- | :---- |
| **UX-1** | All player-facing pages must be mobile-first. 430px max-width card layout. | High | QR code entry point. Phone is primary device. |
| **UX-2** | Score entry must work on a single screen: photo upload \+ score field \+ submit. | High | No multi-step wizard. Reduce friction to seconds. |
| **UX-3** | Leaderboard must load in under 2 seconds and be publicly shareable via URL. | High | Vercel-hosted. Embedded on PL website. |
| **UX-4** | Admin pages must be completable by a non-technical person in under 15 minutes per task. | High | Founder-proof design. Admin runbook is the UI spec. |
| **UX-5** | Check-in flow must be completable in one tap from SMS link. | High | No login wall. Token-based auth via SMS link. |
| **UX-6** | Score verification SMS must include a direct link to approve or dispute. | High | One-tap approve. Dispute opens web form. |
| **UX-7** | Group assignment notifications must clearly show: date, time, course, partner names. | Medium | Email and SMS versions. Plain text priority. |

# **6\. Technical, Data & Integration Requirements**

| Area | Requirement | Priority | Notes |
| :---- | :---- | :---- | :---- |
| **Data Store** | Supabase: canonical data store (Leagues, Seasons, Players, Enrollments, Sessions, Groups, GroupMembers, Scores, `mv_standings` materialized view, `fever_staging`, `invite_slots`). Replaces Google Sheets. | High | System of record. Supabase Realtime for live leaderboard. Free tier for MVP; Pro ($25/mo) contingent on load-test outcome or adding a second venue. |
| **Auth** | Supabase Auth: Google/Apple/Facebook OAuth. Players authenticate once at Player Hub. | High | No SMS token fallback for MVP. Integrated with Hub. |
| **Business Logic** | Next.js API routes: group assignment algorithm, scoring engine, standings calculation, contact sync. | High | Replaces Apps Script. Batch processing. |
| **Frontend** | Player Hub (PWA at play.puttersleague.com): leaderboard, score entry, check-in, admin pages. Also hosts admin dashboard at play.puttersleague.com/admin. Next.js on Vercel. | High | Single-page entry point. All player workflows and admin functions. |
| **Leaderboard** | Supabase Realtime: live updates via WebSocket. Real-time standings, no next-day delays. | High | Replaces Vercel KV. System of record is Supabase. |
| **CRM & Comms** | GoHighLevel (via WeLevel): downstream only. Contacts, email/SMS workflows, drip campaigns. | High | $1,500/month existing subscription. Stripe connected. PL Supabase is system of record. |
| **Ticketing & Data Import** | Fever: marketplace discovery, season pass sales, payment processing. Fever Reporting API polling (30-60 min) as MVP default; Fever does not expose public webhooks (webhook is a contract ask). Reconciled into `fever_staging` with idempotency keys. | High | NOT YET SIGNED. WeLevel/Stripe fallback available. CSV import via admin page is runbook fallback only. |
| **Standings in Emails** | Link only, never embed static data. Always point to live leaderboard. | High | Prevents confusion from stale embedded standings. |
| **Analytics** | Supabase logs + Vercel analytics (free tier). | Medium | Track: registration conversion, check-in rate, score submission compliance. |

## **Data Flow**

Player discovers the league in Search/Fever marketplace or PL website. 

Purchases season pass via Fever (white-label checkout). 

PL polls the Fever Reporting API every 30-60 minutes (async-search two-call pattern, exponential backoff, 5-min per-search timeout with admin alert) and upserts results into `fever_staging` via the Postgres function `upsert_fever_staging` (`ON CONFLICT (fever_transaction_id) DO UPDATE`). A separate worker resolves `fever_staging` rows into `players`/`enrollments` using the R4 identity model: player-confirmed email primary, phone (required at profile creation) tier-2 tiebreaker, name + order timestamp tier-3, admin manual-merge fallback. Orders with null Buyer/Owner email route to the admin-review queue. CSV import via the admin page remains as a runbook fallback. 

Backend API creates WeLevel contact via API and triggers onboarding workflow. 

WeLevel sends welcome email, profile form, community invite. 

Backend API runs group assignment algorithm and assigns groups per session. 

GHL/WeLevel workflows send group assignments and reminders (email/SMS). 

Player authenticates at Player Hub via Google/Apple/Facebook (Supabase Auth). 

Players play at Puttshack, photograph scoreboard, submit scores (9 holes per course) via Player Hub. Course-2 score entry is gated on a successful course-1 submission (R2 forced-flush) to respect the Puttshack between-course scoreboard reset. 

Group members verify scores via SMS/Hub. 30-min auto-accept or dispute. 

Backend refreshes the `mv_standings` materialized view (R1) on score acceptance via a debounced Postgres trigger, decoupling leaderboard reads from write contention. 

Leaderboard updates in real-time via Supabase Realtime on Player Hub and embedded iframe.

