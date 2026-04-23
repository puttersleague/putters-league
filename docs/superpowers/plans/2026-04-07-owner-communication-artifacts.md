# Owner Communication Artifacts — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create 3 shareable artifacts (2 HTML pages + 1 email draft) plus 2 technical companion files to align Putters League leadership on player experience, tech stack, and open business questions.

**Architecture:** Five standalone files in `01-planning/puttshack-mvp/artifacts/`. HTML pages are self-contained single files (inline CSS/JS, Google Fonts CDN) using the PL design system. Markdown files are plain content. No build step, no dependencies.

**Tech Stack:** HTML/CSS/vanilla JS (HTML pages), Markdown (email + technical notes)

---

## File Map

| File | Type | Purpose |
|---|---|---|
| `artifacts/player-experience.html` | HTML | Shareable player journey walkthrough |
| `artifacts/how-it-works.html` | HTML | Shareable tech stack + cost overview |
| `artifacts/owner-questions-email.md` | Markdown | Email draft Josh pastes into Gmail |
| `artifacts/player-experience_technical-notes.md` | Markdown | Technical companion for Josh + Veronica |
| `artifacts/how-it-works_technical-notes.md` | Markdown | Technical companion for Josh + Veronica |

All files live under: `/Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/`

---

## Task 1: Create artifacts directory

**Files:**
- Create: `01-planning/puttshack-mvp/artifacts/` (directory)

- [ ] **Step 1: Create the directory**

```bash
mkdir -p /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts
```

- [ ] **Step 2: Verify**

```bash
ls -la /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/
```

Expected: Empty directory exists.

---

## Task 2: Build player-experience.html

**Files:**
- Create: `01-planning/puttshack-mvp/artifacts/player-experience.html`

This is the largest artifact. A single self-contained HTML file with inline CSS and vanilla JS. Hybrid vertical timeline with 4 color-coded phases and tap-to-expand detail on each step.

- [ ] **Step 1: Write the complete HTML file**

Create `player-experience.html` with the following structure:

**Document setup:**
- `<!DOCTYPE html>`, charset UTF-8, viewport meta for responsive
- Google Fonts: Plus Jakarta Sans (700, 800) + Manrope (400, 500, 600, 700) + Material Symbols Outlined
- All CSS inline in `<style>` block
- All JS inline in `<script>` block at end of body

**CSS design tokens (from PL design system `03-design/design-test/index.html`):**

```css
:root {
  --primary: #206d00;
  --primary-container: #38b000;
  --primary-fixed: #84fe58;
  --on-primary: #ffffff;
  --on-primary-container: #0d3a00;
  --secondary: #705d00;
  --secondary-container: #fdd404;
  --secondary-fixed: #ffe171;
  --on-secondary-container: #6f5c00;
  --background: #f4fcea;
  --surface: #f4fcea;
  --surface-container-lowest: #ffffff;
  --surface-container: #e9f1df;
  --surface-container-high: #e3ebd9;
  --on-background: #171e13;
  --on-surface: #171e13;
  --on-surface-variant: #3f4a38;
  --outline: #6e7b66;
  --outline-variant: #becbb3;
  /* Phase accent colors */
  --phase-discover: #4ecdc4;
  --phase-onboard: #ffe66d;
  --phase-play: #ff6b6b;
  --phase-end: #c792ea;
}
```

**Page layout:**
- `body`: `font-family: 'Manrope', sans-serif; background: var(--background); color: var(--on-background); max-width: 800px; margin: 0 auto; padding: 40px 24px 80px;`
- Page header: PL app icon (green rounded square with golf flag emoji or material icon), title "Putters League", subtitle "The Player Experience"
- Brief intro paragraph: "Here's what it looks like to be a Putters League player, from discovering the league to completing your first season."

