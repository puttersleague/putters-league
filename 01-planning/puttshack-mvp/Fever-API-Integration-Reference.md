# Fever API & Integration Reference -- Putters League

**Date:** April 10, 2026
**Status:** Research Complete -- Pending Partner Confirmation
**Author:** Josh Searcy

**Note (April 17, 2026):** This document was written April 10, before the Supabase architecture decision and before the architecture review. Two updates apply:

1. The integration method is Next.js API routes on Vercel writing to Supabase (not Apps Script + Sheets).
2. The architecture review confirmed Fever does not expose public webhooks, so the **MVP default is polling the Reporting API every 30-60 minutes** (OAuth 2.0, reconciled into a `fever_staging` table with idempotency keys). Webhook delivery (Q10) is a contract ask, not an MVP build assumption. CSV import via the admin page remains as a runbook fallback only. Identity resolution follows R4: phone primary, email secondary, admin manual-merge fallback.

---

## Purpose

This document catalogs everything publicly discoverable about Fever's partnership APIs, integration capabilities, and technical documentation. It is designed to:

1. Inform the Fever partnership negotiation with specific, evidence-backed questions
2. Validate the technical assumptions in the [Company Z Technology Plan](./Company-Z-Technology-Plan.md) (Sections 4, 4B, 8, 10)
3. Guide Phase 2 automation planning once the partnership is signed

All URLs were verified on April 10, 2026. Re-verify before the partner meeting.

---

## 1. Confirmed Public Integration Points

| # | Integration Point | URL | Access Level | Relevance to PL |
|---|---|---|---|---|
| 1 | Reporting API (ReDoc) | data-reporting-api.prod.feverup.com/v1/redoc | Partner (OAuth 2.0) | **MVP default**: 30-60 min polling with `fever_staging` reconciliation |
| 2 | FeverZone Partner Portal | partners.feverup.com | Partner login required | Runbook fallback: manual CSV export if API unreachable |
| 3 | AsyncAPI Specs Portal | async-api-specs.feverup.com | Public index; staging endpoints inaccessible | Evidence of event-driven architecture |
| 4 | Affiliate Program | business.feverup.com/affiliates | Public | Low priority; referral attribution |
| 5 | Business Platform | business.feverup.com | Marketing claims | Must validate "open API" claims |
| 6 | Fever Partners Zendesk | feverpartners.zendesk.com | Partner-authenticated | Post-signing documentation source |
| 7 | GitHub (Feverup org) | github.com/Feverup | Public | No relevant public repos |

### 1.1 Reporting API

**URL:** `https://data-reporting-api.prod.feverup.com/v1/redoc`

The Technology Plan (Section 1) describes this as "read-only, OAuth 2.0." The documentation is rendered via ReDoc (JavaScript-required), so the actual endpoint specs, field definitions, and authentication flow are not extractable without browser access or partner credentials.

**What we know:** The MVP calls this API from Next.js API routes (Vercel cron) every 30-60 minutes and reconciles results into a `fever_staging` table with idempotency keys; CSV import via the admin page is the runbook fallback.

**What we don't know:** Whether the API returns individual purchaser PII (name, email, phone) or only aggregate/anonymized sales data. This is the single most important technical question for the integration.

### 1.2 FeverZone Partner Portal

**URL:** `https://partners.feverup.com/`

The B2B dashboard where partners manage events, view sales, and download attendee data. In the post-April 10 architecture, manual CSV export from this portal is the runbook fallback (~15 min/week admin task) if the Reporting API polling loop is unreachable.

**What we know:** FeverZone provides sales monitoring, attendee list management, event editing, and capacity management. The Fever Partners Zendesk (`feverpartners.zendesk.com`) hosts a "FeverZone Guide" help center, but it requires authentication.

**What we don't know:** The exact fields in the CSV export (does it include phone numbers? partner pairing requests? custom fields?). The tech plan needs name, email, order ID, and payment status at minimum.

### 1.3 AsyncAPI Specs Portal

