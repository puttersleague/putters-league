# Partner-docs Scope Audit — Session 24

**Date:** 2026-04-18
**Audit subjects:** `Technology-Plan.md`, `Product-Summary.md`, `MVP-Screen-Scope.md`, `Risk-Mitigation-Plan.md`, `Fever-API-Integration-Reference.md`, `architecture-review-synthesis.md`, `docs/WeLevel-Dashboard-Reference.md`, `diagrams/data-model.md`
**Audit reference:** `partner-docs/` archive (built Session 23)
**Method:** three parallel Explore agents (Fever thorough, WeLevel/GHL focused, Supabase focused), synthesized in main thread against `scope-tracker.xlsx` PL-XXX IDs.

**Status:** Delta list only. No edits made to any plan doc this session. Session 25 will propagate accepted items into scope-tracker → Technology-Plan → downstream docs.

---

## How to read this doc

Each vendor has three subsections:

- **Corrections** — places where the plan contradicts the real vendor docs. Severity: **P0** = breaks the MVP integration as planned, **P1** = significant rework but not blocking, **P2** = doc-clarification only.
- **Gaps** — places where the plan is silent on something the real docs reveal matters.
- **Confirmations** — places where the plan's assumptions are directly supported. Cited so Session 25 can quote evidence into the Tech Plan.

Each Correction/Gap is tagged with an existing PL-XXX ID where one applies, or **PROPOSED PL-NEW** where no item currently tracks the issue.

A **Session 25 Propagation Hints** appendix at the bottom maps each accepted item to the downstream doc(s) it touches.

---

# Fever

Audit reference: `partner-docs/fever/reporting-api-openapi.json` (OpenAPI 3.0, version 1.5.0, 13 paths) + `partner-docs/fever/async-api-specs-index.md`.

## Corrections

### C-F-1 — [P0] Phone is NOT in the Fever Reporting API schema (PL-007, PL-020)

- **Plan claim:** "Fever's purchase email is the initial handshake, but **phone takes over as the identity anchor** at profile completion. OAuth auto-merges with Fever purchase on matching phone." (`Technology-Plan.md:274`); "Phone is the primary identity key (R4)" (`Fever-API-Integration-Reference.md:151`).
- **Reality:** The `Buyer` and `Owner` schemas in the Reporting API contain only: `id`, `date_of_birthday`, `email`, `first_name`, `last_name`, `language`, `marketing_preference`, `b2b_end_user`. **No phone field exists at all.** (`partner-docs/fever/reporting-api-openapi.json` `components.schemas.Buyer` + `components.schemas.Owner`.)
- **Proposed change:** Restate R4 (PL-007) so that phone is **never** sourced from Fever. Phone is captured only at Player Hub onboarding (already true per `08-profile-registration.html` and `05-invite-registration.html`). Identity-resolution becomes: Fever supplies *name + email (when present)*; Player Hub supplies *email + phone*; matching key is **email**, with phone as a tie-breaker entered by the player. The plan's "OAuth auto-merges on matching phone" sentence is the specific line to rewrite.

### C-F-2 — [P1] Buyer vs. Owner PII availability is more nuanced than the plan states (PL-020)

- **Plan claim:** "Player name, email, phone, Fever order ID" arrives via Fever polling (`Technology-Plan.md:139`).
- **Reality:** Two separate PII surfaces:
  1. `Order-Output.buyer` (purchaser) — name + email, both nullable.
  2. `OrderItem-Output.owner` (per-ticket attendee) — name + email, both nullable.
  All fields except `id` are optional and may be `null`. (`reporting-api-openapi.json` `components.schemas.Order-Output.properties.buyer`, `components.schemas.OrderItem-Output.properties.owner`.) No phone on either object (see C-F-1).
- **Proposed change:** Tech Plan §2 Data Flow text should distinguish buyer vs. owner explicitly, and §4C-2 (Multi-Ticket Onboarding) should note that the API does NOT pre-fill attendee identity for group members — the invite-link flow is the only reliable path.

### C-F-3 — [P2] Reporting API supports no identity-based filters (PL-020)

- **Plan claim:** Implicit assumption that PL can refresh/find a specific player by email or phone via the API.
- **Reality:** `OrderItemParams` accepts only: `order_ids`, `plan_ids`, `date_field` (CREATED/UPDATED/EVENT_START), `date_from`, `date_to`. No email, name, or phone filter. (`reporting-api-openapi.json` `components.schemas.OrderItemParams`.)
- **Proposed change:** Doc-only — clarify in §4B/§4C that PL's polling cadence relies entirely on date-range windows, not identity lookups. (No code change; the date-range design is already in the plan.)