**Timeline structure:**
- Vertical line down the left side (2px solid, color transitions per phase)
- Each phase has a phase header: colored dot + phase name + phase description
- Under each phase header: a list of steps
- Each step is a clickable card:
  - **Collapsed state** (default): colored dot on timeline, step title, timing badge (e.g., "Immediate", "48h before"), channel icon (email/SMS/web)
  - **Expanded state**: card expands to show detail panel with:
    - Mock message preview (styled as an email subject/body snippet or SMS bubble)
    - Channel label: "Via Email" / "Via SMS" / "Via Mobile Web"
    - Timing: "Sent immediately after purchase" / "48 hours before each session"

**Phase content (all 18 steps):**

Phase 1 — Discovery & Purchase (--phase-discover):
1. "Find the League" — timing: "Anytime" — channel: Web — detail: "Players discover Putters League on Fever's marketplace (300M+ monthly users) or the Putters League website. The league shows up alongside other experiences in their area."
2. "Buy a Season Pass" — timing: "Anytime" — channel: Web — detail: "One payment covers all 6 weeks of league play. Checkout is handled by Fever. No need to book individual sessions."
3. "Purchase Confirmation" — timing: "Immediate" — channel: Email — detail: mock email preview: "Subject: Your Putters League Season Pass / From: Fever / You're in! Your season pass for Putters League at Puttshack [Location] is confirmed."

Phase 2 — Onboarding (--phase-onboard):
4. "Welcome Email" — timing: "Within 24 hours" — channel: Email — detail: mock email: "Subject: Welcome to Putters League! / From: Putters League / Here's what you bought and what happens next. Click below to complete your player profile."
5. "Complete Your Profile" — timing: "At your pace" — channel: Web — detail: "A short form to set up your league identity: display name, skill level (beginner/intermediate/advanced), and who you'd like to play with (partner preference)."
6. "Join the Community" — timing: "After profile" — channel: Email — detail: mock email: "Subject: You're invited to the league group / Join the community to meet other players, talk trash, and stay in the loop between sessions."
7. "Your First Session Guide" — timing: "2 days before Week 1" — channel: Email — detail: mock email: "Subject: Your First Session — What to Expect / Everything you need to know: where to go, what time, how scoring works, and who your League Captain is."

Phase 3 — Weekly Play Cycle (--phase-play, with "Repeats each week" badge):
8. "Group Assignment" — timing: "48h before" — channel: Email — detail: mock email: "Subject: Week 3 — Your Group Assignment / You're in Group 3 on the Mayan course with Sarah, Mike, and your partner Alex. See you Tuesday at 7pm!"
9. "Game Day Reminder" — timing: "4h before" — channel: SMS — detail: mock SMS bubble: "League night tonight! Puttshack Dallas at 7pm. Tap here to check in when you arrive: [link]"
10. "Check In at the Venue" — timing: "On arrival" — channel: Mobile Web — detail: "Tap the link from your SMS. A simple page opens on your phone: 'I'm Here.' One tap, and you get a confirmation with your group number and course."
11. "Play Your Round" — timing: "~60-90 min" — channel: In Person — detail: "Play your round at Puttshack. The venue's Trackaball technology tracks scores on their screens. Socialize, eat, drink. This is the fun part."
12. "Submit Scores" — timing: "After play" — channel: Mobile Web — detail: "One player in your group photographs the Puttshack scoreboard and enters everyone's scores on their phone. Uploads the photo as proof."
13. "Confirm Scores" — timing: "Within 30 min" — channel: SMS — detail: mock SMS bubble: "Scores submitted for your group: Sarah 847, Mike 792, You 831, Alex 768. Look right? [Confirm] [Flag an issue]" + note: "If nobody flags within 30 minutes, scores are automatically accepted."
14. "Standings Update" — timing: "After confirmation" — channel: SMS — detail: mock SMS bubble: "Standings updated! You scored 831 pts this week. You're now #7 overall. Check the leaderboard: [link]"
15. "Weekly Digest" — timing: "Next morning" — channel: Email — detail: mock email: "Subject: Week 3 Standings — You moved up! / Full standings, your rank movement (+2 this week), and highlights from last night."

