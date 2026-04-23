This is how I think the MVP approach we discussed with them last week can be built, pending some questions.

## High-Level Solution for Puttshack Leagues
(specifically not discussing classic Putters League tournaments in this)

* Phase 1 / MVP will be a mobile web-based league management layer to support scheduled events at Puttshack venues.
* Players buy a season pass, get paired into groups each week, play mini golf, self-report scores, and compete on a cumulative leaderboard.
* No app download necessary. Everything runs through mobile web pages, email, and SMS.

## Tech Stack

* Fever for ticketing and discovery
* Google Sheets for data storage
* Google Apps Script for backend logic
* Vercel/Next.js for front end mobile pages
* WeLevel for CRM, email/SMS, and PL website

## Player Experience

* Users Buy Season pass(es) on Fever marketplace. One purchase covers all sessions. A single User may buy multiple passes. Multi-User onboarding is currently a tricky open item.
* User Onboarding is an automated email sequence: welcome, profile form (name, skill level, partner preference), community invite*, first-session guide.
* Players are paired prior to the league event day. Groups are 4-6 Players. Partner requests lock pairs together for the season (tbd if more than 2 player groups or Unknown Players can be locked in prior to the events). Solo Players (did not request pairing) get paired round-robin, possibly rank-balanced.
* Players check in through an SMS link sent N hours prior to the event starting. Tapping "I'm Here" CTA on phone will give them group (and course?) assignments.
* TBD on how the Play is organized at Puttshack. SInce no tech integration is possible with the Puttshack venue the Players must be either 1. Self-Organized or 2. a Venue admin needs to be present (Puttshack or Putters League Rep).
* Scoring is handled after the Round is complete. One player takes a photo of the Puttshack scoreboard, enters it to the Putters League mobile web (from SMS link). Group Members get SMS to Confirm or Flag. Scores are auto-accepted 30 minutes after the Scores are submitted.
* The League Day Event is complete after N rounds. Cumulative points are scored across all Sessions (but not individual rounds) of the League. Leaderboards are updated and available via URL.

## Data Architecture

* 9 Google Sheets: Leagues, Seasons, Players, Enrollments, Sessions, Groups, GroupMembers, Scores, and Standings.
* Email is the linking key across Fever, WeLevel and Sheets. Google Sheets is the system of record (ensuring we own our data). WeLevel CRM will be downstream from this.
* Data flow: Fever purchase → import to Sheets → Apps Script creates WeLevel contact → onboarding workflow fires → pairing runs → comms go out → players play → scores submitted → standings update.

## Blocking items that need to be answered to confirm the approach and begin building

1. **Puttshack Access Terms.** This is existential. I recommend some formal agreement with Puttshack. There is likely a consideration about which entity is covering insurance at the location for the League Event (assuming it's Puttshack?). Also it would be good to confirm what 'success' looks like for Puttshack. We can provide a 'roster' to Puttshack prior to the League Event. This approach does give us 'receipts' of player attendance that we have driven to the location.
2. **Puttshack Date Confirmation.** League schedules must be locked prior to tickets going on sale. Ideally someone at Puttshack, local GM or otherwise, signs off on this.
3. **Fever Data Terms.** I recommend that the contract state that Putters League has full data export, direct contact rights and data retention on termination.
4. **Fever Contract Signed.** The plan currently has assumptions about how Fever will operate and tech integration.

## Other Open Questions

* Exact business model. How many weeks/days/events are in the pilot league. How much is the league ticket. What is Fever's cut exactly?
* How do we measure success of the Pilot? I recommend that we aim to register at least 20? 40? paid players.
* Automation can solve a lot, but not everything. Supporting one league/venue for data import, pairings adjustments, and score disputes likely needs a person managing it.
* On Site Admin at the Puttshack venue is recommended. This could be a Puttshack person, or maybe we use My Panda?
* When one person buys multiple season passes, only the buyer is known to our system. How the other players get onboarded is TBD.
* Walk Up registration?
* Leaderboard sync with WeLevel website
* WeLevel has the ability to host a *Putters League Community but more research is needed. Likely a later phase.
