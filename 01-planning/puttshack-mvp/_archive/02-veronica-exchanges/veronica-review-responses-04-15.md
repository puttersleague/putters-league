# Veronica Review — Responses & Decisions

**Source:** MVP Doc Review (Session 16, Apr 14)
**Context:** Responses incorporate the Player Hub + Supabase architecture decision (replaces Sheets + Apps Script MVP approach)
**Date:** April 15, 2026

---

## Architecture Context for These Responses

Since the Veronica review session, we've made a significant architecture decision: the MVP will use a **Player Hub** (single PWA at `play.puttersleague.com`) backed by **Supabase** (PostgreSQL + Auth + Realtime) instead of the previously planned Google Sheets + Apps Script approach. This changes several answers below. Key shifts:

- **Player Hub** replaces standalone SMS-linked pages. Players authenticate once (Google/Apple/Facebook) and access all league functions from one URL.
- **Supabase** replaces Google Sheets as the canonical data store and Supabase Auth handles player identity.
- **GHL/WeLevel is downstream.** PL's Supabase database is the system of record. GHL receives synced copies for email/SMS campaigns.
- **Vercel** still hosts the frontend (Next.js) and API routes. Vercel KV is no longer needed — Supabase handles real-time data directly.
- **Apps Script is eliminated.** All backend logic moves to Next.js API routes talking to Supabase.

---

## Corrections (10)

### C-1. MVP Scope doesn't say what PL is building

**Veronica's point:** The scope section lists what Fever, WeLevel, and Puttshack do — but never says what PL itself delivers.

**Response — Agreed.** The MVP scope should explicitly list PL's deliverables. With the hub architecture, PL's scope is now clearer and more cohesive:

**PL builds and operates:**
- **Player Hub** (`play.puttersleague.com`) — authenticated PWA with account creation, profile, check-in, score entry, score verification, leaderboard, group info, and pending action notifications
- **Supabase backend** — player database (system of record), authentication, real-time leaderboard subscriptions
- **Admin dashboard** (separate, password-protected) — Fever import (manual MVP / automated via Fever API), season/player management, pairing generation, score dispute queue, standings verification, roster delivery to Puttshack
- **GHL sync pipeline** — pushes player data downstream to WeLevel CRM for email/SMS workflows
- **Leaderboard embed** — iframe on puttersleague.com (WeLevel site)

**Fever API Automation — Admin Flow (contract-dependent):**

The manual Fever CSV import (2x/week minimum) is the MVP floor. But if the Fever contract includes partner API access, the admin flow simplifies dramatically:

| Step | Manual (MVP floor) | Automated (with Fever API) |
|---|---|---|
| 1. New player purchases on Fever | Same | Same |
| 2. Purchase data reaches PL | Admin downloads CSV from Fever dashboard, uploads to admin dashboard | Fever API webhook fires → Supabase receives enrollment automatically |
| 3. Player record created | On CSV import (delay: hours to days) | Within minutes of purchase |
| 4. Welcome email triggered | After import triggers GHL sync | Near-instant after purchase |
| 5. Admin effort | ~15 min per import, 2x/week minimum | Zero — admin monitors, doesn't execute |

The automated path eliminates the gap between purchase and welcome email that Veronica flagged (C-8), reduces admin burden, and scales without adding headcount. This is why Fever API access should be a contract negotiation priority.

**OPEN QUESTION FOR PL LEADERSHIP (Amanda, Bryan, Veronica, Josh):** Should Fever partner API access (specifically: enrollment webhooks or a polling endpoint for new purchases) be a hard requirement in the Fever contract? The benefit is eliminating manual CSV imports entirely and reducing time-to-welcome-email from days to minutes. The risk is that making it a hard requirement could delay contract signing if Fever pushes back.

**Action:** Update MVP Overview doc with this explicit list. Include the Fever API automation comparison in the admin flow documentation. Add Fever API access as an open question for PL Leadership.

---

### C-2. User Data Storage — lead with PL ownership

**Veronica's point:** The doc leads with Fever as the data starting point. Should lead with PL owning the data.

**Response — Agreed, and the hub architecture makes this unambiguous.** With Supabase as the backend:

