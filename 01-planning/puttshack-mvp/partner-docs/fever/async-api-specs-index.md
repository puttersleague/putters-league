---
source: https://async-api-specs.feverup.com/
fetched: 2026-04-18
purpose: Directory index of Fever's AsyncAPI specifications for internal microservices
---

# Fever AsyncAPI Specs Index

Directory listing of Fever's AsyncAPI specifications. Most endpoints point to **staging** environments (`*.staging.feverup.com`) and are not publicly reachable — evidence of Fever's event-driven architecture rather than usable integration surface.

## Specs

| Service | URL | Notes |
|---|---|---|
| `fever2` | `https://fever2-api-internal.staging.feverup.com/internal/async-api/` | Core event/session service |
| `social-follow` | (no link on listing) | — |
| `whitelabel-api` | `http://whitelabel-api-fever.staging.feverup.com/internal/async-api/` | White-label checkout surface |
| `cashless` | `http://b2b-cashless.staging.feverup.com/internal/async-api/` | Cashless payments |
| `b2b-iam` | `https://b2b-iam-api.staging.feverup.com/internal/async-api/` | Partner identity / auth |
| `partners` | `https://b2b-partners-api.staging.feverup.com/internal/async-api/` | Partner APIs (B2B portal) |
| `content-provider-tiqets` | `http://content-provider-tiqets.staging.feverup.com/internal/async-api/` | Tiqets content integration |
| `transactional-api` | `https://transactional-api.staging.feverup.com/internal/async-api/` | Transactional emails/messaging |

## Relevance to Puttshack MVP

Low-direct-value for MVP implementation. The `b2b-iam` and `partners` specs are the most plausibly relevant if Fever later exposes webhook delivery (current MVP architecture uses polling). Worth re-checking post-contract when partner credentials unlock staging.
