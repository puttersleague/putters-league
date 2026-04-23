# MVP Screen Scope

**Last updated:** April 17, 2026
**Source of truth for:** Which screens are in scope for the Putters League Puttshack MVP, split by audience.

Cross-referenced to `Product-Summary.md` user stories (US-*) and functional requirements (FR-*), `hub-approach-summary.md` sections, and the HTML prototypes in `/screens/`. All visual decisions (palette, typography, elevation, components) follow **DESIGN.md** — "The Kinetic Course."

---

## Player-Facing Screens

Hosted at **play.puttersleague.com**. Mobile-first, 430px max-width card layout (UX-1). PWA with home-screen install.

| # | Screen | Purpose | Prototype | Refs |
|---|---|---|---|---|
| P1 | Sign-In / Auth | Google / Apple / Facebook OAuth via Supabase. Entry gate for authenticated screens. | Needed | Tech §Auth |
| P2 | Walk-Up Landing | QR-code entry at the venue. Routes unknown visitors to registration; routes known players to check-in. | `07-walk-up-landing.html` | FR-16 |
| P3 | Profile Registration | First-time setup: display name, **phone (REQUIRED, inline validation)**, skill level, partner preferences, home-screen install prompt. Submission blocks on missing/invalid phone. No "phone pending" state. Phone is the R4 tier-2 tiebreaker; required-at-creation guarantees coverage. | `08-profile-registration.html` | Hub approach §Registration, FR-22 |
| P4 | Invite Registration | Flow used by friends of a multi-ticket buyer to claim their spot and create an account. | `05-invite-registration.html` | FR-14, US-2 |
| P5 | Invite Status (Buyer View) | Multi-ticket buyer sees who has claimed their invite, resends links, tracks open slots. | `06-invite-status.html` | FR-14, US-2 |
| P6 | Hub Home / Dashboard | Logged-in landing. Shows next session, group + tee time, pending actions, live standings snapshot. | Needed | Hub approach §Player Experience |
| P7 | Check-In | One-tap "I'm Here" from SMS link or direct Hub visit. Confirms attendance; shows group + course. | `01-check-in.html` | FR-5, US-5, UX-5 |
| P8 | Score Entry | Photo of Puttshack scoreboard + 9-hole total. Per-course submission. R2 forced-flush between Course 1 and Course 2. | `02-score-entry.html` | FR-6, US-6, UX-2 |
| P9 | Score Verification | Group members confirm or dispute submitted scores. SMS deep link lands here. 30-min auto-accept. | `03-score-verification.html` | FR-7, US-7, UX-6 |
| P10 | Leaderboard | Live per-night and season standings. Publicly shareable URL. Embeddable via iframe on marketing site. | `04-leaderboard.html` | FR-8, FR-9, US-8, UX-3 |
| P11 | Community Join | Post-registration step to connect with the broader PL community (Discord / group channel hand-off). | `09-community-join.html` | FR-2 |
| P12 | Profile (Edit) | Returning-player view to update display name, phone, partner preferences, skill level, notification prefs. Phone remains required; the edit form rejects an attempt to clear phone. | Needed | Hub approach §Registration, FR-22 |

---

## Admin-Facing Screens

Hosted at **play.puttersleague.com/admin**. Role-gated via Supabase RLS + Next.js middleware + CI auth test (D2). Completable by a non-technical founder in ≤15 min per task (UX-4).

| # | Screen | Purpose | Refs |
|---|---|---|---|
| A1 | Admin Sign-In | Role-gated auth layer. Same OAuth providers as player Hub; admin flag enforced server-side. | FR-21 |
| A2 | Admin Home / League-Night Health | R3 single-pane dashboard: Fever sync lag, check-in rate, scores in last 10 min, Realtime connection count, /api error rate. Readable in <30 sec. | FR-20, US-13 |
| A3 | Enrollment / Fever Sync Monitor | Polling status, staged rows, failed imports, identity-merge conflicts (R4). Houses the CSV import runbook fallback. | FR-1, US-9 |
| A4 | Registration Tracker | Who has purchased vs. who has created a Hub account. Drives WL follow-up to stragglers. | Hub approach §Pre-Season |
| A5 | Player Management | Roster list with skill level, partner requests, contact info. Manual-merge UI for identity collisions. Includes **Create Player** flow for admin-originated profile creation (walk-ups, edge cases). Admin Create Player form enforces the same phone-required validation as Hub P3: submission blocks on empty/invalid phone, no "phone pending" state. | FR-10, FR-22, US-12 |
| A6 | Group Assignment | Click "Assign Groups" → review generated pairings → drag-adjust → "Publish." Triggers Hub + WL notifications. | FR-3, FR-4, US-10 |
| A7 | Roster Export | One-click PDF email to Puttshack venue + signed-URL / Google Sheet redundancy path (D8). | FR-11, US-12 |
| A8 | Dispute Queue | Photo on left, submitted scores on right. Accept Original / Override. Status tags align with `scores.score_status` enum: `valid`, `pending_verification`, `disputed`, `disputed_overridden`. **Override is a soft-status action**: the original row is UPDATEd to `disputed_overridden`, and a replacement row is INSERTed with `supersedes` FK pointing at the overridden row. **Never DELETE from `scores`.** Clients subscribe to INSERT and UPDATE on `scores`, never DELETE (Supabase Realtime cannot filter DELETE events). | FR-10, US-11 |
| A9 | Session Detail | Per-night view: attendance, check-ins, groups, score completion %, disputes. Supports on-site coordination on phone/tablet. | US-12, Hub approach §On League Night |

---

## Explicitly Out of Scope for MVP

- Tournament registration screens (FR-17, Low priority — PL-owned end-to-end, post-MVP).
- Native iOS / Android app (post-MVP; Hub PWA carries auth + APIs forward).
- Stripe direct re-enrollment UI inside the Hub (post-MVP; Fever handles MVP payments).
- Multi-venue selector / venue picker (post-MVP; single location for pilot).
- Handicap / player rating views (post-MVP; data structure supports it later).
- Re-enrollment screen inside the Hub — WL owns the email campaign and links back to Fever.
- Admin billing / subscription management (no PL-direct billing in MVP).

---

## Gap Summary vs. `/screens/` Prototypes

**Player — still needed:** P1 Sign-In, P6 Hub Home, P12 Profile (Edit).
**Admin — all still needed:** A1–A9 (no prototypes yet).

These are the next design / prototype candidates before build kickoff.
