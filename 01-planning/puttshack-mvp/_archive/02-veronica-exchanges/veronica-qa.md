# Veronica Q&A Tracker

Responses to Veronica's questions on the technical brief.
Reference: [Glossary](../../../memory/glossary.md)

**Status key:** 🟢 Answered | 🟡 In Progress | 🔴 Open | ⚪ Deferred

---

## Terminology & Structure

### V1 — "League" vs "Season" terminology 🟢
**Veronica:** *"I think you should choose between terminology for 'league' vs 'season'."*

**Answer:** Distinct terms, not interchangeable.
- **League** = the venue-specific program. A League is tied to a location. e.g., *Puttshack Midtown ATL League*.
- **Season** = a time-bounded run of a League. e.g., *Summer '26* or *May 2026*.

A League can run multiple Seasons over time. Players join a Season; they belong to a League.

> This also resolves **V9** — the Leagues and Seasons Google Sheets map directly to this hierarchy: one row per venue-program in Leagues, one row per time-bounded run in Seasons.

---

### V1b — Re-pair weekly or same partners for the season? Manual for MVP? 🟢
**Veronica:** *"Do you re-pair every week of said league based on who is there and when, or do you have the same partners? For MVP, I assume pairing is manual."*

**Answer:**
- Partner-requested pairs are locked for the season.
- Solo players are re-paired each session. Simpler to run the algorithm fresh each week — fewer edge cases when players drop, no-show, or join mid-season.
- MVP pairing: Yes, manual. Admin reviews and adjusts App Script-generated groups in Vercel admin pages before publishing to players.

---

### V2 — Registration via Fever only, or also PL website for MVP? 🟢
**Veronica:** *"Is registration available via both Fever and PL website for MVP?"*

**Answer:** Fever is the registration and payment platform for MVP, white-label branded as Putters League. The PL website directs players to the Fever registration URL. No separate PL checkout for MVP.

---

### V3 — Group registration in Fever, or one-by-one only? 🟢
**Veronica:** *"Do we allow people to register groups in Fever or only one by one for MVP?"*

**Answer:** Fever sells passes but does not create the League registration. Fever purchase info containing the Buyer + # of tickets is shared via their Partners Service API and saved into PL Google Sheets.

- **One Player / One Purchase:** Purchase = Registration. Straightforward.
- **One Player / Multi-Purchase:** Buyer receives a post-purchase link → invites group via email/link → each person creates account and auto-joins group → group becomes a pre-formed pairing.

Requires Fever to pass enrollment count per buyer. Tracked in scope as **PL-023 — Multi-Ticket Onboarding**.

---

## Tech Stack

### V4 — Is Google Sheets + Apps Script the long-term suggestion? 🟢
**Veronica:** *"Is this the long term suggestion?"*