Phase 4 — Season End (--phase-end):
16. "Final Standings" — timing: "After last session" — channel: Email — detail: mock email: "Subject: Season 1 Final Results / Congratulations to Sarah (1st place, 5,102 pts)! Your final rank: #7 of 48. Full season stats inside."
17. "Renewal Offer" — timing: "3 days after finale" — channel: Email — detail: mock email: "Subject: Season 2 Starts Soon — Early Bird Pricing / You're a returning player, so you get first access. Same day, same venue, new competition."
18. "We Miss You" — timing: "7 days, if no renewal" — channel: Email + SMS — detail: "A friendly nudge if you haven't renewed. Not pushy — just a reminder that registration closes soon and your spot isn't guaranteed."

**JavaScript:**
- `toggleStep(element)` function: toggles `.expanded` class on the clicked step card
- CSS handles the expand/collapse animation: `.step-detail { max-height: 0; overflow: hidden; transition: max-height 0.3s ease, padding 0.3s ease; }` / `.step.expanded .step-detail { max-height: 500px; padding: 16px; }`

- [ ] **Step 2: Open in browser to verify**

```bash
open /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/player-experience.html
```

Verify:
- Page loads with PL green background and correct fonts
- All 4 phases visible with correct accent colors
- All 18 steps visible in collapsed state with timing badges
- Clicking any step expands the detail panel with mock message preview
- Clicking again collapses it
- Readable on both desktop (800px) and mobile widths

---

## Task 3: Build how-it-works.html

**Files:**
- Create: `01-planning/puttshack-mvp/artifacts/how-it-works.html`

Same design system, same self-contained approach. Four sections stacked vertically.

- [ ] **Step 1: Write the complete HTML file**

**Document setup:** Same as player-experience.html (fonts, viewport, inline CSS/JS, same design tokens).

**Page header:** PL branding, title "Putters League", subtitle "How It Works"
**Intro:** "Here's how the technology fits together. The short version: players see simple web pages and text messages. Everything else runs behind the scenes."

**Section A — Layered Stack Diagram:**

Three horizontal cards stacked with subtle connector arrows between them:

Top card (purple `--phase-end` accent border-left):
- Label: "WHAT PLAYERS SEE"
- Icon row: material icons for `leaderboard`, `edit_note`, `check_circle`, `email`, `sms`
- Items: "Leaderboard page", "Score entry on phone", "Check-in page", "Emails", "Text messages"
- Footer note: "Players only interact with simple web pages and messages on their phone."

Middle card (teal `--phase-discover` accent border-left):
- Label: "THE ENGINE"
- Icon: `storage` or `grid_on`
- Items: "Google Sheets + Apps Script"
- Sub-items: "Pairs players into groups", "Calculates standings", "Syncs data between services"
- Footer note: "One spreadsheet runs all the logic. Free, fully owned by Putters League."

Bottom card (gold `--phase-onboard` accent border-left):
- Label: "THE SERVICES"
- Three sub-cards in a row:
  - Fever: "Tickets & Payments" — "Players buy here. 300M+ monthly users discover us here."
  - GHL: "Emails, SMS & CRM" — "Sends all player communications. Stores contact info."
  - Vercel: "Web Pages" — "Hosts the leaderboard, score entry, and check-in pages."
- Footer note: "Two services we already use + one free hosting platform."

Between cards: simple downward arrow with label "powers" and "connects to"

**Section B — What We Have vs. What We Build:**

Two-column card layout:

Left column — "Already Have (Just Configure)":
- Fever: ticketing & payments (checkmark icon, green)
- GHL: emails, SMS, CRM, website (checkmark icon, green)
- Google Sheets: data storage (checkmark icon, green)

Right column — "Need to Build":
- Pairing engine: assigns players to groups (wrench icon, gold)
- Scoring engine: calculates standings (wrench icon, gold)
- Player pages: leaderboard, score entry, check-in (wrench icon, gold)
- Admin dashboard: season setup, score disputes (wrench icon, gold)
- Data sync: Fever → Sheets → GHL (wrench icon, gold)

Below: a note — "Build estimate: < 4 weeks. Everything we build uses free tools."

**Section C — What It Costs:**

