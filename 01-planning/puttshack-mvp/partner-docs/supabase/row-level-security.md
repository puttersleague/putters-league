---
source: https://supabase.com/docs/guides/database/postgres/row-level-security
fetched: 2026-04-18
purpose: RLS policy authoring, auth helpers, performance recommendations
---

# Row Level Security

Secure your data using Postgres Row Level Security.

## RLS in Supabase

Supabase allows browser data access as long as RLS is enabled. **RLS must always be enabled on any tables in an exposed schema** (default: `public`).

RLS is auto-enabled on tables created via the Table Editor. For tables created in SQL/SQL Editor, enable manually:

```sql
alter table <schema_name>.<table_name>
enable row level security;
```

## Policies

Policies are Postgres's rule engine. Attached to a table; executed on every access. Think of a policy as an implicit `WHERE` clause:

```sql
create policy "Individuals can view their own todos."
on todos for select
using ( (select auth.uid()) = user_id );
```

Translates to:

```sql
select * from todos
where auth.uid() = todos.user_id;
```

## Enabling RLS

```sql
alter table "table_name" enable row level security;
```

Once enabled, NO data is accessible via the anon API key until you create policies.

### Auto-enable RLS for new tables

Event trigger fires `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` after creation:

```sql
CREATE OR REPLACE FUNCTION rls_auto_enable()
RETURNS EVENT_TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        EXECUTE format('alter table if exists %s enable row level security', cmd.object_identity);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     END IF;
  END LOOP;
END;
$$;

DROP EVENT TRIGGER IF EXISTS ensure_rls;
CREATE EVENT TRIGGER ensure_rls
ON ddl_command_end
WHEN TAG IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
EXECUTE FUNCTION rls_auto_enable();
```

Only applies to tables created after trigger install.

### Unauthenticated users: `auth.uid()` returns null

```sql
USING (auth.uid() = user_id)
```

Silently fails for unauthenticated users (`null = user_id` is always false). Be explicit:

```sql
USING (auth.uid() IS NOT NULL AND auth.uid() = user_id)
```

## Authenticated vs unauthenticated roles

Supabase maps requests to:
- `anon` — unauthenticated
- `authenticated` — logged in

Both are Postgres roles. Use `TO` clause:

```sql
create policy "Profiles are viewable by everyone"
on profiles for select
to authenticated, anon
using ( true );

-- OR

create policy "Public profiles are viewable only by authenticated users"
on profiles for select
to authenticated
using ( true );
```

The `anon` Postgres role ≠ anonymous user from Supabase Auth. Anonymous user assumes `authenticated` role; check `is_anonymous` claim in JWT to distinguish.

## Creating policies

### SELECT

```sql
create policy "Public profiles are visible to everyone."
on profiles for select
to anon
using ( true );
```

Own-profile-only:

```sql
create policy "User can see their own profile only."
on profiles
for select using ( (select auth.uid()) = user_id );
```

### INSERT

Use `with check`:

```sql
create policy "Users can create a profile."
on profiles for insert
to authenticated
with check ( (select auth.uid()) = user_id );
```

### UPDATE

Combine `using` and `with check`:

```sql
create policy "Users can update their own profile."
on profiles for update
to authenticated
using ( (select auth.uid()) = user_id )
with check ( (select auth.uid()) = user_id );
```

UPDATE requires a corresponding SELECT policy.

### DELETE

```sql
create policy "Users can delete a profile."
on profiles for delete
to authenticated
using ( (select auth.uid()) = user_id );
```

## Views

Views bypass RLS by default (created as `security definer` by Postgres). In Postgres 15+:

```sql
create view
with(security_invoker = true)
as select
```

Pre-15: revoke anon/authenticated access or put view in unexposed schema.

## Helper functions

### `auth.uid()`
Returns current user ID.

### `auth.jwt()`
Returns current JWT.

- `raw_user_meta_data` — user-updatable via `supabase.auth.update()`. NOT for authorization.
- `raw_app_meta_data` — not user-updatable. Safe for authorization.

Team membership example:

```sql
create policy "User is in team"
on my_table
to authenticated
using ( team_id in (select auth.jwt() -> 'app_metadata' -> 'teams'));
```

JWT caveats: not always fresh; cookie size limits (4096 bytes in some browsers).

### MFA

```sql
create policy "Restrict updates."
on profiles
as restrictive
for update
to authenticated using (
  (select auth.jwt()->>'aal') = 'aal2'
);
```

## Bypassing RLS

Service keys bypass RLS — never expose in browser/clients. Supabase adheres to signed-in user's RLS even if client uses Service Key.

Create a role with `bypassrls`:

```sql
alter role "role_name" with bypassrls;
```

## Performance recommendations

### Add indexes

For a policy using `user_id`:

```sql
create index userid on test_table using btree (user_id);
```

Benchmark: 171ms → <0.1ms (99.94% improvement).

### Wrap functions in `select`

Instead of:

```sql
using ( auth.uid() = user_id );
```

Do:

```sql
using ( (select auth.uid()) = user_id );
```

The `select` wrapper allows Postgres to run an `initPlan` and cache the result per-statement. Works for `auth.uid()`, `auth.jwt()`, and `security definer` functions whose results don't change per-row.

Benchmarks:
- `auth.uid()` wrapped: 179ms → 9ms (94.97%)
- `is_admin()` wrapped with join: 11,000ms → 7ms (99.94%)
- `has_role() = role` wrapped: 178,000ms → 12ms (99.993%)

### Add filters to every query

Instead of:

```js
const { data } = supabase.from('table').select()
```

Do:

```js
const { data } = supabase.from('table').select().eq('user_id', userId)
```

Duplicates the policy, but Postgres uses the filter for a better query plan. 171ms → 9ms (94.74%).

### Use `security definer` functions

```sql
create function private.has_good_role()
returns boolean
language plpgsql
security definer
as $$
begin
  return exists (
    select 1 from roles_table
    where (select auth.uid()) = user_id and role = 'good_role'
  );
end;
$$;

create policy "rls_test_select"
on test_table
to authenticated
using ( (select private.has_good_role()) );
```

Never put security-definer functions in the "Exposed schemas" list.

### Minimize joins

Slow (joins source to target):

```sql
create policy "rls_test_select" on test_table
to authenticated
using (
  (select auth.uid()) in (
    select user_id from team_user
    where team_user.team_id = team_id
  )
);
```

Fast (filter criteria as a set):

```sql
create policy "rls_test_select" on test_table
to authenticated
using (
  team_id in (
    select team_id from team_user
    where user_id = (select auth.uid())
  )
);
```

9,000ms → 20ms (99.78%). If list exceeds 1000 items, reconsider approach.

### Specify roles in policies

Without role specified, policy runs even for `anon` users:

```sql
create policy "rls_test_select" on rls_test
using ( auth.uid() = user_id );
```

With role, policy short-circuits for anon:

```sql
create policy "rls_test_select" on rls_test
to authenticated
using ( (select auth.uid()) = user_id );
```

170ms → <0.1ms (99.78%) for anon hits.

## More resources

- `/docs/guides/database/testing`
- RLS Guide and Best Practices discussion: `github.com/orgs/supabase/discussions/14576`
- Community pgTAP + dbdev tests: `github.com/usebasejump/supabase-test-helpers`
