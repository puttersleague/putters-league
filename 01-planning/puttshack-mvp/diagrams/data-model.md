# Data Model — Entity Relationships (Supabase / PostgreSQL)

**Date:** 2026-04-18 (Session 26 Phase 0 decisions applied: email-primary identity, soft-status disputes, `upsert_fever_staging` RPC, `oauth_tokens`, RLS performance conventions, `mv_standings` publication).

## Entity Relationship Diagram

```
  ┌──────────────┐
  │   LEAGUES    │
  │──────────────│
  │ League ID    │──┐
  │ Name         │  │
  │ Location     │  │    ┌──────────────┐
  │ Day of week  │  │    │   SEASONS    │
  │ Status       │  │    │──────────────│
  └──────────────┘  └───>│ Season ID    │──┐
                         │ League ID    │  │
                         │ Start date   │  │
                         │ End date     │  │
                         │ Week count   │  │
                         │ Price        │  │
                         │ Max players  │  │
                         │ Reg. status  │  │
                         └──────────────┘  │
                                           │
          ┌────────────────────────────────┘
          │
          │    ┌──────────────┐         ┌──────────────────┐
          │    │   SESSIONS   │         │   PLAYERS        │
          │    │──────────────│         │──────────────────│
          ├───>│ Session ID   │──┐      │ Player ID (UUID) │──┐
          │    │ Season ID    │  │      │ supabase_auth_uid│  │
          │    │ Week #       │  │      │ Name             │  │
          │    │ Date         │  │      │ Email            │  │
          │    │ Time         │  │      │ Phone            │  │
          │    │ Skill level  │  │      │ PS screen name   │  │
          │    │ Status       │  │      │ GHL ID           │  │
          │    └──────────────┘  │      │ Communication    │  │
          │                      │      │ _status          │  │
          │                      │      │ Partner pref     │  │
          │                      │      └──────────────────┘  │
          │                      │                             │
          │    ┌─────────────────┘                             │
          │    │                                               │
          │    │    ┌──────────────┐                           │
          │    │    │   GROUPS     │                           │
          │    │    │──────────────│                           │
          │    └───>│ Group ID     │──┐                        │
          │         │ Session ID   │  │                        │
          │         │ Group #      │  │                        │
          │         │ Course       │  │                        │
          │         └──────────────┘  │                        │
          │                           │                        │
          │         ┌─────────────────┘                        │
          │         │                                          │
          │         │    ┌────────────────┐                    │
          │         │    │ GROUP MEMBERS  │                    │
          │         │    │────────────────│                    │
          │         └───>│ Group ID       │<───────────────────┤
          │              │ Player ID      │                    │
          │              │ Partner-paired │                    │
          │              └────────────────┘                    │
          │                                                    │
          │    ┌──────────────────┐                            │
          │    │  ENROLLMENTS     │                            │
          │    │──────────────────│                            │
          ├───>│ Enrollment ID    │<──────────────────────────┤
          │    │ Player ID        │                            │
          │    │ Season ID        │                            │
          │    │ Fever order ID   │                            │
          │    │ Payment status   │                            │
          │    │ Partner request  │ (Player ID)                │
          │    │ Total points     │ (computed from scores)     │
          │    │ Current rank     │ (computed from standings)  │
          │    └──────────────────┘                            │
          │                                                    │
          │    ┌──────────────────────┐                        │
          │    │    SCORES            │                        │
          │    │──────────────────────│                        │
          │    │ Score ID (UUID)      │                        │
          │    │ Player ID            │<───────────────────────┤
          │    │ Session ID           │                        │
          │    │ Group ID             │                        │
          │    │ Course # (1 or 2)    │                        │
          │    │ Raw score (18-200)   │ (per course)           │
          │    │ Attendance           │                        │
          │    │ score_status (enum)  │ (valid /               │
          │    │                      │  pending_verification /│
          │    │                      │  disputed /            │
          │    │                      │  disputed_overridden)  │
          │    │ supersedes (FK,      │ (self-ref to Score ID; │
          │    │  nullable)           │  set on override row)  │
          │    │ Submitted at         │                        │
          │    │ Confirmed at         │                        │
          │    │ Photo reference      │                        │
          │    └──────────────────────┘                        │
          │                                                    │
          │    ┌──────────────────────┐                        │
          │    │  mv_standings (R1)   │                        │
          │    │──────────────────────│                        │
          │    │ (Materialized view,  │                        │
          │    │  debounced refresh)  │                        │
          └───>│ Season ID            │                        │
               │ Player ID            │<───────────────────────┘
               │ Total points         │
               │ (sum of course 1+2)  │
               │ Games played         │
               │ Average              │
               │ Rank                 │
               │ Rank movement        │
               └──────────────────────┘

  ┌────────────────────────┐         ┌──────────────────────┐
  │   fever_staging        │         │    invite_slots      │
  │────────────────────────│         │──────────────────────│
  │ Staging ID             │         │ Slot ID              │
  │ fever_transaction_id   │         │ Enrollment ID        │
  │  (unique, ON CONFLICT  │         │ Token (signed)       │
  │   key for upsert)      │         │ Max redemptions      │
  │ Email (tier 1, R4)     │         │ Redemptions used     │
  │ Phone (tier 2, R4)     │         │ Expires at           │
  │ Name (tier 3, R4)      │         │ Season signing secret│
  │ Creation timestamp     │         │                      │
  │ Raw payload (jsonb)    │         │                      │
  │ Resolution status      │         │                      │
  │ Resolved Player ID     │         │                      │
  │ Received at            │         │                      │
  └────────────────────────┘         └──────────────────────┘

  ┌────────────────────────┐
  │   oauth_tokens         │  (GHL per-location OAuth state)
  │────────────────────────│
  │ Token ID               │
  │ location_id (unique)   │  (GHL location, set on AppInstall)
  │ access_token           │
  │ refresh_token          │
  │ expires_at             │
  │ scopes                 │
  │ installed_at           │
  │ uninstalled_at (null   │
  │  until AppUninstall)   │
  └────────────────────────┘
```