- **PL's Supabase database is the system of record for all player data.** Every field — email, phone, display name, auth identity, scores, standings, group assignments — lives in PL's database.
- **Fever is a collection point.** Purchase data is extracted from Fever and imported into Supabase.
- **GHL is a distribution channel.** PL pushes contact data to GHL for email/SMS campaigns. GHL never writes back to PL.
- **Data is fully portable.** Supabase is PostgreSQL — standard SQL export to CSV, JSON, or direct connection from any tool. If we ever leave WeLevel/GHL, we run a query and push to the replacement. Zero lock-in.

**Rewritten statement for the doc:** "Putters League owns all player data. Our Supabase database is the system of record. Fever is a collection point — we extract purchase data and import it. We push copies to WeLevel's CRM for marketing automation. All downstream systems receive data from us; none write back."

**Downstream-only consideration — bounce/unsubscribe sync:**

GHL/WeLevel executes all email and SMS campaigns. When a campaign produces a bounce (invalid email), unsubscribe, or SMS opt-out (STOP reply), that information lives in GHL — and PL doesn't automatically know about it. If PL keeps trying to reach a player through a broken channel (e.g., sending check-in SMS to a number that opted out), the player experience breaks silently.

| Approach | Effort | When |
|---|---|---|
| **Manual (MVP floor):** Amanda checks WeLevel dashboard weekly for bounces/opt-outs, flags in admin dashboard | ~10 min/week | MVP — at 100 players, expect 2-5 cases per season |
| **Automated (recommended):** GHL webhook fires on contact status change → Vercel API route → updates `communication_status` field in Supabase | ~0.5-1 day build (GHL webhook config 30 min, Vercel route 1-2 hrs, Supabase schema 15 min, testing 1-2 hrs) | Can be bundled into GHL sync pipeline build |

At MVP scale, the manual approach works. The automated approach is cheap enough (~0.5-1 day) that it could be included in the initial GHL sync pipeline without meaningful schedule impact, and it eliminates a recurring manual task that becomes essential at scale.

**Action:** Rewrite User Data Storage section with this language. Include bounce/unsubscribe sync as an MVP scope decision (manual floor with automated option).

---

### C-3. Score entry is at 9 holes, not 18

**Veronica's point:** Puttshack scoreboard resets between courses. Scores must be captured after each 9-hole round.

**Response — Agreed. This is a hard constraint that changes the score entry flow.**

With the hub architecture, the score entry experience is:

1. Group finishes Course 1 (9 holes) → scoreboard shows final scores for that course
2. One player in the group opens the hub → score entry view is pre-loaded with their group members and "Course 1" context
3. Player enters/photographs scores → submits → all group members get a push to confirm in their hub (notification badge)
4. Group confirms Course 1 scores before starting Course 2
5. After Course 2 → repeat the same flow for "Course 2"
6. Both course scores are summed automatically in Supabase for the session total

**Key implication:** The score entry UI needs a course selector or auto-progression (Course 1 → Course 2). The confirmation flow runs twice per league night. Supabase stores scores per course, not just per session — this gives us better data for leaderboards and future analytics.

**Database impact:** Scores table needs a `course_number` field (1 or 2). Session total is a computed value.

**Action:** Update score entry flow in all docs. Update data model with per-course scoring. Update screen prototype `02-score-entry.html`.

---

### C-4. Group composition — registered-together pairs within larger groups?

**Veronica's point:** The real question isn't just terminology — it's whether 2 people who registered together should stay as their own 2-person group, or be rolled up into a larger group of up to 6. Having to explain "pairs within parties" adds complexity. Veronica's position: just use "groups" and keep it simple for MVP.

**Response — Agreed on simplifying terminology.** "Groups" is the only term for MVP. No "pairs," no "parties."

However, the underlying question Veronica raised is a real design decision:

**OPEN QUESTION FOR PL LEADERSHIP (Amanda, Bryan, Veronica, Josh):** When two people register together as partners, should they:

- **(A) Stay as a 2-person group** — They play as a pair all season. Simpler for them, but means more groups per league night (up to 50 groups at 100 players), which creates more tee time slots and longer scheduling windows.
- **(B) Be placed into a larger group (up to 6)** — Their partner request is honored (they're always in the same group), but the group also includes other players. Fewer total groups (~17 groups of 6), tighter tee time windows, more social interaction.
- **(C) Configurable** — Admin decides per season based on registration numbers. Low turnout → smaller groups. High turnout → consolidate into larger groups.

This decision affects the group assignment algorithm, tee time scheduling, the number of score confirmations per night, and the on-site logistics of managing groups through two courses.

**Action:** Flag as open question for PL Leadership. For all docs, replace "pairs"/"parties" with "groups." The group assignment algorithm spec should accommodate whichever option the leadership team chooses.

---

### C-5. Check-in link SMS timing — 30-60 minutes before

**Veronica's point:** A 4-hour-old text gets buried. Move closer to event time.

**Response — Agreed. With the hub, this is even simpler.**

The check-in SMS is a nudge, not the only way in. With the hub:
- **SMS goes out 30–60 minutes before the event** with a direct link to the hub
- **But the player can also just open the hub themselves.** The check-in button appears on the hub home screen starting ~60 minutes before the event. No SMS required.
- **Early tap handling:** If a player opens the hub or taps the link before the check-in window opens, they see their upcoming session info (tee time, group, courses) with a message like "Check-in opens at 6:00 PM" and a countdown. Not an error — useful information.

The hub eliminates the "buried SMS" problem entirely. The SMS becomes a reminder, not the mechanism.

**Action:** Update check-in timing to 30–60 min. Add early-tap behavior to hub spec. Update screen prototype `01-check-in.html`.

---

### C-6. Leaderboard must be live same-day

**Veronica's point:** Players want to see where they stand immediately after submitting scores. Can't wait until the next day.

**Response — Agreed, and the hub + Supabase architecture makes this trivial.**

Supabase Realtime provides live database subscriptions. The leaderboard view in the hub can subscribe to score changes and update automatically as scores are submitted and confirmed throughout the evening. No polling, no batch jobs, no next-day delays.

Flow:
- Player submits Course 1 scores → scores appear on leaderboard immediately as "pending"
- Partner confirms → score status changes to "confirmed" → leaderboard updates in real-time
- All players with the hub open see standings shift live

A next-day email with a link to the leaderboard is fine as a "your week is finalized" follow-up. But the leaderboard itself is live from the moment the first score is submitted.

**Action:** Update leaderboard spec to require real-time updates via Supabase Realtime. Remove any "next-day" language from the leaderboard flow.

---

### C-7. Standings in emails — link only, never embed

**Veronica's point:** Never put standings data directly in an email. Always link to the live site so there's one source of truth.

**Response — Agreed. No exceptions.**

All emails that reference standings or results include a link to the hub leaderboard view (or the public leaderboard on puttersleague.com for non-authenticated viewers). Never a screenshot, never a table, never a static snapshot.

This is a rule that applies to every email in the lifecycle: weekly recaps, post-night summaries, season-end results, re-enrollment CTAs.

**Action:** Audit all email templates/workflow descriptions. Replace any embedded standings with links. Add this as a standing rule in the communications spec.

---

### C-8. Fever CSV import — 2x/week minimum (and automation path)

**Veronica's point:** Players can't wait days between purchase and welcome email. Import at least twice a week.

**Response — Agreed on the minimum cadence. And we have a path to eliminate the manual step entirely.**

**MVP (manual):** Import Fever CSV into Supabase at minimum 2x/week. This triggers the downstream GHL contact sync and welcome email sequence. This is an ongoing pre-season and during-season responsibility, not a one-time step.

**Automation options (prioritized):**

1. **Fever Reporting API** (expected, contract requirement) — Fever API access is a contract requirement for MVP. We build an automated pull that syncs new enrollments into Supabase on a schedule (daily or more frequent).

2. **Zapier/Make watching Gmail** (quick MVP win) — If Fever sends purchase confirmation emails or periodic CSV reports to a PL email, a Zapier zap watches the inbox, extracts the CSV, parses it, and writes rows into Supabase via the API. ~1-2 hours to set up. Admin just reviews, no manual import.

3. **Google Apps Script on a timer** (if CSVs land in Drive) — Fever deposits CSV in a shared Google Drive folder, script runs every 12 hours, parses and pushes to Supabase. Dedup by email.

**Recommendation:** Push for Option 1 in the Fever contract. Build Option 2 as the interim solution once the CSV format is known. The manual 2x/week cadence is the floor, not the target.

**Action:** Update admin responsibilities with Fever API sync as default (CSV fallback if API delayed). Fever API access is a contract requirement — not a negotiation point.

---

### C-9. On-site coordinator must carry independent roster

**Veronica's point:** PL must have its own copy of all player data on-site, independent of Puttshack's kiosk.

**Response — Agreed. Already in project decisions but needs to be more prominent in the doc.**

With the hub architecture, this is built-in. The admin dashboard has a roster view that works on any device. Amanda or Bryan can pull it up on a tablet or phone at the venue — no dependency on Puttshack's systems.

Additionally, for reliability (venue Wi-Fi issues), the admin should also have a **PDF export** of the roster generated before league night. One tap in the admin dashboard → downloadable PDF with all names, groups, tee times, courses.

**Action:** Add roster PDF export to admin dashboard spec. Make the "independent roster" requirement prominent in the On-Site Coordination section.

---

### C-10. Leaderboard — show pending/disputed/finalized status

**Veronica's point:** Scores should show visible status indicators so players know what's confirmed and what isn't.

**Response — Agreed. The hub makes this a first-class feature.**

Leaderboard entries will show status indicators:
- **Pending** (score submitted, awaiting partner confirmation) — subtle indicator, score still counts toward provisional standing
- **Disputed** (partner flagged a discrepancy) — visible flag, score held pending admin resolution
- **Confirmed** (partner verified or auto-accepted after timeout) — clean, no indicator needed
- **Admin Override** (admin resolved a dispute) — subtle indicator for transparency

The Supabase `scores` table already has a `score_status` field (`pending`, `confirmed`, `disputed`, `overridden`). The leaderboard view reads this directly and renders the appropriate indicator.

**Action:** Add status indicator spec to leaderboard requirements. Update screen prototype `04-leaderboard.html`.

---

## Open Items (8)

### O-1. When does registration close relative to league night?
**Owner:** Amanda
**Status:** Needs decision — must be aligned with walk-up policy (O-5)

**Hub context:** With the hub + Supabase architecture, the admin work between registration close and league night is:
1. Final Fever CSV import (or automated sync)
2. Run group assignment algorithm (one click in admin dashboard)
3. Review and publish groups + tee times (admin review screen)
4. Trigger notification push (groups/tee times publish to hub + GHL sends SMS/email)
5. Generate and email Puttshack roster

This can realistically be done in 1–2 hours. So the question for Amanda is: how much buffer does she want?

**Critical dependency with walk-ups (O-5):** If registration closes 24 hours before league night but someone walks up an hour before the event, there's a conflict. Options:

- **(A) Hard close, no walk-ups:** Registration closes at the cutoff. Walk-ups are turned away or told to register for the next week. Simplest for admin.
- **(B) Hard close for pre-assigned groups, soft open for walk-ups:** Registration closes 24 hours before for the purpose of group assignment and Puttshack roster. Walk-ups on the night are allowed but handled as a separate process — admin adds them to groups with open spots or creates new groups on the fly. Walk-up players don't appear on the Puttshack roster sent in advance.
- **(C) Rolling close:** Registration stays open up to event time. Groups are assigned in waves — first batch at 24h, adjustments on the day. More flexible but more admin work.

**Recommendation:** Option B — hard close at 24 hours for group assignment, with walk-ups handled as a same-day addition. This gives Amanda clean admin workflow timing while not turning away revenue at the door. Walk-ups go through Fever on their phone, admin does a quick import and assigns them to a group with space.

**Action:** Get Amanda's decision on cutoff timing AND walk-up policy together (these are the same decision). The system can enforce any cutoff — this is a business decision, not a technical constraint.

---

### O-2. Group assignment timing — 48 hours vs. same day
**Owner:** Amanda + Josh
**Status:** Needs decision

**Veronica's view:** Tee time 48 hours ahead is fine. Group assignment can be same-day.

**Hub context:** With the hub, players see their group assignment on their home screen the moment it's published. There's no SMS to get buried — they can check anytime. This actually supports a later group assignment because the player always has access.

**Recommendation:** Publish **tee times at 48 hours** and **group assignments at 24 hours** (when registration closes and final roster is locked). This balances giving players time to plan (they know when to show up) with allowing late registrations to be included in groups.

If Amanda wants both at 48 hours, that works too — it just means registration closes earlier.

**Action:** Get Amanda's preference. Document the split timing as the recommended default.

---

### O-3. What happens when check-in link is tapped early?
**Owner:** Josh (design decision)
**Status:** Resolved (see C-5 above)

**Decision:** Player sees their upcoming session info (tee time, group, courses) with a "Check-in opens at [time]" message and countdown. Not an error state — a useful preview. Check-in button activates when the window opens (~60 minutes before event).

**Action:** Spec this in the check-in flow. Update `01-check-in.html` prototype.

---

### O-4. Course rotation logistics between rounds
**Owner:** Amanda / Puttshack
**Status:** On-site ops, not tech for MVP

**Veronica's view:** "We cannot solve onsite logistics in MVP. But we should talk about it."

**⚠️ ON-SITE LOGISTICS CALLOUT:** This is a critical on-site operations item that must be planned before the first league night. At 100 players in ~17 groups, the transition between Course 1 and Course 2 is the most complex physical logistics moment of the evening. Key questions:

- **Timing:** Do all groups finish Course 1 before anyone starts Course 2? Or do groups rotate independently?
- **Direction:** Where does each group go after finishing Course 1? Is Course 2 adjacent or across the venue?
- **Score capture window:** Groups must enter and confirm Course 1 scores BEFORE the scoreboard resets (see G-3). How much time do they have between finishing Course 1 and needing to be at Course 2?
- **Bottleneck risk:** If 17 groups finish Course 1 within a 30-minute window, Course 2 starting holes get congested.
- **Coordinator role:** Amanda and Bryan need to physically manage this flow — directing groups, ensuring scores are captured, preventing pileups at Course 2's first hole.

**Hub support (minimal effort):** After Course 1 scores are submitted, the hub home screen updates to show: "Next up: Course 2 — [Course Name]. Head to [location]." This is a UI state change driven by score submission — no new backend work. But it does not replace physical coordination.

**This needs a walkthrough at Puttshack before the first league night.** Amanda and Bryan should visit the venue, map the two courses, time the walking route between them, and draft a rotation plan. The on-site coordinator runbook should include a section specifically for course rotation.

**Action:** Add course rotation as a dedicated section in the on-site coordinator runbook. Add Course 2 transition prompt to hub spec. Flag venue walkthrough as a pre-launch requirement for Amanda + Bryan.

---

### O-5. Walk-up registration on league night
**Owner:** Amanda + Josh
**Status:** Needs decision + spec

**Hub context:** Walk-up is actually cleaner with the hub. The flow:

1. Walk-up player scans QR code at venue → lands on `play.puttersleague.com` or the Fever purchase page
2. **If Fever:** Player purchases on Fever → admin does a quick import (or it auto-syncs) → player creates hub account → gets added to a group
3. **If direct (post-Fever or Stripe):** Player creates hub account → pays via Stripe → admin assigns to group

The question for Amanda is: do we allow walk-ups during MVP? If yes, do they go through Fever (which means admin needs to do a real-time import) or through a direct PL payment flow?

**Recommendation for MVP:** Allow walk-ups, route them through Fever (same purchase flow, just on their phone at the venue). Admin does a quick import of the new purchase before assigning them to a group. This keeps the payment flow consistent and doesn't require building a separate Stripe checkout for MVP.

**Action:** Get Amanda's decision on whether walk-ups are allowed during MVP. If yes, document the QR → Fever → quick import → group assignment flow.

---

### O-6. User + System Flows section — delete or rewrite?
**Owner:** Josh
**Status:** Decision made — create a new Hub explanation file. Format TBD.

**Hub context:** With the architecture shift to hub + Supabase, the existing User + System Flows section in the Google Doc is doubly stale — it describes both the old standalone-pages UX and the old Sheets + Apps Script backend.

**Decision:** Delete the stale section from the Google Doc. Create a new standalone file that explains how the Hub approach works end-to-end — covering player flows, system architecture, and admin workflows in the new architecture. This replaces both the stale Google Doc section and serves as the primary reference for the hub approach.

**Format discussion (pending):** The file format needs to work for all reviewers, especially Veronica on mobile. Options discussed:
1. **Interactive HTML deployed to Vercel** — Mobile-first, dark theme, collapsible sections, visual flows. Proven format with this team. Veronica can open a link on her phone.
2. **React (.jsx) artifact** — Interactive walkthrough with tab navigation. Lighter than full Vercel deploy.
3. **Markdown** — Simple, version-controlled, but no interactivity and poor mobile experience.

Josh's preferred format will determine the approach for this file and for all future Veronica-facing deliverables (O-7).

**Action:** Resolve format preference before creating this file. Do not create as .docx.

---

### O-7. Document format for Veronica
**Owner:** Josh + Veronica
**Status:** Blocked on O-6 format decision

**Veronica reviews on her phone (no laptop). Google Doc tabs don't render on mobile. Images are fuzzy.**

This is linked to O-6 — the format chosen for the Hub explanation file will set the pattern for all future Veronica-facing deliverables. Resolving O-6's format question resolves this one.

**Action:** Resolve as part of O-6 format decision. No separate file creation until format is confirmed.

---

### O-8. Auto re-enrollment — post-MVP
**Owner:** Post-MVP
**Status:** Logged for future

**Hub context:** The hub + Supabase architecture makes this straightforward in the future. With Supabase Auth, PL has authenticated player identities. When PL adds Stripe direct for returning players (bypassing Fever's 30% on renewals), stored payment methods + an opt-out email sequence enables automatic re-enrollment.

This is a natural Phase 2 feature that aligns with Veronica's strategic point about reducing Fever dependency over time (see Gap 5).

**Action:** No MVP work. Log in roadmap as Phase 2 feature. Note dependency on Stripe direct integration.

---

## Gaps (5)

### G-1. Admin on-site photo verification of scoreboards
**Raised by:** Veronica
**Status:** Add to admin responsibilities

**Hub context:** With the hub, players submit scores and optionally upload scoreboard photos. Veronica's point is that the on-site coordinator (Amanda/Bryan for MVP) should *also* take photos of scoreboards as a second source of truth.

At 100 players in ~17 groups of 6, this is logistically heavy but feasible with two founders splitting the work. Each group finishes a course in roughly the same time window, so there's a natural clustering of photo opportunities.

**Recommendation for MVP:** Add to the on-site coordinator runbook as a best practice, not a hard requirement. Amanda and Bryan should photograph scoreboards when they can, especially for any group where they anticipate disputes. Photos are stored on their phones (not in the system) and referenced only if a dispute arises.

Post-MVP, if a dedicated coordinator is handling this, a feature could be added to the admin dashboard to upload and associate photos with specific groups/courses.

**Action:** Add to on-site coordinator runbook. Do not add to the tech build for MVP.

---

### G-2. On-site group management — live reassignment capability
**Raised by:** Veronica
**Status:** Post-MVP tech, MVP manual

**Hub context:** For MVP with Amanda and Bryan on-site, group changes are handled manually — coordinator tells players, then updates the admin dashboard afterward. The admin dashboard should allow editing groups after publication, but doesn't need a real-time "drag and drop" interface for MVP.

Post-MVP, when a non-founder coordinator is running events, the admin dashboard needs a mobile-friendly group management view: move players between groups, add walk-ups, handle no-shows. This is an admin screen spec item for a future session.

**Action:** Ensure admin dashboard supports post-publication group editing (simple form, not drag-and-drop). Log real-time mobile group management as post-MVP.

---

### G-3. Puttshack scoreboard reset between courses
**Raised by:** Veronica (via score entry discussion)
**Status:** Document as a hard constraint

**This is a critical constraint that drives the entire score entry design.** The Puttshack digital scoreboard resets when a group transitions from Course 1 to Course 2. If scores aren't captured before the reset, Course 1 data is lost.

**Hub context:** The hub's score entry flow is designed around this constraint (see C-3 above). Scores are entered per-course (9 holes each), not per-session (18 holes). The Supabase data model stores scores with a `course_number` field. The hub prompts score entry after each course.

**Action:** Add this constraint prominently to the Technology Plan, Product Summary, and any doc describing the score entry flow. It's the single most important venue-specific constraint and it's currently undocumented.

---

### G-4. WeLevel CRM drip campaign setup is admin work
**Raised by:** Veronica
**Status:** Add to admin responsibilities

**Hub context:** GHL/WeLevel is downstream of PL's Supabase database, but someone still has to configure and maintain the email/SMS workflows in GHL. This includes:

- Welcome email sequence (triggered when a new player is synced to GHL)
- Weekly reminder emails (league night approaching)
- Post-night recap email (link to leaderboard — never embedded standings, per C-7)
- Re-enrollment campaign (end of season)
- Win/achievement notifications

For MVP, this is Amanda/Bryan/Veronica's responsibility — configuring these workflows in the WeLevel dashboard. The PL system pushes contact data and trigger events to GHL; GHL executes the campaigns.

**Action:** Add "WeLevel campaign setup and maintenance" to Admin Responsibilities with specific workflows to configure. Flag that this is ongoing, not one-time.

---

### G-5. Fever's long-term value — questioning the 30%
**Raised by:** Veronica
**Status:** Strategic, not MVP

**Veronica's point:** If PL already has the customer, why keep paying Fever 30% on renewals?

**Hub context:** The hub + Supabase + Stripe architecture is built to support exactly this transition. Once PL has an authenticated player base with stored payment methods (Stripe), returning players can re-enroll directly through the hub — bypassing Fever entirely for renewals.

Fever's value is in **new player acquisition** (the "things to do in [city]" discovery channel). For returning players, PL doesn't need Fever's discovery — they already know about the league.

**Recommended phased approach:**
- **MVP:** 100% of registrations through Fever (consistent flow, no extra build)
- **Post-MVP:** Add Stripe direct checkout in the hub for returning players. Fever continues for new player acquisition only.
- **At scale:** Evaluate Fever ROI per market. In markets where PL has strong organic/WeLevel-driven signups, Fever's 30% may not be justified.

This aligns with the auto re-enrollment feature (O-8) and the data portability architecture (C-2).

**Action:** No MVP work. Add to strategic roadmap. Flag as a key revenue optimization for Phase 2.

---

## Summary: Open Questions for PL Leadership Team (Amanda, Bryan, Veronica, Josh)

| # | Question | Recommended Default |
|---|----------|-------------------|
| C-1 | Should Fever partner API access (enrollment webhooks) be a hard requirement in the Fever contract? | Yes — eliminates manual CSV imports, reduces welcome email delay from days to minutes |
| C-4 | Should 2 people who register together be their own group, or rolled into a larger group of up to 6? | Option B (rolled into larger groups, partner request honored) — but needs discussion |
| O-1 + O-5 | When does registration close? How do walk-ups work? (These are the same decision.) | Hard close at 24h for group assignment; walk-ups allowed on the night, added to groups with space |
| O-2 | Tee times at 48h, group assignments at 24h — or both at 48h? | Split: tee times 48h, groups 24h |

## Summary: Items Needing Josh Decision

| # | Question | Recommended Default |
|---|----------|-------------------|
| O-3 | Early check-in tap behavior | Show session preview + countdown |
| O-6 | Format for Hub explanation file (and all future Veronica-facing deliverables) | Interactive HTML on Vercel |
| C-2 | ~~Include automated bounce/unsubscribe sync in MVP or defer?~~ | **DECIDED: Include.** Automated (~0.5-1 day), bundled into GHL sync pipeline. Amanda is time-constrained — automate what's reasonable. |

## Summary: Action Items (No Decision Needed)

| # | What | When |
|---|------|------|
| C-1 | Add PL deliverables list to MVP scope section + Fever API automation comparison | During doc update pass |
| C-2 | Rewrite User Data Storage to lead with PL ownership | During doc update pass |
| C-3 | Update score entry to per-course (9 holes), add course_number to data model | During doc update pass |
| C-4 | Replace "pairs"/"parties" with "groups" in all docs | During doc update pass |
| C-5 | Update check-in SMS timing to 30–60 min, add early-tap spec | During doc update pass |
| C-6 | Add real-time leaderboard requirement (Supabase Realtime) | During doc update pass |
| C-7 | Audit all email specs — links only, never embedded standings | During doc update pass |
| C-8 | Change Fever import to 2x/week minimum, add automation roadmap | During doc update pass |
| C-9 | Add roster PDF export to admin spec, make independent roster prominent | During doc update pass |
| C-10 | Add score status indicators to leaderboard spec | During doc update pass |
| G-1 | Add scoreboard photography to coordinator runbook | During doc update pass |
| G-2 | Ensure admin dashboard supports post-publication group editing | During doc update pass |
| G-3 | Document Puttshack scoreboard reset as a hard constraint | During doc update pass |
| G-4 | Add WeLevel campaign setup to admin responsibilities | During doc update pass |
| G-5 | Log Fever bypass for returning players in strategic roadmap | During doc update pass |
| O-4 | Add course rotation as dedicated section in coordinator runbook + flag venue walkthrough | During doc update pass |
