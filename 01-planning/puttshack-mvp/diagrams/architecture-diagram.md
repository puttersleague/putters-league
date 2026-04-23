# System Architecture Diagram

**Date:** April 17, 2026 (architecture review conditions applied)

## High-Level Architecture

```
                         ┌─────────────────────────┐
                         │      COMPANY Z           │
                         │    TECHNOLOGY STACK       │
                         └─────────────────────────┘


  ╔═══════════════╗                           ╔═══════════════╗
  ║    FEVER      ║                           ║     GHL       ║
  ║  ─────────    ║                           ║  ─────────    ║
  ║  • Discovery  ║                           ║  • CRM        ║
  ║  • Ticketing  ║                           ║  • Email/SMS  ║
  ║  • Payments   ║                           ║  • Workflows  ║
  ║  • Season     ║                           ║  • Website    ║
  ║    passes     ║                           ║  • Community  ║
  ║  • Reporting  ║                           ║  • Forms      ║
  ║    API        ║                           ║  • API (r/w)  ║
  ║  • NO webhook ║                           ║               ║
  ╚═══════╤═══════╝                           ╚═════▲─────────╝
          │                                         │
          │ POLL (30-60 min)                        │ DOWNSTREAM ONLY
          │ via Next.js cron                        │ Bounce/unsubscribe sync
          │ → fever_staging → Players (R4)          │ back to Supabase
          │         ╔═════════════════════════╗    │
          │         ║   SUPABASE              ║────┘
          └────────>║   ─────────             ║
                    ║   • PostgreSQL DB       ║
                    ║   • Auth (JWT)          ║
                    ║   • Realtime (WebSocket)║
                    ║   • Row-level security  ║
                    ║   • mv_standings (R1)   ║
                    ║   • fever_staging       ║
                    ║   • invite_slots        ║
                    ║                         ║
                    ║   Canonical data store  ║
                    ║   Free tier; Pro ($25/mo║
                    ║   contingent)           ║
                    ╚════════════╤════════════╝
                                │
                                │ Direct reads/writes
                                │ Realtime subscriptions
                                │
                    ╔════════════╧════════════╗
                    ║   NEXT.JS API ROUTES   ║
                    ║   on VERCEL            ║
                    ║   ──────────────       ║
                    ║   • Pairing algorithm  ║
                    ║   • Standings debounce ║
                    ║     → mv_standings(R1) ║
                    ║   • Scoring engine     ║
                    ║     (idempotency key)  ║
                    ║   • Fever poller       ║
                    ║     (cron, staging, R4)║
                    ║   • CSV import fallback║
                    ║   • GHL sync webhook   ║
                    ║   (bounce/unsubscribe) ║
                    ║   • Score validation   ║
                    ║   • Forced-flush (R2)  ║
                    ║   • Check-in logic     ║
                    ║   • Health route (R3)  ║
                    ║   • D2: RLS + mware +  ║
                    ║     CI auth test       ║
                    ╚════════════╤════════════╝
                                │
                                │ Instant reads/writes
                                │
                    ╔════════════╧════════════╗
                    ║   PLAYER HUB PWA       ║
                    ║   play.puttersleague   ║
                    ║   .com                 ║
                    ║   ──────────────       ║
                    ║   • Leaderboard        ║
                    ║   • Score entry        ║
                    ║   • Check-in           ║
                    ║   • Admin dashboard    ║
                    ║   • Player profile     ║
                    ║   • Group assignment   ║
                    ║                        ║
                    ║   Next.js / React      ║
                    ║   Mobile-responsive    ║
                    ║   PWA capable          ║
                    ╚════════════════════════╝


  ╔═══════════════╗
  ║  PUTTSHACK    ║
  ║  (VENUE)      ║
  ║  ─────────    ║
  ║  • Trackaball ║───── NO API ────── Players photograph
  ║    scoring    ║                    scoreboards and
  ║  • Courses    ║                    self-report scores
  ║  • F&B        ║                    via Player Hub
  ║  • Open access║                    (Scoreholio model)
  ║    (slow days)║                    Score entry: 9 holes
  ║  • Scoreboard ║                    (not 18)
  ║    reset is   ║
  ║    hard       ║
  ║    constraint ║
  ╚═══════════════╝

  ┌─────────────────────────────────────────┐
  │  ON-SITE COORDINATOR (MVP)               │
  │  Coordinator + player self-service:     │
  │  • Check-in SMS (30-60 min before)      │
  │  • Self-check-in (SMS link → PH)        │
  │  • Score self-report + photo + confirm  │
  │  • Coordinator manages groups on-site   │
  │  • Admin manages remotely via Player Hub│
  └─────────────────────────────────────────┘
```

