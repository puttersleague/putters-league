# WeLevel — Tech Integration Guide

**Purpose:** how PL's code talks to WeLevel (GHL / LeadConnector). Auth, env vars, webhooks, data flows.
**Status:** DRAFT (rev 2) — pending Josh review and Q4 smoke-test validation.
**Created:** 2026-04-22 (Session 35). Rev 2 slims to skinniest-MVP architecture (no Supabase, no Vercel middleware); backend-adapter pattern moved to Future Scope.

---

## 0. Answering review questions

**Q:** *How durable is Apps Script for this level of ingest and sync flow? What are the risks? How would they be mitigated?*

**A:** For PL's S1 volume (≤100 players × 4 weeks × low event rate) Apps Script is durable enough. The quotas are well above what we'll hit. The real risks are silent failures, not overload. Here is the honest risk table plus mitigations we'll wire in Session 43 when the sync code lands.

### Quotas — headroom vs S1 load

| Quota | Google free tier | S1 expected load | Headroom |
|---|---|---|---|
| Script runtime / day | 90 min consumer / 6 hr Workspace | ~5–10 min/day | 9× to 36× |
| URL fetch calls / day | 20,000 | ~200/day | 100× |
| URL fetch response size | 50 MB per call | <100 KB per call | 500× |
| Triggers per script | 20 | ~4 (onEdit, onFormSubmit, time-driven Fever, time-driven health-check) | 5× |
| Single-execution runtime | 6 min consumer / 30 min Workspace | ~15 sec typical | 24× to 120× |
| Properties service | ~500 KB | ~2 KB (GHL_* vars + dedupe cache) | 250× |

**Verdict:** no quota concerns at S1 volume. The risk of Apps Script is not "it will run out of X," it's "it will fail silently."

### Real risks (in priority order)

1. **Silent failure.** Apps Script traps exceptions into the Stackdriver log, not the Sheet or an email. Without explicit instrumentation, we find out about a broken sync only when a player complains.
2. **Trigger misconfiguration / re-deploy papercut.** Every change to code requires "New version" in the Web App deploy dialog. Editing code then not re-deploying → the old version keeps serving. This bit us in Session 33.
3. **Time-driven trigger drift.** Google schedules "every 30 min" as best-effort; actual fire times drift by a few minutes. Not a problem at our cadence but worth knowing.
4. **API rate-limit surprises.** WeLevel and Fever both rate-limit; a bad loop could burn quota fast.
5. **Concurrent write races.** Two triggers writing the same row at once is possible (onEdit + doPost); Apps Script doesn't serialize for us. Unlikely at our volume but a real tail risk.
6. **Script Properties exposure.** Anyone with edit access to the Apps Script project sees the PIT. Lock down project sharing to `puttersleagueadmin@gmail.com` only.

### Mitigations (wired in Session 43)

1. **Try/catch every entry point + email on failure.** Every exported function (`doPost`, time-driven handlers, `onEdit`) wraps its body in try/catch; the catch sends a one-line alert email to an internal address. Stack trace logged to a hidden `errors` tab with timestamp, function name, input hash.
2. **Daily health-check trigger.** A separate time-driven function runs every 24h, confirms the last Fever sync ran within the last 2 hours, and emails if not. Dead-man's switch.
3. **Structured logging tab.** `sync_log` tab with columns: `timestamp | function | input_hash | outcome | duration_ms`. Sampled writes (one per call) give us a forensic record.
4. **Idempotency keys.** Fever `order_id` is the dedupe key for `fever_raw`. WeLevel `contact.id + last_updated_at` is the dedupe key for `contacts` updates. Re-running a sync is safe.
5. **Rate-limit awareness.** Each external call wraps in a guard: on HTTP 429, wait the `Retry-After` header (or 5s default), retry once, then queue to a `sync_retry` tab. No tight retry loops.
6. **Lock service for race-critical writes.** `LockService.getScriptLock().tryLock(5000)` around any read-modify-write that involves Sheet state plus external calls. Long-held locks are logged.
7. **PIT rotation runbook.** When the PIT gets rotated (security incident, scope change), one function updates `PropertiesService` and one deploy step serves the new version. Documented in the integration runbook added to §10.
8. **Documented upgrade path.** When we outgrow Apps Script — whether via quota, complexity, or multi-contributor — the migration target is a Vercel Route Handler + Supabase (§3.4). The sync logic is written such that porting is a translation job, not a redesign.

