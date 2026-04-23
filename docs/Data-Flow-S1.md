# Data Flow — Season 1 (skinniest-MVP)

**Purpose:** the end-to-end pipe from Fever ticket purchase to Vercel leaderboard render, annotated step-by-step. Answers Tech Integration Guide §3 inline questions (Fever landing, full data-flow sequence, Supabase vs Sheets effort). Complements `Infrastructure-Overview.md` §4, which is the high-level diagram; this file is the S1-specific sequence with step-level detail.
**Created:** Session 36.

---

## 0. Answering review questions

**Q:** *If we want to send N more emails during the 4 weeks of the League, my assumption is that is all part of GHL/WL workflow and the data flow remains the same, correct?*

**A:** Yes, with one nuance. Additional emails during the league season fire from WeLevel workflows — they consume the contact + custom-field + tag state that Sheets is already maintaining, and they don't add any new arrows to the diagram below. To add an email, you add a trigger or timing step inside an existing workflow (or a new workflow), write the template copy, and optionally gate the send on a custom field or tag. The data flow *does* change if the email requires data that isn't already synced to WeLevel — for example, "your pairing for Thursday" would need partner IDs or group IDs on the contact, which aren't in Setup Spec §2.1 today. Rule of thumb: if the copy merges only fields already in §2.1 + native (`firstName`, `pl_venue`, `pl_enrollment_status`, etc.), no data-flow change. If it merges something else, add the field to §2.1 and add a Sheets → WeLevel push step.

---

## 1. The pipe

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                               UPSTREAM                                       │
└─────────────────────────────────────────────────────────────────────────────┘

  Fever (ticket purchase)
        │
        │  [1] player buys a pass; Fever holds email + phone + name + order_id
        │
        ▼
  Apps Script time-driven trigger  ◄── every 30 min
        │
        │  [2] POST /reports/order-items/search  →  search_id
        │  [3] poll GET /reports/.../search/{search_id}  →  202 → 200 + rows
        ▼
  ┌──────────────────────┐
  │ Sheet: `fever_raw`   │  new rows appended, idempotent on order_id
  └──────────────────────┘
        │
        │  [4] identity resolver (email primary, phone fallback, prefer-oldest on dup)
        ▼
  ┌──────────────────────┐
  │ Sheet: `contacts`    │  system of record for roster (S1)
  └──────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                        SYNC — Sheets ⇄ WeLevel                              │
└─────────────────────────────────────────────────────────────────────────────┘

  `contacts` tab on edit
        │
        │  [5] pushContactToGhl(rowValues): POST /contacts (new) or PUT /contacts/{id}
        ▼
  WeLevel (contacts, tags, custom fields)
        │
        │  [6] Workflow A fires on ContactCreate, branches on `pl_source`
        │      → welcome email (fever / direct / walkup / admin_added)
        │
        ▼
  [player receives welcome]

  WeLevel → outbound webhooks (ContactUpdate, DndUpdate, TagUpdate, InboundMsg)
        │
        │  [7] Apps Script Web App doPost() — verifies signature + replay
        ▼
  ┌──────────────────────┐
  │ Sheet: `contacts`    │  updated in place; DND + tag mirrored
  └──────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────┐
│                      LEAGUE NIGHT + SCORE ENTRY                              │
└─────────────────────────────────────────────────────────────────────────────┘

  Admin (Bryan / Amanda on-site)
        │
        │  [8] Google Form — score entry, verified-email mode
        │      (one row per player per course, 18 holes = 2 rows)
        ▼
  ┌──────────────────────┐
  │ Sheet: `Scores`      │  append-only; `edited_by` = verified email
  └──────────────────────┘
        │
        │  [9] on first-score-for-season event, Apps Script updates
        │      `pl_last_league_night` on the contact → fires GHL "Custom Field
        │      Changed" workflow (C) → Thank-You + NPS (first night only)
        │
        ▼
  WeLevel Workflow C
        │
        │  [10] +2h → "Thanks for playing" email
        │       +20h → "How was it? 0–10" link to Google Form NPS
        ▼
  [player receives NPS ask]

  Google Form (NPS) submit
        │
        │  [11] row appended to Sheet `nps_raw` tab
        │
        ▼
  Apps Script on form-submit
        │
        │  [12] compute pl_nps_score, pl_last_nps_date
        │       pushNpsScoreToGhl(email, score, date) → PUT /contacts/{id}
        ▼
  WeLevel (contact fields updated; NPS segment tag set if ≥9)

