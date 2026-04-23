# MVP Doc Review — Veronica Session 04.14

**Source:** MVP Overview 04.12.26 (Google Doc)
**Participants:** Veronica, Josh
**Date:** April 14, 2026

---

## Summary

10 Corrections · 8 Open Items · 5 Gaps

---

## Corrections Needed

### 1. MVP Scope doesn't say what PL is building
**Doc ref:** MVP Scope section

**Doc says:** The bullet list covers league length, venue, price, Fever, WeLevel, and Puttshack roles — but never states what the Putters League platform itself delivers.

**Veronica:** "An MVP scope should include what the Putters League website manages. It doesn't actually say what will be available. I think that's table stakes to get your mind around."

**Fix:** Add a bullet under "The MVP we are building…" that explicitly lists the PL-owned deliverables: player registration/profile pages, score entry URL, score verification URL, check-in ("I'm Here") page, leaderboard (embedded on puttersleague.com), and admin tools (import, pairing, dispute queue).

---

### 2. User Data Storage — lead with PL ownership
**Doc ref:** User Data Storage section

**Doc says:** "Fever collects Name, Payment and Email → Putters League extracts and uploads to our Admin Site Database → WeLevel API used to generate a contact record in the CRM." The header says "Emphasize we own the data first" but the body still leads with Fever.

**Veronica:** "I would voice the user data storage differently. Being more explicit that we own the data first and that we feed any downstream system."

**Fix:** Rewrite body to lead with: "Putters League owns all player data. Our database is the system of record. Fever is a collection point — we extract purchase data and import it into our Admin Site Database. We then push a copy to WeLevel's CRM via API." Emphasis on PL as the canonical source, everything else downstream.

---

### 3. Score entry is at 9 holes, not 18
**Doc ref:** Player Experience #9

**Doc says:** "Plays through both rounds, all 18 holes (TBC). Enters their score through the Putters League URL."

**Veronica:** "I think Amanda wants to do it at nine… Yes, 9 and agreement from the whole group. Before you move on, because it resets."

**Fix:** Score entry happens after each 9-hole round (not after all 18). The Puttshack scoreboard resets between courses, so scores must be captured and confirmed by the group before starting the second course. Step 9 triggers twice per league night.

---

### 4. Drop "Pairs" subset terminology — simplify to groups
**Doc ref:** Player Experience #5 — TBD note

**Doc says:** "TBD are Pairs 2 person-only groups or do we want to create Parties of 6 combining Pairs, etc"

**Veronica:** "I think there is no point in having a subset terminology that you're paired with, but then the other group changes… having to explain why you have three two-person groups and a party of six is way more complexity than we need, especially for MVP."

**Fix:** For MVP, remove the concept of "pairs within groups." Players are assigned to groups (2–6 people). Partner requests from registration are honored, but the terminology is just "group." No "pairs," no "parties." Remove the TBD note entirely.

---

### 5. Check-in link SMS timing — move closer to event
**Doc ref:** Player Experience #6

**Doc says:** "Receives Putters League SMS + email 4 Hours (TBC) prior to the event start time with a Check In link."

**Veronica:** "If you got a text 4 hours before it, would you be able to find it when you're standing there? … An hour before, half an hour before. Not saying you only have to have it once, but if you send it 4 hours before and it's got a check-in link, what happens if they hit check-in right then?"

**Fix:** Move the check-in link SMS to ~30–60 minutes before the event (not 4 hours). A 4-hour-old text gets buried. Also need to define what happens if someone taps the check-in link early.

---

### 6. Leaderboard must be live same-day, not next-day
**Doc ref:** Player Experience #11

**Doc says:** "The next day? (TBD) receives Putters League Email digest link to the Putters League Leaderboard."

**Veronica:** "The first thing you do when you save your scores is you go look at the leaderboard and you see where you are, right? That's the whole point of a league. They can't wait until the next day to find out where they sit."

**Fix:** The leaderboard must update live/near-live on league night. Players should see their standing immediately after scores are submitted. A next-day email digest is fine as a "finalized results" notification, but the leaderboard itself must be accessible and current throughout the evening. If scores are disputed, show an asterisk or "pending" indicator — don't hide the board.

---

### 7. Standings in emails — link only, never embed
**Doc ref:** Player Experience #14

**Doc says:** "Receives the Putters League email of final standings and enrollment CTA for next season."

**Veronica:** "I question putting standings in an email, ever. You should always direct back to the live site because if you send out an email and then something changes for some reason and then people go and look at the site and you have to explain why it's different."

