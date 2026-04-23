---
source: https://supabase.com/docs/guides/getting-started/tutorials/with-nextjs
fetched: 2026-04-18
purpose: End-to-end user-management tutorial for Next.js App Router + Supabase
---

# Build a User Management App with Next.js

Learn how to use Supabase in your Next.js App.

UI components built on shadcn/ui that connect to Supabase via a single command.

This tutorial demonstrates how to build a basic user management app. The app authenticates and identifies the user, stores their profile information in the database, and allows the user to log in, update their profile details, and upload a profile photo. The app uses:

- [Supabase Database](/docs/guides/database) - a Postgres database for storing your user data and [Row Level Security](/docs/guides/auth#row-level-security) so data is protected and users can only access their own information.
- [Supabase Auth](/docs/guides/auth) - allow users to sign up and log in.
- [Supabase Storage](/docs/guides/storage) - allow users to upload a profile photo.

Full example on GitHub: `github.com/supabase/supabase/tree/master/examples/user-management/nextjs-user-management`.

## Project setup

Before you start building you need to set up the Database and API. You can do this by starting a new Project in Supabase and then creating a "schema" inside the database.

### Create a project

1. Create a new project in the Supabase Dashboard.
2. Enter your project details.
3. Wait for the new database to launch.

### Set up the database schema

You can use the "User Management Starter" quickstart in the SQL Editor, or run the SQL below.

1. Go to the SQL Editor page in the Dashboard.
2. Click **User Management Starter** under the **Community > Quickstarts** tab.
3. Click **Run**.

You can pull the database schema down to your local project by running the `db pull` command.

```bash
supabase link --project-ref <project-id>
supabase db pull
```

Create a new migration file:

```bash
supabase migration new user_management_starter
```

```sql
-- Create a table for public profiles
create table profiles (
  id uuid references auth.users not null primary key,
  updated_at timestamp with time zone,
  username text unique,
  full_name text,
  avatar_url text,
  website text,

  constraint username_length check (char_length(username) >= 3)
);
-- Set up Row Level Security (RLS)
alter table profiles
  enable row level security;

create policy "Public profiles are viewable by everyone." on profiles
  for select using (true);

create policy "Users can insert their own profile." on profiles
  for insert with check ((select auth.uid()) = id);

create policy "Users can update own profile." on profiles
  for update using ((select auth.uid()) = id);

-- Trigger to auto-create a profile entry on signup
create function public.handle_new_user()
returns trigger
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (new.id, new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'avatar_url');
  return new;
end;
$$ language plpgsql security definer;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Storage: avatars bucket + access control
insert into storage.buckets (id, name)
  values ('avatars', 'avatars');

create policy "Avatar images are publicly accessible." on storage.objects
  for select using (bucket_id = 'avatars');

create policy "Anyone can upload an avatar." on storage.objects
  for insert with check (bucket_id = 'avatars');

create policy "Anyone can update their own avatar." on storage.objects
  for update using ((select auth.uid()) = owner) with check (bucket_id = 'avatars');
```

### Get API details

Get the Project URL and key from the project's Connect dialog. Supabase is transitioning to new API keys: use `sb_publishable_xxx` (replaces `anon`) and a new secret key (replaces `service_role`).

## Building the app

### Initialize a Next.js app

```bash
npx create-next-app@latest --ts --use-npm supabase-nextjs
cd supabase-nextjs
npm install @supabase/supabase-js
```

`.env.local`:

```text
NEXT_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

### Supabase Server-Side Auth

Install the SSR package:

```bash
npm install @supabase/ssr
```

Two client types:

1. **Client Component client** — access from Client Components (browser)
2. **Server Component client** — access from Server Components, Server Actions, Route Handlers

Organize under `lib/supabase/`:
- `client.ts` — client-side Supabase
- `server.ts` — server-side Supabase

### Next.js proxy (middleware)

Server Components can't write cookies, so you need a Proxy (`middleware.ts`-style) to refresh expired Auth tokens.

Steps:
- Call `supabase.auth.getClaims()` to refresh the Auth token.
- Pass the refreshed token to Server Components via `request.cookies.set`.
- Pass the refreshed token to the browser via `response.cookies.set`.

**Protecting pages:** use `supabase.auth.getClaims()` — NEVER trust `supabase.auth.getSession()` inside server code; sessions are not guaranteed to be validated. `getClaims()` validates the token in storage.

Create a `proxy.ts` file at the project root and another in `lib/supabase/` (the lib file contains the session-update logic; the root file uses it, which is a Next.js convention).

## Login page

Under `app/login/`:
- `page.tsx` — form
- `action.ts` — login/signup functions (calls `cookies()` before Supabase calls to opt out of Next.js data caching)
- `error/page.tsx` — error display

### Email template

Go to Auth templates → **Confirm signup** and change `{{ .ConfirmationURL }}` to:

```
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email
```

### Confirmation endpoint

In SSR, create a server endpoint that exchanges `token_hash` for a session (stored in cookies), then redirects to the `account` page.

### Account page

Create `app/account/AccountForm.tsx` + `app/account/page.tsx` to display and edit profile details after login.

### Sign out

Create a route handler that signs out server-side (check login state first).

### Launch

```bash
npm run dev
```

Open `localhost:3000/login`.

## Bonus: Profile photos via Storage

Create an avatar widget component, then mount it inside `AccountForm`.

## See also

- Complete example: `github.com/supabase/supabase/tree/master/examples/user-management/nextjs-user-management`
- Pre-built Auth components: `/ui/docs/nextjs/password-based-auth`
- Supabase Cache Helpers: `github.com/psteinroe/supabase-cache-helpers`
- Next.js Subscription Payments Starter