### When Apps Script stops being durable

The threshold is whichever of these hits first:
- Multi-venue scale (2+ venues active): increases polling frequency + cross-venue data joins.
- A second technical contributor: sharing Apps Script is painful relative to a typed TypeScript codebase.
- Complex queries over scores: Sheets `QUERY()` formulas get unwieldy past a few hundred rows + joins.
- Real-time leaderboard requirement: Sheet gviz polling with `revalidate: 60` is the S1 ceiling.

None of those are S1 requirements. At S1 scope, Apps Script is the right tool.

---

## 0.1 Scope Framing

Season 1 integration is **WeLevel ⇄ Google Sheets directly**, via Apps Script. No Vercel middleware, no Supabase, no Next.js backend.

**Tagging below:**
- 🎯 **S1:** in scope for Season 1 skinniest-MVP
- 🔮 **Future:** documented for continuity; build when Hub + Supabase arrive

---

## 1. Auth: Private Integration Token (PIT) 🎯 S1

**Recommendation: use PIT for all PL admin scripts and Apps Script calls.**

- PIT = long-lived Bearer token scoped to one sub-account. One token, no refresh dance.
- OAuth 2.0 is overkill for S1 (single-operator, no delegated access).
- Generate from WeLevel dashboard: Settings → Integrations → Private Integrations → Create.
- **S1 scopes:**
  - `contacts.readonly`, `contacts.write`
  - `locations/customFields.readonly`, `locations/customFields.write`
  - `opportunities.readonly`, `opportunities.write`
  - `workflows.readonly`
  - `conversations.readonly` (for inbound context)

**🔮 Future:** evaluate full OAuth if PL adds external agents or partner integrations.

---

## 2. Env Vars 🎯 S1

Stored in two places depending on caller:

**Node scripts (`03-dev/scripts/ghl-admin/.env.local`):**
```
GHL_LOCATION_ID=QAn1gatCY9viCg3VGEwD
GHL_PIT_TOKEN=<secret>
GHL_API_VERSION=2021-07-28
GHL_API_BASE=https://services.leadconnectorhq.com
```

**Apps Script (Project Settings → Script Properties):**
```
GHL_LOCATION_ID=QAn1gatCY9viCg3VGEwD
GHL_PIT_TOKEN=<secret>
GHL_API_VERSION=2021-07-28
GHL_API_BASE=https://services.leadconnectorhq.com
```

Never hard-code the PIT in Sheet formulas or script source. Use `PropertiesService.getScriptProperties().getProperty('GHL_PIT_TOKEN')` in Apps Script.

---

## 3. S1 Integration Shape — Direct Apps Script ⇄ WeLevel 🎯

No middleware. Three data flows — one upstream ingest (Fever → Sheet), two sync flows (Sheets ⇄ WeLevel), all owned by Apps Script.

### 3.1 Upstream: Fever data landing — S1 and Future

Fever is the ticket-purchasing platform (contract pending). Fever holds the initial customer record — email, phone, name, order_id — from the moment someone buys a league pass. We need that data in the Sheet before Workflow A can welcome the player.

**Constraint learned from the Fever Reporting API** (`01-planning/puttshack-mvp/partner-docs/fever/reporting-api-openapi.json`): **Fever has no webhooks.** Data retrieval is an async-search pattern — `POST /reports/order-items/search` returns a `search_id`; you then poll `GET /reports/order-items/search/{search_id}` until it returns 200 with the data (202 while processing). OAuth 2.0 username/password grant. Rate limits are 200 req/min on non-auth paths. No CSV export endpoint is documented.

**Options evaluated:**