## Gaps

### G-F-1 — [P0] The Reporting API uses an async search pattern, not direct read (PL-015, PROPOSED PL-NEW: "Fever async-search runbook")

- **Doc says:** Each search endpoint (plans, sessions, order-items, FeverZone sales) is a two-call dance: `POST /…/search` returns `202 SearchStatus` with a `search_id`; the client must then poll `GET /…/search/{search_id}` until it returns `200`. ("In case the search is still processing, it will return a 202 status code and you should retry it again until it is ready." — `reporting-api-openapi.json` per-path response docs.) Pagination is by `?page=N` on the GET.
- **Why it matters for PL:** The plan describes "Next.js cron polls every 30–60 min." That single cron tick may require 5–10 secondary GET retries per search before results land, plus pagination loops. Without explicit timeout/backoff logic, the polling job will silently stall under load or on Fever-side slowness.
- **Proposed addition:** Tech Plan §4B / §4C runbook section: document the two-step async pattern + exponential backoff + per-search timeout (e.g., 5 min) + admin alert on timeout. Add to PL-015 acceptance criteria.

### G-F-2 — [P0] Email is nullable on every PII object (PL-020)

- **Doc says:** `Buyer.email` and `Owner.email` both typed `anyOf [{type: string}, {type: null}]` — meaning email may be absent on any given record. (`reporting-api-openapi.json` `components.schemas.Buyer.properties.email`.)
- **Why it matters for PL:** Combined with C-F-1 (no phone), if Fever returns `null` email on N% of records, those orders cannot be auto-resolved into the canonical `players` table. The plan currently treats email as a reliable secondary key (via R4) without an admin fallback.
- **Proposed addition:** Tech Plan §3 (data model) and §4 (R4): `fever_staging` reconciliation must flag rows with null email or null first_name into an admin-review queue. Add an observability counter ("orders with complete PII vs. partial PII") to the admin dashboard scope (touches PL-080).

### G-F-3 — [P0] No public webhooks (Q10 stays a contract ask) (PL-013, PL-015)

- **Doc says:** Spec contains no top-level `webhooks` object, no callback registrations, no push endpoints. AsyncAPI portal documents internal microservices (`b2b-iam`, `partners`, `transactional-api`) but they are not publicly reachable. (`reporting-api-openapi.json`; `partner-docs/fever/async-api-specs-index.md`.)
- **Why it matters for PL:** Confirms the plan's Q10 (`Technology-Plan.md` §10) is correctly held open. Pulls polling out of "MVP-only" framing into a longer-term Phase-2 ask.
- **Proposed addition:** Add to the Fever contract-considerations list (PL-013): explicit ask for webhook delivery of purchase events, ideally via the `transactional-api` service, as a Phase-2 optimization.

### G-F-4 — [P1] Reporting-API data-freshness lag is unspecified (PL-013, PL-015)

- **Doc says:** Date filters are documented (`CREATED_DATE_UTC` etc.) but the spec is silent on indexing/caching lag between transaction time and search availability.
- **Why it matters for PL:** A 30–60 min polling cadence is meaningless if Fever's reporting layer has a 2–5 hour lag to index new orders.
- **Proposed addition:** Add to Fever partnership negotiation checklist (PL-013): "What is the data-freshness lag for `CREATED_DATE_UTC` in the Reporting API? Real-time or cached?" Tune cron interval based on the answer.

### G-F-5 — [P1] No per-ticket "is_buyer" / role discriminator (PL-023)

- **Doc says:** `OrderItem-Output` has no field marking which ticket in a multi-ticket order is the buyer's own ticket. (`reporting-api-openapi.json` `components.schemas.OrderItem-Output`.)
- **Why it matters for PL:** Multi-ticket onboarding (PL-023, §4C-2) currently assumes the buyer can be detected programmatically. Since they can't, the invite-link flow must always send the invite to the buyer's email and let *them* identify themselves vs. group members. (FeverZone CSV export may have this column; the API does not.)
- **Proposed addition:** §4C-2 should note this constraint and the invite-link UX consequences.

### G-F-6 — [P2] OAuth model is **password grant**, not authorization-code (PL-013, PL-015)

