# Putters League: Development Approach
## Solo Developer + AI Tooling (Claude Code & Cowork)

**Date:** February 18, 2026
**Audience:** Josh (developer/designer/product owner)
**Goal:** Ship the Phase 1 League MVP, pilot it at Puttshack, and build from there.

---

## The Honest Assessment

You have a well-scoped product with a real customer (Puttshack), a validated business model ($75/player, venues pay nothing), and a competitive gap nobody else is filling. The consolidated requirements doc is unusually thorough for a pre-development project. That's the good news.

The challenge is that you're one person building a two-sided product (player app + admin tools) with real money flowing through it, offline requirements, and a launch partner expecting 100-player league nights. The 450-600 hour estimate in the requirements doc is reasonable for the full Phase 1 scope, but with Claude Code handling the mechanical coding, your real bottleneck isn't writing code — it's making decisions, testing on real devices, and iterating on UX with real users.

**Revised realistic timeline:** 10-14 weeks of focused work, not 12-16. AI tooling compresses the coding (roughly 40-50% faster on implementation), but testing, Stripe integration, App Store submission, and pilot coordination don't compress. Plan for the full calendar time even if the coding hours shrink.

---

## How the Tools Map to the Work

### Claude Code (Terminal / IDE Agent)
This is your primary coding partner. Use it for:

- **Scaffolding:** Project setup, boilerplate, navigation structure, component libraries. Claude Code can generate a full Expo project with auth flow, navigation, and Supabase connection in a single session.
- **Database schema:** Describe the data model in English, get back SQL migrations. Iterate by describing edge cases.
- **API endpoints:** Next.js API routes are Claude Code's sweet spot. Describe the endpoint behavior, get working code with error handling.
- **UI implementation:** Give it your wireframes (the .jsx file you already have) as reference. It can build screen-by-screen, matching your design language.
- **Offline sync logic:** This is complex enough to benefit from Claude Code's ability to reason through conflict resolution strategies while writing the actual SQLite + sync code.
- **Testing:** Claude Code can write tests as it builds, which is critical when you're the only person reviewing code.

### Claude Cowork (Desktop Agent)
This is your planning, documentation, and design partner. Use it for:

- **Requirements refinement:** When you get answers to blocking questions, update the consolidated doc.
- **Meeting prep:** Before owner check-ins, generate agendas and decision summaries.
- **Design iteration:** Create and refine wireframes, user flows, and screen specs.
- **Content and copy:** Notification text, error messages, onboarding flows, venue instruction sheets.
- **Business documents:** Pitch decks, venue onboarding materials, partnership proposals.
- **Research:** Competitive analysis updates, Stripe integration specifics, App Store guidelines.

### The Handoff Pattern
The most effective workflow as a solo dev with AI tooling:

1. **Cowork** to think through what you're building (requirements, UX decisions, edge cases)
2. **Claude Code** to build it (implementation, tests, debugging)
3. **You** to test it on a real device and decide if it's right
4. **Cowork** to document decisions and prep the next chunk

This loop replaces the traditional designer-developer-PM triangle. You're the decision-maker at every step; the AI handles execution on both the planning and coding sides.

---

## The Build Order

This isn't organized by "sprints" because solo dev work doesn't follow a sprint cadence — it follows a dependency chain. Build things in the order that unblocks the next thing.

### Block 0: Unblock Yourself (Week 1)
**Goal:** Remove the 8 blocking questions as actual blockers.

The truth is: you don't need all 8 answers to start building. Here's the triage:

**Actually blocking — can't code around these:**
- **Q5 (Who enters Puttshack scores?):** Determines the round-total data entry UX. If it's player self-report, you build a simple input screen. If attendants are involved, you need a different flow. *Ask Amanda/Bryan directly.*
- **Q6 (Partner verification edge cases):** You need a design for "partner didn't verify." Recommendation: build a 30-minute auto-escalation to admin. Code it that way, confirm later.
- **Q8 (Fever or independent registration?):** This affects your payment flow architecture. Recommendation: build registration independently. If Fever comes on, you add a webhook later. Don't wait on a partnership that's "in discussion."

**Not actually blocking — use sensible defaults, confirm later:**
- **Q1 (National leaderboard formula):** You're not building national leaderboards in Phase 1. Skip.
- **Q2 (Pairing constraints):** Build random pairing first. Add constraints in Phase 2.
- **Q3 (Where current data lives):** You're not migrating data in Phase 1. Fresh start for leagues.
- **Q4 (Division structure at events):** Default to separate leaderboards per division, same time slot. Confirm later.
- **Q7 (Squabbit retirement):** Build the app without worrying about Squabbit. If they keep using it for tournaments, that's fine — your app handles leagues.

**Action:** Send Amanda and Bryan a short message with the 3 questions that actually need answers. Don't send them the full list of 8 — they'll stall. Get those 3 answered, then start building.

### Block 1: Foundation (Weeks 1-2)
**Goal:** Running app on your phone with auth, navigation, and a connected backend.

