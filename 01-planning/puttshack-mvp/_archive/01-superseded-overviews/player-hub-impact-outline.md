# Player Hub + Social Auth — Impact on MVP Flows

**Purpose:** Show how adding a player hub (single URL, app-like experience) and social login affects three areas of the MVP plan before updating any documents.

**Key change:** Instead of SMS/email → isolated one-off pages, every player-facing interaction routes through a single hub at `play.puttersleague.com`. Players authenticate once via Google/Apple/Facebook and see all their league info in one place.

---

## 1. User Flow Changes

### What stays the same

- Discovery and purchase still happen through Fever (or walk-up QR → Fever)
- Fever CSV import → Supabase → GHL contact creation
- GHL still sends all emails and SMS notifications
- SMS still delivers timely nudges (check-in reminder, score confirmation requests) at 30-60 min before event
- On-site: Puttshack kiosk check-in, RFID ball, scoreboard — all unchanged
- Partner/group requests still captured during onboarding
- Score entry is still player self-report (Scoreholio model) at 9 holes per course (Puttshack scoreboard resets between courses)

### What changes

| Current Plan | With Player Hub |
|---|---|
| Welcome email links to a GHL profile form | Welcome email links to **hub signup** — player creates account (Google/Apple/Facebook or email+password), then completes profile within the hub |
| Check-in SMS links to a standalone "I'm Here" page | Check-in SMS links to the hub — check-in is a button on the home screen. Player can also check in proactively by opening the hub themselves. Check-in happens 30-60 min before event. |
| Score entry SMS links to a standalone score entry URL | Score entry SMS links to the hub — score entry is a view inside the hub, pre-loaded with the player's group. Score entry at 9 holes (per-course), not 18. |
| Score confirmation SMS links to a standalone confirm/flag page | Confirmation SMS links to the hub — pending confirmations appear as a notification/badge on the home screen |
| Leaderboard is a separate public URL | Leaderboard is a tab within the hub, with real-time updates via Supabase Realtime (still also embeddable on puttersleague.com via iframe; standings in emails are links only, never embedded) |
| Player has no single place to see "my league stuff" | Hub home screen shows: upcoming session date/time, group assignment, pending actions, season standings, personal scores |
| No way to return to league info without finding an old SMS | Player bookmarks the hub URL or adds to home screen (PWA). Always accessible. |

### New steps in the user journey

1. **Account creation (one-time, during onboarding).** After Fever purchase, welcome email directs player to `play.puttersleague.com/join`. Player signs in with Google, Apple, or Facebook — or creates an email+password account. This links their Fever purchase (matched by email) to their hub identity. Profile completion (display name, skill level, partner preferences, emergency contact) happens inside the hub.

2. **"Add to Home Screen" prompt.** After account creation, the hub prompts the player to add it to their phone's home screen (PWA). Optional but encouraged — makes it feel like a native app.

3. **Proactive access.** Players can open the hub anytime to check standings, see their group for the upcoming week, or review past scores. They no longer depend on receiving an SMS/email to access their information.

### Multi-ticket buyer flow adjustment

The invite link flow is unchanged in mechanics, but the destination changes. Instead of a standalone Vercel registration page, the invite link goes to `play.puttersleague.com/join?invite=TOKEN`. The invited player creates their hub account there, and the buyer can see registration status within their own hub view.

---

## 2. System Flow Changes

### What stays the same

- GHL: all email/SMS workflows, CRM, drip campaigns
- WeLevel website: iframe embed of leaderboard (unchanged)
- Roster delivery to Puttshack via email (unchanged)

### What changes

| Current Plan | With Player Hub |
|---|---|
| Vercel hosts 4-5 standalone pages (leaderboard, score entry, check-in, admin, multi-ticket invite) | Supabase backend + Next.js frontend host **one hub app** with views for each function, plus admin pages (still separate/password-protected) |
| No authentication on player-facing pages | **Supabase Auth** added — handles Google/Apple/Facebook sign-in. Auth UID stored in Supabase player record alongside email |
| Player identity resolved by email in URL parameters or SMS tokens | Player identity resolved by **authenticated session** — no token-passing needed in URLs |
| Each page fetches only its own data from Vercel KV | Hub fetches a **player context object** on load: upcoming session, group, pending actions, scores, standings position |
| Fever → Sheets (canonical) | Fever → Supabase (canonical) |
| Apps Script handles pairing, standings, GHL sync | Supabase + Next.js API routes handle pairing, standings, GHL sync |

### New system component: Supabase (Full Backend)

- Supabase is the canonical data store for MVP — PostgreSQL database + Auth + Realtime.
- Supabase Auth handles Google/Apple/Facebook sign-in. Player signs in → gets a JWT → hub uses JWT for all API calls.
- Supabase database stores: player records, auth records, sessions, scores, pairings, standings.
- Replaces Google Sheets + Apps Script entirely for the MVP.
- Supabase Realtime enables live leaderboard updates within the hub.
- Migration from Sheets-based system happens at MVP kickoff; no Sheets-to-Supabase transition during MVP.

### Updated data flow