- **Doc says:** `components.securitySchemes.OAuth2PasswordBearer` with `flows.password.tokenUrl: /v1/auth/token`. (`reporting-api-openapi.json`.) Server-to-server uses username + password → JWT.
- **Why it matters for PL:** Tech Plan §4 (Authentication by System) just says "OAuth 2.0" — the password-grant subtype is acceptable for server-side polling but should be made explicit, and the Fever contract (PL-013) should specify how credentials are provisioned and rotated.
- **Proposed addition:** Update §4 wording to "OAuth 2.0 password grant"; add credential-provisioning + rotation expectation to PL-013.

## Confirmations

- **OAuth 2.0 (password bearer) is the auth model** — `components.securitySchemes.OAuth2PasswordBearer` + `paths./auth/token.post`. Confirms Tech-Plan §4:152.
- **Endpoint coverage matches the plan's needs** — `/plans/search`, `/sessions/search`, `/reports/order-items/search`, `/feverzone/sales-by-reseller/search`, `/feverzone/sales-by-ticket-type/search`, `/feverzone/sales-summary/search` all present. Confirms Tech-Plan §2 Data Flow at line 139.
- **Pagination via `?page=N`** — supports bounded polling windows. Confirms Tech-Plan polling design.
- **Per-ticket attendee object exists** — `OrderItem-Output.owner` carries name + email (nullable). Confirms the multi-ticket flow has *some* per-attendee data when present (Tech-Plan §4C-2).
- **Order-Output.id is stable** — supports the `fever_transaction_id` idempotency key in `fever_staging` (Tech-Plan §3).
- **FeverZone sales endpoints support venue-capacity monitoring** — three sales endpoints with date filters and grouping. Confirms admin-dashboard scope (Tech-Plan §4J / PL-080).
- **CSV export remains a viable runbook fallback** — FeverZone documented as a partner feature with attendee-data download. Confirms PL-014.

---

# WeLevel / GHL

Audit reference: `partner-docs/welevel/ghl-api-v2-docs/` (37 OpenAPI specs + 7 OAuth markdown + 57 webhook event schemas) + `ghl-sdk-typescript-README.md`.

## Corrections

### C-W-1 — [P1] Refresh tokens rotate on use; env-var storage will not work (PL-021, PROPOSED PL-NEW: "GHL OAuth token persistence")

- **Plan claim:** "Next.js stores refresh token securely in environment variables" (`Technology-Plan.md:151`).
- **Reality:** GHL access tokens last 1 day; refresh tokens last 1 year **only until used**, at which point a new refresh token replaces the old one. Environment variables are immutable per deployment, so the rotated token is lost on next refresh. (`partner-docs/welevel/ghl-api-v2-docs/docs/oauth/Authorization.md` §OAuth FAQs; `ghl-sdk-typescript-README.md` lines 95–152.)
- **Proposed change:** Store the OAuth tuple `{access_token, refresh_token, expires_at, location_id}` in a Supabase `oauth_tokens` table keyed by `location_id`. The official TypeScript SDK ships a `MongoDBSessionStorage` pattern that maps cleanly to a Supabase implementation. Update §1 and §2 in Tech Plan; add a new PL-XXX or fold into PL-021.

### C-W-2 — [P1] Bounce/unsub does not have its own webhook event (PL-021, PL-060)

- **Plan claim:** "Automated GHL → Supabase sync for email bounces, unsubscribes, SMS opt-outs. Included in MVP (~0.5–1 day)." (PROJECT-NOTES.md decisions table; Tech-Plan §1.)
- **Reality:** No `EmailBounce` or `Unsubscribe` events exist. Both surface only via `ContactDndUpdate`, whose payload includes a top-level `dnd` boolean **and** a `dndSettings` object with per-channel (`Email`, `SMS`, `Call`, `GMB`, `FB`, `WhatsApp`) `status`/`message`/`code` fields. (`docs/webhook events/ContactDndUpdate.md` lines 48–135.)
- **Proposed change:** Tech Plan §5 (and bounce/unsub bullet in §1): subscribe to `ContactDndUpdate`, parse `dndSettings.Email.status` and `dndSettings.SMS.status`, map to Supabase `players.email_status` / `players.sms_status` columns. No outbound API call needed. Also re-estimate: realistic LOE band is **moderate (1–1.5 days)** once signature validation + dedupe + dndSettings parsing are included — not 0.5–1.

### C-W-3 — [P2] `workflows.json` is read-only — workflows are triggered via the contacts API (PL-021, PL-060)