A clean card with a table. Use PL design system card styles (white background, 16px border-radius, subtle shadow).

| Item | Monthly Cost |
|---|---|
| GHL (existing subscription) | $1,500 |
| Google Sheets + Apps Script | $0 |
| Vercel (web pages) | $0 |
| Fever commission (during active season) | ~$320–480 |
| Admin ops (virtual assistant) | ~$60–100 |
| Insurance (amortized) | ~$40–125 |
| **Total during active season** | **~$1,920–2,205** |

Below table: note — "GHL is the biggest cost and we're already paying for it. Everything else is free or low-cost."

**Section D — Phased Roadmap:**

Three cards in a horizontal row (responsive: stack on mobile):

Phase 1 card (green accent):
- "MVP"
- "One location, 24–48 players, 6 weeks"
- "Build time: < 4 weeks"
- Badge: "WE ARE HERE" (PL primary-fixed green pill)

Phase 2 card (gold accent):
- "After Season 1"
- "Automated data sync, handicapping, AI recaps, second location"

Phase 3 card (tertiary blue accent):
- "After 3+ Seasons"
- "Database upgrade, multi-location rankings, mobile app"

- [ ] **Step 2: Open in browser to verify**

```bash
open /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/how-it-works.html
```

Verify:
- Layered stack diagram renders with three distinct layers and connectors
- Have vs. Build section shows two clear columns
- Cost table is readable with correct numbers
- Roadmap shows three phases with "WE ARE HERE" badge on Phase 1
- Responsive: readable on mobile widths

---

## Task 4: Write owner-questions-email.md

**Files:**
- Create: `01-planning/puttshack-mvp/artifacts/owner-questions-email.md`

- [ ] **Step 1: Write the email draft**

Content (complete — Josh pastes this into Gmail):

```markdown
Subject: Putters League — Questions Before We Start Building

Hi Amanda and Bryan,

We've finished the technology plan for running leagues at Puttshack. Before we start building, we need your input on a few business and operational questions. We've also put together two visual overviews you can check out:

→ Player Experience: [LINK — what it looks like to be a Putters League player]
→ How It Works: [LINK — how the technology fits together and what it costs]

Below are the questions, split into two groups. Just reply to this email and type your answers below each one.

———————————————————
BEFORE WE CAN BUILD
These need answers before any tech work starts.
———————————————————

1. PUTTSHACK ACCESS TERMS
The plan assumes we have open access to Puttshack on slow days (Sun–Wed). We need the terms locked down before we build around them.
→ Can you get the open access commitment in writing — even an email from the CEO? Specifically: can we claim specific courses on league nights, and what happens if the venue is unexpectedly busy?

2. FEVER CONTRACT — DATA TERMS
Before signing with Fever, we need to make sure we own our customer data. If Fever restricts our ability to contact players directly or export their info, our entire CRM and communication system is compromised.
→ Can you confirm these four items will be in the Fever contract: (a) we can export full customer data on demand, (b) we can contact Fever purchasers directly, (c) we keep all data if we leave Fever, (d) Fever doesn't share our customer data with competitors?

3. FEVER SEASON PASS
The plan assumes Fever's "season pass" product can work for a 6-week league where one purchase covers all sessions. If it can't, we have a fallback, but it changes how we set up ticketing.
→ Have you confirmed with your Fever partner manager that their season pass maps to a multi-week league? If not, can you set up that conversation this week?

4. WHO RUNS THE ADMIN TOOL
Someone needs to spend about 1–2 hours per week on admin tasks: importing purchase data, reviewing group pairings, and handling any score disputes. This doesn't need to be either of you, but it does need to be someone.
→ Are you open to hiring a virtual assistant service (like MyPanda) at roughly $60–100/month for this? Or do you have someone else in mind?

5. CANCELLATION / REFUND POLICY
We need a clear policy before we list on Fever. Players will ask, and the system needs to know how to handle mid-season drops.
→ Our recommendation is: full refund before Week 1, no refunds after Week 1. Season passes are non-refundable once play starts. Does that work for you, or do you want a different approach?

———————————————————
BEFORE WE CAN LAUNCH
These can be answered while we build, but need to be set before players sign up.
———————————————————

6. LEAGUE FEE / PRICING
We need to set the season pass price and make sure the math works after Fever's commission (est. 20–30%), ops costs, and insurance.
→ What price range are you considering per player per season? We'll model the break-even for you once we have a number.

7. INSURANCE
Puttshack will likely require general liability insurance before we can run league nights at their venue.
→ Does Putters League already have insurance from past tournaments? If so, does it cover recurring league operations at a third-party venue?

8. PUTTSHACK VENUE CONTACT
We need a direct phone/text contact at the Puttshack location for league nights — someone we can reach if a course is unavailable or there's an equipment issue.
→ Who is your day-to-day contact at Puttshack? Can you share their info?

9. PLAYER ACQUISITION
Fever's marketplace helps with discovery, but we need 24–48 paying players at one location for Season 1.
→ What channels are you planning to fill seats? Referral incentives, corporate team-building outreach, Puttshack cross-promotion, social media ads? Even a rough plan helps us time the build.

———————————————————

That's it — 9 questions. The first 5 are the ones that block us from starting the build, so those are the most urgent. Reply inline whenever you can, and we'll set up a call to talk through anything that needs discussion.

Thanks,
Josh
```

