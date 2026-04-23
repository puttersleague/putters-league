# Putters League: Proposed Answers & Approaches

**Date:** April 7, 2026
**Context:** Responses to the 12 inline questions Josh added to the Executive Summary, plus approaches to the key content changes between the original plan and Josh's revised version.

**Sources used:**
- Company-Z-Technology-Plan.md (full plan)
- Architecture, data model, and player journey diagrams
- Fever platform research (commission structure, data policies, season pass capabilities)
- Scoreholio operational model (score confirmation, check-in mechanics)
- GHL / GoHighLevel capabilities

---

## Part 1: Answers to Josh's 12 Inline Questions

---

### Q-JS1: PL Website -- Route Through Fever or PL Stripe?

**Josh's question:** "If on PL website, does it route through Fever or PL Stripe?"

**Proposed answer: Route through Fever for MVP. Add Stripe as a Phase 2 backup.**

Reasoning:

- Fever's value proposition is **discovery**. If PL routes website visitors to its own Stripe checkout, Fever still takes a cut on Fever-originated traffic but PL keeps 100% on direct traffic. However, this creates **two payment systems to reconcile**, two sources of purchase data, and two onboarding flows from day one.
- For MVP simplicity, send all purchases through Fever -- one payment system, one CSV import process, one reconciliation flow.
- Track attribution aggressively: UTM tags on the PL website link to Fever. After Season 1, if data shows >50% of signups come from direct/organic (not Fever discovery), the economics justify adding Stripe + GHL payments for direct traffic and reserving Fever for marketplace discovery only.

**Action item for owners:** Confirm with Fever whether PL can embed a Fever checkout widget on the PL website (white-label) or must redirect to Fever's marketplace page.

---

### Q-JS2: Welcome Email Timing -- TBC 1 Hour

**Josh's question:** Flagged "within 1 hour of purchase" as TBC.

**Proposed answer: The 1-hour target is achievable but depends on how Fever data gets imported.**

The bottleneck is not sending the email (GHL workflows fire instantly on contact creation). The bottleneck is **getting the purchase data from Fever into Google Sheets**:

| Import method | Timing | Phase |
|---|---|---|
| Manual CSV download from FeverZone | Batch -- could be hours or next-day | MVP |
| Fever Reporting API polling (automated) | Configurable -- every 30 min | Phase 2 |
| Fever webhook (if available) | Near real-time | Unknown -- Fever doesn't publicly document webhooks |

**MVP reality:** Welcome email timing depends on the import method. If manual CSV (admin imports once daily), there could be a 24-hour gap between purchase and welcome email. If a Fever-to-WeLevel connection can be formed (via API, webhook, or Zapier/Make middleware), the gap shrinks to minutes. Fever sends its own purchase confirmation immediately, so the player isn't left in the dark either way.

**Recommendation:** Explore whether a Fever→WeLevel integration is feasible before defaulting to manual CSV. GoHighLevel supports webhooks and Zapier/Make; Fever has AsyncAPI specs. Even a lightweight Zapier bridge could eliminate the manual step. If manual CSV is the only option for MVP, prioritize automating in Phase 2.

---

### Q-JS3: Puttshack Screen Name -- Can't Push or Pull

**Josh's note:** "This is Puttshack system and is not exposed to any other services. Also we cannot push this name to Puttshack."

**Proposed approach: Drop the Puttshack screen name from the registration form entirely.**

If PL can't read or write to Puttshack's system, collecting the screen name serves no technical purpose. It would only be useful for:
- Players identifying each other on the Puttshack scoreboard during play
- Matching Puttshack scores to PL players (impossible without API access)

Since players will already know their group assignment and the scoreboard is photographed manually, the screen name adds friction to registration with no payoff.

**Alternative:** If there's a social/identity reason to collect it (e.g., players want to see each other's Puttshack names in the group assignment email), keep it as an **optional** field. But don't make it required.

---

### Q-JS4: Community Group -- Where Hosted and Monitored?

**Josh's question:** "Where is this hosted and monitored?"

**Proposed answer: GHL Community, monitored by the admin ops person (not the founders).**

The technology plan specifies GHL Community as the platform (it's a built-in feature of GHL's Unlimited plan). This is the right call for MVP:

