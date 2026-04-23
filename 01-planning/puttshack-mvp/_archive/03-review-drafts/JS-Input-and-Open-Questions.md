# PUTTERS LEAGUE

## Technology Plan -- Executive Summary

### Puttshack Leagues Technology Solution

---

## How to Use This Document

This summary distills the full technology plan into the key information you need to review.

- Sections marked with questions need your input before we can proceed.
- Please add comments directly in Google Docs or reply to the questions in Section 6.

### Abbreviations

| Abbreviation | Meaning |
|---|---|
| PL | Putters League |
| PS | Puttshack |
| GHL or WL | We Level |

---

## 1. The Big Picture

Putters League sells structured, recurring mini golf league experiences at Puttshack venues on off-peak days (Sunday--Wednesday). Players pay a flat fee for a 4--6 week season, play weekly with assigned groups, and compete on a cumulative leaderboard.

The technology plan designs the complete system to run this business: from how players discover and buy a league pass, to how they get paired into groups, check in at the venue, report scores, and track standings.

### What We Already Have

| Platform | What It Does | What It Can't Do |
|---|---|---|
| Fever (pending) | Sells tickets, processes payments, marketplace discovery | No scheduling, scoring, pairing, or CRM |
| WeLevel/GoHighLevel (GHL) | CRM, email/SMS, website hosting, workflows, community groups | No scoring, leaderboards, or pairing logic |

### What We Need to Build

| Component | What It Does | Technology |
|---|---|---|
| Pairing Engine | Assigns players to groups each week, honors partner requests | Google Apps Script (GAS) or similar |
| Scoring Engine | Tracks cumulative points, calculates standings | GAS |
| Player-Facing Pages (pre-app) | Leaderboard, score entry with photo upload, self-check-in | GAS + Vercel website |
| Admin Dashboard | Season setup, roster management, score dispute resolution | GAS + Vercel website (password-protected) |
| Data Sync | Connects Fever purchases to GHL contacts to game data | GAS |

---

## 2. How It Works for Players

Here's the complete experience from a player's perspective:

### Discovery & Purchase

- Player finds the league in Search, Fever's marketplace or the Putters League website (if on PL website, does it route through Fever or PL Stripe?)
- Purchases a season pass through Fever's checkout (one payment covers all weeks)
- Receives purchase confirmation from Fever immediately

### Registration & Onboarding