- **Plan claim (implied):** Workflows can be triggered via API for automated sequences (Tech-Plan §4K).
- **Reality:** `apps/workflows.json` exposes only `GET /workflows/` (one path; lists workflows). Triggering a workflow on a contact is `POST /contacts/{contactId}/workflow/{workflowId}` — defined in `apps/contacts.json`. (`partner-docs/welevel/ghl-api-v2-docs/apps/workflows.json`; `apps/contacts.json`.)
- **Proposed change:** §4K text correction: "Workflows are configured in the GHL UI; PL's code adds a contact to a workflow via `POST /contacts/{id}/workflow/{wfId}`."

## Gaps

### G-W-1 — [P0] `locationId` is mandatory on every API call and must be persisted (PL-021, PROPOSED PL-NEW: "GHL location config")

- **Doc says:** Every contacts/custom-fields/conversations/workflows scope is "Sub-Account" scoped; all API requests must carry `locationId`. The `AppInstall` webhook is the source-of-truth event for the active `locationId` at install time. (`docs/oauth/Scopes.md`; `docs/webhook events/AppInstall.md`.)
- **Why it matters for PL:** PL's MVP is single-location, but the Tech Plan never names where the `locationId` is stored or how it's bootstrapped. Without persisting it (and re-loading on cold start), every API call after a deployment fails.
- **Proposed addition:** Add a `locations` (or `location_config`) row to the Supabase data model storing `{location_id, oauth_token_id, venue_name, created_at}`. AppInstall handler writes it; AppUninstall handler revokes the row. Multi-venue Phase 2 needs one row per location. Add to PL-002 (Supabase Data Model) acceptance criteria.

### G-W-2 — [P0] Webhook signature is **RSA-SHA256**, not HMAC; replay protection is undocumented (PL-008)

- **Doc says:** GHL signs webhook payloads with RSA-SHA256 using a published public key (PEM). Header is `x-wh-signature`. Node example uses `crypto.createVerify('SHA256')`. (`docs/oauth/WebhookAuthentication.md` lines 40–88.) GHL warns the public key can rotate.
- **Why it matters for PL:** Risk-Mitigation Plan D2 mentions "webhook handling" but never names the algorithm. A team defaulting to HMAC will write code that always fails to validate, then either disable validation or block all events. Replay protection (e.g., `webhookId` dedupe + 5-min `timestamp` window) is also not specified anywhere in the plan.
- **Proposed addition:** Update PL-008 (Auth Defense in Depth — D2) with three specific D2 conditions:
  1. Webhook verification = RSA-SHA256 against GHL's published public key, stored in Supabase config (not hardcoded).
  2. Replay protection = dedupe by `webhookId` (Supabase table or short-TTL cache) + reject events whose `timestamp` is more than 5 min in the past.
  3. Public-key rotation runbook = monitor GHL Slack/email for rotation notices; rotate before old key expires; alert if any webhook signature fails validation.

### G-W-3 — [P1] Custom-field type system is a fixed enum; PL fields must be mapped (PL-021)

- **Doc says:** `dataType` enum = `[TEXT, LARGE_TEXT, NUMERICAL, PHONE, MONETORY, CHECKBOX, SINGLE_OPTIONS, MULTIPLE_OPTIONS, DATE, TEXTBOX_LIST, FILE_UPLOAD, RADIO]`. (`apps/custom-fields.json`.)
- **Why it matters for PL:** Tech Plan §3 lists `league_status`, `cohort`, `attendance_flags`, etc. but never says how each maps to a GHL custom-field type. Mismatches force `LARGE_TEXT` + JSON parsing on read.
- **Proposed addition:** Add a small mapping table to Tech Plan §5.4: `league_status` → `SINGLE_OPTIONS`, `cohort` → `SINGLE_OPTIONS` (or `TEXT` if cardinality is open), `attendance_flags` → `MULTIPLE_OPTIONS`, phone → `PHONE`, etc.

### G-W-4 — [P1] AppInstall / AppUninstall payloads vary by install type (PL-021)

- **Doc says:** `AppInstall` arrives in two shapes — Location Level (carries `locationId`, `companyId`, `userId`) and Agency Level (carries `companyId` only). The note: "User ID and Company ID may be available when a new token is generated. In case of app installation via future locations, you may not get these fields." (`docs/webhook events/AppInstall.md` line 68.)
- **Why it matters for PL:** Single-location MVP is simple, but Phase 2 multi-venue requires per-location token storage and graceful handling of the agency-level payload shape.
- **Proposed addition:** PL-021 acceptance criteria: AppInstall + AppUninstall handlers exist, are subscribed, and write/revoke rows in `oauth_tokens` keyed by `location_id`.