## Relationship Summary

| Parent | Child | Relationship | Type |
|--------|-------|-------------|------|
| League | Season | A league has many seasons | 1:N |
| Season | Session | A season has N weekly sessions | 1:N |
| Season | Enrollment | Players enroll in seasons | 1:N |
| Season | Standings | Standings calculated per season | 1:N |
| Session | Group | A session has multiple groups | 1:N |
| Group | GroupMember | A group has 2-6 members | 1:N |
| Player | Enrollment | A player can enroll in many seasons | 1:N |
| Player | GroupMember | A player is assigned to groups | 1:N |
| Player | Score | A player has one score per session | 1:N |
| Player | mv_standings | A player has standings per season (materialized view, R1) | 1:N |
| Fever order | fever_staging | Each Fever Reporting API poll is staged before resolving to a Player | 1:N |
| Enrollment | invite_slots | A multi-ticket enrollment issues one or more signed invite slots | 1:N |
| GHL location | oauth_tokens | Each installed GHL location has exactly one active access/refresh pair | 1:1 |
| Score (overridden) | Score (replacement) | Override inserts a new Score whose `supersedes` FK points at the overridden row | 1:1 |

## Key Design Decisions

1. **Enrollments** is the junction between Players and Seasons. It carries season-specific data (partner request, cumulative points, rank) that doesn't belong on the Player master record.

2. **mv_standings (R1)** is a **Postgres materialized view** — derived from Scores but refreshed by a debounced trigger on score insert/update/accept. This decouples leaderboard reads from write contention and keeps the hot path (score submission) fast when up to 100 concurrent players are subscribed.

3. **GroupMembers** has a `Partner-paired` flag to track which players were placed together because of a mutual partner request vs. random assignment. Useful for analytics and algorithm tuning.

4. **Partner request** on Enrollments stores the Player ID of the requested partner. If both players request each other, they're a confirmed pair. If only one requests, it's a soft preference.

5. **Scores** now has a `course_number` field (1 or 2) to distinguish first-round from second-round play within a session. Raw score is validated as 18-200 points per course (not 36-400 total). Insertion is idempotent on (group_id, session_id, course_number, client_submission_id) so retries and duplicate submissions converge. Course-2 entry is gated on a successful course-1 submission (R2 forced-flush) because the Puttshack scoreboard resets between courses.

