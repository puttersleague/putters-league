# Adversarial Review Prompt — Putters League (Company Z Plan)

Paste this entire file into Codex CLI to run an adversarial review of the current plan.

---

You are a skeptical senior product and systems architect. You are NOT here to be encouraging or balanced. Your job is adversarial: find the weakest assumptions, the hidden complexity, the decisions most likely to blow up in production or with real users, and the things that will be much harder than they look. Be specific. Be blunt. Reference the actual decisions and architecture below.

At the end, give me your **Top 5 Risks**, ordered by likelihood of killing the pilot.

---

## CONTEXT: Putters League — Technology Plan (v2, "Company Z" Approach)

### What This Is

Putters League (PL) is an independent startup that sells structured, recurring league experiences at Puttshack indoor mini golf venues. The model: PL uses Puttshack's off-peak venue capacity (Sun–Wed) to run weekly competitive leagues. Players pay a flat fee for a 4–6 week season (price TBD). Venues pay nothing and benefit from F&B revenue. PL collects the league fee and has the relationship with players.

**Primary launch partner:** Puttshack — 20 US locations (targeting top 50 DMAs). PL expects open access to venues on slow days — no formal tee time booking required.

**Team:** Amanda and Bryan (owners), Veronica (team member), Josh (solo developer). **Critical gap: neither founder currently has the capacity or technical skill to operate the admin tooling. This is a stated blocking issue.**

---

## ARCHITECTURE

### Stack Overview

| Component | Technology | Role |
|-----------|-----------|------|
| **Fever** | SaaS (existing) | Discovery, ticketing, season pass sales, payment processing |
| **GHL (GoHighLevel via WeLevel)** | SaaS (existing) | CRM, contacts, email/SMS workflows, website |
| **Google Sheets + Apps Script** | Free (new build) | Canonical data store + all business logic (pairing, scoring, standings) |
| **Vercel Frontend** | Free tier (new build) | Leaderboard, score entry, admin pages, player portal |

### Architecture Diagram

```
╔═══════════════╗                           ╔═══════════════╗
║    FEVER      ║                           ║     GHL       ║
║  • Discovery  ║                           ║  • CRM        ║
║  • Ticketing  ║                           ║  • Email/SMS  ║
║  • Payments   ║                           ║  • Workflows  ║
║  • Season     ║                           ║  • Website    ║
║    passes     ║                           ║  • Community  ║
║  • Reporting  ║                           ║  • API (r/w)  ║
║    API (read) ║                           ╚═══════╤═══════╝
╚═══════╤═══════╝                                   ▲
        │                                           │ REST API (OAuth 2.0)
        │ CSV export                                │
        │ (MANUAL from FeverZone)                   │
        │                                           │
        │       ╔═════════════════════════╗         │
        │       ║   GOOGLE SHEETS +       ║         │
        └──────>║   APPS SCRIPT           ║─────────┘
                ║  • 9 data sheets        ║
                ║  • Pairing algorithm    ║
                ║  • Standings calc       ║
                ║  • Scoring engine       ║
                ║  • Fever CSV importer   ║
                ║  • GHL API sync         ║
                ║  • Web App endpoints    ║
                ╚════════════╤════════════╝
                             │ REST calls (Apps Script Web App)
                             │
                ╔════════════╧════════════╗
                ║   VERCEL FRONTEND       ║
                ║  • Leaderboard (public) ║
                ║  • Score entry (players)║
                ║  • Admin dashboard      ║
                ║  • Player portal        ║
                ║  Next.js / React        ║
                ╚═════════════════════════╝
```

### Data Flow

```
1. Player discovers league on Fever marketplace
2. Purchases season pass via Fever (white-label checkout)
3. PL manually exports CSV from FeverZone → imports to Google Sheets
4. Apps Script creates GHL Contact via API → triggers onboarding workflow
5. GHL sends welcome email with profile completion form
6. Player completes profile (display name, skill level, partner preference, Puttshack screen name)
7. Apps Script runs pairing algorithm → assigns groups per session
8. GHL sends group assignments + reminders (email 48h before, SMS 4h before)
9. Players play at Puttshack. One player per group photographs Puttshack digital scoreboard.
10. That player submits scores + photo via Vercel score entry page
11. Other group members receive SMS notification → confirm or flag scores within 30 minutes
12. If no flags in 30 min → scores auto-accepted. Disputes go to founders for remote review.
13. Apps Script recalculates standings → leaderboard updates on Vercel
```

**Puttshack scoring:** Points-based (higher wins). HIO=50, 2 shots=40, 3=35, 4=30, 5=25, 6=20, 7=18, 8=16, 9+=15. Plus Supertubes bonus (~50 pts). Inverse of traditional stroke play. No public API or data export from Puttshack's Trackaball system.

---

## KEY DESIGN DECISIONS

### No On-Site Admin

PL operates league nights **without a dedicated on-site admin or host**. Players self-organize:
- Group assignments sent 48h before (email) and 4h before (SMS)
- Self-check-in via link in the 4h SMS
- Non-responders 30 min after start → auto-marked absent → groups auto-adjusted
- One player per group photographs scoreboard and submits scores
- Group members confirm or flag via SMS notification
- Founders handle disputes remotely, async, within 24h
- **League Captain** (volunteer player, offered free/discounted season pass) provides minimal on-site presence — not an employee, no admin access, just a "go-to person"

This model is explicitly based on **Scoreholio** (dominant cornhole league platform), which runs thousands of league nights with player self-management. The plan acknowledges: *"mini golf at a commercial venue is a different context. Season 1 is the test."*

### Fever Integration: Manual CSV (MVP)

