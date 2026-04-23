# PL-MVP Solution Summary - Concept Overview

**Date:** April 17, 2026 (architecture review conditions applied)

A plain-language tour of Putters League. See the companion summary for technical detail.

## What we're building

- **PL-MVP** is the player experience for Puttshack's weekly mini-golf leagues. It lives at `play.puttersleague.com` and works like an app on the phone, with no app store download.
- Players sign up, check in, enter their scores, verify teammates' scores, and watch the leaderboard update through the night.
- A private dashboard lets admins assign groups, email the roster to Puttshack (with a backup shared link if the email fails to arrive), and resolve score disputes.
- Built for one venue and 100 players per night, designed to grow to a handful of venues and nights before migrating to native apps.


## How the pieces fit together

- **Putters League owns the data.** One database holds every player, score, and standing. Everything else connects to it.
- **Fever** sells tickets and hands enrollment to Putters League so welcome emails go out quickly.
- **WeLevel** sends all of the emails and texts: welcome, reminders, post-night recaps.
- **Puttshack** runs the venue. They get the weekly roster by email; there is no direct system connection between them and Putters League.
- **Stripe** is reserved for future tournament sales and direct re-enrollments, not MVP leagues.

## The decisions that shape it

- **One source of truth.** Player data lives in one place: the Putters League database. Other tools plug in around it.
- **One web app for players and admins**, with admin pages behind three layers of protection — a database rule, a server-side guard, and an automated test that fails the build if any of it regresses — so a regular player can never reach admin tools.
- **A live leaderboard that stays fast.** Standings are pre-computed in one place, updated in small bursts as scores come in, so every player sees the same number at the same time even when 100 people are playing at once.
- **Score entry that tolerates bad Wi-Fi.** Scores save on the phone if the connection drops and sync when it comes back. Before moving to the second course, the app requires the first course's scores to be saved — because the Puttshack scoreboard resets between courses, and anything not saved is gone.
- **Invite links that cannot be abused.** Each link is good for the number of tickets purchased, expires at league-night start, and is retired every season.
- **A single "how's the night going?" view.** One page shows five quick signals — ticket sync, who's checked in, scores coming in, players connected, any errors — so anyone covering the night can confirm it's running cleanly at a glance.

## Timeline and scope

- 12 to 14 weeks from start to launch, with a focused design week up front. The architecture review added roughly 2-3 developer-days for the guardrails above.
- Included: sign-up, check-in, score entry and verification, live leaderboard, group assignments, roster export (with the backup shared link), disputes, and the league-night health view.
- Not in this phase: native iOS or Android, multiple venues running on the same night, and running events without the founders on-site. Upgrading the database to the paid tier is held as a contingency — it only happens if the pre-launch load test flags a limit, or when we add a second venue.

## What's next

- Summarize Open Questions to review with Amanda and Bryan
- Write a short guide for how player identities match across Fever, the sign-in provider, and shared invite links, before coding those pieces.
- Run a full 100-player stress test against the system before the first league night.
- Finalize with Fever how ticket data reaches us. Pulling on a schedule is the default; having Fever push it to us would be better if they can offer it.

## For more detail

Technical summary: `solution-summary.md` | Architecture rationale: `Technology-Plan.md` | Risks: `Risk-Mitigation-Plan.md` | Architect review: `architecture-review-findings.md` | Decision companion: `architecture-review-synthesis.md` | Product intent: `hub-approach-summary.md`
