# Putters League App — Project Notes

**Last Updated:** April 22, 2026 (Session 36 — WeLevel deliverable review + open-items closure + skinniest-MVP reality check. Non-coding review + writing + design session. Opening context: Josh ran the Session 36 WeLevel-track prompt (the other live track is the variant survey) directing a fresh-eyes review of the four Session 35 deliverables + closure of 5 Setup Spec §11 open items + 3 Tech Guide inline questions + account ownership setup + git init + PIT smoke-test + Phase 0 AM email draft. Executed Phase A (async review + writing) in full; deferred Phase B (live account creation, git init, smoke test) to the next WeLevel-track session at Josh's direction. Key closures: use GHL Appointments over a `pl_next_league_night` custom field (unlocks Workflow B native time-based triggers); use Google Form for NPS delivery (native round-trip to Sheet, zero integration code); `pl_venue` enum updated to Atlanta-Midtown + Atlanta-Dunwoody; Workflow A–D copy explicitly deferred to a dedicated planning session; Voice AI handoff numbers teed up for founder-level call (Josh + Bryan + Amanda). Phase 0 AM email drafted at `marketing/welevel-am-phase0-email-draft.md` with five SLA-tone questions (surface split, 10DLC status, Community feature, Voice AI rate, data-export guarantees). Two previously-unaddressed gaps surfaced via mid-review Q&A and fixed in-file: (a) multi-ticket onboarding case (Agreed Decision 61) landed as `docs/Data-Flow-S1.md` §1.5 with stub-contact + claim-a-stub + sweeper mechanics; (b) Workflow A `pl_source` branch timing race + Workflow C "Custom Field Changed" trigger verification requirement documented as Session 42 build-time prereqs. Josh's four embedded JS review questions (Appointments UX, minimal viable S1 config, Apps Script durability, N-more-emails implication) answered in-file at top of each doc as §0 "Answering review questions." Four new files (`marketing/WeLevel-GHL-Appointments-Overview.md`, `marketing/WeLevel-NPS-Brief.md`, `marketing/welevel-am-phase0-email-draft.md`, `docs/Data-Flow-S1.md`) + three existing files amended. Exec stakeholder summary (~110 words) and status summary (confirmed/unresolved/blocked, ~550 words) delivered in chat for Amanda/Bryan handoff. No Agreed Decisions changed. `03-dev/migrations/`, `03-dev/scaffold-plan.md`, `03-dev/runbook-external-setup.md` deliberately not touched — frozen until Session 38 architecture commit.)