Build in this order:
1. Expo project scaffold with TypeScript, navigation (React Navigation), and your design system (colors, typography, spacing)
2. Supabase project: database schema for players, locations, courses, leagues, events, rounds, pairings, scores
3. Auth flow: Apple Sign-In + Google Sign-In + email fallback via Supabase Auth
4. Bottom tab navigation: Events, Leagues, Leaderboard, Profile
5. Player profile screen: name, email, division selection, avatar

**Claude Code approach:** Have it scaffold the full project structure in one session. Then work through each piece. The Supabase schema is worth spending real time on — describe the full data model from the consolidated doc and have Claude Code generate the SQL. Review it carefully; schema changes later are painful.

**Definition of done:** You can sign in on your iPhone/Simulator, see empty screens with navigation, and your player record exists in Supabase.

### Block 2: League Discovery & Enrollment (Weeks 3-4)
**Goal:** A player can find a league, pay, and be enrolled.

Build in this order:
1. League listing screen (browse available leagues by location)
2. League detail screen (venue info, dates, price, player count, division breakdown)
3. QR code deep linking: scan a venue QR code, land on that league's enrollment screen
4. Stripe integration: $75 payment for league enrollment
5. Enrollment confirmation + push notification opt-in
6. Player's "My Leagues" view showing enrolled leagues and upcoming nights

**Claude Code approach:** Stripe is the high-risk item here. Have Claude Code set up the Stripe SDK integration with test mode, but manually verify every payment flow yourself. Create a test league, pay $0.50 in test mode, confirm the webhook hits your Vercel API, confirm the player shows as enrolled in Supabase.

**Definition of done:** You can scan a QR code, see a Puttshack league, pay $75 (test mode), and see yourself enrolled.

### Block 3: Scoring Engine — Both Modes (Weeks 5-7)
**Goal:** Enter scores both ways. This is the core product.

