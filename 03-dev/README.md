# 03-dev: Putters League Development

**Status:** Kickoff. No code written yet. This directory holds the development-kickoff artifacts produced in Session 27 (2026-04-18). The actual repo scaffold, first commit, and deployed environments are pending and will land in Session 28.

## Why this directory exists

Sessions 1-26 were strategy and planning. Session 27 closed the remaining plan-level items (audit propagation, data-model updates, Risk-Mitigation gaps) and flipped the project into a build posture. This directory is the ground floor of that flip. It is intentionally thin: a first migration, an external-setup runbook, a scaffold plan, and specs for the first two screens. Everything else gets built incrementally in Session 28 and beyond.

## What's here

| File | What it is | Who needs it |
|---|---|---|
| `migrations/0001_initial_schema.sql` | First Supabase migration. Creates `players`, `oauth_tokens`, `fever_staging` + `upsert_fever_staging` function, `scores` + `score_status` enum + `supersedes` FK, `mv_standings` in `supabase_realtime` publication, RLS policies with `(select auth.uid())` + covering indexes. | Josh, to apply after Supabase project exists. |
| `runbook-external-setup.md` | Step-by-step for creating Supabase project, Vercel project, Stripe account, Apple `.p8` key, Google OAuth + FedCM, Facebook app + App Review submission. | Josh, to execute before Session 28. |
| `scaffold-plan.md` | Repo layout (`apps/hub` Next.js App Router, `packages/db` for generated types, `packages/ui` for shared components), `pnpm-workspace.yaml`, `turbo.json`, initial dependencies. | Session 28 kickoff. |
| `screens/P1-sign-in.md` | Sign-in screen spec. Google + Apple buttons, Facebook placeholder until App Review lands, email-link fallback. Maps to Product-Summary P1. | Session 28 build queue. |
| `screens/P3-profile-registration.md` | Profile registration screen spec. Phone required. Maps to Product-Summary P3. | Session 28 build queue. |

## Blocking items before Session 28

1. Supabase project created and linked. Runbook step A.
2. Apple `.p8` key generated and stored in password manager. Runbook step C.2.
3. Google OAuth client created, FedCM flag enabled. Runbook step C.1.
4. Facebook App Review submitted (Path A ships without Facebook until approval). Runbook step C.3.
5. Stripe account created in test mode. Runbook step D.
6. Vercel project created and linked to the repo. Runbook step B.

These are the gating items. Nothing blocks the first migration being applied, so the migration can land independently.

## What is deliberately not here

- **Full app scaffold.** Session 28 runs `pnpm create next-app` + installs. Doing it here without a live Supabase project is wasted motion.
- **CI/CD config.** GitHub Actions, Preview deployments, database migration pipeline. Session 29 at the earliest.
- **Mobile app.** React Native + Expo is post-MVP. Phase 0 confirmed the MVP is web-first through the Player Hub.
- **Fever polling worker.** The Supabase Edge Function for Fever polling ships in Session 30 or later, once Supabase project exists and Fever credentials are provisioned.

## Conventions

- Scope tracker canonical file: `01-planning/puttshack-mvp/scope-tracker.xlsx`. Update by PL-XXX ID first, then sync downstream docs.
- Identity key hierarchy: email (primary), phone (tier 2 tiebreaker), name + creation-timestamp (tier 3), admin merge (tier 4). See `diagrams/data-model.md`.
- No em dashes in any doc authored this session.
- RLS predicates wrap `auth.uid()` as `(select auth.uid())` for planner reuse. See migration `0001`.
- Every column referenced in an RLS predicate must have an index in the same migration.
- Score disputes are soft-status; never `DELETE FROM scores`. Realtime DELETE events cannot be filtered and fan out to every connected client.

## References

- `01-planning/puttshack-mvp/Technology-Plan.md`
- `01-planning/puttshack-mvp/Risk-Mitigation-Plan.md`
- `01-planning/puttshack-mvp/diagrams/data-model.md`
- `01-planning/puttshack-mvp/scope-tracker.xlsx`
