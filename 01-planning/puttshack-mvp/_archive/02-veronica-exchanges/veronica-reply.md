Good questions - let me work through them section by section. A few things I've updated based on your feedback, and a few places I've had to say "still TBD."

---

**On "League" vs "Season" — picking one:**
I'd use them as distinct terms going forward. A League is the venue-specific program (e.g., Puttshack Midtown ATL League). A Season is a time-bounded run of that League (e.g., Summer '26). A League can run multiple Seasons. Players join a Season; they belong to a League. This also clears up your question about having both a Leagues sheet and a Seasons sheet in the data model — they're different levels of the same hierarchy.

**On pairing — splitting this out:**
Partner-requested pairs are locked for the season. Solo players get re-paired each session — simpler to run the algorithm fresh each week with fewer edge cases when people no-show, drop, or join mid-season. And yes, pairing is manual for MVP. Admin reviews and adjusts the Apps Script output before it goes out to players.

---

## High-Level Solution for Puttshack Leagues

* Phase 1 / MVP will be a mobile web-based league management layer to support scheduled events at Puttshack venues.
* Players buy a Season pass, get paired into groups, play mini golf, self-report scores, and compete on a cumulative leaderboard.
* No app download necessary. Everything runs through mobile web pages, email, and SMS.
* This is for the Pilot phase only. The long-term product is a native iOS/Android app. The transition is triggered by validation — not a fixed timeline. When we have 3+ venues and proven retention (players returning for a 2nd Season), we move to native.

---

## Tech Stack

* Fever for ticketing and discovery — white-label branded as Putters League. The PL website routes to the Fever URL. No separate PL checkout for MVP.
* Google Sheets for data storage
* Google Apps Script for backend logic
* Vercel/Next.js for front end mobile pages
* WeLevel for CRM, email/SMS, and PL website

**This is the MVP stack, not the long-term architecture.** When the pilot validates, two things change: Google Sheets → Supabase, and Apps Script → Next.js API routes. Those migrate together — same trigger (2+ concurrent venues or real-time leaderboard demands). Fever and WeLevel carry forward unchanged — they're business relationships, not tech choices. The native app gets added on top of the web layer when the model scales; it doesn't replace it.

---

## Player Experience (Pilot only)

* Users buy Season pass(es) on Fever marketplace. Fever is the payment processor, white-label branded as Putters League. One purchase covers all sessions.
* **One buyer / one ticket:** purchase = registration. Straightforward.
* **One buyer / multiple tickets:** Fever sells the passes but does not create the League registrations. Fever passes buyer info + enrollment count via their Partners API to Google Sheets. The buyer then receives a post-purchase link → invites group members via email/link → each person creates an account and auto-joins the group → group becomes a pre-formed pairing. This is the multi-ticket onboarding flow (PL-023) — still the trickiest open item.
* **User Onboarding** is an automated email sequence delivered by WeLevel: welcome, profile form (name, skill level, partner preference), first-session guide. WeLevel delivers the emails and hosts the forms. Vercel hosts the interactive player pages (check-in, scoring, leaderboard). The PL website (puttersleague.com, WeLevel-hosted) is the public entry point.
* **Full pilot flow:** Player buys on Fever → Fever Partners API pushes purchase data to Google Sheets → Apps Script creates WeLevel contact → WeLevel fires email sequence → player completes profile via GHL-hosted form → PL admin assigns pairings in Sheets → WeLevel sends pre-event SMS with check-in link → player checks in and scores via Vercel mobile web pages → leaderboard available via Vercel URL.
* **Players are paired before league day** for four reasons: (1) Puttshack needs to know who's starting when — walk-in chaos at 20+ players doesn't work. (2) Pre-event is the only window to resolve who the other ticket holders are before they show up. (3) If groups are assigned in advance, the system can auto-adjust and notify players when someone doesn't check in. (4) Arriving knowing your group removes friction and anxiety.
* **Check-in is two separate processes.** PL SMS ("I'm Here") confirms attendance and delivers group + tee time assignment. Puttshack check-in is physical — player gives their name at the front desk, staff confirms against the roster PL sent in advance, player gets their coded ball. No QR from PL needed. To be confirmed with Puttshack that they will load our roster into their system.
* Scoring is handled after each round. One player photographs the Puttshack scoreboard, enters scores via the Vercel mobile web page (from SMS link). Group members get SMS to Confirm or Flag. Scores are auto-accepted 30 minutes after submission.
* Cumulative points are scored across all Sessions of the Season (not individual rounds). Leaderboards are updated and available via URL.

