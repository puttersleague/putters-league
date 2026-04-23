Subject: Putters League — Technical Brief: How It All Works

Hi Veronica,

I put together a comprehensive technical brief so you can see the full picture in one place — no separate files to open, no links to chase. Everything you need is below.

---

## What We're Building

Putters League sells structured, recurring league experiences at Puttshack venues on off-peak days (Sunday through Wednesday). A player pays once for a season pass that covers all sessions. They get paired into groups each week, play at Puttshack, report their scores, and compete on a cumulative leaderboard across the season.

The product is a league management platform — not a game. Puttshack provides the venue and the mini golf. We provide the structure: registration, pairing, scoring, standings, and communications.

---

## The Approach: Why This Stack

We evaluated two paths:

**v1 (shelved):** React Native + Expo mobile app, Supabase backend, Next.js web. Estimated 350–490 hours. A proper product, but too slow for a startup that hasn't validated demand yet.

**v2 (current plan):** Google Sheets + Google Apps Script + Vercel/Next.js + GoHighLevel (WeLevel's CRM). Estimated 2–4 weeks of build time. Zero incremental infrastructure cost. ~500–700 lines of custom code total. Everything else is configuration of existing platforms.

We chose v2 for speed to market. The goal is to run one real league season at one Puttshack location, validate demand, and learn. If it works, the architecture scales to multiple locations. If we outgrow it, migration to a real database (Supabase/PostgreSQL) is a clean Phase 3 move — the data model is already relational.

---

## Tech Stack

| Layer | Technology | Cost (MVP) |
|-------|-----------|------------|
| Ticketing & discovery | Fever | Revenue share per ticket (est. 20–30%) |
| CRM / comms / website | WeLevel / GoHighLevel (Unlimited plan) | $0 incremental (already subscribed) |
| Backend data & logic | Google Sheets + Google Apps Script | $0 |
| Frontend hosting | Vercel (free tier) | $0 |
| Frontend framework | Next.js (React) | $0 |
| Email / SMS delivery | GHL built-in | $0 (included in plan) |

**Total incremental monthly infrastructure cost: $0.** The only variable cost is Fever's revenue share on ticket sales.

**Total monthly operating cost (during an active season):** ~$1,920–2,200/mo when you factor in GHL subscription ($1,500), Fever commission, insurance, and admin ops.

---

## How It Works for Players

### 1. Discovery & Purchase

A player finds the league on Fever's marketplace or the Putters League website. They buy a season pass through Fever (one purchase = all sessions). Fever handles payment processing and sends an immediate purchase confirmation.

### 2. Registration & Onboarding

Putters League imports purchase data from Fever into Google Sheets. This triggers an automated onboarding sequence through GoHighLevel:

- Welcome email with a profile form link
- Profile form captures: display name, skill level (beginner/intermediate/advanced), partner preference (who they want to play with), emergency contact
- Community invite to the league's social group
- "Your First Session" logistics guide

The import method is currently manual (CSV download from Fever's portal, ~15 min/week). We're exploring whether a Fever→WeLevel integration via Zapier/Make or API could eliminate the manual step — welcome email timing depends on which path we use.

### 3. Partner Pairing

Players can register solo or request a specific partner by name/email. Mutual requests become confirmed pairs who play together every session. Everyone else gets assigned to groups of 4–6 via a round-robin algorithm that avoids repeat matchups and balances by rank (snake-draft). The pairing engine is ~200 lines of Apps Script.

Partners stay together across all rounds. Groups of 2–4 players get pre-assigned tee times based on the venue's start time. Players are notified of their group and tee time 48 hours before (email) and 4 hours before (SMS).

### 4. Day-Of: Self-Check-In

4 hours before the session, players get an SMS with a check-in link. They tap it on their phone, hit "I'm Here" on a simple mobile web page, and get a confirmation with their group and course assignment. No app download. Players who don't check in within 30 minutes of start time are marked absent and the pairing engine auto-adjusts groups.

### 5. Scoring & Verification (Scoreholio Model)

After each group finishes, one player photographs the Puttshack digital scoreboard and enters the group's scores on a mobile web page. All other group members get an SMS to confirm or flag the scores. If no one flags within 30 minutes, scores are auto-accepted. If someone flags, the photo serves as evidence for remote resolution.

This is modeled on Scoreholio — the dominant cornhole league platform — which runs thousands of league nights with player self-reported scoring. The integrity risk is low for a social league where the stakes are bragging rights.

Puttshack uses point-based scoring (higher = better). HIO = 50, down to 9+ = 15, plus Supertube bonuses. Cumulative points across all sessions, plus a +10 attendance bonus per session. Tiebreakers: head-to-head, then most recent score, then sessions attended.

### 6. Leaderboard

A public Vercel web page shows live standings — rank, name, total points, games played, average, rank movement. Updated within seconds of score confirmation. Mobile-responsive, shareable URL, embeddable on the PL website.

Important: this is **not** real-time during play. There's no path to live-during-session scoring without Puttshack API access (which doesn't exist). Standings update after each group submits and confirms post-round.

### 7. Communications Lifecycle

All automated through GoHighLevel workflows — no custom code:

- Welcome + onboarding (3-email sequence on registration)
- 48-hour pre-session email with group/course assignment
- 4-hour pre-session SMS with check-in link
- Post-score SMS for confirmation
- Post-session standings update with leaderboard link
- Weekly digest, midpoint update, season-end results
- Renewal offer and re-engagement nudge

### 8. Admin Dashboard

Password-protected Vercel pages for remote league management: season setup, roster management, Fever CSV import, pairing generation/review, score dispute resolution, standings oversight. Designed to be operable by a non-technical person with minimal training.

---

## Data Architecture

### Google Sheets (System of Record)

9 sheets, each representing one entity:

- **Leagues** — top-level container (location, day of week)
- **Seasons** — one run of a league (dates, price, max players)
- **Players** — master list (name, email, phone, skill level, GHL contact ID)
- **Enrollments** — player ↔ season junction (Fever order, payment status, partner request)
- **Sessions** — one weekly play night (date, time, status)
- **Groups** — session group assignments (group number, course)
- **GroupMembers** — player ↔ group junction
- **Scores** — individual session scores (raw score, attendance)
- **Standings** — calculated leaderboard (total points, rank, movement)

**Email is the linking key** across Fever, WeLevel, and Sheets. Google Sheets is canonical — Fever and GHL are downstream.

**Scale:** 48 players × 6 sessions × 4 seasons/year = ~1,152 score rows/year/location. Google Sheets supports 10 million cells. Years of headroom before migration.

### Data Flow

```
Player discovers league on Fever marketplace or PL website
  → Purchases season pass via Fever
  → PL imports purchaser data from Fever → Google Sheets
  → Apps Script creates GHL contact → triggers onboarding workflow
  → GHL sends welcome email, profile form, community invite
  → Apps Script runs pairing algorithm → assigns groups per session
  → GHL sends group assignments + reminders (email/SMS)
  → Players play at Puttshack
  → Player photographs scoreboard, enters scores via Vercel page
  → Group members confirm via SMS → scores auto-accepted after 30 min
  → Apps Script recalculates standings → leaderboard updates
```

### Data Ownership

| System | What It Holds | Ownership | Portability |
|--------|--------------|-----------|-------------|
| Fever | Purchase records, payment info, buyer name/email | Fever owns transactional data. PL gets read-only access via API or CSV. | Exportable but Fever controls format/timing. |
| GHL (WeLevel) | Contact profiles, communication history, workflow logs | PL owns this — it's our GHL instance. | Contacts exportable via CSV. Workflows would need rebuilding on a new platform. |
| Google Sheets | Everything operational: scores, standings, pairings, attendance | PL owns fully. Our Google Workspace. | Fully portable. Download as CSV/Excel anytime. Zero lock-in. |

---

## Venue Operations Model

Putters League operates league nights **without dedicated on-site staff**. Players self-organize using pre-communications and self-service tools (check-in, score entry, confirmation). This eliminates the single largest operational cost (~$100/week/location for a hired host) and is modeled on how Scoreholio runs cornhole leagues.

A **League Captain** (volunteer from the player roster, incentivized with a free season pass) serves as minimal on-site presence — welcomes new players Week 1, answers basic questions, escalates issues. Not an employee, no admin access.

**Season 1 is the test of this model.** If self-organization fails, we elevate the League Captain to a paid role or bring in on-site staffing.

---

## What's Decided vs. What's Open

### Decided (~45 items)

The core architecture, data model, scoring engine, pairing algorithm (solo + partner modes), self-check-in flow, leaderboard, admin dashboard, all communication workflows, score verification flow, cumulative scoring with tiebreakers, and the phased rollout plan.

### Needs Input (~15 items)

These need decisions from Amanda + Bryan, and some you and I can probably work through together:

- **Fever ticketing format** — which Fever product maps to a multi-week league season pass?
- **Fever revenue split** — exact commission rate, negotiable based on volume/exclusivity
- **League pricing** — season pass price and season length (both TBD), unit economics model needed
- **Cancellation/refund policy** — recommendation: full refund before Week 1, non-refundable after
- **Multi-ticket onboarding** — when someone buys 4 passes, only the buyer is in the system. The other 3 are unknown until they onboard separately. This is the trickiest unsolved UX problem.
- **Walk-up registration** — can players register day-of at the venue? Creates a third registration path alongside Fever and Stripe
- **Friend group requests** — currently pairs only. Can groups of 3–4 all request each other?
- **Roster delivery to Puttshack** — format TBD (API, email, PDF, dashboard)
- **Puttshack on-premise operations** — what exactly does Puttshack handle beyond kiosk management?
- **Leaderboard sync to website** — method for pushing standings to puttersleague.com (iframe, API, manual)
- **Player acquisition strategy** — need 24–48 paying players at one location for Season 1
- **Demand validation** — should we run a Fever listing with waitlist/early-bird before building?
- **Season 1 parameters** — recommend 20 signups minimum, 4-week minimum season, pilot at Puttshack Atlanta Midtown

### Blocked (4 items)

All on the business/partnership side, not technical:

1. **Puttshack open access terms** — the existential assumption. No product without confirmed venue access on slow days. Need it in writing.
2. **Fever data terms** — three contract requirements before signing: (1) PL can export full customer data on demand, (2) PL can contact purchasers directly outside Fever, (3) PL retains all data if partnership terminates.
3. **Puttshack date confirmation** — league night dates must be confirmed before tickets go on sale. Players are buying a commitment to specific nights.
4. **Fever signing timeline** — Fever is not yet signed as of early April. If delayed, WeLevel's Stripe connection is the fallback registration path.

### The Biggest Open Operational Question

**Who runs the admin?** Neither founder has the capacity or skill set for weekly admin tasks (~1–2 hrs/week): importing Fever data, reviewing pairings, handling score disputes, verifying standings. Options on the table: an on-site staffing service like MyPanda (provides a real person at the venue who can also handle admin), a part-time hire, a freelancer, or expanding the League Captain role. This must be decided before Season 1 launch — the tech can be built without an admin, but the league can't be run without one.

---

## Phase 2+ Roadmap

After Season 1 validates the model:

- Automated Fever API polling (replace manual CSV)
- Score photo OCR (auto-fill scores from scoreboard photos)
- Handicapping system (rolling 3-session average)
- AI-generated personalized weekly recaps
- Player rating system (portable, modeled on CRS from axe throwing)
- Playoff brackets for season finals
- Expand to second Puttshack location

Phase 3 (after 3+ successful seasons): migrate to Supabase, multi-location standings, PWA with push notifications, white-label for other venues (PopStroke, Puttery), sponsor integration, churn prediction, dynamic pricing.

---

## What I'd Like Your Eyes On

1. The data architecture and flow — anything that looks fragile or under-specified?
2. The "Needs Input" items — which of these can you and I resolve without waiting on Amanda and Bryan?
3. The multi-ticket onboarding problem — when one buyer purchases multiple passes, how do we get the other people into the system?
4. The admin operator question — any thoughts on the right approach for Season 1?

Happy to walk through any of this on a call.

Josh