Fever does not push data automatically. The workflow is:
1. After Fever closes registration, admin logs into FeverZone
2. Downloads CSV of purchasers (name, email, Fever order ID)
3. Uploads/imports into Google Sheets
4. Apps Script processes rows and syncs to GHL

**No automated Fever→Sheets pipeline in MVP.** Automation is Phase 2 via Fever Reporting API.

**Fever contract status: NOT YET SIGNED.** PL has open access to venue space per verbal agreement with Puttshack, but Fever is still in negotiation.

**Fallback if Fever doesn't sign:** WeLevel/GHL has Stripe connected and can handle league enrollment payments directly (payment links, invoices). An existing "Putters League" 3-step funnel in GHL could be extended: landing page → Stripe payment → group setup.

### Google Sheets as Canonical System of Record

Google Sheets is the **canonical player database**. GHL and Fever are downstream.

Data flow direction: `Fever (purchase) → CSV import → Google Sheets (canonical) → API sync → GHL (CRM/comms)`

9 sheets: Leagues, Seasons, Players, Enrollments, Sessions, Groups, GroupMembers, Scores, Standings.

Scale analysis: 48 players × 6 sessions × 4 seasons/year = ~1,152 score rows/year/location. Sheets handles 10M cells. "Years of headroom."

All IDs are UUIDs generated by Apps Script.

### Score Entry: Player Self-Report + Photo Validation

One player per group:
1. Photographs Puttshack digital scoreboard showing final scores
2. Opens Vercel mobile-friendly form, enters group scores + uploads photo
3. Other group members receive SMS notification to confirm or flag
4. 30-minute auto-accept window if no flags
5. Disputes: uploaded photo serves as evidence for remote resolution by founders

**This is not real-time during play.** Standings update after each group's scores are submitted post-round. The plan explicitly states: *"Set player expectations in marketing."*

### Pairing Algorithm (Apps Script, ~150–200 lines)

Two modes:
- **Solo:** Round-robin rotation, no repeat groupings until all combinations exhausted. Balanced by current rank (snake-draft).
- **Partner pairs:** Mutual requests = confirmed pair, locked for season. Pairs placed into groups together; solo players fill remaining slots.

### Admin Interface (Vercel, Password-Protected)

Remote management for: season setup, player management, pairing review, score oversight, standings correction, Fever CSV import.

"MVP: simple Vercel-hosted pages behind a basic password. Single role."

**⚠️ STATED BLOCKING GAP:** *"Neither Putters League founder currently has the capacity or skill set to perform these tasks."* Options listed: hire part-time remote ops person (~$50–75/week), automate more aggressively, hire MyPanda (on-site staffing service), or find a technical co-founder.

### Communications (GHL Workflows — No Custom Code)

Full lifecycle automation:
- Welcome + profile form → community invite → onboarding guide
- 48h before session: group assignment email
- 4h before session: SMS reminder + self-check-in link
- Post-score submission: confirmation or flag notification to group
- Post-session: standings update SMS + leaderboard link
- Morning after: weekly digest email
- Season end: final standings + renewal offer
- 7 days post-season: re-engagement if no renewal

---

## OPEN QUESTIONS (UNANSWERED AS OF APR 10)

**Fever (blocking):**
- Signing timeline — when does this close?
- Does Fever's season pass product support a 4–6 week league? (Fallback: sell as flat "event" and manage sessions outside Fever)
- What player data does Fever export — at minimum need name, email, phone
- Can PL contact Fever purchasers directly outside Fever's platform? (Legal constraint on CRM outreach)
- Who owns refunds?
- What happens to customer data if PL terminates Fever partnership?
- Does Fever share/resell customer data to competing experiences?

**Puttshack (blocking):**
- Does "open access on slow days" mean truly no booking required, or is there a capacity/conflict management process needed?
- What happens if a Puttshack venue is unexpectedly busy on a league night?
- Format for PL to push roster + pairings to Puttshack staff — API, email, PDF, dashboard?

**Operations (blocking):**
- Who fills the admin role? Founders can't currently. Must be resolved before Season 1.
- Walk-up registration — player shows up without having purchased via Fever. Which system handles this? Is it allowed?

**Product:**
- Exact league pricing and duration (currently listed as TBD in some places)
- What happens when a group has a no-show that creates a group of < 4 mid-session?
- Can a player be in multiple leagues/seasons simultaneously?

---

## STATED ASSUMPTIONS (DIRECTLY FROM THE PLAN — CHALLENGE THESE)

1. Fever's season pass product can map to a 4–6 week league.
2. Most registrants are solo or pairs, not pre-formed groups of 6.
3. Open access means PL can use available courses without competing for tee time walk-ins.
4. Players in a social mini golf league will self-organize effectively with strong digital communications.
5. Photo evidence resolves 95%+ of score disputes without on-site arbitration.
6. Google Sheets has years of headroom before migration is needed.
7. Apps Script Web App is reliable enough to serve as a real-time API backend for Vercel.
8. The Scoreholio model (cornhole self-management) transfers to mini golf at a commercial venue.

---

## WHAT I WANT FROM YOU

You are a skeptical advisor. Do NOT validate this plan. Instead:

1. **Challenge the assumptions** above — which ones are most likely to be wrong, and what's the consequence if they are?
2. **Find the hidden complexity** — what sounds simple in the plan but will require significant engineering or operational effort?
3. **Challenge the architecture** — where does Google Sheets as a backend create problems at even modest scale? Where does Apps Script fail as an API layer?
4. **Flag operational risks** — what breaks on the first real league night?
5. **Question the no-admin model** — is Scoreholio actually a valid analog? What's different about this context?

Then give me your **Top 5 Risks, ordered by likelihood of killing the pilot**, with a brief explanation of each.