Build in this order:
1. Hole-by-hole scorecard screen (18 holes, par display, running total, offline-capable)
2. Round-total scorecard screen (two 9-hole total inputs, combined 18-hole score)
3. Local SQLite storage for both modes (scores save instantly to device)
4. Score submission flow (tap "Submit," confirm, lock editing)
5. Partner score view (read-only view of your partner's scorecard)
6. Partner verification flow (verify button, confirmation, both-verified state)
7. Admin score override (admin can edit any score at any time)

**Claude Code approach:** Build the hole-by-hole scorecard first — it's the more complex UI. The round-total mode is a simpler version of the same pattern. Have Claude Code write the offline storage layer as a separate module that both scorecard modes use. This is the most architecturally important code in the app.

**Critical design decision:** The partner verification UX needs to feel natural, not bureaucratic. A player finishes their round, their partner gets a push notification saying "Josh submitted 68 — verify?" with a single tap to confirm. If there's a dispute, it escalates to admin. Don't over-engineer this.

**Definition of done:** Two players on two phones can enter scores (both modes), see each other's scores, verify, and the scores appear in Supabase.

### Block 4: Leaderboards — Per-Night and Per-League (Weeks 8-9)
**Goal:** Real-time standings that update as scores sync.

Build in this order:
1. Per-night leaderboard (all players at tonight's event, ranked by total score, grouped by division)
2. Per-league leaderboard (cumulative standings across league weeks)
3. Supabase Realtime subscription (leaderboard updates live as scores come in)
4. Player position indicator ("You are 5th of 32")

**Claude Code approach:** Leaderboard computation can happen server-side (Supabase function or Vercel API) or client-side. For Phase 1 with <200 players per league, client-side computation from synced scores is simpler and eliminates a class of sync bugs. Have Claude Code build it client-side first.

**Definition of done:** During a simulated league night, scores entered on one phone appear on the leaderboard on another phone within a few seconds.

### Block 5: Admin Controls (Weeks 9-10)
**Goal:** You (PL staff) can run a league night from your phone.

Build in this order:
1. Admin role check (flag in player record, gated screens)
2. Create/edit league and event screens
3. Start/end round controls
4. Random pairing generator (2-person pairs from enrolled players)
5. All-scores view (see every player's status: scoring, submitted, verified)
6. Manual score adjustment with reason field
7. Send push notification to all event players

**Claude Code approach:** Admin screens are forms and tables — exactly what Claude Code generates quickly. The pairing algorithm is simple for random (shuffle array, pair adjacent). Spend your time on the all-scores view UX; as an admin running a 100-player night, you need to see at a glance who's done, who's stuck, and who needs help.

**Definition of done:** You can create a league, add an event night, generate pairings, start a round, watch scores come in, end the round, and see the leaderboard — all from your phone.

### Block 6: Offline Sync & Push Notifications (Weeks 11-12)
**Goal:** The app works in a Puttshack basement with no signal.

Build in this order:
1. Offline score queueing (SQLite queue with retry logic)
2. Background sync when connectivity returns
3. Conflict resolution (admin-always-wins)
4. Sync status indicator in UI ("2 scores pending sync")
5. Push notification setup (Expo Notifications + FCM)
6. Notification triggers: round start, partner submitted, league reminder, admin broadcast

**Claude Code approach:** The offline sync module is the most technically nuanced piece. Have Claude Code build it with extensive logging so you can debug sync issues during the pilot. Test by putting your phone in airplane mode, entering scores, then reconnecting. The admin-always-wins conflict resolution needs clear UX — if a player's score gets overridden, they should see a notification explaining what happened.

**Definition of done:** Enter scores in airplane mode. Turn off airplane mode. Scores appear on leaderboard. Get a push notification when your partner submits.

### Block 7: Polish & Pilot Prep (Weeks 13-14)
**Goal:** App Store-ready. Pilot-ready.

Do in parallel:
1. UI polish pass (loading states, error handling, empty states, animations)
2. App Store assets (screenshots, description, privacy policy)
3. TestFlight beta distribution to PL team
4. Venue instruction sheet for Puttshack staff (one-pager: what the QR code does, how to help players)
5. Pilot run-of-show document (who does what, when, fallback plan if app crashes)
6. Test with 5-10 friends as a dry run before real pilot

**Cowork approach:** Use Cowork to generate the App Store listing copy, privacy policy, venue instruction sheet, and pilot run-of-show doc. These are documents, not code.

**Definition of done:** App is on TestFlight. You've run a mock league night with friends. You have a date on the calendar at Puttshack.

---

## Daily Workflow

A realistic day as a solo dev with AI tooling on this project:

**Morning (planning, 30-60 min):**
Open Cowork. Review what you're building today. If there are UX questions or edge cases to think through, work them out here. Update the consolidated requirements doc if any decisions were made yesterday.

**Core work session (building, 3-5 hours):**
Open Claude Code in your terminal. Work through today's build block. The pattern: describe what you want in plain English, review the generated code, test on Simulator, iterate. Commit frequently. Push to a branch per block.

**Testing (real device, 30-60 min):**
Build to your physical phone. Test what you built today. Note bugs and UX issues.

**Evening (communication, 30 min):**
If you need owner input, send a short, specific question (not a document). Update PROJECT-NOTES.md with any decisions made.

**Realistic output:** 4-6 hours of focused work per day produces significant progress with AI tooling. A solo dev with Claude Code can realistically ship 2-3x what they could manually, but the testing and decision-making time doesn't compress.

---

## What AI Tooling Is Great At (and What It Isn't)

### Claude Code excels at:
- Generating boilerplate, CRUD operations, and form screens very quickly
- Writing Supabase queries, API routes, and TypeScript types from your schema
- Building complex but well-defined algorithms (pairing, leaderboard computation, sync logic)
- Writing tests alongside implementation
- Debugging when you paste in error messages
- Refactoring when you change your mind about architecture

### Claude Code needs your judgment for:
- Stripe payment flow — verify every step manually, money is involved
- Offline sync edge cases — test on real devices, not just Simulator
- UX decisions — "does this feel right?" is a human question
- Performance at scale — test with realistic data volumes (100+ players)
- App Store review requirements — read Apple's guidelines yourself
- Security — auth, payment, and admin access patterns need your review

### Cowork excels at:
- Drafting and refining documents (meeting prep, venue materials, App Store copy)
- Working through product decisions (requirements, UX flows, edge cases)
- Generating design specs for Claude Code to implement
- Research and competitive analysis
- Creating spreadsheets, presentations, and formatted deliverables

---

## Risk Mitigation for a Solo Dev

**Risk: You get hit by a bus (or just burn out).**
Mitigation: Keep PROJECT-NOTES.md and the consolidated requirements doc current. Commit code daily with descriptive messages. If someone else needs to pick this up, they should be able to read the docs and understand the state of things.

**Risk: Puttshack pilot goes badly.**
Mitigation: Run a full dry-run pilot with friends first. Have a paper-based fallback for scoring if the app crashes. The first pilot's goal is learning, not perfection.

**Risk: Stripe/payments are more complex than expected.**
Mitigation: Start Stripe integration in Block 2 (weeks 3-4), not later. Payment bugs take time to surface. Use test mode extensively.

**Risk: Offline sync has subtle bugs.**
Mitigation: Build comprehensive logging into the sync module from day one. During the pilot, you'll want to see exactly what happened if scores don't appear.

**Risk: Scope creep from owners.**
Mitigation: The consolidated requirements doc is your contract. When Amanda or Bryan ask for something new, say "great idea — let's add it to Phase 2" unless it's truly blocking the pilot.

**Risk: App Store rejection.**
Mitigation: Submit to Apple 2-3 weeks before your pilot date. First submissions often get rejected for minor policy issues. Budget time for at least one round of revisions.

---

## What to Do This Week

1. **Send 3 questions to Amanda/Bryan** (Q5: who enters Puttshack scores, Q6: what happens when partner doesn't verify, Q8: are we designing around Fever). Keep it short. Ask for a 15-minute call if needed.
2. **Set up the project** in Claude Code: Expo scaffold, Supabase project, Vercel project, GitHub repo. Get a "Hello World" running on your phone.
3. **Design the database schema** in Cowork or Claude Code. This is the single most important technical decision in Phase 1. Get it right before writing app code.
4. **Pick a pilot date.** Work backwards from there. If you want to pilot in 14 weeks, that's early June 2026. Put it on the calendar even if it moves.