**Answer:** Google Sheets + Apps Script is the MVP/Pilot stack — a deliberate choice for speed and simplicity, not a permanent architecture. When the pilot is validated, two components change:
- **Google Sheets → Supabase** (triggered when concurrent venues/sessions cause conflicts or real-time leaderboard demands exceed Sheets' capability)
- **Apps Script → Next.js API routes** (bundled with the Supabase migration — same trigger)

What stays throughout: Fever (business relationship), WeLevel (business relationship), Vercel/Next.js (evolves into admin dashboard + leaderboards, not replaced). The native iOS/Android app is an *addition* on top of the web layer, not a replacement. See V5.

---

## Player Experience

### V5 — Is the Player Experience section MVP only? 🟢
**Veronica:** *"Is this for MVP only?"*

**Answer:** Yes — the Player Experience described (mobile web, SMS check-in, photo scoring, manual pairing) is for the Pilot phase. The long-term product is a native iOS/Android app built with React Native + Expo.

The transition is triggered by validation, not a fixed timeline:
- **Sheets → Supabase + Apps Script → API routes:** 2+ venues running simultaneously with concurrent scoring sessions
- **Native iOS/Android app:** Proven player retention (2nd season returns), push notifications becoming critical, 3+ venues and 150–200+ active players

Fever and WeLevel carry forward unchanged at scale.

---

### V6 — "Community invite" — where? PL website? 🟢
**Veronica:** *"Where? PL website, yes?"*

**Answer:** WeLevel delivers the emails and hosts the forms. Vercel hosts the interactive player-facing pages (check-in, scoring, leaderboard). The PL website (puttersleague.com, WeLevel-hosted) is the public entry point.

**Pilot user & system flow:**
Player buys on Fever → Fever Partners API pushes purchase data to Google Sheets → Apps Script creates WeLevel contact → WeLevel fires automated email sequence (welcome, profile form, first-session guide) → player completes profile via GHL-hosted form → PL admin assigns pairings in Sheets → WeLevel sends pre-event SMS with check-in link → player checks in and scores via Vercel-hosted mobile web pages → leaderboard available via Vercel URL.

---

### V7 — Why pair players before league day? 🟢
**Veronica:** *"Why is this important to do before league day?"*

**Answer:** Four reasons:
- **Tee time logistics** — Puttshack needs to know who's starting when. Walk-in chaos at 20+ players doesn't work.
- **The unknown user problem** — pre-event is the only window to resolve who the other ticket holders are before they show up at the venue.
- **No-show handling** — if groups are known in advance, Apps Script can auto-adjust when someone doesn't check in and notify affected players before they arrive.
- **Player experience** — arriving and already knowing your group removes friction and anxiety.

---

### V8 — Does check-in SMS link also give Puttshack check-in QR/info? 🟢
**Veronica:** *"Does this also give you QR/info to check in at Puttshack?"*

**Answer:** Two separate check-in processes:

- **PL check-in** (SMS "I'm Here" link) — confirms attendance in the PL system and delivers group + tee time assignment to the player's phone.
- **Puttshack check-in** (venue front desk) — player arrives, gives their name, staff confirms against the roster, player gets their digitally coded ball and is directed to their course.

No QR code or booking reference from PL is needed for the Puttshack step — it is name-based. The dependency is that PL sends the roster to the Puttshack venue in advance and the venue loads it into their check-in system. **To be confirmed with Puttshack.**

---

## Data Architecture

### V9 — How do Leagues and Seasons sheets differ? 🟢
**Veronica:** *"You have Leagues and Seasons listed here and I don't know how you differentiate them."*

**Answer:** Resolved by V1. League = venue-program (one row per location). Season = time-bounded run of that League (one row per cohort/month). Same hierarchy, different levels.

---

### V10 — Email or mobile as primary key identifier? 🟢
**Veronica:** *"Should it be email or mobile?"*

**Answer:** Email is the primary linking key — confirmed by Fever's auth-first checkout (Facebook, Google, Apple, or email login — no mobile field in their flow). Mobile is not captured by Fever and must be a required field in the PL onboarding profile form post-purchase. Both are required; they just enter the system at different stages.

**⚠️ OAuth flag:** If a buyer authenticates via Facebook or Google on Fever, the email PL receives is their OAuth email — which may not be the address they check regularly. Data quality risk to monitor and address in onboarding messaging.

---

## Open Questions

### V11 — Why does the exact business model matter right now? 🟢
**Veronica:** *"Why does it matter to know this data right now?"* (re: # of weeks, ticket price, Fever cut)

**Answer:** To evaluate whether the business model is realistic before committing to a build. Ticket price, Fever's cut, and season length determine: (1) minimum player count to break even, (2) whether PL's net revenue per player is viable at scale, and (3) what the Fever listing needs to say before it can go live. You can't test market demand without a price, and you can't set a price without understanding your cost structure.

This connects directly to V12 — without a formal model, there's no baseline to measure success or failure against.

**Pre-league signup test:** The current plan includes running a Fever listing with early-bird or waitlist pricing *before* any technology is built. If the listing can't attract 20+ signups within 2 weeks in the target market, the business model question is more important than the technology question. This test is the cheapest and fastest validation available — a Fever listing and a Google Sheet, nothing more.

---

### V12 — What if only 10 players register? Impact of missing success metric? 🟢
**Veronica:** *"What if it's only 10 then? What is the impact of not hitting the 'success' metric?"*

**Answer:** If the pre-league signup test doesn't hit the minimum threshold, it's a signal to evaluate the model before building — not to build anyway and hope it fills. The impact of launching with 10 players isn't just a bad pilot; it's an insufficient data set to validate anything, and likely unprofitable after Fever's cut.

The formal business model (V11) defines the minimum viable player count. If the pre-league signup doesn't reach that number, the decision tree is: (1) adjust pricing or season length and retest, (2) evaluate alternative registration channels beyond Fever, or (3) pause the build until demand is confirmed. Success isn't a vanity metric — it's the threshold at which the model is worth continuing to invest in.

---

### V13 — Where does the weekly admin person do their work? 🟢
**Veronica:** *"Where do they do this? A web interface? A Google Sheet? Is it export/import?"*

**Answer:** All three core admin functions live in password-protected Vercel admin pages, accessible remotely from any browser. No direct Google Sheet manipulation required by the admin — Sheets is the data layer, not the interface.

- **Data import:** Manual CSV export from FeverZone (Fever's partner portal) → uploaded into Google Sheets via an Apps Script CSV parser. MVP is a manual weekly task. Phase 2 intention is to automate via API.
- **Pairings:** Apps Script algorithm generates group assignments. Partner preferences are captured in the GHL onboarding profile form → stored in Sheets → algorithm locks requested pairs first before assigning solo players. Admin reviews and adjusts output in Vercel admin pages before publishing to players. Note: one-way vs. mutual partner confirmation mechanic is still TBD (see V1b).
- **Score disputes:** Open item. The 30-minute auto-accept window handles the majority of cases. If a player actively challenges after the fact, the resolution path is TBD — either async remote review by PL via Vercel admin pages, or on-premise by an operational admin. Connects directly to V14.

---

### V14 — On-site admin: elaborate on Josh's concerns 🟢
**Veronica:** *"You felt very passionately about this. I think this one line does not do your thoughts and concerns justice."*

**Answer:** An on-site admin presence is not optional for the pilot — it is essential. Four reasons:

1. **No tech integration with Puttshack's check-in system.** There is no API or automated way to add PL players into Puttshack's booking system. PL sends a roster in advance and assumes Puttshack loads it — but that handoff requires a human on the ground to coordinate and troubleshoot when it doesn't go perfectly.

2. **The multi-ticket / unknown user problem may not be fully resolved by league night.** Some players will arrive having never completed onboarding — their partner bought the ticket and they show up without an account, a group assignment, or any awareness of the process. Someone needs to be there to receive them and get them through check-in on the spot.

3. **First impressions determine whether the pilot succeeds.** Week 1 chaos — players confused about where to go, who they're paired with, or how check-in works — will undermine confidence in the product before it has a chance to prove itself. This is not a Scoreholio situation where the league is established and players know the drill. This is a brand new product at a brand new venue with first-time players.

4. **Real-time dispute and no-show handling.** Pairings change when players don't show. Scores get challenged. These need someone present to resolve them in the moment, not asynchronously 24 hours later.

**Recommended solution for pilot:** A dedicated on-site admin at every league night — either a Puttshack staff member formally assigned to PL (to be confirmed in the venue agreement) or a third-party service like MyPanda (real person on location, not virtual/remote). This cost should be planned, not treated as a contingency.

---

### V15 — "Multiple season passes" — different locations or repeat months? 🟢
**Veronica:** *"Do you mean leagues at different locations? Or another month at the same location?"*

**Answer:** The current consideration describes the "one buyer, multiple players, same league" scenario (see V3 / PL-023). The multiple location scenario — one player registered in leagues at different venues — is not solved for in the current plan and will need to be addressed as the model scales.

---

### V16 — Walk-up registration via QR codes? 🟢
**Veronica:** *"QR codes at the venue?"*

**Answer:** Yes — QR codes are the best option for walk-up registration given there is no direct technical integration available with Puttshack's system. PL already has QR codes posted at the test Puttshack location (via qr-code.ai, currently pointing to puttersleague.com). These would direct walk-up players to the PL registration flow. See also PL-024 and PL-025 in the scope tracker.

---

### V17 — Leaderboard sync: Can WeLevel just embed a PL page? 🟢
**Veronica:** *"Does WeLevel just show a PL page embedded so there is no data sync? Data sync is such a nightmare."*

**Answer:** Correct — no true data sync needed. The leaderboard lives on Vercel (PL-hosted). The WeLevel/GHL website (puttersleague.com) embeds it via iframe. No data moves between systems. Veronica's instinct is right — iframe is simpler, lower risk, and sufficient for the pilot.

---

*Last updated: April 10, 2026*