| Option | Pros | Cons |
|---|---|---|
| **GHL Community** (recommended) | Already included in subscription; integrated with CRM; can segment by league/season | Less polished UX than dedicated social apps; requires GHL login |
| Facebook Group | Familiar to users; free; easy to moderate | PL doesn't own the data; algorithm controls visibility; brand dilution |
| Discord | Real-time chat; free; good for engaged communities | Higher barrier to entry for casual players; not integrated with CRM |
| WhatsApp Group | High engagement; familiar | Limited to 1,024 members; no CRM integration; admin burden |

**Monitoring:** The weekly admin ops person (see Q-JS11 below) should check the community group as part of their weekly 1-2 hour ops routine. Set up GHL notifications for new posts. Founders don't need to monitor daily -- the League Captain can flag anything urgent.

**Action item:** GHL Community requires players to create a GHL login. Test the friction of this step before launch. If it's too high a barrier, fall back to a simple WhatsApp group for Season 1.

---

### Q-JS5: Check-In -- "On What?"

**Josh's question:** What device/interface do players tap "I'm here" on?

**Proposed answer: Players tap a link in the 4-hour SMS reminder, which opens a mobile web page on their phone.**

The flow (already designed in the tech plan but not stated clearly in the executive summary):

1. GHL sends an SMS 4 hours before the session
2. The SMS contains a unique self-check-in link (Vercel-hosted page)
3. Player taps the link on their phone -- opens a simple mobile web page
4. Page shows: "League Night at [Location] -- Tap to check in"
5. Player taps a single button: "I'm Here"
6. Vercel writes the check-in to Google Sheets via Apps Script
7. GHL sends a confirmation SMS: "You're in Group 3, Mayan course. Look for Sarah, Mike, and Alex."

**No app download required.** It's a mobile web page accessed via SMS link. This is the same pattern Scoreholio uses for cornhole leagues -- players interact through their phone's browser, not a dedicated app.

**The check-in serves two purposes:**
- Confirms attendance so the pairing engine can auto-adjust groups if someone no-shows
- Gives the player their group/course assignment in a timely, contextual format

---

### Q-JS6: Score Confirmation -- "How?"

**Josh's question:** How do group members confirm submitted scores?

**Proposed answer: SMS notification with confirm/flag links, auto-accepted after 30 minutes.**

The full flow (from Section 4F of the tech plan):

1. One player in the group photographs the Puttshack scoreboard after the round
2. That player opens the score entry page (Vercel, mobile web -- link provided in post-play SMS or bookmarked)
3. They enter each group member's score and upload the scoreboard photo
4. On submission, GHL sends an SMS to **every other player in the group**: "Scores submitted for your group: [scores]. Confirm or flag within 30 min. [Confirm link] [Flag link]"
5. Player taps "Confirm" (simple web page, one button) or "Flag" (opens a text field to describe the issue)
6. If **no flags within 30 minutes**, scores are auto-accepted
7. If any player flags, the uploaded photo is used as evidence -- founders/admin resolve remotely

This is directly modeled on Scoreholio's approach. In practice, very few scores get flagged because:
- The photo evidence is right there
- Social pressure within the group deters misreporting
- The stakes are bragging rights, not prize money

**Key design note:** The 30-minute auto-accept window is critical. Without it, you'd need 100% response rate from every player every week, which won't happen. The auto-accept default assumes submitted scores are correct unless someone objects.

---

### Q-JS7: Fever Data Import -- Can This Be Automated?

**Josh's question:** Can the Fever purchase data import be automated?

**Proposed answer: Not in MVP. Yes in Phase 2, with caveats.**

| Phase | Method | Details |
|---|---|---|
| MVP | Manual CSV download from FeverZone | Admin downloads CSV, uploads to admin page, Apps Script parses and imports. ~15 min/week. |
| Phase 2 | Fever Reporting API polling | Apps Script runs on a timer (every 30-60 min), calls Fever's Reporting API (OAuth 2.0, read-only), pulls new purchases, auto-imports to Sheets. |
| Ideal (unlikely) | Fever webhook push | Fever pushes a notification to a PL endpoint on each purchase. Fever does not publicly document webhook support. |