**URL:** `https://async-api-specs.feverup.com/`

This is the most technically interesting finding. Fever publishes an index of AsyncAPI specifications for eight internal services:

| Service | Staging Endpoint | Potential Relevance |
|---|---|---|
| **partners** | b2b-partners-api.staging.feverup.com | Direct partner integration events |
| **transactional-api** | transactional-api.staging.feverup.com | Purchase/payment event notifications |
| **b2b-iam** | b2b-iam-api.staging.feverup.com | Partner authentication/identity |
| **whitelabel-api** | whitelabel-api-fever.staging.feverup.com | White-label checkout embedding |
| **cashless** | b2b-cashless.staging.feverup.com | Cashless payment integration |
| **fever2** | fever2-api-internal.staging.feverup.com | Core platform events |
| **social-follow** | (not listed) | Social/follow features |
| **content-provider-tiqets** | content-provider-tiqets.staging.feverup.com | Third-party content provider model |

All staging endpoints returned ECONNREFUSED or 403 when tested. However, the existence of these specs is significant:

- AsyncAPI is a specification for event-driven APIs (analogous to OpenAPI for REST). The `partners` and `transactional-api` services suggest Fever has internal infrastructure for push-based notifications on partner events and purchases.
- Fever does not expose public webhooks for partner purchase events. The AsyncAPI specs suggest this capability exists internally but is not exposed to partners. Webhook delivery is a contract ask (see Q10) — the MVP does not depend on it.
- The `content-provider-tiqets` service confirms Fever integrates with Tiqets as a third-party content provider, establishing a pattern for partner-level API access.

### 1.4 Affiliate Program

**URL:** `https://business.feverup.com/affiliates/`

A separate program from brand partnerships. Commission-based, with deep link and banner integration options. Provides reporting on visitors, bookings, conversion rates, and earnings. Free to join; requires an operational website in the events/experiences sector.

**Relevance to PL:** Low for MVP. Could be useful for tracking attribution from puttersleague.com to Fever listings without requiring full API access. Not a substitute for the data integration Putters League needs.

### 1.5 Business Platform ("Open API" Claims)

**URL:** `https://business.feverup.com/`

Fever's marketing site describes the platform as supporting:
- "Open API for custom development and integration" (sports ticketing page)
- White-label ticket shops under partner's own domain
- Integrations with access control providers, payment gateways (Adyen, Square), distribution partners (OTAs, affiliates, resellers), and "CRM or ERP tools via open APIs"
- BI tool connectivity through the Reporting API

Third-party confirmation: TicketingHub (ticketinghub.com/integrations/fever-up) offers a Fever integration with a 2% integration fee, confirming that third-party API access exists and is commercially available.

**Relevance to PL:** The "open API" and "CRM/ERP integration" claims are directly relevant to Phase 2 automation but need validation. These marketing claims can be referenced in the partner conversation as evidence of capability.

### 1.6 Fever Partners Zendesk

**URL:** `https://feverpartners.zendesk.com/hc/en-us/categories/24485199728018-FeverZone-Guide`

Returns 403 for unauthenticated users. This is likely the primary technical documentation source for partners. Supports multi-language, 2FA, and SSO.

**Action item:** Request access to this help center at or before contract signing.

### 1.7 GitHub (Feverup Organization)

**URL:** `https://github.com/Feverup`

Public repositories are internal tooling only (dependency injection library, calendar UI component, SugarCRM wrapper, audio segmentation). No public API SDKs, client libraries, or documentation repos.

An unofficial reverse-engineered consumer API exists (github.com/offk0rs/feverup) covering consumer endpoints (search, events, coupons) with Facebook-based auth. This is irrelevant to B2B partner integration.

**Takeaway:** Fever does not publish partner API documentation publicly. Everything is behind partner agreements.

---

## 2. What Does NOT Exist Publicly

To prevent re-research, here is what was confirmed as unavailable:

- **No public developer portal.** `developers.feverup.com` does not resolve (connection refused).
- **No public API documentation** beyond the ReDoc page (which requires JavaScript/authentication to render).
- **No public SDK or client libraries** in any language.
- **No webhook documentation.** Despite AsyncAPI specs suggesting internal event-driven capabilities.
- **No OAuth flow documentation.** The Reporting API uses OAuth 2.0 per the tech plan, but the authorization server, scopes, and token exchange flow are undocumented publicly.
- **No public rate limit or SLA documentation.**
- **No public pricing or commission structure** for partnerships (separate from the affiliate program).

All technical integration details are behind partner agreements and the authenticated Zendesk help center.

---

## 3. Integration Roadmap Mapped to PL Phases

This aligns with the Technology Plan (Section 8: What Comes Next) and the scope tracker items PL-014 through PL-017.

| Phase | Integration | Method | Dependency | Scope Tracker |
|---|---|---|---|---|
| **MVP** | Reporting API polling (default) | OAuth 2.0 + Next.js API routes on Vercel cron, 30-60 min interval, reconciled into `fever_staging` with idempotency keys | API credentials from partner agreement; confirmation API returns individual PII (phone primary per R4) | PL-014 / PL-015 |
| **MVP (fallback)** | Manual CSV import | Admin page upload at play.puttersleague.com/admin; same reconciliation path into `fever_staging` | Runbook fallback only if API credentials are delayed or polling loop fails | PL-014 |
| **Post-MVP** | Event-driven push (contract ask) | Subscribe to purchase events via AsyncAPI `transactional-api` or `partners` service | Partner manager confirms webhook/event capability is available to partners — tracked on R5 revisit list | -- |
| **Phase 2** | White-label checkout | Embed Fever checkout widget on puttersleague.com | Partner manager confirmation; `whitelabel-api` access | PL-017 |
| **Phase 3** | CRM/ERP "open API" | Direct API integration beyond Reporting API | Full API documentation access from Zendesk or partner manager | -- |

> **Key assumption from the Technology Plan:** Fever's Reporting API provides sufficient customer data (phone, name, email) to populate the canonical Supabase record. Phone is the primary identity key (R4), email is secondary, and admin manual-merge is the fallback. If the API returns only partial identifiers, GHL registration becomes the primary capture point and the polling loop degrades to a de-duplicator rather than a data source.

---

## 4. Questions for the Fever Partner Manager

### Tier 1: Must Answer Before Signing

These map to the four critical questions in the Technology Plan (Section 4) and Q3/Q4 in the JS Input document.

| # | Question | Why It Matters | Reference |
|---|---|---|---|
| 1 | Can Putters League export full customer data (name, email, phone) from FeverZone on demand? | If Fever provides only anonymized or partial data, PL can't build a direct player relationship. | Tech Plan Q1 |
| 2 | Can Putters League contact Fever purchasers directly outside Fever's platform (email, SMS)? | If Fever prohibits direct outreach, PL's CRM and re-engagement workflows are legally constrained. | Tech Plan Q2 |
| 3 | What happens to customer data if PL terminates the Fever partnership? | PL must retain its customer list and purchase history after leaving Fever. | Tech Plan Q3 |
| 4 | Does Fever share or resell customer data to other partners or for its own marketing? | If Fever markets competing experiences to PL's players, the partnership leaks value. | Tech Plan Q4 |
| 5 | Can Fever's season pass product map to a 4-6 week league where one purchase covers all sessions? | This determines the ticketing format. Fallback: sell as flat-price single event and manage sessions outside Fever. | Scope Tracker PL-011 |
| 6 | How do partner-initiated refunds work? Can PL trigger refunds through FeverZone, or must customers go through Fever support? | Affects cancellation workflow and admin workload. | Scope Tracker PL-018 |

### Tier 2: Must Answer Before Phase 2 Build

