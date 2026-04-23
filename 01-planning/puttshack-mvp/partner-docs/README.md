---
name: partner-docs
description: Offline archive of publicly available technical documentation for Puttshack MVP integration partners
fetched: 2026-04-18
---

# Partner Documentation Archive

Offline mirror of public technical documentation for the three external vendors that Puttshack MVP integrates with. See each vendor's folder `README.md` for file-by-file details.

| Vendor | Folder | Scope |
|---|---|---|
| Fever | [`fever/`](./fever/README.md) | Reporting API OpenAPI spec, AsyncAPI index, brand-partnership and affiliate marketing pages |
| WeLevel / GoHighLevel | [`welevel/`](./welevel/README.md) | Full mirror of GHL's official API v2 docs repo (128 files, 3MB): 37 OpenAPI 3.0 specs, OAuth markdown, 57 webhook event schemas. Plus GHL developer portal and official TypeScript SDK README. WeLevel is a GHL reseller with no API of its own. |
| Supabase | [`supabase/`](./supabase/README.md) | `llms-full.txt` canonical export plus 8 targeted pages (Auth social providers, RLS, Realtime, Next.js integration) |

**Last refreshed:** 2026-04-18

## When to re-fetch

Fever and GHL pages are small marketing/dev pages — re-fetch when the relationship with the vendor enters a new phase (contract signing, integration kickoff, scope change). Supabase's `llms-full.txt` is versioned with every docs change at Supabase; re-fetch before major implementation milestones.

## Known gaps

- Fever Reporting API ReDoc HTML renders via JavaScript and is not archivable via `WebFetch`. The underlying OpenAPI JSON is the source of truth and is archived.
- ~~Some GHL pages are SPA-rendered and returned empty via `WebFetch`.~~ **Resolved** — the upstream source (`github.com/GoHighLevel/highlevel-api-docs`) is now archived under `welevel/ghl-api-v2-docs/` and covers OAuth, scopes, authorization, webhook auth, plus 37 OpenAPI specs and 57 webhook event schemas.
- Partner-authenticated sources (`partners.feverup.com`, `feverpartners.zendesk.com`, GHL marketplace logged-in docs) are listed in each vendor's README and retrieved post-signing.

## Related internal docs (outside this archive)

- `../Fever-API-Integration-Reference.md` — internal analysis of Fever integration points
- `../../../docs/WeLevel-Dashboard-Reference.md` — internal analysis of WeLevel dashboard
- `../Technology-Plan.md` — canonical architecture plan referencing all three vendors
