# Pilot MVP: Website Approach

**Created:** April 4, 2026
**Context:** Owner meeting debrief. Reassessment of MVP scope given new partnership information (Fever not signed, WeLevel signed with expanded role, Puttshack operates on-premise, 4-system data flow). Recommendation: build website MVP for pilot, app for scale.

---

## Why Website Over App for Pilot

The new partnership landscape (as of Apr 4) introduces integration dependencies that can't be resolved before a pilot. A website MVP eliminates external dependencies, reduces scope, and solves the two hardest UX problems (walk-up registration and multi-ticket onboarding) by default.

### Key Advantages

1. **QR codes already exist at Puttshack.** Scan → browser → play. No app download barrier.
2. **Solves walk-up registration.** Player scans QR at venue, opens browser, registers, scores. No app store detour.
3. **Solves multi-ticket onboarding.** Buyer shares a URL with their group. No "tell your friends to download the app" friction.
4. **Known tech stack.** Next.js + Vercel (already in the stack) vs. React Native + Expo (new).
5. **Instant iteration.** Deploy fixes between league nights or mid-night. No App Store review cycles.
6. **Leaderboard integration for free.** The website's leaderboard pages can become the public leaderboard on puttersleague.com, solving the WeLevel outbound integration as a byproduct.
7. **One codebase.** Player-facing and admin-facing views are routes in the same app.

### Tradeoffs

| Concern | Impact | Mitigation |
|---|---|---|
| Push notifications unreliable on iOS | Real limitation. "Your tee time is in 15 min" matters. | SMS/email via WeLevel CRM. Adequate for 1-location pilot. |
| Offline scoring less robust | Service workers + IndexedDB work but are fiddlier than Expo SQLite. | Puttshack has WiFi. Test reliability during pilot. If insufficient, prioritizes native app for Phase 1. |
| No App Store presence | No discoverability via store search. | Nobody is searching for "Putters League" yet. QR codes and Fever (later) drive discovery. |
| Not native feel | Good with PWA meta tags but not true native. | Scoring and leaderboards are form-based and table-based. Not gesture-heavy UI. |

---

## Scope: Website MVP

### What Gets Built

**Frontend (Next.js + Vercel)**

| Feature | Why It's In | Hours (est.) |
|---|---|---|
| Auth (email magic link) | Can't have users without accounts. No Apple Sign-In required for web. | 10-15 |
| Player profile | Name, email, home league, division | 10-15 |
| League/event listing | Players see upcoming league nights | 10-15 |
| Puttshack round-total scoring | Player enters score from venue scoreboard | 25-35 |
| Partner verification | Submit → partner confirms → final. Dispute → admin queue. | 35-45 |
| Per-night + per-league leaderboard | V1 priority per owners | 25-35 |
| Per-location leaderboard | Pushes to app AND website (owners specified) | Included above (same codebase) |
| Admin controls | Score overrides, dispute resolution, league management | 20-25 |
| Notifications (email/SMS fallback) | Tee time published, score verified, leaderboard updated | 10-15 |
| Offline queueing (service worker) | Venues have spotty connectivity | 15-20 |

**Frontend subtotal: 160-220 hours**

**Backend (Supabase + Next.js API routes)**

| Feature | Why It's In | Hours (est.) |
|---|---|---|
| Supabase schema + auth | Foundation | 10-15 |
| Scoring engine + leaderboard queries | Core product logic | 25-35 |
| Admin API | Score overrides, league CRUD, player management | 15-20 |
| Leaderboard export endpoint | JSON/CSV for WeLevel to pull (also serves public leaderboard pages) | 10-15 |

**Backend subtotal: 60-85 hours**

**DevOps**

| Item | Hours (est.) |
|---|---|
| Vercel deployment, environment config, domain setup | 5-10 |

**Total (before group setup): 225-315 hours**

### Must Solve: Group Setup Flow (Multi-Ticket Purchase)

**Scenario:** A user buys 4 league enrollments on Fever (themselves + 3 family members). Only the buyer is in the CRM. All 4 need to be registered in PL and grouped together as a pairing before league night.

**Why this is MVP-critical:** This is a primary use case, not an edge case. Family and friend groups buying together is expected behavior. If the 3 unnamed people can't get into the system and grouped before showing up, league night operations break down (no pairings, no tee times, no roster for Puttshack).

**Proposed flow:**

```
FEVER PURCHASE
  Buyer purchases 4 league enrollments
  Fever sends buyer data + enrollment count to WeLevel CRM

POST-PURCHASE EMAIL (via WeLevel)
  Buyer receives confirmation with "Set up your league group" link

GROUP SETUP PAGE (PL website)
  Buyer clicks link → lands on PL website
  Buyer creates account (or auto-created from Fever data)
  Buyer sees: "You have 4 spots. Invite your group."

  Option A: Enter emails
    Buyer enters 3 email addresses
    Each person gets email with link to join the group
    Each person clicks link → creates account → joins group

  Option B: Share invite link
    Buyer gets a unique group link
    Texts/shares to family
    Each person opens link → creates account → auto-joins
    Link shows "2 of 3 spots remaining" as people join

GROUP STATUS (visible to buyer)
    ✓ Josh (you)
    ✓ Sarah (joined)
    ○ Mike (invited, not yet joined)
    ○ Emma (invited, not yet joined)

ADMIN VIEW
  Admin sees pre-formed groups when assigning pairings/tee times.
  A group of 4 = a ready-made pairing. Just assign a tee time.
```

**Why this works better on web than app:** Every step is "click a link." The buyer clicks a link from email. Each invitee clicks a link from the buyer. No one needs to find and download an app from a store. For 4 people, that's 4 link clicks vs. 4 app downloads.

