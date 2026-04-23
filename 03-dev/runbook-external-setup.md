# External Setup Runbook

**Purpose:** walk Josh through every external-account action required before Session 28 can write code that runs.

**Time estimate:** 90-120 minutes across Supabase, Vercel, Stripe, and three auth providers. Facebook App Review is asynchronous; launch that first so it processes in parallel.

## Order of operations

1. **Facebook App Review** first (async, 1-5 business days). Step C.3.
2. **Apple `.p8` key** second (requires Apple Developer account). Step C.2.
3. **Supabase project** third. Step A.
4. **Google OAuth + FedCM** fourth. Step C.1.
5. **Vercel project** fifth. Step B.
6. **Stripe test mode** last. Step D.

Everything after Facebook is synchronous. Everything can be done in one sitting except Facebook, which is why it leads.

---

## A. Supabase project

**Goal:** a production-tier Supabase project with migration `0001` applied and a connected CLI.

1. Go to https://supabase.com/dashboard and create a new project.
   - Name: `putters-league-prod` (do not append environment suffixes; separate projects for staging when needed).
   - Region: `us-east-1` (closest to Puttshack Chicago; revisit when venue 2 adds a second region).
   - Database password: generate with 1Password, store as "Putters League / Supabase DB password".
   - Plan: Free tier for now. Upgrade to Pro before first production league night.
2. Capture these values into 1Password under "Putters League / Supabase":
   - Project URL (`https://<ref>.supabase.co`)
   - Anon key (public)
   - Service role key (secret; never ship to client)
   - Project ref (`<ref>`)
3. Install Supabase CLI locally:
   ```
   brew install supabase/tap/supabase
   supabase --version    # sanity check
   ```
4. In the repo root, link the project:
   ```
   supabase init
   supabase link --project-ref <ref>
   ```
5. Copy `03-dev/migrations/0001_initial_schema.sql` into `supabase/migrations/` using the Supabase CLI timestamp naming convention:
   ```
   mkdir -p supabase/migrations
   cp 03-dev/migrations/0001_initial_schema.sql \
      supabase/migrations/20260418000001_initial_schema.sql
   ```
6. Apply the migration to the remote project:
   ```
   supabase db push
   ```
7. Verify in the Supabase dashboard: Table Editor should show `players`, `oauth_tokens`, `webhook_replays`, `fever_staging`, `leagues`, `seasons`, `league_nights`, `scores`. Database → Publications should show `mv_standings` in `supabase_realtime`.

---

## B. Vercel project

**Goal:** a Vercel project linked to the GitHub repo with Preview and Production deployments wired up.

1. Create the GitHub repo if it does not exist: `puttersleague/putters-league` (private).
2. Push the current planning docs:
   ```
   cd ~/Documents/Work/projects/putters-league
   git init
   git add .
   git commit -m "session 27: planning docs + migration 0001"
   git branch -M main
   git remote add origin git@github.com:puttersleague/putters-league.git
   git push -u origin main
   ```
3. Go to https://vercel.com/new and import the repo.
   - Framework preset: Next.js (Vercel auto-detects after `apps/hub` lands).
   - Root directory: leave default. Will adjust to `apps/hub` when the monorepo lands in Session 28.
4. Environment variables (add to Production + Preview + Development):
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (Production only; not Preview)
   - `STRIPE_SECRET_KEY` (test key until launch)
   - `STRIPE_WEBHOOK_SECRET`
   - `GHL_CLIENT_ID`
   - `GHL_CLIENT_SECRET`
   - `APPLE_TEAM_ID`
   - `APPLE_KEY_ID`
   - `APPLE_PRIVATE_KEY` (contents of the `.p8` file, with `\n` newlines)
   - `FEVER_CLIENT_ID`
   - `FEVER_CLIENT_SECRET`
5. Domain: set up `play.puttersleague.com` pointing at the Vercel production deployment. DNS via the registrar (confirm which registrar holds `puttersleague.com`).

---

## C. Auth providers

### C.1. Google (Sign-In + FedCM)

1. Go to https://console.cloud.google.com and create a project `putters-league`.
2. APIs & Services → OAuth consent screen:
   - User type: External.
   - App name: Putters League.
   - User support email: josh@puttersleague.com (or personal fallback).
   - Logo: upload the PL logo at 120x120 png.
   - Authorized domains: `puttersleague.com` and `supabase.co`.
3. APIs & Services → Credentials → Create OAuth 2.0 Client ID:
   - Application type: Web application.
   - Authorized JavaScript origins: `https://play.puttersleague.com`, `http://localhost:3000`.
   - Authorized redirect URIs: `https://<supabase-ref>.supabase.co/auth/v1/callback`.