| Option | S1 fit | Future fit | Notes |
|---|---|---|---|
| Manual CSV import to Sheet | ⚠ — no CSV endpoint from Fever; requires a CSV manually exported per ingest | ✗ — too much ops toil | Fine as a one-off during onboarding |
| Apps Script time-driven trigger against Fever Reporting API | ✅ | — | Poll every 30 min; land rows in a `fever_raw` tab; identity-resolve to `contacts` |
| Fever → WeLevel (native integration) → Sheet | ✗ — no such integration documented | ✗ | Skip |
| Fever → Vercel Route Handler → Sheet | ✗ — reintroduces the middleware we explicitly removed | ✅ — natural path once Hub exists | Hub-era only |

**S1 recommendation:** Apps Script time-driven trigger, 30-minute cadence, calling the Fever async-search endpoints. Apps Script lands results in a `fever_raw` tab on the PL Sheet. A second Apps Script function runs identity resolution (email primary, phone secondary sanity check, prefer-oldest on dup) and merges rows into the `contacts` tab. `pushContactToGhl()` (§3.2 below) then picks up the delta and syncs to WeLevel.

**Future recommendation:** when Hub + Supabase arrive, move the poll to a Vercel Route Handler (or Supabase Edge Function) on the same cadence. Identity resolution happens at ingest into Supabase, with per-row provenance (`source = fever`, `source_id = <order_id>`). WeLevel stays downstream of Supabase — same downstream contract as today, different upstream.

**Cadence guidance:** Fever search-id results typically resolve within seconds to minutes. A 30-min ingest cadence gives a generous margin without burning rate limits. Tighten to 5-10 min if a venue-day demands near-real-time sync (rare).

### 3.2 Sheets → WeLevel (push)

**When a row changes in the Sheet** (new player, enrollment status change, night played, etc.), Apps Script pushes the change to WeLevel.

```
Sheet edit trigger (onEdit / onChange)
        │
        ▼
Apps Script handler
        │  reads row, detects what changed
        ▼
GHL API call (PIT Bearer)
  - POST /contacts/  (create new)
  - PUT  /contacts/{id}  (update fields)
  - POST /contacts/{id}/tags  (add/remove tags)
```

**Apps Script helper (conceptual):**

```js
function pushContactToGhl(rowValues) {
  const props = PropertiesService.getScriptProperties();
  const token = props.getProperty('GHL_PIT_TOKEN');
  const locationId = props.getProperty('GHL_LOCATION_ID');
  const apiVersion = props.getProperty('GHL_API_VERSION');
  const base = props.getProperty('GHL_API_BASE');

  const payload = {
    locationId,
    email: rowValues.email,
    phone: rowValues.phone,
    firstName: rowValues.first_name,
    lastName: rowValues.last_name,
    customFields: [
      { key: 'pl_source', value: rowValues.source },
      { key: 'pl_venue', value: rowValues.venue },
      { key: 'pl_enrollment_status', value: rowValues.status },
      // ...
    ],
    tags: rowValues.tags,
  };

  const res = UrlFetchApp.fetch(`${base}/contacts/`, {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: `Bearer ${token}`,
      Version: apiVersion,
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true,
  });
  // …handle response, dedupe on email conflict via search-then-update
}
```

### 3.3 WeLevel → Sheets (pull, via webhook)

**When WeLevel fires a webhook** (contact update, DND toggle, inbound message), it POSTs to an Apps Script Web App URL.

```
WeLevel webhook (configured in Settings → Integrations → Webhooks)
        │
        ▼
Apps Script Web App endpoint (doPost)
        │  verifies signature, checks replay
        ▼
Append/update row in Sheet
```

**Apps Script `doPost` sketch:**

```js
function doPost(e) {
  const payload = JSON.parse(e.postData.contents);

  // TODO: verify GHL webhook signature (see §5)
  // TODO: dedupe on payload.webhookId

  const sheet = SpreadsheetApp.openById(PL_SHEET_ID).getSheetByName('Contacts');

  switch (payload.type) {
    case 'ContactCreate':
    case 'ContactUpdate':
      upsertContactRow(sheet, payload);
      break;
    case 'ContactDndUpdate':
      markDnd(sheet, payload);
      break;
    case 'InboundMessage':
      logMessage(payload);
      break;
  }

  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}
```

