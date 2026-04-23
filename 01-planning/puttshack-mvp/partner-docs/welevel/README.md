---
name: welevel-partner-docs
description: Index of archived WeLevel / GoHighLevel developer documentation
fetched: 2026-04-18
---

# WeLevel / GoHighLevel Documentation

## The WeLevel ↔ GHL relationship (read first)

**WeLevel (welevel.net) is a white-label reseller of GoHighLevel (GHL).** The substantive technical documentation — API 2.0 (OAuth), webhooks, schemas — lives under GHL's domains, not welevel.net. Every integration decision for the Puttshack MVP CRM/website stack targets GHL endpoints, not WeLevel endpoints (WeLevel has none of its own).

When code references "WeLevel" it is almost always pointing at GHL underneath.

## Files at this level

| File | Purpose | Source |
|---|---|---|
| `welevel-landing.md` | WeLevel marketing landing page (stub — page is JS-rendered) | `welevel.net/` |
| `ghl-developers-index.md` | GHL developer portal landing — links to API 2.0, API 1.0, Slack community, support | `developers.gohighlevel.com/` |
| `ghl-sdk-typescript-README.md` | Official HighLevel TypeScript/JavaScript SDK README — install, auth, error handling, token refresh | `github.com/GoHighLevel/highlevel-api-sdk` |
| `ghl-oauth-demo-README.md` | Pointer to GHL's OAuth authentication flow demo (Loom video + sample repo) | `github.com/GoHighLevel/oauth-demo` |
| `ghl-api-v2-docs/` | **Full mirror** of GHL's official API v2 documentation repo — OAuth markdown docs, 37 per-API OpenAPI 3.0 JSON specs, 57 webhook event schemas, shared schemas | `github.com/GoHighLevel/highlevel-api-docs` |

## `ghl-api-v2-docs/` — the canonical archive

Mirror of `github.com/GoHighLevel/highlevel-api-docs` (128 files, 3.0MB, CC0-1.0 licensed). This is the upstream source that Stoplight renders at `highlevel.stoplight.io`.

### Structure

```
ghl-api-v2-docs/
├── README.md
├── toc.json                    # canonical table of contents
├── package.json
├── LICENSE                     # CC0-1.0
├── apps/                       # 37 OpenAPI 3.0 JSON specs, one per API
├── common/
│   └── common-schemas.json     # shared schemas referenced across specs
├── docs/
│   ├── oauth/                  # OAuth markdown (Overview, Scopes, Authorization, Billing, ExternalAuthentication, WebhookAuthentication, Faqs)
│   ├── webhook events/         # 57 webhook event payload schemas in markdown
│   ├── country list/           # Country codes reference
│   └── marketplace modules/    # Shared secret / customJS / custom pages, CustomJs wrapper functions
├── models/                     # Shared data model schemas
└── assets/                     # Images
```

### Key OpenAPI specs under `apps/`

Sized and purpose-tagged for the Puttshack MVP. All are OpenAPI 3.0 JSON and parse cleanly.

| Spec | Paths | Relevance |
|---|---|---|
| `oauth.json` | 3 | **Critical** — OAuth 2.0 authorize / token / refresh |
| `contacts.json` | 19 | **Critical** — primary CRM sync surface (players → GHL contacts) |
| `custom-fields.json` | 5 | **Critical** — league membership, cohort, attendance flags as contact custom fields |
| `conversations.json` | 17 | SMS/email threading with players |
| `workflows.json` | 1 | Trigger GHL workflows (automated email/SMS sequences) |
| `locations.json` | 16 | GHL sub-account (per-venue) model |
| `users.json`, `companies.json`, `businesses.json` | varies | Account + organizational hierarchy |
| `emails.json`, `email-isv.json` | varies | Transactional + marketing email |
| `forms.json`, `links.json`, `surveys.json` | varies | Inbound data capture |
| `calendars.json`, `campaigns.json`, `opportunities.json`, `invoices.json`, `payments.json`, `products.json`, `store.json` | varies | Lower priority for MVP |
| `marketplace.json`, `snapshots.json`, `saas-api.json`, `social-media-posting.json`, `funnels.json`, `blogs.json`, `courses.json`, `medias.json`, `custom-menus.json`, `objects.json`, `associations.json`, `phone-system.json`, `voice-ai.json`, `proposals.json`, `agencies.json` | varies | Future / unused for MVP |

### OAuth markdown (`docs/oauth/`)

The page that `WebFetch` couldn't render — **now fully captured**:

- `Overview.md` — OAuth 2.0 flow overview
- `Authorization.md` — authorize + token exchange endpoints
- `Scopes.md` (+ `ScopesOld.md`) — full scope list for API 2.0
- `Billing.md` — external billing integration
- `ExternalAuthentication.md` — third-party auth federation
- `WebhookAuthentication.md` — webhook signature verification
- `Faqs.md` — OAuth edge cases

### Webhook events (`docs/webhook events/`)

57 event schemas. For Puttshack MVP the likely subscribers are: `ContactCreate`, `ContactUpdate`, `ContactDelete`, `ContactTagUpdate`, `ContactDndUpdate`, `InboundMessage`, `OutboundMessage`, `AppInstall`, `AppUninstall`.

## Reading order for the MVP build

1. `ghl-api-v2-docs/docs/oauth/Overview.md` → `Authorization.md` → `Scopes.md` — set up the OAuth dance
2. `ghl-api-v2-docs/apps/oauth.json` — the endpoint contract for token exchange
3. `ghl-sdk-typescript-README.md` — install the official SDK (handles token refresh for you)
4. `ghl-api-v2-docs/apps/contacts.json` + `apps/custom-fields.json` — player-sync schema
5. `ghl-api-v2-docs/docs/webhook events/ContactUpdate.md` (and peers) + `docs/oauth/WebhookAuthentication.md` — webhook handling
6. `ghl-api-v2-docs/apps/workflows.json` — wire automated email/SMS sequences

## Gaps resolved since 2026-04-18 initial mirror

The JS-rendered `marketplace.gohighlevel.com/docs/oauth/Overview` and `highlevel.stoplight.io/docs/integrations/` stubs have been superseded — their upstream source (this repo) is now fully archived locally. Both stub files have been removed.

## Still not archived

- `help.gohighlevel.com` support articles (non-API, user-facing help)
- `marketplace.gohighlevel.com` logged-in app marketplace listings
- `ideas.gohighlevel.com` feature requests
- Postman workspace (if one exists publicly — not located)