4. Enable FedCM: https://console.cloud.google.com/apis/library → search "FedCM" → enable the API. Then in the OAuth client config, flip "Enable FedCM" to on.
5. Copy client ID and client secret into 1Password and into the Supabase dashboard at Authentication → Providers → Google.

### C.2. Apple (Sign-In, `.p8` key)

1. Sign in to https://developer.apple.com with the Puttsters League Apple Developer account ($99/year; confirm active).
2. Certificates, Identifiers & Profiles → Identifiers → create an App ID `com.puttersleague.hub` with "Sign In with Apple" capability enabled.
3. Create a Services ID `com.puttersleague.hub.signin` (used as the client ID for web Sign In with Apple).
   - Domains and Subdomains: `play.puttersleague.com`.
   - Return URLs: `https://<supabase-ref>.supabase.co/auth/v1/callback`.
4. Keys → create a new key "Putters League Sign In with Apple":
   - Check "Sign In with Apple".
   - Configure → primary App ID: `com.puttersleague.hub`.
   - Download the `.p8` file **immediately**. Apple only lets you download once.
   - Capture Key ID and Team ID.
5. Store the `.p8` contents in 1Password under "Putters League / Apple Sign In Key". Create a calendar reminder for **2026-10-18** to rotate the key per the 6-month cadence in Risk-Mitigation-Plan.md.
6. Paste the `.p8` contents into the Supabase dashboard at Authentication → Providers → Apple, along with Key ID, Team ID, and Services ID.

### C.3. Facebook (Sign-In, App Review pending; G-S-2)

**Launch this step first. App Review runs 1-5 business days.**

1. Sign in at https://developers.facebook.com and create a new app:
   - Use Case: **Authenticate and request data from users with Facebook Login**.
   - App name: Putters League.
2. Basic settings → add Privacy Policy URL and Terms URL (both live on `puttersleague.com`; if they do not exist yet, write minimal versions this week).
3. Add the Facebook Login product.
   - Valid OAuth Redirect URI: `https://<supabase-ref>.supabase.co/auth/v1/callback`.
4. App Review → Permissions and Features:
   - Request `email` permission (required; App Review covers this).
   - Justification: "Used as the primary identity key for the Putters League Player Hub. Players sign in with Facebook to link their Fever ticket purchase to their account."
   - Upload a screencast walkthrough of the Hub sign-in → registration flow. (Can reuse the Player Hub concept deck animation from Session 25 if it shows the sign-in flow.)
5. Submit for review. Expect 1-5 business days.
6. **Fallback plan:** Ship Session 28 with Google + Apple only. Add Facebook button behind a feature flag that flips on when App Review clears.

---

## D. Stripe (test mode)

**Scope note:** Stripe handles tournament fees only. League fees flow through Fever. PL-057 and PL-058.

1. Go to https://dashboard.stripe.com and create an account for `puttsersleague.com` (or use an existing business account if one exists).
2. Toggle into Test Mode (top-right).
3. Developers → API keys → capture the test publishable key and test secret key. Store in 1Password under "Putters League / Stripe Test".
4. Developers → Webhooks → add endpoint `https://play.puttersleague.com/api/webhooks/stripe`. Select events: `checkout.session.completed`, `charge.refunded`, `charge.dispute.created`. Capture the signing secret as `STRIPE_WEBHOOK_SECRET`.
5. Products → create a placeholder "Tournament entry" product with a $0 price. Real tournament products get created via the admin UI in Session 32+.
6. Leave business activation (bank account, EIN, etc.) for later; test mode does not require it. Do activate before the first real tournament sale.

---

## Checklist (tick these off as you go)

- [ ] Supabase project created, migration `0001` applied.
- [ ] Supabase CLI installed and `supabase link` succeeded.
- [ ] GitHub repo created and first push landed.
- [ ] Vercel project linked to the repo with all env vars set.
- [ ] `play.puttersleague.com` DNS points at Vercel.
- [ ] Google OAuth client + FedCM enabled. Keys in Supabase and 1Password.
- [ ] Apple `.p8` downloaded, stored, and pasted into Supabase. Rotation calendar reminder set for 2026-10-18.
- [ ] Facebook App Review submitted. Ticket number captured.
- [ ] Stripe test account ready with webhook endpoint configured.
- [ ] All secrets stored in 1Password under "Putters League".

When every box is checked, Session 28 can begin with actual code.
