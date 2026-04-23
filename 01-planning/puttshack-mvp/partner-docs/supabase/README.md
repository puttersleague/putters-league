---
name: supabase-partner-docs
description: Index of archived Supabase docs most relevant to Puttshack MVP Player Hub stack
fetched: 2026-04-18
---

# Supabase Documentation

Offline archive of Supabase documentation scoped to the Puttshack MVP stack: Next.js (App Router) on Vercel + Supabase Postgres + Auth (Google/Apple/Facebook) + Realtime + RLS.

## Files

| File | Purpose | Source |
|---|---|---|
| `llms-full.txt` | Supabase's complete docs published as a flat LLM-readable export — the canonical offline reference, ~4.9 MB | `supabase.com/llms-full.txt` |
| `nextjs-tutorial.md` | End-to-end user-management tutorial for Next.js App Router + Supabase (Auth, SSR, RLS, Storage) | `supabase.com/docs/guides/getting-started/tutorials/with-nextjs` |
| `nextjs-quickstart.md` | Minimal Next.js + Supabase setup — `create-next-app -e with-supabase` path, env vars, first query | `supabase.com/docs/guides/getting-started/quickstarts/nextjs` |
| `auth-google.md` | Google OAuth configuration (web, iOS, Android, Chrome extension), scope setup, one-tap, Next.js callback route | `supabase.com/docs/guides/auth/social-login/auth-google` |
| `auth-apple.md` | Apple Sign-In configuration (OAuth + native), Team ID / Services ID / .p8 key flow, 6-month secret rotation | `supabase.com/docs/guides/auth/social-login/auth-apple` |
| `auth-facebook.md` | Facebook OAuth configuration, email permission setup, Use Cases, App Review flow | `supabase.com/docs/guides/auth/social-login/auth-facebook` |
| `row-level-security.md` | RLS policy authoring — SELECT/INSERT/UPDATE/DELETE patterns, `auth.uid()`, `auth.jwt()`, performance recommendations | `supabase.com/docs/guides/database/postgres/row-level-security` |
| `realtime-postgres-changes.md` | Realtime Postgres Changes — INSERT/UPDATE/DELETE subscriptions, filters, publication setup, replica identity | `supabase.com/docs/guides/realtime/postgres-changes` |
| `rest-api.md` | PostgREST-based Data REST API overview — auto-generated from schema, RLS-aware | `supabase.com/docs/guides/api` |

## Reading order for the MVP build

1. `nextjs-tutorial.md` — end-to-end mental model
2. `auth-google.md` / `auth-apple.md` / `auth-facebook.md` — three identity providers the Player Hub will support
3. `row-level-security.md` — role-gated admin/player policies
4. `realtime-postgres-changes.md` — live leaderboard subscription model
5. `rest-api.md` — data read/write surface for Next.js API routes
6. `llms-full.txt` — grep-able fallback for anything else (Storage, Edge Functions, upserts, etc.)

## Gap: `ON CONFLICT` / idempotent upserts

There's no dedicated page for Postgres `INSERT ... ON CONFLICT` patterns in Supabase's docs. The MVP `fever_staging` reconciliation job should reference Postgres official docs for upsert semantics; `rest-api.md` covers the Supabase REST layer's upsert helper but not raw SQL patterns. Search `llms-full.txt` for "upsert" if deeper coverage is needed.