Apps Script deployment pattern (already proven in Session 33 for score entry) applies here: deploy as Web App, "Anyone" execution access, capture the `/exec` URL, register as webhook in WeLevel.

### 3.4 🔮 Future: Hub-era architecture

When Player Hub + Supabase arrive, the shape changes to:

```
Fever → Vercel Route Handler (scheduled) → Supabase
WeLevel → Vercel Route Handler → Supabase
Supabase → Vercel Route Handler → WeLevel (for syncs back)
```

Full end-to-end flow (Fever purchase → leaderboard render) is documented in `docs/Data-Flow-S1.md` — single-page pipe diagram + step list. Same file contains §2 "Effort comparison — S1 scope only" answering the Sheets + Apps Script vs Supabase + Route Handler effort question.

A `BackendAdapter` interface cleanly abstracts Sheets-vs-Supabase (see rev 1 of this doc for the interface sketch). For S1, not needed.

---

## 4. Webhook Subscriptions 🎯 S1

Subscribe to 6 of GHL's 57 webhook events. Point them all at the Apps Script Web App URL.

| Event | Why | Apps Script action |
|---|---|---|
| `ContactCreate` | New contact (from any source) | Upsert into Sheet |
| `ContactUpdate` | Custom field or core field changed | Update Sheet row if relevant field changed |
| `ContactDndUpdate` | Bounce / unsubscribe | Mark in Sheet; respect in next push |
| `ContactTagUpdate` | Tag added/removed | Mirror tag changes in Sheet |
| `OpportunityStageUpdate` | Pipeline stage moved | Optional logging |
| `InboundMessage` | Inbound SMS/email/DM | Log for response-time metrics |

**Defer / skip:** `AppointmentCreate/Update/Delete`, `InvoicePaid`, `OrderCreate`, `AppInstall/Uninstall`, `Note*`, `Association*`, `ObjectSchema*`, `CampaignStatusUpdate`, `LCEmailStats`, `LocationCreate/Update`, `ConversationUnreadWebhook`. No S1 value.

### 4.1 Webhook endpoint URL 🎯 S1

Target: an Apps Script Web App `/exec` URL, e.g.:

```
https://script.google.com/macros/s/AKfycb.../exec
```

One Web App can route all 6 events (dispatch on `payload.type` inside `doPost`).

**🔮 Future:** when Hub ships, webhook endpoint flips to `https://play.puttersleague.com/api/webhooks/ghl` (Next.js Route Handler, official `@gohighlevel/api-client` SDK for signature verification). No change to WeLevel config except URL swap.

---

## 5. Webhook Security 🎯 S1

Every inbound webhook must be verified. Three defenses:

1. **Signature check** — GHL signs payloads with RSA-SHA256. Apps Script reads the header, verifies against GHL's public key.
   - Reference: `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/docs/WebhookAuthentication.md` (confirm header name and key source before first deploy)
2. **Replay protection** — GHL includes `webhookId` + `timestamp`. Reject anything older than 5 minutes or already processed. Keep a small dedupe table (a hidden Sheet tab or Script Properties cache with TTL).
3. **Shared secret** — append a `?secret=...` query param to the Web App URL known only to Apps Script. Low-security but blocks casual probing. Already proven in Session 33 for score POST.

---

## 6. Tool-Split Table 🎯 S1

Match the task to the tool.

| Task type | Tool | Why |
|---|---|---|
| One-off admin config (fields, tags, pipeline) | Claude Code + raw-fetch script (`03-dev/scripts/ghl-admin/`) | Repeatable, diff-able; no SDK install |
| Ongoing Sheets ⇄ WeLevel sync | Apps Script | Lives with the Sheet; no extra hosting |
| Bulk contact import (Fever CSV → Sheet → WeLevel) | Apps Script or one-off Claude Code script | Either works; whichever is faster in context |
| Daily ops (reply, schedule post, notes) | WeLevel UI + LeadConnector mobile + Cowork (if active) | Human-in-loop |
| Funnel / workflow authoring | WeLevel UI | Visual-native; API is read-only for workflows |
| AI-agent config (KB upload, voice training) | WeLevel UI | Native |
| Content prep for AI KB | Claude Code | Draft FAQ text, export to WeLevel |
| Ad-hoc "what's in the CRM?" | Claude Code + raw-fetch one-liner | Faster than clicking |
| Platform how-to | WeLevel built-in GPT | Platform-specific answers |