- [ ] **Step 2: Verify formatting**

Read the file back and confirm:
- No markdown rendering artifacts
- Questions are numbered and scannable
- Each question has context + a clear ask starting with →
- Two sections are clearly separated
- Links have placeholder text [LINK] for Josh to fill in

---

## Task 5: Write player-experience_technical-notes.md

**Files:**
- Create: `01-planning/puttshack-mvp/artifacts/player-experience_technical-notes.md`

- [ ] **Step 1: Write the technical notes**

Content sections:

**Header:** "Player Experience — Technical Notes / For Josh & Veronica / Companion to player-experience.html"

**Section 1: Communication Touchpoint Table**
Full 14-row table from the player journey diagram (player-journey.md):

| # | Touchpoint | Channel | Sender | Timing | System |
|---|---|---|---|---|---|
| 1 | Purchase confirmation | Email | Fever (auto) | Immediate | Fever |
| 2 | Welcome + profile form | Email | GHL workflow | < 1 hour after CSV import (not purchase) | GHL → triggered by Apps Script contact creation |
| 3 | Community invite | Email | GHL workflow | After form completion | GHL |
| 4 | First session guide | Email | GHL workflow | 2 days after invite | GHL |
| 5 | Weekly group assignment | Email | GHL workflow | 48h before session | GHL → data from Apps Script pairing |
| 6 | Game day reminder + check-in link | SMS | GHL workflow | 4h before session | GHL |
| 7 | Check-in confirmation | SMS | GHL workflow | On self-check-in | GHL → triggered by Vercel → Sheets write |
| 8 | Score confirm/flag request | SMS | GHL workflow | After group score submission | GHL → triggered by Vercel → Sheets write |
| 9 | Standings updated alert | SMS | GHL workflow | After all groups confirmed | GHL → triggered by Apps Script standings recalc |
| 10 | Weekly standings digest | Email | GHL workflow | Morning after session | GHL |
| 11 | Mid-season recap | Email | GHL workflow | After week 3 (of 6) | GHL |
| 12 | Final standings | Email | GHL workflow | After last session | GHL |
| 13 | Renewal offer | Email | GHL workflow | 3 days post-season | GHL |
| 14 | Re-engagement | Email + SMS | GHL workflow | 7 days post-season | GHL |

**Section 2: Score Confirmation Flow**
- One player per group submits scores via Vercel mobile web page
- Scores + scoreboard photo write to Google Sheets via Apps Script Web App endpoint
- Apps Script triggers GHL workflow → SMS to all other group members
- SMS contains confirm link and flag link (both Vercel pages)
- Confirm: writes confirmation to Sheets. Flag: writes flag + opens text field for description.
- 30-minute auto-accept: Apps Script time-driven trigger checks for unconfirmed scores older than 30 min, auto-accepts if no flags
- Flagged scores: photo evidence reviewed by admin (remote, async). Admin makes final call via admin dashboard.