**Fix:** All emails referencing standings should link to the live leaderboard URL, never embed a static snapshot. Applies to every email in the lifecycle — weekly, season-end, all of them.

---

### 8. Fever CSV import frequency — can't wait for "registration close"
**Doc ref:** Admin Responsibilities — Pre-season

**Doc says:** "Pre-season (once, after registration closes) — Import the Fever purchase CSV into the database."

**Veronica:** "If you sign up for a league on Tuesday, and the league is not until Monday, and you get no information at all, I think that's a problem… Until there's an automation, fine, do it two times a week."

**Fix:** Change import cadence to at minimum 2x/week (until automated). If the purchase confirmation tells people to expect a welcome email, that email can't arrive days later. Import drives CRM record creation which drives the welcome sequence. This is a pre-season AND ongoing activity, not a one-time step.

---

### 9. On-site coordinator must have a copy of all player data
**Doc ref:** On-Site Coordination section

**Doc says:** "PL rep has the full list of attendees name and email…etc" — brief bullet only.

**Veronica:** "Putter's League should also have a copy of all the information if the Puttshack dude didn't do his job and he's arguing. Putter's League must have all of their own information."

**Fix:** Make this explicit: the PL on-site coordinator carries an independent copy of the full roster (names, groups, tee times, courses) — not dependent on Puttshack's kiosk working correctly. PL owns and controls this data.

---

### 10. Leaderboard should indicate finalized vs. pending scores
**Doc ref:** Player Experience #10–11

**Doc says:** No mention of disputed/pending indicators on the leaderboard.

**Veronica:** "If there's an asterisk next to it and says that it's disputed or it's not confirmed, that's fine… When it's finalized, it should show that it's been finalized."

**Fix:** Add to leaderboard requirements: scores should display a visible status indicator (pending/disputed/finalized). Players can see where they stand immediately, with transparency about which scores are still being verified.

---

## Open Items (Needs Decision)

### 1. When does registration close relative to league night?
**Doc ref:** Admin Responsibilities — Pre-season + Before Each Night
**Owner:** Amanda

The doc says "after registration closes" but never defines when that is. If a league is Monday at 7pm, does registration close Sunday night? Monday morning? Monday at 5pm? Several hours of admin work required before league night (import, pairing, roster to Puttshack, trigger notifications).

**Veronica:** "I think we need to, with Amanda, come to a decision of, if a league is on Monday, do we lock it down Sunday night, Monday morning, Monday afternoon?"

---

### 2. Group assignment timing — 48 hours vs. same day
**Doc ref:** Player Experience #5
**Owner:** Amanda + Josh

Doc says group assignment email goes out 48 hours before. Veronica thinks tee time 48 hours ahead is fine, but the group/pairing assignment can happen same-day.

**Veronica:** "I think having a tee time 2 days before is fine. I think a pairing is something that you can get same day, in my opinion… 48 hours just seems so far for your group assignment."

Splitting timing (tee time at 48h, group assignment closer to the event) would also allow a later registration cutoff.

---

### 3. What happens when check-in link is tapped early?
**Doc ref:** Player Experience #6
**Owner:** Josh (design decision)

If the check-in SMS goes out 30–60 minutes early, some players will tap immediately. What should they see? A "too early" message? A countdown? Or does check-in just open a window (e.g., 60 min before through 30 min after)?

**Veronica:** "If you send it 4 hours before and it's got a check-in link, what happens if they hit check-in right then? What's the expectation?"

---

### 4. Course rotation logistics — messaging between rounds
**Doc ref:** New topic from transcript
**Owner:** Amanda / Puttshack

Puttshack Midtown has 2 courses. Players should play both. After finishing course 1, there needs to be some mechanism directing them to course 2. Puttshack's kiosk may handle this, but PL probably needs supplemental messaging too.

**Veronica:** "I think that with the scope of the MVP, we cannot solve onsite logistics. But I think we should talk about it."

Both agreed this is an on-site logistics problem, not a tech problem for MVP. But it needs a plan — even if that plan is "Amanda handles it with a clipboard."

---

### 5. Walk-up player registration on league night
**Doc ref:** On-Site Coordination section
**Owner:** Amanda + Josh

If someone shows up to league night without pre-registering, they need to register and pay during the evening to get scores. How does that work? Fever on their phone? A special walk-up flow?

**Veronica:** "They will have to register at some point during the night, right? So they can get scores. They can pay, which probably has to be your Fever. It doesn't matter. You just have to have it listed."

