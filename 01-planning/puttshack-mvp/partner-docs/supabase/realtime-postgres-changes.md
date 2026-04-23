---
source: https://supabase.com/docs/guides/realtime/postgres-changes
fetched: 2026-04-18
purpose: Realtime Postgres Changes — subscriptions, filters, replica identity, publication setup
---

# Postgres Changes

Listen to Postgres changes using Supabase Realtime.

## Quick start

1. **Create table**:

```sql
create table todos (
  id serial primary key,
  task text
);
```

2. **Enable RLS + allow anon access** (for demo only — in production use proper policies):

```sql
alter table "todos" enable row level security;

create policy "Allow anonymous access"
on todos
for select
to anon
using (true);
```

3. **Enable Postgres replication**: Dashboard → Publications settings → under `supabase_realtime`, toggle tables. Or:

```sql
alter publication supabase_realtime add table your_table_name;
```

4. **Install client**:

```bash
npm install @supabase/supabase-js
```

5. **Create client**:

```js
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'https://<project>.supabase.co',
  '<sb_publishable_... key>'
)
```

6. **Listen**:

```js
const channelA = supabase
  .channel('schema-db-changes')
  .on(
    'postgres_changes',
    { event: '*', schema: 'public' },
    (payload) => console.log(payload)
  )
  .subscribe()
```

Event name: `INSERT`, `UPDATE`, `DELETE`, `*`. Channel name: any string except 'realtime'.

7. **Test**:

```sql
insert into todos (task) values ('Change!');
```

## Usage

### Listen to specific schemas

```js
const changes = supabase
  .channel('schema-db-changes')
  .on(
    'postgres_changes',
    {
      schema: 'public',
      event: '*',
    },
    (payload) => console.log(payload)
  )
  .subscribe()
```

### Listen to specific events

INSERT only:

```js
.on('postgres_changes', { event: 'INSERT', schema: 'public' }, ...)
```

UPDATE only: `event: 'UPDATE'`. DELETE only: `event: 'DELETE'`.

### Listen to specific tables

```js
const changes = supabase
  .channel('table-db-changes')
  .on(
    'postgres_changes',
    {
      event: '*',
      schema: 'public',
      table: 'todos',
    },
    (payload) => console.log(payload)
  )
  .subscribe()
```

### Listen to multiple changes on one channel

```js
const channel = supabase
  .channel('db-changes')
  .on('postgres_changes',
    { event: '*', schema: 'public', table: 'messages' },
    (payload) => console.log(payload)
  )
  .on('postgres_changes',
    { event: 'INSERT', schema: 'public', table: 'users' },
    (payload) => console.log(payload)
  )
  .subscribe()
```

### Filtering

```js
.on('postgres_changes',
  {
    event: 'INSERT',
    schema: 'public',
    table: 'todos',
    filter: 'id=eq.1',
  },
  (payload) => console.log(payload)
)
```

## Available filters

All use Postgres operators and work for non-numeric types (check type-specific behavior).

| Filter | Postgres | Example |
|---|---|---|
| `eq` | `=` | `body=eq.hey` |
| `neq` | `!=` | `body=neq.bye` |
| `lt` | `<` | `age=lt.65` |
| `lte` | `<=` | `age=lte.65` |
| `gt` | `>` | `quantity=gt.10` |
| `gte` | `>=` | `quantity=gte.10` |
| `in` | `= ANY` | `name=in.(red, blue, yellow)` — max 100 values |

## Receiving `old` records

By default only `new` is sent. For `old` in UPDATE/DELETE:

```sql
alter table messages replica identity full;
```

**RLS caveat:** policies are not applied to DELETE statements (Postgres can't verify access to a deleted record). When RLS is enabled and replica identity is `full` on a table, the `old` record in DELETE contains only primary key(s).

## Private schemas

Works out of the box for `public`. For private schemas:

```sql
grant select on "non_private_schema"."some_table" to authenticated;
```

Enable RLS and create policies — otherwise granted roles get unfettered read access.

## Custom tokens

Sign your own JWTs using the project JWT secret (found under Project API Keys). Never expose `service_role` client-side — it bypasses RLS.

```js
supabase.realtime.setAuth('your-custom-jwt')

const channel = supabase
  .channel('db-changes')
  .on('postgres_changes',
    { event: '*', schema: 'public', table: 'messages', filter: 'body=eq.bye' },
    (payload) => console.log(payload)
  )
  .subscribe()
```

### Refreshed tokens

```js
supabase.realtime.setAuth('fresh-token')
```

Kotlin requires per-channel update:

```kotlin
myChannel.updateAuth("fresh-token")
```

## Limitations

- **Delete events are not filterable** — can't use filters on DELETE (pulling mechanism constraint)
- **Spaces in table names** — Realtime doesn't work
- **Performance**: every change event is checked per subscribed user (100 users → 100 auth reads per insert). Changes process single-threaded to maintain order; compute upgrades don't help much for Postgres change subscriptions.

**At scale**: consider a separate `public` table without RLS/filters, OR Realtime server-side + re-stream via Broadcast.