---

## Data Architecture

* 9 Google Sheets: Leagues, Seasons, Players, Enrollments, Sessions, Groups, GroupMembers, Scores, and Standings.
  * **Leagues** = one row per venue-program. **Seasons** = one row per time-bounded run. Different levels of the same hierarchy.
* **Email is the primary linking key** across Fever, WeLevel and Sheets. Fever is auth-first (Facebook, Google, Apple, or email login) — no mobile field in their checkout. Mobile is not captured by Fever and must be a required field in the PL onboarding profile form. Both are required; they serve different purposes — email links the systems, mobile powers day-of operations.
  * One flag: buyers who authenticate via Facebook or Google on Fever will give us their OAuth email, which may not be the one they check. Worth accounting for in the onboarding sequence.
* Google Sheets is the system of record. WeLevel CRM will be downstream.
* **Data flow:** Fever purchase → Fever Partners API → Google Sheets → Apps Script creates WeLevel contact → onboarding workflow fires → pairing runs → comms go out → players play → scores submitted → standings update.
* **Leaderboard on WeLevel website:** iframe embed of the Vercel-hosted leaderboard page. No data sync between systems needed — you're right, data sync is a nightmare and we don't need it here.

---

## Admin Operations

All core admin functions live in password-protected Vercel admin pages, accessible remotely from any browser.

* **Data import:** Manual CSV export from FeverZone (Fever's partner portal) → uploaded to Sheets via Apps Script CSV parser. Manual weekly task for MVP. Phase 2 intention is to automate via API.
* **Pairings:** Apps Script generates group assignments. Partner preferences from the GHL onboarding form are locked first; admin reviews and adjusts before publishing to players. ~2 hours/week per venue.
* **Score disputes:** Open item. The 30-min auto-accept handles the majority. Active challenges — resolution path TBD between async remote review by PL or on-premise by an operational admin.

**On-site admin — I want to be direct about this:**
I think an on-site admin presence is essential for the pilot — not a nice-to-have. Four reasons:

1. There is no tech integration with Puttshack's check-in system. Someone needs to coordinate the roster handoff and troubleshoot when it doesn't go smoothly.
2. Some players will arrive having never completed onboarding — their friend bought the ticket and they show up without an account or a group assignment. Someone needs to be there to receive them.
3. First impressions determine whether the pilot works. Week 1 chaos will undermine confidence before the product has a chance to prove itself. This isn't an established league with experienced players — it's a brand new product at a brand new venue.
4. Pairings change when players no-show. Scores get challenged. These need someone present to resolve in the moment, not 24 hours later.

For the pilot I'd recommend a dedicated on-site admin at every league night — either a Puttshack staff member formally assigned to PL (to confirm in the venue agreement) or a service like MyPanda (real person on location, not virtual). This should be a planned cost, not a contingency.

---

## Blocking Items

1. **Puttshack Access Terms.** Still existential. Formal agreement needed. Need to confirm: insurance entity, what "success" looks like for Puttshack, and that they will load our roster into their check-in system before each league night.
2. **Puttshack Date Confirmation.** League schedules must be locked before tickets go on sale. Local GM or similar needs to sign off.
3. **Fever Data Terms.** Contract must include: full data export rights, direct contact rights, and data retention on termination.
4. **Fever Contract Signed.** The plan has assumptions about how Fever will operate and what their API passes through.

---

## Other Open Questions

* **Business model must be formalized before we build anything.** Ticket price, Fever's cut, and season length determine the minimum player count to break even. We can't set a price without understanding cost structure, and we can't test demand without a price. I'd recommend running a Fever listing with early-bird pricing first — if we can't get 20+ signups in 2 weeks, the business model question matters more than the technology.
* **Success metric:** If the pre-league signup doesn't hit the minimum, that's a signal to evaluate the model before building — not to build anyway and hope it fills. The decision tree: (1) adjust pricing or season length and retest, (2) evaluate channels beyond Fever, or (3) pause until demand is confirmed.
* **Multi-ticket onboarding** (one buyer, multiple players, same league) is the trickiest unsolved problem. The multiple location scenario — one player in leagues at different venues — is out of scope for the pilot and will need to be solved when the model scales.
* **Walk-up registration:** QR codes at the venue. We already have qr-code.ai QR codes at the test Puttshack location pointing to puttersleague.com.
* **WeLevel community:** Likely a later phase. WeLevel/GHL has a built-in Communities feature but no real-time group chat (most-requested feature, not yet shipped). WhatsApp group is the Season 1 fallback.
