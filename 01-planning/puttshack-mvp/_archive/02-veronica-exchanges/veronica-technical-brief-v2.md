Subject: Putters League — Technical Brief

Hi Veronica,

Here's the full technical picture in one read.

---

## The Short Version

We're building a league management layer on top of Puttshack venues. Players buy a season pass, get paired into groups each week, play mini golf, self-report scores, and compete on a cumulative leaderboard. No app download — everything runs through mobile web pages, email, and SMS.

---

## Tech Stack

Google Sheets (data store) + Google Apps Script (backend logic, ~500–700 lines total) + Vercel/Next.js (frontend pages) + GoHighLevel/WeLevel (CRM, email/SMS, website). Fever handles ticketing and discovery. **$0 incremental infrastructure cost.** Build time: 2–4 weeks.

We chose this over a full React Native app (350–490 hrs) to validate demand fast. If it works, we migrate to a real database later.

---

## Player Experience

1. **Buy** — Season pass on Fever marketplace. One purchase covers all sessions.
2. **Onboard** — Automated email sequence: welcome, profile form (name, skill level, partner preference), community invite, first-session guide.
3. **Get paired** — Solo players rotate groups weekly (round-robin, rank-balanced). Partner requests lock pairs together for the season. Groups of 4–6.
4. **Check in** — SMS link 4 hours before → tap "I'm Here" on phone → get group and course assignment.
5. **Play** — At Puttshack. Self-organized, no PL staff on-site (Scoreholio model).
6. **Score** — One player photographs the Puttshack scoreboard, enters scores on a mobile web page. Group members get SMS to confirm or flag. Auto-accepted after 30 minutes.
7. **Compete** — Cumulative points across all sessions. Public leaderboard updates within seconds of score confirmation.

---

## Data Architecture

9 Google Sheets: Leagues, Seasons, Players, Enrollments, Sessions, Groups, GroupMembers, Scores, Standings. Email is the linking key across Fever, WeLevel, and Sheets. Google Sheets is the system of record — Fever and GHL are downstream.

Scale: ~1,152 score rows/year/location. Years of headroom.

Data flow: Fever purchase → import to Sheets → Apps Script creates GHL contact → onboarding workflow fires → pairing runs → comms go out → players play → scores submitted → standings update.

---

## What's Blocked

Four items, all business-side:

1. **Puttshack access terms** — existential. Need confirmed venue access on slow days, in writing.
2. **Fever data terms** — three contract requirements: full data export, direct contact rights, data retention on termination.
3. **Puttshack date confirmation** — league night schedule must be locked before tickets go on sale.
4. **Fever signing timeline** — not yet signed. Stripe via WeLevel is the fallback.

---

## Biggest Open Question

**Who runs weekly admin?** (~1–2 hrs/week: import Fever data, review pairings, handle score disputes.) Neither founder has capacity. Options: on-site staffing service (MyPanda — real person at venue), part-time hire, freelancer, expanded League Captain role. Must be decided before Season 1.

---

## Items Needing Input

Fever ticketing format and commission rate, league pricing and season length, cancellation policy, multi-ticket onboarding (buyer purchases 4 passes — how do the other 3 people get into the system?), walk-up registration, friend group requests (pairs only or 3–4?), roster delivery format to Puttshack, leaderboard sync to website, demand validation approach, and Season 1 parameters (recommend: 20+ signups, 4-week minimum, Atlanta Midtown pilot).

---

## What I'd Like Your Eyes On

1. Data architecture — anything fragile or under-specified?
2. Which "Needs Input" items can you and I resolve without waiting on Amanda and Bryan?
3. The multi-ticket onboarding problem
4. Admin operator — thoughts on the right approach?

Happy to jump on a call.

Josh
