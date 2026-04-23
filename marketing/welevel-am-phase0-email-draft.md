# Phase 0 — WeLevel AM Email Draft

**Purpose:** unblock WeLevel Phase 0 by getting clear answers from the WeLevel AM on operational and contractual scope. Answers feed Session 41 (Phase 0 closure + Q1a Agents characterization) and Session 42 (Q3 execution).
**Intended recipient:** WeLevel account manager (Josh: replace salutation with the AM's first name).
**Draft date:** Session 36.

---

**Subject:** Putters League — a few scoping questions as we kick off build

Hi WeLevel team,

We're getting ready to start configuring our WeLevel instance ahead of our Season 1 pilot (Puttshack-Atlanta-Midtown, launching in the coming weeks). Before we cut into the build, I want to confirm a few scope and contract items so we plan the right things in the right order. Where a short written answer works, that's fine; if a call is faster, happy to jump on one.

1. **Service surfaces — who does what.** Which surfaces does WeLevel (as our agency) operate on our behalf versus which does Putters League operate directly? Specifically: social, website, blog, email campaigns, AI agents (Voice AI + Workflow AI + Conversation AI + Marketing AI), reputation / reviews, and paid ads. A surface-by-surface split — even rough — helps us staff correctly.

2. **A2P 10DLC compliance.** What's the current status of our 10DLC submission (submitted / pending / approved), and what's the per-message SMS cost on our plan once it clears? We have an SMS reminder step in our pre-event workflow and need to know whether to plan around SMS or fall back to email/push for Season 1.

We Level dashboard confirmed 

3. **Community feature.** Is the Community product toggled off by default, or license-missing on our plan? If it's license-gated, what does activation look like (cost, turnaround)? We'd like to understand the option before we close scope.

It does not appear to be available in the We Level dashboard. Ive requested a copy of the contract.

4. **Voice AI — per-minute rate for 805-PUTT-OFF.** What's the inbound per-minute rate on our contract? Any separate outbound rate (we don't plan outbound in Season 1, but want to know the ceiling)? Any monthly minute floor or ceiling we should be aware of?

Copy of the contract requested

5. **Data guarantees — export, retention, portability.** What contractual or policy-level guarantees do we have on (a) exporting our contact data + conversation history, (b) data retention if we pause or end service, and (c) portability to another system if that ever comes up? We're mirroring the data considerations in our Fever contract negotiation and want to get ahead of these questions.

Copy of the contract requested

Whatever you can send back this week is great — item 2 (10DLC status) is the most time-sensitive because it gates our SMS testing.

Thanks,
Josh Searcy
Putters League
[phone] | [email]

---

## Internal notes (do not send)

- Salutation: insert AM first name if known; otherwise "Hi WeLevel team,".
- Tone: SLA-style, bulleted, direct. No filler words.
- Dependencies this unlocks:
  - Session 41: (1) Capabilities & Contractual Scope section in `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`. (2) pilot AI-agent scope decision.
  - Session 42: SMS workflow step build (Workflow B T-2h) gated on item 2.
  - Cost envelope in `docs/Infrastructure-Overview.md` §5 completed after items 2 and 4 resolve.
- Outstanding fields still TBD after this email lands: AM's stated A2P per-message rate (line in §5 cost table), Voice AI per-minute rate (line in §5), Community activation path (Future scope §8 item).