```
1-4. [Fever purchase → CSV import → Supabase player sync → GHL contact creation]
        │
        ▼
5.  GHL sends welcome email with link to play.puttersleague.com/join
        │
        ▼
6.  Player creates account (Google/Apple/Facebook) → Supabase Auth
    Completes profile in hub → Supabase API writes to player record
        │
        ▼
7-12. [Pairing, reminders, play, score entry (at 9 holes), confirmation, standings all within hub]
```

All integrations now use Supabase as the data source and destination. GHL receives contact data via automated syncs from Supabase (not from Sheets).

### API route changes

| Route | Current | With Hub |
|---|---|---|
| `/api/checkin` | Accepts email + session token from SMS link | Accepts authenticated request (JWT) — knows who the player is |
| `/api/scores/submit` | Accepts group ID + scores + photo, identifies submitter by URL token | Accepts authenticated request — submitter identity from session |
| `/api/scores/confirm` | Accepts score ID + confirm/flag, identifies player by URL token | Accepts authenticated request |
| `/api/player/context` | **Does not exist** | **New.** Returns player's upcoming session, group, pending actions, scores, standings. Single call powers the hub home screen |
| `/api/player/profile` | **Does not exist** (profile lives in GHL form) | **New.** Read/update profile. Writes to Sheets player row + syncs to GHL |

---

## 3. Admin Responsibilities Changes

### What stays the same

All existing admin responsibilities are unchanged:

- Fever CSV import (2x/week minimum)
- GHL contact sync
- Pairing generation and review
- Score dispute resolution
- Standings verification
- Roster delivery to Puttshack
- WeLevel CRM drip campaign setup and maintenance
- On-site coordination (Amanda + Bryan for MVP)
- On-site coordinator carries independent roster copy

### What's new

| New Responsibility | Effort | Frequency |
|---|---|---|
| **Monitor account creation rate** — After Fever import and welcome emails go out, check how many players have created hub accounts vs. how many are still unregistered. Follow up with stragglers. | ~10 min | Weekly (pre-season) |
| **Handle account-email mismatches** — If a player's Fever purchase email doesn't match their Google/Apple login email, their purchase won't auto-link. Admin resolves by manually matching in the Supabase player record. | ~5 min per case | As needed (expect rare) |
| **Supabase dashboard check** — Monitor Supabase for any database, auth, or realtime issues. Check player record sync health. | ~5 min | Weekly |
| **Bounce/unsubscribe sync** — GHL bounce and unsubscribe events sync automatically back to Supabase player records (included in MVP). Monitor for any sync failures. | ~5 min | Weekly |
| **WeLevel/GHL drip campaign setup and maintenance** — Configure and maintain drip campaigns in GHL for pre-event reminders, post-event engagement, and seasonal campaigns. | ~30 min per campaign | Per campaign launch |

### What gets easier

| Responsibility | Why It Gets Easier |
|---|---|
| **Score disputes** | Admin can see who submitted what with authenticated identity — no ambiguity about "which player submitted this score." Token-based identity in the current plan is more fragile. |
| **Player communication** | Players with hub accounts have a verified, reachable identity. Reduces "wrong email" problems from Fever OAuth purchases. |
| **Check-in tracking** | Authenticated check-ins are more reliable than anonymous SMS link taps. Easier to see exactly who checked in vs. who didn't. |
| **Multi-ticket onboarding tracking** | Buyer can see invite status in their hub. Reduces "did my friends register?" questions to admin. |

### What doesn't change but is worth noting

The admin interface (Vercel, password-protected) remains separate from the player hub. Admins don't log in through the hub — they have their own pages. This keeps the admin tools simple and avoids any permissions complexity for MVP.

---

## Scope Impact Summary

| Item | Effort Estimate | Notes |
|---|---|---|
| Supabase setup (PostgreSQL schema, Auth, Realtime config) | 2-3 days | Database design, migrations, real-time subscriptions |
| Supabase Auth (Google/Apple/Facebook providers) | 0.5 day | Auth configuration |
| Player hub shell (tab navigation, authenticated layout, PWA manifest) | 1 day | Single React app replacing standalone pages |
| Refactor existing pages into hub views (check-in, score entry, confirmation, leaderboard) | 1-1.5 days | Same logic, new container, Supabase data source |
| Player context API route (Next.js) | 0.5 day | Aggregates data player needs on hub load |
| Profile view (replaces GHL form for player-facing profile) | 0.5 day | Read/write to Supabase player record |
| Account-purchase linking logic | 0.5 day | Match Supabase auth UID to Fever email |
| Pairing algorithm (Supabase + Next.js, replaces Apps Script) | 1 day | SQL queries and API route |
| Standings calculation (Supabase + Next.js, replaces Apps Script) | 1 day | SQL queries and API route |
| GHL sync (Supabase webhooks, replaces Apps Script) | 1 day | Contact syncs, bounce/unsubscribe sync |
| Fever API integration (enrollment sync, contract requirement) | 0.5-1 day | Next.js API route + scheduled job; CSV fallback if API delayed |
| **Total additional scope** | **~10-13 days** | Supabase backend replaces Sheets + Apps Script entirely for MVP |

### What this sets up for native app transition

- Supabase Auth carries forward — same accounts, same login, zero re-registration
- API routes are the same endpoints the native app will call
- Player context API becomes the native app's home screen data source
- Hub navigation structure (tabs, views) maps directly to React Native screen structure
- Profile data is already in a format the native app can consume