- Receives a welcome email from Putters League within (TBC 1 hour of purchase)
- Completes a profile form: display name (where, skill level, partner preference, Puttshack screen name(tbd, this is Puttshack system and is not exposed to any other services. Also we cannot push this name to Puttshack)
- Gets invited to the league's community group for social interaction (where is this hosted and monitored?)
- Receives a "Your First Session" guide with venue details and league rules

### Weekly Play Cycle (repeats each week)

- **48 hours before:** Email with your group assignment, course, and who you're playing with
- **4 hours before:** SMS reminder with self-check-in link
- **At the venue:** Tap "I'm here" (on what?) to check in. Get confirmation with your group and course.
- **Play:** Play your round at Puttshack. Trackaball tracks scores on venue screens.
- **After play:** One player photographs the scoreboard and submits scores via phone. Group members confirm (How?).
- **Standings update:** SMS alert with your score + link to the live leaderboard
- **Next morning:** Email digest with full standings, your rank movement, and highlights

### Season End

- Final standings email with winner announcement
- Renewal offer for the next season (early bird pricing for returning players)
- Re-engagement outreach if no renewal after 7 days

### Partner Pairing -- A Key Differentiator

Players can request a specific partner during registration. If both players request each other, they're confirmed as a pair and play together every week. This is flagged as high-demand and is included in the MVP. It's one of the main reasons players choose a structured league over casual play.

---

## 3. Feasibility of Running Leagues Without On-Site Staff

This is the most important operational decision in the plan. Can Putters League operate league nights without a dedicated on-site host or admin? Will Players self-organize using digital tools?

### Cost Comparison

- **With paid host:** ~$100/week/location = $2,400/season (24 weeks across 4 seasons)
- **With League Captain volunteer:** ~$0 (or one free season pass worth ~$200)
- **Savings:** ~$2,200/year per location

### What Players Handle Themselves

- **Finding their group:** Assignments sent by email (48h) and SMS (4h) before each session
- **Checking in:** Self-check-in via SMS link. Tap "I'm here" and get group/course confirmation.
- **Score capture:** One player photographs Puttshack scoreboard, enters scores on phone, group confirms

### The League Captain (Volunteer or MyPanda?)

- A regular player who volunteers to be the on-site point of contact
- Not an employee -- no admin access, no score entry responsibilities
- **Role:** welcome new players on Week 1, answer basic questions, be the go-to if something feels off
- **Incentive:** free or discounted season pass (~$200 value)
- MyPanda hourly rate

### What Putters League Can Handle Remotely

Weekly remote operations per active league: ~1--2 hours/week. Does not scale past MVP or a few locations.

- Import Fever purchase data - can this be automated?
- Generate and review group pairings
- Review any score disputes via photo evidence
- Verify standings and review player communications

### Key Risk: This Model Is Unproven at Puttshack

The self-organization approach is inspired by Scoreholio (cornhole leagues) which runs thousands of league nights with player self-management. But a commercial mini golf venue is a different context. Season 1 is the test. Founders should physically attend Weeks 1--2 to observe.

If self-organization fails, the League Captain role can be elevated to a paid host in Season 2.

---

## 4. Key Decisions in the Plan

The technology plan makes several strategic choices. Here's what was decided and why:

| Decision | What It Means | Why |
|---|---|---|
| Google Sheets as the database | All league data (players, scores, standings, pairings) lives in Google Sheets | Free, fully owned by Putters League, easy to audit, years of capacity at MVP scale (~1,000 rows/year) |
| Player self-reported scores | Players photograph the Puttshack scoreboard and enter scores themselves | Puttshack has no API or data export. This model (proven by Scoreholio) is the only option without on-site staff. |
| No real-time scoring | Standings update after play, not during | Impossible without Puttshack API access. Must set expectations in marketing. |
| Google Sheets is the system of record | Player identity is canonical in Sheets. Fever and GHL are downstream. | Ensures Putters League owns its data regardless of platform changes. |
| Low cost incremental infrastructure | All new tech start with free tiers (Sheets, Vercel, Apps Script) | Appropriate for pre-revenue. |
| Both solo and partner pairing in MVP | Players can register solo or request a partner from day one | Flagged as a high-demand feature. TBD incremental complexity |

---

## 5. What It Costs and How Long It Takes

### Technology Costs (MVP)

| Item | Cost |
|---|---|
| Google Sheets + Apps Script | $0 for MVP |
| Vercel hosting (Hobby plan) | $0 for MVP |
| GHL (already subscribed) | $1500/mo |
| Fever | Revenue share per ticket (est. 20-30%?) COGS |
| **Total monthly infrastructure** | **$1500/month TBC** |

### Hidden Costs to Budget For

- **Insurance:** Puttshack will likely require general liability. Budget $500--$1,500/year. Does Putters League already have insurance from hosting past Tournaments?
- **Marketing:** Social ads or local promotions to fill 48 seats at Season 1
- **Founder ops time:** ~1--1.5 hours/week per active league (remote)

### Build Timeline

**Estimated:** < 4 weeks (needs Fever integration documentation confirmed)

This covers: setting up the Sheets data model, writing the Apps Script code, building the Vercel pages, configuring GHL workflows, and end-to-end testing.

### Phased Approach

| Phase | Goal | When |
|---|---|---|
| Phase 1 | Run one real league: 24--48 players, one Puttshack location, N weeks | MVP -- build and launch |
| Phase 2 | Optimize: automated Fever sync, handicapping, AI recaps, second location | After Season 1 completes |
| Phase 3 | Scale: migrate database, multi-location rankings, playoffs, mobile app | After 3+ successful seasons |

---

## 6. Questions That We Need to Answer Before the Tech Build

### CRITICAL -- Blocks Launch

These must be resolved before anything gets built.

#### Q1: What are the terms of the Puttshack open access agreement?

The plan assumes Putters League has "open access" to Puttshack on slow days. But we need to know:

- Can Putters League claim specific courses on league nights, or just use whatever's available?
- Is this commitment in writing (even an email from the CEO)?
- What happens if the venue is unexpectedly busy on a league night?
- What are Puttshack's requirements for insurance, liability, and third-party branding?

#### Q2: Who will operate the Admin interface?

For the pilot league at one location it is ideal to have someone (Puttshack employee or Putters League rep) to be present for operational considerations (scoring escalations, venue availability issues) at the Puttshack.

How are cancellations/refunds handled and who does that (Fever?)

Options presented in the plan:

- Hire a part-time remote ops person - My Panda?

### HIGH PRIORITY -- Needed Before Build

These shape how the system is configured.

#### Q3: What are Fever's data and contact terms?

The plan flags four specific questions that determine whether Putters League truly owns its customer relationship. Since the agreement is not yet signed it is recommended to confirm in the contract that:

- Putters League can export full customer data (name, email, phone) from Fever on demand.
- Putters League can contact Fever purchasers directly outside of Fever's platform.
- Putters League can save/export all customer data if either party terminates the Fever partnership.
- Confirm if Fever shares or resells customer data to competing partners?

#### Q4: Can Fever's season pass map to a multi-week league?

What is the definition of a Fever Season Pass?

The plan assumes Fever's season pass product works for a 4--6 week league where one purchase grants access to all sessions. If not, the fallback is selling as a flat-price single event and managing sessions outside Fever.

#### Q5: What is the target league fee and does the unit economics work?

The technology plan does not model the business P&L. Before building, we need:

- What is the amount of a season pass per player?
- What is the break-even player count after Fever's cut + ops costs + insurance?
- What's the refund/cancellation policy for mid-season drops?

#### Q6: Who is the day-to-day venue contact at Puttshack?

The plan needs a clear escalation path for league nights: who do you call if a course is unavailable or equipment is down.

---

## 7. What Could Go Wrong

The technology risk is near zero: Google Sheets, Apps Script, and Vercel are battle-tested and we can start with free service levels. The real risks are business and operational:

| Risk | Severity | What We'd Do |
|---|---|---|
| Not enough players sign up (e.g., <24) | High | Set minimum at 16(?), shorter season (2?4? weeks), test pricing. Run a Fever waitlist first. |
| Puttshack open access doesn't guarantee capacity | High | Get terms in writing. Have backup dates. Over-communicate with players. |
| Self-organization fails at the venue | Medium | Founders attend Weeks 1--2. Elevate League Captain to paid host if needed. |
| Player no-shows disrupt groups | Medium | Require 24h absence notice. Over-register by 10%. Auto-adjust groups. |
| Score disputes or inaccurate reporting | Low | Photo evidence required. Group confirmation catches errors. Social pressure deters cheating. |
| Fever changes pricing or restricts data | Medium | Fever is discovery only. Can move to Stripe + GHL payments. Review data terms now. |
| Partner pairing creates awkward groups | Low | Pairs mixed with solos. Monitor feedback. Adjust algorithm. |

---

## 8. Who Owns What Data

An important strategic consideration: the player data lives across three systems. Here's what you own and what you'd lose if you left any platform:

| System | Data Held | You Own It? | If You Leave |
|---|---|---|---|
| Fever | Purchase records, payment info, buyer name/email | Fever owns it. You get read-only access. | Lose purchase history unless pre-exported |
| GHL | Contacts, communication history, workflows | Yes. Contacts exportable. | Loss of workflows/templates. Rebuild a new CRM. |
| Google Sheets | Everything operational: scores, standings, pairings, enrollments | Fully owned. Download anytime as CSV. | Zero lock-in. Most portable layer. |

### Recommendation

- Establish a weekly/monthly data export routine (low time investment, prevents catastrophic data loss).
- Review Fever's partner data terms before launch (see Q3 above).
- Google Sheets is the system of record for player identity from day one.

---

## 9. Recommended Next Steps

### Before any technology gets built:

1. **Validate demand.** Run a Fever listing with a waitlist or early-bird pricing. If we can't get 20+ signups in 2 weeks, then we should reconsider the approach.
2. **Lock down Puttshack terms.** Get open access commitment in writing. Confirm course availability, insurance requirements, and branding permissions.
3. **Review Fever data terms.** Answer the four questions in Q3 above. This determines who owns the customer relationship.
4. **Decide who runs the Admin.** This is a blocking operational gap. Pick an option from Q1 above.
5. **Model the unit economics.** Set the league fee. Calculate costs per player per season. Determine break-even.

### Once those are answered:

1. **Build the MVP (< 4 weeks).** Google Sheets data model, Apps Script (pairing + scoring + sync), Vercel frontend, GHL workflows.
2. **Run Season 1.** One location, 24--48 players, N weeks. PL reps attend Weeks 1--2 in person.
3. **Evaluate and iterate.** Did self-organization work? Did players enjoy it? Did they renew? Then decide Phase 2 priorities. We need a customer feedback loop.

---

## The Bottom Line

The technology risk is low, the infrastructure cost is minimal, and everything is replaceable.

The real risks are business and operational: venue access terms, demand validation, unit economics, and whether the self-organization model delivers a good enough player experience. We should validate the business assumptions first, before bigger tech investments (post MVP).

---

## Topics / Questions for Later

### Q6: What Puttshack scoring data can you access?

Currently no API or data export exists from Puttshack's Trackaball system. The plan uses player self-reported scores as the workaround. If this works for the MVP there should be a conversation with Puttshack about future API access or score export.

### Q8: What is your player acquisition strategy beyond Fever?

Filling 48 seats at one location requires targeted outreach. What channels are you planning? Referral incentives? Corporate team-building? Puttshack cross-promotion? Social media ads?
