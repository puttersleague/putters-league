Subject: Putters League — Technical Status + Scope Tracker

Hi Veronica,

Sending you the technical companion to the update Amanda and Bryan are getting. Same project, different level of detail.

---

**Architecture (confirmed):** Google Sheets + Apps Script + Vercel + WeLevel/GoHighLevel. No native app for the pilot — everything is mobile web pages accessed via SMS/email links. This gets us to market in 2-4 weeks of build time with zero infrastructure cost.

**What I've put together:**

1. **Scope Tracker** — Every item in the plan has an ID (PL-001 through PL-109), a name, a scope definition, status, phase, and owner. 76 items across 11 categories. This is our single source of truth for what's in, what's out, and what's blocked. You can filter by status to see just the items that need input.

   → Scope Tracker: [LINK to scope-tracker.html]

2. **Proposed Answers** — The 12 inline questions from my review of the Company Z plan, each with a researched recommendation. These are my suggestions, not decisions — flagging for your review.

   → Proposed Answers: [LINK to Proposed-Answers-to-Open-Questions.md]

---

**Status summary from the scope tracker:**

- **Decided (MVP):** ~45 items — architecture, data model, scoring engine, pairing algorithm, check-in flow, leaderboard, admin dashboard, communication workflows, verification flow
- **Needs Input:** ~15 items — league pricing, cancellation policy, multi-ticket onboarding, walk-up registration, friend group requests, roster delivery format to Puttshack, admin operator hire, demand validation approach
- **Blocked:** 4 items — Puttshack access terms (PL-090), Fever data terms (PL-013), Puttshack date confirmation (PL-035), Fever signing timeline (PL-095)
- **TBD:** 3 items — QR code destination, Puttshack API access (Phase 2), Voice AI config

The blockers are all on the business/partnership side, not technical. Once Amanda and Bryan close the Puttshack terms and Fever contract, the build path is clear.

---

**Key technical decisions worth flagging:**

1. **System of record** is Google Sheets (PL-098). Email is the linking key across Fever, WeLevel, and Sheets. Fever and WeLevel are downstream.

2. **Two registration paths:** Fever for Puttshack leagues, Stripe for tournaments. Both feed into the same player database in Sheets.

3. **Score flow:** Player photographs Puttshack scoreboard → enters scores on mobile web page → group members get SMS to confirm/flag → auto-accepted after 30 min if no flags. Modeled on Scoreholio's cornhole league approach.

4. **WeLevel integration:** Built on GoHighLevel, which has a solid REST API, webhooks, and Zapier/Make support. Stripe already connected. 44 contacts in CRM. Multiple integration paths available — webhook, API polling, or Zapier middleware.

5. **Fever data import method is TBD.** Manual CSV from FeverZone is the fallback, but a Fever→WeLevel connection (via Zapier/Make or API) could eliminate the manual step entirely. Welcome email timing depends on which path we use.

---

**What I'd like your eyes on:**

- Review the scope tracker and flag anything that's missing, miscategorized, or scoped wrong
- The "Needs Input" items — some of these you and I can probably resolve together before bothering Amanda and Bryan
- The multi-ticket onboarding flow (PL-023) — this is the trickiest unsolved UX problem. When someone buys 4 league passes, only 1 person is in the system. The other 3 are ghosts until they onboard separately.

Let me know if you want to walk through any of this on a call.

Josh