**Section 3: Check-In Flow**
- GHL sends SMS with unique check-in URL (Vercel page, includes player ID + session ID as query params)
- Player taps link → mobile web page loads → single "I'm Here" button
- Button click: Vercel calls Apps Script Web App → writes check-in timestamp to Sheets (GroupMembers or Scores sheet, attendance column)
- Apps Script triggers GHL workflow → confirmation SMS with group number and course assignment
- Non-responders: 30 min after session start time, Apps Script marks absent. If absence creates group < 4, auto-adjusts groups and notifies affected players.

**Section 4: Partner Pairing Algorithm**
- During registration, players can enter a partner preference (name/email)
- Enrollments sheet stores partner_request (Player ID)
- Mutual request detection: Apps Script checks if Player A requested Player B AND Player B requested Player A → confirmed pair
- Pairing algorithm (runs before each session):
  1. Identify confirmed pairs from Enrollments
  2. Place pairs into groups (each pair stays together)
  3. Fill remaining group slots with solo players using round-robin no-repeat logic
  4. Balance groups by current rank (snake-draft ordering)
- Unmatched requests: treated as solo with a soft preference flag (no guarantee)

**Section 5: Key Assumptions Affecting Player Experience**
- Welcome email timing depends on Fever CSV import (manual in MVP — could be 24h delay)
- No real-time scoring during play (no Puttshack API). Standings update post-session only. Must set expectations in marketing.
- Puttshack screen name has no technical integration — dropped from registration form (optional at most)
- Community group hosted in GHL Community (requires GHL login — test friction before launch)
- Auto-accept after 30 min means some scores may be wrong if nobody checks. Photo evidence is the safety net.

- [ ] **Step 2: Verify completeness**

Read the file and confirm all 5 sections are present with complete content.

---

## Task 6: Write how-it-works_technical-notes.md

**Files:**
- Create: `01-planning/puttshack-mvp/artifacts/how-it-works_technical-notes.md`

- [ ] **Step 1: Write the technical notes**

Content sections:

**Header:** "How It Works — Technical Notes / For Josh & Veronica / Companion to how-it-works.html"

**Section 1: System Architecture**
Reproduce the high-level architecture from Company-Z-Technology-Plan.md Section 2:
- Fever (SaaS) → CSV export → Google Sheets + Apps Script → REST API → GHL
- Google Sheets + Apps Script → REST calls (Web App) → Vercel Frontend
- Puttshack (venue) → NO API → players photograph scoreboards → Vercel form
- No on-site admin. Players self-organize via self-check-in, score self-report, League Captain volunteer.

**Section 2: Data Model Summary**
9 Google Sheets tabs:
- Leagues (top-level container)
- Seasons (one run of a league, 4-6 weeks)
- Players (master player list, canonical record)
- Enrollments (player ↔ season junction, carries partner request + cumulative points)
- Sessions (one weekly play night)
- Groups (session group assignments)
- GroupMembers (player ↔ group junction, partner-paired flag)
- Scores (individual session scores + attendance)
- Standings (denormalized cache for leaderboard performance)

Scale: ~1,152 score rows/year/location. Google Sheets supports 10M cells. Years of headroom.

**Section 3: Integration Points**

| From | To | Method | Trigger | Data |
|---|---|---|---|---|
| Fever | Google Sheets | CSV upload (manual MVP) | Admin action | Player name, email, Fever order ID |
| Google Sheets | GHL | REST API (OAuth 2.0) | Apps Script on new player row | Contact creation, tags |
| GHL | Players | Email / SMS | Workflow triggers | Onboarding, reminders, score alerts |
| Vercel | Google Sheets | Apps Script Web App | User action (score entry, check-in) | Score writes, check-in writes |
| Google Sheets | Google Sheets | Apps Script | After score entry | Standings recalculation |