**What needs to be built:**

| Component | Description | Hours (est.) |
|---|---|---|
| Group/invite model in Supabase | Groups table, invite tokens, enrollment slots | 5-8 |
| Group setup page | Buyer lands here post-purchase. Enter emails or get share link. | 10-15 |
| Invite claim page | Invited person creates account and joins group | 5-8 |
| Group status view | Buyer sees who's joined, who's pending | 5-8 |
| Admin: group → pairing | Admin sees pre-formed groups when assigning pairings/tee times | 5-8 |

**Group setup subtotal: 30-47 hours**

**Edge cases:**

| Scenario | Handling |
|---|---|
| Only 2 of 3 invitees join before league night | Admin sees incomplete group. Can merge with another partial group or leave as group of 2. |
| Invitee creates account but doesn't set up profile | Reminder email 48hrs before league night (WeLevel CRM). |
| Buyer wants to change a group member | Revoke invite, send new one. Self-service on group status page. |
| Two buyers (2 tickets each) want to merge into group of 4 | Phase 1 feature. For pilot, admin merges manually. |
| Walk-up wants to join an existing group | Admin adds them manually on league night. |

**Fever dependency:** This flow requires Fever to pass enrollment count per buyer. If Fever can't provide that, the buyer self-declares group size on the setup page ("How many people are in your group?"). For the pilot without Fever, each person registers individually and the buyer creates a group post-registration.

---

**Updated Total: 255-362 hours (6-9 weeks solo + AI)**

### What Gets Done Manually (No Code)

| Process | Manual Workaround | Replaced By (Later) |
|---|---|---|
| Registration | Players register on website directly (email + payment via Stripe) | Fever integration when signed |
| WeLevel CRM sync | Export player list from Supabase, share with WeLevel | Automated sync when format agreed |
| Puttshack roster | Export league roster as PDF/spreadsheet, email to Puttshack contact | Automated push when format agreed |
| Walk-up registration | Player scans QR at venue → opens website → registers → pays → joins league | Same flow, just formalized |
| Multi-ticket purchase | Group setup flow built into MVP (buyer invites group via link/email) | Fever auto-populates enrollment count later |
| Pairings | Admin assigns manually via admin interface | Auto-pairing engine in Phase 1 |
| Tee time assignment | Admin sets manually based on registration count | Automated scheduling later |
| Player notifications | Email confirmations + WeLevel SMS/CRM | Native push in app (Phase 1) |

### What's Cut (Deferred)

| Feature | Why It's Cut |
|---|---|
| Fever webhook integration | Fever not signed. Can't build to undefined spec. |
| WeLevel automated sync | Format TBD. Manual export works for pilot. |
| Puttshack automated roster push | Format TBD. Email/PDF works for pilot. |
| Auto-pairing engine | Manual pairing works at pilot scale. |
| Hole-by-hole scoring mode | Puttshack uses round-total only. Build one mode first. |
| Friend/partner request flow | Manual pairing covers this for pilot. |
| National leaderboard | Not needed for single-location pilot. |
| Player rating system | Phase 2+. |
| Photo verification | Partner verification + kiosk person covers disputes. |
| Native app (React Native) | Phase 1, after pilot validates the product. |
| Apple/Google Sign-In | Not required for web. Add when native app is built. |

---

## Comparison: Website MVP vs. App MVP

| | App MVP | Website MVP |
|---|---|---|
| Hours | 285-390 | 255-362 |
| Weeks (solo + AI) | 8-10 | 7-9 |
| External dependencies | 0 | 0 |
| Stack | React Native + Expo (new) | Next.js + Vercel (known) |
| Walk-up registration | Friction (download app) | Frictionless (scan QR → browser) |
| Multi-ticket onboarding | Unsolved | Solved (share a URL) |
| Instant updates mid-pilot | No (App Store review) | Yes |
| Push notifications | Reliable | Unreliable on iOS. SMS/email fallback. |
| Offline scoring | Strong | Adequate |
| Leaderboard on website | Separate integration needed | Built-in (same codebase) |

**Website MVP is ~20% smaller scope, 2 weeks faster, on a known stack, and solves the two hardest UX problems by default.**

---

## Phased Path

| Phase | Vehicle | Purpose |
|---|---|---|
| **Pilot** (6-8 weeks) | Website (Next.js + Vercel) | Prove scoring, verification, leaderboards with real players at one Puttshack |
| **Phase 1** (post-pilot) | Native app (React Native + Expo) | Native push, deep offline, Fever integration (once signed), auto-pairing engine |
| **Ongoing** | Website stays | Public leaderboard on puttersleague.com. Admin dashboard. Walk-up registration fallback. |

The website doesn't die after the pilot. It becomes:
- The public leaderboard integration with WeLevel/puttersleague.com
- The admin dashboard for league management
- The walk-up registration fallback (QR → browser → register)
- The tournament registration front door (Stripe)

---

## Biggest Risk

Registration without Fever means PL drives its own enrollment for the pilot:
- WeLevel (social media, CRM, AI agents -- signed with unlimited services)
- QR codes at Puttshack (already in place, currently pointing to puttersleague.com)
- Puttshack staff promoting on-site
- Direct outreach by Amanda/Bryan

For one pilot at one location, this is manageable. For scale, Fever becomes essential.

---

## Open Questions That Don't Block This MVP

All 14 new questions from the Apr 4 owner meeting (Q30-43) are either deferred or handled by manual workarounds. The website MVP has zero external integration dependencies. It can be built and piloted while partnership details settle in parallel.