### G-W-5 — [P1] Some scopes may require app-marketplace vetting (PL-021)

- **Doc says:** All MVP-target scopes (`contacts.*`, `custom-fields.*`, `conversations.*`, `workflows.readonly`, `users.readonly`) are listed in `Scopes.md` without an explicit app-review flag, but `Authorization.md` line 79 mentions per-app burst/daily limits — implying some form of app-vetting workflow exists.
- **Why it matters for PL:** A 1–2 week marketplace-review delay would push out launch.
- **Proposed addition:** §9 (Tech Stack / Dependencies): "Confirm with GHL support whether MVP scope set requires marketplace listing or app-review approval before install."

### G-W-6 — [P2] `ContactDndUpdate` and `ContactUpdate` can both fire for the same DND change — must dedupe (PL-021)

- **Doc says:** `ContactUpdate` carries a `dnd` boolean (`docs/webhook events/ContactUpdate.md`); `ContactDndUpdate` carries the full `dndSettings` payload. Both can fire on a single DND change.
- **Why it matters for PL:** Without dedupe, the bounce/unsub path will double-write to Supabase.
- **Proposed addition:** Tech Plan §5: "Treat `ContactDndUpdate` as authoritative for DND state. Ignore `dnd` field changes from `ContactUpdate`."

## Confirmations

- **Authorization-code OAuth flow** is correct in Tech-Plan:151. Token TTLs (1 day access / 1 year refresh-until-used) confirmed in `docs/oauth/Authorization.md` §OAuth FAQs.
- **Contacts + custom-fields surface is sufficient** for the player-data sync (Tech-Plan:140). Contacts schema includes `customFields` array; `apps/contacts.json` (19 paths) + `apps/custom-fields.json` (5 paths) cover create / update / list / delete.
- **MVP webhook subscription set is supported.** `ContactCreate`, `ContactUpdate`, `ContactDelete`, `ContactTagUpdate`, `ContactDndUpdate`, `InboundMessage`, `OutboundMessage`, `AppInstall`, `AppUninstall` are all documented event schemas. (`docs/webhook events/`.)
- **Official TypeScript SDK handles token refresh, signature verification, and AppInstall/Uninstall lifecycle** out of the box (`ghl-sdk-typescript-README.md` §Token Management lines 95–152, §Webhook Verification lines 162–188). **Recommend adopting the SDK** rather than hand-rolling HTTP — directly addresses C-W-1 + G-W-1 + G-W-2.
- **Workflow trigger surface exists** via `POST /contacts/{contactId}/workflow/{workflowId}` (note: lives under contacts API, not workflows API; see C-W-3).

---

# Supabase

Audit reference: `partner-docs/supabase/` (six named pages: `nextjs-tutorial.md`, `auth-google.md`, `auth-apple.md`, `auth-facebook.md`, `row-level-security.md`, `realtime-postgres-changes.md`, `rest-api.md`).

## Corrections

### C-S-1 — [P1] Plan is silent on `getClaims()` vs `getSession()` in server code (PL-005, PL-089)

- **Plan claim:** Tech-Plan §4C describes "Player signs up via Supabase Auth" but never specifies the `@supabase/ssr` client split or the explicit prohibition on `getSession()` server-side.
- **Reality:** `partner-docs/supabase/nextjs-tutorial.md` §Next.js proxy (middleware): "NEVER trust `supabase.auth.getSession()` inside server code; sessions are not guaranteed to be validated. Use `supabase.auth.getClaims()`."
- **Proposed change:** §4C add: "Server code (middleware, API routes, server components) calls `supabase.auth.getClaims()` for token validation, never `getSession()`. Client code uses `@supabase/ssr` `createBrowserClient`; server code uses `createServerClient` with the cookies adapter and a refresh-token middleware."

### C-S-2 — [P1] Plan is silent on `(select auth.uid())` RLS-performance pattern (PL-005)

- **Plan claim:** Tech-Plan §3 + diagrams/data-model.md §10 mention RLS but no perf pattern.
- **Reality:** `row-level-security.md §Performance` documents a 179ms → 9ms (~95%) speedup from wrapping `auth.uid()` in `(select auth.uid())`. Bare `auth.uid()` evaluates per-row; the wrapped form is cached as a subplan.
- **Proposed change:** §3 add an "RLS Policy Requirements" subsection mandating `(select auth.uid())`, `TO authenticated` (or `TO admin`), and indexes on every policy-referenced column (see G-S-4).

