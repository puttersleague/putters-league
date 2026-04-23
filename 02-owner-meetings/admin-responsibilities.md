# Admin Responsibilities

**Last updated:** 2026-04-18 (Session 27, Phase 1)
**Purpose:** Flat, plain-language list of the human work required to run a Putters League season on the MVP platform. Organized by when the work happens. No RACI, no priority tags, no effort estimates. Compiled from `Product-Summary.md`, `Technology-Plan.md` §4J, `Risk-Mitigation-Plan.md`, `MVP-Screen-Scope.md`, `architecture-review-synthesis.md`, `hub-approach-summary.md`, `scope-tracker.xlsx`, and the `memory/project_onsite_coordinator.md` + `memory/project_phone_required_hub.md` decisions.

**Scope:** MVP at one Puttshack venue, founders on-site (Amanda + Bryan), solo developer (Josh) covering backend ops remotely. Post-MVP coordinator sourcing (MyPanda, Puttshack staff, volunteer League Captain) is explicitly out of scope.

---

## Pre-season

- Confirm league-night dates with Puttshack (day of week, time window, start times) before tickets go on sale on Fever.
- Confirm Fever ticketing format with Fever (season pass, bundle, or open-date vouchers) so the 4-week commitment maps cleanly to a single purchase.
- Confirm the QR-code destination for walk-up entry (keep website as router, or point QR directly at the Fever listing).
- Create the league and season in the admin Season Management page (weeks, group size, scoring rules, dates).
- Generate all session records for the season at season creation (one Next.js API route writes N sessions with dates and tee windows).
- Put league passes on sale through Fever and confirm the Reporting API is polling cleanly into `fever_staging`.
- Verify Fever API credentials are live and OAuth password-grant tokens are refreshing.
- Verify the GHL location is installed and `oauth_tokens` has a current access/refresh pair for the location_id.
- Verify GHL Community is enabled on the WeLevel account (sidebar present, `/communities` renders) before the community-invite email fires.
- Configure GHL workflows in the GHL UI (welcome, profile-form link, community invite, first-session guide, weekly standings digest, midpoint update, pre-session SMS reminder with check-in link, finale, cancellation).
- Load the admin runbook onto Amanda + Bryan's devices (CSV fallback, identity-merge, roster redundancy, Apple .p8 rotation, invite-secret rotation).
- Run the k6 load test against a staging Supabase Free-tier project (100 concurrent Realtime subscribers, 200 score inserts over 90 minutes) before Week 1.
- Based on the load test result, either launch on Supabase Free or migrate to Pro before Week 1; pre-authorize the ~$25/month Pro cost either way.
- Review the Registration Tracker daily: who has purchased on Fever vs. who has created a Hub profile.
- Chase stragglers through GHL follow-up workflows (players with a purchase but no profile).
- Confirm insurance coverage with Puttshack (general liability for the recurring league ops).
- Run player acquisition activity to clear the 16-player floor (referral incentives, corporate team-building, Puttshack cross-promotion, social).
- Hard close registration 24 hours before Week 1.
- Generate group assignments 48 hours before the first session in the admin Pairing Management page, review, drag-adjust, and Publish.
- Notify players of partner and tee time 48 hours before each session (automated via GHL; verify send).
- Send the initial league roster to Puttshack via email after registration closes.
- Publish the roster through the backup channel alongside the email (signed read-only PDF URL in Supabase Storage, or a shared Google Sheet view) so Puttshack can pull it without waiting for an email forward.

## League night