| # | Question | Why It Matters |
|---|---|---|
| 7 | What fields does the Reporting API return? (name, email, phone, order ID, payment status, ticket type, purchase date, custom fields?) | Determines whether the API can replace CSV import or just supplement it. |
| 8 | What is the OAuth 2.0 credential provisioning process? (Client ID/secret? Authorization server? Scopes? Token lifetime?) | Required to build the Next.js polling job (PL-015) and back the cron-driven `fever_staging` reconciliation loop. |
| 9 | What are the Reporting API rate limits, pagination model, and data freshness lag? | Determines polling interval (currently planned at 30-60 min). |
| 10 | **Contract ask.** Does Fever support push notifications on purchase events (webhooks or event subscriptions) for this partner? | Fever does not expose public webhooks, so the MVP uses polling regardless. A webhook offer during negotiation is a cost-saver (replaces polling with near-real-time onboarding) but is not load-bearing for the build. Reference: Fever's AsyncAPI specs portal lists `transactional-api` and `partners` services. |
| 11 | Can PL embed a Fever white-label checkout widget on puttersleague.com? | The `whitelabel-api` AsyncAPI spec suggests this is technically possible. Would unify the purchase experience on PL's domain. |
| 12 | Can PL get access to the Fever Partners Zendesk help center at or before contract signing? | This appears to be the primary technical documentation source. Early access accelerates Phase 2 planning. |

### Tier 3: Long-Term Planning

| # | Question | Why It Matters |
|---|---|---|
| 13 | Is Fever investing in partner API capabilities? Any planned public developer portal? | Affects long-term architecture decisions. |
| 14 | Can PL create or update event listings programmatically (via API instead of FeverZone UI)? | Currently blocked: tech plan lists "no programmatic event creation" as a Fever limitation. Would reduce admin work for multi-location scaling. |
| 15 | What does the "open API for custom development" claim on business.feverup.com actually mean? Is there a general-purpose REST API beyond the Reporting API? | Clarifies whether Fever's integration surface is broader than what's documented. |
| 16 | How does the TicketingHub integration work technically? (REST API? Webhooks? Batch sync?) | TicketingHub confirms third-party API access is commercially available. Their integration model could serve as a reference for PL's own. |

---

## 5. Negotiation Leverage Points

**They have more API capability than they publicly document.** The AsyncAPI specs portal lists eight services with event-driven specifications. The TicketingHub integration confirms working third-party API access. PL is not asking for something that doesn't exist; PL is asking for access to capabilities other partners likely already use.

**Their own marketing supports the ask.** The business.feverup.com sports ticketing page explicitly claims "open API for custom development and integration" and "CRM or ERP tools via open APIs." If the partner manager says no API is available, this claim can be referenced directly.

**PL's format is high-LTV for Fever.** A recurring 4-6 week league drives repeat visits and higher customer lifetime value than one-off event tickets. Fever's marketplace benefits from content that brings users back weekly, not just once.

**PL has a credible exit strategy.** The Technology Plan documents a Stripe + GHL fallback if Fever restricts data access or changes terms. This reduces lock-in and strengthens PL's position on data ownership terms. The exit is estimated at 1-2 weeks (Tech Plan Section 4, Portability Scenarios).

---

## Sources

- [Fever Reporting API (ReDoc)](https://data-reporting-api.prod.feverup.com/v1/redoc)
- [Fever AsyncAPI Specs](https://async-api-specs.feverup.com/)
- [FeverZone Partner Portal](https://partners.feverup.com/)
- [Fever Partners Zendesk](https://feverpartners.zendesk.com/hc/en-us/categories/24485199728018-FeverZone-Guide)
- [Fever Business Platform](https://business.feverup.com/)
- [Fever Brand Partnerships](https://business.feverup.com/brand-partnerships/)
- [Fever Affiliate Program](https://business.feverup.com/affiliates/)
- [Fever Sports Ticketing](https://business.feverup.com/industries/sports-ticketing-software/)
- [Feverup GitHub Organization](https://github.com/Feverup)
- [TicketingHub Fever Integration](https://www.ticketinghub.com/integrations/fever-up)
