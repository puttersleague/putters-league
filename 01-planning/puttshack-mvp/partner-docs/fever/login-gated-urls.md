---
source: multiple
fetched: 2026-04-18
purpose: URLs that require partner authentication and cannot be archived offline
---

# Login-Gated Fever URLs

These Fever resources require partner credentials and are not archivable as part of this mirror. Re-visit post-contract-signing when credentials are issued.

| URL | Auth Model | Expected Content |
|---|---|---|
| `https://partners.feverup.com/` | Partner login | FeverZone portal — sales reports CSV export (runbook fallback path), event management, group ticketing tools |
| `https://feverpartners.zendesk.com/` | Partner login (returns 403 unauthenticated) | Zendesk knowledge base: integration how-tos, API troubleshooting, contract/admin FAQ |

## Runbook note

The internal `Fever-API-Integration-Reference.md` (in the parent folder) names `partners.feverup.com` as the **runbook fallback** — manual CSV export if the Reporting API is unreachable. That workflow lives inside the portal; capture screenshots + export format during first partner-credentialed session.
