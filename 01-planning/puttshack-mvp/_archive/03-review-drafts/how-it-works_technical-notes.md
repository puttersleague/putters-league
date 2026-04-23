# How It Works — Technical Notes

**Companion to:** how-it-works.html
**Audience:** Josh & Veronica (not shared with Amanda/Bryan)
**Date:** April 7, 2026

---

## 1. System Architecture

### High-Level Stack

- **Fever** (SaaS, existing) → CSV export from FeverZone → **Google Sheets + Apps Script** (free, new) → REST API (OAuth 2.0) → **We Level** (SaaS, existing; also hosts PL website at puttersleague.com)
- **Google Sheets + Apps Script** → REST calls via Web App → **Vercel Frontend** (free tier, new)
- **Puttshack** (venue) → NO API, no data export → players photograph scoreboards → submit via **Vercel** form (Scoreholio model)
- No on-site admin. Players self-organize via self-check-in (SMS link → Vercel), score self-report (photo + entry), and League Captain (volunteer player).

### Data Flow

1. Player discovers league on Fever or PL website
2. Purchases league pass via Fever (white-label checkout)
3. PL admin imports purchaser CSV from FeverZone → Google Sheets
4. Apps Script creates We Level Contact via API → triggers onboarding workflow
5. We Level sends welcome email, profile form, community invite
6. Apps Script runs pairing algorithm → assigns groups per session
7. We Level workflows send group assignments + reminders (email/SMS)
8. Players play at Puttshack. One player photographs scoreboards.
9. Player enters scores via Vercel score entry page → writes to Sheets
10. Apps Script recalculates standings → leaderboard updates

---

## 2. Data Model Summary

### 9 Google Sheets Tabs

| Sheet | Purpose | Key Columns |
|---|---|---|
| Leagues | Top-level container | League ID, Name, Puttshack location, Day of week, Status |
| Seasons | One run of a league (N weeks, TBD) | Season ID, League ID, Start/end dates, Week count, Price, Max players, Reg status |
| Players | Master player list (canonical record) | Player ID, Name, Email, Phone, Skill level, We Level Contact ID, Partner preferences |
| Enrollments | Player ↔ Season junction | Enrollment ID, Player ID, Season ID, Fever order ID, Payment status, Partner request (Player ID), Total points, Current rank |
| Sessions | One weekly play night | Session ID, Season ID, Week #, Date, Time, Status |
| Groups | Session group assignments | Group ID, Session ID, Group #, Course assignment |
| GroupMembers | Player ↔ Group junction | Group ID, Player ID, Partner-paired flag |
| Scores | Individual session scores | Score ID, Player ID, Session ID, Group ID, Raw score, Attendance (played/absent/bye) |
| Standings | Denormalized leaderboard cache | Season ID, Player ID, Total points, Games played, Average, Rank, Rank movement |

**Scale note:** At 48 players × 6 sessions × 4 seasons/year = ~1,152 score rows per year per location. Google Sheets supports 10 million cells. Years of headroom before migration is needed.

### Key Design Decisions

1. **Enrollments** is the junction between Players and Seasons — carries season-specific data (partner request, cumulative points, rank).
2. **Standings** is a denormalized cache — could be calculated from Scores on the fly, but pre-computing makes the leaderboard fast.
3. **GroupMembers** has a Partner-paired flag to track which players were placed via mutual partner request vs. random.
4. All IDs are auto-generated UUIDs (via Apps Script) to avoid collision across seasons.

---

## 3. Integration Points

| From | To | Method | Trigger | Data |
|---|---|---|---|---|
| Fever | Google Sheets | CSV upload (manual MVP) | Admin action | Player name, email, Fever order ID |
| Google Sheets | We Level | REST API (OAuth 2.0) | Apps Script on new player row | Contact creation, tags |
| We Level | Players | Email / SMS | Workflow triggers | Onboarding, reminders, score alerts |
| Vercel | Google Sheets | Apps Script Web App | User action (score entry, check-in) | Score writes, check-in timestamps |
| Google Sheets | Google Sheets | Apps Script | After score entry | Standings recalculation |

