# ghl-admin — WeLevel/GHL admin scripts

Standalone Node scripts for configuring and inspecting the PL WeLevel account.

Runs without a full monorepo — just Node 18+ (for built-in `fetch` and `--env-file`). When `apps/hub/` lands, these scripts can move to `apps/hub/scripts/` and switch to the `@gohighlevel/api-client` SDK for typed responses. For now, raw REST calls keep setup trivial.

## Setup

```bash
cp .env.example .env.local
# Edit .env.local — paste the Private Integration Token
```

### Generating a Private Integration Token (PIT)

1. Log into the WeLevel dashboard as `puttersleagueadmin@gmail.com`
2. Go to Settings → Integrations → Private Integrations
3. Create Private Integration
4. Grant these scopes:
   - `contacts.readonly`, `contacts.write`
   - `locations/customFields.readonly`, `locations/customFields.write`
   - `opportunities.readonly`, `opportunities.write`
   - `workflows.readonly`
5. Copy the token into `.env.local` as `GHL_PIT_TOKEN`

PIT is simpler than full OAuth for single-operator admin scripts. If a future agent-driven use case needs per-user OAuth (multi-tenant, user-delegated access), revisit.

## Scripts

| Script | Purpose |
|---|---|
| `ghl-smoke-test.mjs` | Q4 smoke-test — authenticate and list contacts. Run this first. |
| `ghl-create-custom-fields.mjs` | Q3 execution — idempotently create the 10 PL custom fields from the setup spec. (coming soon) |

## Running

```bash
node --env-file=.env.local ghl-smoke-test.mjs
```

Expected output:
```
OK: authenticated against location QAn1gatCY9viCg3VGEwD
Total contacts: 44
Returned in this page: 44
First 5:
  - <name> <email> tags=[...]
  ...
```

## Safety

- `.env.local` is gitignored.
- Scripts are read-only unless named with `create-` / `update-` / `delete-` prefix.
- Every mutating script prints a dry-run summary and requires `--apply` to execute.