**The Fever Reporting API exists** (documented in the tech plan's partner table) and supports OAuth 2.0 read-only access. The automation is straightforward Apps Script code (~50 lines) but requires:
- Fever API credentials (obtained through partner agreement)
- Confirmation that the API returns individual customer data (name, email, phone), not just aggregated sales data
- This is directly tied to Q3 in the formal questions section -- if Fever restricts customer data in their API, automation doesn't help

**Recommendation:** Don't block MVP on this. Manual import works fine for one location with 24-48 players. Automate in Phase 2 once the Fever API access is confirmed and tested.

---

### Q-JS8: Fever Revenue Share -- 20-30%?

**Josh's revision:** Changed Fever's estimated cut from 10-20% to 20-30% and tagged as COGS.

**Assessment: 20-30% is more realistic. The original 10-20% was optimistic.**

Based on available information about Fever's partner economics:
- Fever positions itself as a **marketing/discovery engine**, not just a ticketing tool. They charge a premium for access to their marketplace.
- For standard distribution partners (where Fever is selling someone else's experience), commissions are typically in the **20-30% range**.
- This is significantly higher than Eventbrite (~3-5% + processing fees) or Stripe (~2.9% + $0.30/transaction).
- The exact rate is negotiable and depends on volume, exclusivity, and how much Fever is involved in marketing/production.

**Updated cost math:**

| Scenario | Fee per player | 48 players | Per season |
|---|---|---|---|
| At 20% of $200 | $40 | $1,920 | High but manageable |
| At 25% of $200 | $50 | $2,400 | Significant |
| At 30% of $200 | $60 | $2,880 | Needs strong Fever-sourced attribution to justify |

**Josh is right to tag this as COGS.** Fever's cut is the single largest variable cost per player. The Phase 2 decision of whether to keep Fever or move direct-traffic purchases to Stripe + GHL should be driven by attribution data from Season 1.

**Action item for owners:** Get the exact commission rate in writing before signing. Ask if the rate is negotiable based on volume or exclusivity commitments.

---

### Q-JS9: Insurance -- Does PL Already Have It?

**Josh's question:** "Does Putters League already have insurance from hosting past Tournaments?"

**This needs a direct answer from the owners.** The tech plan can't answer this -- it's a business/legal question.

**What the plan recommends regardless:**
- Budget $500-$1,500/year for general liability insurance
- Puttshack will almost certainly require proof of insurance and possibly additional insured status naming Puttshack
- If PL already has GL coverage from past tournament hosting, confirm it covers recurring league operations at a third-party commercial venue (not just one-off events)
- Check whether the existing policy covers the self-organization model (no PL staff on-site during play)

**Action item for owners:** Review existing insurance policy with agent/broker. Confirm coverage scope for recurring league operations at Puttshack venues. Get a quote for additional coverage if needed.

---

### Q-JS10: Cancellations/Refunds -- Who Handles?

**Josh's question:** "How are cancellations/refunds handled and who does that (Fever?)"

**Proposed approach: Fever handles payment refunds. PL handles roster changes.**

| Scenario | Who handles | Process |
|---|---|---|
| Player wants full refund before Season starts | Fever | Standard Fever refund policy applies. PL admin removes player from Sheets roster. |
| Player drops mid-season | PL policy decision | Options: (a) no refund (season pass model), (b) pro-rated refund for remaining weeks, (c) transferable pass. Fever processes the refund if applicable. |
| Session cancelled by PL (weather, venue issue) | PL + Fever | PL extends the season by one week or issues a partial credit. Fever may need to process partial refunds depending on how the product is structured. |
| Player no-show (doesn't cancel, just doesn't come) | No action | No refund. Pairing engine auto-adjusts groups. |

**Key issue:** If Fever owns the payment relationship, PL may not be able to issue refunds directly. PL would need to request refunds through Fever's partner tools or have Fever handle customer service for payment disputes.

**Recommendation for MVP:**
- Set a clear policy upfront: **season passes are non-refundable after Week 1.** This is standard for recreational leagues.
- Pre-season cancellations get a full refund through Fever.
- Build the refund/cancellation policy into the Fever listing and the welcome email.
- The admin ops person handles the roster side (removing players from Sheets, adjusting pairings).

**Action item for owners:** Confirm with Fever how partner-initiated refunds work in their system. Can PL trigger a refund through FeverZone, or does the customer have to request it through Fever support?

---

### Q-JS11: Admin Ops Person -- MyPanda?

**Josh's question:** Is MyPanda a viable option for the part-time admin ops role?

**Assessment: An on-site staffing service like MyPanda could work, but the role is light enough that several options are viable.**

The weekly admin workload per the tech plan is ~1-2 hours/week for one location:
- Import Fever CSV (~15 min)
- Generate and review pairings (~15 min)
- Review score disputes via photo evidence (~15 min, often zero)
- Verify standings and review comms (~15-30 min)

| Option | Est. Cost | Pros | Cons |
|---|---|---|---|
| **MyPanda or similar staffing service** (on-site person) | ~$15-25/hr, ~$60-100/month at 1-2 hrs/week | Reliable, trained, accountable; physical presence at venue; scales if hours grow | Needs onboarding/training on PL tools; may not have sports/league context |
| **Fiverr/Upwork freelancer** | ~$10-20/hr | Cheaper; can find someone with relevant experience | Less reliable; need to manage the relationship |
| **Founder does it** | $0 | Full context; no onboarding | Founders said they don't have capacity/skill set |
| **League Captain (expanded role)** | Free season pass (~$200/season) | On-site presence + light admin | Mixing volunteer social role with admin responsibilities risks both |
| **Part-time local hire** | ~$50-75/week | Dedicated, trainable | Overkill for 1-2 hrs/week at one location |

**Recommendation:** Start with a staffing service (MyPanda or similar) for Season 1. MyPanda provides an on-site person, which means they could also cover some League Captain duties (welcoming players, handling issues in real time). The tasks are repetitive, well-defined, and can be documented in a simple runbook. Create a step-by-step admin guide with screenshots before Season 1. If this model works, it scales cleanly to multiple locations.

**Action item for owners:** Get a quote from MyPanda for on-site support on league nights plus 1-2 hours/week of admin tasks. Confirm they can handle: on-site player coordination, CSV uploads to a web interface, reviewing data in a simple dashboard, and basic decision-making (approve/flag scores based on photo evidence).

---

### Q-JS12: Risk Thresholds -- Minimum Players and Season Length

**Josh's revision:** Changed "minimum 16 players" to "16(?)" and "4 weeks" to "2?4? weeks."

**Proposed thresholds:**

**Minimum players: 16 is the right floor.**

- The pairing algorithm needs groups of 4-6 players
- At 16 players, you get 3-4 groups per session -- enough to feel like a "league" rather than a casual outing
- Below 16, the leaderboard is too thin to be competitive, group variety is limited, and the experience feels under-attended
- At 12 or fewer, cancel or delay the season -- it's not a league, it's a meetup

**Minimum season length: 4 weeks, not 2.**

- 2 weeks is too short to build any competitive arc or community
- Players need 3+ sessions to feel invested in standings
- The pairing algorithm needs multiple weeks to rotate groups meaningfully
- 4 weeks is the minimum for a "season" to feel real; exact season length TBD

**Recommendation:** Set the launch threshold at **20 signups minimum, 4-week minimum season**. If registration stalls between 16-20, extend the registration window by one week before deciding. Below 16, postpone and regroup.

---

## Part 2: Approaches to Key Content Changes

These address the strategic shifts between the original plan and Josh's revised version.

---

### Section 3 Title Change: "How Leagues Run" vs. "Feasibility of Running"

Josh reframed the self-organization section from an assertion to a question. This is the right instinct.

**Approach:** Treat Season 1 as a structured experiment with explicit success criteria:

| Metric | Success | Warning | Fail |
|---|---|---|---|
| Score submission compliance | >90% of groups submit scores same night | 70-90% submit within 24h | <70% submit or admin has to chase scores |
| Check-in usage | >80% of players self-check-in | 60-80% check in | <60% -- players aren't using the tool |
| Score disputes | <5% of submissions flagged | 5-15% flagged | >15% -- trust issues in the system |
| Player satisfaction (post-season survey) | >4/5 avg rating | 3-4/5 | <3/5 |
| Week 1 chaos level | Players self-organize within 15 min | Some confusion, League Captain resolves | Founders have to step in repeatedly |

If self-organization **fails** by these metrics, the Phase 2 decision is clear: elevate the League Captain to a paid host role (~$100/week) or hire a MyPanda-type on-site ops person.

---

### GHL Cost: $0 Incremental vs. $1,500/mo

Josh correctly changed this. The original plan listed GHL as "$0 incremental" because PL is already subscribed. But the $1,500/mo is real operating cost that should be in the cost picture.

**Approach:** The cost table should show **total operating costs**, not just incremental costs from the tech build. Updated view:

| Item | Monthly Cost | Notes |
|---|---|---|
| GHL (WeLevel) | $1,500 | Existing subscription -- CRM, email, SMS, website |
| Google Sheets + Apps Script | $0 | Free tier |
| Vercel hosting | $0 | Free Hobby plan |
| Fever commission | ~$320-480/mo (amortized) | 20-30% of league pass price x 48 players over N weeks |
| Insurance | ~$40-125/mo (amortized) | $500-1,500/year |
| Admin ops (VA) | ~$60-100/mo | 1-2 hrs/week at $15-25/hr |
| **Total monthly operating cost** | **~$1,920-2,205/mo** | During an active season |

This is the real number the owners need for unit economics modeling.

---

### Build Timeline: 2 Weeks vs. < 4 Weeks

Josh changed the estimate from "~2 weeks part-time for a technical operator" to "< 4 weeks (needs Fever integration documentation confirmed)."

**Assessment:** Both are reasonable depending on who is building. The key dependency Josh flagged -- Fever integration documentation -- is valid. The build can't be fully scoped until:

1. Fever's season pass product is confirmed to work for a multi-week league (Q4)
2. Fever's data export format is known (what fields are in the CSV?)
3. Fever API credentials are obtained (for Phase 2 automation)

**Recommendation:** Use "< 4 weeks" as the external estimate. Internally, the actual build work is ~2 weeks of hands-on time, but buffer for Fever coordination and end-to-end testing with real Fever data.

---

### Fever Data Terms: Questions vs. Contract Requirements

Josh strengthened the framing from "four questions to ask" to "requirements to confirm in the contract." This is the most important content change in the document.

**Approach:** Before signing the Fever partnership agreement, PL should have written confirmation (in the contract or a signed addendum) of these four items:

1. **Data export:** PL can export full customer data (name, email, phone) from Fever on demand, in a standard format (CSV minimum).
2. **Direct contact:** PL can contact Fever purchasers directly via email and SMS outside Fever's platform, for league operations and re-engagement.
3. **Data retention on termination:** PL retains all customer data if either party terminates the partnership. Fever does not delete partner customer data on termination.
4. **No data resale:** Fever does not share or resell PL customer data to competing partners or for Fever's own marketing of competing experiences.

**If Fever won't agree to these terms**, the plan already has a fallback: use Fever purely for discovery/marketplace exposure, but capture player identity independently through the GHL registration form. This makes the Fever email a secondary record, not the only one. In the worst case, move ticketing entirely to Stripe + GHL and lose Fever's discovery channel.

---

### Questions Deprioritized to "Later"

Josh moved Puttshack scoring data access (original Q6) and player acquisition strategy (original Q8) to a "Topics for Later" section. This is the right call -- neither blocks the MVP build.

**However**, both should be revisited at specific milestones:

| Topic | When to revisit | Trigger |
|---|---|---|
| Puttshack scoring data / API access | After Season 1 | If score submission compliance is a problem, or if PL wants to offer real-time features |
| Player acquisition beyond Fever | During Season 1 registration | If Fever-sourced signups are below the 20-player threshold after 1 week of listing |

---

## Summary: Priority Actions for Owners

**Before signing the Fever agreement:**
1. Get exact commission rate in writing
2. Confirm the four data terms (export, direct contact, retention, no resale)
3. Confirm season pass product works for an N-week league

**Before the tech build starts:**
4. Confirm Puttshack open access terms in writing (Q1 in formal questions)
5. Choose admin ops approach (recommend: quote from MyPanda or similar on-site staffing service)
6. Set the league fee and model unit economics with the updated cost table above
7. Confirm or obtain insurance coverage
8. Define the cancellation/refund policy

**Before Season 1 launch:**
9. Validate demand with a Fever listing (20+ signups in 2 weeks = go)
10. Create an admin runbook for the ops person
11. Plan for founders to attend Weeks 1-2 in person
12. Set up success metrics for the self-organization experiment