### Authentication

- **We Level API:** OAuth 2.0, Apps Script stores refresh token.
- **Fever Reporting API:** OAuth 2.0, used in Phase 2 for automated sync.
- **Apps Script Web App:** API key or deployment URL, Vercel calls with secret key in header.
- **Admin pages (Vercel):** Basic password protection (MVP). Role-based auth in Phase 2.
- **Leaderboard (Vercel):** No auth (public page, no sensitive data).

---

## 4. Fever API/Data Limitations

### Key Constraints

- **Fever Reporting API:** OAuth 2.0, read-only. Can poll for purchase data. Not publicly documented in detail.
- **No webhooks:** Fever does not publicly document webhook support. No real-time push on purchase events.
- **No programmatic event creation:** Can't auto-create league listings via API.
- **Commission:** Estimated 20-30% revenue share (not 10-20% as originally planned). Significantly higher than Eventbrite (~3-5%) or Stripe (~2.9%).
- **Data ownership concern:** Fever generally retains customer data ownership. Partners typically get read-only access. Direct customer contact by partners is generally restricted.

### Contract Requirements (Must Negotiate Before Signing)

1. PL can export full customer data (name, email, phone) on demand
2. PL can contact Fever purchasers directly via email/SMS
3. PL retains all customer data if partnership terminates

### Fever Ticketing Format

Fever offers flexible ticketing options (bundles, multi-session passes, timed entry, open-date vouchers). PL needs to confirm which format maps best to an N-week league where one purchase covers all sessions. Set up a call with the Fever partner manager to walk through options.

### Fallback if Fever Won't Agree

Use Fever for marketplace discovery only. Capture player identity independently through We Level registration form. Move ticketing to Stripe + We Level payments in Phase 2 if attribution data shows Fever isn't driving enough registrations.

---

## 5. We Level Workflow List

11 automated workflows (all configured in We Level Workflow Builder, no custom code):

| # | Trigger | Message | Channel | Timing |
|---|---|---|---|---|
| 1 | New player synced from Fever | Welcome + profile form link | Email | TBD — depends on import method (manual CSV or Fever→WeLevel integration) |
| 2 | Profile form completed | Community invite + onboarding guide | Email | Immediate |
| 3 | 48 hours before session | Group assignment + venue details + course + League Captain intro | Email | Scheduled |
| 4 | 4 hours before session | Reminder with venue address + self-check-in link | SMS | Scheduled |
| 5 | Player checks in | Confirmation + "here's your group and course" | SMS | Immediate |
| 6 | Scores submitted by group | Confirm/flag notification to all group members | SMS | Immediate |
| 7 | All groups confirmed | "Standings updated!" + leaderboard link | SMS | After last group confirms |
| 8 | Morning after session | Weekly standings digest + personal recap | Email | Scheduled |
| 9 | Season midpoint | Halfway standings + social content | Email | Scheduled |
| 10 | Season end | Final standings + awards + renewal offer | Email | Scheduled |
| 11 | 7 days post-season, no renewal | Re-engagement nudge | Email + SMS | Scheduled |

---

## 6. Build vs. Configure with Effort Estimates

