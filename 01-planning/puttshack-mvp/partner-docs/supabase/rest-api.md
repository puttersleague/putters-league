---
source: https://supabase.com/docs/guides/api
fetched: 2026-04-18
purpose: Supabase auto-generated REST API overview (PostgREST-based)
---

# Data REST API

Auto-generating data REST API.

Supabase auto-generates a REST API directly from your database schema, exposing CRUD over your Postgres data via a browser-reachable URL. Used directly (two-tier) or with your own API server (three-tier).

## Features

Built on [PostgREST](https://postgrest.org/). Thin API layer on top of Postgres at:

```
https://<project_ref>.supabase.co/rest/v1/
```

Reflected from the database schema:

- **Instant and auto-generated** — schema changes are immediately accessible
- **Self-documenting** — Supabase generates docs in the Dashboard
- **Secure** — works with Row Level Security; behind an API gateway with key-auth
- **Fast** — >300% faster than Firebase on basic reads; thin layer on top of Postgres
- **Scalable** — thousands of simultaneous requests; Serverless-friendly

Retains Postgres capability:
- CRUD
- Arbitrarily deep relationships across tables/views; functions returning table types nest related tables/views
- Views, Materialized Views, Foreign Tables
- Postgres Functions
- User-defined computed columns and relationships
- Postgres security model — RLS, Roles, Grants

Resolves every request to a single SQL statement — fast response times, high throughput.

## Reference

- PostgREST docs: `postgrest.org`
- Source: `github.com/PostgREST/postgrest`

## API URL and keys

Find in Dashboard → Project Settings → API Keys: `/dashboard/project/_/settings/api-keys`.
