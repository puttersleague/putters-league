# Scaffold Plan

**Purpose:** the exact directory layout, dependencies, and commands Session 28 runs to produce a working Next.js + Supabase monorepo. No ambiguity. No "figure it out later."

## Target repo layout

```
putters-league/
├── .github/
│   └── workflows/
│       └── ci.yml                          # Session 29
├── 01-planning/                            # existing
├── 02-owner-meetings/                      # existing
├── 03-dev/                                 # existing (this directory)
├── apps/
│   └── hub/                                # Next.js 15 App Router, Player Hub
│       ├── app/
│       │   ├── (auth)/
│       │   │   ├── sign-in/page.tsx        # P1
│       │   │   └── register/page.tsx       # P3
│       │   ├── layout.tsx
│       │   └── page.tsx                    # P6 Hub Home (Session 28)
│       ├── components/
│       ├── lib/
│       │   └── supabase/
│       │       ├── client.ts               # createBrowserClient
│       │       ├── server.ts               # createServerClient + getClaims()
│       │       └── admin.ts                # service-role, server-only
│       ├── public/
│       ├── next.config.ts
│       ├── package.json
│       └── tsconfig.json
├── packages/
│   ├── db/                                 # generated Supabase types
│   │   ├── types.generated.ts
│   │   └── package.json
│   └── ui/                                 # shared components (later)
│       └── package.json
├── supabase/
│   ├── migrations/
│   │   └── 20260418000001_initial_schema.sql
│   └── config.toml
├── docs/                                   # existing
├── memory/                                 # existing
├── .env.local.example
├── .gitignore
├── package.json
├── pnpm-workspace.yaml
├── tsconfig.base.json
└── turbo.json
```

## Commands (run in order, from the repo root)

```bash
# 1. pnpm + Node baseline
corepack enable
corepack prepare pnpm@9 --activate

# 2. Monorepo plumbing
cat > pnpm-workspace.yaml <<'YAML'
packages:
  - "apps/*"
  - "packages/*"
YAML

cat > package.json <<'JSON'
{
  "name": "putters-league",
  "private": true,
  "version": "0.0.0",
  "packageManager": "pnpm@9",
  "scripts": {
    "dev": "turbo run dev",
    "build": "turbo run build",
    "lint": "turbo run lint",
    "typecheck": "turbo run typecheck",
    "db:types": "supabase gen types typescript --project-id $SUPABASE_PROJECT_REF --schema public > packages/db/types.generated.ts"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.5.0"
  }
}
JSON

# 3. Next.js app
pnpm create next-app@latest apps/hub \
  --typescript --app --tailwind --eslint \
  --src-dir=false --import-alias="@/*" --no-git

# 4. Supabase deps inside apps/hub
cd apps/hub
pnpm add @supabase/supabase-js @supabase/ssr
pnpm add -D @types/node
cd ../..

# 5. Shared packages
mkdir -p packages/db packages/ui
cat > packages/db/package.json <<'JSON'
{
  "name": "@putters-league/db",
  "version": "0.0.0",
  "private": true,
  "main": "./types.generated.ts",
  "types": "./types.generated.ts"
}
JSON

# 6. Generate DB types (requires SUPABASE_PROJECT_REF in env)
pnpm db:types

# 7. First commit
git add .
git commit -m "session 28: scaffold monorepo + apps/hub + packages/db"
git push
```

## Critical dependencies and why

| Package | Version | Why |
|---|---|---|
| `@supabase/supabase-js` | latest | Base client. |
| `@supabase/ssr` | latest | Next.js App Router SSR with cookie handling. Replaces deprecated `@supabase/auth-helpers-nextjs`. |
| `@gohighlevel/api-client` | latest | Official TypeScript SDK. Handles token refresh, RSA-SHA256 webhook signature verification, `AppInstall`/`AppUninstall` events. Risk-Mitigation-Plan G-W-2. |
| `stripe` | latest | Stripe server SDK. For tournament fees only. |
| `next` | 15 | App Router, Server Components, Route Handlers. |
| `react` | 19 | Matches Next.js 15 peer. |
| `tailwindcss` | 3 | Styling. DESIGN.md conventions. |
| `turbo` | 2 | Monorepo task runner. |
| `zod` | latest | Runtime schema validation for API routes and forms. |

Deferred: React Native + Expo are post-MVP. Do not install Expo yet.

## Supabase client helpers (Session 28 writes these)

Three files, three purposes:

1. `apps/hub/lib/supabase/client.ts`: `createBrowserClient<Database>(url, anonKey)`. For client components.
2. `apps/hub/lib/supabase/server.ts`: `createServerClient<Database>(url, anonKey, { cookies })` plus a `getClaims()` helper that reads the JWT from the cookie. For Server Components and Route Handlers.
3. `apps/hub/lib/supabase/admin.ts`: `createClient<Database>(url, serviceRoleKey)`. Import only from server code. Add an eslint rule `no-restricted-imports` that blocks this file from client components.

Rule: client code never sees the service role key. Ever. The build step rejects any import chain that pulls `admin.ts` into a Client Component.

## Environment variables

`.env.local.example` (checked in; `.env.local` is gitignored):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=          # server only
SUPABASE_PROJECT_REF=               # used by db:types

STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

GHL_CLIENT_ID=
GHL_CLIENT_SECRET=

FEVER_CLIENT_ID=
FEVER_CLIENT_SECRET=

APPLE_TEAM_ID=
APPLE_KEY_ID=
APPLE_PRIVATE_KEY=                  # contents of .p8 with \n newlines
```

## What Session 28 ships

1. This scaffold applied in full.
2. P1 Sign-In page (per `screens/P1-sign-in.md`) wired to Supabase auth for Google + Apple. Facebook button stubbed.
3. P3 Profile Registration page (per `screens/P3-profile-registration.md`) with phone required.
4. `lib/supabase/client.ts`, `server.ts`, `admin.ts` in place.
5. A `tsc --noEmit` build passing on CI (GitHub Actions job added in Session 29).

## What Session 28 explicitly does not ship

- Hub Home (P6), Check-In (P7), Score Entry (P8). Session 29.
- Admin dashboard. Session 30+.
- Fever polling Edge Function. Session 30+.
- GHL webhook handler. Session 31.
- Stripe Checkout for tournaments. Session 32+.
- React Native app. Post-MVP.
