---
source: https://supabase.com/docs/guides/getting-started/quickstarts/nextjs
fetched: 2026-04-18
purpose: Minimal Next.js + Supabase scaffolding path
---

# Use Supabase with Next.js

Learn how to create a Supabase project, add some sample data, and query from a Next.js app.

## 1. Create a Supabase project

Go to `database.new` and create a new Supabase project.

Alternatively, use the Management API:

```bash
export SUPABASE_ACCESS_TOKEN="your-access-token"

# List organizations
curl -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  https://api.supabase.com/v1/organizations

# Create project
curl -X POST https://api.supabase.com/v1/projects \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "organization_id": "<org-id>",
    "name": "My Project",
    "region": "us-east-1",
    "db_pass": "<your-secure-password>"
  }'
```

Create a sample table and insert rows via the Table Editor, or run this in the SQL Editor:

```sql
create table instruments (
  id bigint primary key generated always as identity,
  name text not null
);
insert into instruments (name)
values
  ('violin'),
  ('viola'),
  ('cello');

alter table instruments enable row level security;
```

Make the data publicly readable with an RLS policy:

```sql
create policy "public can read instruments"
on public.instruments
for select to anon
using (true);
```

## 2. Create a Next.js app

Use the `with-supabase` template (pre-configured with cookie-based Auth, TypeScript, Tailwind, shadcn/ui):

```bash
npx create-next-app -e with-supabase
```

## 3. Declare Supabase Environment Variables

Rename `.env.example` → `.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

Get the Project URL and key from the project's Connect dialog. Supabase is transitioning to `sb_publishable_xxx` keys — legacy `anon`/`service_role` will be deprecated.

## 4. Query Supabase data from Next.js

Create `app/instruments/page.tsx`:

```tsx
import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function InstrumentsData() {
  const supabase = await createClient();
  const { data: instruments } = await supabase.from("instruments").select();

  return <pre>{JSON.stringify(instruments, null, 2)}</pre>;
}

export default function Instruments() {
  return (
    <Suspense fallback={<p>Loading instruments...</p>}>
      <InstrumentsData />
    </Suspense>
  );
}
```

## 5. Start the app

```bash
npm run dev
```

Open `http://localhost:3000/instruments`.

## Next steps

- Set up Auth for your app
- Insert more data
- Upload and serve static files using Storage