## Data Flow Sequence

```
  PLAYER          FEVER         SUPABASE + NEXT.JS      GHL           PLAYER HUB   PUTTSHACK
    │                │                │                  │              │              │
    │──discovers────>│                │                  │              │              │
    │──purchases────>│                │                  │              │              │
    │                │                │                  │              │              │
    │                │──REST API (read)──>Supabase       │              │              │
    │                │  (CSV export)      │               │              │              │
    │                │                │──GHL webhook─────>│              │              │
    │                │                │  create contact   │              │              │
    │<───────────────────────────────────welcome SMS──────│              │              │
    │                │                │                  │              │              │
    │──completes────────────────────────profile form─────>│              │              │
    │   form         │                │  (GHL)           │              │              │
    │                │                │                  │              │              │
    │                │   Next.js API calls webhook:       │              │              │
    │                │   (pairing algorithm, Supabase)    │              │              │
    │<───────────────────────────────────group SMS────────│              │              │
    │                │                │  (30-60 min)     │              │              │
    │                │                │  before event    │              │              │
    │───────────────────────────────────────────────────────────────────>│──plays────>│
    │                │                │                  │              │              │
    │                │                │              PLAYER│              │              │
    │                │                │              submits │              │
    │                │                │<─scores+photo──────│              │
    │                │                │  (9 holes entry)   │              │
    │                │                │                  │              │              │
    │                │                │  Supabase validates│              │              │
    │                │                │  per course: 18-200│              │              │
    │                │   Next.js API calculates standings  │              │              │
    │                │   Realtime Supabase updates PWA     │              │              │
    │<───────────────────────────────GHL webhook sends SMS │              │              │
    │                │                │  "scores in!"     │              │              │
    │──views─────────────────────────────────────────────>│              │              │
    │  leaderboard   │                │                  │              │              │
    │  (Realtime PWA)│                │                  │              │              │
    │                │                │                  │              │              │
    │                │ GHL bounce/unsubscribe              │              │              │
    │                │ webhooks sync back to Supabase      │              │              │
```

## Integration Points

| From | To | Method | Trigger | Data |
|------|----|--------|---------|------|
| Fever | Supabase | Reporting API (read, OAuth 2.0), polled every 30-60 min via Vercel cron | Scheduled poll | Player roster data → `fever_staging` → resolved into Players via R4 (phone primary, email secondary, admin manual-merge). CSV import is runbook fallback. Fever does not expose public webhooks. |
| Supabase | GHL | Webhook (REST API) | New player enrolled | Contact creation, tags |
| GHL | Supabase | Webhook (REST API) | Bounce/unsubscribe events | Update communication_status |
| GHL | Players | Email / SMS | Workflow triggers | Onboarding, group assignment, check-in, score alerts |
| Player Hub | Supabase | Direct API | Score submission | Score (9 holes per course), attendance, timestamp, photo ref, idempotency key on (group_id, session_id, course_number, client_submission_id). Course-2 gated on successful course-1 submission (R2 forced-flush). |
| Supabase | Supabase | Realtime subscriptions on `mv_standings` (R1) | Debounced refresh on score write | Leaderboard/standings updates via WebSocket; decouples reads from write contention |
| Next.js API | Supabase | Direct queries | Pairing trigger, standings refresh, health route (R3) | Fetch/update pairings, refresh `mv_standings`, surface 5 live signals (Fever sync lag, check-in rate, score submissions, Realtime connection count, /api error rate) |
| Next.js API | GHL | Webhook | Score confirmed | Trigger "scores in" SMS via GHL workflow |

## Authentication & Security

| System | Auth Method | Notes |
|--------|------------|-------|
| Supabase Auth | JWT (email or passwordless) | Players sign in via Player Hub. Admin role assigned via RLS policy. |
| GHL Webhooks | HMAC signature verification | Verify signature on incoming bounce/unsubscribe events |
| Next.js API routes | Supabase JWT + RLS + Next.js middleware + CI auth test (D2) | All API calls checked against user_id in JWT and row-level security policies. `/admin` routes additionally guarded by middleware; CI auth test exercises unauthenticated/wrong-role access on every PR. |
| Player Hub (Vercel) | Supabase Auth session | Public leaderboard (no auth). Admin dashboard (auth required + role check + middleware + CI test). |
| Fever API | OAuth 2.0 | Used for initial roster import; refresh token stored securely |
| Supabase RLS | Row-level security policies | Players see only their own scores/enrollments. Admins see all. |