---

### 6. User + System Flows section — delete or rewrite?
**Doc ref:** User + System Flows section
**Owner:** Josh

Josh confirmed this section is unchanged from prior feedback and acknowledged it doesn't work. The Admin Responsibilities section was created as a replacement for the admin side. Veronica was willing to give feedback but flagged "this is not right as written."

**Veronica:** "I expect you to either delete this before we send it, or I'm going to give you feedback on it."

Decision needed: delete the section, rewrite it incorporating all corrections above, or replace with a different format.

---

### 7. Document format for Veronica's review
**Doc ref:** General
**Owner:** Josh + Veronica

Google Doc is showing its limitations — Veronica can't see tabs on mobile, images are fuzzy, and she's always reviewing on her phone without a laptop.

**Veronica:** "I prefer to look at it on my own device. I don't want to have my laptop here, so I will almost always be on my phone."

Josh offered HTML or other formats. Need to decide: keep Google Doc but fix mobile issues, switch to mobile-friendly HTML pages, or some hybrid?

---

### 8. Auto re-enrollment — future feature scoping
**Doc ref:** Player Experience #13
**Owner:** Post-MVP discussion

Both agreed automatic re-enrollment is a great idea for post-MVP. Would require stored payment (Fever or Stripe) and opt-out emails.

**Veronica:** "At some point, post MVP, we should probably have an automatic reenrollment option… with emails that say, hey, if you don't cancel."

Not MVP, but worth logging. Complication: if Fever handles payments, PL doesn't store credit cards. If PL moves to Stripe direct, this becomes possible.

---

## Gaps (In Transcript, Not in Doc)

### 1. Admin on-site photo verification of scores
**Doc ref:** Not in doc — discussed during Player Experience #9

Veronica raised that the on-site admin (Amanda/Bryan for MVP) should also be taking photos of scoreboards as players finish, not just relying on player-submitted photos. Creates a second source of truth for dispute resolution.

**Veronica:** "You're taking a picture and you're gonna use AI to pull the scores. Do you also have your admin who's walking around, who also has to take a picture of it, to help with this whole dispute thing?"

At 100 players (~17 groups of 6), this is logistically heavy. But for MVP with Amanda + Bryan present, it's feasible. Add to Admin Responsibilities and On-Site Coordination sections.

---

### 2. On-site group management — live reassignment capability
**Doc ref:** Not in doc — discussed in On-Site Coordination

When it's not Amanda and Bryan running things, the on-site coordinator will need the ability to move people between groups, add walk-ups, and rebalance on the fly.

**Veronica:** "If they have to manage group assembly, potentially live, when it's not Amanda and Bryan, they will need to be able to move people around to different groups, or add people."

For MVP this is manual (clipboard). Post-MVP may need an admin tool feature. Either way, the doc should acknowledge this responsibility.

---

### 3. Puttshack scoreboard reset between courses
**Doc ref:** Not in doc — discussed during score entry (#9)

The Puttshack scoreboard resets between the two 9-hole courses. This is why score entry must happen at 9 holes (not 18) — the data is gone once they move to course 2. This has implications for the score entry flow, photo verification timing, and partner confirmation sequence.

This constraint isn't documented anywhere in the current doc and should be called out explicitly, since it drives the entire score entry design.

---

### 4. WeLevel CRM drip campaign setup is an admin responsibility
**Doc ref:** Not in doc — discussed during Player Experience #12

Veronica mentioned that WeLevel's CRM can manage any-hour-interval drip campaigns, but someone at PL has to actually configure and maintain those campaigns. This is admin work not reflected in the Admin Responsibilities section.

**Veronica:** "This does lead to topics related to admin responsibilities of setting up all these drip campaigns and the timing of them."

Add to Admin Responsibilities: initial setup and ongoing maintenance of WeLevel email/SMS workflows (welcome sequence, weekly reminders, re-enrollment campaigns, post-season outreach).

---

### 5. Fever's long-term value — Veronica questions the 30%
**Doc ref:** Not in doc — discussed during re-enrollment (#13)

While discussing re-enrollment and Stripe, Veronica questioned why PL would continue paying Fever 30% if PL already has the customer and could process payments directly.

**Veronica:** "If you already have it, why would you pay the 30%?"

Not an MVP blocker, but a strategic point worth logging. The doc currently assumes Fever generates 100% of registrations. At some point, returning players could re-enroll directly through PL + Stripe, bypassing Fever's cut on renewals.
