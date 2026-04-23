# Putters League Project Glossary

Terms, people, and shorthand specific to the Putters League project.

## People

| Shorthand | Full Name | Role |
|-----------|-----------|------|
| Amanda | Amanda (last name TBD) | PL co-owner. Primary business relationship holder (Puttshack COO, IAAPA contacts, Australian association). Fever and WeLevel both confirmed. |
| Bryan | Bryan (last name TBD) | PL co-owner. |
| Veronica | Veronica (last name TBD) | PL team member. Present in owner meeting. |
| Josh | Josh Searcy | Product/dev. Solo developer building the app. |

## Product Terms

| Term | Meaning |
|------|---------|
| PL | Putters League. Positioned as a **putting league** platform (not just "mini golf") — broadens addressable market beyond entertainment mini golf venues. |
| Squabbit | Former tournament scoring platform. Not mini golf-specific. **Retired (confirmed Apr 2).** Fully replaced by PL app. |
| League night | A single evening event at a venue. **100 player cap per night at Puttshack for MVP.** Tee time window: 6:30–7:00. |
| League | The venue-specific program. A League is tied to a location. e.g., *Puttshack Midtown ATL League*. A League can run multiple Seasons over time. Players join a Season; they belong to a League. |
| Season | A time-bounded run of a League. e.g., *Summer '26* or *May 2026*. One row in the Seasons Google Sheet per time-bounded run. |
| Divisions | Pro, Amateur, Women's. Configured per event. Separate leaderboards. |
| Scoring modes | Two modes: hole-by-hole (standard strokes, lower wins) and round-total (Puttshack points, higher wins). Configurable per venue. Score entry happens at 9 holes (per-course), not 18 — Puttshack scoreboard resets between courses. |
| Partner verification | Anti-cheating mechanism. Playing partners must confirm each other's scores before finalization. Disputes go to admin queue. |
| Player Hub | Authenticated PWA at `play.puttersleague.com`. Single URL for all player-facing league functions: check-in, score entry, score verification, leaderboard, profile, group info. Replaces standalone SMS-linked pages. Players authenticate via Google/Apple/Facebook (Supabase Auth). Add-to-home-screen prompt for native app feel. |
| Leaderboard tiers | Four levels: per-night, per-league, per-location, national. National is Phase 2. |
| Playoff round | Tiebreaker. Admin-triggered manually, not automatic. Mechanics TBD. |
| Groups (Puttshack) | Player groups of 2–6. Same groups persist across all rounds within a league night. Assigned ahead of time with tee times. Players can choose partners at registration; otherwise PL auto-assigns. Puttshack's own group system is ignored. **OPEN QUESTION:** Whether 2 registered-together players form their own group or roll into a larger group (up to 6) is pending PL Leadership decision. |
| Tee times | Assigned time slots for each group on a league night. Published to players in advance via Player Hub + GHL notification. |
| Friend/partner request | Registration option allowing players to choose who they play with. If using Fever, may need to happen in PL app post-registration (depends on Fever's custom field support). |

## Venue / Domain Terms

| Term | Meaning |
|------|---------|
| Puttshack | Primary launch partner. Tech-forward mini golf venue chain. 20 locations, targeting 200 within 36 months. Uses RFID scoring and in-venue kiosks. COO relationship via IAAPA. Kiosk handles player check-in (names, groups, courses, tee times, RFID ball distribution). Roster delivery confirmed via email (verbal confirmation Apr 13). |
| PopStroke | Tiger Woods-backed mini golf chain. 19 locations. Tried leagues internally, failed after 3 of 8 weeks. Potential future PL venue. |
| Puttery | Rory McIlroy-backed mini golf chain. 7 locations, targeting 50. No league capability. |
| Salty Turf | New entrant, franchise model. No league capability. |
| Putter's World / Putting World | Smaller-scale franchise. No league capability. |
| RFID scoring | Puttshack's automated scoring via RFID-embedded balls. Scores display on venue scoreboards per hole. Players don't manually count strokes. |
| Supertubes | Puttshack bonus scoring mechanic. Worth up to ~50 additional points on top of hole scores. |
| Kiosk | Puttshack's in-venue check-in stations. Displays player names, group assignments, courses, tee times. Players receive RFID ball at kiosk. PL roster email provides the data loaded into the kiosk. Puttshack assigns a person to manage each event's kiosk. |
| Venue downtime | Off-peak hours at mini golf venues. PL's core value prop: monetize this unused capacity with leagues. |

## Puttshack Scoring

| Shots | Points |
|-------|--------|
| HIO (1) | 50 |
| 2 | 40 |
| 3 | 35 |
| 4 | 30 |
| 5 | 25 |
| 6 | 20 |
| 7 | 18 |
| 8 | 16 |
| 9+ | 15 |

Higher score wins. Inverse of traditional stroke play.

## Partnerships & External Services

| Term | Meaning |
|------|---------|
| Fever | Event platform. **NOT YET SIGNED (Apr 13) but "very likely."** Role: marketing, ticket sales, payment processing. Sells league enrollments only (~4 weeks). $1.8B valuation, 200+ cities, Goldman Sachs-backed. Has Reporting API and AsyncAPI partner specs. Fee structure: service fee on top of MSRP + ~30% of true ticket cost. PL net ~$45-49/player on $75 MSRP. Not involved in tournaments. Amanda negotiating with PL contract considerations (data export, direct contact rights, data retention, no data resale). |
| WeLevel | **SIGNED (Apr 4)** with "unlimited" services. All social media, CRM, website hosting (puttersleague.com), AI agents. Built on GoHighLevel/LeadConnector. Stripe connected. 44 contacts in CRM. |
| GoHighLevel / GHL | CRM platform that WeLevel is built on (white-labeled as LeadConnector). Has REST API, webhooks, Zapier/Make integrations, 1,282 marketplace apps. Downstream of PL's Supabase database. Receives synced contact data and trigger events. Never writes back to PL. Automated bounce/unsubscribe sync from GHL → Supabase included in MVP. |
| Two-path registration | Architectural pattern: Puttshack leagues register via Fever → Supabase → GHL contact creation → Player Hub onboarding. Tournaments register via PL website → Stripe → Supabase. Single player database. Walk-up at venue is a third path (system TBD). Player Hub (`play.puttersleague.com`) is the onboarding destination for all paths. |
| qr-code.ai | QR code tool used by Amanda/Bryan at test Puttshack location. Currently points to puttersleague.com. |
| WATL | World Axe Throwing League. 150+ venues, 20+ countries. Structural analog for PL's league-in-a-box model. |
| IATF | International Axe Throwing Federation. 60-100 venues. Smaller alternative to WATL. AxeScores app (retired Mar 2025) used as feature reference. |
| CRS | Collins Rating System. IATF's player rating number. Recommended as model for PL Phase 2 player rating. |
| IAAPA | International Association of Amusement Parks and Attractions. Industry conference where Amanda connected with Puttshack COO and Australian mini golf association. |
| AMA | American Minigolf Association. Affiliation to display in app branding. |
| USPMGA | United States Professional Minigolf Association. Affiliation/ranking integration (Phase 3). |
| WAGT | World Adventure Golf Tour. Affiliation/ranking integration (Phase 3). |
| LIV Golf | LIV Golf investing in Australian mini golf association. Potential international expansion path. Not near-term. |

## Technical Terms

| Term | Meaning |
|------|---------|
| Block | Development unit in the build process. Each block is a self-contained chunk of functionality with defined inputs, outputs, and dependencies. |
| Supabase | PostgreSQL database + Auth + Realtime. Canonical data store for MVP (replaces Google Sheets + Apps Script). Supabase Auth handles social login. Supabase Realtime enables live leaderboard updates. |
| Capacitor | Not used for PL (that's ArtWise). PL is React Native + Expo (for post-pilot native app). |
| Expo | React Native framework for cross-platform iOS/Android builds. Post-pilot — pilot MVP is website (Next.js). |
| 805-PUTT-OFF | WeLevel's AI phone answering number for PL. Voice AI available in WeLevel dashboard but not yet configured. |
| Website MVP | MVP is a Player Hub PWA backed by Supabase. Authenticated hub at `play.puttersleague.com` with Next.js frontend and Supabase backend. Solves walk-up and multi-ticket onboarding via URL sharing. Players authenticate via Google/Apple/Facebook social login. |
