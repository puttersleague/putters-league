# Infrastructure Overview

**Purpose:** single reference for where every piece of PL infrastructure lives — surfaces, stacks, URLs, account ownership — across Season 1 (skinniest-MVP) and Future Scope (Hub + Supabase era).
**Created:** 2026-04-22 (Session 35).

---

## 1. Surface → Stack Map

Season 1 runs on the skinniest-MVP spine plus WeLevel. Future scope adds Player Hub and Supabase.

### 🎯 Season 1 (skinniest-MVP)

| Surface | Stack | URL | Status (Apr 2026) |
|---|---|---|---|
| Marketing site + Blog | **WeLevel** (Sites + Blog products) | `www.puttersleague.com` | **Live.** WeLevel serves traffic; GoDaddy registration, DNS redirect to WeLevel (visible in WeLevel Domains as "Redirected, All Set"). |
| Registration | **Fever** (if contract signs) or **WeLevel Funnel** fallback | Fever URL or `puttersleague.com/register` | Pending Fever signature. Existing 3-step WeLevel PL funnel (Feb 1, 2026) available as fallback. |
| CRM + comms (contacts, email, SMS, Voice AI, social) | **WeLevel** | (dashboard-internal) | Live but unconfigured. Setup spec in `marketing/WeLevel-PL-Setup-Spec.md`. |
| Data store | **Google Sheets** | (internal) | Live. Sheet ID `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8` (POC). |
| Score entry | **Google Form** | Form URL, admin-only | Live. Verified mode turned on Session 34; admin identity captured via Email Address field. |
| Leaderboard display | **Vercel** static page → Apps Script Web App → Sheet | `leaderboard-web-chi.vercel.app` | Live. Confirmed via load test Session 33; polish pass Session 34. Future: alias under `puttersleague.com/standings` or similar. |
| Admin / ops | **Sheets + Forms + WeLevel UI + LeadConnector mobile** | — | Live (Sheets/Forms), WeLevel side needs Q3 setup. |
| Integrations (WeLevel ⇄ Sheets) | **Apps Script Web App** | `script.google.com/macros/s/.../exec` | Not yet built for CRM sync; same pattern as POC score-entry deployment. |

### 🔮 Future Scope (Hub era, post-pilot)

| Surface | Stack | URL | Notes |
|---|---|---|---|
| Player Hub (auth, profile, scores, leaderboard, check-in) | **Next.js + Vercel + Supabase** | `play.puttersleague.com` | Scaffold plan in `03-dev/scaffold-plan.md`. Deferred from S1. |
| Admin tools | Same app, role-gated routes | `play.puttersleague.com/admin` | Shared auth, shared components. |
| Webhook receiver | Next.js Route Handler | `play.puttersleague.com/api/webhooks/ghl` | Replaces Apps Script Web App when Hub ships. |
| Backend data | **Supabase** (PostgreSQL + Realtime + Auth) | — | Migration 0001 already drafted at `03-dev/migrations/0001_initial_schema.sql`. |
| Bulk / SDK operations | `@gohighlevel/api-client` TypeScript SDK | — | Typed, handles signature verification + token refresh. |
| Mobile (post-Hub) | React Native + Expo against same Supabase backend | — | Post-MVP. Reuses types, auth, data layer. |

---

## 2. URL Namespace

```
puttersleague.com              → WeLevel (marketing + blog) — live
www.puttersleague.com          → WeLevel (redirected) — live
leaderboard-web-chi.vercel.app → Vercel leaderboard (POC) — live

# 🔮 Future
play.puttersleague.com         → Next.js Hub (Vercel) — deferred
admin.puttersleague.com        → optional; same app, different subdomain
api.puttersleague.com          → optional; separate webhook receiver
```

**DNS management:** GoDaddy holds registration. Marketing `A` / `CNAME` records point at WeLevel. Leaderboard runs on a Vercel-provided `.vercel.app` domain for now; aliasing under `puttersleague.com` is optional.

---

## 3. Account Ownership

Goal: every ongoing account is owned by `puttersleagueadmin@gmail.com` (2FA, locked down). Personal accounts are phased out.

### Current state (as of Session 35)

| Account | Current owner | Status |
|---|---|---|
| WeLevel | `puttersleagueadmin@gmail.com` | ✅ Correct |
| GoDaddy (domain registrar) | Unknown — Josh lacks access; likely held by Bryan | ⏸ Pending info from Bryan (Session 41) |
| Google Sheets / Forms / Apps Script (POC) | Josh's throwaway Gmail per Session 30+ notes | ⚠ Confirm; ideally move to `puttersleagueadmin@gmail.com` |
| Vercel (leaderboard deployment) | Josh's personal Vercel | ⚠ Migrate / recreate under PL team |
| GitHub | Not yet created (project is not a git repo) | 🆕 Create |
| Stripe | Not yet configured | 🆕 Business account pending |

### Target state

