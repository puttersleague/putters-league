# Owner Communication Artifacts — Design Spec

**Date:** April 7, 2026
**Status:** Approved for implementation

---

## Goal

Create three low-density communication artifacts that help Putters League leadership (Amanda, Bryan, Veronica, Josh) align on the player experience, technology stack, and open business questions before the tech build starts.

## Audience

| Person | Role | Technical Level | Receives |
|---|---|---|---|
| Amanda | Co-owner | Non-technical | HTML pages (via link), email |
| Bryan | Co-owner | Non-technical | HTML pages (via link), email |
| Veronica | Josh's partner, product management | Technical | HTML pages + technical notes |
| Josh | Technology lead | Technical | Everything (author) |

## Artifacts

### Artifact 1: Player Experience Page

**File:** `01-planning/puttshack-mvp/artifacts/player-experience.html`
**Format:** Self-contained HTML, single file, hostable on Vercel or opened locally
**Design system:** Putters League design system from `03-design/design-test/index.html`

**Layout:** Hybrid vertical timeline with expandable detail

**Content structure — 4 phases, color-coded:**

1. **Discovery & Purchase** (teal accent)
   - Find the league (Fever marketplace or PL website)
   - Buy a season pass (Fever checkout, one payment for all weeks)
   - Receive purchase confirmation (Fever email, immediate)

2. **Onboarding** (gold accent)
   - Welcome email from Putters League (within 24 hours of purchase)
   - Complete profile form (display name, skill level, partner preference)
   - Community group invite (GHL Community)
   - "Your First Session" guide (venue details, league rules)