┌─────────────────────────────────────────────────────────────────────────────┐
│                           LEADERBOARD RENDER                                 │
└─────────────────────────────────────────────────────────────────────────────┘

  Vercel static page (leaderboard-web-chi.vercel.app)
        │
        │  [13] fetch via gviz URL → Sheet `leaderboard` tab (QUERY formula
        │       aggregates `Scores` by player + session)
        │
        ▼
  Browser render — live standings
```

### Step notes

| Step | Latency | Failure mode | Mitigation |
|---|---|---|---|
| 1 | n/a (player-driven) | Fever outage | No mitigation at our layer; ticketing pauses |
| 2–3 | ~5–60s per search | search_id never resolves | Apps Script retry w/ exponential backoff (cap 3 tries); log to `fever_raw_errors` tab |
| 4 | <1s per row | Ambiguous dup (same email, different phone) | Prefer oldest; log collision to `dedup_log`; flag for manual review |
| 5 | ~500ms per contact | WeLevel 4xx/5xx | Retry once; on repeat, queue row in `sync_retry` tab w/ timestamp |
| 6 | seconds (GHL workflow queue) | Workflow disabled or 10DLC SMS blocked | Email-only fallback (Workflow B/C); admin notification |
| 7 | ~500ms per webhook | Signature mismatch or replay | Reject; log to `webhook_failures` tab |
| 8 | form-submit native | Form unavailable on venue wifi | Offline queue via LeadConnector mobile app; manual Sheet entry as last resort |
| 9 | <1s after row land | `pl_last_league_night` update doesn't fire GHL trigger (Setup Spec §5.3 blocker) | Confirm in Session 42 smoke test; fallback is time-based workflow on score row append |
| 10 | hours (workflow delays) | Email bouncing | Workflow C respects `pl:dnd-email` tag from DNDUpdate webhook |
| 11–12 | minutes | NPS Form submission fails | Apps Script form-submit trigger catches no-submit scenarios weekly |
| 13 | 15–60s `revalidate` | Sheet gviz rate limit | Session 34 tuned to `revalidate: 60`; tighter client-side SWR is a Session 37+ option |

### Identity resolution rule block (step 4)

**Inputs per row:** `email`, `phone`, `first_name`, `last_name`, `source_id`, `source_system` (`fever` | `direct` | `walkup` | `admin_added`).

**Rules, in order:**
1. Normalize email (lowercase, trim). If null/empty: stash to `fever_raw_errors`, skip row.
2. Match on `contacts.email` exact.
3. If match: update in place; do NOT overwrite `first_name` / `last_name` if Sheet values differ (human editorial wins). Update `phone` only if currently null. Append `source_id` to a `source_ids` array-column.
4. If no email match: match on normalized `phone` (E.164).
5. If phone match: apply rule 3 treatment.
6. If no match on either: create a new `contacts` row with `created_at = now()`, `created_by = 'fever-sync'`.
7. Duplicate-within-Fever-batch (same email twice in one poll): prefer the earliest `fever_purchase_at`.

**Collision log** (`dedup_log` tab): every decision that collapsed two records or rejected a row gets one line: `timestamp | rule | inputs | outcome | reviewed_by`.

---

## 1.5 Multi-ticket onboarding — buyer and seats

Per Agreed Decision row 61 (Session 9, Apr 10), Fever supports "one-to-many" purchases where one buyer purchases N tickets for a group. Fever only captures the **buyer's** identity at purchase time — the remaining N−1 players are anonymous seats until each fills the invitee registration form (`05-invite-registration.html`). The ingest pipeline has to represent this correctly or the welcome flow fires with wrong names and pairings break.

### Data model changes (S1)

**`fever_raw` tab** — add three columns:
- `ticket_count` (INT) — how many tickets this order includes
- `seats_claimed` (INT) — running count of invitee forms received against this order
- `seats_remaining` (INT) — computed: `ticket_count − seats_claimed`

**`contacts` tab** — add one column:
- `buyer_contact_id` (TEXT) — foreign-key-style reference to the row of the purchasing contact; null for solo-ticket purchasers

**Setup Spec §2.1** — one new S1 custom field, brings the roster from 7 to 8 (or optional 9 with NPS promotion):
- `pl_buyer_contact_id` (TEXT) — mirrors Sheet's `buyer_contact_id`; enables WeLevel workflows to segment buyers vs invitees

**Alternative (lighter):** keep `buyer_contact_id` in Sheets only; WeLevel sees only the N individual contacts and links them implicitly via shared `pl_fever_transaction_id`. Trade-off: WeLevel can't easily route "buyer-only" emails (like the invite-link email) without a tag. Recommendation: add the field. One-field cost, clean segmentation.

### Flow

```
  Fever purchase (N tickets, buyer identity only)
        │
        │  [1a] Apps Script poll lands order row in `fever_raw`
        │       with ticket_count=N, seats_claimed=1, seats_remaining=N-1
        │
        ▼
  Apps Script identity resolver
        │
        │  [1b] creates buyer contact in `contacts` (if new), buyer_contact_id = self
        │  [1c] creates N-1 STUB rows in `contacts`:
        │         email = null, first_name = "Pending invite #2", etc.
        │         pl_source = 'fever', pl_fever_transaction_id = same as buyer,
        │         buyer_contact_id = buyer's row, pl_enrollment_status = 'registered'
        │         (NOT pushed to WeLevel yet — no email to key on)
        │
        ▼
  pushContactToGhl() — fires for buyer only
        │
        ▼
  WeLevel Workflow A (buyer path)
        │
        │  [1d] sends buyer the "thanks for buying + here's your invite link" email
        │       (distinct from the standard fever branch — see §5.1 addendum)
        ▼
  [buyer receives email; shares invite link with N-1 players]

  Each invitee fills `05-invite-registration.html`
        │
        │  [1e] form submission lands in Sheet `invitee_registrations` tab
        │       (or directly appends to `contacts` via a claim-a-stub routine)
        │
        ▼
  Apps Script: claim-a-stub
        │
        │  [1f] finds a stub row matching (pl_fever_transaction_id, seat_number)
        │       OR a buyer's order with seats_remaining > 0
        │       overwrites stub with invitee's identity (email, phone, name)
        │       decrements seats_remaining on the buyer's fever_raw row
        │
        ▼
  pushContactToGhl() — fires for invitee (now has email)
        │
        ▼
  WeLevel Workflow A (standard fever branch → welcome)