| Account | Target owner | Notes |
|---|---|---|
| WeLevel | `puttersleagueadmin@gmail.com` | Already correct |
| GoDaddy | Account email updated to `puttersleagueadmin@gmail.com` (no domain transfer needed) | Optionally evaluate Cloudflare Registrar transfer post-pilot |
| Google Workspace / Sheets / Forms / Apps Script | `puttersleagueadmin@gmail.com` | Consider upgrading to Google Workspace on `puttersleague.com` ($7/user/mo) for team identities |
| Vercel | New team under `puttersleagueadmin@gmail.com`, free Hobby tier | Connect to GitHub org |
| GitHub | New **Organization** `puttersleague` under `puttersleagueadmin@gmail.com` | Free public repos; $4/user/mo for private |
| Stripe | Business account under Putters League LLC, admin = `puttersleagueadmin@gmail.com` | Required before tournament revenue |

### Account setup checklist (when Josh is ready)

- [ ] Verify who currently holds the GoDaddy account (billing email, contact email)
- [ ] Decide: regular Gmail for `puttersleagueadmin@gmail.com` OR Google Workspace on `puttersleague.com`
- [ ] Create GitHub Organization `puttersleague` under `puttersleagueadmin@gmail.com`
- [ ] Create Vercel team "Putters League" under `puttersleagueadmin@gmail.com`, link to GitHub org
- [ ] Transfer / recreate Sheet + Form + Apps Script under `puttersleagueadmin@gmail.com` (or confirm already there)
- [ ] Initialize the git repo at `projects/putters-league/` and push to the new GitHub org (commands staged in session 35)
- [ ] Migrate or redeploy the leaderboard from personal Vercel to PL team Vercel
- [ ] Set up Stripe business account (not urgent for S1 leagues; required for tournaments)

---

## 4. Data & Integration Flow (S1)

```
  Fever (or direct registration)
        │
        │ (CSV import or manual entry)
        ▼
  ┌──────────────────────────┐
  │ Google Sheet (PL data)   │  ← system of record for S1
  │ - Players tab            │
  │ - Scores tab             │
  │ - Seasons tab            │
  │ - Contacts tab (new, S1) │
  └──────────────────────────┘
        │            ▲
  push  │            │ webhook
        ▼            │
  ┌──────────────────────────┐
  │ Apps Script Web App      │  ← glue layer
  │ - doPost: handle GHL     │
  │   webhooks               │
  │ - scheduled: push Sheet  │
  │   changes to GHL via PIT │
  └──────────────────────────┘
        │            ▲
        ▼            │
  ┌──────────────────────────┐
  │ WeLevel (GHL)            │
  │ - Contacts (synced)      │
  │ - Workflows (A-D)        │
  │ - Voice AI (FAQ)         │
  │ - Email/SMS send         │
  │ - Pipeline tracking      │
  └──────────────────────────┘

  Separate read path:
  Vercel leaderboard page ──► Apps Script Web App ──► Sheet (Scores tab, via gviz)
```

**Key properties:**
- Sheet is authoritative for player roster and scores
- WeLevel receives copies; never writes back to the Sheet
- Apps Script is the only integration layer — no Vercel middleware, no Supabase
- Leaderboard is read-only; doesn't touch WeLevel

---

## 5. Cost Envelope (S1)

| Service | Tier | S1 Cost |
|---|---|---|
| GoDaddy domain | Annual renewal | ~$20/yr |
| WeLevel (unlimited services) | Contract-bundled | Paid, Apr 4 |
| Google Workspace (if adopted) | $7/user/mo or stay on free Gmail | $0–$35/mo |
| Vercel (leaderboard) | Hobby | $0 |
| GitHub (if public repo) | Free | $0 |
| Stripe | Per-transaction | 2.9% + $0.30 per tournament sale (none in S1 pilot) |
| Apps Script / Sheets / Forms | Google free tier | $0 |
| SMS (A2P 10DLC, per-message) | Pending 10DLC approval | Per-message cost TBD |
| Voice AI (per-minute) | WeLevel contract TBD | Confirm with AM |

**Headline:** S1 infrastructure cost is approximately $0/month beyond the WeLevel contract and domain renewal. SMS and Voice AI per-usage costs apply once 10DLC clears.

---

## 6. Decision Triggers (when to flip from S1 to Future Scope)

Move from skinniest-MVP to Hub + Supabase when **any two** of these become true:

1. **Player demand for a hub-like experience** — players asking for a login, profile, history view, push notifications
2. **Multi-venue scale** — 2+ venues active, each with their own league cadence
3. **Data model complexity exceeds Sheets** — partner verification, offline score sync, dispute workflows overflow Sheets' comfort zone
4. **Team size grows** — a second technical contributor joins and needs structured codebase
5. **Volume breaks Apps Script quotas** — Sheets reads/writes hit rate limits; Apps Script execution minutes exceed free tier

Until any two hit, the skinniest-MVP spine is the correct architecture.

---

## 7. Reference Files

- Setup spec (what gets built in WeLevel): `marketing/WeLevel-PL-Setup-Spec.md`
- Tech integration (how code connects): `marketing/WeLevel-Tech-Integration-Guide.md`
- Dashboard audit (what exists today): `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`
- Smoke-test script: `03-dev/scripts/ghl-admin/ghl-smoke-test.mjs`
- POC Apps Script (reference pattern): `01-planning/puttshack-mvp/poc-artifacts/apps-script/Code.gs`
- Future-scope schema: `03-dev/migrations/0001_initial_schema.sql`
- Future-scope scaffold plan: `03-dev/scaffold-plan.md`
- Future-scope external setup: `03-dev/runbook-external-setup.md`