**Prior update:** April 22, 2026 (Session 35 — WeLevel investigation + skinniest-MVP vs Future Scope separation. Non-coding research + design session. Opening context: Josh gained access to the WeLevel ChatGPT-style help interface and wanted a structured approach to (1) understand WeLevel capabilities, (2) learn effective dashboard usage, (3) design PL's ideal WeLevel configuration, (4) integrate with Claude Code + tooling. Four deliverables produced, both rev'd after Josh correction that Player Hub is NOT in Season 1 and Supabase is not locked: the skinniest-MVP spine (Forms + Apps Script + Sheets + Vercel leaderboard) is the Season 1 architecture. Files created: `marketing/WeLevel-PL-Setup-Spec.md` (7 custom fields + 7 tags + 6-stage PL pipeline + 4 workflows + Voice AI inbound FAQ + Workflow AI draft-assist, tagged S1 vs Future Scope), `marketing/WeLevel-Tech-Integration-Guide.md` (PIT auth, Apps Script Web App as S1 integration glue replacing the original backend-adapter/Vercel middleware pattern, 6 webhook subscriptions, security via signature + replay + shared secret), `docs/Infrastructure-Overview.md` (consolidated surface→stack→URL + account ownership + cost envelope + decision triggers for S1→Future transition), `03-dev/scripts/ghl-admin/` (smoke-test scaffold: `.env.example`, `ghl-smoke-test.mjs` using raw fetch + Node 18's built-in `--env-file`, `README.md`). Session 34's planned variant survey + Session 33 verdict rewrite remain deferred — now Session 36. Domain discovery: GoDaddy holds `puttersleague.com` registration, WeLevel Domains UI shows `www.puttersleague.com` as "Redirected, 1 Website + 1 Blog, All Set" — marketing + blog surfaces are live on WeLevel. Key architecture clarification midway: Josh rejected the first plan's claim that "Supabase is locked" — memory had flagged the System-of-Record Boundary as a key open question; the Explore agent over-read PROJECT-NOTES' "Supabase as system of record" Agreed Decisions line. Feedback memory saved to prevent repeating this. Ultraplan handoff attempted and failed ("Background tasks require a git repository" — project is not git-initialized); git init + .gitignore + baseline commit commands staged but not executed per plan-mode + user choice to review in terminal instead. Two memory entries added: `feedback_dont_claim_architecture_locked.md`, `reference_ultraplan_workflow.md`. No Agreed Decisions changed. All files read-only outside this session's created ones; no `03-dev/migrations/` or `01-planning/puttshack-mvp/poc/` changes.)

**Earlier update:** April 21, 2026 (Session 34 — Skinniest-MVP tactical polish shipped. Two workstreams completed. (1) Leaderboard page `leaderboard-web` redesign + redeploy to `https://leaderboard-web-chi.vercel.app`: heading "Puttshack — Midtown ATL — POC" → "Puttshack — Midtown ATL — June League"; status-strip "N players on board" → "N players in the league"; "Updated HH:MM" (server render time in ambiguous TZ) replaced with "As of H:MM PM ET" sourced from the Scores tab's MAX(submitted_at) via a parallel gviz fetch. New helpers `fetchLastScoreAt()` + `formatAsOf()` added; `formatUpdated()` removed. Typecheck clean, production build clean, Vercel production deploy succeeded (alias `leaderboard-web-chi.vercel.app`), live HTML confirmed with new copy + "As of 3:36 PM ET". (2) Google Form access tightened for verified admin identity capture: Form setting Collect email addresses → Verified turned on; manual "Entered by" question deleted; `FORM_FIELD_MAP.entered_by` in `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` flipped from `'Entered by'` to `'Email Address'`. Two post-fix test submissions confirmed `Scores!H` now captures verified Google account email automatically. Stakeholder-facing spine explainer drafted at `01-planning/puttshack-mvp/summaries/spine-explained-plain-language.md`. Operating-cost analysis: $0 per season on free tiers, first paid line item (Supabase Pro ~$25/mo) triggered by venue #2. Session 33's parked verdict rewrite + F1 premise-note edit remain deferred.)

**Status:** Pre-development planning. Pricing locked at $75 MSRP. Fever fee structure clarified (service fee + 30% of true ticket cost). On-site coordinator resolved: Amanda + Bryan will attend all MVP league nights. Puttshack roster delivery confirmed (email). Puttshack kiosk process detailed. 100-player cap per league night. Fever NOT YET SIGNED but "very likely" — Amanda negotiating with contract considerations, draft contract access incoming. One remaining blocker: Fever contract signing. WeLevel SIGNED with unlimited services. Website MVP recommended for pilot. Conceptual reframe: PL is a "putting league" platform, not just mini golf — broadens addressable market.

---

## Project Summary

Putters League today is a tournament company for competitive mini golfers. The strategic pivot is to become a **league platform that monetizes venue downtime**. Mini golf venues — both independently owned and emerging franchise chains like Puttshack — have significant unused capacity during off-peak hours. PL provides a turnkey league infrastructure: signage, QR code signup, geo-targeted marketing, scheduling, tee times, scoring, leaderboards, and notifications. PL collects the league fee from players. Venues provide space for free and benefit from increased F&B revenue and community building.

The app is built from scratch as a mobile platform (iOS and Android). Leagues serve as the "farm system" into competitive tournament play — growing the sport of competitive mini golf with centralized organization from the start.

**Primary launch partner:** Puttshack (20 locations, targeting 200 within 36 months). COO relationship established via IAAPA. PL has already run a soft tournament at West Midtown Atlanta. Puttshack wants 100-player league nights and is ready to roll out across all locations once the model works.

---

## Agreed Decisions

| Decision | Detail | Source |
|----------|--------|--------|
| Squabbit | **Retired.** Confirmed by owners Apr 2. PL app fully replaces Squabbit for both leagues and tournaments. | Owner Answer — Apr 2 |
| Venue admin access | Venues will NOT have admin access. PL controls all league management centrally. | Owner Meeting |
| Scale | **100 player cap per league night at Puttshack for MVP.** Multiple leagues per week per venue possible post-MVP. Prior 50-user assumption is outdated. | Owner Meeting, cap confirmed Amanda meeting Apr 13 |
| League pricing | **$75 MSRP per player for 4-week league.** Player sees ~$75 total (includes Fever service fee + taxes). True ticket cost ~$65-70 (after Fever service fee). Fever takes ~30% of true ticket cost (~$19.50-21). PL net per player: ~$45-49. Venues pay nothing. | Owner Meeting, confirmed Amanda meeting Apr 13 |
| League duration | 4 weeks. Locked for Season 1 pilot. Config value in Seasons sheet. | Owner Meeting, confirmed Session 12 |
| League format | Two 9-hole courses per session (18 holes total). Score entry and validation at 9-hole marks (score validation: 18-200 per course). Puttshack scoreboard resets between courses — scores must be captured per-course. | Session 17 — Apr 15 |
| Puttshack priority | Primary launch partner. 20 current locations, targeting 200 within 36 months. | Owner Meeting |
| Offline support | Scores queue locally, sync when connected. Admin-always-wins conflict resolution. | Confirmed |
| Score editing | Players cannot edit after final submit. Admin-only overrides. | Confirmed |
| Partner interaction | View-only. Partners see but cannot edit each other's scores. | Confirmed |
| Partner verification | Partners must verify/confirm each other's scores before finalization (anti-cheating). | Confirmed |
| Tie breaking | Admin manually triggers optional playoff round. Not automatic. | Confirmed |
| Divisions | 3 divisions: Pro, Amateur, Women's. Per-event. | Confirmed |
| Pairings (Puttshack) | Same partners persist across all rounds within a league night. Groups of 2–6 based on registration count (max 6 per Puttshack hole). Paired ahead of time with assigned tee times. Players can choose their own partners at registration; otherwise PL auto-pairs. Puttshack's own group system is ignored — PL controls all pairings. | Owner Answer — Apr 2, group size corrected Session 12 |
| Leaderboard tiers | 4 tiers: per-night, per-league, per-location, national. | Confirmed |
| Scoring modes | Two modes: hole-by-hole (standard strokes, lower=better) and round-total (Puttshack points, higher=better). Configurable per venue. | Confirmed |
| Puttshack scoring | Points-based, not strokes. HIO=50, 2 shots=40, 3=35, 4=30, 5=25, 6=20, 7=18, 8=16, 9+=15. Supertubes bonus up to ~50 additional points. Higher score wins. | New — Feb 18 |
| Puttshack RFID | Scores are captured automatically via RFID balls. Displayed on venue scoreboards at each hole (hole score + group running total). Players do not manually count strokes. | New — Feb 18 |
| Puttshack event staff | Puttshack assigns a kiosk person at events. Owners stated this person will be present for score verification and dispute resolution. **Note:** This refers to Puttshack's standard event staffing — it does not confirm Puttshack will provide dedicated staff for PL league operations. On-site coordinator resolved separately (Amanda + Bryan for MVP). | Owner Answer — Apr 2, clarified Apr 10 |
| On-site coordinator | **Required for MVP. Amanda + Bryan will attend all MVP league nights.** Handles: player welcome, group management, no-show adjustments, venue liaison, issue escalation. Players still self-report scores (Scoreholio model) and self-check-in via SMS. Post-MVP sourcing: MyPanda (~$75-100/night) or Puttshack staff assignment (venue agreement). Volunteer League Captain model is Phase 2 aspiration. | Owner decision — Apr 12, sourcing confirmed Amanda meeting Apr 13 |
| Solo player edge case | A group of 1 is valid when odd total attendance + locked pairings prevent balanced groups (max 6 per Puttshack hole). Solo player plays the league night and their score counts normally. Coordinator ensures good experience. | Owner decision — Apr 12 |
| Puttshack venue signage | PL has signs at the front of Puttshack locations directing people to the league. | New — Feb 18 |
| Notifications | Both admin-triggered and automatic system notifications. | Confirmed |
| Branding | Include partner/sponsor logos, AMA/USPMGA/WAGT affiliations. | Confirmed |
| Dev environment | Mac, Claude, Xcode + Simulator, Vercel | Confirmed |
| Backend data | Separate database/service, not WordPress. Supabase recommended. | Recommended |
| Puttshack score entry | Player self-reports round total from Puttshack scoreboard into PL app. Partner verifies. Photo of scoreboard available as optional verification. Puttshack kiosk person available as fallback. Puttshack-specific flow. | Owner Answer — Apr 2 |
| Partner verification rules | Happy path: submit → partner confirms → final. 30-min no-response auto-lock (conflicts → admin queue). Partner disputes: both versions → admin queue, admin decides. Partner unavailable: player flags it, score → admin queue, kiosk person can help. Admin override with reason logged for any post-verification corrections. | Owner Answer — Apr 2 |
| Fever confirmed | Fever handles all Puttshack league registration and payment. PL app receives player data via webhook. Fever takes a revenue cut (exact split TBD). | Owner Answer — Apr 2 |
| Tournament registration | PL handles tournament registration and payment independently via Stripe. No Fever involvement. Replaces previous "all over the place" payment methods. | Owner Answer — Apr 2 |
| Two registration paths | Architectural split: Puttshack leagues enter via Fever → webhook → PL. Tournaments enter via PL app/website → Stripe → PL. Same player database, different entry points. | Owner Answer — Apr 2 |
| WeLevel confirmed | WeLevel hosts puttersleague.com and is staying. Leaderboard displayed via iframe embed of Vercel-hosted page. No data sync required. | Owner Answer — Apr 2, updated Apr 10 |
| Historical data | No existing database. All current data is unstructured on website. Clean start, no migration. | Owner Answer — Apr 2 |
| League / Season terminology | **League** = venue-specific program (e.g., Puttshack Midtown ATL League). **Season** = time-bounded run of a League (e.g., Summer '26). Maps directly to Leagues and Seasons Google Sheets. | Session 9 — Apr 10 |
| Registration path (Fever) | Fever is the registration and payment platform for MVP, white-label branded as PL. PL website routes to Fever URL. No separate PL checkout for MVP. | Session 9 — Apr 10 |
| Multi-ticket onboarding | Fever sells passes but does not create League registrations. One/one purchase = registration. One/multi purchase: buyer receives post-purchase link → invites group → each person creates account and auto-joins group → pre-formed pairing. Requires Fever to pass enrollment count per buyer. (See PL-023.) | Session 9 — Apr 10 |
| MVP tech stack migration path | MVP starts on Supabase directly (Player Hub + Supabase architecture adopted Apr 15). No Sheets → Supabase migration needed. Native iOS/Android added when 3+ venues and 150–200+ active players with proven retention. | Session 17 — Apr 15 |
| Primary identifier | Email is the primary linking key (captured by Fever at purchase). Mobile is a required secondary field captured at PL onboarding. OAuth flag: buyers authenticating via Facebook/Google on Fever may provide an OAuth email they don't regularly check. | Session 9 — Apr 10 |
| Phone number capture | Mobile number is required on both registration paths: (1) Direct buyer profile form via welcome email sequence (`08-profile-registration.html`), (2) Multi-ticket invitee registration form (`05-invite-registration.html`). Powers SMS check-in ("I'm Here") flow on league night. | Session 14 — Apr 13 |
| Pairing rules | Partner-requested pairs locked for the season. Solo players re-paired each session (simpler — fewer edge cases with no-shows/drops). Manual for MVP via Vercel admin pages. | Session 9 — Apr 10 |
| Puttshack check-in | Two separate processes: (1) PL SMS check-in ("I'm Here") confirms attendance and delivers group/tee time. (2) **Puttshack kiosk check-in** — kiosk has player names, group assignments, courses, and tee times. Players check in at kiosk and receive RFID ball there. No QR required from PL. PL sends roster to Puttshack via email in advance (verbally confirmed by Puttshack). | Session 9 — Apr 10, kiosk details + roster delivery confirmed Amanda meeting Apr 13 |
| On-site admin (pilot) | ~~**BLOCKING — UNRESOLVED.**~~ **RESOLVED.** Amanda + Bryan will attend all MVP league nights as on-site coordinators. Handles: Puttshack check-in coordination, multi-ticket edge cases, first-impression player experience, real-time dispute and no-show handling. Post-MVP options: MyPanda (~$75-100/night) or Puttshack staff (venue agreement). | Session 9 — Apr 10, resolved Amanda meeting Apr 13 |
| Walk-up registration | QR codes at the venue are the best option given no direct Puttshack integration. Existing qr-code.ai QR codes at test Puttshack location route to puttersleague.com. (See PL-024, PL-025.) | Session 9 — Apr 10 |
| Leaderboard on WeLevel website | iframe embed of Vercel-hosted leaderboard page. No data sync between systems required. (PL-052 updated to Decided.) | Session 9 — Apr 10 |
| "Putting league" positioning | PL is a **putting league** platform, not just "mini golf." This distinction broadens the addressable market beyond entertainment mini golf to any putting-based venue or format. | Amanda meeting — Apr 13 |
| Fever fee structure | Two-part fee: (1) Service fee on top of MSRP (baked into the ~$75 the player pays — true ticket cost is ~$65-70). (2) ~30% of true ticket cost (~$19.50-21). PL net per player: ~$45-49. | Amanda meeting — Apr 13 |
| Puttshack roster delivery | **Email.** PL sends formatted roster to Puttshack via email. Puttshack has verbally confirmed this satisfies their registration requirements. Roster must include: player names, group assignments, courses, tee times. | Amanda meeting — Apr 13 (verbal Puttshack confirmation) |
| Puttshack kiosk process | Puttshack kiosk handles player check-in, displays group assignments, courses, tee times. Players receive RFID ball at kiosk. PL's roster email provides the data loaded into the kiosk. | Amanda meeting — Apr 13 |
| League night player cap (MVP) | **100 players maximum per league night** during MVP. Explicit cap, not just a target. | Amanda meeting — Apr 13 |
| MVP on-site: founders attend | Amanda + Bryan will be physically present at all MVP league nights. Eliminates need for MyPanda or Puttshack staff assignment during MVP. Post-MVP: transition to MyPanda, Puttshack staff, or volunteer League Captain model. | Amanda meeting — Apr 13 |
| Tee time window | **6:30–7:00** tee time window for MVP league nights. | Amanda meeting — Apr 13 |
| Fever contract status | NOT YET SIGNED but "very likely." Amanda will use PL's contract considerations (data export, direct contact rights, data retention, no data resale) in negotiation. Josh will receive access to the current draft contract. | Amanda meeting — Apr 13 |
| Player Hub architecture | MVP uses a Player Hub PWA at `play.puttersleague.com` backed by Supabase. Replaces Google Sheets + Apps Script + standalone Vercel pages. Players authenticate via Google/Apple/Facebook (Supabase Auth). Single URL for all player-facing functions. | Session 17 — Apr 15 |
| Supabase as system of record | PL's Supabase database is the canonical data store for all player data. GHL/WeLevel is downstream — receives synced copies, never writes back. Data fully portable (PostgreSQL). | Session 17 — Apr 15 |
| Score entry per course (9 holes) | Scores entered after each 9-hole course, not after 18. Puttshack scoreboard resets between courses — hard constraint. Scores table includes `course_number` field. Session total computed. | Session 17 — Apr 15 (Veronica correction) |
| Check-in SMS timing | 30-60 minutes before event (not 4 hours). Hub also allows proactive check-in without SMS. | Session 17 — Apr 15 (Veronica correction) |
| Standings: link only, never embed | All emails referencing standings link to live leaderboard. Never embed static snapshots. | Session 17 — Apr 15 (Veronica correction) |
| Fever API access | Contract requirement for MVP. Automated enrollment sync via Fever Reporting API. Manual CSV import is fallback only if API provisioning is delayed. | Session 17 — Apr 15; elevated to contract requirement Apr 16 |
| Bounce/unsubscribe sync | Automated GHL → Supabase sync for email bounces, unsubscribes, SMS opt-outs. Included in MVP (~0.5-1 day). Amanda is time-constrained. | Session 17 — Apr 15 |
| Leaderboard real-time | Supabase Realtime subscriptions. Leaderboard updates live as scores are submitted. No next-day delays. | Session 17 — Apr 15 (Veronica correction) |
| Admin dashboard URL | `play.puttersleague.com/admin` — same Next.js app as the player experience, role-gated via Supabase Auth. Not a separate deployment. Admin routes stay as web when player routes move to React Native. | Session 18 — Apr 16 |
| MVP naming convention | Primary label is "Putters League MVP" (or "Putters League Puttshack MVP"). "The Hub" is acceptable shorthand. "Player Hub" acceptable as a technical component name only. | Session 18 — Apr 16 |

---

## Monetization Model (Updated Apr 13)

- **League MSRP:** $75 per player for a 4-week league (what the player sees, including Fever service fee + taxes).
- **Fever fee structure (two parts):**
  - (1) Service fee on top of true ticket cost — baked into the $75 MSRP. True ticket cost to PL: ~$65-70.
  - (2) ~30% of true ticket cost: ~$19.50-21 per player to Fever.
- **PL net per player:** ~$45-49 (after both Fever fees).
- **Tournaments:** PL collects directly via Stripe. Full revenue to PL. No Fever involvement.
- **Venue cost:** Nothing. Venues provide space for free during downtime.
- **Venue benefit:** Increased F&B revenue, community building, marketing/foot traffic.
- **MVP revenue (100-player cap, single venue):** 100 × ~$47 net = ~$4,700 per league (4-week season). Multiple leagues per week possible post-MVP.
- **Revenue per location (post-Fever, at scale):** ~$4,700/league × 3-4 leagues/week = ~$14,100-18,800/month net to PL.
- **Puttshack math (post-Fever):** 20 locations × ~$16,000/month = ~$320K/month, ~$3.8M/yr net to PL. Scaling to 200 locations multiplies by 10x.

---

## Recommended Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Mobile App | Player Hub (PWA) at play.puttersleague.com | Next.js on Vercel |
| Backend API | Next.js on Vercel | Serverless API endpoints (talks to Supabase, not Sheets) |
| Database | Supabase (PostgreSQL) | System of record for all player data, replaces Google Sheets |
| Real-Time | Supabase Realtime | Live leaderboard updates as scores are submitted |
| Auth | Supabase Auth | Google, Apple, Facebook sign-in |
| Payments | Stripe | Tournament registration fees (Puttshack leagues via Fever) |
| Notifications | GHL/WeLevel email + SMS | Downstream communications, replaces Expo Notifications |
| CRM Sync | GHL sync pipeline | Push to WeLevel, bounce/unsubscribe sync back |

**Infrastructure cost at launch:** $0–15/month. Primary cost is developer time.

---

## Open Questions

### Must Answer Before Development Starts

1. What is the national leaderboard scoring formula? (Cumulative strokes, placement points, or other?) — *Not blocking Phase 1; national leaderboard is Phase 2. Additional complexity: Puttshack points vs. traditional strokes can't be directly compared.*
2. ~~Are there pairing constraints beyond random?~~ — **Answered (Apr 2).** Same partners persist across rounds. Groups of 2–4. Paired ahead of time with tee times. Players can choose partners; otherwise auto-paired. Puttshack groups ignored.
3. ~~Where does current event/player/score data live?~~ — **Answered (Apr 2).** No database exists. Everything unstructured on website. Clean start.
4. How are the 3 divisions structured at an event? — *Not blocking Phase 1; default to separate leaderboards per division, same time slot.*
5. ~~**Puttshack score entry**~~ — **Answered (Apr 2).** Option A confirmed: player self-reports from venue scoreboard, partner verifies. Photo verification retained as optional fallback. Puttshack kiosk person confirmed as available for dispute resolution.
6. ~~**Partner verification edge cases**~~ — **Answered (Apr 2).** All proposed scenarios confirmed. Puttshack confirmed a kiosk person will be on-site for verification support.
7. ~~Will Squabbit be fully retired?~~ — **Answered (Apr 2).** Yes, Squabbit is retired. PL app replaces it entirely.
8. ~~**Fever**~~ — **Answered (Apr 2).** Fever is confirmed. Handles all Puttshack league registration and payment. Tournaments remain PL-owned via Stripe. Architecture: two registration paths into one player database.

### New Questions from Owner Answers (Sent Apr 2)

23. Does Fever's registration flow support custom fields (e.g., partner request)? If not, partner selection will happen in the PL app post-registration.
24. What player data does Fever pass through — at minimum need name, email, and league. What else?
25. Who owns refunds — Fever or PL?
26. What is Fever's exact revenue split?
27. Can groups of 3–4 friends all request each other, or is it strictly pairs?
28. What format does WeLevel need for leaderboard data — API pull, push, or embedded widget?
29. What payment methods do tournaments need to support — Stripe only, or track cash/Venmo/other?

### New Questions from Owner Meeting (Apr 4)

**Partnership / Business:**
30. Fever signing timeline — not yet signed as of Apr 13 but "very likely." Amanda negotiating using PL's contract considerations. Josh to receive access to draft contract. When does this close?
31. ~~Fever payment processing — TBC.~~ — **Answered (Apr 13).** Fever fee structure: service fee on top of MSRP + ~30% of true ticket cost. Two-path registration architecture holds.
32. ~~Fever revenue split — still TBD (previously estimated ~30%).~~ — **Answered (Apr 13).** Two-part: service fee (reduces $75 MSRP to ~$65-70 true ticket cost) + ~30% of true ticket cost (~$19.50-21). PL net ~$45-49/player.

**Data Flow / Integration:**
33. Fever → WeLevel → PL data flow — does Fever push to WeLevel CRM directly? Who builds that integration?
34. WeLevel → PL integration format — how does player data get from WeLevel's CRM into PL's Supabase? API, webhook, manual? — *Partially answered (Apr 5):* WeLevel runs on GoHighLevel, which supports webhooks, REST API, and Zapier/Make. Technical options confirmed. Decision on which method TBD.*
35. ~~PL → Puttshack registration delivery — league roster + nightly pairings/tee times. What format? API, email, PDF, dashboard?~~ — **Answered (Apr 13).** Email. Puttshack verbally confirmed that an email from PL with the roster satisfies their registration requirements. Roster includes: player names, group assignments, courses, tee times.
36. System of record for player data — four systems touching player data (Fever, WeLevel, PL, Puttshack). Who owns the canonical record?

**Registration / Onboarding:**
37. ~~Multi-ticket onboarding — someone buys 4 league enrollments via Fever. Only 1 person in the CRM. How do the other 3 get into the app?~~ — **Proposed solution (Apr 4).** Group setup flow: buyer receives post-purchase link → creates account → invites group members via email or shared link → each person creates account and auto-joins the group → group becomes a pre-formed pairing for tee time assignment. Requires Fever to pass enrollment count per buyer. Website MVP makes this frictionless (link clicks vs. app downloads). See `docs/Pilot-MVP-Website-Approach.md` for full flow. **Must be solved for MVP.**
38. App download notification — how/when is a Fever purchaser told to download the PL app? Email? SMS? QR on confirmation? — *Less critical if MVP is a website (link in email vs. app download).*
39. Walk-up registration — who handles day-of registration at the venue? Which system? Can someone join a league mid-season?
40. QR code destination — currently qr-code.ai → puttersleague.com. Should this change when Fever/app go live, or does the website route users?

**Venue Operations:**
41. Puttshack on-premise operations scope — they "operate the league activity." What exactly does that include beyond what the kiosk person was doing?
42. Walk-up registration ownership — is this Puttshack staff, PL app, Fever, or WeLevel?
44. ~~**BLOCKING — On-site admin for pilot.**~~ — **Resolved (Session 13, Apr 12; sourcing confirmed Apr 13).** On-site coordinator required for MVP. **Amanda + Bryan will attend all MVP league nights.** MyPanda/Puttshack staff deferred to post-MVP. Volunteer League Captain model Phase 2.

**Product / Feature:**
43. Player rating system — AxeScores (IATF) had CRS (Collins Rating System). Should PL build a portable player rating number? Recommended for Phase 2.
45. ~~WeLevel Community Group setup~~ — **Answered (Apr 13).** GHL Community feature is NOT enabled on PL's current WeLevel account. Sidebar navigation does not include Community; direct URL (/communities) returns blank page. Requires WeLevel to enable the module or a plan upgrade. **Decision: Community deferred to Phase 2.** MVP fallback options: WhatsApp group or similar low-friction channel created manually. Screen prototype (09-community-join.html) built but parked. Onboarding simplified to 1 step (profile form only). Amanda/Bryan to ask WeLevel about enabling Communities for Phase 2.

### New Questions from Session 26 Audit Propagation (Apr 18, 2026)

**Fever data-delivery alternatives (direct-to-Fever technical conversation):**

46. The Reporting API's async-search polling pattern appears to be the documented path for partner integrations consuming order and attendee data. Before finalizing PL's architecture around polling, confirm whether Fever offers any of the following as alternatives or supplements, either today or on the partner roadmap:

    (a) webhook or push delivery on order-creation and attendee-update events;
    (b) scheduled data exports to SFTP, S3, or a similar partner bucket;
    (c) partner access to the AsyncAPI event stream described in Fever's spec;
    (d) a higher rate-limit or shorter async-search latency for integration partners on the Reporting API;
    (e) a BI data share or read-replica arrangement for partner reconciliation.

    *Why it matters:* knowing what's on or near the partner roadmap changes whether PL treats polling as permanent or as a bridge to a richer delivery path. The narrow webhook-delivery ask remains in the Amanda + Bryan brief for the owner-level conversation; this broader question is saved for a direct-to-Fever technical conversation once PL has a Fever technical contact.

### New Questions from Session 27 (Apr 18, 2026)

See the standalone discussion file at `02-owner-meetings/open-questions-2026-04-18.md` for PL recommendations and full context on each.

47. **Fever contract ask ownership.** Who leads each of the five written asks (completeness SLA on buyer/owner email, freshness lag commitment, webhook delivery roadmap, per-attendee role flag, credential rotation) with Fever? *PL recommendation:* Amanda leads all five.
48. **Fever asks formalized in writing before contract signature.** Verbal commitments do not hold if data quality drifts mid-season. Three of the five are go/no-go for polling-first architecture; written record is required.
49. **Fever signing timeline.** PL-095 still blocked. Phase 7 kickoff needs a target signing date to plan against.
50. **Follow-up cadence after Fever responds.** Three asks are architecture-blocking. Need a scheduled technical follow-up once their responses arrive.
51. **Weekly remote admin operator (PL-086 still blocked).** Amanda and Bryan cover on-site. The 1 to 2 hour/week remote load (Fever import monitor, pairing review, dispute queue, standings verify) has no named owner. *PL recommendation:* founders cover both through Season 1; formalize the remote duty on a shared calendar.
52. **Identity model flip awareness.** Phase 0 inverted the 3-tier model to email-primary / phone tier-2 / name + creation-timestamp tier-3 / admin merge tier-4. Deck Slide 6 still shows the old order; must-fix before external use.
53. **Facebook App Review timeline (G-S-2).** Google + Apple ship at launch; Facebook hidden until App Review clears. Owner OK with this default? *PL recommendation:* yes; Josh owns submission package in Phase 7.
54. **Apple `.p8` key rotation owner.** 6-month rotation cadence; missing it silently locks Apple-signed-in players out. *PL recommendation:* Josh owns the runbook with a shared calendar reminder.
55. **Fever data-completeness monthly review owner + threshold.** Escalation threshold: partial-PII rate above 5% on rolling monthly window. *PL recommendation:* Josh compiles, Amanda escalates to Fever; first Monday each month.
56. **Invite-link signing-secret rotation owner.** Per-season rotation. *PL recommendation:* automated on "new season created" via API route; no ongoing owner.

### Must Answer During Phase 1

9. What automatic notifications should the app send?
10. What player info is required at registration?
11. Should the app support refunds?
12. Are there event formats beyond stroke play?
13. How does the playoff round work mechanically?
14. Can a player be in multiple leagues simultaneously?
15. What does the venue instruction sheet contain?

### Can Be Answered in Phase 2+

16. Long-term plan for puttersleague.com?
17. Social features (photos, chat)?
18. AMA/USPMGA/WAGT API availability?
19. Sponsor/partner branding requirements at launch?
20. Target event/venue for first live pilot?
21. How many venues targeted in year 1?
22. ~~If Fever handles promotion, how does their system hand off registrant data to the PL app?~~ — **Superseded by Q33-34 (Apr 4).** Data flow is now Fever → WeLevel CRM → PL, not Fever → PL direct.

---

## Partnerships & Integrations

### Fever
- **Status: NOT YET SIGNED (as of Apr 13) but "very likely."** Amanda is actively negotiating. She will use PL's contract considerations (full data export, direct contact rights, data retention on termination, no data resale) in negotiation. Josh to receive access to current draft contract.
- **Role (updated Apr 4):** Marketing, ticket sales, and payment processing. Sells league enrollments only (not individual nights, not tournaments). Leagues are ~1 month / 4 weeks. Fever competes in "things to do in [city]" search to attract users and convert them to ticket sales. PL league events will be in Fever's portfolio by market.
- **Company profile:** $1.8B valuation, 200+ cities globally, Goldman Sachs-backed. Ticketing, marketing, and event discovery platform with native iOS/Android apps.
- **Revenue split (clarified Apr 13):** Two-part fee: (1) Service fee on top of true ticket cost, baked into the ~$75 MSRP the player pays. True ticket cost: ~$65-70. (2) ~30% of true ticket cost (~$19.50-21 per player). PL net per player: ~$45-49.
- **Data flow (updated Apr 4):** Fever → WeLevel CRM → PL app (not direct Fever → PL as previously assumed). WeLevel is a middleware layer in the registration flow.
- **Integration need:** Fever has a Reporting API and AsyncAPI specs (including a "partners" service), suggesting webhook/event-driven data sharing is technically feasible. Also has a B2B partner portal and a separate Partners mobile app for ticket validation.
- **Dev approach:** Build Fever → WeLevel → PL data pipeline for Puttshack league registration. Build independent Stripe registration for tournaments. Two paths into one player database.
- **Open:** Signing timeline (deal "very likely" but not closed), refund ownership (Q25), custom field support for partner requests (Q23), full data payload spec (Q24), multi-ticket onboarding enrollment count passing (PL-023).

### WeLevel
- **Status: SIGNED (Apr 4).** Contract with "unlimited" services.
- **Role (updated Apr 4):** All social media, CRM, website hosting (puttersleague.com), AI agents (phone answering at 805-PUTT-OFF, lead generation, outbound calling). Expanded from previous understanding — WeLevel now owns top-of-funnel (awareness, leads, social, CRM) plus the public website.
- **Company profile:** AI-powered growth platform. Services include MarketingEdge PRO (inbound: voice receptionists, chatbots, nurture sequences), SalesEdge PRO (outbound: rapid lead response, database reactivation), and GrowthEdge (combined). Founded 2023, 10-50 employees.
- **Platform (discovered Apr 5):** Built on **LeadConnector** (white-label of **GoHighLevel/GHL**). This is significant — GHL has a well-documented REST API, webhooks, Zapier/Make integrations, and 1,282 marketplace apps. See `docs/WeLevel-Dashboard-Reference.md` for full dashboard audit.
- **Current state (Apr 5):** 44 contacts in CRM. Stripe connected. 5 automation workflows (WeLevel templates, not PL-customized). "Putters League" funnel (3 steps, created Feb 1). Social accounts connected but no scheduled posts. AI agents (Voice AI, Conversation AI) available but not configured. Reputation/reviews not set up. Reporting available but no data.
- **Integration options (updated Apr 5):** WeLevel → PL integration is solvable via multiple paths: (1) GHL webhooks (trigger on contact creation/update → push to Supabase), (2) GHL REST API (PL backend polls/pulls contact data), (3) Zapier/Make middleware (lightest option for pilot). Custom fields supported for league-specific data (enrollment count, group size, preferred partners).
- **Payment fallback (new Apr 5):** Stripe is already connected in WeLevel. If Fever's payment processing doesn't confirm, WeLevel can handle league enrollment payments directly — payment links, invoices, subscriptions, products, and coupons are all available. This means the pilot is not blocked even without Fever.
- **Existing funnel (new Apr 5):** The "Putters League" 3-step funnel could be extended to handle pilot registration: landing page → Stripe payment → group setup. This is a viable registration path without Fever.
- **GHL confirmed downstream-only:** Automated bounce/unsubscribe sync from GHL → Supabase included in MVP. GHL is never the system of record; Supabase is canonical.
- **Open:** Customizing automation workflows for league enrollment flow (post-purchase email, group setup link, pre-event reminders). AI agent configuration for 805-PUTT-OFF.

### LIV Golf / Australia
- LIV Golf investing millions in Australian mini golf association.
- Amanda in contact with the head of the Australian association (met at IAAPA).
- Potential international expansion path, not a near-term integration requirement.

### Puttshack
- **Role (updated Apr 13):** Operates on-premise league activity. Puttshack kiosk handles player check-in: displays player names, group assignments, courses, tee times, and distributes RFID balls. Amanda + Bryan handle PL-specific coordination on-site for MVP (not Puttshack staff).
- **Integration need (confirmed Apr 13):** PL sends league roster to Puttshack **via email** (verbally confirmed by Puttshack). Roster includes: player names, group assignments, courses, tee times. Two data pushes: (1) league roster after registration closes, (2) nightly details before each league night.
- **Existing on-site assets:** Physical signs with QR codes at test Puttshack location. QR codes generated via qr-code.ai, currently pointing to puttersleague.com.

### QR-code.ai
- **Current use:** Amanda and Bryan use qr-code.ai for QR scanning/promotion at the test Puttshack location. QR codes currently point to www.puttersleague.com.
- **Future:** May be replaced by QR codes generated within PL/WeLevel/Fever system, or may stay as a simple utility. Not urgent.

**Architecture note (updated Apr 4):** Data flow is more complex than previously documented. Fever sells league enrollments → player data flows to WeLevel CRM → WeLevel pushes to PL app backend (Supabase) → PL pushes registration list to Puttshack for venue operations → PL pushes leaderboard data to WeLevel for website display. Four integration points, not three: Fever → WeLevel (inbound), WeLevel → PL (inbound), PL → Puttshack (outbound, new), PL → WeLevel leaderboard sync (outbound). Tournaments remain PL-owned via Stripe (separate path). Walk-up registration at venue is a third registration path — system TBD. Primary user flow: user searches "things to do" → Fever listing → ticket purchase → WeLevel CRM → app onboarding → league play.

---

## Competitive Landscape

### Venue Competitors
No venue competitor has a third-party league platform. All want leagues but can't execute them.

| Venue | Locations | League Status |
|-------|-----------|---------------|
| Puttshack | 20 (targeting 200) | Wants leagues, can't execute. Primary PL partner. |
| PopStroke (Tiger Woods) | 19 (15+/yr planned) | Tried leagues; failed after 3 of 8 weeks. |
| Puttery (Rory McIlroy) | 7 (targeting 50) | No league capability. |
| Putter's World / Putting World | Franchise, smaller scale | No league capability. |
| Salty Turf | New entrant, franchise | No league capability. |

### Software Competitors
No existing product combines mini golf-specific scoring with a turnkey venue league platform.

- **PuttScores** — Venue scorecards. No leagues. $12–149/mo.
- **Squabbit** — Tournament scoring. Not mini golf-specific. No leagues. Free. **Retired — replaced by PL app (Apr 2).**
- **LeaguePals** — Bowling leagues. Closest structural parallel. ~$70/mo + fees.
- **Golf Genius** — Golf club leader. $3,500+/yr. Not mini golf.

### Competitor Apps
- **Topgolf** — Robust app (reservations, loyalty, stats). No league management.
- **PopStroke** — Scoring + drink ordering app. No leagues or cross-visit leaderboards.
- **Puttshack** — No consumer app. In-venue iPad kiosks only.

---

## Market Size (TAM/SAM/SOM)

| Metric | Venues | Players | Payment Volume | PL Revenue |
|--------|--------|---------|---------------|-----------|
| TAM | 3,000+ | 900K–1.8M | $36M+/yr | ~$2.5M/yr |
| SAM | 550–900 | 19K–31K | $7.4M/yr | ~$515K/yr |
| SOM (Year 1) | 5–15 | 200–600 | $50K–150K | $7K–50K/yr |
| SOM (Year 3) | 30–50 | 1,200–2,000 | $360K–600K | $25K–300K/yr |

---

## Development Phases

### Phase 1 — League MVP at Puttshack (14–18 weeks)
Player app with both scoring modes, partner verification (all scenarios), real-time leaderboard (per-night + per-league), Fever webhook for Puttshack league registration, Stripe for tournament registration, pairing engine (friend requests, groups of 2–4, tee time assignment), photo verification option, offline queueing, admin controls (in-app), push notifications, WeLevel leaderboard sync. PL manages all venues centrally. Pilot at a real Puttshack league night.

**MVP estimate (updated Apr 2):** 550–700 developer hours. $70K–$110K at solo-developer rates with AI tooling. Increase from original 450–600 estimate reflects: Fever webhook integration (was deferred), pairing engine with friend requests and tee times (more complex than random), two registration paths (Fever + Stripe), WeLevel leaderboard sync.

### Phase 2 — Admin Dashboard + Expanded Leaderboards (4–6 weeks)
Web admin dashboard, per-location and national leaderboards, advanced pairing logic, playoff management, sponsor/branding integration, multi-venue rollout tools and league templates.

### Phase 3 — Website Consolidation + Enhancements (Ongoing)
Migrate puttersleague.com to shared backend (coordination with Fever/WeLevel TBD), map-based discovery, player stats history, social features, AMA/USPMGA ranking integration.

---

## Deliverables Produced

| Document | File | Description |
|----------|------|-------------|
| Consolidated Requirements & Scope (V3) | `Putters League App - Consolidated Requirements & Scope.docx` | 23-page single source of truth. All requirements, decisions, data model, tech stack, phases, costs, competitive landscape, partnerships, open questions. |
| Interactive Wireframes | `Putters League App Wireframes.jsx` | 6-screen React prototype: event list, event detail, hole-by-hole scorecard, round-total scorecard, leaderboard, player profile. |
| Owner Meeting Transcript | `Putters League - Owner Meeting Transcript.md` | Full transcript from owner meeting with Amanda, Bryan, Josh, and Veronica. |
| Owner Meeting Guide | `Putters League - Owner Meeting Guide.docx` | Interview guide with question tables used during owner meeting. |
| Development Approach | `Development Approach - Solo Dev with AI Tooling.md` | Build plan for solo dev with Claude Code/Cowork. Block-by-block dependency order, daily workflow, risk mitigation. |
| Technical Architecture | `Technical Architecture.md` | Full technical architecture: system diagram, database schema, API routes, offline sync, auth, payments, leaderboard queries, partner verification, maps/analytics, access control, integration hooks, deployment pipeline. |

| System Flow Diagram | `Putters League - System Flow Diagram.html` | Interactive 3-tab HTML diagram: Puttshack league flow (Fever → registration → pairing → scoring → verification → leaderboard), tournament flow (PL-owned end-to-end), shared infrastructure (integration map, data architecture, open questions). Created Apr 2. |
| Interactive Prototype | `design-test/index.html` | Single-page HTML prototype combining all 4 app screens (Events, Leaderboard, Scorecard, Profile) with bottom tab navigation. Deployed to Vercel at `design-test-drab.vercel.app`. Created Apr 4. |
| Pilot MVP Build Scope | `docs/Pilot-MVP-Build-Scope.md` | 8-block build plan for Phase 0 pilot. 350-490 hours. Created Apr 2. |
| MVP Phased Approach | `docs/MVP-Phased-Approach.md` | Phasing strategy: Phase 0 (pilot), Phase 1 (post-pilot), Phase 2 (scale). Created Apr 2. |
| League Platform Model Assessment | `docs/League-Platform-Model-Assessment.md` | WATL/IATF analysis, AxeScores feature comparison, PL+Fever+WeLevel model proposal. Created Apr 4-5. |
| Pilot MVP Website Approach | `docs/Pilot-MVP-Website-Approach.md` | Website MVP recommendation: 255-362 hours, 7-9 weeks. Scope, tradeoffs, group setup flow, comparison to app MVP. Created Apr 4-5. |
| WeLevel Dashboard Reference | `docs/WeLevel-Dashboard-Reference.md` | Full audit of WeLevel/GoHighLevel dashboard: contacts, payments, automation, funnels, AI agents, integrations. Created Apr 5. |
| User & System Flow Diagrams | `Putters League - User & System Flows.html` | Interactive 6-tab HTML: Discovery & Registration, Pre-Event Setup, Day-Of at Puttshack, Scoring & Verification, Leaderboards & Results, Re-Engagement. SVG visual flowcharts + swim lane details. Open questions flagged. Created Apr 5. Deployed to Vercel at `flow-diagrams.vercel.app`. |
| Company Z Technology Plan | `01-planning/puttshack-mvp/Company-Z-Technology-Plan.md` | Full technology plan: simpler Google Sheets + Apps Script + Vercel architecture. Created Apr 6. |
| JS Input & Open Questions | `01-planning/puttshack-mvp/JS-Input-and-Open-Questions.md` | Josh's annotated executive summary with 12 inline questions and content revisions. Created Apr 7. |
| Proposed Answers | `01-planning/puttshack-mvp/Proposed-Answers-to-Open-Questions.md` | Research-backed proposals for all 12 questions + key content changes. Created Apr 7. |
| Player Experience Page | `01-planning/puttshack-mvp/artifacts/player-experience.html` | Shareable HTML walkthrough of the player journey. 4 phases, 18 expandable steps. PL design system. Created Apr 7. |
| How It Works Page | `01-planning/puttshack-mvp/artifacts/how-it-works.html` | Shareable HTML overview of tech stack, costs, and roadmap. Created Apr 7. |
| Owner Questions Email | `01-planning/puttshack-mvp/artifacts/owner-questions-email.md` | 10-question email draft for Amanda & Bryan. Reply-inline format. Created Apr 7. |
| Technical Notes (Player Experience) | `01-planning/puttshack-mvp/artifacts/player-experience_technical-notes.md` | Technical companion: touchpoints, score flow, check-in flow, pairing algorithm. For Josh & Veronica. Created Apr 7. |
| Technical Notes (How It Works) | `01-planning/puttshack-mvp/artifacts/how-it-works_technical-notes.md` | Technical companion: architecture, data model, integrations, Fever limitations, workflows, costs, data ownership. For Josh & Veronica. Created Apr 7. |
| Scope Tracker | `01-planning/puttshack-mvp/scope-tracker.html` | Interactive HTML with 76 items across 11 categories. Filterable by Status/Phase/Owner. PL design system. Source of truth for plan. Created Apr 7, updated Apr 8. |
| Amanda & Bryan Update | `01-planning/puttshack-mvp/comms/amanda-bryan-update.md` | Non-technical email to owners with 4 blocking questions. Created Apr 7, updated Apr 8. |
| Veronica Technical Brief (v1) | `01-planning/puttshack-mvp/comms/veronica-technical-update.md` | Original technical companion email with scope tracker link and review asks. Created Apr 7. |
| Veronica Technical Brief (v2 detailed) | `01-planning/puttshack-mvp/comms/veronica-technical-brief.md` | Self-contained ~400-line technical brief. Full plan without external file references. Created Apr 8. |
| Veronica Technical Brief (v2 succinct) | `01-planning/puttshack-mvp/comms/veronica-technical-brief-v2.md` | Condensed ~80-line version of the self-contained brief. Created Apr 8. |
| Veronica Technical Brief (final) | `01-planning/puttshack-mvp/comms/veronica-technical-brief-final.md` | Josh's revised and approved version. Ready to send. Created Apr 8. |
| v2 Flow Diagram | `01-planning/puttshack-mvp/flow-diagram.html` | Interactive 6-tab flow diagram for v2 architecture (Google Sheets + Apps Script + Vercel). Dark theme, SVG flows, swim lanes, PL-XXX IDs. Created Apr 8. |

**Historical documents (superseded by V3):**
- `Putters League App Scope Summary.docx` — Original scope summary (V1/V1.1)
- `Putters League App - Consolidated Requirements.docx` — Previous requirements (V2)
- `Putter's League App.docx` — Original owner brief

---

## Constraints

- Budget-conscious organization
- Solo developer with AI tooling (Claude)
- Mac + Xcode Simulator + Vercel preferred environment
- Offline support required (venues have spotty connectivity)
- Apple Sign-In mandatory for iOS App Store
- Stripe required for payments (avoids Apple/Google 30% cut on real-world event fees)
- Must pilot at a real Puttshack league night before wider rollout
- ~~Squabbit replacement status is an assumption (not confirmed)~~ — **Confirmed retired (Apr 2)**
- ~~Fever and WeLevel partnerships are fluid — architecture must not depend on either~~ — **Partially confirmed (Apr 4-5).** WeLevel signed. Fever NOT yet signed. Architecture should not hard-depend on Fever for pilot — WeLevel's Stripe connection provides a fallback registration path.
- ~~**On-site admin for pilot is essential but unconfirmed (Apr 10).**~~ — **Resolved (Apr 12, sourcing confirmed Apr 13).** Amanda + Bryan will attend all MVP league nights as on-site coordinators. MyPanda/Puttshack staff deferred to post-MVP. Volunteer model Phase 2. No hire for remote admin — founders handle remote admin tasks, which constrains admin tooling to be non-technical and founder-operable.

---

## Session History

1. **Initial requirements gathering (Jan 2026, Sessions 1–2)** — Created consolidated requirements (V1 → V2 → V3), wireframes, technical architecture, development approach doc, competitive landscape, and market sizing. Conducted owner meeting with Amanda, Bryan, Josh, and Veronica. Established all core decisions around scoring modes, partner verification, leaderboard tiers, divisions, and Puttshack-specific flows. Sent score entry options and partner verification scenarios to owners for review. Files created: all deliverables listed in the Deliverables table.

2. **Owner meeting follow-up & proposals (Feb 18, 2026, Session 3)** — Documented Puttshack-specific scoring (RFID, points system, Supertubes), event staff role, venue signage. Proposed three score entry options and five partner verification scenarios to owners. Documented Fever quote status and WeLevel relationship. Files changed: `docs/PROJECT-NOTES.md` (updated), `memory/glossary.md` (created).

3. **Owner answers received & architecture shift (Apr 2, 2026, Session 4)** — Received and processed owner answers to all 7 blocking questions. (1) **Score entry confirmed:** Option A (player self-reports) with partner verification. Photo verification retained as optional. Puttshack kiosk person confirmed on-site. (2) **Partner verification rules confirmed** as proposed — all five scenarios (happy path, 30-min timeout, dispute, unavailable, admin override). (3) **Pairings — major new detail:** Same partners persist across rounds. Groups of 2–4. Paired ahead of time with tee times. Players can choose partners at registration. Puttshack groups ignored. This creates a new feature: partner request flow. (4) **Fever confirmed — biggest architecture shift.** Fever handles all Puttshack league registration and payment. Tournaments remain PL-owned via Stripe. This creates a two-path registration architecture (was single path). Bryan clarified: "Fever will handle all of the leagues/Puttshack. Tournaments we are still going to handle registration on our own." (5) **WeLevel confirmed staying.** Hosts website. Needs leaderboard data integration from PL app. (6) **No historical database.** Clean start confirmed. (7) **Squabbit retired.** No longer an assumption. (8) **Created system flow diagram** — interactive 3-tab HTML showing Puttshack league flow, tournament flow, and shared infrastructure with integration map. (9) **Updated Phase 1 estimate** from 450–600 hours to 550–700 hours reflecting Fever integration, pairing engine complexity, and two registration paths. (10) **Identified follow-up questions** sent to owners: Fever data fields/custom fields, refund ownership, revenue split, WeLevel data format, tournament payment methods, group friend requests. (11) **Discussed Claude usage costs** for building the app — estimated $200–700 in extra usage on Max 5x plan, or $0–200 on Max 20x, over the ~16-week build. Files changed: `docs/PROJECT-NOTES.md` (major update), `memory/glossary.md` (updated), `Putters League - System Flow Diagram.html` (new).

4b. **Prototype build & deploy for owner meeting (Apr 4, 2026, Session 5)** — Built and deployed an interactive app prototype for tonight's owner meeting. (1) **Explored existing assets:** Found 4 standalone HTML screen mockups in `design-test/` (events, leaderboard, scorecard, profile) from Session 3-era design work. Each was a separate page with its own CSS, fonts, and bottom nav linking to the other pages via `href`. Also found `Putters League App Wireframes.jsx` (React prototype) and `stitch_scorecard/code.html` (Tailwind-based leaderboard mockup). The `design-test/` screens were the most polished and consistent — all shared identical CSS variables, Material Symbols icons, Plus Jakarta Sans + Manrope fonts, and 430px max-width mobile layout. (2) **Merged all 4 screens into a single-page prototype** at `design-test/index.html`. Extracted body content from each screen into `<div class="screen">` sections. Unified all CSS into one `<style>` block (no conflicts — screen-specific class names were already unique). Added JavaScript tab switching: `switchTab()` function toggles `.active` class on screens and nav items, scrolls to top on switch. Single shared status bar and bottom nav. Added cross-navigation: "Full Board" link on Scorecard navigates to Leaderboard, back arrow on Scorecard navigates to Events. Renamed `.league-venue` to `.league-venue-label` and `.settings-label` to `.settings-label-text` to avoid CSS selector collisions with other screens. Added `fadeIn` animation on screen switch. (3) **Added PWA meta tags** for native-like feel: `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `mobile-web-app-capable`. (4) **Deployed to Vercel** via CLI (`vercel --prod`). Live at `design-test-drab.vercel.app`. Static site, no framework detected, no build step needed. Vercel project linked as `joshs-projects-811658fe/design-test`. (5) **Reviewed Pilot MVP build scope** with Josh in context of the owner meeting. Key findings: Phase 0 is 350-490 hours across 8 blocks over 10-12 weeks. Scoring engine (Block 3) is the riskiest block at 80-110 hours. Stack is entirely managed services. Scope cuts are well-documented. Biggest risk is partner dependencies (Fever data spec, pilot date at Puttshack). (6) **Drafted owner framing language:** "Design prototype — shows exactly how the app will look and feel, running on sample data. Nothing connected to real services yet. Like an architect's 3D walkthrough before construction starts." Files created: `design-test/index.html` (new, ~2000 lines). Files changed: `docs/PROJECT-NOTES.md` (updated). **Status:** Prototype live and ready for tonight's meeting. No development work started.

5. **Post-owner-meeting debrief, MVP reassessment & flow diagrams (Apr 4-5, 2026, Session 6)** — Processed meeting notes from owner meeting with Amanda and Bryan. Major session with significant architectural and strategic updates.

   **(1) Partnership status changes:**
   - **Fever: NOT YET SIGNED.** Previously reported as confirmed. Role clarified: marketing, ticket sales, and payment processing (TBC). Sells league enrollments only (~1 month / 4 weeks), not individual nights or tournaments. Fever is a $1.8B platform (Goldman Sachs-backed, 200+ cities). Has Reporting API and AsyncAPI specs (including "partners" service), B2B partner portal, and Partners mobile app.
   - **WeLevel: SIGNED** with "unlimited" services. Role expanded to: all social media, CRM, website hosting, AI agents. Platform discovered to be GoHighLevel/LeadConnector — well-documented REST API, webhooks, Zapier/Make, 1,282 marketplace apps. Stripe already connected. 44 contacts in CRM. 5 automation workflows (templates). "Putters League" funnel (3 steps) exists.
   - **Puttshack: operates on-premise league activity.** Not just providing space — staff manages league night operations. PL must push registration roster to Puttshack (format TBD).

   **(2) Data flow rewrite:** Previously Fever → PL (direct webhook). Now: Fever → WeLevel CRM → PL backend → Puttshack. Four integration points, not three. Primary user flow: user searches "things to do" → Fever listing → ticket purchase → WeLevel CRM → app/website onboarding → league play.

   **(3) Fever role in context:** Fever sells league enrollments only (not single nights). A league is ~4 weeks / $75 per player. Fever competes in "things to do in [city]" search to attract users. PL events will be in Fever's portfolio by market. Revenue split TBD (~30%).

   **(4) Critical unsolved problems identified:**
   - **Unknown user registration:** When a buyer purchases 2-4 league enrollments, only the buyer is known. The other 1-3 people are unknown to every system. No system currently solves this.
   - **Partner selection:** Amanda emphasized players being able to select playing partners. The flow spans multiple systems and has many unresolved details (which system, when, how).
   - **Walk-up registration:** Players can register day-of at the venue. TBD which system handles this. QR codes (via qr-code.ai) already exist at test Puttshack, pointing to puttersleague.com.
   - **PL → Puttshack roster delivery:** Format TBD (API, email, PDF, dashboard).

   **(5) Axe throwing league research:** Researched WATL (150+ venues) and IATF (60-100 venues) as structural analogs. Key finding: both organizations' critical weakness is demand generation — venues must fill lanes themselves. PL's model (Fever for demand, WeLevel for retention, Puttshack for operations) is structurally superior because it addresses this gap. AxeScores app (IATF, retired Mar 2025) analyzed for feature comparison. CRS player rating system recommended for PL Phase 2.

   **(6) MVP reassessment — website over app for pilot:** Previous Phase 0 scope (350-490 hours, React Native app) reassessed. Recommended **website MVP** (Next.js + Vercel): 255-362 hours, 7-9 weeks. Key advantages: zero Fever dependency, QR → browser (no app download), solves multi-ticket onboarding by default, known tech stack, instant iteration. Tradeoffs: push notifications unreliable on iOS (fallback: SMS/email via WeLevel), offline less robust. Path: website for pilot → native app for scale → website stays as public leaderboard/admin dashboard.

   **(7) WeLevel dashboard audit:** Reviewed 15 screenshots of WeLevel dashboard. Key findings: GoHighLevel backend with well-documented API, Stripe already connected (payment fallback without Fever), existing PL funnel could handle pilot registration, AI agents available but not configured for 805-PUTT-OFF.

   **(8) User & System Flow diagrams created:** Interactive 6-tab HTML file matching Session 4's design language. Tabs: Discovery & Registration, Pre-Event Setup, Day-Of at Puttshack, Scoring & Verification, Leaderboards & Results, Re-Engagement. Each tab has SVG visual flowchart (rounded start/end, color-coded action boxes, diamond decisions, red dashed TBD boxes) plus detailed swim lane steps. Systems color-coded: green (Player), orange (Fever), purple (WeLevel), pink/magenta (PL), cyan (Puttshack), red (TBD). Open questions flagged inline. Multiple rounds of visual refinement based on Josh's screenshot feedback.

   **(9) New open questions (Q30-43)** added covering: Fever signing timeline, payment processing, data flow specifics, system of record, multi-ticket onboarding, walk-up registration, QR code destination, Puttshack operations scope, player rating system.

   **(10) Other details:** qr-code.ai is the current QR code tool at test Puttshack (points to puttersleague.com). Putters League LLC registered at 3187 Andrews Court, Atlanta, 30305. Business email: bryanworldwide@gmail.com, phone: +1 404-587-4865.

   **Files created:** `docs/League-Platform-Model-Assessment.md`, `docs/Pilot-MVP-Website-Approach.md`, `docs/WeLevel-Dashboard-Reference.md`, `Putters League - User & System Flows.html`. **Files changed:** `docs/PROJECT-NOTES.md` (major update), `memory/glossary.md` (needs update). **Screenshots stored:** `WeLevel Dashboard Screens/` (15 screenshots).

---

## Planned Future Sessions

7. **Session 7: Company Z plan integration, folder reorganization, owner communication artifacts (Apr 7, 2026)** — Major organizational and communication session. Two parallel tracks: (1) project folder restructuring and (2) creation of shareable artifacts for owner alignment on the Company Z technology plan.

   **(1) Folder reorganization:** Moved `~/Documents/Company Z Plan/` contents into the putters-league project. Reorganized the entire putters-league folder from a flat file dump into a structured hierarchy:
   - `01-planning/v1-original/` — 7 files, original planning docs (Consolidated Requirements, Technical Architecture, etc.)
   - `01-planning/puttshack-mvp/` — New Company Z technology plan (simpler architecture: Google Sheets + Apps Script + Vercel instead of React Native + Supabase)
   - `02-owner-meetings/` — 3 files (meeting guide, transcript, decision points)
   - `03-design/` — All design artifacts consolidated (wireframes/, flows/, design-test/, UI-UX-Pro-Max-Test/, stitch_scorecard/)
   - Existing folders (diagrams/, docs/, memory/, public/, WeLevel Dashboard Screens/) kept in place.

   **(2) Company Z plan review:** Read Josh's annotated version of the Executive Summary (`JS input and open questions - PUTTERS LEAGUE.docx`). Converted to markdown. Identified 12 inline questions Josh added and all content differences from the original. Key changes Josh made: reframed self-organization as a question (not assertion), raised Fever commission estimate from 10-20% to 20-30%, added GHL's $1,500/mo as real operating cost, dropped Puttshack screen name from registration, questioned score confirmation mechanics, flagged MyPanda as admin ops option.

   **(3) Proposed answers to all 12 questions:** Created `Proposed-Answers-to-Open-Questions.md` with research-backed proposals. Key recommendations: route all purchases through Fever for MVP (add Stripe Phase 2), welcome email timing realistically 24h (not 1h) due to manual CSV import, check-in via SMS link to mobile web page, score confirmation via SMS with 30-min auto-accept, VA service at $60-100/mo for admin ops, minimum 16 players / 4-week season.

   **(4) Owner communication artifacts designed and built:** Brainstorming session to design low-density artifacts for Amanda, Bryan, and Veronica. Three audiences: non-technical owners (Amanda, Bryan) get visual HTML pages and email; technical team (Josh, Veronica) gets HTML pages plus technical companion files.

   Artifacts created in `01-planning/puttshack-mvp/artifacts/`:
   - `player-experience.html` (30K) — Hybrid vertical timeline, 4 color-coded phases, 18 expandable steps with mock email/SMS previews. PL design system (Plus Jakarta Sans, Manrope, M3 green/gold palette).
   - `how-it-works.html` (16K) — Layered stack diagram (What Players See / The Engine / The Services), have-vs-build comparison, monthly cost table ($1,920-2,205/mo), 3-phase roadmap.
   - `owner-questions-email.md` (4.3K) — 10 questions in 2 sections (6 block build, 4 block launch). Reply-inline format for Gmail.
   - `player-experience_technical-notes.md` (7.6K) — 14-touchpoint communication table, score confirmation flow, check-in flow, partner pairing algorithm, key assumptions.
   - `how-it-works_technical-notes.md` (9.1K) — System architecture, 9-sheet data model, integration points, Fever API limitations, 11 We Level workflows, build estimates, Puttshack date confirmation process, data ownership analysis.

   **(5) Corrections applied across all artifacts:**
   - "GHL" → "We Level" (~45 replacements across all 5 files)
   - "season pass" → "league pass" (Fever has flexible ticketing: bundles, multi-session, timed entry, open-date vouchers — not just season passes)
   - Added puttersleague.com as We Level-hosted website throughout
   - Added Puttshack date confirmation as new owner question (#5) and new technical notes section — dates must be confirmed with Puttshack before tickets go on sale on Fever

   **(6) Fever ticketing research:** Fetched business.feverup.com/event-creation-sell-tickets/. Fever supports: general admission, VIP/tier tickets, bundled packages, time-slot/timed entry, day tickets, open-date vouchers, reserved/open seating, dynamic pricing, promotions, multi-session auto-release. Much more flexible than "season pass" assumption. Commission not publicly disclosed (estimated 20-30%).

   **Design spec:** `docs/superpowers/specs/2026-04-07-owner-communication-artifacts-design.md`
   **Implementation plan:** `docs/superpowers/plans/2026-04-07-owner-communication-artifacts.md`

   **Files created:** `01-planning/puttshack-mvp/JS-Input-and-Open-Questions.md`, `01-planning/puttshack-mvp/Proposed-Answers-to-Open-Questions.md`, all 5 artifacts listed above, design spec, implementation plan.
   **Files moved:** ~20 loose files reorganized into `01-planning/`, `02-owner-meetings/`, `03-design/` subfolders.

8. **Scope tracker refinements, flow diagram & Veronica technical brief (Apr 8, 2026, Session 8)** — Continuation session focused on three tracks: fixing the v2 flow diagram, iterating the Veronica technical brief through multiple versions to Josh's satisfaction, and researching GoHighLevel Communities for league social features.

   **(1) Flow diagram bug fix:** The `flow-diagram.html` created in late Session 7 had a JavaScript bug — only the first tab (Discovery & Purchase) rendered content. Root cause: element IDs were `tab-tab1` through `tab-tab6` but `switchTab()` was calling `getElementById('tab1')` (missing the `tab-` prefix). Also relied on implicit `event` object instead of passing button reference. Fixed both issues: updated `switchTab(tabId)` → `switchTab(tabId, btn)`, corrected ID lookup to `'tab-' + tabId`, and updated all 6 `onclick` handlers to pass `this`. All 6 tabs now functional.

   **(2) Veronica technical brief — 4 iterations:**
   - **v1 (veronica-technical-brief.md):** ~400-line self-contained document covering approach, player experience, tech stack, data architecture, venue ops model, status breakdown, Phase 2+ roadmap, and 4 review asks. No references to external files like scope tracker.
   - **v2 succinct (veronica-technical-brief-v2.md):** Cut to ~80 lines. Same structure, same hierarchy — dropped Phase 2+ roadmap and detailed data ownership tables.
   - **Josh's revision:** Josh rewrote the email in his own voice. Reviewed for accuracy — flagged 6 items: auto-accept timing (photo upload vs. score submission), cumulative scoring across sessions vs. rounds, rank-balancing certainty, check-in timing specificity, course assignment confirmation, and missing multi-ticket onboarding problem.
   - **Final (veronica-technical-brief-final.md):** Josh's second revision incorporating all feedback. Verified accurate. Added framing line ("This is how I think the MVP approach we discussed with them last week can be built, pending some questions") and restructured blocking items with stronger Puttshack framing (insurance entity, success definition, roster as "receipts" of attendance driven to venue). Multi-ticket onboarding added to Open Questions. Ready to send.

   **(3) GoHighLevel Communities research:** Josh asked whether WeLevel can support a league community (forum/chat board). Web research confirmed GHL has a built-in Communities feature: branded discussion groups with posts/comments, 1-on-1 private messaging, media sharing, Go Live video/audio broadcasts, custom domain/branding, unlimited communities and members. Key limitation: no real-time group chat (most-requested feature, 500+ votes, not yet shipped). Players must create a GHL login, which adds friction. Recommendation: test GHL Community but have WhatsApp group as Season 1 fallback for lower friction. This aligns with existing scope item PL-063.

   **(4) Scope changes carried forward from late Session 7 (pre-compaction):** Multiple scope edits were applied to the scope tracker and propagated to all downstream files during Session 7's second half: PL-013 reduced from 4 to 3 Fever contract requirements, PL-010 removed "300M+ monthly interactions" claim, PL-014 welcome email timing changed to TBD, PL-035/PL-091 season length changed from "6 weeks" to "N weeks (TBD)", PL-086 upgraded to Blocked with expanded scope for admin operator decision, all "PL Founders" ownership changed to "Amanda + Bryan" (25 instances), all "VA/Admin" ownership changed to "TBD (see PL-086)" (3 instances), MyPanda reframed throughout as on-site staffing service (not virtual assistant). Scope sync convention established: scope tracker is source of truth, all changes grep'd and propagated to downstream files.

   **Files created:** `01-planning/puttshack-mvp/comms/veronica-technical-brief.md`, `01-planning/puttshack-mvp/comms/veronica-technical-brief-v2.md`, `01-planning/puttshack-mvp/comms/veronica-technical-brief-final.md`.
   **Files changed:** `01-planning/puttshack-mvp/flow-diagram.html` (bug fix), `docs/PROJECT-NOTES.md` (updated).
   **Status:** Veronica technical brief finalized and ready to send. Flow diagram functional. All scope tracker changes from Session 7 propagated to downstream files.

9. **Veronica Q&A processing (Apr 10, 2026, Session 9)** — Worked through all 18 of Veronica's inline questions and comments on the technical brief. Created `veronica-qa.md` as a structured Q&A tracker. All questions answered and logged.

   **(1) Terminology settled:** League = venue-specific program. Season = time-bounded run of a League. Glossary updated.

   **(2) Registration path confirmed:** Fever is the registration and payment platform for MVP, white-label branded as PL. PL website routes to Fever URL. No separate PL checkout.

   **(3) Multi-ticket clarified:** Fever sells passes but does not create League registrations. One/one = purchase is registration. One/multi = buyer receives post-purchase invite link to onboard group members. Requires Fever to pass enrollment count per buyer (PL-023).

   **(4) Tech stack migration path documented:** Google Sheets + Apps Script is MVP. Sheets → Supabase when 2+ concurrent venues or real-time leaderboard demands. Apps Script → Next.js API routes bundled with that migration. Native iOS/Android added when 3+ venues + 150–200+ active players with proven retention.

   **(5) User/system flow summarized:** Fever purchase → Fever Partners API → Sheets → Apps Script creates WeLevel contact → WeLevel email sequence → GHL profile form → admin assigns pairings → WeLevel SMS → Vercel check-in/scoring → Vercel leaderboard.

   **(6) Primary identifier:** Email = primary (from Fever). Mobile = required secondary (captured at onboarding). OAuth flag noted.

   **(7) Pairing rules:** Partner-requested pairs locked for season. Solo players re-paired each session. Manual via Vercel admin pages for MVP.

   **(8) Puttshack check-in:** Two separate processes — PL SMS + Puttshack front desk name check. Roster sent by PL to Puttshack in advance. To be confirmed with Puttshack.

   **(9) On-site admin is essential for pilot:** Not optional. Required for Puttshack check-in, multi-ticket edge cases, first impressions, real-time disputes. Options: Puttshack-assigned staff or MyPanda.

   **(10) Business model must be formalized before build:** Pre-league signup test (Fever listing + Google Sheet) validates demand before any technology is built.

   **(11) Leaderboard sync resolved:** iframe embed on puttersleague.com. No data sync. PL-052 updated to Decided.

   **(12) Walk-up registration:** QR codes at venue. PL-024, PL-025 still open for final destination.

   **Files created:** `01-planning/puttshack-mvp/comms/veronica-qa.md`.
   **Files changed:** `memory/glossary.md` (League/Season definitions), `docs/PROJECT-NOTES.md` (11 new agreed decisions, session history), `01-planning/puttshack-mvp/scope-tracker.html` (PL-052 → Decided).

10. **Session 10: Adversarial architecture review & risk mitigation plan (Apr 10, 2026)** — Full adversarial review of the v2 Company Z technology plan. Challenged all 8 stated assumptions. Identified hidden complexity in Apps Script as API backend, self-organization model, and the Fever dependency.

   **(1) Adversarial review conducted.** Systematic challenge of the plan's assumptions: self-organization transferability from Scoreholio, Apps Script reliability under load, Google Sheets as canonical database, photo evidence for score disputes, Puttshack open access without written agreement, Fever deal closure. Each assumption analyzed with specific failure modes and consequences.

   **(2) Top 5 Risks identified**, ordered by likelihood of killing the pilot:
   - **Risk 1: No one can operate the system on Day 1.** Admin gap is a current blocker, not a future problem.
   - **Risk 2: Apps Script as API backend fails under real league-night load.** Cold starts, concurrency limits, no safe concurrent writes.
   - **Risk 3: Self-organization breaks down without environmental control.** Commercial venue is fundamentally different from cornhole.
   - **Risk 4: Puttshack capacity conflict with no written agreement.** Verbal "open access" has no enforcement mechanism.
   - **Risk 5: Fever deal doesn't close or doesn't support the league model.** Contract not signed, fallback viable but loses discovery channel.

   **(3) Risk Mitigation Plan created** (`01-planning/puttshack-mvp/Risk-Mitigation-Plan.md`). Detailed mitigation strategies for each risk with acceptance criteria and a 6-week implementation countdown sequence. Key architectural recommendation: decouple player-facing score submission from Apps Script by using Vercel KV as the fast layer, with Apps Script pulling in batch every 2 minutes.

   **(4) Constraint confirmed: no remote admin hire.** Josh clarified that hiring a remote admin operator is not an option. Founders (Amanda/Bryan) handle all remote admin tasks. On-site coordinator options: Puttshack employee (must be formally requested) or MyPanda assistant (hourly via friendly partner business). This constraint means admin tooling must be "founder-proof" — every task completable in <15 min by a non-technical person following a runbook.

   **(5) On-site admin retagged as BLOCKING.** Josh corrected that Session 9 did NOT confirm Puttshack providing on-site staff — it only identified on-site admin as essential and listed options. Updates propagated across multiple files:
   - PROJECT-NOTES.md: "Puttshack event staff" decision clarified (standard event staffing, not PL-specific coordination). "On-site admin (pilot)" decision retagged as **BLOCKING — UNRESOLVED**. New Q44 added as blocking open question. Puttshack partnership section clarified. New constraint added.
   - Risk-Mitigation-Plan.md: Risk 1 status changed to BLOCKING. Problem statement split into two gaps (on-site coordinator unconfirmed + remote admin founders-only). Risk 1E rewritten to frame as a request to make, not a confirmation received. Risk 4 updated to bundle staffing ask into Puttshack venue agreement. Implementation sequence updated with blocking checkpoints.

   **(6) Deferred items:** The originally planned Session 10 work (Veronica reply, owner response processing, Fever partner call prep) was not done — session pivoted to the adversarial review. This work moves to Session 11.

   **Files created:** `01-planning/puttshack-mvp/Risk-Mitigation-Plan.md` (new).
   **Files changed:** `docs/PROJECT-NOTES.md` (6 edits: header, agreed decisions x2, open questions, partnership section, constraints).

11. **Session 11: MVP overview creation, founder-ready deliverables & folder reorganization (Apr 11, 2026)** — Josh came in feeling lost in the project. Session focused on orientation, creating shareable executive artifacts, and cleaning up the file structure to make current documents findable.

   **(1) Full project orientation.** Read all key puttshack-mvp documents (PROJECT-NOTES, glossary, Executive Summary, Technology Plan, Product Summary, JS Input doc) and synthesized a plain-language overview of the current plan for Josh: what's being built, the v2 tech stack shift, the three systems working together (Sheets, Vercel, WeLevel), player experience flow, current status (pre-development, two blockers: Fever contract and on-site coordinator), and the build/migration path.

   **(2) PLPS-MVP-Overview.html created.** Built a shareable HTML document for the founders with two sections: executive summary (what we're building, how it works, blocking decisions required) and user/system flow diagrams across 5 phases (Registration, Before League Night, League Night, After League Night, Season End). Each flow step shows what the player does on the left and what the system does on the right. Initially included stat cards ($75, $7,500/mo, <4 weeks, $0) and a tech stack section; Josh requested these removed. Color scheme changed from green/cream to navy/blue/white for better readability.

   **(3) PLPS-MVP-Overview.docx created.** Generated a Word doc version of the same content for Google Docs upload. Used docx-js with proper table formatting for the flow diagrams, navy/blue/amber color scheme, header/footer with page numbers. Passed validation.

   **(4) Copy edits applied from Josh's review.** Josh exported the overview to markdown, made edits, and uploaded as `MVP Overview - JS edit 04.11.26.md`. Changes applied to the HTML: "Executive Summary" → "Summary", "How It Works (30-second version)" → "How It Works", removed tech-specific references throughout (Apps Script, Vercel, Vercel KV, Google Sheets → generic terms like "database", "server", "standings engine"), shortened blocker descriptions, softened "must" → "should" for on-site coordinator, replaced "$75 season pass" with "$? season pass for N weeks?", and preserved Josh's open question markers ("seaso?", "course number(?)", "instan(?)t"). The docx was NOT regenerated with these changes.

   **(5) Adversarial review gap identified.** Josh asked whether the overview includes insights from Session 10's adversarial review. Analysis: the overview reflects the 5 blocking items (Risks 1, 4, 5) and some architectural mitigations (buffered scores, batch verification, no-show protocol), but is missing key insights: admin runbook-as-spec approach (Risk 1), self-organization mitigation plan with measurable success/fail metrics (Risk 3), Puttshack backup venue identification (Risk 4), Fever decision deadline and parallel fallback build (Risk 5), and the 6-week implementation sequence. Decision deferred on whether to add these to the overview or create a separate operational brief.

   **(6) puttshack-mvp folder reorganized.** Josh requested the folder be easier to navigate. Moved 10 files to `_archive/` subfolder (superseded .docx versions, working drafts, input files). Renamed files for clarity: `Company-Z-Technology-Plan.md` → `Technology-Plan.md`, `Product Summary and Flows 04.11.26.md` → `Product-Summary.md`, `Proposed-Answers-to-Open-Questions.md` → `Open-Questions-Proposed-Answers.md`, `flow-diagram.html` → `System-Flow-Diagram.html`. Labeled Veronica briefs as v1 and current. Created `README.md` index with three sections: "Start Here" (3 primary docs), Planning + Architecture (6 reference docs), and subfolder guides (artifacts, comms, diagrams, _archive). Folder went from 16 top-level files to 9 + README.

   **Files created:** `01-planning/puttshack-mvp/PLPS-MVP-Overview.html` (new), `01-planning/puttshack-mvp/PLPS-MVP-Overview.docx` (new, not updated with JS edits), `01-planning/puttshack-mvp/README.md` (new).
   **Files changed:** `01-planning/puttshack-mvp/PLPS-MVP-Overview.html` (multiple edits: removed stat cards and tech stack section, color scheme update, JS copy edits applied). Multiple files renamed (see item 6). 10 files moved to `01-planning/puttshack-mvp/_archive/`.
   **Deferred:** (a) Regenerating the .docx to match JS copy edits. (b) Decision on whether to add adversarial review insights to the overview or create a separate operational brief. (c) The previously planned Session 11 work (Veronica reply, owner response processing, Fever partner call prep) was not done — moves forward again.

11b. **Session 11b: Artifacts audit, Technology Plan consolidation & final folder cleanup (Apr 12, 2026)** — Continuation of Session 11's folder reorganization. Audited the `artifacts/` subfolder, consolidated unique technical content into Technology-Plan.md, and archived all remaining superseded files.

   **(1) Artifacts folder audit.** Josh shared a screenshot of the artifacts folder (5 files). Assessed each against current documents: `how-it-works.html`, `player-experience.html`, `user-flow-tech-stack.html`, and `player-experience_technical-notes.md` were all superseded by the new `PLPS-MVP-Overview.html`. Only `how-it-works_technical-notes.md` contained unique detail not captured elsewhere.

   **(2) Moved 4 superseded artifact files to `_archive/`:** `how-it-works.html`, `player-experience.html`, `user-flow-tech-stack.html`, `player-experience_technical-notes.md`.

   **(3) Delta analysis: how-it-works_technical-notes.md vs. Technology-Plan.md.** Read both files in full. Found ~60% duplication (system architecture, data model, WeLevel workflow list, data ownership). Three sections contained unique content: (a) Integration Points table — 5-row system-to-system connection map with auth details per system, (b) per-component effort estimates — granular time estimates per build/configure item (not in Tech Plan's §7 or §8), (c) Puttshack Date Confirmation Process — 4-step required sequence for confirming league dates before ticket sales, 3 contingency scenarios, and build implications including hard Fever listing dependency. Two additional unique data points in the Fever section: commission correction to 20-30% (vs. 10-20% still shown in Tech Plan) and "no webhooks / no programmatic event creation" constraints (already noted in Tech Plan's partnership table but not the cost sections).

   **(4) Merged all unique content into Technology-Plan.md:**
   - Integration Points table + Authentication by System subsection → added as §2 subsections after Data Flow diagram
   - Per-component effort estimates → added as new "Effort Estimate" column in §7 Build vs. Buy table, plus total build estimate line ("< 4 weeks part-time")
   - Puttshack Date Confirmation Process → added as subsection under §4E Session Scheduling (required sequence, what-if scenarios, build implications)
   - Fever commission corrected from 10-20% to 20-30% in §9 Technology Stack table and §12 Skeptical Investor section (these were the last two places with the outdated figure; Executive Summary, scope tracker, and other docs already had 20-30%)

   **(5) Archived how-it-works_technical-notes.md** to `_archive/`. The `artifacts/` folder is now empty.

   **(6) Updated README.md:** Removed entire `artifacts/` subfolder section (all 5 files archived). Updated last-updated date to April 12.

   **(7) Verified merge.** Spot-checked all three inserted sections and the commission correction in Technology-Plan.md. All content landed correctly with proper positioning.

   **Files changed:** `01-planning/puttshack-mvp/Technology-Plan.md` (4 insertions: Integration Points table, Authentication subsection, effort column in §7, Puttshack Date Confirmation subsection under §4E; 2 corrections: Fever commission 10-20% → 20-30% in §9 and §12). `01-planning/puttshack-mvp/README.md` (removed artifacts section, updated date).
   **Files moved to `_archive/`:** `how-it-works.html`, `player-experience.html`, `user-flow-tech-stack.html`, `player-experience_technical-notes.md`, `how-it-works_technical-notes.md` (5 files).
   **Status:** Technology-Plan.md is now the single authoritative technical reference. No orphaned companion docs. The `artifacts/` folder is empty. puttshack-mvp folder is fully organized.

12. **Session 12: Pre-development validation assessment & document alignment (Apr 12, 2026)** — Comprehensive cross-document validation of all 9 planning files in `01-planning/puttshack-mvp/` before development begins. Read all documents, identified inconsistencies, produced a validation report, got owner decisions on blockers, and propagated fixes across all files.

   **(1) Validation assessment conducted.** Read all 9 current documents (Technology-Plan, Executive-Summary, Product-Summary, Risk-Mitigation-Plan, Fever-API-Integration-Reference, scope-tracker.html, PLPS-MVP-Overview.html, System-Flow-Diagram.html, README.md) in full using 3 parallel explore agents. Launched a Plan agent to design the validation methodology. Identified 5 blocking findings, 8 should-fix items, 4 nice-to-haves, and 5 unidentified risks.

   **(2) Five blocking findings identified:**
   - **B-1: Leaderboard data source contradiction.** Technology-Plan said "reads from Sheets via Apps Script" while 4 other docs said "reads from Vercel KV." Tech Plan predated the adversarial review. Root cause: Session 10's Vercel KV architecture wasn't fully propagated back into the feature specs.
   - **B-2: Group size conflict.** Executive-Summary and Product-Summary said "groups of 2-4"; Technology-Plan algorithm spec said "groups of 4-6." The "2-4" conflated partner pairs with full group size. 4-6 matches Puttshack's max-6-per-hole constraint.
   - **B-3: Season length undefined.** Ranged from "4 weeks" to "N weeks TBD" across documents.
   - **B-4: Multi-ticket onboarding (PL-023).** Labeled "MVP-critical" in Product-Summary but had zero feature spec in Technology-Plan.
   - **B-5: Pricing unresolved.** "$75" in some docs, "$??" in others.

   **(3) Owner decisions obtained:**
   - Season length: **4 weeks** (locked for Season 1 pilot)
   - Pricing: **Still open** — Josh discussing with owners tonight
   - Multi-ticket onboarding: **Write feature spec** (not descope)
   - League format: **18 holes** per session (2 nine-hole Puttshack courses)
   - All should-fix items approved with one addition: **score submission by a no-show player auto-corrects their attendance** ("if they submitted a score, they were there")
   - Walk-up registration: **Spec it** with QR → Vercel landing page route
   - Cancellation policy: **Deferred**, assume Fever resolves

   **(4) Technology-Plan.md updated (v1.0 → v1.1, 20+ edits):**
   - Data Flow rewritten: "Admin photographs/enters scores" → player self-report with Vercel KV buffering (steps 8-12)
   - Vercel KV added to Component Summary, Integration Points, and Technology Stack tables
   - Scores sheet: added `score_status`, `submitted_at`, `confirmed_at` columns
   - Scale analysis recalculated: 48 × 4 sessions × 4 seasons = 768 rows/year (was 1,152 with 6 sessions)
   - Leaderboard spec: "reads from Sheets" → "reads from Vercel KV"
   - Scoring engine: updated for 18-hole format, 2-course combination per session
   - Score validation: default range set to 36-400 for 18 holes, duplicate prevention via composite key
   - Check-in threshold: 30 min → 15 min, added score-proves-attendance override rule
   - **New section 4C-2:** Multi-ticket onboarding feature spec (invite link flow, 8 steps, edge cases, ~1-2 days)
   - **New section 4C-3:** Walk-up QR registration spec (Vercel landing page → Fever/fallback, ~0.5 day)
   - Admin interface: added roster delivery as item 7 (one-click PDF to Puttshack, ~0.5 day)
   - Communications table: added submitter confirmation SMS + no-show SMS (15 min threshold)
   - Build vs. Buy table: added 8 missing items (multi-ticket, walk-up QR, roster delivery, no-show SMS, Vercel KV setup, admin runbook, load testing)
   - Effort estimates reconciled: both sections now say "~3 weeks part-time" (was "~2 weeks" in §8 and "< 4 weeks" in §7)
   - All "N weeks (TBD)" → "4 weeks" throughout

   **(5) Executive-Summary.md updated:** Group size 2-4 → 4-6, added 18-hole format, build time "under 4 weeks" → "~3 weeks part-time."

   **(6) Product-Summary.md updated:** Group size 2-4 → 4-6 in FR-3, season length locked to 4 weeks, 18-hole format added, $?? placeholders cleaned to "TBD" with clear formatting, FR-12 no-show spec updated with 15-min threshold and score-proves-attendance override.

   **(7) architecture-diagram.md updated:** Added Vercel KV layer as new component between Sheets and Frontend (score buffer, leaderboard data source, check-in state, 30-min auto-accept batch job). Data Flow Sequence updated: "ADMIN enters scores" → "PLAYER submits scores+photo → to KV → batch pull from KV." Integration Points table updated to reflect Vercel KV reads/writes.

   **(8) data-model.md updated:** Added `score_status` (pending/accepted/disputed/overridden), `submitted_at`, `confirmed_at` to Scores entity in the ER diagram.

   **(9) Validation-Report.md created.** 7-section report: Blocking Findings, Should-Fix, Nice-to-Have, Technology Viability (verdict: sound), Effort Estimate Validation, Risk Coverage Gaps (5 new risks identified: email linking failures, photo submission failures, GHL outage, duplicate submissions, data privacy), Resolution Tracker with DONE/OPEN/PARTIAL/DEFERRED status for all items.

   **(10) Technology viability confirmed.** Google Sheets (768 rows/year), Vercel KV buffering, Apps Script 2-min batch pull, 30-min auto-accept as 5-min batch job, CORS at Vercel layer, token-based SMS auth — all sound for MVP scale. One concern flagged: offline support via service workers should be deferred to Phase 2.

   **(11) Effort estimate adjusted.** Missing scope items totaled ~4-5 additional working days (multi-ticket 1-2d, roster delivery 0.5d, walk-up QR 0.5d, Vercel KV setup 0.5d, load testing 0.5d, admin runbook 1d). Unified estimate: ~3 weeks part-time.

   **Files created:** `01-planning/puttshack-mvp/Validation-Report.md` (new).
   **Files changed:** `01-planning/puttshack-mvp/Technology-Plan.md` (v1.0 → v1.1, 20+ edits), `01-planning/puttshack-mvp/Executive-Summary.md` (3 edits), `01-planning/puttshack-mvp/Product-Summary.md` (5 edits), `01-planning/puttshack-mvp/diagrams/architecture-diagram.md` (Vercel KV layer + data flow + integration table), `01-planning/puttshack-mvp/diagrams/data-model.md` (Scores entity updated), `docs/PROJECT-NOTES.md` (session history, agreed decisions).
   **Still open:** Pricing (B-5) pending owner discussion tonight. Cancellation policy (S-6) deferred.

13. **Session 13: Screen prototypes, document alignment, on-site coordinator decision & folder rename (Apr 12, 2026)** — Multi-phase session spanning two context windows. Built all 7 player-facing MVP screen prototypes, reviewed a Google Doc for consistency, received two major owner decisions that required cross-document updates, propagated group size change (4-6 → 2-6) across all files, and renamed the planning folder.

   **(1) MVP mobile screens identified.** Cross-referenced Technology-Plan (§4C-2, 4C-3, 4F, 4H, 4I, 4J), Product-Summary, and System-Flow-Diagram to compile exhaustive screen list. 14 total screens: 7 player-facing (Check-In, Score Entry, Score Verification, Leaderboard, Invite Registration, Invite Status, Walk-Up Landing) and 7 admin-facing (Fever CSV Import, Season Management, Player Management, Pairing Review & Publish, Score Oversight/Dispute Queue, Standings Management, Roster Delivery).

   **(2) Design system applied: "The Kinetic Course."** Josh uploaded `DESIGN.md` defining the design system. Key specs: Lexend (headers) + Plus Jakarta Sans (body), no-line rule (boundaries via surface color shifts only), surface hierarchy (#f7fbf1 base → #ebefe6 secondary → #ffffff hero layer), yardage card pattern (4px left green accent bar), pill buttons (border-radius: 9999px) with primary gradient (#206d00 → #38b000), ambient occlusion shadows (32px blur, 6% opacity, tinted never black), tertiary #b21673 for alerts/live states, glassmorphism for overlays.

   **(3) All 7 player-facing screen prototypes built** as interactive HTML files in `01-planning/puttshack-mvp/screens/`:
   - `01-check-in.html` — One-tap "I'm Here" from SMS link. Tee time, courses, group members with partner tags. State transitions with checkmark animation.
   - `02-score-entry.html` — Photo upload zone (required) + per-player score input (36-400 validation). Submit disabled until complete.
   - `03-score-verification.html` — Timer countdown bar (27-min auto-accept). Photo evidence card. Approve/dispute with expanding form. Two overlay states.
   - `04-leaderboard.html` — Public page. Season/This Week tabs. Top-3 podium. Ranked standings with movement arrows. Expandable per-week scores. Live badge with pulsing tertiary dot.
   - `05-invite-registration.html` — Multi-ticket group member onboarding. Profile form with required mobile number, Puttshack screen name, skill level, and partner preference toggle. (Updated Apr 13: added required mobile number field, removed misplaced emergency contact field.)
   - `06-invite-status.html` — Buyer-side status with SVG progress ring. Registered vs pending member states. Share link + reminder CTA.
   - `07-walk-up-landing.html` — QR code destination. Dark green hero gradient. Season details, perks card, $75 price banner. Routes to Fever.

   **(4) Google Doc consistency review.** Josh shared "MVP Overview - JS edit 04.11.26" from Google Drive for accuracy check against project documents. Found 6 deltas. Two were factual corrections; four triggered major owner decisions (see items 5-6).

   **(5) Two owner decisions received:**
   - **Solo player group of 1 is valid.** Scenario: odd total attendance + locked pairings prevent balanced groups (max 6 per Puttshack hole). Solo player plays and score counts normally. Added to Risk-Mitigation-Plan.md no-show protocol table and Agreed Decisions.
   - **On-site coordinator required for MVP.** Josh overrode the "no on-site admin" model entirely: "For MVP we need an onsite coordinator." This reversed the Technology Plan's §4J and required updates to 10+ files. Sourcing: MyPanda (~$75-100/night) or Puttshack staff (venue agreement). Volunteer League Captain deferred to Phase 2. Score self-reporting (Scoreholio model) and self-check-in via SMS unchanged.

   **(6) Massive cross-document update for on-site coordinator.** Used Explore agent to identify 50+ references to the no-admin model across all active files, then systematically updated each:
   - **Technology-Plan.md:** §4J completely rewritten (title, content, sourcing table, Phase 2 aspiration). §4F, communications table, Open Question #2, Assumptions #8 and #11, Phase 2 roadmap, Skeptical Investor #3, Missing #3, Honest Assessment, and Recommendation all updated.
   - **scope-tracker.html:** PL-071 renamed "On-Site Coordinator" with full rewrite. PL-072 renamed "On-Site Coordinator Model" with full rewrite.
   - **Executive-Summary.md:** Insurance item and Week 2 debrief updated.
   - **Product-Summary.md:** Secondary KPI "Self-organization" → "Group assembly."
   - **System-Flow-Diagram.html:** 5 edits to flow notes, swim section, summary table, open question, design note. SVG text labels at lines 1047/1050 initially missed — fixed in Session 13b.
   - **diagrams/player-journey.md:** ASCII art, communications table, engagement moments, trade-off section.
   - **diagrams/architecture-diagram.md:** ASCII art block.
   - **Risk-Mitigation-Plan.md:** Section D title, metrics, fail action rewritten.
   - **PROJECT-NOTES.md:** Two new rows in Agreed Decisions. Q44 resolved.

   **(7) Group size propagated (4-6 → 2-6).** Owner decision to expand group size range. Found and updated 15 instances across 9 active files (Executive-Summary, Risk-Mitigation-Plan, Product-Summary, Technology-Plan, scope-tracker, System-Flow-Diagram, data-model, Validation-Report, PLPS-MVP-Overview). Correctly left "4-6 hours" effort estimates and _archive files untouched.

   **(8) Folder renamed: `v2-company-z` → `puttshack-mvp`.** Searched for all path references (7 files total). Renamed folder via bash, then updated references in: README.md, Validation-Report.md, HANDOFF.md, PROJECT-NOTES.md, superpowers plan and spec files, brainstorm HTML. Verified zero remaining references via grep.

   **(9) Memory system updated.** Saved 2 new memory entries (on-site coordinator required, solo player edge case). Updated existing pairings memory from 2-4 → 2-6.

   **Files created:** `01-planning/puttshack-mvp/screens/01-check-in.html`, `02-score-entry.html`, `03-score-verification.html`, `04-leaderboard.html`, `05-invite-registration.html`, `06-invite-status.html`, `07-walk-up-landing.html` (7 new). `08-profile-registration.html` added Apr 13 (direct buyer profile form from welcome email flow — see Session 14).
   **Files changed:** `01-planning/puttshack-mvp/Technology-Plan.md` (major rewrite of §4J + 10 other sections), `Executive-Summary.md`, `Product-Summary.md`, `Risk-Mitigation-Plan.md`, `scope-tracker.html`, `System-Flow-Diagram.html`, `diagrams/player-journey.md`, `diagrams/architecture-diagram.md`, `diagrams/data-model.md`, `Validation-Report.md`, `PLPS-MVP-Overview.html`, `README.md`, `.claude/HANDOFF.md`, `docs/PROJECT-NOTES.md`, superpowers plan + spec files, brainstorm HTML. (~25 files total).
   **Folder renamed:** `01-planning/v2-company-z/` → `01-planning/puttshack-mvp/`.
   **Deferred:** 7 admin-facing screen prototypes not yet built. Google Doc still has 4 stale question marks (partner pairs locked?, instant confirmation?, 15 min TBD?) that Josh should remove.

14. **Session 14: Competitive research, ChatGPT export, registration flow gap fix (Apr 13, 2026)** — Three-part session covering competitive analysis, cross-tool knowledge migration, and a registration flow gap identified during review.

   **(1) bangolf.se competitive analysis.** Deep research on bangolf.se / Svenska Bangolfförbundet — the world's oldest minigolf federation (founded 1937, ~10,000 members, ~78 clubs). Mapped the full Bangolf Arena ecosystem: Bangolf Arena (Windows desktop tournament admin), BAMS (mobile live scoring), BAO (federation-level online database), HCP Online (multi-surface handicap/ranking system). Key finding: not a direct competitor (serves serious competitive players on standardized courses, not casual entertainment venue players), but a valuable reference implementation. Handicap system is the gold standard for PL Phase 2 player ratings. Cautionary lesson: system built for administrators, not players — no engagement between events. Assessment saved as `docs/competitive-analysis-bangolf-se.md`.

   **(2) ChatGPT knowledge export.** Created a structured prompt for Amanda to extract PL project history from her ChatGPT conversations. Amanda ran it; returned a single early-stage thread (Nov 2025 – Jan 2026). Most decisions were superseded by later sessions. New intel: Amanda explored market sizing (US mini golf course count), TikTok marketing strategy, a 1,400 sq ft venue question (context unknown — needs follow-up), and a developer brief spec (Jan 3, 2026). Bangolf was already a known reference pre-project. Prompt saved as `docs/chatgpt-export-prompt.md`.

   **(3) Registration flow gap identified and fixed.** Reviewed the player registration flow and discovered mobile phone number — required for SMS check-in ("I'm Here") — was not captured on any screen. Two registration paths need the field:
   - **Path 1 (direct buyer):** Fever purchase → admin imports CSV → welcome email → profile form. Phone captured at profile form. **New screen created: `08-profile-registration.html`.** Shows email pre-filled from Fever (read-only), display name, required mobile number, Puttshack screen name, skill level, partner preference toggle. Multi-ticket buyers also see an invite link section to share extra passes. Confirmation state shows countdown card to first league night.
   - **Path 2 (multi-ticket invitee):** Buyer shares invite link → invitee fills out `05-invite-registration.html`. **Updated: added required mobile number field**, removed misplaced emergency contact field. Field positioned after email, before Puttshack screen name.

   **Agreed flow (confirmed by Josh):**
   PLAYER completes Fever purchase → SYSTEM imports CSV, creates contact, triggers welcome sequence → PLAYER receives welcome email, fills out profile form (display name, phone number, partner preference) → SYSTEM sends welcome email, profile form link, community group invite, "Your First Session" guide.

   **(4) Community join screen created then deferred.** Built `09-community-join.html` as Step 2 of a 2-step onboarding flow — shows league community preview with member avatars, value props, activity feed, and join/skip CTAs. However, live investigation of the WeLevel dashboard (via Claude in Chrome) revealed **GHL Community is NOT enabled** on PL's current account — sidebar navigation missing, /communities URL returns blank. Community feature deferred to Phase 2 (PL-063 updated). Screen prototype parked for future use. Onboarding reverted to 1 step (profile form only). `08-profile-registration.html` updated to remove Step 2 references and show completion state directly. MVP fallback: WhatsApp group or similar, manually created. Amanda/Bryan to ask WeLevel about enabling Communities for Phase 2.

   **(5) WeLevel dashboard investigated (via Claude in Chrome).** Josh logged into app.welevel.net and used Claude in Chrome to explore the sidebar for Community features. **GHL Community is NOT enabled** on PL's current WeLevel account — not in sidebar navigation, /communities URL returns blank page. Likely requires WeLevel to enable the module or a plan upgrade. Added to Amanda/Bryan's action items.

   **Files created:** `01-planning/puttshack-mvp/screens/08-profile-registration.html` (new), `01-planning/puttshack-mvp/screens/09-community-join.html` (new, parked for Phase 2), `docs/competitive-analysis-bangolf-se.md` (new), `docs/chatgpt-export-prompt.md` (new).
   **Files changed:** `01-planning/puttshack-mvp/screens/05-invite-registration.html` (added mobile number, removed emergency contact), `01-planning/puttshack-mvp/scope-tracker.html` (PL-022 rewritten for both registration paths, PL-063 moved to Phase 2), `docs/PROJECT-NOTES.md` (session history, agreed decisions, Q45 added and resolved).
   **Deferred:** 7 admin-facing screen prototypes not yet built. Amanda/Bryan to ask WeLevel about enabling Communities. ChatGPT export follow-ups: ask Amanda about the 1,400 sq ft question and US market sizing research.

15. **Session 15: Amanda meeting debrief — key decisions locked (Apr 13, 2026)** — Processed outcomes from Josh + Veronica's meeting with Amanda the previous night. Used the Google Doc "MVP Overview 04.12.26" as the meeting guide. Multiple blockers and open items resolved.

   **(1) Key decisions locked:**
   - **Pricing resolved (was B-5 blocker):** $75 MSRP per player for 4-week league. Fever fee structure clarified as two-part: (a) service fee on top of true ticket cost (baked into the $75 — true ticket cost ~$65-70), (b) ~30% of true ticket cost (~$19.50-21 per player). PL net per player: ~$45-49.
   - **On-site coordinator sourcing resolved:** Amanda + Bryan will attend all MVP league nights. Eliminates MyPanda cost and Puttshack staff dependency for pilot. MyPanda/Puttshack staff deferred to post-MVP. Volunteer League Captain remains Phase 2.
   - **Puttshack roster delivery confirmed (Q35):** Email from PL with roster satisfies Puttshack registration requirements. Verbal confirmation from Puttshack.
   - **Puttshack kiosk process detailed:** Kiosk displays player names, group assignments, courses, tee times. Players receive RFID ball at kiosk. PL roster email provides data loaded into kiosk.
   - **100 player cap per league night** for MVP — explicit ceiling, not just a target.
   - **Tee time window:** 6:30–7:00 for MVP league nights.
   - **"Putting league" positioning:** PL is a putting league platform, not just "mini golf." Broadens addressable market beyond entertainment mini golf venues.

   **(2) Fever contract update:** Still NOT YET SIGNED but described as "very likely." Amanda will use PL's contract considerations (full data export, direct contact rights, data retention on termination, no data resale) in negotiation. Josh to receive access to the current draft contract.

   **(3) Revenue model updated.** Monetization section rewritten with clarified Fever fee structure. MVP revenue at 100-player cap: ~$4,700 net to PL per league (4-week season). At-scale math: 20 locations × ~$16K/month = ~$3.8M/yr net to PL.

   **(4) Cross-document propagation.** All 9 active planning documents updated: PROJECT-NOTES.md (agreed decisions, open questions, partnerships, monetization, constraints), glossary.md, Technology-Plan.md (pricing, Fever status, coordinator, roster delivery, kiosk, capacity, tee times, positioning), Executive-Summary.md, Product-Summary.md, Risk-Mitigation-Plan.md, scope-tracker.html (PL-071, PL-072, PL-073, PL-074, PL-091, PL-095, PL-097). Memory system updated (3 entries: coordinator, Fever, Puttshack ops).

   **(5) Remaining open items:** Fever contract signing (only remaining blocker). Fever data questions (Q23-25, Q30). Insurance (mentioned in meeting doc as decision needed). Cancellation policy (doc recommends: non-refundable after Week 1, pre-season full refund through Fever — not yet decided). 7 admin-facing screen prototypes not yet built.

   **Reference doc:** Google Doc "MVP Overview 04.12.26" (ID: 12Yfqn4ievjJ_oafnwiYYX70ndgwoHSoviwGGzKZACSE).
   **Files changed:** `docs/PROJECT-NOTES.md` (major update), `memory/glossary.md`, `01-planning/puttshack-mvp/Technology-Plan.md`, `01-planning/puttshack-mvp/Executive-Summary.md`, `01-planning/puttshack-mvp/Product-Summary.md`, `01-planning/puttshack-mvp/Risk-Mitigation-Plan.md`, `01-planning/puttshack-mvp/scope-tracker.html`.

16. **Session 16: Veronica MVP doc review — gap analysis & format decision (Apr 14, 2026)** — Josh and Veronica conducted a detailed review of the "MVP Overview 04.12.26" Google Doc. Session focused on analyzing the transcript of that review, identifying all corrections, open items, and gaps, and producing a structured deliverable.

   **(1) Transcript analysis performed.** Josh provided a transcript of his review session with Veronica walking through the MVP Overview Google Doc section by section. Cross-referenced the transcript against the full Google Doc content (fetched via Google Drive MCP) and all project context (PROJECT-NOTES.md, glossary.md). Identified 10 corrections, 8 open items, and 5 gaps.

   **(2) Ten corrections identified:**
   - MVP Scope section doesn't list what PL itself is building (only lists Fever/WeLevel/Puttshack roles)
   - User Data Storage body text still leads with Fever; needs to lead with PL data ownership
   - Score entry must happen at 9 holes, not 18 — Puttshack scoreboard resets between courses
   - Drop "Pairs"/"Parties" terminology for MVP — just use "groups" (2–6 people)
   - Check-in link SMS should go out 30–60 min before event, not 4 hours
   - Leaderboard must be live same-day (not next-day email digest)
   - Standings in emails must always link to live site, never embed static snapshots
   - Fever CSV import needs to happen 2x/week minimum (not "once after registration closes")
   - On-site coordinator must carry independent copy of full roster (not dependent on Puttshack kiosk)
   - Leaderboard needs visible status indicators (pending/disputed/finalized)

   **(3) Eight open items requiring decisions:**
   - When does registration close relative to league night? (Needs Amanda)
   - Group assignment timing — 48h vs. same day? Veronica says tee time at 48h is fine but group assignment can be same-day (Needs Amanda + Josh)
   - What happens when check-in link is tapped early? (Josh design decision)
   - Course rotation logistics between Puttshack's two 9-hole courses (Needs Amanda/Puttshack)
   - Walk-up player registration and payment on league night (Needs Amanda + Josh)
   - User + System Flows section in the doc — delete or rewrite? Josh acknowledged it's stale
   - Document format for Veronica — Google Doc doesn't work on her phone (always reviews on mobile, no laptop)
   - Auto re-enrollment — post-MVP feature, needs Stripe direct or Fever stored payment

   **(4) Five gaps (discussed in transcript, not in doc):**
   - Admin on-site photo verification of scoreboards for dispute resolution (new admin responsibility)
   - On-site group management — live reassignment capability needed for non-founder coordinators
   - Puttshack scoreboard reset constraint between courses (drives entire score entry design, not documented)
   - WeLevel CRM drip campaign setup is an admin responsibility (not in Admin Responsibilities section)
   - Fever's long-term 30% cut questioned by Veronica — returning players could re-enroll via PL + Stripe directly

   **(5) Output format decision.** Josh chose interactive HTML over markdown, spreadsheet, or Google Doc update. Built a mobile-friendly dark-themed HTML page with collapsible cards organized into three sections (Corrections/Open Items/Gaps). Each card shows: what the doc says, Veronica's quote from the transcript, and the recommended fix. Color-coded by category. Double-click section headers to expand/collapse all. Also created a markdown version for the planning folder.

   **(6) Google Doc mobile issues surfaced.** Veronica couldn't find Google Doc tabs on Android (using Brave browser, not the Docs app). Images fuzzy on mobile. Veronica stated she will "almost always be on my phone" for reviews. Josh offered HTML or other formats going forward.

   **(7) Verification.** Ran an independent verification agent against all 9 key claims in the review. All characterizations confirmed accurate against the transcript.

   **Files created:** `01-planning/puttshack-mvp/mvp-doc-review-v-04-14.md` (new), `docs/mvp-doc-review-v-04-14.html` (new — interactive HTML version).
   **Files changed:** `docs/PROJECT-NOTES.md` (session history, planned sessions updated).
   **Status:** Review complete. No changes applied to the MVP Overview Google Doc yet — corrections and open items documented but not propagated. Next session: apply corrections, prepare Amanda/Bryan questions, decide on MVP plan presentation format.

17. **Session 17: Player Hub architecture decision, Veronica review responses, cross-document update (Apr 15, 2026)** — Major architecture and scope session. Three key outcomes.

   **(1) Player Hub + Supabase adopted for MVP.** Replaced Google Sheets + Apps Script + Vercel KV with: Supabase (PostgreSQL + Auth + Realtime) as canonical data store, Player Hub PWA at `play.puttersleague.com` as the single player-facing entry point, Next.js API routes as the backend. Key drivers: hub approach makes Sheets awkward (every API call routes through Apps Script), Supabase Auth needed for the hub anyway, and the migration step from Sheets → Supabase is eliminated by starting where we'd end up. GHL/WeLevel confirmed as downstream only. Automated bounce/unsubscribe sync from GHL → Supabase included in MVP scope.

   **(2) Veronica review responses completed.** Addressed all 23 items from Session 16 (10 corrections, 8 open items, 5 gaps) through the hub + Supabase lens. Key corrections applied: score entry at 9 holes (Puttshack scoreboard reset constraint), check-in SMS 30-60 min, real-time leaderboard, standings link-only in emails, Fever CSV 2x/week minimum, "groups" terminology. Four open questions flagged for PL Leadership: Fever API access as contract requirement, group composition (2 registered-together players as own group or rolled into larger group), registration cutoff + walk-up policy alignment, group assignment timing. Josh decided: early check-in shows session preview + countdown; bounce/unsubscribe sync included in MVP (Option A automated); Hub explanation file format TBD (interactive HTML recommended, not .docx).

   **(3) Cross-document update pass.** Updated 12+ files: Technology-Plan.md (v1.1→v2.0), Executive-Summary.md, Product-Summary.md, Risk-Mitigation-Plan.md, architecture-diagram.md, data-model.md, README.md, glossary.md, player-hub-impact-outline.md, veronica-review-responses-04-15.md. All files now reflect Supabase + Hub architecture and Veronica corrections.

   **Files created:** `01-planning/puttshack-mvp/veronica-review-responses-04-15.md` (new).
   **Files changed:** Technology-Plan.md (v2.0), Executive-Summary.md, Product-Summary.md, Risk-Mitigation-Plan.md, architecture-diagram.md, data-model.md, README.md, glossary.md, player-hub-impact-outline.md, PROJECT-NOTES.md.
   **Deferred:** Hub explanation file for Veronica/Amanda/Bryan (format TBD — interactive HTML recommended). Scope tracker update. Admin screen prototypes.

18. **Session 18: Hub summary document, Fever API decision, cross-document consistency sweep (Apr 16, 2026)** — Document creation, terminology, and cross-document alignment session. Four work streams.

   **(1) Hub summary markdown created.** Created `hub-approach-summary.md` — a standalone summary-level document explaining the Putters League MVP for the PL Leadership team (Amanda, Bryan, Veronica). Written to assume no prior context (no references to previous versions or architecture changes). Covers: what the MVP is, how it fits with existing partners, player experience (registration through between-sessions), system architecture, admin responsibilities, open questions, build scope, and future roadmap. All admin actions written concretely — "click Assign Groups," "click Export Roster" — rather than abstractly ("run the algorithm"). Josh reviewed and made direct edits: renamed section header from "What Is the Player Hub?" to "What Is the Putters League Puttshack MVP?", replaced "Player Hub" references with "Putters League MVP" throughout, added "Online Search" to discovery channels, changed admin sync monitoring time to ~15 min/week, softened "zero lock-in" to "easy port over to the replacement", introduced "the Hub" as acceptable shorthand, fixed "PUtters" capitalization typo in tech stack table.

   **(2) Fever API elevated to contract requirement.** Josh questioned why Fever API was still treated as a negotiation point when his own Fever-API-Integration-Reference.md documented strong evidence of API capability (AsyncAPI specs for `transactional-api` and `partners` services, TicketingHub's working third-party integration, Fever's own "open API" marketing claims). Decision: Fever API access is now a **contract requirement for MVP**, not a Phase 2 aspiration. Manual CSV import repositioned as temporary fallback only if API provisioning is delayed during contract setup. This changed the framing in the summary document's registration flow, admin responsibilities, open questions section, and scope table.

   **(3) Admin URL defined.** Discussion of whether admin should be a separate subdomain (`admin.puttersleague.com`) or a path within the player app (`play.puttersleague.com/admin`). Decision: **`play.puttersleague.com/admin`** — same Next.js app, same Supabase Auth, role-gated routes. Key reasoning: simpler for MVP (one deployment), and the `/admin` path approach is better for the native app transition — when player routes move to React Native, admin routes stay as a web app at the same URL, untouched by the migration.

   **(4) Cross-document consistency sweep.** Ran a full audit of 15 project files checking for: stale "negotiation point" language (→ "contract requirement"), missing admin URL, Fever API still marked Phase 2, and any other inconsistencies. Applied fixes across 10 files. Verification pass caught 5 remaining stale references (4 files still had "negotiation point," Risk-Mitigation-Plan.md missing admin URL). All fixed in a second pass. Final verification confirmed zero remaining "negotiation point" references (except one correct usage: "is a contract requirement — not a negotiation point" in veronica-review-responses).

   **Files created:** `01-planning/puttshack-mvp/hub-approach-summary.md` (new — standalone summary for PL Leadership).
   **Files changed:** Executive-Summary.md, Technology-Plan.md, Product-Summary.md, Risk-Mitigation-Plan.md, scope-tracker.html, player-journey.md, hub-approach-explained.html, player-hub-impact-outline.md, veronica-review-responses-04-15.md, Fever-API-Integration-Reference.md (pre-Supabase note added), PROJECT-NOTES.md, glossary.md (not changed this session but verified current).
   **Deferred:** Hub explanation HTML file review and Vercel deployment (hub-approach-explained.html created Session 17, awaiting Josh review). Admin screen prototypes.

19. **Session 19: Hub visualization proof-of-concept — Systems Map + Player Experience Flow (Apr 16, 2026)** — Design and build session for a new kind of hub explainer: one integrated HTML file per topic area, with an Excalidraw diagram leading the section and bullet prose drawn directly from `hub-approach-summary.md`. A previous Cowork attempt had been "clunky" because the visual and the prose lived in separate artifacts and didn't reinforce each other. This session rebuilt the approach around tight diagram+prose integration, proved the pattern on two sections, and left the remaining two for the next session.

   **(1) Scope decision: PoC before full rebuild.** Initial plan was to rebuild `hub-approach-explained.html` (6-tab prose-only explainer) as a single-scroll HTML doc with four embedded Excalidraw diagrams. Josh scoped it down: build only the Systems Map section first to prove the pattern; if it lands, replicate for the other three. Primary audience: Amanda, Bryan, Veronica reading async on laptop. Final file will replace (not sit alongside) `hub-approach-explained.html`.

   **(2) Section 1: Systems & Data Ownership Map (Excalidraw + HTML).** Diagram: hub-and-spoke with PL DB (Supabase) as the green central node, four satellites (Fever, GHL/WeLevel, Puttshack, PL MVP), labeled directional arrows, and a color-coded legend. Multiple correction rounds:
   - Puttshack arrow changed from solid API-style to **dashed gray** to make clear Puttshack has no direct integration (roster is email-only, manual handoff). Added a third legend entry: "Manual handoff (no integration)."
   - GHL/WeLevel box expanded to "Email, SMS + Marketing Site" to reflect that WeLevel also hosts the public marketing website.
   - GHL↔DB and MVP↔DB double-arrows merged into **single bidirectional arrows** (arrowheads on both ends) for cleaner reading.
   - Label for the GHL connection: "Contact sync out / Bounces / unsubs back."

   Matching HTML (`hub-section-systems.html`): dark-themed to inherit the existing `hub-approach-explained.html` design language (Lexend + Plus Jakarta Sans, green accents). Prose rewritten from flowing narrative to **bullet list drawn near-verbatim from the summary doc (lines 15–35)**, with a green emphasis callout for "Putters League owns all player data" and a 5th bullet added for the Admin Dashboard: "The Putters League MVP will also have a private dashboard for PL Admins to assign groups, export groups to share with Puttshack, and resolve score disputes."

   **(3) Section 2: Player Experience Flow (Excalidraw + HTML).** Diagram: three stacked horizontal timelines (Registration / League Night / Between Sessions) with color-coded dots (orange=discovery, green=Hub action, blue=at Fever/Puttshack, gray=comms received). Amber callout in the League Night row highlights the Puttshack scoreboard-reset constraint between Course 1 scoring and Course 2. Between Sessions row refined per Josh: post-night recap email (gray, via CRM) now has a dashed green arc labeled "links to leaderboard" pointing to a new green "View live leaderboard in the Hub" marker, making the email→Hub click-through relationship visible on the timeline. Phase 2 dots redistributed evenly after an initial uneven-spacing pass.

   Matching HTML (`hub-section-player-experience.html`): three sub-headers (one per phase) with bullets pulled almost verbatim from summary lines 38–60. Scoreboard constraint pulled into its own gold-bordered warning block between Course 1 and Course 2 bullets. Two new bullets added per Josh:
   - Between Sessions expanded post-night recap bullet: "Post-night recap emails go out via the CRM (GHL) and link directly to the live leaderboard in the Hub. Standings are never embedded in the email itself, so players always click through to the latest data."
   - Final Between Sessions bullet (forward-looking): "Existing players can register for the next league through Putters League Stripe and bypass the 30% Fever fee. The Fever contract must be reviewed to confirm this approach." (This surfaces the Stripe-direct path from the summary's "What This Sets Up for the Future" section into the player experience explainer.)

   **(4) Style rules captured.** Josh flagged two preferences that got saved to auto-memory (persist across future sessions):
   - **No em dashes** anywhere: outward-facing copy, internal docs, HTML, markdown, diagram labels. Replace with commas, semicolons, or restructure. (`~/.claude/projects/-Users-joshsearcy-Documents-Work/memory/feedback_no_em_dashes.md`)
   - **Lean effort estimates**: don't pad per-task times; Josh reads inflation as a signal the approach is overcomplicated. Assume competent focused execution. (`~/.claude/projects/-Users-joshsearcy-Documents-Work/memory/feedback_effort_estimates.md`)

   **(5) Pattern validated.** Two sections built, both pass the "cover the diagram" test (prose references shape positions, colors, arrow directions — remove the diagram and the prose stops making sense). Josh's feedback loop through both sections confirmed the integration pattern is the right one. Remaining two sections (League Night Timeline, Admin Responsibilities) queued for next session using the same pattern.

   **Files created:**
   - `01-planning/puttshack-mvp/diagrams/systems-ownership-map.excalidraw` + `.png`
   - `01-planning/puttshack-mvp/diagrams/player-experience-flow.excalidraw` + `.png`
   - `01-planning/puttshack-mvp/hub-section-systems.html`
   - `01-planning/puttshack-mvp/hub-section-player-experience.html`
   - `~/.claude/projects/-Users-joshsearcy-Documents-Work/memory/feedback_no_em_dashes.md` (user memory)
   - `~/.claude/projects/-Users-joshsearcy-Documents-Work/memory/feedback_effort_estimates.md` (user memory)
   - `~/.claude/plans/i-need-you-to-iridescent-sedgewick.md` (planning artifact)

   **Files changed:** `~/.claude/projects/-Users-joshsearcy-Documents-Work/memory/MEMORY.md` (index updated).
   **Intentionally untouched:** `hub-approach-summary.md` (remains source of truth). `hub-approach-explained.html` (left alone until all four PoC sections are proven, then rebuilt as a single consolidated file).
   **Status:** Pattern proven. Two of four sections complete. Ready to continue.

20. **Session 20: Stakeholder solution summary — technical and concept versions (Apr 17, 2026)** — Documentation session in plan mode. Produced a two-minute, under-500-word "solution summary" that sits above the detailed planning docs so a non-engineer stakeholder can orient quickly and be pointed to the right deep doc. Work broke into five streams.

   **(1) Source resolution.** The task prompt referenced `architecture-review-decisions.md`, which does not exist as a separate file. Josh clarified at session close that he was pointing at `architecture-review-findings.md`; his annotated decisions live inline there as `JS NOTE` / `JS Question` blocks under each finding, and the synthesis doc then rolls them into §5. Treat the findings file as the decisions file going forward. No new decisions doc needs to be created.

   **(2) Technical summary draft and write.** Wrote `solution-summary.md` in six required sections (What we're building, How we're building it, Key decisions, Timeline and scope, What's next, For more detail). Drafted in plan file first, approved via ExitPlanMode, then written. Initial file: 470 words.

   **(3) Fever integration correction.** Josh flagged that Fever does not publicly expose webhooks (per `Fever-API-Integration-Reference.md` Section 2, and per synthesis §5.2 Q3). Rewrote the "What's next" Fever bullet to state polling the Reporting API as the default plan and webhook push as a contract ask, with CSV as runbook only. Final technical summary: 488 words.

   **(4) Concept version for non-technical readers.** Created `solution-summary-concept.md` — same six-section shape, tech stack names (Next.js, Vercel, Supabase, PWA, RLS, API, webhook, idempotency) replaced with plain-language equivalents ("one web app," "one database," "multiple sign-in checks," "scores save on the phone when Wi-Fi drops"). Initial draft ran 545 words; trimmed to 499 words through targeted cuts on the opening, "What we're building" bullets, "Timeline and scope" bullets, and the Fever bullet.

   **(5) Josh's inline edits to the concept version.** Post-write, Josh edited `solution-summary-concept.md`:
   - Added "(via email?)" to the roster-handoff bullet — signals Josh wants this confirmed, though PROJECT-NOTES has it as verbally confirmed by Puttshack (Apr 13).
   - Replaced "designed to grow to many venues without a rebuild" with "designed to grow to a handful of Venues/Nights before migrating to Native Apps" — a narrower growth story that tensions against the technical summary's "carries forward to 3+ venues and 200 locations without a rewrite" wording.
   - Clarified "One database" as "The Putters League Database."
   - Added a new first "What's next" bullet: "Summarize Open Questions to review with Amanda and Bryan" — a new deliverable to scope and produce.

   **Verification performed:** word count and em/en dash grep on both output files. Both pass. No GHL/GoHighLevel references (per instruction). All six sections present with required bullet counts.

   **Files created:**
   - `01-planning/puttshack-mvp/solution-summary.md` (technical, 488 words)
   - `01-planning/puttshack-mvp/solution-summary-concept.md` (concept, 499 words — now with Josh's post-write edits)
   - `~/.claude/plans/you-are-producing-a-reactive-moonbeam.md` (plan artifact)

   **Files changed:** None prior to this wrap-up. PROJECT-NOTES.md and `.claude/HANDOFF.md` updated at session close.

   **Deferred to Cowork (see HANDOFF.md):** propagate the eight new scope items from synthesis §5.1 into `scope-tracker.html`; append the R5 post-MVP must-revisit list to `Technology-Plan.md`; reconcile the "growth" wording between the two summaries; resolve the "(via email?)" query on the concept doc; draft the Open Questions summary for Amanda and Bryan; flag the Fever webhook ask in `Fever-API-Integration-Reference.md`.

   **Status:** Two solution summaries shipped to the planning folder. Supporting docs not yet updated; that work is handed off to Cowork.

21. **Session 21: Supporting-doc sweep — architecture review conditions propagated (Apr 17, 2026)** — Executed the architecture-review rollout across every live puttshack-mvp doc. The April 10 adversarial review produced a synthesis with five accepted conditions (R1-R5), two design-level adds (D2, D8), and a Supabase Pro tier contingency. This session propagated all of those conditions end to end.

   **(1) Scope tracker as source of truth.** Added eight new scope items to `scope-tracker.html` covering the architecture review conditions: PL-006 (mv_standings materialized view, R1), PL-007 (forced-flush between courses, R2), PL-008 (league-night health admin route, R3), PL-009 (R4 identity resolution — phone primary, email secondary, admin manual-merge fallback), PL-047 (idempotency key on score inserts), PL-076 (D8 roster redundancy), PL-091-admin (R3 health monitoring), PL-099 (R5 post-MVP must-revisit list). All items seeded with status and owner. Reframed PL-014 (CSV import) as "Runbook Fallback" with PL-015 (Fever Reporting API polling, 30-60 min) promoted to MVP default — Fever does not expose public webhooks, so polling is the only MVP path.

   **(2) Document sweep.** Updated, by PL-XXX ID, the following planning docs to reflect the architecture review conditions:
   - `Technology-Plan.md` — polling default, fever_staging, R4, mv_standings, idempotency key, forced-flush, R3 health route, D2 defense in depth (RLS + Next.js middleware + CI auth test), R5 post-MVP revisit list, Supabase Pro contingency, 2-3 dev-days added to build estimate.
   - `Executive-Summary.md` — Risk 1 de-BLOCKED; Risks 2 and 5 rewritten for 100 concurrent + mv_standings + R2 forced-flush + polling default; Week -3 load test updated 12 → 100 concurrent + R3.
   - `Product-Summary.md` — US-9 polling rewrite, US-13 (R3) added, FR-1/6/8/9/10/11 updated, FR-20 (R3) and FR-21 (D2 defense in depth) added, data-store and ticketing rows revised.
   - `Fever-API-Integration-Reference.md` — §1.1/1.2/1.3 rewritten, §3 roadmap restructured (MVP polling / CSV fallback / post-MVP contract ask), Q8/Q10 reframed. Webhook clarified as internal only, not exposed to partners.
   - `Risk-Mitigation-Plan.md` — synthesized R1-R5 conditions with acceptance criteria.
   - `hub-approach-summary.md` — Fever polling description, R4 registration step, forced-flush + idempotency + mv_standings score flow, D8 redundancy in admin, R3 health check bullet, build scope rewritten (12-16 days total).
   - `hub-approach-explained.html` — masthead + footer dates updated to April 17; enrollment-data flow step rewritten for polling + fever_staging + R4; "manual vs automated" comparison table relabeled "polling default vs CSV fallback."
   - `solution-summary.md`, `solution-summary-concept.md` — Fever description, standings bullet, and admin-protection language updated.
   - `diagrams/data-model.md` — mv_standings renamed and re-specced, fever_staging and invite_slots entity boxes added, Decisions 8/9/10 appended.
   - `diagrams/architecture-diagram.md` — Fever box (NO webhook, Reporting API), Supabase box expanded (mv_standings / fever_staging / invite_slots + Free tier Pro contingent), Next.js box expanded (poller, CSV fallback, forced-flush, health route, D2), Integration Points and Auth & Security tables updated.
   - `diagrams/player-journey.md` — Registration block (polling + fever_staging + R4), Weekly Play Cycle (course-1 capture / forced-flush R2 / course-2 capture with idempotency), mv_standings R1 + Realtime update step, coordinator footnote.
   - `README.md` (planning folder) — Start Here / Planning+Architecture / Subfolders tables reframed for the new doc set.

   **(3) Archive discipline.** Left `_archive/` contents untouched (including pre-Supabase System-Flow-Diagram.html and PLPS-MVP-Overview.html). No Apps Script / Google Sheets language remains in any live file.

   **(4) Verification pass.** Grep swept for stale references (`Apps Script`, `Google Sheet`, `2x/week`, `12 concurrent`, `8-12 concurrent`). Fixed three stale references in `Technology-Plan.md` (lines 677, 746, 786 — CSV endpoint, Q3b polling framing, Risk 14 rewrite). Fixed two stale references in `hub-approach-explained.html` (flow-step at line 723, compare table at ~line 1062). Reframed PL-014 in scope-tracker.html from "Manual CSV" to "Manual CSV — Runbook Fallback." Confirmed PL-XXX IDs (006, 007, 008, 009, 047, 076, 091-admin, 099) appear consistently across downstream docs.

   **Files changed:** all live files in `01-planning/puttshack-mvp/` (except `_archive/` and `comms/`). **Files created:** none — all updates landed in existing docs per the scope-sync convention.

   **Status:** Supporting-doc sweep complete. All live planning docs now reflect the April 10 architecture review conditions. Fever contract remains the last blocking item. Ready for Session 22 (hub visualization) and Session 23 (PL Leadership decisions + development kickoff).

22. **Session 22: puttshack-mvp folder hygiene — structural cleanup (Apr 18, 2026)** — Cowork session. Audited the `01-planning/puttshack-mvp/` folder, produced a streamlining recommendation, collected Josh's decisions on three open points, then executed the full cleanup. Work broke into three phases.

    **(1) Audit and recommendation.** Inventoried the folder: 18 root files (13 active, 5 archive candidates), three empty subfolders (`comms/`, `artifacts/`, `leadership/`), 30 files in `_archive/` with no internal structure, and a stale `README.md` whose `comms/` table referenced files that had moved to `_archive/`. Wrote `folder-streamlining-recommendation.md` (saved at the planning root) — tabular file-by-file analysis, merge/archive candidates, proposed folder structure, README fix list, and a 20-minute execution order. Added last-modified timestamps on a follow-up request so the "active vs stale" signal was visible: everything flagged as superseded hadn't been touched since April 16–17; every active doc had been touched within the preceding ~40 hours.

    **(2) Decision collection.** Josh marked up the recommendation inline with "Agreed" annotations on every major section and moved `wireframes.html` into `/screens/` himself (confirming that the wireframe index and the per-screen prototypes should coexist). Three open points remained; resolved via AskUserQuestion:
    - `the-player-hub.pptx` → existing `/02-owner-meetings/` (not a new `deliverables/` folder).
    - `hub-section-*.html` fragments → `_archive/03-review-drafts/` (not a new `hub-drafts/` subfolder — kept `_archive/` at three subfolders total).
    - Summary docs → new `summaries/` subfolder per §2.B Option 1 (resolved an inconsistency between §2.B and the §6 proposed tree).

    **(3) Execution.** Moved all 30 existing `_archive/` files into three themed subfolders:
    - `_archive/01-superseded-overviews/` (8 files) — old executive summaries, product brief, MVP overview variants.
    - `_archive/02-veronica-exchanges/` (9 files) — Veronica briefs v1/v2/current, Q&A, replies, Apr-15 review responses + adjacent owner comms (`amanda-bryan-update.md`, `owner-questions-email.md`).
    - `_archive/03-review-drafts/` (13 original files) — adversarial review, validation report, early flow HTMLs, tech notes.

    Moved three superseded root files into `_archive/03-review-drafts/` bringing that folder to 16 files: `technical-architect-review.md` (pre-review brief; findings + synthesis supersede it), `hub-section-player-experience.html`, `hub-section-systems.html` (section fragments superseded by `hub-approach-explained.html`).

    Created `summaries/` and moved the three audience-tailored summaries in: `Executive-Summary.md`, `solution-summary.md`, `solution-summary-concept.md`. Wrote `summaries/README.md` explaining audience split + drift-watch note.

    Moved `the-player-hub.pptx` (646 KB) out of the planning folder into `/02-owner-meetings/`.

    Deleted empty `comms/`, `artifacts/`, `leadership/` directories (sandbox initially blocked deletion; resolved via `allow_cowork_file_delete`).

    Wrote `_archive/README.md` ("Nothing here is current. Grouped by topic.") and fully rewrote the planning-folder `README.md`: dropped the stale `comms/` table and replaced with a one-line pointer to `_archive/02-veronica-exchanges/`; promoted `scope-tracker.html` to the top of the Start Here table as source of truth; added `summaries/` and `screens/` subfolder descriptions; added a "Related folders" section linking out to `v1-original/`, `02-owner-meetings/`, and `03-design/`; added `hub-approach-explained.html` to the Planning + Architecture table.

    **(4) Intentionally did not do.** No content was edited inside any active doc — structural moves only. No renames (would break `scope-tracker.html` and cross-references). `/diagrams/` and `/screens/` untouched. `_archive/` content preserved (no deletes, only reorganization). The three summaries were grouped but not collapsed into one — drift watch deferred to build kickoff per §2.B Option 1.

    **(5) Final structure.** Root = 13 active docs + 4 subfolders (`summaries/`, `diagrams/`, `screens/`, `_archive/`) + the recommendation doc left at root for Josh to delete after review. `_archive/` = 33 files (30 original + 3 moved from root) across three themed subfolders + a README.

    **Files created:**
    - `01-planning/puttshack-mvp/folder-streamlining-recommendation.md` (audit + plan, dated 2026-04-18)
    - `01-planning/puttshack-mvp/_archive/README.md` (archive index)
    - `01-planning/puttshack-mvp/summaries/README.md` (summary folder index + drift-watch note)

    **Files moved:**
    - 30 files into `_archive/01-superseded-overviews/`, `02-veronica-exchanges/`, `03-review-drafts/`.
    - 3 root files (`technical-architect-review.md`, `hub-section-player-experience.html`, `hub-section-systems.html`) → `_archive/03-review-drafts/`.
    - 3 summary docs → `summaries/`.
    - `the-player-hub.pptx` → `02-owner-meetings/`.
    - `wireframes.html` → `screens/` (Josh moved this himself).

    **Files changed:** `01-planning/puttshack-mvp/README.md` (rewritten), `docs/PROJECT-NOTES.md` (this entry).

    **Folders deleted:** `01-planning/puttshack-mvp/comms/`, `artifacts/`, `leadership/`.

    **Deferred:** `folder-streamlining-recommendation.md` left at planning root as reference; Josh to delete when ready.

    **Status:** Folder hygiene complete. Planning root is now 13 working docs + clear subfolders. Ready for Session 23 (PL Leadership decisions + development kickoff).

---

23. **Session 23: Partner documentation archive (Apr 18, 2026)** — Built offline mirror of public technical documentation for Puttshack MVP's three technology partners (Fever, WeLevel/GoHighLevel, Supabase) at `01-planning/puttshack-mvp/partner-docs/`. Owner-meeting prep (originally planned as Session 23) deferred to Session 24 pending audit of scope docs against the new archive.

    **(1) Scoping.** Josh asked to collect integration/technical details for three partners: Fever (business.feverup.com/brand-partnerships/), WeLevel (welevel.net), Supabase (supabase.com/docs). Entered plan mode. Three parallel Explore agents surveyed public docs per vendor. Confirmed three scoping decisions with Josh via AskUserQuestion: (a) WeLevel has zero API docs of its own — it's a white-label reseller of GoHighLevel — so GHL docs archived under `welevel/` subfolder; (b) native formats with per-vendor README (not consolidated markdown or HTML archives); (c) both Supabase `llms-full.txt` canonical export AND 8 targeted pages for the stack in use.

    **(2) Plan.** Written to `~/.claude/plans/i-am-working-on-harmonic-allen.md`. Approved. User opted into auto mode.

    **(3) First pass — direct downloads.** `curl` pulled Fever's Reporting API OpenAPI 3.0 JSON spec (173KB, 13 paths, v1.5.0, title "Fever - Reporting API") from `data-reporting-api.prod.feverup.com/v1/openapi.json` — this is the authoritative integration contract for MVP polling, confirmed by internal analysis doc. Also pulled Supabase's flat docs export `supabase.com/llms-full.txt` (4.9MB, 133,112 lines).

    **(4) First pass — WebFetch parallelism.** Fired 14 parallel `WebFetch` calls: 2 Fever marketing pages, Fever's AsyncAPI specs index, WeLevel landing, 3 GHL pages, 8 Supabase docs. 11 succeeded, 3 returned SPA shells with empty bodies — `welevel.net/` (marketing SPA; no technical substance anyway), `marketplace.gohighlevel.com/docs/oauth/Overview`, and `highlevel.stoplight.io/docs/integrations/`. Wrote stubs for the three SPA-blocked pages preserving URLs for browser access later. All other pages written as markdown with YAML frontmatter (source URL, fetch date, purpose).

    **(5) First pass — output.** 21 files committed: top-level `partner-docs/README.md`, `fever/` (README + OpenAPI JSON + 4 markdown), `supabase/` (README + llms-full.txt + 8 targeted pages), `welevel/` (README + welevel-landing stub + GHL developers index + two stubs for SPA-blocked GHL pages).

    **(6) Josh asked for more GHL sources.** Probed alternatives: `public-api.gohighlevel.com/openapi.json` returned `200 OK` with 8062 bytes but body was an HTML SPA shell — `curl` HTTP status is insufficient to verify a JSON spec. Stoplight export URLs (`/api/v1/projects/.../export`, `/export/public-api-v2.yaml`) returned 404. `services.leadconnectorhq.com/openapi.json` returned 404.

    **(7) Jackpot: `github.com/GoHighLevel/highlevel-api-docs`.** Discovered GHL's official API v2 documentation repo (108 stars, CC0-1.0 licensed) — this is the upstream source Stoplight renders. Pulled the entire repo as a tarball (293KB gzipped, 3.0MB extracted, 128 files) and placed at `welevel/ghl-api-v2-docs/`. Contents: 36 OpenAPI 3.0 JSON specs under `apps/` (including `contacts.json` (19 paths), `conversations.json` (17), `calendars.json` (20), `locations.json` (16), `custom-fields.json` (5), `oauth.json` (3), `workflows.json` (1), plus 29 others); 7 OAuth markdown docs (`Overview.md`, `Authorization.md`, `Scopes.md` + `ScopesOld.md`, `Billing.md`, `ExternalAuthentication.md`, `WebhookAuthentication.md`, `Faqs.md`); 57 webhook event payload schemas under `docs/webhook events/`; `common/common-schemas.json`; `toc.json` (Stoplight table of contents); models, assets. All JSON specs parse cleanly.

    **(8) Also pulled from GHL GitHub.** `highlevel-api-sdk/README.md` (439 lines — official TypeScript/JavaScript SDK with built-in auth, error handling, automatic token refresh); `oauth-demo/README.md` (4 lines — pointer to a Loom video walkthrough).

    **(9) Cleanup.** Removed two obsolete stubs (`welevel/ghl-oauth-overview.md`, `welevel/ghl-integrations-overview.md`) — upstream source now fully archived. Rewrote `welevel/README.md` to describe the full archive structure, call out the 8 OAuth markdown files, list the 36 OpenAPI specs with per-spec relevance tags, and provide a recommended reading order for MVP build. Updated top-level `partner-docs/README.md` to flag the SPA-gap as resolved.

    **(10) Gaps still not archived.** `help.gohighlevel.com` support articles (non-API, user-facing); `marketplace.gohighlevel.com` logged-in app listings; `ideas.gohighlevel.com` feature requests; public Postman collection (not located); partner-authenticated Fever resources (`partners.feverup.com` FeverZone portal, `feverpartners.zendesk.com`). URLs preserved in `fever/login-gated-urls.md` for post-contract follow-up.

    **Key insights.**
    - WeLevel publishes zero API docs of its own. Every line of GHL integration code points at GHL's own docs regardless of what PL calls the vendor.
    - Fever's Reporting API OpenAPI is publicly downloadable as JSON despite the docs page (ReDoc) being JS-rendered — this was not obvious from earlier WebFetch attempts.
    - Supabase publishes a single flat `llms-full.txt` canonical export. For LLM-driven work this is the single highest-leverage artifact.
    - GHL publishes their entire public API v2 docs as a CC0-licensed GitHub repo. This IS the Stoplight upstream. Any future partner with a Stoplight portal is worth searching GitHub for the same pattern.
    - `curl` HTTP 200 + nonzero body size is not proof of a valid spec. SPA shells return 200 with HTML. Always parse-check JSON artifacts (`python3 -c "import json; json.load(open(...))"`).

    **Files created.**
    - `01-planning/puttshack-mvp/partner-docs/` (new directory tree, 150 files, 8MB)
      - `README.md` (top-level index)
      - `fever/README.md`, `fever/reporting-api-openapi.json`, `fever/async-api-specs-index.md`, `fever/brand-partnerships.md`, `fever/affiliates.md`, `fever/login-gated-urls.md`
      - `supabase/README.md`, `supabase/llms-full.txt`, `supabase/nextjs-tutorial.md`, `supabase/nextjs-quickstart.md`, `supabase/auth-google.md`, `supabase/auth-apple.md`, `supabase/auth-facebook.md`, `supabase/row-level-security.md`, `supabase/realtime-postgres-changes.md`, `supabase/rest-api.md`
      - `welevel/README.md`, `welevel/welevel-landing.md`, `welevel/ghl-developers-index.md`, `welevel/ghl-sdk-typescript-README.md`, `welevel/ghl-oauth-demo-README.md`
      - `welevel/ghl-api-v2-docs/` (128 files: 36 OpenAPI specs, 7 OAuth markdown, 57 webhook event schemas, common schemas, toc, license, etc.)
    - `~/.claude/plans/i-am-working-on-harmonic-allen.md` (plan file from plan mode — outside project tree)

    **Files removed.** `welevel/ghl-oauth-overview.md` (stub, superseded by tarball), `welevel/ghl-integrations-overview.md` (stub, superseded by tarball).

    **Files changed.** `docs/PROJECT-NOTES.md` (this entry), `docs/next-session-prompt.md` (rewritten for Session 24 audit).

    **Deferred.** Owner-meeting prep (originally Session 23 plan: lock Technology Plan, lock MVP scope, update screens / deck / flow diagrams) — moved to Session 25+ after the audit in Session 24 establishes whether any technology assumptions need revision.

    **Status.** Partner-docs archive complete and indexed. Ready for Session 24 — audit `Technology-Plan.md`, `MVP-Screen-Scope.md`, `Product-Summary.md`, and `Risk-Mitigation-Plan.md` against the archived partner docs to identify corrections, gaps, or confirmations before owner-meeting prep resumes.

---

24. **Session 24: Partner-docs scope audit (Apr 18, 2026).** Cross-checked `Technology-Plan.md`, `Product-Summary.md`, `MVP-Screen-Scope.md`, `Risk-Mitigation-Plan.md`, `Fever-API-Integration-Reference.md`, `architecture-review-synthesis.md`, `docs/WeLevel-Dashboard-Reference.md`, and `diagrams/data-model.md` against the offline partner-docs archive built in Session 23. Three parallel Explore agents (Fever thorough, WeLevel/GHL focused, Supabase focused) produced a 27-delta list tagged by severity (P0/P1/P2) and existing PL-XXX IDs.

    **Output.** One new doc: `01-planning/puttshack-mvp/partner-docs-audit.md` (33 KB, 27 deltas: 3 corrections + 6 gaps for Fever, 3 corrections + 6 gaps for WeLevel/GHL, 2 corrections + 8 gaps for Supabase, plus per-vendor confirmations and a Session 25 Propagation Hints table mapping each delta to downstream docs).

    **Key findings (P0 list).** C-F-1: phone is not in the Fever Reporting API schema (R4 identity key must change). G-F-1: Fever Reporting API uses a two-call async search pattern. G-F-2: `Buyer.email` and `Owner.email` are both nullable on every Fever record. G-F-3: no public Fever webhooks. G-W-1: GHL `locationId` is mandatory on every call, requires persistent storage. G-W-2: GHL webhook signature is RSA-SHA256 (not HMAC). G-S-1: Apple OAuth requires 6-month `.p8` rotation + name-only-on-first-signin. G-S-5: Supabase Realtime DELETE events cannot be filtered. Plus the official GHL TypeScript SDK handles token refresh, signature verification, and AppInstall/Uninstall lifecycle out of the box.

    **Files changed.** `docs/PROJECT-NOTES.md` (this entry), `01-planning/puttshack-mvp/partner-docs-audit.md` (new), `docs/next-session-prompt.md` (rewritten for Session 25 propagation + owner-meeting prep).

    **No edits** to `Technology-Plan.md`, `Product-Summary.md`, `MVP-Screen-Scope.md`, or `Risk-Mitigation-Plan.md` this session. Those are Session 25 targets.

    **Status.** Audit complete. Ready for Session 25 to triage deltas with Josh and propagate into plan docs.

---

25. **Session 25: Apply audit deltas + owner-meeting brief (Apr 18, 2026).** Brief-first, minimal-propagation session. Owner meeting with Amanda + Bryan scheduled the same day (3–6 hours out), so the session prioritized the meeting brief and applied only the audit deltas that change the owner-facing story. Full P1/P2 propagation deferred to Session 26 by design.

    **(1) Meta-decisions locked in** via AskUserQuestion. GHL API client: adopt the official TypeScript SDK (resolves C-W-1 token rotation, G-W-2 RSA signature verification, G-W-4 AppInstall variants, and part of G-W-1 locationId lifecycle through the SDK's built-in handlers). `fever_staging` upsert: Postgres function with raw SQL `INSERT ... ON CONFLICT (fever_transaction_id) DO UPDATE`. PROPOSED PL-NEW items fold into existing scope rows: Fever async-search runbook → PL-015, GHL OAuth token persistence → PL-021, Apple OAuth maintenance runbook → PL-008. No new scope-tracker rows created this session.

    **(2) P0 triage.** All 8 P0s treated as accepted-as-factual (each cited a specific OpenAPI line or vendor doc; the question was timing, not correctness). Split by owner-meeting relevance:

    | ID | Severity | Disposition | File touched |
    |---|---|---|---|
    | C-F-1 (Phone not in Fever) | P0 | Applied | Technology-Plan §2, §4 R4 |
    | G-F-2 (Email nullable; admin-review queue) | P0 | Applied | Technology-Plan §4 (new Partial-PII handling subsection) |
    | G-F-3 (No Fever webhooks) | P0 | Applied via brief contract asks | Owner-meeting brief |
    | G-F-4 (Data-freshness lag) | P1 promoted | Applied via brief contract asks | Owner-meeting brief |
    | G-S-1 (Apple OAuth rotation + name capture) | P0 | Applied | Technology-Plan §4C, Risk-Mitigation Operational Maintenance Items |
    | G-S-5 (Realtime DELETE unfilterable) | P0 | Applied | Technology-Plan §4F (new soft-status dispute subsection) |
    | G-F-1 (Fever async-search runbook) | P0 | Deferred | Session 26 |
    | G-W-1 (`oauth_tokens` / `locations` table) | P0 | Deferred | Session 26 |
    | G-W-2 (GHL RSA webhook signature) | P0 | Deferred | Session 26 (SDK handles mechanics; doc language batches with other Risk-Mitigation D2 edits) |

    All 14 P1 items and 4 P2 items: deferred to Session 26.

    **(3) Doc propagation.** `Technology-Plan.md`: updated §2 Integration Points table line 139 (buyer vs. owner PII, phone not from Fever); rewrote §4 Identity Resolution Model (R4) three-layer key model around player-confirmed email as primary, phone as Player-Hub-captured tiebreaker; added new Partial-PII handling paragraph at end of §4; added Apple Sign-In operational notes at end of §4C (before §4C-2); added soft-status dispute resolution paragraph in §4F. `Risk-Mitigation-Plan.md`: added new Operational Maintenance Items section (before Implementation Sequence) covering Apple `.p8` rotation, Apple first-sign-in name capture, and Fever data-completeness monitoring.

    **(4) Owner-meeting brief** at `02-owner-meetings/2026-04-18-amanda-bryan-brief.md`. One-page summary + appendix. Focus per Josh's selection: decisions needed from Amanda/Bryan, Fever contract asks + risk posture, tech decisions recap. Not included: timeline/LOE impact (per Josh). Five concrete Fever contract asks: data-completeness SLA (≥95% non-null email on paid orders), data-freshness lag commitment on `CREATED_DATE_UTC`, webhook delivery as Phase 2 roadmap, per-attendee role flag on `OrderItem-Output`, credential provisioning + rotation cadence. Brand Voice applied (no em dashes, no banned words, active voice).

    **(5) Lab Note: audit "R4 in Risk-Mitigation" reference was misnamed.** The audit proposed edits to "Risk-Mitigation-Plan.md R4" under C-F-1. Risk-Mitigation-Plan has Risks 1–5 (by number), not an R4 subsection. The identity-model label "R4" comes from architecture-review-synthesis and appears only in Technology-Plan. All identity-strategy text now lives in Technology-Plan §4 R4. Risk-Mitigation Risk 5 Section E ("Protect the data relationship") already contained consistent language ("capture player identity through the PL onboarding form: email + phone collected independently") and did not need a rewrite.

    **(6) Files changed.**
    - `01-planning/puttshack-mvp/Technology-Plan.md`: §2 Integration Points, §4 R4 + new Partial-PII subsection, §4C Apple Sign-In notes, §4F soft-status dispute paragraph.
    - `01-planning/puttshack-mvp/Risk-Mitigation-Plan.md`: new Operational Maintenance Items section.
    - `02-owner-meetings/2026-04-18-amanda-bryan-brief.md`: new.
    - `docs/next-session-prompt.md`: rewritten for Session 26.
    - `docs/PROJECT-NOTES.md`: Session 24 + Session 25 entries added.

    **(7) Files intentionally not modified.** `scope-tracker.html`, `Product-Summary.md`, `MVP-Screen-Scope.md`, `diagrams/data-model.md`, `Fever-API-Integration-Reference.md`, `architecture-review-synthesis.md`, `docs/WeLevel-Dashboard-Reference.md`. All deferred to Session 26.

    **(8) Meeting outcome.** _(To be captured after the meeting. Amanda + Bryan brief is the input; outcomes go into the brief's "Meeting outcome" section and get summarized into the Session 26 entry at that session's start.)_

    **Status.** Story-changing P0 deltas propagated. Owner-meeting brief shipped. Session 26 is a focused propagation session (remaining 3 P0 internals + 14 P1 + 4 P2 items across Technology-Plan, Risk-Mitigation, scope-tracker, data-model, and light touches to Product-Summary / MVP-Screen-Scope).

---

26. **Session 26b: Audit propagation + scope tracker xlsx migration (Apr 18, 2026).** Propagation pass applying Session 26a Phase 0 decisions to the doc surface. Scope tracker migrated from HTML to xlsx as the new canonical source of truth. Slide-by-slide assessment of `the-player-hub.pptx` produced for the same-day owner meeting. Auto mode active throughout.

    **(1) Phase 0 decisions applied this session** (locked in Session 26a; this session propagates them):
    - **Identity model flipped to email-primary, phone-tier-2.** 3-tier model: email is the authoritative key (tier 1), phone (required at profile creation) disambiguates email collisions (tier 2), name + creation-timestamp window resolves remaining ambiguity (tier 3), admin merge UI is the final fallback. This is the single largest narrative change from the original phone-primary plan.
    - **Phone REQUIRED at profile creation on every creation path.** Hub onboarding (P3), invite registration (P4), walk-up, and admin Create Player (A5) all enforce the same rule. No "phone pending" state. Profile Edit (P12) rejects attempts to clear phone. Inline validation blocks submission on missing/invalid phone.
    - **Fever ingestion: polling-permanent for MVP.** Reporting API (OAuth 2.0 password grant) with the two-call async-search pattern (POST `/reporting/search` → poll GET `/reporting/search/{job_id}/results`). Webhook migration deferred to Phase 2 (R5). Filtering constraints (event_id required, max 7-day window) documented in admin runbook.
    - **`fever_staging` upsert via `upsert_fever_staging` Postgres function.** `INSERT ... ON CONFLICT (fever_transaction_id) DO UPDATE`, called from Next.js via `supabase.rpc()`.
    - **Score disputes: soft-status contract.** `scores.score_status` enum (`valid | pending_verification | disputed | disputed_overridden`). Override is a soft-status action — original row UPDATEd to `disputed_overridden`, replacement row INSERTed with `supersedes` FK pointing at the overridden row. **Never DELETE from `scores`**. Clients subscribe to INSERT and UPDATE only (Supabase Realtime cannot filter DELETE events).
    - **GHL official TypeScript SDK adopted** (`@gohighlevel/api-client`). Replaces hand-rolled fetch wrapper. SDK handles token rotation, signature verification, AppInstall/AppUninstall lifecycle. `oauth_tokens` table keyed on GHL `location_id`. Webhook replay protection via `webhookId` dedupe + 5-min timestamp window. RSA-SHA256 signature verification. ContactDndUpdate webhook preferred over ContactUpdate for DND/bounce/unsubscribe-specific changes.
    - **Supabase SSR conventions.** `createBrowserClient` / `createServerClient` + `getClaims()` (not `getSession()`). RLS predicates wrap `auth.uid()` as `(select auth.uid())` for plan-time evaluation. Apple Sign-In `.p8` 6-month rotation runbook. Google One-Tap with FedCM flag enabled.

    **(2) Meeting outcome from `02-owner-meetings/2026-04-18-amanda-bryan-brief.md`.** _Blank as of session start — meeting hadn't taken place yet. The brief's "Meeting outcome" section was empty. Outcome capture deferred; Session 27 will pick up any final decisions from owner conversations._

    **(3) Doc propagation completed.**

    `01-planning/puttshack-mvp/Technology-Plan.md`:
    - §4 R4 rewritten to 3-tier identity model (email primary, phone tier-2, name+timestamp tier-3, admin merge fallback).
    - §1 partner table — added `oauth_tokens` reference for GHL.
    - §3 data model — added `oauth_tokens` row + new "RLS Performance Conventions" subsection covering `(select auth.uid())` wrapping.
    - §2 integration points — buyer/owner PII clarified, Fever async-search call pattern documented, GHL TypeScript SDK adoption noted.
    - §4B — Fever async-search runbook (5 numbered steps, filtering constraints).
    - §4C — Supabase SSR conventions, `getClaims()` vs `getSession()`, Google One-Tap FedCM flag.
    - §4C-2 — buyer/owner clarification.
    - §4K — Workflow ownership split + new "GHL Custom-Field Type Mapping" table 5.4 (TEXT, SINGLE_OPTIONS, PHONE, NUMERICAL, DATE, CHECKBOX).
    - New §4L "Integration Implementation Surface" — GHL TypeScript SDK, AppInstall/AppUninstall, replay protection, public-key rotation, ContactDndUpdate, Fever OAuth 2.0 password grant, GHL marketplace listing question.
    - §10 Open Questions — Q9 (GHL marketplace listing) added.

    `01-planning/puttshack-mvp/Product-Summary.md`:
    - FR-1 — flipped phone-primary to email-primary; added async-search + `upsert_fever_staging`.
    - Data Flow paragraph — same flip applied.
    - FR-10 — added soft-status dispute language with `score_status` enum and `supersedes` FK.
    - FR-21 — added `(select auth.uid())` and `getClaims()`.
    - FR-22 — new (phone required at profile creation).
    - FR-23 — new (GHL TypeScript SDK + ContactDndUpdate).

    `01-planning/puttshack-mvp/MVP-Screen-Scope.md`:
    - P3 (Profile Registration) — phone REQUIRED with inline validation, no "phone pending" state.
    - A5 (Player Management) — added Create Player flow enforcing phone-required.
    - A8 (Dispute Queue) — soft-status dispute resolution language with `score_status` enum and `supersedes` FK.
    - P12 (Profile Edit) — phone remains required, edit form rejects clearing.

    **(4) Scope tracker migration: HTML → xlsx.** Built `01-planning/puttshack-mvp/scope-tracker.xlsx` as the new canonical source of truth. 88 PL-XXX rows extracted from `scope-tracker.html`, with Session 26 scope-text updates baked into PL-007, PL-008, PL-015, PL-020, PL-021, PL-022, PL-042, PL-080, PL-082, PL-084, PL-088, PL-089, PL-090-new, PL-098. Workbook structure: README sheet (Session 26 Phase 0 changelog + usage notes), Scope sheet (8 columns: ID, Category, Title, Description, Status, Phase, Owner, Notes — frozen header + ID column, autofilter enabled, status/phase color-coded), By-Status sheet (`COUNTIF` formulas), By-Phase sheet (`COUNTIF` formulas). 10 formulas, zero formula errors confirmed via `recalc.py`. Old HTML moved to `01-planning/puttshack-mvp/_archive/scope-tracker-deprecated.html` with a red deprecation banner injected immediately after `<body>` and a "[DEPRECATED]" prefix added to `<title>`.

    **(5) Outstanding `scope-tracker.html` references** (deferred to Session 27 cleanup, not rewritten this session):
    - `01-planning/puttshack-mvp/README.md:12` — "scope-tracker.html | Interactive scope tracker. Source of truth..."
    - `01-planning/puttshack-mvp/partner-docs-audit.md:6, 292`
    - `01-planning/puttshack-mvp/architecture-review-synthesis.md:34`
    - `01-planning/puttshack-mvp/_archive/02-veronica-exchanges/veronica-technical-update.md:15`
    - `01-planning/puttshack-mvp/_archive/folder-streamlining-recommendation.md` (5 references)
    - `01-planning/puttshack-mvp/_archive/03-review-drafts/Validation-Report.md:17`
    - `02-owner-meetings/2026-04-18-amanda-bryan-brief.md:79`
    - `.claude/HANDOFF.md:34, 106`
    - `docs/PROJECT-NOTES.md` — multiple historical session entries (do not rewrite — historical accuracy)
    - `docs/next-session-prompt.md` — superseded by Session 27 rewrite below

    **(6) Player Hub deck assessment.** Read `02-owner-meetings/the-player-hub.pptx` (20 slides) and produced a slide-by-slide assessment at `02-owner-meetings/the-player-hub-assessment-2026-04-18.md`. **Two issues found:**
    - Slide 6 ("Q1 · Registration Data") — **must-fix.** Reads "R4 identity resolve — Phone is primary. Email is secondary." This is now inverted. Suggested rewrite: "Email is primary. Phone is the tier-2 tiebreaker (required at profile creation). Admin manual-merge is the fallback."
    - Slide 20 ("Architecture · Six systems, one brain") — should-fix. Reads "↑ 5-MIN POLLING" which contradicts Slide 6's "Fever API poll 30–60 min." Suggested rewrite: "↑ 30–60 MIN POLLING" or drop the cadence number from the appendix slide.
    - Slides 7, 10, 17 flagged for verbal augmentation (phone-mandatory framing, soft-status dispute answer, Apple `.p8` rotation + Google FedCM + Facebook App Review + GHL SDK readiness). Other 15 slides hold.

    **(7) Files changed.**
    - `01-planning/puttshack-mvp/Technology-Plan.md` (10+ edits across §1, §2, §3, §4 R4, §4B, §4C, §4C-2, §4K, new §4L, §10).
    - `01-planning/puttshack-mvp/Product-Summary.md` (FR-1, Data Flow, FR-10, FR-21, new FR-22, new FR-23).
    - `01-planning/puttshack-mvp/MVP-Screen-Scope.md` (P3, A5, A8, P12).
    - `01-planning/puttshack-mvp/scope-tracker.xlsx` (new — 88 rows, 4 sheets, 10 formulas, zero errors).
    - `01-planning/puttshack-mvp/_archive/scope-tracker-deprecated.html` (moved + deprecation banner).
    - `01-planning/puttshack-mvp/scope-tracker.html` (deleted from active tree).
    - `02-owner-meetings/the-player-hub-assessment-2026-04-18.md` (new — 20-slide assessment).
    - `docs/PROJECT-NOTES.md` (this entry).
    - `docs/next-session-prompt.md` (rewritten for Session 27).

    **(8) Files intentionally not modified.** `Risk-Mitigation-Plan.md` (G-W-2 RSA webhook + G-S-2 Facebook App Review batched into Session 27), `diagrams/data-model.md` (oauth_tokens, RLS perf indexes, `mv_standings` publication, `supersedes` FK, `fever_staging` upsert function — all batched into Session 27), `the-player-hub.pptx` (assessment only, no edits per scope), `architecture-review-synthesis.md`, `Fever-API-Integration-Reference.md`, `partner-docs-audit.md`, `docs/WeLevel-Dashboard-Reference.md`.

    **Status.** Phase 0 decisions propagated to the three primary plan docs. Scope tracker now lives in xlsx. Player Hub deck has a documented pre-meeting fix list. Session 27 picks up Risk-Mitigation, data-model diagram, the residual `scope-tracker.html` references in active docs, any meeting outcomes from today's owner conversation, and development kickoff.

27. **Session 27: Residual propagation + dev kickoff (Apr 18, 2026).** Eight-phase session that closed every remaining plan-level audit item and flipped the project into a build posture. Auto mode active throughout.

    **(1) Admin Responsibilities list (Phase 1).** Pulled admin-relevant rows from `scope-tracker.xlsx` via openpyxl, grouped by Pre-season / League night / Between sessions and ongoing, and landed a flat 61-bullet reference at `02-owner-meetings/admin-responsibilities.md`. No RACI, no priority, no effort columns. Source list at top, Notes-on-scope footer calling out PL-086 (weekly remote admin operator) as the still-open question behind the list.

    **(2) Open-questions review (Phase 2).** Ten new questions (Q47 through Q56) appended to PROJECT-NOTES Open Questions and captured as a standalone file at `02-owner-meetings/open-questions-2026-04-18.md`. File includes PL recommendations per question, carried-forward items (PL-011 Fever ticketing, PL-018 cancellation, PL-025 QR destination, PL-032 friend groups, PL-035 Puttshack dates, PL-063 GHL Community, PL-092 insurance, PL-094 acquisition), Phase 0 awareness notes, and the two Player Hub deck corrections (Slide 6 must-fix, Slide 20 should-fix).

    **(3) Meeting outcome capture (Phase 3).** Owner meeting scheduled same-day had not yet occurred at session start. Updated the "Meeting outcome" section of `02-owner-meetings/2026-04-18-amanda-bryan-brief.md` from an empty placeholder to a clearer awaiting-capture note listing the four specific items needed: owner decision on each Fever ask (lead + date + written/verbal), answers to Q47-Q56, decisions on carried items, follow-ups before Session 28.

    **(4) Risk-Mitigation-Plan.md edits (Phase 4).** Tightened the Fever status paragraph to reflect polling-permanent Phase 0 language ("polling the Reporting API every 30-60 min is permanent for MVP"). Added two new subsections under Operational Maintenance Items: "GHL Webhook Signature and Replay Protection (G-W-2)" splitting ownership between the official TypeScript SDK (RSA-SHA256 signature verification, token refresh, AppInstall/AppUninstall lifecycle) and PL (public-key rotation runbook, `webhookId` dedupe + 5-minute timestamp replay protection), and "Facebook Sign-In: App Review Pending (G-S-2)" documenting the two launch paths (Path A ship with Google + Apple only, Path B delay launch) and mitigation steps. File grew 445 -> 477 lines, zero em dashes in new content.

    **(5) Data-model diagram updates (Phase 5).** `diagrams/data-model.md` refreshed to reflect every Phase 0 decision. Header date bumped to 2026-04-18. Scores ASCII box now shows `score_status` enum values (valid / pending_verification / disputed / disputed_overridden) and the `supersedes` FK (self-referential, nullable, set on the override row). `fever_staging` box flipped to show `fever_transaction_id` as the `ON CONFLICT` key, with email as tier 1 / phone tier 2 / name + creation-timestamp tier 3. New `oauth_tokens` box added (location_id unique, refresh_token, expires_at, scopes, install/uninstall lifecycle). Two new relationship rows (GHL location : oauth_tokens 1:1, Score overridden : replacement 1:1). Key Design Decisions 5-14 rewritten to add: soft-status dispute rule (never `DELETE FROM scores`), `upsert_fever_staging` function signature block, `oauth_tokens` description, `(select auth.uid())` RLS performance convention, `mv_standings` + `supabase_realtime` publication note.

    **(6) Stale scope-tracker.html references rewritten (Phase 6).** Five of the six known active-tree references rewritten to point at `scope-tracker.xlsx`: `01-planning/puttshack-mvp/README.md:12`, `01-planning/puttshack-mvp/partner-docs-audit.md:6`, `01-planning/puttshack-mvp/partner-docs-audit.md:292`, `01-planning/puttshack-mvp/architecture-review-synthesis.md:34`, `02-owner-meetings/2026-04-18-amanda-bryan-brief.md:79`. The sixth file, `.claude/HANDOFF.md` (lines 34 and 106), could not be edited; `.claude/` resolves to a protected session-internal location and is not writable from this session. Flagged as a residual for an out-of-session cleanup. Grep across the active tree confirms no other `scope-tracker.html` references remain outside `_archive/` and historical PROJECT-NOTES session entries (which correctly describe past state).

    **(7) Development kickoff (Phase 7).** New `03-dev/` directory created. Five files shipped:
    - `03-dev/README.md`: directory purpose, what's here, what's deferred, conventions recap.
    - `03-dev/migrations/0001_initial_schema.sql`: first Supabase migration. Creates `players` (email-primary identity, phone required with E.164 constraint), `oauth_tokens` (per-location GHL OAuth state), `webhook_replays` (24-hour dedupe ledger), `fever_staging` + `upsert_fever_staging(payload jsonb)` function, `leagues` + `seasons` + `league_nights`, `scores` with `score_status` enum + self-referential `supersedes` FK, `mv_standings` materialized view added to `supabase_realtime` publication, RLS policies wrapping `auth.uid()` as `(select auth.uid())` with covering indexes on every RLS-referenced column, `updated_at` triggers.
    - `03-dev/runbook-external-setup.md`: step-by-step for creating Supabase project, GitHub repo + Vercel project, Stripe test account, Google OAuth + FedCM, Apple `.p8` key (with 2026-10-18 rotation reminder), Facebook App Review submission (async, runs first). Includes an executable checklist.
    - `03-dev/scaffold-plan.md`: Session 28 scaffold commands. Monorepo layout (`apps/hub` Next.js 15 App Router, `packages/db` generated types, `packages/ui` shared components), `pnpm-workspace.yaml`, `turbo.json`, three Supabase client files (`client.ts` / `server.ts` / `admin.ts` with eslint guard), `.env.local.example`.
    - `03-dev/screens/P1-sign-in.md` and `03-dev/screens/P3-profile-registration.md`: screen specs for the first two screens Session 28 will build. P1 Sign-In handles Google + Apple live, Facebook stubbed behind `FEATURE_FACEBOOK_AUTH` until App Review clears, email magic-link fallback. P3 Profile Registration enforces the phone-required invariant (PL-080) at every entry path (fresh OAuth, incomplete-profile resume, invite link) with E.164 normalization and a 409 conflict response for phone collisions.

    **(8) Files intentionally not modified.** `scope-tracker.xlsx` (no scope changes this session; only doc propagation), `Product-Summary.md`, `MVP-Screen-Scope.md`, `Technology-Plan.md`, `the-player-hub.pptx`, `Fever-API-Integration-Reference.md`, `.claude/HANDOFF.md` (protected path).

    **(9) Residuals for future sessions.**
    - `.claude/HANDOFF.md` lines 34 and 106 still reference `scope-tracker.html`. Not editable in this session. Out-of-session cleanup.
    - Meeting outcome from the 2026-04-18 owner conversation still awaiting capture. Session 28 will pick up any decisions.
    - Facebook App Review is a 1-5 business day async. Runbook covers submission; Session 28 or 29 will unflag the Facebook sign-in button when approval lands.

    **Files created:** `02-owner-meetings/admin-responsibilities.md`, `02-owner-meetings/open-questions-2026-04-18.md`, `03-dev/README.md`, `03-dev/migrations/0001_initial_schema.sql`, `03-dev/runbook-external-setup.md`, `03-dev/scaffold-plan.md`, `03-dev/screens/P1-sign-in.md`, `03-dev/screens/P3-profile-registration.md`. **Files changed:** `docs/PROJECT-NOTES.md` (Q47-Q56 added, Session 27 entry appended, next-session planned entry for Session 28), `docs/next-session-prompt.md` (rewritten for Session 28), `01-planning/puttshack-mvp/Risk-Mitigation-Plan.md` (G-W-2 + G-S-2 subsections), `01-planning/puttshack-mvp/diagrams/data-model.md` (oauth_tokens + score_status + supersedes + upsert function + RLS perf + mv_standings publication), `01-planning/puttshack-mvp/README.md` (scope-tracker reference), `01-planning/puttshack-mvp/partner-docs-audit.md` (two scope-tracker references), `01-planning/puttshack-mvp/architecture-review-synthesis.md` (scope-tracker reference), `02-owner-meetings/2026-04-18-amanda-bryan-brief.md` (meeting outcome placeholder + scope-tracker reference).

    **Status.** Planning phase closed. Next session writes code.

28. **Session 28: Skinny MVP pivot assessment + architecture tradeoff investigation (Apr 19–20, 2026).** Cowork session that paused the dev kickoff originally planned for Session 28 and instead evaluated a proposed architectural pivot. Owners (via Josh) floated a "Skinny MVP" — configuration-only stack (Fever + GHL + Google Sheets + published leaderboard + on-site coordinator) for Season 1, eliminating the Player Hub PWA and Supabase build entirely. Session produced two docs, then mapped a spectrum of five architectures with hour estimates and tradeoffs to support a pivot decision.

    **(1) Skinny MVP assessment.** Authored `01-planning/puttshack-mvp/Skinny-MVP-Assessment.md`. Verdict: feasible, 5–10x effort reduction vs. prior Player Hub plan (~50–100 hrs of mostly non-dev work vs. 255–362 hrs for Full Hub or 255–362 hrs for Website MVP), pending six validation yeses. Eliminates Supabase-as-system-of-record, Player Hub PWA, Fever Reporting API polling, GHL bounce/unsubscribe sync, Facebook App Review, Apple `.p8` rotation, OAuth providers, partner verification auto-lock, dispute queue, invite-link signing-secret rotation, and the custom admin dashboard. De-risks the two biggest blockers (Fever signing timeline becomes less urgent; identity-model tier-4 admin merge becomes academic — coordinator absorbs edge cases in person). Flagged direct conflicts with prior Agreed Decisions: pairings/partners/tee times (silently dropped in the Skinny narrative), phone-required-at-Hub-onboarding (going optional reopens identity reconciliation), and partner-verification + photo evidence (drop means coordinator becomes the verification layer). Flagged nine hidden-complexity gaps, with the tokenized no-login "personal page" in GHL called out as the single biggest unknown.

    **(2) Validation questions doc.** Authored `01-planning/puttshack-mvp/comms/skinny-mvp-validation-questions.md` with six questions organized by stakeholder for parallel outreach (target: one week). Q1 (personal page in GHL) + Q2 (A2P 10DLC SMS registration) for WeLevel. Q3 (daily CSV export) for Fever. Q4 (QR-at-bay placement) + Q6 (waiver handling) for Puttshack. Q5 (partners + tee times in S1 scope) for Owners, with Josh's proposed resolution pre-drafted: best-effort grouping, no tee times, friend requests captured as free text, one-way requests honored, multi-ticket buyers route through same intake flow. Status-tracker table at top with dates (Q5 by 2026-04-22; others by 2026-04-26).

    **(3) Pairings resolution language added.** Owner-sign-off language for Q5 written verbatim per Josh's framing: "Being grouped with friends. If a player asked to be grouped with specific people on the intake form, we do our best to put them on the same bay when we send the roster to Puttshack... If we can't honor a request in a given week (bay capacity, solo buyers needing a spot, late arrivals), we rotate fairly and try again the following week. The pre-night reminder tells each player who they're grouped with so there are no surprises at the door." Both docs updated to reflect this as the proposed resolution (not the binary A-vs-B I initially drafted).

    **(4) Effort-estimate defense.** Josh challenged the 5–10x claim. Re-accounted honestly: raw hours are 3–5x (50–100 hrs Skinny vs. 255–362 hrs Full Hub), but two additional multipliers make the felt difference larger — work type (Skinny is config Amanda/Bryan/Josh can do; Full requires a developer) and sequential dependencies (Supabase → migrations → auth → screens → API wiring → admin dashboard, each gated on the previous). The "5–10x" label collapses those three axes.

    **(5) Architecture spectrum mapped.** Five architectures evaluated with hour estimates and tradeoffs:
    - **Skinny MVP** (50–100 hrs) — configuration only. Personal page in GHL is the open question.
    - **Sheet-Only Lite** (~80–140 hrs) — everything in one Google Sheet, token-in-URL auth signed by Apps Script secret, Apps Script as full backend. No Supabase. Lowest scaling ceiling; highest on-night concurrency risk (Session 10 Risk 2 — Apps Script cold starts + concurrent writes).
    - **Player Hub Lite** (92–145 hrs) — Supabase canonical, magic-link auth only (no OAuth), 30-sec polling leaderboard (no Realtime), Fever CSV (no API), Supabase Studio + read-only Sheet mirror for admin, "name your friends" intake (no invite flow), no partner verification. Preserves the architecture that scales to Season 2 without rework.
    - **Sheet-Primary Lite** (94–150 hrs) — Supabase for identity/auth only, Google Sheet canonical for scores + leaderboard, Apps Script bridges Hub to Sheet, Amanda + Bryan edit cells directly during league night. Apps Script load risk on critical path.
    - **Full Player Hub** (255–362 hrs) — prior agreed plan. Supabase everywhere, full OAuth (Google + Apple + Facebook), Realtime leaderboard, Fever API polling, custom admin dashboard, partner verification with auto-lock, multi-ticket invite flow.

    **(6) Apple Developer Account + auth.** Josh noted he has an Apple Developer Account. Confirmed this does NOT change the Season 1 recommendation. Magic-link still wins for any Lite architecture because: lowest friction, removes silent `.p8` rotation failure mode, solves the Fever-OAuth-email mismatch edge case. Developer Account becomes load-bearing later (native iOS app in Season 2+, APNs, TestFlight, Face ID UX). Added a note to calendar-reminder the $99/yr renewal so the cert chain doesn't silently expire.

    **(7) Pros/cons across four architectures.** Structured comparison delivered for Full Player Hub, Player Hub Lite, Sheet-Primary Lite, and Sheet-Only Lite. Synthesis framing: the Lite variants cluster within ~60 hours of each other — decide on the question each answers, not on hours. Player Hub Lite answers "cheapest path that scales cleanly." Sheet-Primary Lite answers "how do I give Amanda/Bryan direct edit control on league night." Sheet-Only Lite answers "strip to one system, accept future rewrite." Full Hub only answers "spend 250+ hrs now to avoid rebuilding later" — justified only if Fever signs soon and Season 2 is already committed. Stated lean: Player Hub Lite, pending confirmation Amanda/Bryan don't need direct edit rights on league night.

    **(8) Scope-tracker discipline not applied this session.** No PL-XXX IDs were updated. The architecture pivot has not been committed — it's still an investigation. If Skinny or a Lite variant is selected, a propagation pass (scope-tracker.xlsx first, then downstream docs) is required before Session 29 starts work.

    **Files created this session:** `01-planning/puttshack-mvp/Skinny-MVP-Assessment.md`, `01-planning/puttshack-mvp/comms/skinny-mvp-validation-questions.md`. **Files changed:** `docs/PROJECT-NOTES.md` (this entry), `docs/next-session-prompt.md` (rewritten for Session 29 tradeoff continuation).

    **Deferred.** Session 28's original plan (environment setup, scaffold, P1/P3 build per `03-dev/`) is paused pending the Session 29 architecture decision. The `03-dev/` package remains intact and will apply unchanged if the Full Player Hub is re-selected; it will need edits (drop OAuth, drop Realtime, drop Fever API, trim migration) if a Lite variant is selected; it will be retired entirely if Skinny MVP lands.

    **Status.** Architecture pivot under active investigation. Five architectures mapped. Six validation questions out to stakeholders. Owner sign-off on Q5 (pairings) targeted for 2026-04-22, remaining five for 2026-04-26. Dev kickoff paused. No plan-doc propagation yet — the Agreed Decisions from Session 17 (Supabase as system of record, Player Hub architecture, OAuth, Realtime, Fever API) remain in force until a pivot is committed.

29. **Session 29: Architecture decision matrix → scoped variants → POC scaffold (Apr 20, 2026).** Cowork session that closed the Session 28 architecture investigation and produced the inputs needed for a Claude Code POC. Eight work streams.

    **(1) Decision matrix authored.** `01-planning/puttshack-mvp/architecture-decision-matrix.md` scored the five Session 28 architectures (Skinny, Sheet-Only Lite, Player Hub Lite, Sheet-Primary Lite, Full Player Hub) against eleven criteria with transparent weights. Under default weights plus a 2x multiplier on on-night operational risk, Hub Lite scored highest (49), Sheet-Primary Lite second (45), Full Hub third (43). Skinny and Sheet-Only Lite scored lowest on Season 2 reusability and operator risk respectively.

    **(2) Supabase Studio ruled out as operator surface.** Studio is a developer tool, not an operator tool: mobile-hostile layout, no undo, full superuser access, no audit trail at the row level. Unsuitable for Amanda + Bryan to use on a phone during a live 100-player league night. This ruling reshaped the Hub Lite variant — any Hub path in the MVP needs a thin Next.js `/admin` page, not raw Studio access.

    **(3) Three variants scoped.** `01-planning/puttshack-mvp/admin-surface-options.md` documents three viable MVP admin surfaces with ASCII stack diagrams, scope breakdowns, and hour estimates: **Variant A (Sheet-Primary Lite bare):** 70–110 hrs; operators edit Sheet cells directly; no Next.js admin. **Variant B (Sheet-Primary Lite + /admin):** 82–132 hrs; Sheet canonical, but operators use a thin Next.js `/admin` page for on-night edits. **Variant C (Hub Lite + /admin):** 100–161 hrs; Supabase canonical, `/admin` is the operator surface. Bare Sheet-Primary (Variant A) was explicitly declared **not an MVP endpoint** — raw-cell editing by non-technical operators on a phone during a live event is too risky. If Sheet-Primary wins, it wins as Variant B.

    **(4) Recommendation: Variant C (Hub Lite + /admin).** Four drivers: (i) only variant with low on-night operational risk, (ii) full audit trail on every admin action, (iii) single source of truth (no dual-schema maintenance), (iv) Season 2 extends rather than rewrites. Delta over Variant B is only 18–29 hrs at midpoint — small relative to the risk and maintenance savings. **But the recommendation is not a commit.** Josh explicitly stated he is not declaring Sheet-Primary Lite the loser and wants a POC to pressure-test the challenger first.

    **(5) POC scaffold authored.** `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs` — Google Apps Script that, when run against a blank Sheet, sets up the Sheet-Primary Lite spine: three tabs (Players, Scores, Leaderboard), 100 multicultural dummy players seeded (P001–P100) with E.164 phones rotating through area codes 212/312/415/617/702, emails with diacritic stripping via `String.prototype.normalize('NFD')`, and a formula-driven Leaderboard using `QUERY` with `LABEL` clause wrapped in `IFERROR`. Idempotent (temp-sheet trick to allow tab replacement). Helper `clearScores()` to reset between test runs.

    **(6) Schema corrected to Puttshack scoring model.** Initial scaffold used a 27-column Scores schema (hole_1..hole_18 + total). Josh flagged this was wrong — Puttshack is points-based and cumulative, not stroke-based, and users submit per-course (9-hole) totals, not per-hole. Schema reduced to 9 columns with a single `points` column. Leaderboard `QUERY` updated: `ORDER BY SUM(F) DESC` and renamed aggregate to `total_points`. This matches the `Scoring modes` + `Puttshack scoring` + `Score entry per course (9 holes)` Agreed Decisions.

    **(7) Throwaway Gmail account created for POC ownership.** Josh raised a concern about building the POC in his personal Gmail, since the Sheet will be shared with Amanda, Bryan, and Veronica. Walked through three tiers (Workspace best, free Gmail stopgap, personal account avoid). Amanda is on vacation — `@puttersleague.com` Workspace is blocked until she returns. Decision: Josh created a throwaway Gmail account to own the POC scope; Workspace migration is deferred until Amanda returns and a `@puttersleague.com` mailbox can be stood up. Josh reported "The account is live" at end of session.

    **(8) Mode handoff to Claude Code authored.** `01-planning/puttshack-mvp/HANDOFF.md` (relocated from write-protected `.claude/` directory; prior Session 20 handoff archived to `01-planning/puttshack-mvp/_archive/HANDOFF-2026-04-17-session20.md`). Seven numbered next steps for Claude Code: read inputs, write `poc-plan.md`, define the load test (100 concurrent writes in 30 min), define the dual-schema test, define the /admin-over-Sheets-API test, output a go/no-go rubric, do not build yet. Scope is planning-only; the actual POC build happens in a later session.

    **Scope-tracker discipline.** Still not applied — architecture pivot remains an investigation, no PL-XXX IDs updated. Propagation pass scheduled for Session 32 after POC verdict lands.

    **Files created this session:** `01-planning/puttshack-mvp/architecture-decision-matrix.md`, `01-planning/puttshack-mvp/admin-surface-options.md`, `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs`, `01-planning/puttshack-mvp/HANDOFF.md`, `01-planning/puttshack-mvp/_archive/HANDOFF-2026-04-17-session20.md`. **Files changed:** `docs/PROJECT-NOTES.md` (this entry + Last Updated line).

    **Deferred.** Vercel front-end design + deploy, and schema confirmation with stakeholders — both held pending the Gmail account being live. Now unblocked for Session 30.

    **Status.** Architecture investigation closed to three variants with an explicit recommendation (Variant C). POC is the open question. New Gmail account live. Handoff to Claude Code staged for Session 30 execution. The six Skinny MVP validation questions remain Open (Q5 target 2026-04-22, rest 2026-04-26). No Agreed Decisions changed this session — architecture pivot commit deferred until POC outcome.

30. **Session 30: Sheet-Primary Lite POC execution — Apps Script validation + Vercel leaderboard + stability findings (Apr 20, 2026) ~3:20 PM–~5:50 PM (~2h 30m).** Claude Code session executing the Session 29 handoff. Both threads landed green and produced a working end-to-end slice (Sheet → gviz → Vercel), but stability testing surfaced three independent failure modes that reshape the Variant B vs. C decision calculus before the Session 31 load test even runs.

    **(1) Thread 1 — Google Sheet + Apps Script scaffold, with immediate recovery friction.** Pasted `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs` into a fresh Sheet in the throwaway Gmail account. Initial `Extensions → Apps Script` click failed with "Sorry, unable to open the file at this time" — `script.google.com` was routing to the user's `/u/0/` default (personal Gmail) instead of the throwaway account that owned the Sheet. Multi-account browser session collision. Resolved by opening the Sheet in a dedicated Incognito window signed into only the throwaway account. First `setup()` run then failed at `setupScoresTab` with `Exception: Service Spreadsheets failed while accessing document` on the `ss.insertSheet('Scores')` call — the second of three consecutive tab insertions. Recovered by closing all tabs, waiting 30 seconds, reopening fresh, and re-running. `setup()` is idempotent (deletes named tabs before rebuilding), but failed mid-run left a partial state (Players built, Scores + Leaderboard missing, orphaned `_setup_temp_*` tabs) that required a second recovery pass. On successful run: 3 tabs (Players seeded P001–P100 with E.164 phones cycling area codes 212/312/415/617/702 and diacritic-normalized emails, Scores 9-column header, Leaderboard formula-driven).

    **(2) Schema correction — `WHERE B IS NOT NULL` → `WHERE F IS NOT NULL`.** Josh proposed a pre-populated roster admin workflow: before league night, admin creates 200 placeholder rows (100 players × 2 courses) with `player_id`, `player_name`, `league_night_id`, `course_id` filled; during the night, admins only type into the `points` column. Under the original filter, all 200 rows counted — every player showed `rounds_played: 2, total_points: 0` before the night started, and a player who finished C1 but not C2 showed `rounds_played: 2, total: 560, avg: 280` (garbage). Edited `sheet-primary-setup.gs` line 181 to filter on column F (points) rather than column B (player_id). Re-ran `setup()` — second `Service Spreadsheets failed` on the same `insertSheet('Scores')` line; second recovery cycle. Validated the fix with a full Stage 1–4 admin workflow: pre-populate empty-F rows → Leaderboard stays empty; fill first score → that player alone appears with `rounds_played: 1`; complete first course → 5 players all with `rounds_played: 1`, DESC sort; complete second course → all with `rounds_played: 2`, correctly summed; edit one points cell → re-sort. All green.

    **(3) Thread 2 — Vercel leaderboard (Pattern A, gviz JSONP).** Hand-scaffolded a minimal Next.js 15 + React 19 project in `01-planning/puttshack-mvp/poc/leaderboard-web/` (no `create-next-app` — faster and non-interactive): `package.json`, `tsconfig.json`, `next.config.mjs`, `.gitignore`, `.env.local` with `NEXT_PUBLIC_SHEET_ID`, `app/layout.tsx` (Google Fonts link), `app/globals.css` (ported from `leaderboard-landing-v1.html`), `app/page.tsx` (server component). Initial `npm install` failed on `next@15.0.3` pinning React 19 RC while `react@19.0.0` stable was requested; bumped to caret ranges (`^15.1.3` / `^19.0.0`), install succeeded, `next@15.5.15` resolved. Dev server came up in ~2s on port 3000. Page component fetches `https://docs.google.com/spreadsheets/d/{SHEET_ID}/gviz/tq?tqx=out:json&sheet=Leaderboard&headers=1` with `fetch({ next: { revalidate: 60 }})`, strips the `/*O_o*/\ngoogle.visualization.Query.setResponse(...)` JSONP wrapper by slicing between the first `(` and last `)`, parses JSON, maps `table.rows[].c[]` cells to `{ rank, playerId, playerName, roundsPlayed, totalPoints, avgPerRound }`. Renders wordmark header, sticky status strip with Live indicator, podium (top 3 with medal order `second/first/third`), scoring legend, full standings card, footer. Empty/error/populated states all handled. `&headers=1` param chosen after inspecting the gviz response shape — Leaderboard tab has 6 columns (`rank` from ARRAYFORMULA in A, QUERY output in B–F) but cols' auto-detected labels varied by populated vs. empty state; `headers=1` forces Sheet row 1 as the header row for predictable `cols[].label` population.

    **(4) Design integration and display-name tweak.** Josh provided `01-planning/puttshack-mvp/landing/leaderboard-landing-v1.html` mid-session as a newer visual reference than `04-leaderboard.html`. Ported its CSS custom properties (Lexend + Plus Jakarta Sans fonts, green `--primary: #206d00` + magenta `--tertiary: #b21673`, gold/silver/bronze medal colors), layout (480px mobile-first device frame, sticky header, pill live-indicator with pulse animation), and podium structure into `globals.css`. Past Seasons tab and division filter were left unrendered (not data-driven). Mid-deploy, Josh asked for "First L" display format (`Sofia Rodriguez` → `Sofia R`) — added `displayName()` helper alongside `initials()`, applied to podium names (3 spots) and standings rows; avatar circles retained two-letter initials for visual distinction.

    **(5) Vercel production deploy.** `vercel link --yes` auto-created `joshs-projects-811658fe/leaderboard-web`. Piped the sheet ID via `echo … | vercel env add NEXT_PUBLIC_SHEET_ID production` (also development; preview env add had a minor CLI interactive hiccup but prod was the only required surface). `vercel --prod --yes` built in 26s, deployed to `https://leaderboard-web-chi.vercel.app` (alias) and `https://leaderboard-3qtjz48r8-joshs-projects-811658fe.vercel.app` (deployment URL). Server-side render verified — production `curl` returned 31KB HTML with live Sheet data (Chidinma Okafor leading, Sofia Rodriguez second, etc. — Josh had populated test data mid-session). Page size: 123 B route / 102 KB First Load JS; statically generated with 1-minute revalidate, 1-year expire.

    **(6) Stability test track — three independent findings.** Originally planned five tests (5x `setup()` repeatability, concurrent `clearScores()`, cold-start latency, bad-data resilience, delete-row recovery). Abandoned after test 1 produced sufficient signal. **Finding A — Apps Script transient failures are reproducible.** Two of two `setup()` runs in the stability pass failed with the same `Service Spreadsheets failed` error on the same line (`ss.insertSheet('Scores')`) hours apart from the Thread 1 failure. Three independent failures today on a fresh, idle, single-user account. Pattern: the second of three rapid `insertSheet` calls consistently trips a Google backend race. Recovery requires close-everything-and-retry. Implication: any admin path that invokes Apps Script needs a retry wrapper; this is not a one-off. **Finding B — concurrent-admin orphan writes (headline finding).** Test: Tab A with an uncommitted Scores cell edit (`599` typed, cursor still active, Enter not pressed); `clearScores()` triggered from Apps Script in a third tab; Tab A eventually commits via Enter. Result: `clearScores()` ran blind to the uncommitted local edit (Google Sheets doesn't broadcast uncommitted state across clients), wiped data rows, and Tab A's post-clear commit landed in row 7 with `points: 599` but no `player_id`, no `player_name`, no `course_id`, no `league_night_id` — a ghost row that still passes `WHERE F IS NOT NULL`. Concrete dual-admin failure mode. Structurally impossible under Variant B/C where writes go through an API route that validates required fields and stamps rows atomically. **Finding C — setup() is destructive without warning** (secondary). Idempotent rebuild means running `setup()` mid-session wipes any Scores data. Documented in notes; not a bug but worth flagging for future one-time schema iterations.

    **(7) Handoff-required artifact authored.** `01-planning/puttshack-mvp/poc/session-30-notes.md` — under-a-page POC write-up per handoff spec. Sections: Artifacts (Sheet ID, Vercel URL, Next.js project path), What worked, What broke (three stability findings), Schema friction (two items), Validation coverage (7 admin workflow checks + 3 of 5 stability tests), Status at end, Recommendation for Session 31.

    **Architectural implication.** Session 29's standing recommendation was Variant C, with the POC existing specifically to "challenge the recommendation, not ratify it." Today's POC *validates the happy path* (the Sheet → gviz → Vercel data pipe works, the render is clean, the refresh cycle holds) but *identifies two material runtime hazards* that Variant A cannot mitigate and Variant B can only partially mitigate (with retry wrappers and an `/admin` API-route write surface). Variant C sidesteps both by making Supabase the system of record — Apps Script is not in the runtime path at all, and transactional writes make orphan-row races structurally impossible. Session 31's load test (200 writes in 30 min) remains planned and is still the dominant viability question for Variant B, but is no longer the *only* decision input.

    **Files created this session:** `01-planning/puttshack-mvp/poc/session-30-notes.md`, `01-planning/puttshack-mvp/poc/leaderboard-web/package.json`, `…/tsconfig.json`, `…/next.config.mjs`, `…/.env.local`, `…/.gitignore`, `…/app/layout.tsx`, `…/app/page.tsx`, `…/app/globals.css`. **Files changed:** `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs` (QUERY `WHERE` clause edited from column B to column F; line 181 area), `docs/PROJECT-NOTES.md` (this entry + Last Updated line + Planned Future Sessions trimmed). **Files consulted but not modified:** `01-planning/puttshack-mvp/HANDOFF.md`, `01-planning/puttshack-mvp/landing/leaderboard-landing-v1.html`, `01-planning/puttshack-mvp/screens/04-leaderboard.html`, `memory/glossary.md`.

    **Lab Notes (things that didn't work first try).** (i) `npm install` failed on `next@15.0.3` pinning React 19 RC while `react@19.0.0` stable was specified — use caret ranges or `latest` tags when scaffolding a fresh Next.js app during the React 19 transition period. (ii) Apps Script `script.google.com` routes to the default Google account (`/u/0/`), not the account that owns the Sheet — first-time users of a dedicated POC Gmail account need an Incognito/private window signed into only that account, or the `/u/N/` URL path trick. (iii) gviz JSON output shape changes between empty and populated Leaderboard states without `&headers=1` — `cols[].label` is empty when the `IFERROR` fallback fires, populated when the `QUERY LABEL` clause succeeds. Always pass `&headers=1`.

    **Deferred.** Three of five planned stability tests not executed — cold-start latency (30-min idle), bad-data type resilience (typing `520 pts` / decimals / empty strings into `points`), and delete-row recovery. Also deferred: mobile operator UX test (opening the Sheet in the Google Sheets mobile app and timing score entry by an admin on a phone) — this is arguably the most decision-relevant test for Variant A vs. B and should be run before Session 31 if a quick proof is wanted.

    **Status.** Thread 1 green with caveats (scaffold works; three independent stability findings documented). Thread 2 green (Vercel URL live, rendering live Sheet data, ~60s refresh cycle confirmed). POC sheet and Vercel project both usable for Session 31 load test without rework. No Agreed Decisions changed. Architecture pivot commit still deferred — but today's findings give Variant C a stronger qualitative case regardless of Session 31's quantitative results.

31. **Session 31: Mobile operator UX test + Forms probe + Variant C architecture consolidation (Apr 20, 2026) ~6:00 PM–~9:00 PM (~3h).** Shifted from a pure mobile UX test into a broader probe as findings unfolded. Claude took the senior product designer / mobile UX evaluator role (no code unless explicitly asked); Josh ran phone tests solo/async while Claude coached via a prep doc and captured findings. Started with the Session 30-deferred mobile operator UX test, expanded into a Forms capability probe, and closed with a Variant C architecture clarification that tightened the Layer/Tool/Role chart.

    **(1) Test script + capture doc prepared.** Authored `01-planning/puttshack-mvp/poc/session-31-test-script.md` — ~383 lines covering pre-flight (PF-1 through PF-5), Task 1A (raw Sheets mobile, 20 scores across 10 players × 2 courses), Task 2 (bad-data resilience: `520 pts` / `520.5` / empty / `abc`), Task 3 (delete-row recovery), a decision gate, Task 1B (Forms build + test + concurrency), and a final synthesis block. Included a 20-row pre-populated roster paste block (S001–S020, P001–P010 multicultural names), 20 realistic scores (range 395–625), a screen-recording-based timing protocol ("1A START"/"1A END" spoken aloud), and cognitive-friction check-ins at scores 3/10/15/20. Flagged a local-vs-browser Apps Script fix discrepancy in PF-1: the local `sheet-primary-setup.gs` still reads `WHERE B IS NOT NULL`, while the browser Apps Script has the Session 30 `WHERE F IS NOT NULL` edit. Josh confirmed the edit in his browser script is actually on line 142 (not 181 as Session 30 notes claimed).

    **(2) Task 1A — Sheets mobile app eliminated.** Josh ran the raw-Sheets mobile test on his phone. Qualitative finding: painful, not recommended for a live 100-player event. Concrete enough to close the variant: **the Google Sheets mobile app is no longer a candidate for any operator surface.** Variant A (bare Sheet, no `/admin`) was already weakened by the Session 30 orphan-write + Apps Script transient findings; Task 1A closes it.

    **(3) Forms capability probe (pre-1B).** Before Josh committed to running the Forms test, Claude provided a capabilities overview — single/multi-response, field types, validation, Sheet response binding, formRanger add-on for dynamic dropdowns from Sheet ranges, Google Forms first-party backend vs. Apps Script web app backend (different concurrency characteristics, because Forms bypasses Apps Script entirely — Session 30's `insertSheet` findings don't apply to Forms `appendRow`-equivalent runtime writes). Josh then opted to include 1B.

    **(4) Task 1B — Forms mobile entry, passed.** Josh built a Google Form bound to the POC Sheet and tested score submission on phone. Qualitative finding: materially better than the Sheets mobile app. Larger tap targets, validation present, no accidental cell edits, response rows land in the Sheet as expected. **Critical framing:** this promotes Variant B from "probably untenable" to "viable option" — it is not a chosen variant. Per Josh's explicit direction at session end, Forms is one path among several to be surveyed in Session 32.

    **(5) Forms architectural limits — three findings carried forward.** (a) **Duplicate submissions structurally possible.** Forms has no native cross-row uniqueness constraint. Two submissions for the same `(player_id, course_id, night_id)` both land. Mitigation options enumerated: Sheet-side `ARRAYFORMULA` flag, QUERY-level dedup via `GROUP BY` + `MAX(submitted_at)`, Apps Script `onFormSubmit` reject/flag trigger, or DB-level `UNIQUE` constraint (Variant C only). (b) **Form-field → Sheet-schema gap.** Josh's built Form skipped the combined `P002 — Maria Garcia` dropdown format, so response rows land without `player_id` or `league_night_id` populated. Two forward paths: Path 1 — helper `ARRAYFORMULA` columns on Sheet that derive the missing fields from Form fields; Path 2 — rebuild Form with combined dropdowns (formRanger supports this). Both are load-bearing if Variant B continues. (c) **Forms is the wrong tool for player self-service.** Forward-looking scenario: players scanning a shared QR at Puttshack to self-enter scores. Shared-QR + identity model is incompatible with Forms' anonymous-submission model; Google-Account-auth Forms surfaces player emails to the admin and requires personal Google accounts. The Player Hub (Variant C) is the only clean path — QR deep-links to an authenticated Hub session, identity comes from auth.

    **(6) Variant C architecture consolidated.** Josh provided two candidate tables ("Player Hub Lite" and "Full Player Hub") and asked which is Variant C. Neither, as presented. **Variant C = Player Hub Lite with one row swapped (Admin surface) and one row added (Admin backend).** Every other Hub Lite row stays: single magic-link provider, manual Fever CSV, polling leaderboard (no Realtime), single-tier leaderboard, no partner verification, ~7 screens. The **Admin surface** row was rewritten as `/admin` Next.js page (mobile-first — load-bearing because Amanda/Bryan are on phones at live events; magic-link auth; role-gated via `is_admin` flag + RBAC middleware; custom UI for roster paste, score entry, dispute edits; `admin_actions` audit log on every write). The new **Admin backend** row: Next.js API routes + Supabase client with row-level security; `admin_actions` table captures `operator_id`, timestamp, and before/after values for every mutation. This is the structural fix for the Session 30 orphan-write failure mode — writes gated by API routes and RLS, invalid rows rejected before commit, audit trail available for dispute resolution. Josh requested a consolidated Layer/Tool/Role chart with all corrections applied; Claude produced it. The chart is the authoritative Variant C reference going forward.

    **(7) Two structural advantages of Variant C documented.** Beyond the audit trail, the scores-table `UNIQUE(player_id, course_id, night_id)` constraint is free under Postgres and impossible under Forms. Dual-admin concurrency: if two operators submit the same player's same-course score simultaneously, one write fails at the DB and surfaces a conflict — no orphan rows, no silent duplicates, no reconciliation pass. This is the single biggest structural argument for Variant C over Variant B, and it lives at the DB layer, not the app layer.

    **(8) Session 31 write-up authored.** `01-planning/puttshack-mvp/poc/session-31-notes.md` — captures tests run, decisions made (Sheets app out), decisions explicitly *not* made (Forms not chosen), architectural findings on Forms, Variant C chart summary, open questions carried into Session 32.

    **Files created this session:** `01-planning/puttshack-mvp/poc/session-31-test-script.md`, `01-planning/puttshack-mvp/poc/session-31-notes.md`. **Files changed:** `docs/PROJECT-NOTES.md` (this entry + Last Updated line + Planned Future Sessions refreshed). **Files consulted but not modified:** `01-planning/puttshack-mvp/poc/session-30-notes.md`, `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs`, `01-planning/puttshack-mvp/poc/score-entry-alternatives.md`, `01-planning/puttshack-mvp/admin-surface-options.md`, `memory/glossary.md`.

    **Deferred.** Session 32's 200-write load test still stands. Also deferred: formRanger variant test (dynamic-dropdowns reconstruction of the Form with combined `P002 — Maria Garcia` dropdowns sourced from the Players tab), Supabase-direct variant scoping (minimal `/admin` over Supabase without a full Hub build), and a survey of approaches not yet considered (Airtable, Retool/Tooljet, Tally/Typeform, Cloudflare Workers + D1).

    **Status.** Sheets mobile app eliminated. Forms promoted to viable-option status (not chosen). Variant C architecture chart is authoritative and tight. Four variant families carry into Session 32: Forms (plain), Forms (formRanger), Supabase-direct, and "approaches not yet considered." No Agreed Decisions changed. Josh's explicit directive for future sessions: **Forms passing is not a decision; the decision space is still open.**

---

32. **Session 32: Phase 1 POC foundation rebuild — formal plan, HTTP endpoints, Form trigger, edit-response orphan finding (Apr 20–21, 2026).** Claude Code session that took the Session 29 HANDOFF at face value and re-executed the planning-phase deliverable (`poc-plan.md`) that Sessions 30 and 31 had skipped past in favor of direct build. The session also added three artifacts the earlier POC builds did not have: HTTP `doPost`/`doGet` endpoints for the Player Hub stand-in, an `onFormSubmitHandler` trigger that transforms Google Form submissions into `Scores` rows, and a consolidated Apps Script file that merges everything end-to-end. Mid-session debugging surfaced a material Phase 1 finding (Google Forms "Edit your response" produces orphan `Scores` rows) that was logged with a decision + two deferred fixes. Eight work streams.

    **(1) POC plan authored.** `01-planning/puttshack-mvp/poc-plan.md` — eleven sections, fail-fast two-phase structure. **Phase 1 (mandatory, 7–11 hrs):** spine smoke test (Test 1A: POST/GET/direct-edit) + light concurrency sanity (Test 1B: 100 POSTs over 30 min with burst shape). **Phase 2 (conditional, 8–13 hrs):** dual-schema change walk-through (Test 2A: add `skill_level` field, time touchpoints across Sheet + GHL + leaderboard + `/admin` + reconciliation) + `/admin`-over-Sheets-API phone UX (Test 2B: thinnest-possible Next.js page with service-account auth). Explicit go/no-go rubric: Phase 1 FAIL → Variants A and B dead, commit to C; Phase 1 PASS + Phase 2 all-pass → Variant B viable, decision becomes cost-based (18–29 hrs saved over C); Phase 1 PASS + Phase 2 any-fail → Variant C stands. Partial-failure interpretation table covers the three non-trivial mixed outcomes. Envelope: ~11–17 hrs expected; 7–11 hrs if Phase 1 fails early. Also included: embedded sheet-generation prompt (§9) that Josh used against Cowork to produce the setup script, POC execution-timing open questions (align with Q5 owner sign-off 2026-04-22 vs. full validation window 2026-04-26), explicit scope boundaries (no Supabase, no magic-link auth, no Fever, no GHL, no Hub UI beyond Test 2B's minimum), and a cross-reference to Session 28/29 context.

    **(2) Apps Script canonical file built — merged.** `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` (NEW path — parallel to but distinct from the existing `01-planning/puttshack-mvp/poc/sheet-primary-setup.gs` from Session 30). File structure in order: file-level docstring with deployment + trigger-install steps + Scores schema reference; `setup()` (with new Form-link guard — skips tabs whose `getFormUrl()` returns a URL, logs the skip); `clearScores()`; tab builders (`setupPlayersTab`, `setupScoresTab`, `setupLeaderboardTab`) carried over from Josh's Cowork-generated code; `getDummyNames()` (100 multicultural seed names); `SHEET_ID` + `SHARED_SECRET` constants; `doPost(e)` — JSON body parse, shared-secret validation, 9-column row write (`submission_id`, `player_id`, `player_name`, `league_night_id`, `course_id`, `points`, `submitted_at`, `edited_by`, `edited_at`), returns `{ok, submission_id, points}`; `doGet(e)` — shared-secret validation, reads `Leaderboard` tab, maps header-keyed rows to JSON; `jsonResponse` helper; `FORM_FIELD_MAP` constant (final correct values: `Player`, `Course`, `Score`, `Entered by`); `onFormSubmitHandler(e)` — reads `e.namedValues`, looks up `player_id` from `Players` via `lookupPlayerIdByName_`, coerces `points` to number (aborts with log if NaN), derives `league_night_id` as `LN-YYYYMMDD` from `Timestamp`, writes the 9-column row, logs everything; `lookupPlayerIdByName_(ss, name)` helper — case-insensitive exact match against `Players` col B. Scores schema aligned with the Session 30 correction (points-based, per-course, 9 columns).

    **(3) setup() failed on `Service Spreadsheets failed` — root-caused as Form-link conflict.** First attempt errored: `Exception: Service Spreadsheets failed while accessing document ... setupScoresTab @ Code.gs:93 ← setup @ Code.gs:17`. Root cause: Josh had linked a Google Form to the Sheet in a prior session, which creates a Google-managed reference on the destination tab that blocks programmatic deletion. setup()'s idempotency step deleted named tabs, but the Form-linked tab either survived silently or left a ghost; `insertSheet('Scores')` then failed because the name was still claimed. Fix: unlink the Form from the Form Builder (Responses tab → three-dot menu → Unlink form), manually delete orphan tabs in the Sheet, rerun `setup()`. Added durable guard to `setup()` so future re-runs skip Form-linked tabs and log a message instead of silent failure. Related symptom cleaned up: an orphan `_setup_temp_1776...` tab left from the failed run — manually deleted.

    **(4) Form → Scores trigger iterated three times to match Josh's actual Form structure.** Initial `FORM_FIELD_MAP` assumed an 18-hole schema (one question per hole) that pre-dated the Session 30 points-based schema correction. Josh clarified his Form: four fields — **Player Name** (Dropdown), **Course** (Multiple Choice), **Score** (Short Answer, Number Between), **Entered By** (Dropdown, admin name). Rebuilt handler to write a single 9-column row per submission (`points` filled from the `Score` field; `hole_1..hole_18` do not exist in the new schema). Added `lookupPlayerIdByName_` — case-insensitive exact match against `Players` col B — because Form dropdown values match the seeded `name` column directly. Added POC convention: every Form submission is admin-entered, so `edited_by` column holds the "Entered By" admin name, and `edited_at` mirrors `submitted_at`. `league_night_id` is derived server-side as `LN-` + `yyyyMMdd` of the submission timestamp (one league night per calendar day is the working assumption). Josh installed the handler as an installable trigger (not a simple trigger — simple triggers can't reliably call `SpreadsheetApp` across tabs). First real submission fired the handler but wrote empty `player_id`/`player_name` — Josh pulled `e.namedValues` from the execution log and pasted it back: `{"Player":["Maria Garcia"],"Entered by":["Josh"],"Course":["1"],"Score":["406"],"Timestamp":["4/21/2026 10:30:48"]}`. Two mismatches identified: `Player` vs. mapped `Player Name`, and `Entered by` vs. mapped `Entered By`. Fixed both keys. Validated with multiple submissions: `Scores` populates correctly with `player_id` resolved, `Leaderboard` aggregates DESC by `total_points`, rank formula populates.

    **(5) Phase 1 finding: Google Forms "Edit your response" creates orphan `Scores` rows.** Josh used the Form's built-in edit-response link to change Maria Garcia's score from `999` to `111`. Observed: `Form Responses 2` tab updated in place (as expected), but `Scores` received a **new** row with `points: 111` and blank `player_id`/`player_name`/`course_id`. `Leaderboard` split into two groups — Maria's real row and an orphan row with empty identifier — and the formulas silently aggregated the orphan ("rounds_played: 0" artifact from `COUNT` of empty strings). Root cause: Google fires `onFormSubmit` on edit, but `e.namedValues` contains only the changed field (`Score`) plus `Timestamp`. Fields that did not change (`Player`, `Course`, `Entered by`) are absent from the event payload. The append-only handler has no way to distinguish a new submission from an edit and no way to merge partial payloads against an existing row. This is a concrete data-integrity failure mode for any Sheet-Primary variant that includes Forms in the write path — structurally impossible under Variant C (API routes validate required fields at write time, DB rejects incomplete rows).

    **(6) Decision: Option A — disable Form response editing (selected 2026-04-21).** Three options enumerated in `poc-plan.md` §10 Phase 1 Findings Log. **Option A (selected):** Google Form → Settings → Responses → "Allow response editing" turned OFF. Admins fix typos by editing `Scores` cells directly on the phone (matches Variant A's value prop) or by submitting a correction as a new row. Zero build cost. **Option B (deferred):** add a `form_response_id` column to `Scores`; detect edits in `onFormSubmitHandler` by checking for an existing row with the incoming response ID; update in place. ~1–2 hrs; risks Apps Script lock contention under concurrent writes. **Option C (deferred):** implement the dispute/supersedes model from the existing `03-dev/` data-model diagram — insert new row with `score_status=valid`, mark old `score_status=superseded`, wire via self-referential `supersedes` FK. High complexity; re-implementing most of Variant C on a Sheet backend. Both alternatives fully documented with effort estimates, risks, and "best if" framing so a future session can pick up either path without re-deriving the analysis.

    **(7) Folder-structure duplication introduced — flagged for cleanup.** This session created `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` without knowing Session 30 had already established `01-planning/puttshack-mvp/poc/` as the canonical POC folder (containing `sheet-primary-setup.gs`, `session-30-notes.md`, `session-31-notes.md`, `session-31-test-script.md`, `leaderboard-web/`). Net effect: the merged canonical Apps Script file (with HTTP endpoints + Form trigger) lives in `poc-artifacts/`, while the original setup-only script and session notes live in `poc/`. The `poc-artifacts/apps-script/Code.gs` is now the superset and should be the canonical going forward, but `poc/sheet-primary-setup.gs` is still referenced by Session 31's test script (`session-31-test-script.md`). **Cleanup item for a future session:** consolidate into one `poc/` folder; move `Code.gs` to `poc/apps-script/Code.gs`; deprecate `poc/sheet-primary-setup.gs` with a redirect banner; update session-31-test-script references.

    **(8) Surface-test architecture clarified (teaching moment, no code).** Josh asked whether curl POST/GET is standing in for `/admin` — it is not. Three distinct surfaces, each validated separately: **Google Form** (admin on-site entering scores on behalf of players, tested Session 31 + today), **Player Hub** (future player-facing Next.js app — curl POST/GET stands in for this), **/admin surface** (Variant A = raw Sheet editing, validated by phone-edit informal test; Variant B = separate Next.js page using Google Sheets API directly, deferred to Phase 2 Test 2B). Player Hub talks to Apps Script (doPost/doGet) — high volume, concurrency risk is the failure mode. /admin bypasses Apps Script and uses the Google Sheets API directly — low volume, phone UX + rate limit are the failure modes. They fail for different reasons, need different tests.

    **Files created this session:** `01-planning/puttshack-mvp/poc-plan.md`, `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs`. **Files changed:** `docs/PROJECT-NOTES.md` (this entry + Last Updated line + Planned Future Sessions renumbered). **Files consulted but not modified:** `01-planning/puttshack-mvp/HANDOFF.md`, `01-planning/puttshack-mvp/admin-surface-options.md`, `01-planning/puttshack-mvp/architecture-decision-matrix.md`, `01-planning/puttshack-mvp/poc/session-30-notes.md`, `01-planning/puttshack-mvp/poc/session-31-notes.md` (via PROJECT-NOTES Session 30/31 entries).

    **Lab Notes (things that didn't work first try).** (i) Google Forms linkage blocks Apps Script `insertSheet` for tabs with the same name as the Form's response destination. Fix: check `sheet.getFormUrl()` before attempting deletion; skip and log if Form-linked. (ii) Simple triggers named `onFormSubmit` have restricted scope and can't reliably call `SpreadsheetApp` across tabs in this configuration — always name the handler something else (e.g., `onFormSubmitHandler`) and install as an installable trigger via the Triggers UI. (iii) `FORM_FIELD_MAP` keys must match Form question titles character-exactly, including case and spacing. When titles are unknown, log `e.namedValues` on first submission and align the map from the log. (iv) Google Forms' "Edit your response" feature fires `onFormSubmit` with only changed fields in `namedValues` — append-only handlers produce orphan rows. Disable edit-response for POCs unless update-aware logic is in place.

    **Deferred.** Web App deployment + curl POST/GET smoke test execution (the actual Test 1A completion — this session left the handler and endpoints ready but the Web App URL not yet captured). Test 1B load harness (100 submissions / 30 min / burst shape). Option B or C Form-edit-response remediation. Folder-structure consolidation (`poc/` vs. `poc-artifacts/`). Original Session 32 scope (variant survey + approaches not yet considered) re-queued as Session 33.

    **Status.** Phase 1 foundation is green through Form → trigger → Scores → Leaderboard. HTTP endpoints written but not yet deployed. One material finding logged against Variants A and B (Form edit-response orphan rows) that was not visible on the Session 29 decision matrix. Ready to resume with Web App deployment in Session 33. No Agreed Decisions changed this session — architecture pivot commit still deferred until after load test.

---

33. **Session 33: Web App deployment + Test 1A completion + rubric reframe (Apr 21, 2026) ~12:00 PM–~1:30 PM ET (~1h 30m, approximate).** Claude Code session executing Test 1A per `poc-plan.md` §4: deploy the `Code.gs` `doPost`/`doGet` endpoints as an Apps Script Web App, run the POST/GET/direct-edit smoke test, measure latency/error/quota, apply the rubric. Mid-session the rubric's verdict-as-written ("Test 1A FAIL → Variants A/B dead") was reframed under Josh's push-back on the 2s GET p95 threshold's premise. The session ended with the measurements stable, the spine functionally validated, and two durable memories saved to prevent the same framing error in future sessions. Thirteen work streams.

    **(1) Plan mode executed per skill; plan approved with SHARED_SECRET rotation.** Claude read `docs/PROJECT-NOTES.md` (Sessions 28–32 arc), `01-planning/puttshack-mvp/poc-plan.md` (§4 Test 1A spec, §5 rubric, §10 Findings Log), and `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` (513 lines, `doPost` at line 325, `doGet` at line 363, constants at 322–323). Plan written to `/Users/joshsearcy/.claude/plans/session-33-web-app-expressive-willow.md` with pre-deploy checklist, deploy steps, Test 1A three-check protocol, four measurement sweeps (M1 GET×10, M2 POST×10, M3 error shapes, M4 quota), rubric application, findings-file structure, and explicit out-of-scope list. Josh approved plan with one correction: `SHARED_SECRET` had been rotated from the file default `puttshack-poc-2026` to `plpspoc-apr-26` in the Apps Script editor. Claude updated the on-disk `Code.gs:323` to match (keeps file on-disk and editor in sync; no other code change). `session-33-notes.md` skeleton created at `01-planning/puttshack-mvp/poc/session-33-notes.md` with placeholder sections for artifacts, what ran, measurements, rubric table, verdict, next action, findings.

    **(2) Web App deployment iterated three times during diagnosis (v1 → v2 → v3).** Initial deployment "Puttshack POC Test..." (URL `AKfycbyTeP6W...`) was created by Josh; first POSTs returned Google's generic "Sorry, unable to open the file at this time" HTML page. Claude initially root-caused as deployment-snapshot staleness (deployed version predated `doPost` save) and instructed a "New version" redeploy via Manage deployments (v2). Same URL, same symptom. Third deployment created fresh via Deploy → New deployment (v3, URL `AKfycbxqiAxF0AcT3-NXypawDLbkBLX27ZxDwLDlmRcGJq97xodei0Qp8ou5YGQH2x3-HMo3`, description "POC Test 1A v3", Execute as `Me (puttersleagueadmin@gmail.com)`, Who has access `Anyone`). Still 405 from `/macros/echo` on POST. **v1 and v2 now archived** in Manage Deployments; v3 is the active deployment.

    **(3) Root cause of 405 was entangled and surprising — mostly curl, not deployment.** Verbose curl trace on v3 showed `POST /exec HTTP/2` → `302 Location: script.googleusercontent.com/macros/echo?user_content_key=X` → `POST /echo?...` → `HTTP/2 405`. Claude asked Josh to confirm `doPost` was in the editor dropdown and to check the Apps Script Executions tab. Josh confirmed (screenshots): `doPost` present in function dropdown, and — **decisively** — the Executions log showed `Version 3 doPost Web App Completed` entries for every POST attempt (12:32:00, :22, :24) and `Version 2 doPost Web App Completed` entries before that. The POSTs **were reaching `doPost` all along, and `doPost` was completing successfully.** The 405 was coming from the *response-retrieval* hop, not the script-execution hop. Apps Script's Web App POST response pattern: client POSTs → script runs `doPost`, stashes response at `/echo?user_content_key=<token>` → 302 redirects client there → client must follow with **GET** to retrieve the cached JSON. Claude's curl was using `-X POST` which forces POST across redirects; `/echo` only serves GET for response retrieval, hence 405. Removing `-X POST` and letting `curl -L -d '<body>'` do the RFC-compliant POST→302→GET converted the redirect method correctly and the POST returned `{"ok":true,"submission_id":"0ce6f701-7a6d-4d0d-8f1d-4dafe5da7fa0","points":412}` on the first try. Corollary: v2 was almost certainly fully functional; the 405 Claude saw during v2 testing was the same curl-flag bug. Only v1 genuinely had the deployment-snapshot issue.

    **(4) Test 1A (a) POST — PASS.** Sample request (production form): `curl -sS -L '<EXEC_URL>' -H 'Content-Type: application/json' -d '{"secret":"plpspoc-apr-26","player_id":"P002","player_name":"Maria Garcia","league_night_id":"LN-20260421","course_id":"1","points":412,"entered_by":"Josh"}'`. Response: `{"ok":true,"submission_id":"0ce6f701-7a6d-4d0d-8f1d-4dafe5da7fa0","points":412}`. Effect on Scores: new row appended; Maria Garcia's leaderboard entry went from `rounds_played:10, total_points:5294` to `rounds_played:11, total_points:5706`. All 9 columns populated: `submission_id`, `player_id=P002`, `player_name="Maria Garcia"`, `league_night_id=LN-20260421`, `course_id=1`, `points=412`, `submitted_at=<iso>`, `edited_by="Josh"`, `edited_at=<iso>`.

    **(5) Test 1A (b) GET — functionally PASS.** `GET /exec?secret=plpspoc-apr-26` returned `{"ok":true,"leaderboard":[...5 rows...],"fetched_at":"2026-04-21T16:40:13.926Z"}`. Leaderboard shape matched Sheet's `Leaderboard` tab by eye. One row with `rank:"", player_id:"", player_name:"", rounds_played:0, total_points:528` is the known Session 32 Form-edit-response orphan (3 submissions collapsed, 528 total points) — deferred per Session 32 Option A; stays as-is.

    **(6) M1 GET latency ×10 — median 2.33s, p95 ~3.05s (hot path, 1s pacing).** Sorted samples: `1.90, 2.04, 2.09, 2.15, 2.16, 2.49, 2.63, 2.96, 3.05, 3.06` seconds. Only the minimum cleared the §4 2s threshold. Not a cold-start artifact — first sample was fastest. The Apps Script two-hop redirect path (`script.google.com` → `script.googleusercontent.com/echo`) imposes a floor at or above 2s on a warm container.

    **(7) M2 POST ×10 — integrity PASS; latency median 2.41s, p95 3.02s.** Ten sequential POSTs for LoadTest Players P001–P010 with points 101–110. Latency sorted: `2.09, 2.17, 2.22, 2.37, 2.40, 2.42, 2.42, 2.61, 2.91, 3.02` seconds. `wc -l` on the output captured all 10 responses. Post-run GET confirmed exactly 10 new rows on `Leaderboard` (one per POST, each with `rounds_played:1`), plus Maria Garcia still at 11 (unchanged by M2). Zero drops, zero duplicates. Leaderboard after M2: Maria Garcia (11 rounds, 5706 pts), Sofia Rodriguez (1 round, 678 pts), orphan (0/528), Wei Chen (1/403), Aisha Patel (1/222), LoadTest Player 1–10 (1 round each, 101–110 pts).

    **(8) M3 error shapes — all four cases PASS (structured JSON, no HTML leaks).** (i) GET with bad secret: `{"ok":false,"error":"unauthorized"}`. (ii) POST with `not-json-at-all` body: `{"ok":false,"error":"Unexpected token 'o', \"not-json-at-all\" is not valid JSON"}`. (iii) POST with `"points":"four hundred"`: `{"ok":false,"error":"points must be a number"}`. (iv) POST with `"secret":"nope"`: `{"ok":false,"error":"unauthorized"}`. The `try/catch` at `Code.gs:325` and the validation guards at lines 328 and 335 all return through `jsonResponse` consistently.

    **(9) M4 quota — PASS (0 errors on 10 sequential POSTs).** Apps Script Executions tab showed 39 executions over the 7-day window, all status "Completed." No `Exception: Service invoked too many times`, no HTTP 429s, no lock timeouts. Session 33 specifically: 11 `doPost` executions (1 from Test 1A (a) + 10 from M2) all Completed, durations 1.0–3.0s range.

    **(10) Test 1A (c) direct phone edit — inconclusive on strict threshold, functionally fast.** Josh edited a Scores cell on the Google Sheets mobile app: Maria Garcia's 412-point row changed to 999, committed "at 12:46 ET" (minute precision). First sampling GET at 12:47:04 ET already reflected the change: Maria's `total_points` went 5706 → 6293 (delta +587, matches 999−412). Four subsequent samples at :09, :14, :19, :23 all stable. Strict lag bound: between 5s (if commit at 12:46:59) and 64s (if commit at 12:46:00). Functional floor is the GET latency itself (~2.33s median) since `Leaderboard` is a formula-driven QUERY that recomputes on every read — edit propagates as soon as the next GET re-runs the QUERY. Without a finer commit timestamp the check is ambiguous against the `<5s` rubric threshold. Qualitative mobile UX (Josh): "Sheets mobile app was ok. I do not think it's an ideal surface for onsite Admins on a league night though." Reconfirms Session 31's elimination of the Sheets mobile app as an admin surface.

    **(11) Initial rubric application → Test 1A FAIL → Josh reframed the premise.** Claude wrote the initial verdict into `session-33-notes.md`: "Test 1A FAIL (GET p95 > 2s, any-fail rule applies) → Phase 1 FAIL per §5 rubric → Variants A and B are dead." Josh pushed back with three points: (a) the "skinniest-MVP" for a single 4-week Puttshack season is a deliberate option on its own merits, not a fallback; (b) the 2s GET p95 threshold assumed high-frequency player leaderboard refresh during league night, but Puttshack has in-venue scoreboards and players probably rarely refresh the web leaderboard; (c) if web-leaderboard freshness becomes a concern, client-side caching / polling interval / stale-while-revalidate / Vercel edge cache are all 1–2 hr tactical adds that trivially mask 2–3s per-call latency under low refresh rate. Claude conceded the framing error: the measurement is real and belongs in the Findings Log as an operational cost against Variants A/B, but the verdict was premise-dependent, not rubric-absolute. Revised framing saved: **the spine is viable for a skinniest-MVP 4-week-season learning vehicle**; the real remaining Phase 1 question is concurrency (Test 1B, unrun), not GET latency.

    **(12) Three findings appended to `poc-plan.md` §10 Phase 1 Findings Log.** **F1 — GET p95 exceeds 2s budget on hot path (premise-dependent).** Median 2.33s, p95 ~3.05s across 10 hot-path GETs. Apps Script's two-hop redirect imposes a latency floor above 2s. Under a high-refresh-rate Player Hub premise this kills Variants A/B; under a low-refresh skinniest-MVP premise (Puttshack in-venue scoreboards, client-side caching) this is a maskable cost. The F1 entry in §10 will get a premise-note edit next session. **F2 — Apps Script POST redirect is POST→302→GET, not POST→302→POST.** `curl -X POST -L` and `--post301 --post302 --post303` force POST across redirects; `/macros/echo` only serves GET for response retrieval, silent 405. Correct form: `curl -L -d '<body>'` without `-X POST`. Any Variant A/B client library spec needs this documented. Cost this session: ~20 min of entangled debugging. **F3 — Apps Script deployment snapshot lag.** Edits via "Manage deployments → Edit → Version dropdown" silently serve stale code unless "New version" is explicitly selected. Applied only to the v1 deployment; v2 and v3 were both correctly versioned. Ops tax for any Variant A/B iteration: every `Code.gs` change requires a conscious redeploy step. Variant C (Next.js + Vercel auto-deploy on git push) structurally lacks this failure mode. The existing §10 "Other findings to watch for" list was struck through since Phase 1 is closed under the original framing and those items are now moot or covered elsewhere.

    **(13) Two memories saved to prevent future framing errors.** `/Users/joshsearcy/.claude/projects/-Users-joshsearcy-Documents-Work-projects-putters-league/memory/feedback_rubric_premise_check.md` — "When a validation metric fails its threshold, verify the threshold's usage-pattern assumption matches reality before killing the option. A failed metric is a real cost to capture; it is not automatically a verdict." `/Users/joshsearcy/.../memory/project_skinniest_mvp_option.md` — "Skinniest-MVP (Forms + Apps Script + Sheets + Vercel + 1–2 hrs client-side caching) is a live architecture candidate for a 4-week Puttshack season learning vehicle. Evaluate on cost + learning value, not production-grade UX thresholds. Don't describe Variants A/B as 'dead' until Josh has explicitly committed to a different architecture." `MEMORY.md` index updated with both entries.

    **Files created this session:** `/Users/joshsearcy/.claude/plans/session-33-web-app-expressive-willow.md`, `01-planning/puttshack-mvp/poc/session-33-notes.md`, `memory/feedback_rubric_premise_check.md`, `memory/project_skinniest_mvp_option.md`. **Files changed:** `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` (line 323 `SHARED_SECRET` rotated to match editor), `01-planning/puttshack-mvp/poc-plan.md` (§10 Findings Log — F1/F2/F3 appended; "Other findings to watch for" struck through), `memory/MEMORY.md` (two entries indexed), `docs/PROJECT-NOTES.md` (this entry + Last Updated + Planned Future Sessions rewrite). **Files consulted but not modified:** `01-planning/puttshack-mvp/poc/session-31-notes.md`, `01-planning/puttshack-mvp/HANDOFF.md` (via Session 29/30/31 references).

    **Web App state at session end.** Active: **"POC Test 1A v3"** — URL `https://script.google.com/macros/s/AKfycbxqiAxF0AcT3-NXypawDLbkBLX27ZxDwLDlmRcGJq97xodei0Qp8ou5YGQH2x3-HMo3/exec`. Account: `puttersleagueadmin@gmail.com` (throwaway). Execute as: Me. Who has access: Anyone. `SHARED_SECRET`: `plpspoc-apr-26`. `SHEET_ID`: `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8`. Archived deployments: "Puttshack POC Test..." v1 and v2 — safe to delete (cosmetic cleanup, no functional impact). Scores tab has 11 test rows from this session + pre-existing Session 32 rows + orphan; run `clearScores()` from Apps Script menu before any real data is entered.

    **Lab Notes (things that didn't work first try).** (i) **`curl -X POST -L` is a trap against Apps Script Web Apps.** `-X POST` forces POST on all requests including redirects; Apps Script's 302 redirects to `/echo?user_content_key=X` which only serves GET for response retrieval → silent HTTP 405 that surfaces as Google's "Sorry, unable to open the file" HTML page. Correct form: `curl -L -d '<body>'` with no method override. Adding `--post301 --post302 --post303` makes it worse, not better. (ii) **Apps Script deployment versioning**: editing an existing deployment via "Manage deployments → Edit → Version dropdown" does **not** automatically capture the latest saved code; "New version" must be explicitly selected from the dropdown. If in doubt, use "Deploy → New deployment" for a fresh URL. (iii) **Don't apply rubrics mechanically.** A failed metric threshold is a cost to capture, not automatically a verdict. Always check the threshold's usage-pattern premise before declaring an option dead. The 2s GET p95 threshold in `poc-plan.md` §4 assumed high-frequency player refresh; Puttshack's in-venue-scoreboards context makes it premise-mismatched for the skinniest-MVP framing. (iv) **Apps Script Executions tab is ground truth** when HTTP-level diagnosis gets confusing. Every `doPost`/`doGet` invocation shows up there with status, duration, and deployment version. When curl sees one symptom and the script execution log shows another, trust the execution log and re-examine the HTTP client.

    **Deferred (parked for Session 34 unless otherwise noted).** (1) Rewrite the verdict section of `session-33-notes.md` from "Test 1A FAIL → Variants A/B dead" to "Spine viable under skinniest-MVP framing; Test 1B concurrency is the real open question"; mark rubric checks as premise-dependent vs. premise-independent. (2) Update F1 in `poc-plan.md` §10 with a premise-note. (3) Test 1B concurrency (200 submissions / 30 min with burst + second writer) — now recognized as the real remaining Phase 1 question; queued for Session 35 **only if** Session 34 keeps a Sheet-Primary candidate in scope. (4) Client-side caching on `leaderboard-web` (SWR / polling / Vercel edge) — 1–2 hr tactical, only if a skinniest-MVP is the committed path. (5) `clearScores()` cleanup before real data entry. (6) Delete archived v1/v2 deployments from Manage Deployments (cosmetic). (7) Orphan row from Session 32 Form-edit-response still on Leaderboard (per Option A decision, stays). (8) `poc/` vs. `poc-artifacts/` folder consolidation still open.

    **Status.** Web App live and functional. Spine (Form → Apps Script → `Scores` → `Leaderboard` QUERY → Vercel) empirically sound on POST integrity (10/10), error handling (4/4 structured JSON), and quota (0/10 errors). GET latency known at ~2.33s median / ~3.05s p95 — a real operational cost against Variants A/B, maskable with client-side caching under low-refresh usage. Verdict reframed: **the spine is a live skinniest-MVP candidate**; the real remaining Phase 1 question is concurrency (Test 1B), not GET latency. Two memories locked in. Final verdict rewrite parked for Session 34's first work stream. No Agreed Decisions changed this session.

    **Post-session addendum (2026-04-21, after summary): Form-surface branding subvariants + player-dropdown alphabetization.** Two skinniest-MVP operational questions came up in wrap-up conversation and were logged in `01-planning/puttshack-mvp/admin-surface-options.md` for the downstream variant survey's reference. **Form branding:** three tiers documented — Subvariant 1 native Google Forms theming (trivial, ~15-30 min, recommended for pilot), Subvariant 2 iframe embed in Vercel site (moderate, ~1 hr, middle path doesn't pay for itself), Subvariant 3 custom Next.js form POSTing to `doPost` (significant, ~2-4 hrs, but materially overlaps with Variant B's `/admin` — building it means the skinniest-MVP is no longer skinniest). Entry-point coherence via a branded "Enter Scores (Admin)" button on the Leaderboard carries most of the perceived-native weight; the Form interior need only be themed. **Player dropdown alphabetization:** three tiers — manual sort-and-paste per season (~10 min, recommended for pilot, first-name-primary comes naturally from "First Last" name format), Apps Script `refreshPlayerDropdown()` via `FormApp` API (~1-2 hrs once, reusable, best if roster churn becomes painful), formRanger add-on (~30-45 min, also generates variant-survey data). No code written; Session 33 stays advisory. [Second post-addendum update, same day: a tactical polish session was inserted as the new Session 34 — Leaderboard design tweaks + Form auth research. The variant survey and verdict reframing described above is now scheduled as **Session 35** (renumbered from 34). Test 1B is Session 36; architecture commit is Session 37.]

---

34. **Session 34: Skinniest-MVP tactical polish — Leaderboard tweaks + Form verified-email access + stakeholder demo prep (Apr 21, 2026) ~3:00 PM–~5:30 PM ET (~2h 30m, approximate).** Claude Code session. Session opened with Josh reporting he had lost the original handoff prompt; instead of a fresh prompt the conversation-based context restoration was used. Both workstreams from the planned Session 34 scope executed end-to-end: Leaderboard design/timestamp fixes shipped to production on Vercel, Google Form verified-email capture wired through Apps Script with a second-test verification, and a stakeholder-facing spine explainer drafted and saved. No architecture commits, no variant survey, no Test 1B — those remain on the Session 35/36/37 track. Twelve work streams.

    **(1) Context restoration from conversation (no handoff file used).** Josh opened with a short prompt: he had lost the Session 34 kickoff prompt and wanted to resume the two workstreams from memory. Claude inventoried project state by reading `docs/PROJECT-NOTES.md` (full Session 33 entry including the post-session addenda), `01-planning/puttshack-mvp/poc/session-33-notes.md`, `01-planning/puttshack-mvp/poc/session-31-notes.md`, `01-planning/puttshack-mvp/poc/leaderboard-web/app/page.tsx` (Next.js leaderboard component, 201 lines), `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` (514 lines including `FORM_FIELD_MAP` at 417–422 and `onFormSubmitHandler` at 424–493), and MEMORY.md entries (skinniest-MVP live option, rubric premise check). The pre-existing `.claude/HANDOFF.md` was from Session 20 and not used. Claude confirmed the Session 34 scope by reading the Planned Future Sessions block.

    **(2) Plan mode executed; plan approved after clarifying questions.** Plan written to `/Users/joshsearcy/.claude/plans/i-lost-the-handoff-twinkling-token.md`. Before finalizing, Claude used AskUserQuestion twice to narrow scope: (a) Leaderboard changes — Josh picked "Fix timestamp + timezone" and added a heading-copy change to "Puttshack — Midtown ATL — June League" as a free-text note; (b) Form access — Josh picked "Require sign-in + capture email (Recommended)"; (c) Sheet/Form cleanup scope — Josh picked "Just the Form access change" (no orphan row removal, no LoadTest cleanup, no Form field reshape); (d) Timestamp semantics — Josh picked "Actual last-score time" and added "change 'on board' to 'in the league'" as a free-text note. Plan approved, mode transitioned to Auto.

    **(3) Leaderboard heading and status-strip copy changes.** `page.tsx:86` `<h1>` changed from "Puttshack — Midtown ATL — POC" to "Puttshack — Midtown ATL — June League". `page.tsx:98` status label template literal changed from ``${rows.length} players on board`` to ``${rows.length} players in the league``. Error and empty-state labels left untouched per scope.

    **(4) Timestamp source changed from server render time to last-score time from Scores tab.** Replaced the old `formatUpdated(d: Date): string` helper (which formatted `new Date()` at render) with a two-stage design: (i) new helper `fetchLastScoreAt(): Promise<Date | null>` issues a second gviz query `select G where F is not null order by G desc limit 1` against the Scores tab, parses the returned cell as a Date (returns null on empty/invalid); (ii) new `formatAsOf(d: Date | null): string | null` uses `Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit', hour12: true })` + literal ` ET` suffix. In `LeaderboardPage()`, the two fetches run in parallel via `Promise.all([fetchLeaderboard(), fetchLastScoreAt().catch(() => null)])` so a last-score failure degrades to `null` without blocking the leaderboard render. The status-strip JSX renders the span conditionally: `{asOf && <span className="updated-time">{asOf}</span>}`, so the "As of …" line disappears when the Scores tab is empty. Also introduced `requireSheetId()` and `fetchGviz(url)` helpers to deduplicate the gviz-response parsing between the two fetches.

    **(5) Typecheck clean, production build clean, Vercel deploy succeeded.** Ran `npx tsc --noEmit` from `01-planning/puttshack-mvp/poc/leaderboard-web/` — no output, clean. `npm run build` — Next.js 15.5.15 static build succeeded, 4 pages generated, route size 123 B, First Load JS 102 kB, revalidate 1m, expire 1y. Deployed with `vercel --prod --yes` from the project directory (`.vercel/project.json` shows projectId `prj_X60SBStKjOS6PYECWzndsC0G0Uq3`, org `team_tBjd9YxVYjUN2cXj0O8qS2eg`, project name `leaderboard-web`). Build completed in 17s, aliased to `https://leaderboard-web-chi.vercel.app` (unchanged production URL). Verified live by `curl` + grep: HTML contains "Puttshack — Midtown ATL — June League", "players in the league", "As of 3:36 PM ET"; no occurrences of "POC" / "players on board" / "Updated HH:MM".

    **(6) Apps Script `FORM_FIELD_MAP` updated for verified-email source.** `Code.gs` lines 417–425 changed `entered_by: 'Entered by'` to `entered_by: 'Email Address'`, with a three-line comment above explaining the dependency on the Form's "Collect email addresses: Verified" setting and that Google surfaces the submitter email under the `namedValues['Email Address']` key. Downstream `onFormSubmitHandler` logic (lines 424–493) needed no change — it already reads through `FORM_FIELD_MAP` and writes `enteredBy` into column H (`edited_by`).

    **(7) Josh applied the Form + Apps Script changes in the editor + verified on the Sheet.** Josh (on his side): (a) pasted the updated `Code.gs` into the Apps Script editor bound to the POC Sheet, saved, confirmed the `FORM_FIELD_MAP` block read `'Email Address'`; (b) opened the Form → Settings → Responses → Collect email addresses set to **Verified**; (c) deleted the "Entered by" question from the Form's question list. Claude verified end-to-end by querying `Scores` tab via gviz for the five newest rows by `submitted_at` — the two most recent rows (Chinedu Obi 339 at 20:33:47Z, Beatriz Costa 967 at 20:28:17Z) had `edited_by = "josh.searcy@gmail.com"`, confirming the wiring. The three older rows (Astrid Johansson 813 + 991 at 19:36:48Z/19:36:31Z, Kenji Tanaka 213 at 17:04:51Z) still have `edited_by = "Josh"` — these are pre-fix rows that stay as-is (not part of scope).

    **(8) Google Forms Verified-mode checkbox UX clarified as by-design, not a misconfig.** Josh reported that signed-in submitters still see a required "Email" field at the top of the Form with a checkbox "Record [email] as the email to be included with my response", reappearing on every "Submit another response." Claude initially suspected a settings mismatch ("Responder input" vs. "Verified"); Josh screenshot-confirmed the setting was already **Verified**. Root cause: Google Forms' Verified mode shows this acknowledgment UI by design and offers no setting to suppress it. **Accepted as a known papercut** for the MVP (~1 extra tap per submission; ~20 extra taps across a full league night's 200 scores between two admins). Suppressing it would require abandoning Google Forms for a custom Next.js admin page, which collapses into Variant B/C territory and is explicitly out of this session's scope. Recorded in the spine explainer doc under the "operator UX" implicit framing.

    **(9) Stakeholder-facing spine explainer drafted and saved.** New file `01-planning/puttshack-mvp/summaries/spine-explained-plain-language.md` (~900 words). Structure: one-paragraph intro, five pieces (Form, Apps Script trigger, Sheet with two tabs, Vercel leaderboard page, programmable endpoint), "What the load test proved" (4 bullets citing Session 33 measurements: 10/10 POST integrity, 10/10 GET accuracy at median 2.33s, 4/4 structured error shapes, 39 executions with 0 quota errors over 7 days), "What to say to stakeholders" (one-minute-to-leaderboard framing; four-week learning vehicle framing), and "Expected questions and short answers" (update speed, concurrent admin writes, Google downtime, who can submit, what scales first). Voice rules applied per `context/Brand_Voice.txt` — no em dashes, no hype language, active voice, no banned words, specific numbers.

    **(10) Operating-cost analysis answered verbally.** Stated bottom line: **$0/season in cash cost** across all five pieces (Google Form, Apps Script trigger, Google Sheet, Vercel Hobby, programmable endpoint) under the free tier ceilings. Usage projections showed every tier at under 1 percent of its cap at full-season volume (100 players × 2 courses × 4 nights = 800 submissions per season; ~27 min of script runtime against a 90 min/day ceiling; ~500 MB Vercel bandwidth against a 100 GB/month ceiling; ~1,000 function calls against a 100k/month ceiling; ~7,200 Sheet cells against a 10M-cell ceiling). First paid line item triggers at venue #2 with Supabase Pro at ~$25/month. Custom domain or Google Workspace remain optional, not needed for the MVP. Time cost noted separately: ~70–85 min per league night of admin tap-entry time between two admins at ~20–25 sec per score.

    **(11) Leaderboard refresh cadence answered.** The `revalidate = 60` constant in `page.tsx:1` and the gviz fetch's `{ next: { revalidate: 60 } }` option cap page freshness at 60 seconds. Worst-case visible lag for a new score is ~60–120 seconds depending on cache-window timing (the next visitor after the 60s mark gets the still-cached page and triggers a rebuild; the visitor after *that* sees the new data). Offered a 15–20s reduction as a tactical follow-up; Josh did not request it this session.

    **(12) Demo shared with stakeholders for feedback.** Josh confirmed the live leaderboard URL was shared externally to stakeholders (Amanda and Bryan implied, Puttshack possibly) with the new June League heading, As-of-ET timestamp, and working score flow. No feedback captured in-session yet; awaiting response.

    **Files created this session:** `/Users/joshsearcy/.claude/plans/i-lost-the-handoff-twinkling-token.md` (plan file), `01-planning/puttshack-mvp/summaries/spine-explained-plain-language.md` (stakeholder-facing explainer). **Files changed:** `01-planning/puttshack-mvp/poc/leaderboard-web/app/page.tsx` (heading, status-strip copy, added `requireSheetId()` / `fetchGviz()` / `fetchLastScoreAt()` helpers, replaced `formatUpdated()` with `formatAsOf()`, Promise.all in `LeaderboardPage`, conditional span render); `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs` (`FORM_FIELD_MAP.entered_by` and preamble comment); `docs/PROJECT-NOTES.md` (this entry + Last Updated refresh + Planned Future Sessions refresh). **Files deployed:** `leaderboard-web` to Vercel production (alias `leaderboard-web-chi.vercel.app`, deployment URL `leaderboard-7sqciq2j5-joshs-projects-811658fe.vercel.app`). **Files updated externally by Josh (not on disk):** Apps Script editor bound to Sheet `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8` (Code.gs pasted + saved); Google Form bound to that Sheet (Responses → Collect email addresses = Verified; "Entered by" question deleted).

    **Lab Notes (things worth remembering).** (i) **Google Forms Verified mode always shows a per-submit email confirmation checkbox for signed-in submitters.** Not a settings bug; Google has no override. Acceptable for two-admin MVP; unacceptable if per-submission friction is a hard no, in which case the Form has to be replaced by a custom form surface. (ii) **Replacing a local `.gs` file does nothing to the live Apps Script.** Apps Script code lives on Google's servers. The local file is a reference copy. Changes must be pasted into the editor at `script.google.com` and saved there for the form-submit trigger to pick them up. Installable triggers run the latest saved code, not a deployed Web App version — `Deploy → New version` is required for `doPost`/`doGet` changes but is irrelevant for `onFormSubmitHandler`. (iii) **Editing column H free-text with admin initials (`"Josh"`) is indistinguishable on the Sheet from a verified-email column value until you look at the content** — use the Scores gviz query for the newest rows to verify the wiring actually changed (not just that the Form submit succeeded). (iv) **Vercel-linked Next.js projects deploy cleanly via `vercel --prod --yes` from the project directory** even without a git repo; `.vercel/project.json` is the only link artifact. Build was fast (17s) and aliased automatically.

    **Deferred (parked for Session 35 unless otherwise noted).** (1) Session 33's verdict rewrite in `session-33-notes.md` — still open. (2) Session 33's F1 premise-note edit in `poc-plan.md` §10 — still open. (3) Test 1B concurrency (now Session 36) — unchanged. (4) Client-side caching tightening on `leaderboard-web` (reduce `revalidate` from 60s to 15–20s, or add SWR/polling) — offered, not requested. (5) `clearScores()` before real data entry — still open. (6) Delete archived v1/v2 Apps Script Web App deployments — cosmetic, still open. (7) Orphan row from Session 32 Form-edit-response on Leaderboard — stays per Option A. (8) `poc/` vs. `poc-artifacts/` folder consolidation — still open. (9) Pre-fix Scores rows with `edited_by="Josh"` (3 rows) — benign, stay. (10) Post-stakeholder-demo feedback capture — open until stakeholders respond.

    **Status.** Leaderboard and Form/Apps Script spine visually and functionally tightened for stakeholder demo. Live production URL `https://leaderboard-web-chi.vercel.app` shows the June League heading and real last-score-time ET timestamp. `Scores!H` now captures verified Google account emails automatically on every Form submission. Stakeholder-facing spine explainer drafted in the project-appropriate voice and saved alongside the other summaries. Operating-cost answer documented verbally ($0/season on free tiers; first paid line item at venue #2 for Supabase Pro ~$25/mo). No Agreed Decisions changed. Session 35 remains the variant survey + Session 33 verdict reframe; Session 36 remains Test 1B concurrency; Session 37 remains the architecture commit.

35. **Session 35: WeLevel investigation + skinniest-MVP vs Future Scope separation (Apr 22, 2026).** Claude Code session. Non-coding: research + design + documentation. Josh opened with a broad request to understand the WeLevel Unlimited account and plan how to configure it, use it, and integrate it with Claude Code / Cowork / dev tooling. Session pivoted midway after Josh pushed back on an over-built plan (initial plan assumed Supabase-as-system-of-record was locked, which contradicted memory). Ended with four deliverables ready for review and a clean separation of Season 1 scope (skinniest-MVP spine + WeLevel as CRM/comms) vs Future Scope (Player Hub + Supabase + Vercel webhook receiver). Thirteen work streams.

    **(1) Initial exploration.** Parallel Explore agent inventoried existing WeLevel materials: `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md` (15-screen audit, Apr 5), GHL API v2 OpenAPI specs archive (`01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/` — 38 specs including `contacts.json`, `custom-fields.json`, `oauth.json`, `voice-ai.json`, `workflows.json`, `locations.json`, plus 57 webhook payload schemas), `03-dev/migrations/0001_initial_schema.sql` (Supabase schema with `players`, `scores`, `leagues`, `seasons`, `league_nights`, `fever_staging`, `oauth_tokens`, `webhook_replays`), `03-dev/scaffold-plan.md` (Next.js 15 + Supabase monorepo blueprint for Session 28), `03-dev/runbook-external-setup.md` (Supabase/Vercel/Google/Apple/Facebook/Stripe setup runbook). Glossary confirmed WeLevel role; memory MEMORY.md entries surfaced.

    **(2) Plan drafted + user correction.** First plan (rev 1) stated "Supabase is system of record (locked Session 29)" based on Explore agent read of PROJECT-NOTES. Josh rejected the plan: Supabase is NOT locked; POC spine (Forms + Apps Script + Sheets + Vercel leaderboard, already live for Admin-Enters-Score → Leaderboard-Updates) stays a live option. Q2 ordering was also missing from narrative. Also requested WeLevel Agents (Voice AI + Conversation AI) be characterized, not deferred. Feedback memory saved: `feedback_dont_claim_architecture_locked.md` — when memory flags a topic as open, trust memory over session notes; design downstream integrations backend-agnostic.

    **(3) Plan rev 2 drafted + approved.** Reordered to Q1 → Q2 → Q3 → Q4 presentation. Added Q1a WeLevel Agents sub-investigation (Voice AI, Conversation AI, Workflow AI, Marketing AI, Guardrails). Kept backend-agnostic design. Saved at `/Users/joshsearcy/.claude/plans/we-need-to-investigate-vast-cascade.md`. Plan sequencing: Phase 0 (AM email + 10DLC + Community confirm) → Q1 append → Q4 smoke-test → Q3 spec → Q3 execution → Q2 playbook.

    **(4) Ultraplan handoff attempted and failed.** Josh chose to send the rev 2 plan to Ultraplan for remote refinement. Ultraplan launch failed: `Background tasks require a git repository (checked: /Users/joshsearcy/Documents/Work/projects/putters-league). Initialize git or run from a git repository.` Git init commands staged (`git init -b main` + `.gitignore` heredoc + `git add -A` + baseline commit) with detailed `.gitignore` covering macOS, envs/secrets, dependencies, build outputs, IDE cruft, `.claude/settings.local.json`. Reference memory saved: `reference_ultraplan_workflow.md`. Commands NOT executed — Josh pivoted to in-terminal review instead.

    **(5) Plan reviewed in terminal + approved.** ExitPlanMode invoked with allowedPrompts for Bash (git + node/npm + file reads). Auto mode engaged.

    **(6) Q3 PL Setup Spec drafted (rev 1).** Created `marketing/WeLevel-PL-Setup-Spec.md`: 10 custom fields (`pl_source`, `pl_venue`, `pl_league_session_id`, `pl_group_id`, `pl_enrollment_status`, `pl_player_tier`, `pl_re_enrollment_eligible`, `pl_fever_transaction_id`, `pl_last_league_night`, `pl_nights_attended`), 7 tags, 6-stage PL Season Pipeline (Lead → Registered → Paid → Active Player → Season Complete → Re-Enrolled), 4 workflows (A new-contact welcome, B pre-event reminders T-48h/T-24h/T-2h, C post-event thank-you + NPS, D end-of-season re-enrollment), Voice AI inbound FAQ config, Workflow AI draft-assist. Pipeline replaces stock "Direct Sales Pipeline." API path confirmed: `POST /locations/{locationId}/customFields` (v2 custom-fields endpoint supports only Custom Objects + Company; contacts use the v1-style locations endpoint).

    **(7) Q4 Tech Integration Guide drafted (rev 1).** Created `marketing/WeLevel-Tech-Integration-Guide.md`: PIT auth recommendation (single-operator simplicity over OAuth), env vars (`GHL_LOCATION_ID`, `GHL_PIT_TOKEN`, `GHL_API_VERSION`, `GHL_API_BASE`, `GHL_WEBHOOK_SECRET`), 6 webhook subscriptions (`ContactCreate`, `ContactUpdate`, `ContactDndUpdate`, `ContactTagUpdate`, `OpportunityStageUpdate`, `InboundMessage`), Backend-Adapter pattern preserving Sheets-vs-Supabase reversibility, marketplace audit of 6 apps of 1,282 (all skipped except Stripe native), no custom MCP server.

    **(8) Q4 smoke-test scaffold created.** Created `03-dev/scripts/ghl-admin/` with `.env.example` (PIT scopes listed), `ghl-smoke-test.mjs` (Node 18+ raw fetch, `GET /contacts/?locationId=...`, prints contact count + first 5; fails fast on any auth/scope issue), `README.md` (PIT generation steps, setup, safety notes). Runnable via `node --env-file=.env.local ghl-smoke-test.mjs`. No SDK install required; the official `@gohighlevel/api-client` reserved for the future webhook handler.

    **(9) Infrastructure context question + domain discovery.** Josh asked foundational questions about website/stack architecture. Explained the Hub/marketing distinction and asked where `puttersleague.com` DNS pointed. Josh answered with a screenshot: WeLevel Domains UI shows `www.puttersleague.com` as **"Redirected"** with **1 Website + 1 Blog, "All Set"** — confirming WeLevel hosts marketing + blog. Registration at GoDaddy. Two open items surfaced: (a) who currently holds the GoDaddy account; (b) whether `puttersleagueadmin@gmail.com` is regular Gmail or should upgrade to Google Workspace.

    **(10) Skinniest-MVP architecture decisions locked in.** Josh explicitly confirmed: POC spine = skinniest MVP, Player Hub NOT in Season 1. Supabase not committed. Clean-slate recommendation accepted: WeLevel for marketing + CRM + comms; Vercel (leaderboard only for S1) + eventually Next.js+Supabase for Future (Hub era). Account ownership goal: everything under `puttersleagueadmin@gmail.com`, not personal accounts.

    **(11) Q3 + Q4 deliverables revised to rev 2.** Rewrote `marketing/WeLevel-PL-Setup-Spec.md` with Season 1 vs Future Scope tags: dropped three custom fields (`pl_group_id`, `pl_player_tier`, `pl_nights_attended`) as Hub-era concepts, down from 10 to 7 S1 fields. Rewrote `marketing/WeLevel-Tech-Integration-Guide.md` to replace Backend-Adapter pattern with direct Apps Script Web App integration (no Vercel middleware): Sheets ⇄ WeLevel via `UrlFetchApp` push + `doPost` webhook receiver, Google Apps Script signature verification + replay dedupe + shared-secret query param, reuses Session 33's POC deployment pattern.

    **(12) Infrastructure Overview doc created.** Created `docs/Infrastructure-Overview.md`: Surface→Stack→URL tables (S1 and Future), URL namespace, account ownership table (current + target + checklist), data flow diagram for S1, cost envelope, decision triggers for S1→Future transition (two-of-five bar: player demand for Hub, multi-venue scale, data-model overflow, team growth, Apps Script quota breaks).

    **(13) Session wrap + handoff prep.** Session-management skill invoked. PROJECT-NOTES updated with this Session 35 entry. Planned Future Sessions renumbered to accommodate WeLevel execution streams alongside the existing variant survey + Test 1B + architecture commit track.

    **Key findings.** (i) WeLevel marketing surface is already live on `www.puttersleague.com`; no DNS migration needed. (ii) GHL v2 custom-fields API does NOT support Contacts (only Custom Objects + Company); use `POST /locations/{locationId}/customFields` instead. (iii) GHL workflows API is read-only; workflow authoring must be in the WeLevel UI. (iv) For skinniest-MVP, GHL webhook receivers can point directly at an Apps Script Web App URL — no Vercel middleware needed. (v) The Supabase migration 0001 was drafted Session 27 but Supabase is NOT a locked architecture commitment per Josh (Agreed Decisions entries referencing Supabase as system-of-record reflect earlier intent, not current commitment; this should be formally reconciled in Session 37 architecture commit).

    **Deferred (parked for Session 36+ unless otherwise noted).** (1) Phase 0 WeLevel gap-closures — Josh emails AM for SLA-style scope reply; confirm A2P 10DLC status (blocks SMS workflow design); confirm Community feature license status. (2) Account ownership moves — GitHub Organization creation under `puttersleagueadmin@gmail.com`, Vercel team creation, GoDaddy account holder verification, Google Workspace decision. (3) Git init at project root (commands staged; Josh runs when ready). (4) Q4 smoke-test execution — Josh generates PIT in WeLevel dashboard, populates `.env.local`, runs `node --env-file=.env.local ghl-smoke-test.mjs` to validate 44 contacts returned. (5) Q3 spec review + 5 open items (handoff numbers, workflow copy, `pl_next_league_night` vs Appointments, NPS mechanism, S1 venue enum). (6) Q1a WeLevel Agents characterization — read `voice-ai.json` (115KB OpenAPI spec), draft agent-capability framework, populate `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md` with new sections. (7) Q3 execution — SDK script to create 7 S1 custom fields idempotently + pipeline + workflow UI build; depends on Phase 0 closure and spec approval. (8) Q2 Operator Playbook — write after Q3 execution; 5 runbooks. (9) Reconciliation of Supabase-as-system-of-record Agreed Decisions (lines 60, 77 in Agreed Decisions table) with skinniest-MVP commitment — pending variant survey outcome in Session 36. (10) Session 34's deferred items unchanged: verdict rewrite in `session-33-notes.md`, F1 premise-note in `poc-plan.md`, `clearScores()` cleanup, archived Web App deployments, orphan row, `poc/` vs `poc-artifacts/` consolidation.

    **Status.** Four WeLevel deliverables ready for Josh review: Setup Spec (rev 2, S1 vs Future tagged), Tech Integration Guide (rev 2, Apps Script direct path), Infrastructure Overview (new, consolidated), smoke-test script (runnable once PIT is generated). Season 1 architecture clarified and named: skinniest-MVP spine + WeLevel as CRM/comms layer, no Vercel middleware, no Supabase. Account ownership path defined (GitHub org + Vercel team under `puttersleagueadmin@gmail.com`), execution pending. Two memories locked in (architecture-not-locked feedback, Ultraplan workflow reference). Domain hosting confirmed: WeLevel live on `www.puttersleague.com`. No Agreed Decisions changed in this session — the Supabase-related ones remain on the books pending Session 36 variant survey and Session 37 architecture commit.

    **Files created this session:** `marketing/WeLevel-PL-Setup-Spec.md` (rev 1 then rev 2), `marketing/WeLevel-Tech-Integration-Guide.md` (rev 1 then rev 2), `docs/Infrastructure-Overview.md`, `03-dev/scripts/ghl-admin/.env.example`, `03-dev/scripts/ghl-admin/ghl-smoke-test.mjs`, `03-dev/scripts/ghl-admin/README.md`, `/Users/joshsearcy/.claude/plans/we-need-to-investigate-vast-cascade.md`, `/Users/joshsearcy/.claude/projects/-Users-joshsearcy-Documents-Work-projects-putters-league/memory/feedback_dont_claim_architecture_locked.md`, `/Users/joshsearcy/.claude/projects/-Users-joshsearcy-Documents-Work-projects-putters-league/memory/reference_ultraplan_workflow.md`. **Files changed:** `/Users/joshsearcy/.claude/projects/-Users-joshsearcy-Documents-Work-projects-putters-league/memory/MEMORY.md` (two new entries indexed), `docs/PROJECT-NOTES.md` (this entry + Last Updated refresh + Planned Future Sessions renumbered), `docs/next-session-prompt.md` (rewritten for Session 36). **Files consulted but not modified:** `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md` (full read, 165 lines), `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/custom-fields.json` (300-line head), `.../apps/workflows.json` (full), `.../apps/oauth.json` (200-line head), `.../apps/locations.json` (custom-fields endpoint region, lines 3734–4034), `03-dev/migrations/0001_initial_schema.sql` (full, 335 lines), `03-dev/scaffold-plan.md` (full, 186 lines), `03-dev/runbook-external-setup.md` (full, 172 lines), `docs/PROJECT-NOTES.md` (first 150 lines + selected session entries), `docs/next-session-prompt.md` (full, Session 31 content — outdated). **Files listed but not opened:** `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/` (38 OpenAPI specs), `.../docs/webhook events/` (57 webhook schemas).

---

36. **Session 36: WeLevel deliverable review + open-items closure + skinniest-MVP reality check (Apr 22, 2026).** Claude Code session, non-coding: review + writing + design. Maps to Planned Future Sessions §40 (WeLevel execution — account ownership + git init + smoke-test) but covered only **Phase A** (async review + writing); **Phase B** (live account creation, git init, smoke-test) was consciously deferred to the next WeLevel-track session pending Josh's readiness to do the live work and a small set of targeted questions the team needs to resolve. Josh opened with a full Session 36 prompt (WeLevel track) and entered plan mode. Mid-plan, Josh issued "hold" + "restart by reading session notes and prompts," which forced a direct read of the canonical files over reliance on subagent summaries — this caught two exploration errors (claimed `.gitignore` contents were missing when they were verbatim in `docs/next-session-prompt.md` lines 57–94; claimed Session 37 scope discrepancy that resolved on direct read as parallel-track numbering, not a real conflict). Net outcome: all five Setup Spec §11 open items closed or formally deferred, all three Tech Guide inline questions answered in-file, a previously-unmodeled multi-ticket onboarding gap surfaced and addressed, Phase 0 AM email drafted and ready to send, and a candid exec + status summary produced for Amanda/Bryan audience. Fourteen work streams.

    **(1) Plan mode exploration + course-correction.** Three Explore agents in parallel (Session 35 context + infra state; WeLevel deliverables + Josh annotations; GHL Appointments + Fever API + PIT auth confirmation). Two agent findings turned out to be wrong on direct-file read — Josh's "restart by reading session notes and prompts" forced the correction. Subagent summaries catch big-picture shape well but cannot be trusted on exact values like file contents, line numbers, or scope enumerations. Feedback pattern already captured from Session 35 (`feedback_dont_claim_architecture_locked.md`); this session reinforced it.

    **(2) Plan rewrite + approval.** Rewrote plan at `/Users/joshsearcy/.claude/plans/session-36-welevel-deliverable-jiggly-sky.md` grounded in direct file reads; mapped the session to PROJECT-NOTES §40, named the session split (Phase A async vs Phase B live), documented the .gitignore contents from next-session-prompt.md verbatim, and removed the fabricated "missing .gitignore" open question. ExitPlanMode invoked with no allowedPrompts. Auto mode engaged.

    **(3) Fresh-eyes review punch list.** Bulleted in chat (not a file). Three blockers (Workflow B trigger undefined without Appointments; Workflow C "Custom Field Changed" trigger unverified; Tech Guide Vercel-middleware removal left Fever landing unspecified). Eight moderate items (venue enum narrow; Workflow A pl_source branch timing race; merge-field syntax for `{{contact.pl_venue}}` unverified; OpportunityStageUpdate webhook contradiction between §4 and §8 Decision Log; dedup pseudocode not concrete; Apps Script re-deploy papercut not in runbook; pipeline stage-exit logic vague; Workflow A filter risk). Seven nits (NPS circular dependency, §11 item numbering mismatch between body and index, "decide during execution" informal phrasing, README scope list incomplete + stale field count, marketplace re-audit trigger unowned, marketing site "redirected" verbatim-not-verified, doc timestamp collision).

    **(4) Venue enum edit (A2).** `marketing/WeLevel-PL-Setup-Spec.md` §2.1 line 43: `puttshack-chicago` → `puttshack-atlanta-dunwoody`. Single cell edit; verified line 43 is the only authoritative enum location (tag pattern at line 86, merge-field at line 127, narrative at line 187 all unchanged).

    **(5) GHL Appointments overview + recommendation (A3).** New file `marketing/WeLevel-GHL-Appointments-Overview.md`. Grounded in `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/calendars.json`. Key findings: Appointments carry their own `appointmentStatus` enum (new/confirmed/cancelled/showed/noshow/invalid/active/completed) and status transitions are first-class workflow triggers with native T-48h/T-24h/T-2h reminder step types; custom fields attach to Contacts only, never to Appointments; booking widgets are GHL-hosted (via Calendar `widgetSlug`) but not player-required for admin-assigned model; PIT + OAuth are interchangeable at the Bearer layer. **Recommendation: use Appointments, drop `pl_next_league_night` custom field.** Unlocks Workflow B native triggers; keeps `pl_last_league_night` as the Sheets-computed re-enrollment input.

    **(6) NPS brief + recommendation (A4).** New file `marketing/WeLevel-NPS-Brief.md`. Three delivery options (GHL form, Typeform, Google Form) scored on setup effort / Sheet round-trip / polish / cost / response rate. **Recommendation: Google Form for S1** — native round-trip to Sheet means zero integration code; matches the skinniest-MVP shape. If NPS ships S1, `pl_nps_score` + `pl_last_nps_date` promote from Setup Spec §2.2 Future to §2.1 S1 (field count 7 → 9).

    **(7) Setup Spec §11 restructure (A5 + A6).** Preserved Josh's five JS annotations verbatim; added a **Status (Session 36)** line per item: (1) ⏳ Voice AI handoff teed up for founder-level call (Josh/Bryan/Amanda) with "805-PUTT-OFF → Bryan → Amanda → voicemail" recommendation; (2) ⏸ Workflow copy deferred to dedicated planning session, non-blocking; (3) ✅ Appointments overview created, recommend Appointments; (4) ✅ NPS brief created, recommend Google Form; (5) ✅ venue enum updated in §2.1.

    **(8) Tech Integration Guide §3.1 "Upstream: Fever data landing" (A7).** Edited `marketing/WeLevel-Tech-Integration-Guide.md` §3. Removed Josh's inline Fever question; inserted a new §3.1 subsection evaluating four landing paths (direct CSV, Apps Script poll, Fever→WeLevel native, Fever→Vercel middleware) against S1 + Future fit. **Recommendation: Apps Script time-driven trigger on 30-minute cadence against Fever Reporting API async-search endpoints** (`POST /reports/order-items/search` → poll `GET /reports/.../{search_id}`, 202 until ready). Lands into `fever_raw` tab → identity-resolve → `contacts`. Renumbered §3.1 → §3.2, §3.2 → §3.3, §3.3 → §3.4 consistently.

    **(9) Data-Flow-S1.md created (A8 + A9).** New file `docs/Data-Flow-S1.md`. §1 single-page ASCII pipe from Fever purchase → Apps Script poll → Sheet → WeLevel sync → Workflow A/C → Form-based scoring → Workflow C NPS → leaderboard render; step-by-step latency + failure-mode table; identity-resolution rule block (email primary, phone fallback, prefer-oldest on dup). §2 effort comparison: Sheets + Apps Script ~8–12 hrs vs Supabase + Vercel Route Handler ~20–28 hrs for this scope (WeLevel sync layer only, not the full Hub). Deliberately *not* a recommendation — feeds Session 36 variant-survey track and Session 38 architecture commit.

    **(10) Phase 0 AM email draft (A10).** New file `marketing/welevel-am-phase0-email-draft.md`. Five SLA-tone questions: surface operation split (WeLevel-as-agency vs PL-operates), A2P 10DLC status + per-message cost, Community feature license/toggle, Voice AI per-minute rate for 805-PUTT-OFF, data-export/retention/portability guarantees. Leaves signature block and generic "Hi WeLevel team," salutation for Josh to personalize.

    **(11) Mid-review Q&A + multi-ticket gap surfaced.** Josh asked: smoke test purpose; how are we handling "one person purchases N tickets — unknown players"? Surfaced honestly that the multi-ticket onboarding case (Agreed Decision row 61, Session 9) was **not modeled** in Session 35's deliverables or in the Session 36 Data-Flow-S1.md as originally written. Josh directed: amend in place rather than defer.

    **(12) Multi-ticket amendment (Data-Flow-S1.md §1.5).** Added §1.5 "Multi-ticket onboarding — buyer and seats" covering: new `fever_raw` columns (`ticket_count`, `seats_claimed`, `seats_remaining`); new `contacts` column (`buyer_contact_id`); new optional S1 custom field `pl_buyer_contact_id` (TEXT) bringing field count to 8 (or 9 with NPS); stub-contact mechanism for unfilled seats with claim-a-stub and T-24h sweeper handlers; updated Workflow A branching (`fever` AND `buyer_contact_id = self` → buyer welcome w/ invite link; `fever` AND `buyer_contact_id != self` → standard welcome); edge cases enumerated (unfilled seats, duplicate claim, self-referencing buyer, invitee email collision). Session 43 Apps Script handlers: `claimStubFromInvitee`, `sweepExpiredStubs`. Propagated Workflow A branching change into Setup Spec §5.1.

    **(13) Inline-question amendments + build-time risk notes.** Four new file sections addressing Josh's embedded JS questions: (a) `WeLevel-GHL-Appointments-Overview.md` §0 "Player UX — what the end-user actually sees" (email/SMS reminders + .ics attachment; no player-visible URL in S1); (b) `WeLevel-PL-Setup-Spec.md` §0 "Answering review questions" with a floor-vs-full-spec comparison table and a "build the full spec" recommendation (the incremental lift is small, NPS + re-enrollment data matters most for post-pilot business case); (c) `WeLevel-Tech-Integration-Guide.md` §0 "Answering review questions" with an Apps Script quota-headroom table, a prioritized risk list, and eight mitigations to wire at Session 43 (try/catch + email alert, daily health-check, structured logging tab, idempotency keys, rate-limit guards, LockService for races, PIT rotation runbook, documented Vercel+Supabase upgrade path); (d) `docs/Data-Flow-S1.md` §0 answering "do N additional emails change the data flow" — no unless the email merges a field not in §2.1. Two build-time risk notes landed in Setup Spec: §5.1 Workflow A `pl_source` branch timing (propose 5-min wait or Custom Field Changed trigger); §5.3 Workflow C "Custom Field Changed" trigger verification (propose pre-build test).

    **(14) Session wrap + Phase B deferral.** Executive stakeholder summary produced in chat (~110 words, appropriate for Amanda/Bryan audience). Full status summary produced (confirmed / unresolved / blocked, ~550 words). Phase B (B1 Workspace decision, B2 GoDaddy verify, B3 GitHub org, B4 Vercel team, B5 Sheet/Form/Apps Script ownership, B6 Infrastructure-Overview §3 update in place, B7 git init + baseline commit + push, B8 PIT + smoke-test) explicitly deferred — it's live-keyboard work that Josh wanted to talk through next-steps on before executing.

    **Key findings.** (i) **Multi-ticket onboarding was missing from Session 35 deliverables** despite being a year-old Agreed Decision (row 61); caught via mid-review Q&A, not via either Explore agent. Pattern: Explore agents are good at what's in the files they're pointed at; they do not surface what *should* be in the files but isn't. (ii) Exploration agent summaries disagreed with direct file reads on two facts (`.gitignore` location, Session 37 scope); the "restart by reading" directive consistently catches this class of drift — worth making it the default when agent summaries inform plan text. (iii) GHL Appointments unlock the Workflow B trigger cleanly; using them also means custom fields roster doesn't need to grow to include `pl_next_league_night`. (iv) Apps Script quota headroom for S1 is 9×–500× across every dimension; the real risk is silent failure, not overload — mitigations are well-understood and localized to Session 43. (v) Josh's mid-session JS-annotation pattern (embedded review questions in-file rather than a separate review doc) worked well; each annotation got an in-file answer + preserved the question for traceability.

    **Deferred (parked for next WeLevel-track session unless otherwise noted).** **(1) Phase B — account ownership + git init + smoke test** — B1 Workspace decision, B2 GoDaddy verify, B3 GitHub org creation, B4 Vercel team creation, B5 Sheet/Form/Apps Script ownership verify, B6 Infrastructure-Overview §3 in-place update, B7 git init + baseline commit + push (`.gitignore` verbatim in next-session-prompt.md), B8 PIT generation + `ghl-smoke-test.mjs` run. **(2) Phase 0 AM email send** — Josh sends the draft at `marketing/welevel-am-phase0-email-draft.md`; capture AM response for subsequent updates to Infrastructure-Overview §5 cost envelope + WeLevel-Dashboard-Reference. **(3) Q1a WeLevel Agents characterization** — read `voice-ai.json` (115KB OpenAPI), draft "WeLevel Agents — Capabilities & Guardrails" section for `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`. **(4) Voice AI handoff numbers decision** — Josh + Bryan + Amanda founder-level call. **(5) NPS field promotion decision** — if NPS ships S1, promote `pl_nps_score` + `pl_last_nps_date` from §2.2 to §2.1 (field count 7 → 9). **(6) Workflow A `pl_source` branch timing test** — decide 5-min wait vs Custom Field Changed trigger; resolve at Session 42 build time. **(7) Workflow C Custom Field Changed trigger verification** — pre-build smoke test against a test contact. **(8) Q3 execution (Session 42)** — blocked on Phase 0 closure. **(9) Q3 integration wiring (Session 43)** — blocked on Session 42. **(10) Q2 Operator Playbook (Session 44)** — blocked on Session 43. **(11) Supabase-as-system-of-record Agreed Decisions reconciliation** — pending Session 36 variant-survey track and Session 38 architecture commit. **(12) Session 34/35 legacy deferred items unchanged** (verdict rewrite, F1 premise note, `clearScores()`, archived deployments, orphan row, poc/poc-artifacts consolidation).

    **Status.** Phase A deliverables complete. Setup Spec rev 2+ now has: closed §11 open items with resolution trail, a "truly minimal viable config" floor-vs-full table, build-time risk notes on Workflow A + C triggers, updated Workflow A branching for multi-ticket case. Tech Integration Guide rev 2+ now has: answered Apps Script durability question with quota headroom table + 8 mitigations, a new §3.1 Fever landing subsection, cleaned §3.3/§3.4 sequencing. Appointments overview + NPS brief + Phase 0 AM email + Data-Flow-S1.md (with multi-ticket §1.5 + Supabase effort comparison) all created. Exec stakeholder summary (~110 words) and full status summary (confirmed/unresolved/blocked, ~550 words) delivered in chat for handoff to Amanda/Bryan. No Agreed Decisions changed in this session. Phase B deferred for next session per Josh's request to discuss next steps first. **Blockers still external:** A2P 10DLC status, Voice AI per-minute rate, Community feature license — all five questions live in the Phase 0 AM email draft and unblock on AM response.

    **Files created this session:** `marketing/WeLevel-GHL-Appointments-Overview.md`, `marketing/WeLevel-NPS-Brief.md`, `marketing/welevel-am-phase0-email-draft.md`, `docs/Data-Flow-S1.md`, `/Users/joshsearcy/.claude/plans/session-36-welevel-deliverable-jiggly-sky.md`. **Files changed:** `marketing/WeLevel-PL-Setup-Spec.md` (§0 review-questions answer + floor-vs-full-spec table; §2.1 line 43 venue enum; §5.1 multi-ticket branching + `pl_source` timing risk note; §5.3 Custom Field Changed verification note; §11 restructured with Session 36 resolution lines), `marketing/WeLevel-Tech-Integration-Guide.md` (§0 Apps Script durability answer with quotas + mitigations; new §3.1 Fever landing; renumbered §3.2/§3.3/§3.4; rewrote §3.4 Future content with pointer to Data-Flow-S1.md), `docs/Data-Flow-S1.md` (§0 N-emails answer; §1.5 multi-ticket onboarding), `docs/PROJECT-NOTES.md` (this entry), `docs/next-session-prompt.md` (regenerated for next WeLevel-track session: Phase B + Phase 0 kickoff + Q1a Agents). **Files consulted but not modified:** `docs/PROJECT-NOTES.md` (Session 35 entry at line 1346, Agreed Decisions lines 60–88, Planned Future Sessions lines 1384+), `docs/Infrastructure-Overview.md` (full, 182 lines), `docs/next-session-prompt.md` (full, 157 lines — prior version), `marketing/WeLevel-PL-Setup-Spec.md` (full, 279 lines pre-edit), `marketing/WeLevel-Tech-Integration-Guide.md` (full, 307 lines pre-edit), `03-dev/scripts/ghl-admin/README.md` (56 lines).

---

## Planned Future Sessions

36. **Session 36: Reframe Test 1A verdict + variant survey with skinniest-MVP as a named candidate.** (Previously Session 35; pushed by Session 35 WeLevel work.) Two discrete work streams. **(A) Reframing cleanup.** (i) Rewrite the verdict section of `01-planning/puttshack-mvp/poc/session-33-notes.md`: replace "Test 1A FAIL → Variants A/B dead" with "Spine viable under skinniest-MVP framing; Test 1B concurrency is the real open question." Mark rubric checks as premise-dependent vs premise-independent. (ii) Update F1 entry in `poc-plan.md` §10 with a note that the 2s threshold was premise-dependent. **(B) Variant survey.** Widen the decision space before narrowing. Survey at least: (a) **Skinniest-MVP** (Forms + Apps Script + Sheets + Vercel, as-built + 1–2 hrs client-side caching) — evaluate on cost + learning value for 4-week season, NOT production-grade UX thresholds; (b) Forms + formRanger + Sheet + Vercel; (c) Supabase-direct paths including minimal `/admin` without full Hub; (d) approaches not yet surfaced (Airtable, Retool/Tooljet, Tally/Typeform, Cloudflare Workers + D1). For each: expected dev hours, mobile UX profile, concurrency model, duplicate-prevention story, upgrade path, one-sentence kill criterion. Output: decision matrix + ranked recommendation. Advisory, not build.

37. **Session 37: Test 1B concurrency test (if still warranted after Session 36).** (Previously Session 36.) Drive 200 simulated score submissions (100 players × 2 courses) through Apps Script's `doPost` path in a 30-minute window with two arrival shapes (uniform + burst: 40 in 3 min). Second writer: manual Sheet edits from a phone every couple minutes during the burst. Metrics: failed writes, Apps Script execution-log errors, lock timeouts, Sheets API 429s, end-to-end latency, orphan-row rate under concurrent `onFormSubmit` and `doPost` traffic. Only run if Session 36 keeps a Sheet-Primary candidate in scope. Output: `poc-results.md` with a go/no-go verdict.

38. **Session 38: Commit the architecture + propagate (after Sessions 36 and optionally 37).** (Previously Session 37.) Update `scope-tracker.xlsx` with the selected variant; propagate to Agreed Decisions in this file (especially reconcile the Supabase-as-system-of-record entries at lines 60, 77 against the committed variant); retire or revise `03-dev/` accordingly; close out the six Skinny MVP validation questions in `comms/skinny-mvp-validation-questions.md`.

39. **Session 39: Dev kickoff (scope depends on the committed variant).** (Previously Session 38.) If skinniest-MVP wins: stay on Sheets + Apps Script + Vercel leaderboard; extend Apps Script for WeLevel integration. If Variant C wins: rebuild `03-dev/` around Hub Lite (Supabase canonical, magic-link auth, polling leaderboard, CSV Fever ingest, `/admin` route with `admin_actions` audit log). If a Forms-based variant wins: narrower revise — Sheet canonical for scores, Supabase for identity only.

40. **Session 40: WeLevel execution — account ownership + git init + smoke-test run.** Non-code / account infrastructure session. (a) Verify GoDaddy account holder + billing email; decide Gmail vs Google Workspace for `puttersleagueadmin@gmail.com`. (b) Create GitHub Organization `puttersleague` under `puttersleagueadmin@gmail.com`. (c) Create Vercel team, link to GitHub org. (d) Migrate / confirm Sheets + Forms + Apps Script ownership under `puttersleagueadmin@gmail.com`. (e) Run staged git init commands at project root, push to new GitHub org. (f) Josh generates PIT in WeLevel dashboard, populates `03-dev/scripts/ghl-admin/.env.local`, runs smoke-test, validates 44 contacts returned. (g) Migrate / redeploy leaderboard under new Vercel team. No WeLevel config changes this session — setup first, configuration later.

41. **Session 41: WeLevel Phase 0 closure + Q1a Agents characterization.** Pending Phase 0 responses from WeLevel AM (SLA scope, 10DLC status, Community license). (a) Append "Capabilities & Contractual Scope" section to `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md` with AM reply. (b) Read `voice-ai.json` (115KB OpenAPI spec). (c) Draft "WeLevel Agents — Capabilities & Guardrails" section covering Voice AI (805-PUTT-OFF), Conversation AI, Workflow AI actions, Marketing AI, Guardrails. (d) Confirm pilot AI agent scope with Josh (default: inbound Voice AI FAQ + Workflow AI draft-assist; defer outbound Conversation AI + Marketing AI autogenerate).

42. **Session 42: Q3 execution — WeLevel PL setup build (pending Session 36 outcome + Session 40 ownership + Session 41 Phase 0).** (a) Write `03-dev/scripts/ghl-admin/ghl-create-custom-fields.mjs` — idempotent SDK script creating the 7 S1 custom fields per `marketing/WeLevel-PL-Setup-Spec.md` §2.1. (b) Run it against the PL location. (c) Build "PL Season Pipeline" (6 stages) in WeLevel UI. (d) Pause 5 stock workflows. (e) Build Workflows A–D in UI workflow builder (spec §5). (f) Configure Voice AI inbound FAQ per spec §7.1. (g) Enable Workflow AI draft-assist per spec §7.2. Output: working WeLevel configuration matching the spec, verified per spec §10.

43. **Session 43: WeLevel integration wiring — Apps Script Sheets ⇄ WeLevel sync.** (a) Add Contacts tab to the PL Sheet (or create a separate CRM Sheet owned by `puttersleagueadmin@gmail.com`). (b) Write Apps Script function `pushContactToGhl(rowValues)` per `marketing/WeLevel-Tech-Integration-Guide.md` §3.1. (c) Write `doPost` handler for GHL webhooks per §3.2; verify signature per §5. (d) Deploy as Web App; register the `/exec` URL in WeLevel Settings → Integrations → Webhooks for the 6 S1 events. (e) End-to-end test: create a contact in WeLevel, confirm Sheet row appears; edit the Sheet, confirm WeLevel contact updates.

44. **Session 44: Q2 Operator Playbook.** After Sessions 42 + 43 make the system live. Write `marketing/WeLevel-Operator-Playbook.md` with 5 numbered runbooks <15 lines each: contact triage / conversation response / pipeline stage movement / social approval / campaign send. Josh does a click-through pass on each; Claude captures into runbooks. Non-Josh-readable test: can Bryan or a coordinator execute each runbook without clarification.