```

### Workflow A changes

Replace the single `fever` branch in Setup Spec §5.1 with two sub-branches:
- `pl_source = 'fever'` AND `buyer_contact_id = self` → **buyer welcome email** with invite link for the group
- `pl_source = 'fever'` AND `buyer_contact_id != self` → **standard welcome** ("welcome, see you at [venue]")

The `buyer_contact_id != self` sub-branch is the existing one. The `buyer_contact_id = self` sub-branch is new. For solo purchases (`ticket_count = 1`), the buyer is also the player, so `buyer_contact_id = self` AND the welcome is a minor variant of the standard one. Decide at Session 42 build-time: single template with merge-field conditional, or two templates.

### Edge cases

- **Seat never fills** — buyer bought 6 tickets but only 4 friends register. Stub rows persist with `pl_enrollment_status = 'registered'` but `email = null`. Apps Script sweeper at league-night T-24h moves unfilled stubs to `pl_enrollment_status = 'churned'` and decrements seat count for reporting; coordinator handles on-site.
- **Duplicate claim** — two invitees try to claim the same seat. First-writer-wins on email uniqueness; second invitee gets a "this seat is taken" response. Low probability but logged.
- **Buyer is also a player** (solo or 1-of-N) — `buyer_contact_id = self` is always set. Self-referencing is cleaner than a nullable flag.
- **Invitee email collides with existing contact** — email is the primary identifier; if the invitee's email matches an existing row, stub gets discarded and the existing contact gets the `pl_fever_transaction_id` appended + `buyer_contact_id` set.

### Session 43 dependencies

The sync logic in Apps Script needs two new handlers:
- `claimStubFromInvitee(transactionId, seatNumber, invitee)` — the [1f] logic
- `sweepExpiredStubs(sessionId, cutoffTime)` — the T-24h sweeper

Both are additive to the Session 43 scope (Apps Script Sheets ⇄ WeLevel sync). They do not change the existing `pushContactToGhl` contract.

---

## 2. Effort comparison — S1 scope only

Answers Tech Guide §3 inline Q C: *"what is the level of effort to set up Supabase for this scope (as compared to the effort with Google Sheet and Apps Script)?"*

**Scope held constant:** Fever ingest + identity resolve + WeLevel contact upsert + WeLevel webhook receive + custom-field writes for workflow triggers. This is **not** the full Hub scope (no player auth, no profile UI, no real-time leaderboard subscriptions, no `/admin` app). Comparison is apples-to-apples for the WeLevel-sync layer only.

### A. Sheets + Apps Script (S1 baseline)

| Component | Hours | Complexity |
|---|---|---|
| Fever OAuth client + async-search helper in Apps Script | 2–3 | Low — `UrlFetchApp`, two functions |
| `fever_raw` → `contacts` identity resolver | 2–3 | Low-medium — rules in §1 above, ~80–120 lines |
| `pushContactToGhl()` + dedupe-on-email logic | 1–2 | Low — one `POST`, one fallback `PUT` |
| `doPost()` webhook handler + signature + replay | 2–3 | Medium — signature verify, replay cache |
| Script Properties setup, deploy, register URL in WeLevel | 0.5 | Low |
| Error-notification email on exceptions | 0.5 | Low |
| **Total** | **~8–12 hrs** | **Low** |

**Ops footprint:** single Apps Script deployment. One PIT to rotate. Apps Script quotas (daily URL fetch, execution minutes). Re-deploy papercut: each change requires "New version" to serve fresh code.

**Failure modes:** silent Apps Script failure is the biggest risk — mitigate with an error-notification email + a daily health-check trigger.

**Cost:** $0.

### B. Supabase + Vercel Route Handler

| Component | Hours | Complexity |
|---|---|---|
| Supabase project provision + env vars | 0.5 | Low |
| Apply migration `03-dev/migrations/0001_initial_schema.sql` (already written, 335 lines) | 0.5 | Low — run, not write |
| Vercel project + Route Handler scaffold (Next.js App Router) | 1 | Low |
| Fever client in TypeScript (OAuth + async-search + retry) | 2–3 | Medium — types, retry, errors |
| Identity resolver ported to TS against Supabase | 3–4 | Medium — same logic, typed |
| `pushContactToGhl()` in TS | 1–2 | Low |
| Webhook receiver Route Handler + signature + replay (using `@gohighlevel/api-client` or raw fetch) | 3–4 | Medium — adjacent to Apps Script version but with request/response plumbing |
| Deployment + env sync (Vercel + Supabase) | 1 | Low |
| Observability baseline (Vercel logs + Supabase dashboards) | 1 | Low |
| Integration test + fixture data | 2–3 | Medium |
| Scheduled runner for Fever poll (Vercel Cron or Supabase pg_cron) | 1–2 | Low-medium |
| **Total** | **~20–28 hrs** | **Medium** |

**Ops footprint:** Supabase (managed Postgres) + Vercel (Next.js) + WeLevel. More surfaces, but each is well-tooled. Observability is meaningfully better than Apps Script — structured logs, query inspection, typed error surfaces.

**Failure modes:** clearer — HTTP status codes surface directly in Vercel logs, Supabase errors surface in dashboards. Less silent failure.

**Cost:** $0 until volume exceeds free tier (Supabase free: 500MB DB, 2GB bandwidth; Vercel Hobby: 100GB bandwidth). S1 pilot volume is well within.

### Net

Skinniest-MVP saves ~12–20 hours for this specific scope. The gap is not infrastructure cost — both are free at S1 volume. The gap is integration surface area: Apps Script lives with the Sheet; the Supabase path introduces Supabase + Vercel as separate deployment targets with their own env var discipline.

The Supabase path's hours are recovered quickly **if** any of the following are also in scope:
- Real-time leaderboard (Supabase Realtime vs. Sheet gviz polling with `revalidate: 60`)
- Player-facing authenticated surface (needs row-level security and proper auth)
- Multi-contributor codebase (typed Postgres schema beats shared Apps Script)
- Complex queries over scores (SQL beats `QUERY()` formulas past a certain complexity)

None of those are S1 requirements.

**This is a comparison, not a recommendation.** The architecture commit lives in Session 38 after Session 36's variant survey completes.

---

## Appendix A — Reference

- Fever Reporting API: `01-planning/puttshack-mvp/partner-docs/fever/reporting-api-openapi.json`
- GHL Contacts + Webhooks: `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/contacts.json`, `.../docs/webhook events/`
- Migration (Future scope, already written): `03-dev/migrations/0001_initial_schema.sql`
- High-level surface map: `docs/Infrastructure-Overview.md` §4
- Tech integration detail (auth, env vars, webhook security): `marketing/WeLevel-Tech-Integration-Guide.md`