- Amanda and Bryan attend on-site as founders/coordinators at every MVP league night.
- Welcome arriving players at the entrance; direct them to the Puttshack kiosk.
- Assist players with Puttshack kiosk check-in and RFID wristband pickup.
- Open the admin League-Night Health Dashboard (`/admin/health`) on phone or tablet and keep it visible; confirm the 5 signals stay green: Fever sync lag, check-in rate vs. roster, score submission rate vs. expected, Realtime connection count, `/api` error rate over the last 5 minutes.
- Handle walk-up intake through the admin Create Player flow; the form blocks submission on empty or invalid phone and rejects any "phone pending" state.
- Handle no-show group adjustments (a group of 1 is a valid end state when odd attendance and locked pairings prevent rebalancing).
- Confirm the Puttshack kiosk is displaying the correct player names, group assignments, course assignments, and tee times.
- Verify the pre-session SMS reminder with check-in link fired on schedule through GHL.
- Enforce the R2 forced-flush between Course 1 and Course 2 on-site (the Hub blocks advancement until Course 1 scores submit, but be ready to prompt groups that stall).
- Watch the Dispute Queue for urgent, same-night flags; resolve only if it affects play tonight.
- Troubleshoot player sign-in, score-entry photo upload, and Realtime connection issues on-site.
- Do NOT enter scores on behalf of players. Scores are player self-reported through the Hub (Scoreholio model).
- Liaise with Puttshack staff on floor coordination, course timing, and any venue-level issues.
- Stay through the last group's score submission window (auto-accept is 30 minutes after the last group submits).

## Between sessions and ongoing

- Process flagged score disputes asynchronously through the admin Dispute Queue. Accept Original or Override; Override is a soft-status action that UPDATEs the original row to `disputed_overridden` and INSERTs a replacement with a `supersedes` FK. Never DELETE from `scores`.
- Resolve identity-collision escalations in the admin manual-merge UI when email (tier 1), phone (tier 2), and name + creation-timestamp window (tier 3) all fail to match.
- Review the weekly standings digest content before it distributes through GHL; the email links to the live leaderboard rather than embedding a static snapshot.
- Handle cancellations and refunds on the roster side (remove the player from the Supabase roster; Fever processes the refund).
- Apply the cancellation policy: full refund before Week 1, non-refundable after Week 1.
- Process mid-season drops and additions through Player/Roster Management.
- Run the Fever data-completeness review monthly; if more than 5% of staged imports are missing phone or email, escalate to Fever.
- Monitor Apple first-sign-in name-capture success; flag a trend of blank-name imports (Apple returns the name only on the first sign-in, so blank values are permanent after that).
- Rotate the Apple Sign-In `.p8` private key every 6 months per the operational runbook.
- Rotate the invite-link signing secret each season.
- Review GHL `ContactDndUpdate` webhook events and clean up suppressed contacts (bounce, unsubscribe, DND).
- Check the GHL `AppInstall` / `AppUninstall` lifecycle if the GHL location is reconnected; confirm `oauth_tokens` keyed on the new `location_id` is populated before any contact sync runs.
- Track registration progress across the season window (16-player floor, 100-player cap per location).
- Post in the GHL Community channel (league updates, standings highlights, season recap).
- Submit the Facebook Login App Review when ready (G-S-2 is pending; until it clears, users can still sign in with Google or Apple).
- Generate and send the per-session roster (pairings + tee times + group assignments) to Puttshack 24 hours before each league night.
- Confirm Puttshack received each weekly roster; fall back to the signed PDF URL or shared Google Sheet if the email bounced or was missed.
- Re-generate group assignments 24 hours before each session (after the 48-hour tee-time publish) and Publish.
- Run the pre-season load test again before the second venue goes live.
- Keep the post-MVP must-revisit list (`docs/post-mvp-revisit.md`) current as new deferrals surface (R5).
- If Fever delivery slips, activate the CSV import runbook (download from FeverZone, upload via admin, parser writes to `fever_staging` through `upsert_fever_staging`, identity resolution runs as normal).
- Monitor the admin runbook for drift; update whenever a new failure mode surfaces during a league night.

---

## Notes on scope

- This list covers everything a human does to run MVP. It does NOT cover code the platform runs automatically (Postgres triggers, Next.js cron jobs, Realtime subscriptions, GHL workflow steps configured in the GHL UI).
- The on-site coordinator role is founders-only for MVP per Session 23 decision. Post-MVP sourcing (MyPanda at $75 to $100 per night, Puttshack staff under venue agreement, or volunteer League Captain) is Phase 2 work and is not reflected here.
- The weekly admin operator question (PL-086) is still open: Amanda and Bryan own the coordinator slot on-site but the weekly remote admin work (1 to 2 hours/week: Fever import monitor, pairing review, dispute queue, standings verify) has no named owner yet. Flagged for the owner meeting.
