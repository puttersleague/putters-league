# Putters League — Puttshack Leagues Technology Solution

**Version:** 2.1
**Date:** April 17, 2026
**Status:** Architecture updated for Supabase + Next.js migration (April 15). Architecture review conditions applied (April 17): D3 canonical path, Fever polling default, R1 standings view, R2 forced-flush, R3 health route, R4 identity resolution, R5 post-MVP revisit list, D2 auth defense-in-depth.

---

## Table of Contents

1. [Context & Business Overview](#1-context--business-overview)
2. [System Architecture](#2-system-architecture)
3. [Data Model](#3-data-model)
4. [Data Ownership & Portability](#4-data-ownership--portability)
5. [Feature Specifications](#5-feature-specifications)
6. [AI & Automation Opportunities](#6-ai--automation-opportunities)
7. [Build vs. Buy vs. Configure](#7-build-vs-buy-vs-configure)
8. [Phased Rollout Plan](#8-phased-rollout-plan)
9. [Technology Stack](#9-technology-stack)
10. [Open Questions & Risks](#10-open-questions--risks)
11. [Assumptions Log](#11-assumptions-log)
12. [Plan Review: Skeptical Investor Perspective](#12-plan-review-skeptical-investor-perspective)

---

## 1. Context & Business Overview

### What is Putters League?

Putters League is a **putting league platform** and independent startup (not affiliated with Puttshack) that sells structured, recurring league experiences to consumers at Puttshack indoor mini golf venues across the United States. The company operates on off-peak days — Sunday through Wednesday — with the shared business goal of filling Puttshack's unbooked capacity while building a recurring-revenue subscription product.

Putters League has spoken directly with the Puttshack CEO and expects **open access** to venues on slower days — no formal tee time booking required.

### What is a League?

- A structured competition sold as a flat-fee subscription over 4 weeks
- Played at a specific Puttshack location on a recurring designated day
- Individual players assigned to groups of 2-6 (with self-pairing support for players who want a partner)
- Cumulative scoring tracked across all sessions
- A real-time leaderboard visible to participants throughout the league

### About Puttshack

- 20+ US locations (targeting top 50 DMAs)
- Founded by the creators of Topgolf
- 20,000-30,000 sq ft venues with 4 nine-hole courses, max 6 players per hole
- Proprietary **Trackaball** technology: smart golf balls with embedded sensors (Nordic nRF54L15 SoC) that auto-track every shot. Points-based scoring (highest wins).
- **No public API, no data export** from Trackaball. Scores display on venue digital scoreboards only.
- Revenue: ~55-60% F&B (2/3 alcohol), ~40% amusement
- Off-peak days: Sunday, Monday, Tuesday, Wednesday

### Existing Technology Partnerships

| Partner | Role | Key Capabilities | Limitations |
|---------|------|-----------------|-------------|
| **Fever** (feverup.com) | Ticketing & discovery | Marketplace, season passes, white-label checkout, Fever API access (contract requirement), Reporting API (read-only), group ticketing, B2B portal | No programmatic event creation, no CRM/scheduling/scoring |
| **WeLevel/GHL** (GoHighLevel) | CRM & website | Full API (OAuth 2.0 via official TypeScript SDK), workflow automation with external webhooks, contacts, email/SMS, website builder, community groups, forms, payments. Per-location OAuth tokens stored in PL's `oauth_tokens` table (one row per GHL `location_id`). | No scoring engine, no leaderboards, no pairing logic, no relational queries |

### The Technology Gaps

| Gap | Solution |
|-----|----------|
| Group Pairing & Assignment | Next.js API + Supabase (pairing algorithm in Node.js) |
| Session Scheduling | Supabase + GHL workflows |
| Score Ingestion | Player self-report with photo validation (Scoreholio model) via Next.js API |
| Attendance Tracking | Self-check-in via Player Hub (Supabase Auth) |
| Cumulative Scoring Engine | Next.js API + Supabase |
| Real-Time Leaderboard | Player Hub (Supabase Realtime subscriptions) |
| Admin Dashboard | Player Hub admin section (Supabase Auth) |
| Player Portal | Single PWA (Player Hub) via Supabase Auth (Google/Apple/Facebook) |

---

## 2. System Architecture

### Architecture Diagram

See: [architecture-diagram.md](./diagrams/architecture-diagram.md)

### Component Summary

| Component | Technology | Role |
|-----------|-----------|------|
| **Fever** | SaaS (existing) | Discovery, ticketing, payment processing |
| **GHL** | SaaS (existing) | CRM, contacts, email/SMS workflows, website (one-way inbound from Supabase) |
| **Supabase** | PostgreSQL + Auth + Realtime | Canonical data store, auth provider (Google/Apple/Facebook), business logic (pairing, standings, scoring) |
| **Next.js on Vercel** | Framework + hosting | Frontend (Player Hub) + API routes (talking to Supabase) |
| **Player Hub (PWA)** | Single-URL app at play.puttersleague.com (admin dashboard at play.puttersleague.com/admin, role-gated) | Leaderboard, score entry, check-in, admin panel, all player functions in one authenticated dashboard |

### Data Flow

```
1. Player discovers league on Fever marketplace or Putters League website
         │
         ▼
2. Purchases season pass via Fever (white-label checkout)
         │
         ▼
3. Putters League polls Fever Reporting API every 30-60 min → idempotent upsert into Supabase players table via a staging table (CSV import from FeverZone is a tested runbook, not a live code path — used only if Reporting API credentials are delayed)
         │
         ▼
4. Next.js API creates GHL Contact via API → triggers onboarding workflow
         │
         ▼
5. GHL sends welcome email, profile form, community invite
         │
         ▼
6. Next.js API runs pairing algorithm → assigns groups per session, stores in Supabase
         │
         ▼
7. GHL workflows send group assignments + reminders (email/SMS), data synced from Supabase
         │
         ▼
8. Players authenticate once to Player Hub (play.puttersleague.com) via Supabase Auth (Google/Apple/Facebook)
         │
         ▼
9. Players play 9 holes (one course). Puttshack scoreboard resets between courses. One player per group photographs the digital scoreboard.
         │
         ▼
10. Player submits group scores + photo via Player Hub score entry → stored immediately in Supabase
         │
         ▼
11. Group members confirm scores via SMS or Player Hub (auto-accept after 30 min)
         │
         ▼
12. Scores confirmed in Supabase → Supabase Realtime subscriptions update leaderboard instantly
         │
         ▼
13. Standings recalculate in Next.js API → session total computed from all 9-hole courses
         │
         ▼
14. Leaderboard in Player Hub reflects real-time standings via Supabase Realtime
```

### Integration Points

| From | To | Method | Trigger | Data |
|---|---|---|---|---|
| Fever | Supabase | Fever Reporting API polling (OAuth 2.0 password grant, default MVP path per Fever-API-Integration-Reference.md); CSV upload is a tested runbook fallback if API credentials are delayed; webhook push delivery is a Phase 2 contract ask, not an MVP path | Scheduled job (every 30-60 min) using async-search two-call pattern (see §4B) with idempotency key on `fever_transaction_id`, replay via `fever_staging` | Buyer (name + email, both nullable) is the purchaser. Owner (name + email, both nullable) is the named attendee on each ticket line; these are distinct from Buyer and not always populated. Phone is not in the Fever schema. The Reporting API does not pre-fill attendee identity for group members on multi-ticket orders — the buyer's email appears on all tickets until the invite-redemption flow claims each slot. Fever order ID is the idempotency key. |
| Supabase | WeLevel/GHL | REST API via official GoHighLevel TypeScript SDK (OAuth 2.0). SDK owns token refresh, AppInstall/AppUninstall lifecycle, and webhook signature verification. Per-location tokens persist in `oauth_tokens`. | Next.js API handler on new/updated player | Contact creation, tags, custom fields, workflow enrollment via `POST /contacts/{id}/workflow/{wfId}` |
| WeLevel/GHL | Players | Email / SMS | Workflow triggers | Onboarding, reminders, score alerts |
| Next.js API | Supabase | Direct query/mutation | Player score submission, check-in, pairing, standings | Scores, attendance, group assignments, leaderboard data |
| Supabase | Player Hub (Realtime) | Supabase Realtime subscriptions | Score confirm, standings update | Live leaderboard, standings changes |
| Next.js API | GHL | REST API (OAuth 2.0) | Batch sync of player updates | Roster updates, standings (link only, not embedded) |
| Supabase | Admin Dashboard | Direct query (PostgreSQL) | Admin review | Disputes, overrides, roster data for Puttshack |

### Authentication by System

- **Supabase Auth:** OAuth 2.0 (Google, Apple, Facebook) — players authenticate once and access Player Hub at play.puttersleague.com
- **Supabase Auth (Admin):** Same OAuth 2.0 flow with role-based access control in Supabase RLS (Row Level Security). Admin dashboard at play.puttersleague.com/admin (same app as player experience, role-gated).
- **WeLevel/GHL API:** OAuth 2.0, Next.js stores refresh token securely in environment variables.
- **Fever API:** OAuth 2.0, contract requirement for MVP player enrollment sync.
- **Player Hub (Authenticated):** Supabase Auth required. No separate password.
- **Leaderboard embed (public):** Shareable via read-only Supabase RLS policies (no authentication required for view-only access).

---

## 3. Data Model

### Supabase (PostgreSQL) Structure

Single source of truth for all operational data. Supabase provides auth, real-time subscriptions, and relational queries out of the box.

| Table | Purpose | Key Columns |
|-------|---------|-------------|
| **leagues** | Top-level container | id, name, location, day_of_week, status, created_at |
| **seasons** | One run of a league (4 weeks) | id, league_id, start_date, end_date, week_count, price_msrp, max_players, status |
| **players** | Master player list | id, email, display_name, phone, skill_level, puttshack_screen_name, ghl_contact_id, partner_preference_id, created_at |
| **enrollments** | Player ↔ Season junction | id, player_id, season_id, fever_order_id, payment_status, total_points, current_rank, created_at |
| **sessions** | One weekly play night (4-week season) | id, season_id, week_number, session_date, session_time, status, created_at |
| **groups** | Session group assignments | id, session_id, group_number, course_number, created_at |
| **group_members** | Player ↔ Group junction | id, group_id, player_id, partner_paired, created_at |
| **scores** | Individual 9-hole course scores | id, player_id, session_id, group_id, course_number, raw_score, attendance, score_status, photo_url, submitted_at, confirmed_at |
| **standings** | Calculated leaderboard, backed by a Postgres materialized view (mv_standings) refreshed via trigger on score confirmation. Clients subscribe to standings, not to raw scores (D3 canonical path). Server-side debounce collapses bursts during score flood windows. | id, season_id, player_id, total_points, games_played, average_score, rank, rank_movement, updated_at |
| **fever_staging** | Idempotency layer for Fever Reporting API polling. Raw payloads land here first, then resolve into players/enrollments with dedupe on fever_transaction_id. Enables replay without re-calling Fever. | id, fever_transaction_id (unique), raw_payload, processed_at, processing_error, received_at |
| **invite_slots** | Per-slot redemption tracking for multi-ticket purchases. Populated at purchase (N rows for N-ticket order). Atomic row-level UPDATE claims a slot on redeem; unique constraint on (invite_token, slot_number) prevents double-claim. | slot_id (PK), invite_token, slot_number, redeemed_by_player_id (nullable), redeemed_at |
| **oauth_tokens** | Per-GHL-location OAuth credentials. One row per installed GHL `location_id`. Written by the GHL TypeScript SDK's storage adapter; the SDK handles token refresh, expiry, and rotation. AppInstall inserts a row; AppUninstall deletes it. | id, location_id (unique), access_token (encrypted at rest), refresh_token (encrypted at rest), expires_at, installed_at, updated_at |

### Entity Relationship Diagram

See: [diagrams/data-model.md](./diagrams/data-model.md)

### Scale Analysis

At 48 players × 4 sessions × 2 courses/session × 4 seasons/year = ~1,536 score rows per year per location. Supabase PostgreSQL can handle millions of rows effortlessly. This architecture scales to 1,000+ locations without architectural changes.

### RLS Performance Conventions

Every RLS policy that references `auth.uid()` wraps the call as `(select auth.uid())`. Postgres caches the subquery result per row instead of re-invoking the function for each row, which is the difference between a sub-second and a multi-second leaderboard query at MVP scale and the only RLS performance footgun documented by Supabase that bites at single-digit table sizes. Every column referenced in an RLS policy gets an index in the same migration as the policy itself; the RLS-policy and supporting-index pair lands as one atomic schema change so the planner has the index available the first time the policy fires.

---

## 4. Data Ownership & Portability

### Who Owns the Player Data?

Player data is currently distributed across three systems. Putters League must understand what it owns, what it licenses, and what it could lose.

### Data by System

| System | Data Held | Ownership | Portability | Lock-in Risk |
|--------|----------|-----------|-------------|-------------|
| **Fever** | Purchase records, payment info, order history, buyer name/email | **Fever owns the transactional data.** Putters League gets read-only access via Reporting API or CSV export from FeverZone. | Exportable via API or manual CSV. But Fever controls the format, timing, and completeness of exports. | **Medium-High.** If Fever restricts data access or changes terms, Putters League loses visibility into its own purchase history. |
| **GHL (WeLevel)** | Contact profiles, phone, email, tags, communication history, form submissions, workflow logs | **Putters League owns this** — it's their GHL instance. Subject to GHL/WeLevel platform terms. | CSV export of contacts is supported. Communication history and workflow logs are harder to extract. | **Medium.** Contacts are portable. Workflows, templates, and automation logic are not — they'd need to be rebuilt on a new platform. |
| **Supabase** | Everything operational: enrollments, scores, standings, pairing history, partner preferences, attendance, session records, player authentication | **Putters League owns this fully.** It's their Supabase project. Standard PostgreSQL with open data export. | **Fully portable.** PostgreSQL dump at any time, CSV export of any table, zero proprietary formatting. | **None.** This is the most portable and future-proof layer in the stack. Standard PostgreSQL means easy migration to any other database. |

### The Canonical Player Record

There is one single "player record" — the **Supabase players table** is the authoritative source of truth. A player exists as:
- A **Supabase row** in the players table (canonical identity, auth linked)
- A **Fever order** (inbound data source for enrollment)
- A **GHL contact** (downstream CRM/comms — synced from Supabase)

Players authenticate to the Player Hub via Supabase Auth (Google/Apple/Facebook). Their identity is immutable in Supabase.

**Data flow direction:**

```
Fever (purchase) ──CSV import──> Supabase (canonical) ──API sync──> GHL (CRM/comms)
                                       ↑
                                 Player Hub auth
                                 (Google/Apple/Facebook)
```

If Supabase says a player exists with email X and OAuth identity Y, they exist. Fever is an inbound enrollment source. GHL is an outbound CRM replica. Supabase is the single source of truth.

### Critical Questions for Fever Partnership

These must be answered before launch — they determine whether Putters League actually owns its customer relationship:

| # | Question | Why It Matters |
|---|----------|---------------|
| 1 | **Can Putters League export full customer data (name, email, phone) from Fever on demand?** | If Fever only provides anonymized or partial data, Putters League can't build a direct relationship with its players. |
| 2 | **Can Putters League contact Fever purchasers directly outside of Fever's platform?** | If Fever's terms prohibit direct outreach to customers acquired through Fever, Putters League's CRM and re-engagement workflows are legally constrained. |
| 3 | **What happens to customer data if Putters League terminates the Fever partnership?** | Putters League needs to retain its customer list and purchase history even after leaving Fever. If Fever deletes partner data on termination, Putters League loses acquisition records. |
| 4 | **Does Fever share or resell customer data to other partners or for its own marketing?** | If Fever markets to Putters League's players for competing experiences, the partnership is leaking value. |

### Portability Scenarios

| Scenario | What Putters League Keeps | What Putters League Loses | Recovery Effort |
|----------|---------------------|---------------------|-----------------|
| **Leave Fever** | All Supabase data, all GHL contacts, all operational history | Purchase/payment history (unless pre-exported), Fever marketplace discovery channel, white-label checkout | Move ticketing to Stripe + GHL payments. Re-import any Fever data exported before termination. 1-2 weeks. |
| **Leave GHL** | All Supabase data, Fever data (via API) | Communication history, workflow automation, email/SMS templates, website, community group | Rebuild on new CRM (e.g., HubSpot free tier, or raw Twilio + SendGrid). Export contacts via CSV first. 2-4 weeks. |
| **Leave Supabase** | GHL contacts, Fever data | Operational data (scores, standings, pairings) unless pre-exported | PostgreSQL dump or CSV export of all tables before migration. Move to any SQL database. 1-2 days. |
| **Leave all three** | Nothing unless pre-exported | Everything | This is why regular data exports (PostgreSQL dump + Fever CSV) should be a standing operational practice. |

### Fever Partnership Status

**Status (April 13, 2026):** Amanda is actively negotiating with Fever. Partnership is **NOT YET SIGNED but very likely**. Key contract considerations under negotiation include:
- Full customer data export rights (name, email, phone)
- Direct contact rights with purchasers outside Fever platform
- Data retention on partnership termination
- No data resale restrictions

Josh will receive draft contract access for legal review.

### Recommendations

1. **Establish a monthly data export routine.** Run a Supabase `pg_dump` (or scheduled Supabase backup export) of the canonical Postgres database and a GHL contact export as backup. Store in Putters League-owned cloud storage. Takes ~5 minutes, eliminates catastrophic data loss.

2. **Review Fever's partner data terms before launch.** Specifically the four questions above. If Fever restricts direct contact with purchasers, Putters League should capture player email independently during GHL registration (the profile form) — making the Fever email a secondary record, not the only one.

3. **Use Supabase as the canonical player database from day one.** Every player ID originates in Supabase. GHL Contact IDs and Fever Order IDs are stored as references on the player's Supabase row. This ensures Putters League can reconstruct the full player picture from Supabase alone if needed. Supabase Auth (OAuth via Google/Apple/Facebook) is the player's identity provider.

4. **Avoid storing sensitive data in Supabase.** Payment information stays in Fever (PCI-compliant). Supabase holds names, emails, OAuth identities, scores, and operational data. No credit card numbers in Supabase.

> **ASSUMPTION:** Fever's Reporting API provides sufficient customer data (name, email) to populate the canonical Supabase players table. If Fever anonymizes or restricts this data, Putters League must capture player identity independently at the point of Player Hub registration (Supabase Auth) — making the Fever→Supabase sync less useful but Supabase Auth the primary identity source.

### Identity Resolution Model (R4)

Player identity touches four distinct paths: OAuth sign-in email, Fever purchase email, multi-ticket invite link, and offline score submit (queued then flushed). To prevent duplicate and ghost accounts, identity merge rules are written into a dedicated doc (`/docs/identity-resolution.md`) before any D4, D5, or D6 code lands.

**Three-layer key model:**

1. **Primary authoritative key: player-confirmed email.** Fever's Reporting API returns `Buyer` and per-ticket `Owner` objects carrying name and email (both fields nullable on any record). Phone is not in the Fever schema at all. Player Hub profile completion asks the player to confirm the email used for purchase; that confirmed email is the match point between the Fever purchase row and the canonical `players` row.
2. **Secondary key: phone number, required at profile creation (Player Hub onboarding AND admin-created profiles).** Phone is mandatory on every creation path; there is no "phone pending" state. Carriers enforce uniqueness per person; SMS flows already depend on phone. Phone is the tier-2 tiebreaker when two Fever rows or two OAuth identities resolve to the same confirmed email. Required-at-creation guarantees tier-2 coverage for every row in `players`.
3. **Tertiary key: name + order timestamp.** Used only when both email and phone reconciliation are ambiguous. Routes to the admin-review queue (partial-PII orders) for manual confirmation.
4. **Fallback: admin manual-merge tool.** A few hours of build. Handles edge cases from the dispute queue (null Fever email, OAuth alias mismatches, residual ambiguity after tier-3).

Fever's purchase email is the initial handshake. The player-confirmed email at profile completion is the identity anchor. OAuth sign-ins link to the existing enrollment by matching the confirmed email, with phone resolving collisions. Invite links carry `order_id + slot_token` to claim a specific enrollment. Offline submits reconcile on the player's Supabase `user_id` at flush time.

**Partial-PII handling.** Both `Buyer.email` and `Owner.email` are nullable on every Fever record. Orders arriving with null email route to an admin-review queue; admin confirms identity (using `order_id` and any partial name match) before promotion from `fever_staging` to `players` / `enrollments`. The admin dashboard (§4J / PL-080) exposes a "partial-PII orders" counter so founders can track data-completeness trends and PL can negotiate a completeness SLA with Fever.

---

## 5. Feature Specifications

### 4A. Marketing & Discovery (Fever + GHL) — Configure

| Capability | System |
|------------|--------|
| Event listing on Fever marketplace | Fever |
| Putters League website with league info and SEO landing pages | GHL website builder |
| White-label ticket checkout on Putters League domain | Fever |
| Retargeting pixels, UTM tracking, attribution | Fever + GHL |
| Content amplification via Secret Media Network | Fever |

Both platforms handle this natively. No custom code needed.

### 4B. League Sales & Ticketing (Fever) — Configure

- Sell league seasons as **season passes** (one purchase = access to all 4 sessions)
- Group ticketing for partner/team bundles
- Dynamic pricing tiers (early bird, regular, late)
- FeverZone dashboard for sales monitoring and attendee management

> **ASSUMPTION:** Fever's season pass product can map to a 4-week league. Must confirm with Fever partner manager.
> **FALLBACK:** Sell as a flat-price single "event" on Fever and manage sessions outside Fever.

#### Fever Reporting API: async-search runbook

The Reporting API uses an asynchronous two-call pattern. PL's polling cron implements both calls. Polling is the permanent MVP path; webhook delivery is a Phase 2 contract ask, not an MVP fallback.

1. **Initiate.** `POST /reporting/orders/search` with the `CREATED_DATE_UTC` window. Fever responds `202 Accepted` with a `search_id`.
2. **Poll.** `GET /reporting/orders/search/{search_id}` on an exponential backoff (start 2s, cap 30s). Fever returns `202` while indexing, then `200` with the result page.
3. **Timeout.** If a single `search_id` does not resolve to `200` within 5 minutes, the cron logs the failure, fires an admin alert via the league-night health dashboard (§4J R3), and abandons the search. The next cron tick starts a fresh search; the abandoned `search_id` is not retried (Fever does not surface a retry guarantee, and a duplicate search is cheaper than a stuck poller).
4. **Persist.** Each result row is upserted into `fever_staging` via the Postgres function `upsert_fever_staging` (raw SQL `INSERT ... ON CONFLICT (fever_transaction_id) DO UPDATE`, called via `supabase.rpc()`). The `supabase-js .upsert()` helper is not used here; the function is the single conflict surface.
5. **Resolve.** A separate worker pass promotes `fever_staging` rows into `players` and `enrollments` using the §4 R4 identity model. Partial-PII orders sit in the admin-review queue until manually resolved.

**Filtering constraints.** The Reporting API supports time-window filters (`CREATED_DATE_UTC`, `MODIFIED_DATE_UTC`) and order-status filters. It does not support identity-based filters (no filter by buyer email, owner email, or any PII field). PL's resolution pass is the only place identity matching happens; Fever cannot pre-filter by player. This is why the staging table is non-negotiable — every poll re-pulls a time slice and lets PL's reconciliation, not Fever's, decide what is new.

### 4C. Player Registration & Onboarding (Supabase + GHL) — Configure + Build

**Flow:**
1. Fever purchase data imported to Supabase (manual CSV from FeverZone)
2. Player signs up to Player Hub (play.puttersleague.com) via Supabase Auth (Google/Apple/Facebook)
3. Next.js API creates/updates GHL Contact via API → triggers welcome workflow
4. GHL sends welcome email with profile completion form link
5. Profile form (in Player Hub or GHL Form) captures:
   - Display name
   - Skill self-assessment (beginner / intermediate / advanced)
   - **Group partner preferences** (who they want to play with — name/email)
   - Emergency contact
   - Puttshack screen name
6. Player added to GHL Community group for league social channel
7. 3-email onboarding sequence:
   - Welcome + "What you bought"
   - Community invite
   - "Your First Session" logistics guide

**Apple Sign-In operational notes.** Apple returns the user's full name on the first sign-in only; subsequent sign-ins return a null name. The auth callback must read `user.name` on first Apple sign-in and persist it via `supabase.auth.updateUser({ data: { full_name } })`, otherwise every Apple-authed player loses their display name permanently. Apple's `.p8` signing key also requires regenerating the Supabase Auth client secret every 6 months; set a recurring calendar reminder keyed to the provider's configuration date. Do not regenerate the secret in Safari (the browser-based tool fails there); use Chrome or Firefox. Full operational detail is tracked in the Risk Mitigation Plan under Operational Maintenance Items.

**Supabase SSR conventions.** Player Hub runs Next.js App Router with the `@supabase/ssr` package. Client and server code call different factories: browser code uses `createBrowserClient`, server code (route handlers, server components, middleware) uses `createServerClient`. Server code reads auth state via `getClaims()`, not `getSession()`; `getClaims()` validates the JWT locally against the project's signing key instead of round-tripping to the Auth server on every request, which is the difference between cold-start latency staying under 200ms and every protected route eating an extra ~150-300ms. `getSession()` is reserved for the auth callback route where a fresh session refresh is genuinely required. Admin API routes and every `/api` handler use `getClaims()`.

**Google One-Tap sign-in.** Supabase Auth's Google provider supports One-Tap via the `google-one-tap` flow. Google Chrome requires the FedCM (Federated Credential Management) flag to be enabled on the Supabase Google provider configuration; without FedCM, One-Tap silently fails in current Chrome versions. Set the FedCM flag in the Supabase Auth dashboard at provider setup. Firefox and Safari fall back to the standard OAuth redirect, which is fine.

### 4C-2. Multi-Ticket Onboarding (Next.js + Supabase + GHL) — Build

**Scope:** MVP-critical. When a buyer purchases 2-4 season passes, the Fever Reporting API returns the buyer's PII on every `OrderItem` in the multi-ticket order. The per-ticket `Owner` object is nullable and is not populated with attendee identity for group members at purchase — Fever has no flow for the buyer to enter each attendee's name and email, and the API does not pre-fill attendee identity server-side. All tickets beyond the first resolve to "buyer email, unknown attendee" in `fever_staging` until the invite-redemption flow claims each `invite_slots` row with an authenticated player. There is a Phase 2 contract ask for a per-attendee role flag (see `02-owner-meetings/2026-04-18-amanda-bryan-brief.md`) that would mark which ticket belongs to the buyer; until then, PL treats every ticket in a multi-ticket order as needing invite redemption.

**Flow:**
1. During Fever CSV import, Next.js API detects rows where ticket quantity > 1
2. Admin dashboard flags multi-ticket purchases: "Jane Doe bought 3 passes — 2 group members need onboarding"
3. Next.js API generates a unique invite link per multi-ticket purchase (token-based, stored in Supabase)
4. GHL workflow sends the buyer an email: "You bought 3 passes! Share this link with your group so they can register"
5. Each group member opens the invite link → lands on Player Hub registration page pre-linked to the buyer's enrollment
6. Group member signs in via Supabase Auth (Google/Apple/Facebook) and completes profile form (display name, skill level, group partner preferences, emergency contact)
7. On submit: Next.js API creates a new player row in Supabase, creates a GHL contact, and links the new player to the buyer's season enrollment
8. Buyer can see who has completed registration via a status page in Player Hub
9. If group members haven't registered 72 hours before Week 1, GHL sends a reminder to the buyer

**Edge cases:**
- Buyer wants to change the number of passes: handled through Fever refund process, not the PL system
- Group member uses a different email than the buyer expected: no issue — each person registers independently via the invite link
- Invite link shared beyond the intended group: link is limited to (ticket quantity - 1) registrations, then expires

**Estimated effort:** 1-2 days

### 4C-3. Walk-Up Registration (QR Code Route) — Configure + Build

**Scope:** MVP. QR codes already exist at the test Puttshack location. Players who discover the league in-venue need a clear path to registration.

**Flow:**
1. QR code at Puttshack scans to a Next.js landing page (not directly to Fever)
2. Landing page shows: league description, upcoming season dates, price, and a "Register Now" button
3. "Register Now" routes to the Fever checkout page (if Fever is active) or Stripe fallback
4. After purchase, player enters the standard onboarding flow (Fever CSV import → Supabase → Player Hub auth)

**Why a Next.js landing page instead of direct Fever link:** PL controls the destination. If Fever isn't signed or the season is sold out, the page can show a waitlist form or redirect to Stripe fallback. A direct Fever link is a dead end if anything changes.

**Estimated effort:** 0.5 day (Next.js page + QR code destination update)

### 4D. Group Assignment Engine (Next.js API + Supabase) — Build

**This is flagged as high-demand and scoped for MVP inclusion.**

#### Two Assignment Modes (ship both in MVP):

**Mode 1: Solo Registration (default)**
- Players assigned to groups of 2-6 each session
- Round-robin rotation: no player grouped with same person twice until all combinations exhausted
- Groups balanced by current rank (snake-draft: mix top/middle/bottom players)
- Absent players (declared via SMS reply or form) excluded from assignment

**Mode 2: Group Partner Self-Pairing**
- During registration, players can request a specific partner (by name/email)
- Mutual requests = confirmed pair → they play in the same group every session
- Unmatched requests = treated as solo with a preference flag
- Pairs are placed into groups together; remaining solo players fill the group
- Example group of 6: 2 confirmed pairs + 2 solo players, or 3 confirmed pairs

**Algorithm (Next.js API, ~200-300 lines Node.js):**
1. Identify confirmed pairs (mutual requests from enrollments table)
2. Assign pairs into groups (keeping each pair together)
3. Fill remaining group slots with solo players using round-robin no-repeat logic
4. Balance groups by rank (snake-draft ordering)
5. Store group assignments in Supabase groups and group_members tables

**Phase 2 enhancements:** Full team registration (3-6 person pre-formed teams), skill-balanced pairing as an algorithm input (D7 fairness input), "Switcholio"-style partner rotation across sessions.

**MVP pre-work (small):** Surface `skill_level` in the admin drag-to-adjust pairing view so admins can make informed manual swaps. The `skill_level` field already exists in the players table; the admin UI just needs to display it on each player card. A few hours of build, but avoids a later schema-visibility migration when the Phase 2 skill-balanced algorithm lands.

> **ASSUMPTION:** Most registrants are solo or pairs, not pre-formed groups of 6. If large friend groups dominate registration, the algorithm needs a "keep group intact" mode.

### 4E. Session Scheduling & Venue Coordination — Configure + Manual

Putters League has **open access** to Puttshack on slow days. No formal booking system to navigate.

- Sessions are **pre-generated** at season creation (Next.js API generates 4 session records with dates/times, stored in Supabase)
- Putters League coordinates directly with venue on which day/time block to use
- No tee time reservation needed — players show up during the designated window
- GHL workflows send weekly reminders with date/time/location

> **ASSUMPTION:** Open access means Putters League can use available courses without competing for tee times with walk-in customers. If venue gets unexpectedly busy, need a conflict resolution protocol with venue management.

#### Puttshack Date Confirmation Process

The current plan assumes "open access" on slow days but does not address how specific league night dates are confirmed before tickets go on sale. This is a critical dependency — players are buying a 4-week commitment on specific nights.

**Required Sequence:**

1. **PL confirms dates with Puttshack** — Agree on day of week, time window (**MVP: 6:30–7:00 PM for tee times**), and specific start date for the season. Get confirmation in writing (email from venue GM minimum).
2. **PL sets up Fever listing with confirmed dates** — Each session date is listed on the Fever ticket. Players see exactly which nights they're committing to at purchase.
3. **PL creates Sessions in Supabase** — Next.js API auto-generates session records with the confirmed dates/times.
4. **Ongoing: PL confirms each week with Puttshack** — A quick check-in with the venue contact to confirm no conflicts for the upcoming league night. This should be part of the weekly admin ops routine (~5 min, adds to the 1-2 hr/week estimate).

**MVP Constraints:**
- **100-player maximum per league night** — explicit cap for MVP to ensure venue capacity management and quality player experience.
- **Tee time window: 6:30–7:00 PM** — all players tee off within this 30-minute window for MVP scheduling efficiency.

#### Puttshack Scoreboard Reset — Critical Constraint

**HARD CONSTRAINT:** Puttshack scoreboards reset between nine-hole courses. This is a fundamental operational reality that shapes score tracking:
- Players play **9 holes on Course 1**, scoreboard records Course 1 scores.
- Players proceed to **Course 2**, scoreboard **resets to zero** and records Course 2 scores separately.
- **Score entry happens per course** — not per 18-hole session. Each 9-hole course has its own score record in Supabase with a `course_number` field.
- **Session total is computed** from the two course scores: `session_total = course_1_score + course_2_score`

This constraint is documented in the Scores table schema (course_number field) and validation rules. Any future scoreboard-data integrations (Phase 2+) must account for per-course score resets.

**What Happens If a Date Falls Through:**

- **Before tickets go on sale:** Adjust the Fever listing. No player impact.
- **After tickets sold, before the session:** PL notifies all players via WeLevel SMS/email. Options: reschedule to a backup night, extend the season by one week, or skip and adjust standings.
- **On the night (venue unexpectedly busy):** League Captain escalates to venue contact. Fallback: players use available courses. Worst case: session cancelled and rescheduled.

**Build Implications:**

- The Fever listing cannot be created until Puttshack dates are confirmed — this is a hard dependency for ticket sales.
- Consider negotiating a "soft reservation" with Puttshack: league nights are marked on their internal calendar even if no formal booking system exists.

### 4F. Score Ingestion & Validation (Next.js API + Supabase) — Build

**MVP: Player self-report with group photo validation**

Putters League has an on-site coordinator present on league nights (see Section 4J for full operational model), but score capture is handled by players themselves, following the model proven by **Scoreholio** — the dominant cornhole league platform — which successfully handles player self-reported scoring at scale across casual and competitive leagues.

**How it works:**
1. After each group finishes **9 holes** (one course), one player photographs the Puttshack digital scoreboard showing the course scores
2. That player opens the Player Hub score entry page (mobile-friendly) and enters the group's scores for that course + uploads the photo
3. Next.js API writes to Supabase immediately (instant confirmation to the player). Writes are idempotent on `(group_id, session_id, course_number, client_submission_id)` so flaky-network retries cannot double-insert.
4. All other players in the group receive an SMS notification to **confirm or flag** the submitted scores
5. If no flags within 30 minutes, scores are auto-accepted (Next.js background job checks Supabase for pending scores where `submitted_at` > 30 min ago)
6. If any player flags a discrepancy, the uploaded photo serves as evidence for remote resolution by Putters League founders
7. Upon auto-accept, Next.js API confirms the score in Supabase, refreshes the `mv_standings` materialized view via trigger, and Supabase Realtime broadcasts the standings change (clients subscribe to standings, not raw scores — D3 canonical path)
8. **After both courses complete**, session total is computed: `session_total = course_1_score + course_2_score`. Standings recalculate automatically.

**Forced-flush between courses (R2).** Puttshack scoreboards reset between 9-hole courses, so any Course 1 scores still queued when a group advances to Course 2 are unrecoverable. Player Hub shows a blocking "Submit Course 1 scores before starting Course 2" prompt tied to the group's next-course action. PWA offline-queued submits are force-synced at this boundary with retry and a user-visible error if the network request fails. Prevents silent data loss at the single most common live-night failure point.

**Validation rules:**
- Scores within configurable min/max range per course (default: **18–200 points per 9-hole course** for Puttshack points-based scoring)
- All players in the group must be accounted for
- Duplicate entry prevention: composite key of `group_id + session_id + course_number` with upsert logic in Supabase (second submission overwrites first and restarts the 30-minute confirmation window)
- Photo upload required (scoreboard evidence)
- Each 9-hole course is scored separately; `course_number` field tracks course 1 or 2

**Dispute resolution uses soft-status, never DELETE.** When a dispute overturns a confirmed score, the original row is not deleted. It is updated with `score_status = 'disputed_overridden'` and a replacement row is inserted. Standings recompute through the `mv_standings` trigger on the underlying `scores` table. This avoids Supabase Realtime's hard limitation that DELETE events cannot be filtered (by RLS, cohort, or payload). A raw DELETE would fan out to every connected player across every league, regardless of relevance.

**Why this works for a social league:** The integrity risk is low. Scoreholio has proven that player self-reporting works reliably in casual competitive leagues — the social pressure within the group and the photo evidence deter misreporting. This is not PGA Tour prize money; it's a social mini golf league where the stakes are bragging rights and fun.

**Phase 2 options:** Photo OCR to auto-populate scores from scoreboard photos (experimental — Puttshack digital scoreboard layouts are non-standard). Puttshack API integration (contract-dependent, must be negotiated with Puttshack).

### 4G. Cumulative Scoring Engine (Next.js API + Supabase) — Build

| Component | MVP | Phase 2 |
|-----------|-----|---------|
| **Base scoring** | Cumulative Puttshack points across all sessions (course 1 + course 2 per session) | Same |
| **Attendance bonus** | +10 flat points for showing up (per session, after both courses submitted) | Configurable per season |
| **Normalization** | None (all groups play the same 2-course combination per session) | Z-score normalization if groups play different course combinations |
| **Handicapping** | None | Rolling 3-session average handicap |
| **Tiebreakers** | (1) Head-to-head record, (2) most recent session score, (3) sessions attended | Same |
| **Update trigger** | Real-time on score confirmation (Supabase Realtime) | Same |

~150-200 lines of Node.js. Straightforward arithmetic. Triggered via PostgreSQL function or Next.js API on score confirmation.

### 4H. Leaderboard (Player Hub) — Build

- **Authenticated experience in Player Hub** (play.puttersleague.com) — login via Supabase Auth (Google/Apple/Facebook)
- **Real-time updates via Supabase Realtime subscriptions** — standings update instantly as scores are confirmed
- Displays: rank, player name, total points, games played, average score, rank movement arrows (↑↓)
- Expandable rows: per-week (per-session) score breakdown by course
- Updated within **seconds** of score confirmation (Supabase Realtime)
- Mobile-responsive design
- **Shareable public link** — read-only leaderboard viewable without login (Supabase RLS policies)
- Embeddable in GHL website via iframe or custom code block

**Real-time leaderboard during play.** Supabase Realtime enables instant leaderboard updates as groups submit and confirm scores. This removes post-game delays and makes the league feel live. Set player expectations: standingsupdate after each group completes each 9-hole course.

### 4I. Player Hub (Player Portal) — Build

**MVP — Unified authenticated PWA at play.puttersleague.com**

| Feature | Implementation |
|---------|---------------|
| Leaderboard & standings | Real-time via Player Hub (Supabase Realtime) |
| My schedule & group assignment | In Player Hub dashboard (Supabase query) |
| Score entry & confirmation | In Player Hub (9-hole course-by-course) |
| Self-check-in | In Player Hub (link also sent via SMS) |
| League community & social | GHL Community group (linked from Player Hub, login via GHL) |
| Personal stats & history | In Player Hub (per-player stats, per-session breakdown) |

**Single sign-on:** Supabase Auth (Google, Apple, Facebook) — one login for all league functions. No separate passwords, no GHL login required for league features (only for community group).

### 4J. Operational Model: On-Site Coordinator Required

Putters League requires an **on-site coordinator present on every league night** for the MVP pilot. **Amanda and Bryan will attend all MVP league nights to serve in this role.** This ensures strong operational presence and direct observation of player experience during the critical validation phase. MyPanda or Puttshack staff coordination is deferred to post-MVP based on demand and performance.

**Score capture remains player self-service** (see 4F) — the coordinator does not enter scores. The Scoreholio model of player self-reported scoring with photo validation is proven and stays. The coordinator handles everything else that happens in-person.

#### What Players Handle Themselves

| Function | How It Works |
|----------|-------------|
| **Check-in / attendance** | Self-check-in via link in the 4h SMS reminder. Player taps "I'm here." Non-responders 15 min after start time receive a "Your group is waiting" SMS; auto-marked absent if no response. If a player marked absent later submits a round score, attendance is automatically corrected to "played." |
| **Score capture** | Player self-report with photo validation (see 4F). One player per group photographs scoreboard and submits. |
| **Score confirmation** | Group members confirm or flag via notification. Photo evidence resolves disputes. |

#### What the On-Site Coordinator Handles

| Function | How It Works |
|----------|-------------|
| **Player welcome & orientation** | Greets players on arrival (especially Week 1), explains league format, Puttshack scoring, and group structure |
| **Group check-in flow** | Verifies groups are assembled, directs players to correct courses, manages tee time spacing |
| **No-show group adjustments** | Merges groups on-the-fly when no-shows create undersized groups. Handles edge case of solo players (group of 1 when odd attendance + locked pairings prevent balancing) |
| **Venue liaison** | Direct contact with Puttshack staff on-site for course availability, equipment issues, or scheduling conflicts |
| **Issue escalation** | Communicates with PL admin remotely (Slack/WhatsApp) for disputes, system issues, or decisions beyond on-site scope |
| **Brand presence** | Provides a physical Putters League presence at the venue — makes it feel like a league, not just a group of people playing mini golf |

#### What Putters League Admin Handles Remotely

| Function | How It Works |
|----------|-------------|
| **Season setup** | Create season, set parameters, generate sessions (Player Hub admin dashboard at play.puttersleague.com/admin) |
| **Player management** | View roster, handle drops/additions, import Fever CSV (Player Hub admin dashboard) |
| **Pairing** | Generate and review group assignments before publishing (Player Hub admin dashboard) |
| **Score disputes** | Review flagged scores + photo evidence, make final call (remote, async) |
| **Standings overrides** | Manual correction capability (Player Hub admin dashboard) |
| **Venue coordination** | Direct line to Puttshack venue manager for escalation (phone/text) |

#### Coordinator Sourcing Options

| Option | Cost | Pros | Cons |
|--------|------|------|------|
| **Amanda & Bryan (MVP)** | Free | Full context, direct observation, can iterate in real-time | MVP only; post-MVP will transition to professional coordinator |
| **MyPanda on-site staff (Post-MVP)** | ~$75-100/night | Real person, professional, no recruiting burden on PL | Recurring cost, needs training on PL-specific flows |
| **Puttshack assigns staff (Post-MVP)** | Negotiated in venue agreement | Free to PL, already knows the venue | Less control, may not prioritize league duties, depends on venue agreement terms |

**Recommendation:** Amanda and Bryan will serve as on-site coordinators for all MVP league nights, ensuring direct observation and operational calibration. Post-MVP, evaluate whether MyPanda, Puttshack staff, or a volunteer League Captain model can replace paid/founder coordination once the format is proven and player base is familiar with the routine.

> **MVP reality:** Amanda and Bryan will personally manage on-site operations for all MVP league nights. This provides full control and direct observation of the player experience during the critical validation phase.
>
> **Phase 2 aspiration:** After MVP completion, explore professional coordinator options (MyPanda, Puttshack staff, or volunteer League Captain model) to reduce per-location costs and scale beyond one location. A volunteer League Captain model would require a mature, returning player base and offers the best unit economics long-term.

#### Admin Interface (Vercel Frontend) — Build

> **⚠️ HIGH PRIORITY OPEN ITEM: No one at Putters League can currently fill the Admin role.**
>
> The functions below require someone with basic technical comfort — uploading CSVs, reviewing pairing outputs, resolving score disputes, navigating a web-based admin tool. **Neither Putters League founder currently has the capacity or skill set to perform these tasks.** This is a blocking operational gap.
>
> **Options to resolve:**
> - **Hire a part-time remote ops person** — handles weekly admin tasks (~1-1.5 hours/week/location). Cost: ~$50-75/week depending on market. Does not need to be on-site.
> - **Automate more aggressively** — reduce admin touchpoints. Auto-accept all scores after the 30-min confirmation window (no manual review). Auto-generate and auto-publish pairings without review. Auto-import Fever data via API (Phase 2). This shrinks the Admin role to exception-handling only.
> - **Hire an on-site staffing service (e.g., MyPanda)** — a real person present at the venue on league nights who also handles weekly admin tasks on a per-league basis.
> - **Find a technical co-founder or advisor** — someone who can own the operational tooling and handle admin during Season 1 while the product proves out.
>
> **This must be resolved before Season 1 launch.** The technology can be built without an Admin, but the league cannot be *run* without one.

The Admin interface provides remote management capabilities:

1. **Season management:** Create league/season, set parameters (weeks, group size, scoring rules)
2. **Player management:** View roster, mark absences, handle drops/additions mid-season
3. **Pairing:** Generate and review group assignments before publishing
4. **Score oversight:** View submitted scores, resolve flagged disputes, manual override
5. **Standings:** View current standings, manual correction capability
6. **Fever import monitor:** View the polling dashboard (Next.js cron pulls Fever's Reporting API every 30-60 min and reconciles into `fever_staging` via R4 identity resolution). Admin confirms new players arrived, reviews any manual-merge candidates, and can trigger an immediate poll or CSV import as a runbook fallback. Data flows to roster delivery and Puttshack kiosk.
7. **Roster delivery:** One-click "Send Roster to Puttshack" button generates a formatted email containing roster data (player names, groups, course assignments, tee times). **Email confirmed with Puttshack** as the delivery mechanism. Roster data is loaded into the Puttshack kiosk at the venue, which displays player names, group assignments, course assignments, and tee times for check-in, and distributes RFID balls. A signed read-only URL (Supabase Storage) to a PDF roster, or a shared Google Sheet view, is delivered alongside the email as a backup channel (D8 enhancement) so venue staff can pull the roster without waiting for email forward. Runs weekly after pairings are published. (~0.5-1 day build: email generation + PDF/Sheet link + send via GHL API or SMTP)
8. **League-night health dashboard (R3):** Admin-only page at `/admin/health` surfacing five live signals during league nights on a single pane: (1) Fever sync lag — minutes since last successful Reporting API poll; (2) check-in rate vs. expected roster; (3) score submissions per group vs. expected; (4) Realtime subscription connection count; (5) error rate across `/api` routes in the last 5 minutes. Highest-leverage operational mitigation for a solo developer — collapses "tail five dashboards" into one. Must ship with MVP, not after. (~1 dev-day)

MVP: simple Vercel-hosted pages behind a basic password. Single role. No permissions complexity. Designed to be operable by a non-technical person with minimal training. **Auth defense in depth (D2 conditions):** Supabase RLS policies + Next.js middleware validating auth on every `/api` route + CI test suite that fails the build when a non-admin token can read another player's scores or hit admin endpoints. All three layers required before Season 1; RLS alone is not sufficient.

### 4K. Automated Communications (GHL Workflows) — Configure

| Trigger | Message | Channel | Timing |
|---------|---------|---------|--------|
| New player synced from Fever | Welcome + profile form link + Player Hub intro | Email | TBD — depends on import method (manual CSV or Fever API webhook, Phase 2) |
| Profile form completed | Community invite + onboarding guide + Player Hub login | Email | Immediate |
| 48 hours before session | Group assignment + venue details + course + coordinator intro + Player Hub link | Email | Scheduled |
| 30–60 minutes before session | Quick reminder with venue address + self-check-in link (SMS or Player Hub) | SMS | Scheduled |
| Player checks in | Confirmation + "here's your group and course" | SMS or Player Hub | Immediate |
| Scores submitted by group (per course) | Confirm/flag notification to all group members | SMS | Immediate |
| Scores accepted (confirmed or auto-accepted) | "Your scores are locked in!" + leaderboard link (real-time updated) | SMS | Immediate |
| Player not checked in 15 min after start | "Your group is waiting. Tap to check in or let us know you can't make it." | SMS | 15 min after session start |
| Leaderboard updates (real-time) | Standing changes via Player Hub (Supabase Realtime) — no email blast, watch in-app | In-app | Instant (per-course scores) |
| Morning after session | Weekly standings summary + personal recap (link only, not embedded snapshot) | Email | Scheduled |
| Season midpoint | Halfway standings + social content (link only) | Email | Scheduled |
| Season end | Final standings + awards + renewal offer (link only) | Email | Scheduled |
| 7 days post-season, no renewal | Re-engagement nudge | Email + SMS | Scheduled |

All built as GHL workflows. No custom code for communications. **Key change:** Standings links in emails always point to live leaderboard (Supabase), never embedded static snapshots.

**Workflow ownership split.** Workflows themselves (triggers, action sequences, message templates, conditional branches) are configured in the GHL UI by the admin operator, not in PL code. PL code never creates or modifies workflow definitions via API. PL code only enrolls contacts into existing workflows via `POST /contacts/{contactId}/workflow/{workflowId}` (using the GHL TypeScript SDK). This separation keeps marketing-comms iteration in the GHL UI where Amanda/Bryan can adjust copy without a code deploy, and keeps workflow IDs stable enough for PL to reference them by ID across deploys.

#### GHL Custom-Field Type Mapping (5.4)

PL writes player metadata to GHL custom fields. Field types must match GHL's contract or the SDK silently drops the value or coerces it. Reference table:

| PL field | GHL custom-field type | Notes |
|---|---|---|
| Display name | TEXT | Single line; no formatting |
| Skill level (beginner/intermediate/advanced) | SINGLE_OPTIONS | Define options list in GHL UI before first write; SDK rejects values outside the option set |
| Phone (E.164) | PHONE | GHL normalizes; pass already-validated E.164 from PL |
| Puttshack screen name | TEXT | |
| Partner preference (player display name) | TEXT | Free-text reference; resolution to a `players.id` happens in Supabase, not GHL |
| Enrollment count (multi-ticket order) | NUMERICAL | Integer; SDK rejects non-numeric strings |
| League tier (Pro/Amateur/Women's) | SINGLE_OPTIONS | Same option-set rule as skill level |
| Season start date | DATE | ISO 8601 date; not datetime |
| Season end date | DATE | |
| League ID (PL canonical) | TEXT | UUID stored as string; not a relationship type — GHL relationship fields are scoped to GHL objects only |
| Active enrollment flag | CHECKBOX | Boolean |

**Add new fields in GHL UI first**, then update PL's mapping table in code. Writing to a non-existent custom field silently no-ops with the SDK. Field-type changes after first use require a GHL data audit; pick the right type up front.

### 4L. Integration Implementation Surface

#### GHL: official TypeScript SDK

PL adopts the official GoHighLevel TypeScript SDK (`@gohighlevel/api-client` or successor; final package name confirmed at install). Hand-rolled GHL API calls are not used. The SDK owns:

- **OAuth 2.0 token rotation.** Access-token refresh, expiry handling, retry on 401. PL provides a storage adapter that persists tokens to the `oauth_tokens` table, keyed on GHL `location_id`. PL never refreshes manually.
- **Webhook signature verification.** GHL signs webhooks with RSA-SHA256 using a per-app public key. The SDK verifies the signature on every inbound webhook before handing the event to PL handlers. PL does not verify signatures in application code; relying on the SDK is the contract.
- **AppInstall + AppUninstall lifecycle handlers.** PL implements two webhook handlers as acceptance criteria for go-live:
  - `AppInstall`: SDK delivers the OAuth token bundle; PL inserts a row into `oauth_tokens` keyed on `location_id`. Idempotent on `location_id` (re-install updates the existing row).
  - `AppUninstall`: PL deletes the matching `oauth_tokens` row. PL also marks any `players` rows synced from that location as `ghl_status = 'unlinked'` (no row deletion; rows persist for audit). Outbound GHL sync stops for that location until re-install.

**Replay protection (PL's responsibility, not the SDK's).** GHL webhook payloads include a `webhookId` and a timestamp. PL persists `webhookId` values seen in the last 5 minutes (Supabase table or short-TTL cache); a replay of a previously-seen `webhookId` is rejected. Webhooks with timestamps older than 5 minutes are also rejected. The SDK verifies signature; PL prevents replay.

**Public-key rotation runbook.** GHL's webhook public key rotates on a schedule announced via developer email. The SDK reads the public key from a configured source. PL's runbook for rotation: pull the new key from the GHL developer dashboard, update the SDK config secret in Vercel, redeploy. Drilled at MVP setup so a real rotation does not surprise the on-call founder. Calendar reminder set for the documented rotation cadence.

**ContactDndUpdate vs. ContactUpdate.** GHL emits two webhook events that touch the do-not-disturb (DND) flag. `ContactUpdate` carries a `dnd` field but it is not authoritative — it lags and can be stale during rapid contact changes. `ContactDndUpdate` is the authoritative event for DND state changes. PL's contact-sync handler **ignores the `dnd` field on `ContactUpdate`** and only acts on `ContactDndUpdate`. Same applies to per-channel DND fields (`dndSettings`).

#### Fever: OAuth 2.0 password grant

Fever's Reporting API authenticates via OAuth 2.0 password grant, not authorization-code grant. PL stores a service-account username and password (in Vercel encrypted env vars) and exchanges them for an access token at the start of each polling tick. Tokens are short-lived; the cron acquires a fresh token per run rather than caching across runs. Credential rotation is a Fever contract ask (see owner brief, ask #5): provisioning account name, rotation cadence, and handoff path on rotation.

#### GHL marketplace listing question

GHL's developer program distinguishes between private/internal apps (one tenant, no marketplace listing) and public apps (multi-tenant, listed in the GHL marketplace, App Review required). PL's MVP only needs to integrate with WeLevel's GHL instance; a marketplace listing is not required at MVP scope. Confirm this with GHL developer support before starting the OAuth integration so app registration is filed under the correct app type. See §9 for the open question entry.

---

## 6. AI & Automation Opportunities

| Area | Application | Phase |
|------|------------|-------|
| **Marketing copy** | AI-generated Fever listings, GHL email copy, social media posts | MVP |
| **Player communications** | GHL workflow automation for entire communication lifecycle | MVP |
| **Score entry OCR** | Photo of Puttshack scoreboard → auto-fill score entry form | Phase 2 |
| **Customer support** | GHL Voice AI / Chatbot for common questions (schedule, standings, rules) | Phase 2 |
| **AI weekly recaps** | Narrative emails ("Josh surged 3 spots after a monster 847-point session on Mayan course...") | Phase 2 |
| **Churn prediction** | Flag players likely to not renew based on attendance and engagement patterns | Phase 3 |
| **Dynamic pricing** | Fever pricing adjustments based on registration velocity and demand | Phase 3 |

MVP AI usage is limited to content generation (marketing, emails). The real automation wins come from GHL workflows. Phase 2 introduces AI for score OCR and personalized content.

---

## 7. Build vs. Buy vs. Configure

| Component | Decision | Technology | Effort Estimate | Rationale |
|-----------|----------|-----------|----------------|-----------|
| Discovery & marketing | **Configure** | Fever + GHL | 2-3 hours | Native capabilities, no code needed |
| Ticketing & payments | **Configure** | Fever | 2-3 hours | Season pass product, white-label checkout |
| CRM & contact management | **Configure** | GHL | Included in workflows | Contacts, tags, pipelines (one-way synced from Supabase) |
| Player communications | **Configure** | GHL workflows | 4-6 hours | Email + SMS automation |
| Community / social | **Configure** | GHL Community | 30 min | Built-in feature |
| Website | **Configure** | GHL website builder | 1 day | Landing pages + embedded leaderboard link |
| Backend data store & auth | **Build** | Supabase (PostgreSQL + Auth + Realtime) | 1-2 days | Schema setup, auth config, RLS policies |
| Group assignment engine | **Build** | Next.js API + Supabase (~250 lines Node.js) | 1-2 days | No existing tool fits mini golf league pairing |
| Scoring engine | **Build** | Next.js API + Supabase (~150 lines Node.js) | 1 day | Simple cumulative arithmetic, real-time trigger |
| Player Hub UI (PWA) | **Build** | Next.js + Supabase + Vercel | 2-3 days | Leaderboard, score entry, check-in, admin panel, all in one app |
| Real-time leaderboard | **Build** | Supabase Realtime subscriptions (Next.js frontend) | Included above | Instant updates via Supabase subscriptions |
| Score entry + photo | **Build** | Next.js API + Supabase | Included in Hub | 9-hole course-by-course entry, photo upload, confirmation |
| Self-check-in UI | **Build** | Next.js + Supabase | Included in Hub | "I'm here" in Player Hub + SMS link |
| Admin dashboard | **Build** | Next.js + Supabase | Included in Hub | Season setup, roster, assignment, score disputes in Player Hub |
| Fever → Supabase sync | **Build** | Next.js API + CSV parser (~80 lines Node.js) | 0.5 day | CSV import endpoint, player table insert/update |
| Supabase → GHL sync | **Build** | Next.js API (~100 lines Node.js) | 0.5 day | Contact creation/update via GHL API, scheduled job |
| Multi-ticket onboarding | **Build** | Next.js + Supabase + GHL API | 1-2 days | Invite link, registration in Player Hub, enrollment linking |
| Walk-up QR landing page | **Build** | Next.js | 0.5 day | Landing page routing to Fever or fallback checkout |
| Roster delivery to Puttshack | **Build** | Next.js API + GHL API | 0.5 day | CSV/PDF generation + email to Puttshack contact |
| No-show SMS workflow | **Configure** | GHL workflows | 2-3 hours | 15-min post-start reminder + auto-mark absent in Supabase |
| Supabase project setup | **Configure** | Supabase dashboard | 0.5 day | Project creation, auth config (OAuth), RLS policies |
| Admin runbook | **Write** | Document | 1 day | Serves as spec for Player Hub admin section |
| End-to-end testing | **Test** | Manual + synthetic data | 1 day | Auth flows, score entry, real-time updates, email/SMS |
| Load testing | **Test** | k6 (WebSocket support for Supabase Realtime) | 1 day (0.5 script + 0.5 run/analyze) | **100 concurrent Realtime subscribers** held for the full 90-minute league window + ~200 score inserts via the live API. Pass: broadcast latency < 3s, zero dropped connections. Stretch: re-run at 200 subscribers (two-device-per-player headroom). Run before Week 1; re-run if Supabase tier changes. Used to validate Free-tier ceiling (D1 / PL-009). |

**Total custom code: ~600-700 lines of Node.js + a Next.js PWA (React) with Supabase integration.**
**Total build estimate: ~3-4 weeks part-time** (including Supabase setup, end-to-end testing, and load testing).
Everything else is configuration of existing platforms (Fever, GHL).

---

## 8. Phased Rollout Plan

### Phase 1 — MVP: Run One Real League

**Goal:** Run a single 4-week league season at one Puttshack location with 24-48 players. Each session is 18 holes (2 nine-hole courses). Includes partner self-pairing from day one.

| Task | System | Effort |
|------|--------|--------|
| Confirm Puttshack open access terms + slow-day scheduling | Business | Week 1 |
| Confirm Fever season pass capability for league product | Business | Week 1 |
| Review Fever partner data terms (export rights, direct contact, data retention) | Business / Legal | Week 1 |
| Configure Fever listing for Season 1 | FeverZone | 2-3 hours |
| Set up GHL email branding: connect Putters League domain, configure SPF/DKIM/DMARC, set custom "From" name and sender address, design branded email template | GHL + DNS | 2-3 hours |
| Provision GHL SMS number and configure message templates with Putters League branding | GHL | 1 hour |
| Set up Supabase project, schema, auth config, RLS policies | Supabase | 1-2 days |
| Build Player Hub (Next.js PWA) with Supabase integration: leaderboard (Realtime), score entry, check-in, admin panel | Next.js + Supabase + Vercel | 2-3 days |
| Build group assignment algorithm (Node.js): solo + partner self-pairing modes | Next.js API | 1-2 days |
| Build standings calculation engine (Node.js): cumulative scoring, real-time updates | Next.js API | 1 day |
| Build score submission + confirmation flow: photo upload, SMS confirm, auto-accept logic | Next.js API + Supabase | Included in Hub |
| Build multi-ticket onboarding: invite link, registration in Player Hub, enrollment linking | Next.js + Supabase + GHL API | 1-2 days |
| Build walk-up QR landing page | Next.js | 0.5 day |
| Build Fever Reporting API poller (Vercel cron, 30-60 min) + `fever_staging` reconciliation with idempotency keys (R4 identity model); CSV upload endpoint retained as runbook fallback | Next.js API | 1-1.5 days |
| Build Supabase → GHL sync (create/update contacts) | Next.js API | 0.5 day |
| Build admin roster delivery to Puttshack (CSV/PDF + email) | Next.js API + GHL API | 0.5 day |
| Write admin runbook (serves as spec for Player Hub admin section) | Document | 1 day |
| Build GHL workflows (onboarding, reminders, score notifications, check-in reminders, no-show SMS) | GHL Workflow Builder | 4-6 hours |
| Create GHL registration/profile form or use Player Hub integrated form | GHL Form Builder or Next.js | 1 hour |
| Set up GHL Community group for league social | GHL Admin | 30 minutes |
| Create Putters League website pages in GHL (landing pages, rules, FAQ) | GHL Website Builder | 1 day |
| End-to-end testing: auth flows, score entry (per-course), real-time leaderboard, SMS/email delivery, Puttshack roster | All systems | 1 day |
| Load testing: k6 scenario holding **100 concurrent Realtime subscribers** for 90 minutes + ~200 score inserts via the live API (Free-tier ceiling validation; stretch at 200 subscribers) | k6 + staging Supabase | 1 day |

**Total estimated effort: ~3-4 weeks part-time for a solo technical operator** (includes Supabase setup and real-time architecture, slightly higher than Google Sheets baseline due to auth + Realtime complexity).

### Phase 2 — Optimize (After Season 1 Completes)

- Fever API performance optimization (polling frequency, error handling improvements)
- Player Hub expanded features: personal stats dashboard, session replay, per-course analysis
- Score normalization across different courses (if applicable)
- Handicapping system (rolling 3-session average)
- AI-generated weekly recap emails with narrative (GHL or custom)
- Score photo OCR experiment (auto-fill scores from scoreboard photos)
- Puttshack API integration (if available via contract negotiation)
- NPS survey + churn analysis
- Expand to second Puttshack location (same tech stack, new Supabase tenant)
- Team-based league format option (pre-formed groups of 3-6)
- Evaluate Season 1 coordinator model — determine if volunteer League Captain can replace paid coordinator
- WeLevel/GHL drip campaign setup (admin-configurable nurture sequences)

### Phase 3 — Scale (After 3+ Successful Seasons)

- Multi-location cross-league standings and rankings (Supabase already supports)
- Playoff bracket generation for season finals (Next.js feature)
- Push notifications (Player Hub, via Supabase or Firebase)
- Sponsor integration and prize management (GHL + Supabase tables)
- ML-optimized pairing for social satisfaction (Next.js ML module)
- White-label capability for other venue partners beyond Puttshack (Supabase multi-tenant support)
- Partner API for venue integrations (Puttshack, others)

---

## 9. Technology Stack

| Layer | Technology | Cost (MVP) |
|-------|-----------|------------|
| Ticketing & discovery | Fever | Two-part fee: service fee + 30% of true ticket cost (see Note below) |
| CRM / Comms / Website | WeLevel / GoHighLevel (Unlimited plan) | $0 incremental (already subscribed) |
| Database, Auth & Realtime | Supabase (PostgreSQL + Auth + Realtime) | $0 incremental (free tier; ~$25/mo for Pro at scale) |
| Backend API & logic | Next.js on Vercel | $0 (open source + free Vercel Hobby tier) |
| Frontend (Player Hub PWA) | Next.js + React | $0 (open source) |
| Frontend hosting | Vercel (Hobby plan) | $0 |
| Domain | Putters League domain | $0 incremental (already owned) |
| Player Hub subdomain | play.puttersleague.com (player experience + admin dashboard at play.puttersleague.com/admin) | $0 incremental (DNS via existing domain) |
| Email / SMS delivery | GHL built-in | $0 (included in Unlimited plan) |

**Total incremental monthly infrastructure cost for MVP: $0**

The only variable cost is Fever's revenue share on ticket sales. Supabase upgrade to Pro (~$25/mo) happens post-MVP if data volume or concurrent connections warrant it.

---

## 10. Open Questions & Risks

### Critical Open Questions (Must Resolve Before Building)

| # | Question | Who to Ask | Impact if Unresolved |
|---|----------|-----------|---------------------|
| 1 | **Who will operate the Admin interface?** Neither Putters League founder currently has the capacity or skill set to handle weekly admin tasks (Fever import, pairing review, score dispute resolution). Options: hire part-time remote ops, automate more aggressively, fractional VA, or find a technical co-founder. See Section 5J for details. | Putters League founders | **CRITICAL** — blocks Season 1 launch. The tech can be built, but the league cannot be *run* without someone in this role. |
| 2 | **Who will serve as on-site coordinator?** RESOLVED: Amanda and Bryan will serve as on-site coordinators for all MVP league nights. Post-MVP, evaluate MyPanda, Puttshack staff, or volunteer League Captain model. | Putters League founders | **RESOLVED** — Amanda & Bryan assigned to MVP. |
| 3 | **Does Fever allow Putters League to directly contact purchasers and retain full customer data?** IN NEGOTIATION: Amanda negotiating key terms including export rights, direct contact, and data retention. Contract considerations under active discussion. Josh to receive draft contract. | Fever partner manager / legal | **MEDIUM-HIGH** — in active negotiation; Josh to review draft contract |
| 3b | **Is push delivery available as an upgrade over the default 30-60 min Reporting API polling?** Fever does not expose public webhooks, so the MVP uses polling regardless. A per-partner webhook offer during negotiation is a cost-saver, not a build dependency. | Fever partner manager | **LOW** — polling is the MVP default; CSV import via the admin page remains as runbook fallback |
| 4 | Can Fever's season pass product map to a 4-week league with per-session access? | Fever partner manager | **HIGH** — fallback is single-event ticket (clunkier but workable) |
| 5 | What Puttshack scoring data can Putters League access? Any export capability or future API plans? | Puttshack tech team | **HIGH** — determines long-term score ingestion approach |
| 6 | What does "open access" mean operationally? Can Putters League claim specific courses on slow nights, or just use whatever's available? | Puttshack ops | **HIGH** — affects session scheduling predictability |
| 7 | What are Puttshack's requirements for third-party branding, insurance, and liability? | Puttshack partnerships | **MEDIUM** — legal/ops prerequisite for launch |
| 8 | What is the target league fee and does unit economics work after Fever's cut + ops cost? | Putters League founders | **MEDIUM** — drives viability of entire business |
| 9 | Does PL's MVP GHL integration scope require a public marketplace listing (with App Review) or qualify as a private/internal app? | GHL developer support | **MEDIUM** — determines app registration type before OAuth integration starts; private app is preferred for MVP single-tenant scope |

### Key Risks

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Low initial registration (< 24 players) | Medium | High | Set minimum viable league at 16 players. Smaller groups (4). Shorter season (4 weeks). Test pricing. |
| "Open access" doesn't guarantee capacity on unexpectedly busy nights | Medium | High | Get terms in writing. Have backup dates. Over-communicate with players. |
| Puttshack scoreboard reset between courses catches coordinators off-guard | Medium | Medium | Document reset prominently in runbooks, coordinator training, and player comms. Score entry is per-course, not per-session — make this clear in UI and SMS reminders. Test scorecard flow with staff pre-launch. |
| Player self-reported scores are inaccurate or gamed | Low | Medium | Photo evidence required. Group confirmation flow catches errors. Social pressure within groups deters misreporting. Scoreholio model validated at scale. |
| Group assignment creates unbalanced or awkward groups | Medium | Medium | Groups still balanced by rank. Pairs still mixed with solos. Monitor feedback. Adjust algorithm for Phase 2. |
| Supabase or Next.js outage during league night | Low | High | Fallback: manual score entry on paper during outage, backfill to Supabase post-event. Have Puttshack contact as backup comms. Test failover scenario. |
| Fever changes pricing or deprecates season pass | Low | High | Fever is discovery layer only. Move to Stripe + GHL payments if needed. |
| Player no-shows disrupt group assignments on game night | High | Medium | Require 24h absence declaration. Over-register by 10%. Allow walk-in subs. Coordinator merges groups on-the-fly. |
| Check-in SMS timing (30–60 min) is too early or too late | Medium | Medium | Test SMS timing with first league. May need to adjust based on venue arrival patterns. Have coordinator send SMS manually if auto-send fails. |

---

## 11. Assumptions Log

| # | Assumption | What Breaks If Wrong | Severity |
|---|-----------|---------------------|----------|
| 1 | Puttshack has agreed to open access on slow days and this commitment is durable | No product without venue access. Must get in writing. | **Existential** |
| 2 | Open access = Putters League can reliably use 1-2 courses per league night without contention | Need to negotiate reserved course blocks or accept session variability | High |
| 3 | Fever allows Putters League to export full customer data and contact purchasers directly | If restricted: Player Hub registration via Supabase Auth becomes the primary data capture point. Fever is reduced to a payment processor. May need to move ticketing to Stripe + GHL. | **High** |
| 4 | Fever's season pass product can map to a 4-week league | Sell as flat-price single event on Fever. Manage sessions in Supabase/GHL. | Medium |
| 5 | 24-48 players will pay for a structured mini golf league | Lower price, shorter season (4 weeks), smaller league (16 min). Test with waitlist before building. | High |
| 6 | Group partner self-pairing is high demand | Ship solo-only first, add self-pairing in first update. Low-risk: ~50 extra lines of code. | Low |
| 7 | Supabase + Next.js is sufficient for MVP backend | Data volume is trivial (~1,500 score rows/year). Infrastructure cost stays $0 on free tier. Scale to Pro tier (~$25/mo) post-MVP. | Low |
| 8 | Player self-reported scoring (Scoreholio model) works in a commercial venue context | On-site coordinator assists with score submission issues. Add admin-controlled score entry as fallback. | Medium |
| 9 | Supabase Realtime leaderboard updates are fast enough for social engagement | Real-time updates via browser subscriptions. Fall back to 30-sec polling if Realtime underperforms. | Medium |
| 10 | GHL email/SMS deliverability is adequate for player communications | Fall back to Twilio (SMS) or SendGrid (email) via Next.js. ~$20/mo increase. | Low |
| 11 | On-site coordinator (Amanda/Bryan for MVP, then MyPanda/volunteer post-MVP) will be sufficient for league night operations | Founders attend as backup. Evaluate after Season 1 whether a volunteer League Captain model can replace paid coordination. | Medium |
| 12 | Puttshack scoreboard resets between 9-hole courses (hard constraint) | Score entry must be per-course, not per-18-hole session. Session total computed after both courses. Runbooks and UI must emphasize this. | Medium |
| 13 | Check-in SMS 30–60 min before event gives players enough time | Timing may need adjustment. Have coordinator on standby to send manual reminders. Monitor attendance patterns. | Low |
| 14 | Fever Reporting API polling (30-60 min) stays in sync with live enrollments through `fever_staging` reconciliation and idempotency keys | If polling loop fails, admin runs CSV import via the admin page (runbook fallback). Post-MVP, revisit a partner webhook offer as a latency optimization (tracked on R5). | Medium |

---

## 12. Plan Review: Skeptical Investor Perspective

### What's Right

The stack is genuinely lean. Supabase Free tier + Next.js on Vercel + existing GHL/Fever subscriptions means **near-zero incremental infrastructure cost** (Supabase Pro at $25/mo is contingent on the load-test outcome or adding a second venue). The custom code surface (Next.js API routes against Supabase + a Player Hub PWA frontend) is scoped to a solo developer. This is appropriate for a pre-revenue startup testing a hypothesis — and, unlike the earlier Google Sheets + Apps Script draft, there is no migration step later because MVP is already running on the production-scale stack.

### What's Over-Engineered

Not much after the simplification. The only area to watch: **don't over-build the Vercel frontend before Season 1 validates demand.** A functional-but-ugly leaderboard page is fine for 48 players who are excited about the league itself. Design polish is Phase 2.

### Hidden Costs Not Accounted For

1. **Fever's revenue share is not free.** Fever charges a two-part fee: a service fee plus ~30% of the true ticket cost (after service fee). MSRP is $75 per player; true ticket cost is ~$65-70 after Fever service fee. Fever takes ~$19.50-21 (~30% of true cost), leaving PL net ~$45-49 per player. At 48 players × 4 weeks = **~$8,640-9,408 to Fever per season**. If Fever's discovery isn't driving most registrations, evaluate moving ticketing to Stripe + GHL payments in Phase 2. Monitor attribution aggressively.

2. **Founder remote ops time is real, but manageable.** Weekly ops per active league without an on-site Admin: Fever CSV import (15 min), pairing generation + review (15 min), score dispute review (15 min avg, may be zero most weeks), standings verification (10 min), player communications review (15 min). That's **~1-1.5 hours/week/location** of remote work. Much lighter than the 3-4 hours/week the previous Admin-on-site model required. At 3 locations, still under 5 hours/week — sustainable for founders.

3. **Insurance and legal.** Puttshack will almost certainly require general liability insurance and a signed venue use agreement. Budget **$500-1,500/year** for insurance.

4. **Marketing spend to fill Season 1.** Fever's marketplace helps discovery, but 48 paying players at a single location requires targeted local marketing. Budget for social ads, local partnerships, or launch promotions.

### Assumptions That Would Kill the MVP

1. **"Open access" turns out to have limits.** If Puttshack can't guarantee course availability on a given league night, the player experience becomes unpredictable. Get this in writing — even an email from the CEO confirming specific terms and conditions.

2. **Nobody pays.** Before building anything, run a Fever listing with a waitlist or early-bird pricing. If you can't get 20+ signups in the target market within 2 weeks, the technology stack is irrelevant.

3. **The on-site coordinator cost (MVP).** Amanda and Bryan will serve as on-site coordinators for all MVP league nights — **zero incremental cost for MVP**. This ensures hands-on observation and operational calibration during the critical validation phase. Post-MVP, evaluate whether MyPanda (~$75-100/night), Puttshack staff, or a volunteer League Captain model can replace founder coordination to maintain unit economics at scale.

### What's Missing Entirely

1. **Revenue model and unit economics.** This plan designs the technology but doesn't model the business. What's the league fee? What are COGS per player per season (Fever cut, venue costs, admin time, insurance)? What's the break-even player count? This P&L should be modeled before committing to any build.

2. **Refund and cancellation policy.** Player drops mid-season? Session cancelled due to venue issue? What happens financially and operationally? The pairing algorithm needs to handle shrinking rosters gracefully.

3. **On-site experience design.** What happens when 48 people show up at Puttshack for league night? The on-site coordinator, self-check-in link, and group assignment emails provide structure. Consider low-cost branded signage (with Puttshack permission) to signal "league night is here." The coordinator's role should be documented in a runbook.

4. **Puttshack relationship management.** Who is the day-to-day venue contact? How are conflicts resolved? What happens if a venue is unexpectedly closed or overbooked on league night?

5. **Player acquisition strategy beyond Fever.** How does Putters League fill 48 seats at a new location? Referral incentives? Corporate team-building packages? Puttshack cross-promotion?

### The Honest Assessment

The technology risk is near zero. Supabase, Next.js, and Vercel are battle-tested, free, and scalable. Real-time leaderboard via Supabase Realtime removes post-game delays and keeps players engaged. Player self-reporting (Scoreholio's proven approach) keeps score entry simple while the on-site coordinator ensures a quality experience. The real risks are **business and operational**: venue access terms, demand validation, unit economics, and coordinator sourcing.

The shift from Google Sheets + Apps Script to Supabase + Next.js is justified by:
1. **Real-time capabilities** — Supabase Realtime enables instant leaderboard updates during play (not post-game batch updates)
2. **Auth infrastructure** — Supabase Auth (OAuth) provides a single sign-on experience for the Player Hub, eliminating separate password management
3. **Future scale** — PostgreSQL + Supabase support multi-location leagues, cross-venue standings, and advanced features without architectural rework
4. **Cost** — Still $0/month on free tier for MVP; transparent cost model at scale ($25/mo Pro tier)

**Recommendation:** Validate assumptions #1, #2, and #3 (Fever contract) before committing to the build. All three can be validated this week. Amanda and Bryan will serve as on-site coordinators for all MVP league nights, ensuring direct observation and operational calibration. After MVP completion, evaluate whether a volunteer League Captain model, MyPanda staff, or Puttshack staff can replace founder coordination at scale.

---

## 13. Post-MVP Must-Revisit List (R5)

The architecture review (April 10, 2026) flagged items deliberately deferred from MVP that **must** be revisited before Season 2 or the second-venue cut-over. This is not a backlog of "nice-to-have" work — it is a commitment that these items are not closed forever, and that the MVP's simplifications have a documented sunset. The canonical working doc is `/docs/post-mvp-revisit.md`; the summary below is authoritative for planning.

| Item | Revisit trigger | Why deferred for MVP | What to evaluate at revisit |
|---|---|---|---|
| **Supabase Pro migration** (PL-009) | Before the second venue goes live, OR if the Q5 load test fails on Free tier | Free tier is sufficient for 100 players at one venue | Pro ($25/mo): 7-day PITR backups, larger connection pool, no project pause. Pre-authorize the cost so migration is not blocked on approval. |
| **Native app evaluation** | PWA install friction data from Season 1 (install rate, re-open rate, push-notification miss rate on iOS) | PWA meets MVP needs at zero additional build cost | Native iOS/Android if PWA install friction or iOS push unreliability hurts engagement. Stack decision: React Native + Expo (already in the project's stack). |
| **Fever webhook migration** (vs. polling) | If Reporting API polling lag breaches SLA (>30 min for new-enrollee visibility), OR if Fever confirms webhook access during contract negotiation | Fever does not publicly expose webhooks (per Fever-API-Integration-Reference.md); polling is the documented partner path | If webhooks open up: switch default to webhook + staging table, keep polling as fallback. Staging table + idempotency key stay the same. |
| **Per-tenant RLS strategy** | Before multi-location launch (Phase 2) | Single-tenant RLS is correct for single-venue MVP | Multi-tenant schema: `tenant_id` on every row, RLS policies keyed on tenant, admin role scoped per tenant. Amanda and Bryan cannot be at three venues on the same night — operational model must evolve alongside. |
| **GHL Community vs. WhatsApp decision** | When player count + WeLevel plan supports GHL Community module (currently not enabled on PL's WeLevel instance) | MVP fallback is a WhatsApp group, manually created | GHL Community if the module is enabled and player volume justifies; WhatsApp if the social cost of switching platforms outweighs the gain. Decision data: Season 1 engagement in whichever channel is used. |
| **Score OCR feasibility** | After Season 1 dispute volume is known | Puttshack digital scoreboard layouts are non-standard; Season 1 dispute rate determines whether OCR ROI is real | If disputes are frequent and photo-based: OCR pilot. If disputes are rare: close this as "not worth it." |
| **Handicapping / CRS rating rollout** | When cross-venue play begins (Phase 2+) | Not needed for single-venue cumulative-points league | Rolling 3-session handicap + Z-score normalization across courses; portable player rating modeled on IATF CRS. |
| **Pairing algorithm fairness inputs (D7)** | Before multi-venue scale, or if Season 1 feedback shows group-quality complaints | Greedy algorithm + rank-balance is correct for MVP | Skill-level input (already surfaced in admin view per 4D), "group of 1" handling across multi-venue, partner-rotation fairness. |
| **Realtime subscription scaling (D3 / R1)** | Before 3rd venue, or if the 200-subscriber stretch load test shows headroom running out | `mv_standings` + trigger is correct at one-venue scale | Partition strategy or shard per venue; revisit the subscription target (standings vs. scores) if read amplification shows up. |

**Discipline:** At the end of Season 1, Josh owns walking this table item-by-item with the triggers as the test. Anything whose trigger has fired becomes Phase 2 scope; anything whose trigger has not fired stays on this list.

---

*Generated April 6, 2026. Architecture updated April 15, 2026. Architecture review conditions applied April 17, 2026.*