---

## 7. Marketplace Apps Audit (one-pass, ruthless) 🎯 S1

1,282 apps. Evaluated 6. Skipping the rest unless a specific need arises.

| App | Verdict | Why |
|---|---|---|
| Stripe | Already native in GHL Payments | Auto-connects |
| Zapier | Skip for S1 | Apps Script covers the sync; adding Zapier adds a hop + a cost |
| Make (Integromat) | Skip | Same reason |
| CloseBot | Skip | We're configuring our own Voice AI |
| Kixie PowerCall & SMS | Skip | WeLevel native phone covers it |
| Canva | Skip | No GHL-Canva integration value for PL |
| Zoom for Workflows | Skip | No video ops planned |

Re-audit post-pilot if marketing automation expands.

---

## 8. Decision Log

| Decision | Choice | Rationale |
|---|---|---|
| Auth path | Private Integration Token | Single-operator simplicity |
| S1 integration pattern | Apps Script ⇄ WeLevel direct | No Vercel middleware needed for skinniest-MVP |
| ~~Backend adapter interface~~ | 🔮 Deferred to Hub era | Adds abstraction without S1 benefit |
| SDK vs. raw fetch | Raw fetch for admin scripts; Apps Script `UrlFetchApp` for the sync; 🔮 `@gohighlevel/api-client` when Hub arrives | Minimal install friction for S1 |
| Custom MCP for GHL | No — deferred | SDK + raw fetch are sufficient |
| Webhook subscriptions | 6 events | Smallest set covering contact state-change sync |
| Webhook receiver | 🎯 Apps Script Web App → 🔮 Next.js Route Handler when Hub ships | Matches current POC deployment pattern |

---

## 9. Verification 🎯 S1

- [ ] `.env.local` configured with valid PIT and location ID
- [ ] `node --env-file=.env.local 03-dev/scripts/ghl-admin/ghl-smoke-test.mjs` returns 44 contacts
- [ ] Apps Script has `GHL_*` Script Properties set
- [ ] Test Apps Script function pushes a test contact to WeLevel via PIT (verify appears in Contacts)
- [ ] Webhook endpoint registered in WeLevel UI (Settings → Integrations → Webhooks) pointed at Apps Script `/exec` URL
- [ ] Signature verification passes on a test `ContactCreate` webhook
- [ ] Replay dedupe works on a replayed payload (returns 200 but no-ops)
- [ ] Sheet row appends / updates when a test `ContactCreate` arrives

---

## 10. Open Items 🎯 S1

1. **A2P 10DLC status** — if SMS blocked, skip SMS testing until resolved (Phase 0).
2. **Apps Script Sheet ID for Contacts sheet** — currently POC uses `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8` for scores. Decide: add a Contacts tab to that Sheet, or a separate Sheet for CRM sync. Recommendation: separate Sheet owned by `puttersleagueadmin@gmail.com`.
3. **Signature verification** — confirm exact RSA-SHA256 header name + public key source in `WebhookAuthentication.md` before first deploy.
4. **Apps Script deployment slot** — every re-deploy requires "New version" to serve fresh code (Session 33 papercut). Document this in the integration runbook.

---

## Appendix A — Reference Paths

- Webhook payload schemas: `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/docs/webhook events/`
- OAuth / PIT docs: `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/oauth.json` + `docs/` markdown siblings
- Contacts API: `01-planning/.../apps/contacts.json`
- Custom fields endpoint: `01-planning/.../apps/locations.json` (paths `/locations/{id}/customFields`)
- Smoke-test script: `03-dev/scripts/ghl-admin/ghl-smoke-test.mjs`
- Setup spec (what gets built in WeLevel): `marketing/WeLevel-PL-Setup-Spec.md`
- Dashboard audit (what exists today): `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`
- Infrastructure overview: `docs/Infrastructure-Overview.md`
- POC Apps Script: `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs`
