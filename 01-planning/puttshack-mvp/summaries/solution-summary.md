# PL-MVP Solution Summary

**Date:** April 17, 2026 (architecture review conditions applied)

A two-minute orientation to what Putters League is building, how, and what's next. See pointers at the end for depth.

## What we're building

- **PL-MVP** is the player-facing web app at `play.puttersleague.com`, plus a role-gated admin dashboard at `/admin`, supporting Puttshack's weekly mini-golf leagues.
- Players register once, check in, enter scores, verify a partner's scores, and see a live leaderboard. Admins assign groups, export rosters, and resolve score disputes.
- Built for one venue, 100 players per night, 4-week season, designed to carry forward to 3+ venues and 200 locations without a rewrite.
- Runs on phones as an installable PWA. No App Store download.

## How we're building it

- **One app, one database.** A single Next.js app on Vercel serves both player and admin. Supabase (PostgreSQL) is the single source of truth for every player, score, and standing.
- **Fever** is the ticket collection point; registrations flow to PL's database via 30-60 minute Reporting API polling (Fever does not publicly offer webhooks) and reconcile into a `fever_staging` table with idempotency keys. **WeLevel** sends all email and SMS. **Puttshack** receives a roster by email, with a signed URL / Google Sheet redundancy path (D8); there is no Puttshack API. **Stripe** is reserved for tournaments and Phase 2 re-enrollment.
- Live leaderboard updates push to open sessions via Supabase Realtime. Score entry works offline on venue Wi-Fi and syncs on reconnect.
- Founders Amanda and Bryan are on-site at every MVP league night. The tech supports that operating model.

## Key decisions

- **Supabase is the system of record.** Launch on Free tier; load-test first, migrate to Pro before the second venue or sooner if the test fails.
- **One Next.js app, role-gated.** Admin routes protected by Supabase RLS, Next.js middleware, and a CI test that fails the build on regression.
- **Standings served from a materialized view (`mv_standings`, R1) with a debounced Postgres trigger.** One refresh per score burst, not a firehose. Decouples leaderboard reads from write contention and carries forward to multi-venue scale without rework.
- **Offline score entry with idempotency keys and a forced-flush prompt** before advancing to Course 2, because Puttshack's scoreboard resets between courses.
- **Invite links capped per ticket at the database level**, expire at league-night start, signing secret rotated per season.

## Timeline and scope

- 12-14 week build window. Core build roughly 10-13 developer-days plus 2-3 days for review-driven additions.
- In scope: registration, check-in, score entry and verification, live leaderboard, group assignment, roster export, dispute resolution, league-night health dashboard.
- Deferred: native iOS/Android, multi-venue concurrent operations, volunteer-run on-site ops, pairing fairness inputs.

## What's next

- Write the one-page identity-resolution doc before any offline, Fever, or invite-link code.
- Run a 100-player load test against staging before Week 1 of Season 1.
- Confirm Fever integration in contract negotiation. Polling the Reporting API is the default plan (Fever does not publicly offer webhooks); ask whether webhook push can be granted as an upgrade, with CSV as runbook only.

## For more detail

Architecture rationale: `Technology-Plan.md` | Risk posture: `Risk-Mitigation-Plan.md` | Architect review: `architecture-review-findings.md` | Decision companion: `architecture-review-synthesis.md` | Product intent: `hub-approach-summary.md` | Fever integration: `Fever-API-Integration-Reference.md`