6. **Score dispute resolution is soft-status, not destructive.** The `score_status` column is an enum: `valid`, `pending_verification`, `disputed`, `disputed_overridden`. Override is a soft-status action: the original row is UPDATEd from `disputed` to `disputed_overridden`, and a replacement row is INSERTed with `supersedes` FK pointing at the overridden row. **Never DELETE from `scores`.** Clients subscribe to INSERT and UPDATE on `scores` only. Supabase Realtime cannot filter DELETE events, so a DELETE would fan out to every connected player and drop their local reference to the row. The leaderboard view reads only `valid` rows and the most recent non-overridden replacement per (player, session, course).

7. **Players** includes `supabase_auth_uid` to link authentication identity to the player record. `communication_status` tracks bounce/unsubscribe state synced from GHL `ContactDndUpdate` webhooks.

8. **Session total points** (if needed) is computed as a SQL view or Next.js query (sum of both course scores), never stored.

9. **fever_staging and `upsert_fever_staging`.** `fever_staging` is the landing zone for Fever Reporting API polls (30 to 60 minute cadence, permanent for MVP). Writes are funneled through a single Postgres function:

    ```
    upsert_fever_staging(payload jsonb) RETURNS uuid
    -- ON CONFLICT (fever_transaction_id) DO UPDATE
    -- Called from Next.js via supabase.rpc('upsert_fever_staging', { payload })
    ```

    The function is the only write path into `fever_staging`; API routes pass the raw Reporting API row as a JSONB payload and the function extracts fever_transaction_id, email, phone, name, and timestamp before upserting. Identity resolution follows the **Session 26 Phase 0 3-tier R4 model** applied to staged rows: **tier 1 email (primary authoritative key), tier 2 phone (tiebreaker, required at Hub profile creation), tier 3 name + creation-timestamp window, tier 4 admin manual-merge UI.** Unresolved rows surface in the admin merge queue and in the partial-PII counter on the league-night health dashboard.

10. **invite_slots** enforces the per-ticket cap for multi-ticket buyers at the database level. Each row holds a signed token bound to the season's signing secret, a maximum redemption count equal to the number of tickets purchased, and an expiry at league-night start. The season signing secret is rotated each season.

11. **oauth_tokens (GHL per-location state).** Each GHL `AppInstall` event writes a row keyed on `location_id`; each `AppUninstall` updates `uninstalled_at`. The official GoHighLevel TypeScript SDK reads and refreshes tokens through this table. Contact-sync code resolves the active token by `location_id` before any API call; if no active token exists, the sync fails fast and surfaces a clear error in the admin dashboard rather than retrying silently.

12. **Admin access is defense-in-depth (D2).** All player-scoped and admin-scoped tables enforce Row-Level Security at the Supabase layer; Next.js middleware guards `/admin` routes with `getClaims()`; a CI auth test exercises unauthenticated and wrong-role access. All three must pass before production deploy.

13. **RLS performance convention.** Every RLS policy that references `auth.uid()` wraps it in a scalar subquery: `(select auth.uid())`. The wrapper hoists the function call to per-statement evaluation instead of per-row, which is the difference between a working and a stalled leaderboard at 100 concurrent players. Every column referenced in an RLS predicate is indexed in the same migration that creates the policy. No exceptions: a new RLS predicate and its supporting indexes ship together or neither ships.

14. **mv_standings Realtime publication.** The `mv_standings` materialized view is added to the `supabase_realtime` publication so clients subscribing to `postgres_changes` on `mv_standings` receive refresh events. The debounced trigger on `scores` INSERT/UPDATE refreshes the view; subscribers observe the change through the publication. Without publication membership the view exists but Realtime cannot broadcast its updates, and the Player Hub leaderboard will never update live.

## Supabase Schema Files

All tables are created in Supabase PostgreSQL. Data is accessed via:
- **Realtime subscriptions** for PWA leaderboard updates (subscribe to INSERT and UPDATE only on `scores` and `mv_standings`; never DELETE)
- **Next.js API routes** for business logic (pairing, standings, score validation, Fever polling via `supabase.rpc('upsert_fever_staging', ...)`)
- **RLS policies** to enforce row-level security, with `(select auth.uid())` wrapping and indexes on every RLS-referenced column
- **GoHighLevel TypeScript SDK** for all GHL API calls, reading tokens from `oauth_tokens` by `location_id`