## Gaps

### G-S-1 — [P0] Apple Sign-In: 6-month `.p8` rotation + name-only-on-first-signin (PL-005, PL-008, PROPOSED PL-NEW: "Apple OAuth maintenance runbook")

- **Doc says:** `auth-apple.md §Critical maintenance`: web Apple OAuth requires regenerating the signing secret from the `.p8` key every 6 months. `§Apple identity-token caveat`: full name is included on first sign-in only — null on subsequent sign-ins. Browser-based secret-generation tool does not work in Safari.
- **Why it matters for PL:** Player Hub uses web-based Apple OAuth. Without a recurring rotation reminder, Apple sign-in breaks at month 6. Without a "first sign-in" name-capture branch in the auth callback, every Apple-authed player loses their full name.
- **Proposed addition:** Add to Risk-Mitigation Plan as a new operational task (or fold into PL-008): (a) recurring 6-month calendar reminder for `.p8` rotation in Supabase Auth settings; (b) auth-callback handler must read `user.name` on first Apple sign-in and persist via `supabase.auth.updateUser({ data: { full_name } })`; (c) ops note: do not regenerate the secret from Safari.

### G-S-2 — [P1] Facebook Sign-In: App Review (1–5 business days) + explicit `email` Use Case (PL-005)

- **Doc says:** `auth-facebook.md §Going live — App Review`: review takes 1–5 business days; `email` permission must be explicitly enabled under Use Cases > Authentication and Account Creation. Without it, Facebook returns no email and Supabase Auth fails.
- **Why it matters for PL:** If Facebook ships in MVP, App Review must complete before public launch. The `email` Use Case is a foot-gun: silent failure if not configured.
- **Proposed addition:** Risk-Mitigation Plan: "Submit Facebook App Review at least one week before public launch. Verify in Facebook dashboard → Use Cases → Authentication and Account Creation that both `public_profile` and `email` show 'Ready for testing.'"

### G-S-3 — [P1] Google Sign-In: FedCM for One-Tap + web-client-ID for native (PL-005)

- **Doc says:** `auth-google.md §Google Pre-Built Solutions`: Chrome's third-party-cookie phase-out requires `data-use_fedcm_for_prompt="true"` for One-Tap. `§Native iOS (Swift)`: pass the **web** client ID (not the iOS/Android client ID) to native SDKs.
- **Why it matters for PL:** Without FedCM, Google One-Tap on the Player Hub PWA will silently degrade for Chrome users as third-party cookies disappear.
- **Proposed addition:** Tech Plan §4C add a "Google One-Tap Configuration" note: set `data-use_fedcm_for_prompt='true'`. For Phase 2 native clients: web client ID, not Android/iOS client ID.

### G-S-4 — [P1] Every RLS-policy column needs an index (PL-002, PL-005)

- **Doc says:** Reading `row-level-security.md` together with `realtime-postgres-changes.md §Limitations` ("every change event is checked per subscribed user — 100 users → 100 auth reads per insert"): if RLS predicates do sequential scans, Realtime fan-out collapses.
- **Why it matters for PL:** At 100 concurrent players × M score writes per night, missing indexes on RLS-filtered columns are the difference between a working leaderboard and a stalled one. The Tech Plan lists tables but does not enumerate required indexes.
- **Proposed addition:** Tech Plan §3 (or `diagrams/data-model.md`) — explicit "RLS Indexes" list. At minimum: `scores.player_id`, `enrollments.player_id`, `group_members.player_id`, `standings.player_id`, plus any `league_id` / `season_id` / `location_id` columns referenced in policies.

### G-S-5 — [P0] Realtime: publication membership + DELETE non-filterability (PL-006, PL-050)

- **Doc says:** `realtime-postgres-changes.md §Quick start` — tables must be added to the `supabase_realtime` publication. `§Limitations` — "Delete events are not filterable" and "every change event is checked per subscribed user." If old values are needed on UPDATE/DELETE, set `replica identity = full`.
- **Why it matters for PL:** (a) If `mv_standings` (or whatever table is subscribed) is not in the publication, leaderboard goes silent. (b) If any flow performs `DELETE FROM scores`, every connected player receives the event regardless of cohort/league filters — fan-out at 100 players × N tabs.
- **Proposed addition:** Tech Plan §4H: explicitly include the subscribed table(s) in the `supabase_realtime` publication during setup; **never `DELETE` scores** — instead, set `score_status = 'disputed_overridden'` and let the standings trigger recompute. This avoids unfiltered DELETE fan-out.