3. **Weekly Play Cycle** (red/coral accent, marked as "repeats x6")
   - 48h before: Group assignment email (who you're playing with, which course)
   - 4h before: SMS reminder with check-in link
   - At venue: Tap "I'm here" on phone (SMS link opens mobile web page)
   - Play: Round at Puttshack, Trackaball tracks scores on venue screens
   - After play: One player photographs scoreboard, submits scores on phone
   - Score confirmation: Group members get SMS to confirm or flag (auto-accepts after 30 min)
   - Standings update: SMS with score + leaderboard link
   - Next morning: Email digest with full standings and rank movement

4. **Season End** (purple accent)
   - Final standings email with winner announcement
   - Renewal offer (early bird pricing for returning players)
   - Re-engagement outreach if no renewal after 7 days

**Expandable detail per step shows:**
- What the player sees (mock email/SMS preview text)
- Channel (email, SMS, mobile web page)
- Timing (immediate, 48h before, next morning, etc.)

**Design tokens from PL design system:**
- Font: Plus Jakarta Sans (headings), Manrope (body)
- Primary green: `#206d00` / `#38b000` / `#84fe58`
- Secondary gold: `#705d00` / `#fdd404` / `#ffe171`
- Background: `#f4fcea`
- Surface cards: `#ffffff` with `border-radius: 16px` and subtle shadow
- Phase accent colors: teal `#4ecdc4`, gold `#ffe66d`, coral `#ff6b6b`, purple `#c792ea`
- Mobile-responsive but not constrained to 430px (this is a desktop-shareable page, not the app)

**Interactions:**
- Click/tap any timeline step to expand detail panel
- Click again to collapse
- All steps collapsed by default (scannable overview first)
- Smooth expand/collapse animation (CSS transition)

---

### Artifact 2: How It Works Page

**File:** `01-planning/puttshack-mvp/artifacts/how-it-works.html`
**Format:** Self-contained HTML, single file, same design system
**Layout:** Three sections stacked vertically

**Section A: Layered Stack Diagram**

Three horizontal layers showing the system from the player's perspective down:

- **Top layer — "What Players See"**: Leaderboard, score entry, check-in page, emails, SMS messages. Styled with purple accent. The message: "Players only interact with simple web pages and messages on their phone."
- **Middle layer — "The Engine"**: Google Sheets + Apps Script. Handles pairings, standings, scoring, data sync. Styled with teal accent. The message: "One spreadsheet runs all the logic."
- **Bottom layer — "The Services"**: Fever (payments & discovery), GHL (emails, SMS, CRM), Vercel (web pages). Styled with gold accent. The message: "Three services we already use or that are free."

Arrows or connectors between layers showing data flow in plain language (e.g., "Player buys on Fever → imported to Sheets → GHL sends welcome email").

**Section B: What We Have vs. What We Build**

Two-column layout:

| Already Have (Configure) | Need to Build |
|---|---|
| Fever: ticketing & payments | Pairing engine (group assignments) |
| GHL: emails, SMS, CRM, website | Scoring engine (standings calculator) |
| Google Sheets: data storage | Player pages (leaderboard, score entry, check-in) |
| | Admin dashboard (season setup, score disputes) |
| | Data sync (Fever → Sheets → GHL) |

**Section C: What It Costs**

Simple cost table:

| Item | Monthly Cost |
|---|---|
| GHL (existing subscription) | $1,500 |
| Google Sheets + Apps Script | $0 |
| Vercel (web pages) | $0 |
| Fever commission | ~$320-480/mo during active season |
| Admin ops (VA service) | ~$60-100/mo |
| Insurance (amortized) | ~$40-125/mo |
| **Total during active season** | **~$1,920-2,205/mo** |

**Section D: Phased Roadmap**

Three-phase horizontal timeline:

- **Phase 1 (MVP):** One location, 24-48 players, 6 weeks. Build time: < 4 weeks.
- **Phase 2 (After Season 1):** Automated Fever sync, handicapping, AI recaps, second location.
- **Phase 3 (After 3+ seasons):** Database migration, multi-location rankings, mobile app.

---

### Artifact 3: Owner Questions Email

**File:** `01-planning/puttshack-mvp/artifacts/owner-questions-email.md`
**Format:** Markdown draft that Josh pastes into Gmail

**Structure:**

```
Subject: Putters League — Questions Before We Start Building

Hi Amanda and Bryan,

[1-2 sentence intro: we've completed the technology plan, here's what we need from you before we start building]

[Link to Player Experience page]
[Link to How It Works page]

---

BEFORE WE CAN BUILD
(We need answers to these before any tech work starts)

1. Puttshack Access Terms
   [2 sentences of context]
   → What we need from you: [specific ask]

2. Fever Contract — Data Terms
   [2 sentences of context]
   → What we need from you: [specific ask]

3. Fever Season Pass Confirmation
   [2 sentences of context]
   → What we need from you: [specific ask]

4. Who Runs the Admin Tool
   [2 sentences of context]
   → What we need from you: [specific ask]

5. Cancellation / Refund Policy
   [2 sentences of context]
   → What we need from you: [specific ask]

---

BEFORE WE CAN LAUNCH
(These can be answered while we build, but must be set before players sign up)

6. League Fee / Pricing
   [2 sentences of context]
   → What we need from you: [specific ask]

7. Insurance Coverage
   [2 sentences of context]
   → What we need from you: [specific ask]

8. Puttshack Venue Contact
   [1 sentence of context]
   → What we need from you: [specific ask]

9. Player Acquisition Plan
   [1 sentence of context]
   → What we need from you: [specific ask]

---

[Closing: reply inline, we'll schedule a call to discuss]
```

**Tone:** Direct, friendly, no jargon. Each question is self-contained — they can answer #4 without reading #1-3.

---

### Technical Companion Files (Local Only)

**Files:**
- `01-planning/puttshack-mvp/artifacts/player-experience_technical-notes.md`
- `01-planning/puttshack-mvp/artifacts/how-it-works_technical-notes.md`

**Content for player-experience technical notes:**
- Full communication touchpoint table (14 touchpoints with channel, sender, timing, system)
- Score confirmation flow detail (30-min auto-accept, flag process, photo evidence)
- Check-in flow detail (SMS → Vercel page → Sheets write → GHL confirmation SMS)
- Partner pairing algorithm summary (mutual request detection, pair-then-fill logic)
- Key assumptions that affect the player experience (no real-time scoring, manual Fever import delay)

**Content for how-it-works technical notes:**
- Full system architecture (from Company-Z-Technology-Plan.md Section 2)
- Data model summary (9 sheets, key relationships)
- Integration points table (from → to, method, trigger, data)
- Fever API/data limitations and contract requirements
- GHL workflow list (11 automated workflows)
- Build vs. configure breakdown with effort estimates
- Data ownership and portability analysis

**Audience:** Josh and Veronica only.

---

## File Structure

```
01-planning/puttshack-mvp/artifacts/
├── player-experience.html
├── player-experience_technical-notes.md
├── how-it-works.html
├── how-it-works_technical-notes.md
└── owner-questions-email.md
```

## Design System Reference

Source: `03-design/design-test/index.html`

The HTML pages use the Putters League design system but adapt it for desktop-shareable pages (not mobile-app-constrained). Key adaptations:

- **Max-width:** 800px (not 430px) — these are desktop/tablet pages shared via link, not app screens
- **Typography:** Same font stack (Plus Jakarta Sans headings, Manrope body)
- **Color palette:** Same CSS custom properties from the design system
- **Component patterns:** Cards with `border-radius: 16px`, pill badges, subtle shadows — adapted from the app design but simplified for informational pages
- **No bottom navigation or status bar** — these are standalone pages, not app screens
- **Responsive:** Readable on mobile but designed for comfortable desktop reading

## Out of Scope

- Interactive prototypes or clickable app mockups
- Detailed wireframes of the player-facing app
- Business model / P&L spreadsheet
- Fever or Puttshack contract drafts
- Any code for the actual product (pairing engine, scoring, etc.)