**Section 4: Fever API/Data Limitations**
- Fever Reporting API: OAuth 2.0, read-only. Can poll for purchase data.
- No webhooks documented. No programmatic event creation.
- Commission: estimated 20-30% (not 10-20% as originally planned)
- Data ownership: Fever generally retains customer data ownership. PL must negotiate export rights, direct contact permission, data retention on termination, and no-resale clause in the contract.
- Season pass product: unconfirmed whether it maps to a multi-week league. Fallback: sell as flat-price single event.

**Section 5: GHL Workflow List**
11 automated workflows (all configured in GHL Workflow Builder, no custom code):
1. New player synced → Welcome email + profile form link
2. Profile form completed → Community invite + onboarding guide
3. 48h before session → Group assignment email
4. 4h before session → SMS reminder + check-in link
5. Player checks in → Confirmation SMS
6. Scores submitted → Confirm/flag SMS to group
7. All groups confirmed → Standings updated SMS
8. Morning after session → Weekly digest email
9. Season midpoint → Halfway recap email
10. Season end → Final standings + renewal offer email
11. 7 days post-season, no renewal → Re-engagement email + SMS

**Section 6: Build vs. Configure with Effort Estimates**

| Component | Decision | Technology | Effort |
|---|---|---|---|
| Discovery & marketing | Configure | Fever + GHL | 2-3 hours |
| Ticketing & payments | Configure | Fever | 2-3 hours |
| CRM & contacts | Configure | GHL | Included in workflows |
| Player communications | Configure | GHL workflows | 4-6 hours |
| Community / social | Configure | GHL Community | 30 min |
| Website | Configure | GHL website builder | 1 day |
| Backend data store | Configure | Google Sheets (9 sheets) | 2-3 hours |
| Pairing engine | Build | Apps Script (~200 lines) | 1-2 days |
| Scoring engine | Build | Apps Script (~150 lines) | 1 day |
| Score entry + confirm UI | Build | Vercel (Next.js) | 1-2 days |
| Self-check-in UI | Build | Vercel (Next.js) | 0.5 day |
| Leaderboard UI | Build | Vercel (Next.js) | 1 day |
| Admin pages | Build | Vercel (Next.js) | 1-2 days |
| Fever → Sheets sync | Build | Apps Script (~50 lines) | 0.5 day |
| Sheets → GHL sync | Build | Apps Script (~100 lines) | 0.5 day |

Total custom code: ~500-700 lines Apps Script + Vercel frontend.
Total build estimate: < 4 weeks (including end-to-end testing).

**Section 7: Data Ownership & Portability**

| System | Data Held | Owned by PL? | Lock-in Risk | If PL Leaves |
|---|---|---|---|---|
| Fever | Purchase records, payment info, buyer name/email | No — Fever owns. Read-only access. | Medium-High | Lose purchase history unless pre-exported. Move to Stripe + GHL. |
| GHL | Contacts, comms history, workflows | Yes — PL's instance | Medium | Contacts exportable. Workflows/templates must be rebuilt. |
| Google Sheets | Everything operational | Yes — fully owned | None | Download as CSV anytime. Most portable layer. |

Recommendation: Google Sheets is the system of record for player identity. Monthly data export routine. Review Fever data terms before signing.

- [ ] **Step 2: Verify completeness**

Read the file and confirm all 7 sections are present with complete content.

---

## Task 7: Final verification

- [ ] **Step 1: Verify all 5 files exist**

```bash
ls -la /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/
```

Expected: 5 files:
- `player-experience.html`
- `how-it-works.html`
- `owner-questions-email.md`
- `player-experience_technical-notes.md`
- `how-it-works_technical-notes.md`

- [ ] **Step 2: Open both HTML pages in browser**

```bash
open /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/player-experience.html
open /Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/artifacts/how-it-works.html
```

Visual check:
- Both pages use PL design system (green background, correct fonts, rounded cards)
- Player Experience: timeline renders, expand/collapse works on all 18 steps
- How It Works: stack diagram, have-vs-build, cost table, and roadmap all render correctly
- Both are readable on desktop and mobile widths