### G-S-6 — [P1] `mv_standings` materialized-view + Realtime alignment (PL-006)

- **Doc says:** Realtime subscribes to publications, which subscribe to **tables**. Materialized-view subscription semantics are not clearly documented in the public Supabase docs.
- **Why it matters for PL:** If clients try to subscribe directly to `mv_standings` (a materialized view), Realtime may silently fail. Refresh strategy (trigger? schedule?) also undefined.
- **Proposed addition:** `diagrams/data-model.md` (PL-006): document that `mv_standings` is refreshed by a debounced trigger on `scores` INSERT/UPDATE; the `supabase_realtime` publication includes the underlying `scores` table; clients subscribe to score events and re-query `mv_standings` on change.

### G-S-7 — [P1] `fever_staging` upsert mechanism is undecided (PL-020)

- **Doc says:** Supabase docs have no dedicated page for `INSERT ... ON CONFLICT`. PostgREST exposes `.upsert()` via `supabase-js`; raw SQL via Postgres function is also valid.
- **Why it matters for PL:** Plan says "idempotency keys" but never picks the mechanism. Different choice → different error handling and transaction semantics.
- **Proposed addition:** §3 / §4B: pick raw SQL `INSERT ... ON CONFLICT (fever_transaction_id) DO UPDATE` inside a Postgres function (recommended for batch durability outside a request cycle). Document the function name and the conflict key.

### G-S-8 — [P1] RLS policies need explicit `TO authenticated` / `TO admin` clauses (PL-008)

- **Doc says:** `row-level-security.md §Authenticated vs unauthenticated roles`: use the `TO` clause.
- **Why it matters for PL:** Plan mentions "RLS + middleware + CI tests" (D2) but doesn't specify `TO` clauses. Admin tables should be `TO admin` (custom Postgres role) or guard with `auth.jwt()->'app_metadata'->>'role' = 'admin'`.
- **Proposed addition:** Update PL-008 D2 conditions: every player policy uses `TO authenticated`; every admin policy uses `TO admin` or a JWT app-metadata role check; CI test verifies a non-admin token cannot query admin tables and an unauthenticated request is rejected.

## Confirmations

- **SSR middleware pattern with token refresh** is the documented Supabase + Next.js model (`nextjs-tutorial.md §Next.js proxy (middleware)`). Aligns with PL-008 D2 defense-in-depth.
- **Player identity via Supabase Auth (Google/Apple/Facebook OAuth, PKCE)** is the documented pattern across all three `auth-*.md` files. Confirms PL-005 / PL-089 / Tech-Plan §4C.
- **Realtime requires explicit publication membership** — `realtime-postgres-changes.md §Quick start`. Confirms architecture-review-synthesis.md §5.2 Q1.
- **Multi-ticket invite-link with signed token** — confirmed via architecture-review-synthesis.md §5.2 Q6 + diagrams/data-model.md §9 (`invite_slots`).
- **Materialized view for standings (R1)** — diagrams/data-model.md §Key Design Decisions. Aligns with Realtime subscription design once G-S-6 is documented.
- **RLS as the identity filter** at the data layer — `row-level-security.md` patterns directly support PL-005 + diagrams/data-model.md §10.

---

# Session 25 — Propagation Hints

When Josh approves which deltas to apply, Session 25 should touch the following docs in this order:

| Item | Severity | Existing PL ID | Touches |
|---|---|---|---|
| C-F-1 (Phone not in Fever) | P0 | PL-007, PL-020 | `Technology-Plan.md` §4 R4 + §2 Data Flow + `Risk-Mitigation-Plan.md` R4 + `Fever-API-Integration-Reference.md` line 151 + scope-tracker (PL-007 scope text) |
| C-F-2 (Buyer vs Owner) | P1 | PL-020 | `Technology-Plan.md` §2 + §4C-2 |
| C-F-3 (no identity filters) | P2 | PL-020 | `Technology-Plan.md` §4B/§4C clarifying note |
| G-F-1 (async search) | P0 | PL-015 + PROPOSED PL-NEW | `Technology-Plan.md` §4B runbook + scope-tracker new item |
| G-F-2 (email nullable) | P0 | PL-020 | `Technology-Plan.md` §3 + §4 + admin-dashboard PL-080 |
| G-F-3 (no webhooks Q10) | P0 | PL-013 | `Technology-Plan.md` §10 Q10 + Fever contract checklist |
| G-F-4 (data-freshness lag) | P1 | PL-013 | Fever contract checklist |
| G-F-5 (no buyer/group flag) | P1 | PL-023 | `Technology-Plan.md` §4C-2 |
| G-F-6 (password grant) | P2 | PL-013 | `Technology-Plan.md` §4 + Fever contract checklist |
| C-W-1 (token rotation) | P1 | PL-021 + PROPOSED PL-NEW | `Technology-Plan.md` §1 + §2 + scope-tracker new "GHL OAuth token persistence" |
| C-W-2 (DND only event) | P1 | PL-021, PL-060 | `Technology-Plan.md` §1 (re-estimate to 1–1.5d) + §5 |
| C-W-3 (workflows read-only) | P2 | PL-021, PL-060 | `Technology-Plan.md` §4K |
| G-W-1 (locationId mandatory) | P0 | PL-021 + PROPOSED PL-NEW | `Technology-Plan.md` §1 + diagrams/data-model.md (new `oauth_tokens` / `locations` table) + PL-002 |
| G-W-2 (RSA webhook sig) | P0 | PL-008 | `Risk-Mitigation-Plan.md` D2 + scope-tracker PL-008 conditions |
| G-W-3 (custom-field types) | P1 | PL-021 | `Technology-Plan.md` §5.4 (new mapping table) |
| G-W-4 (AppInstall variants) | P1 | PL-021 | `Technology-Plan.md` §5 acceptance criteria |
| G-W-5 (scope app-review) | P1 | PL-021 | `Technology-Plan.md` §9 dependency |
| G-W-6 (DND dedupe) | P2 | PL-021 | `Technology-Plan.md` §5 |
| C-S-1 (`getClaims()` SSR) | P1 | PL-005, PL-089 | `Technology-Plan.md` §4C |
| C-S-2 (`(select auth.uid())`) | P1 | PL-005 | `Technology-Plan.md` §3 + diagrams/data-model.md §10 |
| G-S-1 (Apple .p8 + name) | P0 | PL-005, PL-008 + PROPOSED PL-NEW | `Risk-Mitigation-Plan.md` (new "Apple OAuth maintenance" subsection) + `Technology-Plan.md` §4C |
| G-S-2 (Facebook App Review) | P1 | PL-005 | `Risk-Mitigation-Plan.md` + `Technology-Plan.md` §4C |
| G-S-3 (Google FedCM) | P1 | PL-005 | `Technology-Plan.md` §4C |
| G-S-4 (RLS indexes) | P1 | PL-002, PL-005 | `Technology-Plan.md` §3 + diagrams/data-model.md |
| G-S-5 (Realtime + DELETE) | P0 | PL-006, PL-050 | `Technology-Plan.md` §4H + dispute-resolution flow in §4F |
| G-S-6 (mv_standings publication) | P1 | PL-006 | `diagrams/data-model.md` |
| G-S-7 (`fever_staging` upsert) | P1 | PL-020 | `Technology-Plan.md` §3 / §4B |
| G-S-8 (`TO authenticated`) | P1 | PL-008 | `Risk-Mitigation-Plan.md` D2 + scope-tracker PL-008 conditions |

**Suggested PROPOSED PL-NEW items to add to scope-tracker.xlsx:**
- "Fever async-search runbook" (G-F-1), likely folds into PL-015.
- "GHL OAuth token persistence" (C-W-1, G-W-1), likely folds into PL-021.
- "Apple OAuth maintenance runbook" (G-S-1), likely folds into PL-008.

---

## Audit verification

- [x] File exists at `01-planning/puttshack-mvp/partner-docs-audit.md`.
- [x] Three vendor sections, each with Corrections / Gaps / Confirmations.
- [x] Every Correction and Gap carries a P0 / P1 / P2 tag and an existing PL-XXX ID or "PROPOSED PL-NEW" placeholder.
- [x] Citations point to specific files (`partner-docs/...` for vendor docs, line-numbered references for plan docs).
- [x] No edits made to `Technology-Plan.md`, `Product-Summary.md`, `MVP-Screen-Scope.md`, or `Risk-Mitigation-Plan.md` this session.
- [ ] **Josh review** — read the delta list, decide which items get applied in Session 25.