| Component | Decision | Technology | Effort |
|---|---|---|---|
| Discovery & marketing | Configure | Fever + We Level | 2-3 hours |
| Ticketing & payments | Configure | Fever | 2-3 hours |
| CRM & contacts | Configure | We Level | Included in workflows |
| Player communications | Configure | We Level workflows | 4-6 hours |
| Community / social | Configure | We Level Community | 30 min |
| Website | Configure | We Level website builder | 1 day |
| Backend data store | Configure | Google Sheets (9 sheets) | 2-3 hours |
| Pairing engine | Build | Apps Script (~200 lines) | 1-2 days |
| Scoring engine | Build | Apps Script (~150 lines) | 1 day |
| Score entry + confirm UI | Build | Vercel (Next.js) | 1-2 days |
| Self-check-in UI | Build | Vercel (Next.js) | 0.5 day |
| Leaderboard UI | Build | Vercel (Next.js) | 1 day |
| Admin pages | Build | Vercel (Next.js) | 1-2 days |
| Fever → Sheets sync | Build | Apps Script (~50 lines) | 0.5 day |
| Sheets → We Level sync | Build | Apps Script (~100 lines) | 0.5 day |

**Total custom code:** ~500-700 lines Apps Script + Vercel frontend (Next.js/React).
**Total build estimate:** < 4 weeks (including end-to-end testing).

---

## 7. Puttshack Date Confirmation Process

**Gap identified:** The current plan assumes "open access" to Puttshack on slow days but does not address how specific league night dates are confirmed before tickets go on sale. This is a critical dependency — players are buying an N-week commitment on specific nights.

### Required Sequence

1. **PL confirms dates with Puttshack** — Agree on day of week, time window (e.g., Tuesdays 7-9pm), and specific start date for the season. Get confirmation in writing (email from venue GM minimum).
2. **PL sets up Fever listing with confirmed dates** — Each session date is listed on the Fever ticket. Players see exactly which nights they're committing to at purchase.
3. **PL creates Sessions in Google Sheets** — Apps Script auto-generates 6 session records with the confirmed dates/times.
4. **Ongoing: PL confirms each week with Puttshack** — A quick check-in with the venue contact (see owner question #9) to confirm no conflicts for the upcoming league night. This should be part of the weekly admin ops routine.

### What Happens If a Date Falls Through

- **Before tickets go on sale:** Adjust the Fever listing. No player impact.
- **After tickets sold, before the session:** PL notifies all players via We Level SMS/email. Options: reschedule to a backup night, extend the season by one week, or skip and adjust standings.
- **On the night (venue unexpectedly busy):** League Captain escalates to venue contact. Fallback: players use available courses (not reserved ones). Worst case: session cancelled and rescheduled.

### Implications for the Build

- The Fever listing cannot be created until Puttshack dates are confirmed — this is a hard dependency for ticket sales.
- The admin ops routine should include a weekly Puttshack check-in (~5 min, adds to the 1-2 hr/week estimate).
- Consider negotiating a "soft reservation" with Puttshack: league nights are marked on their internal calendar even if no formal booking system exists.

---

## 8. Data Ownership & Portability

| System | Data Held | Owned by PL? | Lock-in Risk | If PL Leaves |
|---|---|---|---|---|
| Fever | Purchase records, payment info, buyer name/email | No — Fever owns. Read-only access. | Medium-High | Lose purchase history unless pre-exported. Move to Stripe + We Level payments. 1-2 weeks recovery. |
| We Level | Contacts, comms history, workflows, templates, website (puttersleague.com) | Yes — PL's instance | Medium | Contacts exportable via CSV. Workflows/templates must be rebuilt on new CRM. Website would need rehosting. 2-4 weeks recovery. |
| Google Sheets | Everything operational: scores, standings, pairings, enrollments | Yes — fully owned | None | Download as CSV anytime. Most portable layer. Move to Supabase/Airtable if needed. 1-2 days. |

### Recommendations

1. **Establish a weekly/monthly data export routine** (Sheets workbook + We Level contact export). Low time investment, prevents catastrophic data loss.
2. **Google Sheets is the system of record for player identity from day one.** Every player gets a canonical row. Fever and We Level are downstream.
3. **Review Fever's partner data terms before signing** (see Section 4 contract requirements).
4. **Avoid storing sensitive data in Sheets.** Payment info stays in Fever (PCI-compliant). Sheets holds names, emails, scores, and operational data only.
