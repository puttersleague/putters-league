---
name: fever-partner-docs
description: Index of archived Fever public technical and marketing docs
fetched: 2026-04-18
---

# Fever Partner Documentation

Mirror of publicly available Fever technical and partner-marketing documentation. Fever is the ticketing/marketplace layer for Puttshack MVP season-pass sales.

## Files

| File | Purpose | Source |
|---|---|---|
| `reporting-api-openapi.json` | OpenAPI 3.0 spec for the Fever Reporting API (plans, sessions, FeverZone sales, order items) — this is the authoritative integration contract for the MVP 30–60 min polling job | `data-reporting-api.prod.feverup.com/v1/openapi.json` |
| `async-api-specs-index.md` | Directory listing of Fever's AsyncAPI specs for internal microservices (fever2, b2b-iam, partners, transactional-api, etc.); staging endpoints mostly not publicly reachable | `async-api-specs.feverup.com/` |
| `brand-partnerships.md` | Sponsorships / Secret Media Network / custom brand experiences marketing overview | `business.feverup.com/brand-partnerships/` |
| `affiliates.md` | Fever Affiliate Program overview — application flow, supported partner types, FAQ | `business.feverup.com/affiliates` |
| `login-gated-urls.md` | URLs that require partner credentials and are not archivable (FeverZone portal, Zendesk KB) | — |

## Login-gated / not fetchable

- `partners.feverup.com` — FeverZone partner portal (login required)
- `feverpartners.zendesk.com` — Fever Partners help center (403 without auth)
- `data-reporting-api.prod.feverup.com/v1/redoc` — JS-rendered; use the `.json` in this folder instead

## Primary references for builders

For the MVP polling job, the only file in this folder that matters for code is `reporting-api-openapi.json`. The marketing pages are useful for partnership framing and affiliate-program negotiation but do not drive implementation.
