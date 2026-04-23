# Putters League: Technical Architecture

**Date:** February 18, 2026
**Audience:** Josh (developer), future contributors, Claude Code (implementation reference)
**Scope:** Phase 1 League MVP — everything needed to ship and pilot at Puttshack

---

## System Overview

The Putters League app is a two-sided mobile platform: players use the React Native app on their phones, and PL admins use the same app with elevated permissions. A Next.js API layer on Vercel handles business logic. Supabase provides the database, auth, real-time subscriptions, and file storage. Stripe handles payments. Everything runs on managed services with no self-hosted infrastructure.

```
┌─────────────────────────────────────────────────────────┐
│                    PLAYER / ADMIN DEVICE                 │
│                                                         │
│   React Native + Expo (iOS & Android)                   │
│   ┌──────────┐  ┌──────────┐  ┌───────────────────┐    │
│   │ Screens  │  │ State    │  │ Offline Layer     │    │
│   │ (UI)     │──│ (Zustand)│──│ (Expo SQLite)     │    │
│   └──────────┘  └──────────┘  └───────────────────┘    │
│         │                            │                  │
│         │   Supabase JS Client       │  Sync Queue      │
│         ▼                            ▼                  │
└─────────────────────────────────────────────────────────┘
              │                        │
              ▼                        ▼
┌──────────────────────┐   ┌──────────────────────────────┐
│   Supabase Platform  │   │   Vercel (Next.js API)       │
│                      │   │                              │
│  ┌─────────────┐     │   │  /api/scores/submit          │
│  │ PostgreSQL  │     │   │  /api/scores/verify          │
│  │ (database)  │     │   │  /api/leagues/enroll         │
│  ├─────────────┤     │   │  /api/payments/webhook       │
│  │ Auth        │     │   │  /api/admin/*                │
│  │ (sessions)  │     │   │  /api/sync                   │
│  ├─────────────┤     │   │                              │
│  │ Realtime    │     │   │  Stripe SDK (server-side)    │
│  │ (WebSocket) │     │   │  Supabase Admin Client       │
│  ├─────────────┤     │   └──────────────────────────────┘
│  │ Storage     │     │              │
│  │ (photos)    │     │              │
│  └─────────────┘     │              │
│         ▲            │              │
│         └────────────┼──────────────┘
└──────────────────────┘
              │
              ▼
┌──────────────────────┐   ┌──────────────────────┐
│   Stripe             │   │   Expo Push / FCM    │
│   (payments)         │   │   (notifications)    │
└──────────────────────┘   └──────────────────────┘
```

### Why This Stack

Every technology was chosen for the same reason: it lets one developer ship a production app without managing infrastructure.

- **React Native + Expo** — single codebase for iOS and Android. Expo handles builds, OTA updates, and push notifications without touching Xcode/Gradle directly. The dev environment is already set up.
- **Supabase** — PostgreSQL with a REST/GraphQL API, auth, real-time subscriptions, and row-level security out of the box. Replaces what would otherwise be a custom backend, auth service, and WebSocket server.
- **Next.js on Vercel** — serverless API routes for business logic that shouldn't live on the client (payment processing, admin operations, score validation). Deploys on git push.
- **Stripe** — handles PCI compliance, Apple Pay / Google Pay, and webhooks. The $75 league fee goes through Stripe, not the App Store (real-world event fees are exempt from Apple's 30% cut).
- **Expo SQLite** — on-device database for offline score storage. Scores save locally first, sync when connected.

---

## 1. Mobile App Architecture

### 1.1 Project Structure

```
putters-league/
├── app/                          # Expo Router (file-based routing)
│   ├── (tabs)/                   # Bottom tab navigator
│   │   ├── events/               # Event & league discovery
│   │   ├── leagues/              # My leagues
│   │   ├── leaderboard/          # Leaderboard views
│   │   └── profile/              # Player profile
│   ├── auth/                     # Sign-in / sign-up screens
│   ├── scoring/                  # Scorecard screens (both modes)
│   │   ├── hole-by-hole.tsx      # Standard stroke entry
│   │   ├── round-total.tsx       # Puttshack point entry
│   │   ├── partner-verify.tsx    # Verification flow
│   │   └── score-status.tsx      # Submission + verification tracker
│   ├── admin/                    # Admin-only screens (gated)
│   └── _layout.tsx               # Root layout
├── src/
│   ├── components/               # Reusable UI components
│   ├── hooks/                    # Custom hooks
│   ├── stores/                   # Zustand state stores
│   ├── services/                 # API + Supabase client wrappers
│   ├── lib/
│   │   ├── supabase.ts           # Supabase client init
│   │   ├── offline/              # SQLite queue + sync engine
│   │   └── scoring.ts            # Score calculation utilities
│   ├── types/                    # TypeScript type definitions
│   └── constants/                # Config, colors, scoring formulas
├── supabase/
│   └── migrations/               # SQL migration files
└── api/                          # Next.js API routes (Vercel)
```

### 1.2 Navigation

Expo Router with file-based routing. Four bottom tabs for players; admin screens are conditionally available behind a role check.

**Tab structure:**
- **Events** — browse upcoming events and leagues, QR code entry point
- **My Leagues** — enrolled leagues, upcoming nights, score history
- **Leaderboard** — per-night, per-league standings with division filters
- **Profile** — player info, division, payment history, settings

**Modal/stack screens** (pushed on top of tabs):
- Scorecard (either mode, based on venue config)
- Partner verification
- Score submission status
- League enrollment + Stripe checkout
- Admin controls (event management, pairings, score overrides)

### 1.3 State Management

**Zustand** for client state. Three primary stores:

```typescript
// Auth store — current user session
interface AuthStore {
  user: Player | null;
  session: Session | null;
  isAdmin: boolean;
  signIn: (provider: 'apple' | 'google' | 'email') => Promise<void>;
  signOut: () => Promise<void>;
}

// Scoring store — active round state
interface ScoringStore {
  activeRound: Round | null;
  scores: Score[];              // current player's scores
  partnerScores: Score[];       // read-only partner scores
  scoringMode: 'strokes' | 'points';
  isOffline: boolean;
  pendingSyncCount: number;
  submitScore: (score: Score) => Promise<void>;
  verifyPartnerScore: (scoreId: string, accepted: boolean) => Promise<void>;
}

// League store — enrolled leagues + discovery
interface LeagueStore {
  myLeagues: League[];
  availableLeagues: League[];
  currentEvent: Event | null;
  fetchLeagues: (location?: Coordinates) => Promise<void>;
}
```

**Why Zustand over Redux/Context:** Zustand has zero boilerplate, works well with TypeScript, and supports persistence middleware (useful for caching league data across app restarts). For an app of this complexity, Redux is overhead without benefit.

### 1.4 Offline-First Scoring

This is the most architecturally important subsystem. Venue connectivity is unreliable, and score entry cannot depend on a network connection.

**Design principle:** Every score saves to SQLite first. The network is a sync mechanism, not a dependency.

```
Player taps "Submit Score"
        │
        ▼
┌─────────────────┐
│ Save to SQLite   │  ← Instant, always works
│ (local queue)    │
└────────┬────────┘
         │
         ▼
┌─────────────────┐     ┌─────────────┐
│ Online?          │──no──│ Queue stays  │
│                  │      │ (retry later)│
└────────┬────────┘      └─────────────┘
         │ yes
         ▼
┌─────────────────┐
│ POST /api/sync   │
│ (batch upload)   │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Server validates │
│ + writes to PG   │
│ + returns status │
└────────┬────────┘
         │
         ▼
┌─────────────────┐
│ Mark local queue │
│ items as synced  │
└─────────────────┘
```

**SQLite schema (on-device):**

```sql
CREATE TABLE score_queue (
  id TEXT PRIMARY KEY,            -- UUID, generated client-side
  player_id TEXT NOT NULL,
  round_id TEXT NOT NULL,
  scoring_mode TEXT NOT NULL,     -- 'strokes' or 'points'
  hole_scores TEXT,               -- JSON array for hole-by-hole: [3, 4, 2, ...]
  round_totals TEXT,              -- JSON for round-total: { "nine_1": 285, "nine_2": 310 }
  total_score INTEGER NOT NULL,
  submitted_at TEXT NOT NULL,     -- ISO timestamp
  synced INTEGER DEFAULT 0,       -- 0 = pending, 1 = synced
  sync_attempts INTEGER DEFAULT 0,
  last_sync_error TEXT,
  server_version INTEGER          -- for conflict detection
);
```

**Sync rules:**
- Sync triggers on: score submission, app foreground, connectivity change, manual pull-to-refresh
- Batch upload: send all unsynced items in one POST
- Retry with exponential backoff: 5s, 15s, 30s, 60s, then every 5 minutes
- **Conflict resolution: admin-always-wins.** If the server has a newer version (admin override), the server version wins. The player sees a notification explaining the change.

### 1.5 Deep Linking & QR Codes

Venues have physical signage with QR codes that route players into the correct league.

**URL scheme:** `https://puttersleague.com/join/{league_id}`

When scanned:
1. If app installed → Expo Router handles the deep link, opens league enrollment screen
2. If app not installed → Opens puttersleague.com/join/{league_id} which shows App Store / Play Store links plus a fallback web enrollment page (Phase 2)

**Implementation:** Expo Linking + Universal Links (iOS) + App Links (Android). The league_id in the URL maps directly to the `leagues` table.

---

## 2. Database Architecture (Supabase / PostgreSQL)

### 2.1 Core Schema

This is the foundation everything builds on. The schema is designed around these principles: a venue has a scoring mode, a league belongs to a venue, events belong to leagues, and scores inherit their interpretation from the venue's scoring mode.

```sql
-- Players
CREATE TABLE players (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_id UUID UNIQUE REFERENCES auth.users(id),
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  phone TEXT,
  is_admin BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Locations (venues)
CREATE TABLE locations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,                              -- "Puttshack West Midtown"
  address TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  zip TEXT,
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  scoring_mode TEXT NOT NULL DEFAULT 'strokes',    -- 'strokes' or 'points'
  leaderboard_sort TEXT NOT NULL DEFAULT 'asc',    -- 'asc' (strokes) or 'desc' (points)
  partner_name TEXT,                                -- "Puttshack"
  partner_logo_url TEXT,
  timezone TEXT DEFAULT 'America/New_York',
  notes TEXT,                                       -- operational notes for PL staff
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Courses
CREATE TABLE courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID REFERENCES locations(id) NOT NULL,
  name TEXT NOT NULL,                              -- "Course A", "Caddyshack"
  hole_count INTEGER NOT NULL DEFAULT 18,          -- 9 or 18
  par_per_hole INTEGER[],                          -- [3, 3, 4, 3, ...] for hole-by-hole
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Leagues (multi-week)
CREATE TABLE leagues (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  location_id UUID REFERENCES locations(id) NOT NULL,
  name TEXT NOT NULL,                              -- "Tuesday Night League - Spring 2026"
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  week_count INTEGER NOT NULL DEFAULT 4,
  day_of_week INTEGER,                             -- 0=Sun ... 6=Sat
  start_time TIME,
  fee_cents INTEGER NOT NULL DEFAULT 7500,         -- $75.00
  max_players INTEGER DEFAULT 100,
  status TEXT NOT NULL DEFAULT 'upcoming',          -- upcoming, active, completed, cancelled
  stripe_price_id TEXT,                            -- Stripe Price object for checkout
  created_at TIMESTAMPTZ DEFAULT now()
);

-- League enrollments
CREATE TABLE enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id UUID REFERENCES leagues(id) NOT NULL,
  player_id UUID REFERENCES players(id) NOT NULL,
  division TEXT NOT NULL DEFAULT 'amateur',         -- 'pro', 'amateur', 'womens'
  stripe_payment_intent_id TEXT,
  payment_status TEXT DEFAULT 'pending',            -- pending, paid, refunded
  enrolled_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(league_id, player_id)
);

-- Events (single night)
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  league_id UUID REFERENCES leagues(id),            -- NULL for standalone tournaments
  location_id UUID REFERENCES locations(id) NOT NULL,
  course_id UUID REFERENCES courses(id),
  name TEXT NOT NULL,
  event_date DATE NOT NULL,
  start_time TIME,
  status TEXT NOT NULL DEFAULT 'scheduled',          -- scheduled, active, scoring, completed
  week_number INTEGER,                               -- 1-4 within a league
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Rounds (within an event)
CREATE TABLE rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  event_id UUID REFERENCES events(id) NOT NULL,
  round_number INTEGER NOT NULL DEFAULT 1,
  status TEXT NOT NULL DEFAULT 'pending',            -- pending, active, completed
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Pairings (2-player pairs per round)
CREATE TABLE pairings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  round_id UUID REFERENCES rounds(id) NOT NULL,
  player_1_id UUID REFERENCES players(id) NOT NULL,
  player_2_id UUID REFERENCES players(id) NOT NULL,
  tee_time TIME,
  pairing_order INTEGER,                             -- for display ordering
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Scores
CREATE TABLE scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES players(id) NOT NULL,
  round_id UUID REFERENCES rounds(id) NOT NULL,
  pairing_id UUID REFERENCES pairings(id),
  scoring_mode TEXT NOT NULL,                        -- 'strokes' or 'points'

  -- Hole-by-hole mode (strokes)
  hole_scores INTEGER[],                             -- [3, 4, 2, 5, ...] per hole

  -- Round-total mode (points)
  nine_1_total INTEGER,                              -- first 9-hole point total
  nine_2_total INTEGER,                              -- second 9-hole point total

  total_score INTEGER NOT NULL,                      -- computed: sum of holes or sum of 9s

  -- Verification
  submitted_at TIMESTAMPTZ,
  is_submitted BOOLEAN DEFAULT false,
  verified_by_partner BOOLEAN DEFAULT false,
  partner_verified_at TIMESTAMPTZ,
  partner_disputed BOOLEAN DEFAULT false,
  dispute_notes TEXT,
  auto_locked BOOLEAN DEFAULT false,                 -- true if 30-min timeout hit
  auto_locked_at TIMESTAMPTZ,

  -- Admin override
  admin_override BOOLEAN DEFAULT false,
  admin_override_by UUID REFERENCES players(id),
  admin_override_reason TEXT,
  admin_override_at TIMESTAMPTZ,

  -- Sync tracking
  client_id TEXT,                                    -- matches SQLite queue id
  version INTEGER DEFAULT 1,                         -- increments on each edit

  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(player_id, round_id)
);

-- Score verification photos (dispute evidence)
CREATE TABLE score_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  score_id UUID REFERENCES scores(id) NOT NULL,
  storage_path TEXT NOT NULL,                        -- Supabase Storage path
  uploaded_at TIMESTAMPTZ DEFAULT now()
);

-- Push notification tokens
CREATE TABLE push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_id UUID REFERENCES players(id) NOT NULL,
  expo_push_token TEXT NOT NULL,
  platform TEXT,                                     -- 'ios' or 'android'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(player_id, expo_push_token)
);

-- Admin action log (audit trail)
CREATE TABLE admin_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID REFERENCES players(id) NOT NULL,
  action_type TEXT NOT NULL,                         -- 'score_override', 'pairing_edit', etc.
  target_table TEXT NOT NULL,
  target_id UUID NOT NULL,
  old_value JSONB,
  new_value JSONB,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

### 2.2 Key Indexes

```sql
-- Scoring queries (hot path)
CREATE INDEX idx_scores_round ON scores(round_id);
CREATE INDEX idx_scores_player ON scores(player_id);
CREATE INDEX idx_scores_submitted ON scores(round_id, is_submitted, verified_by_partner);

-- Leaderboard queries
CREATE INDEX idx_events_league ON events(league_id, event_date);
CREATE INDEX idx_enrollments_league ON enrollments(league_id, payment_status);

-- Pairing lookups
CREATE INDEX idx_pairings_round ON pairings(round_id);
CREATE INDEX idx_pairings_players ON pairings(player_1_id);
CREATE INDEX idx_pairings_players2 ON pairings(player_2_id);

-- Location discovery
CREATE INDEX idx_locations_geo ON locations(latitude, longitude) WHERE is_active = true;
CREATE INDEX idx_leagues_status ON leagues(status, start_date);
```

### 2.3 Row-Level Security (RLS)

Supabase RLS policies control who can read and write what. This replaces traditional middleware auth checks.

```sql
-- Players can read their own profile and other players' public info
ALTER TABLE players ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players can view all players"
  ON players FOR SELECT USING (true);

CREATE POLICY "Players can update own profile"
  ON players FOR UPDATE USING (auth.uid() = auth_id);

-- Scores: players see scores in their events; only submit their own
ALTER TABLE scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Players can view scores in their rounds"
  ON scores FOR SELECT USING (
    round_id IN (
      SELECT r.id FROM rounds r
      JOIN events e ON r.event_id = e.id
      JOIN enrollments en ON en.league_id = e.league_id
      WHERE en.player_id = (SELECT id FROM players WHERE auth_id = auth.uid())
    )
  );

CREATE POLICY "Players can insert own scores"
  ON scores FOR INSERT WITH CHECK (
    player_id = (SELECT id FROM players WHERE auth_id = auth.uid())
  );

CREATE POLICY "Players can update own unsubmitted scores"
  ON scores FOR UPDATE USING (
    player_id = (SELECT id FROM players WHERE auth_id = auth.uid())
    AND is_submitted = false
  );

-- Admins bypass RLS via service role key (used in Vercel API routes)
-- The Supabase client in Next.js API routes uses the service_role key,
-- which bypasses RLS. Player-facing operations use the anon key + JWT.
```

### 2.4 Real-Time Subscriptions

Supabase Realtime pushes changes to connected clients via WebSocket. Used for two critical features:

**Live leaderboard updates:**
```typescript
// Subscribe to score changes for an event's rounds
supabase
  .channel(`event-${eventId}-scores`)
  .on('postgres_changes', {
    event: '*',
    schema: 'public',
    table: 'scores',
    filter: `round_id=in.(${roundIds.join(',')})`,
  }, (payload) => {
    // Recompute leaderboard with updated score
    recalculateLeaderboard(payload.new);
  })
  .subscribe();
```

**Partner verification notifications:**
```typescript
// Subscribe to verification status of your partner's score
supabase
  .channel(`score-${myScoreId}-verification`)
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'scores',
    filter: `id=eq.${myScoreId}`,
  }, (payload) => {
    if (payload.new.verified_by_partner) {
      showVerifiedConfirmation();
    }
  })
  .subscribe();
```

---

## 3. API Layer (Next.js on Vercel)

### 3.1 Why a Separate API Layer

The Supabase client can talk directly to the database from the mobile app for reads and simple writes. But several operations need server-side logic:

- **Payment processing** — Stripe webhooks and checkout session creation must happen server-side
- **Score validation** — server validates scores before accepting (range checks, timing, duplicate detection)
- **Admin operations** — admin actions go through the service_role key which bypasses RLS
- **Offline sync** — batch score upload needs server-side conflict resolution
- **Push notifications** — triggered server-side when scores are submitted/verified

### 3.2 API Routes

```
POST   /api/auth/callback              # Supabase auth callback
POST   /api/payments/create-checkout    # Create Stripe checkout session
POST   /api/payments/webhook            # Stripe webhook (enrollment confirmation)
POST   /api/scores/sync                 # Batch score upload from offline queue
POST   /api/scores/verify               # Partner verifies a score
POST   /api/scores/dispute              # Partner disputes a score
POST   /api/admin/events/create         # Create event
POST   /api/admin/rounds/start          # Start a round
POST   /api/admin/rounds/end            # End a round
POST   /api/admin/pairings/generate     # Generate random pairings
POST   /api/admin/scores/override       # Admin score adjustment
POST   /api/admin/notify                # Send push notification to players
GET    /api/leaderboard/:eventId        # Computed leaderboard for an event
GET    /api/leaderboard/:leagueId       # Cumulative league standings
```

### 3.3 Score Sync Endpoint (Detail)

This is the most complex endpoint. It handles batch uploads from the offline queue with conflict detection.

```typescript
// POST /api/scores/sync
// Body: { scores: OfflineScore[] }

export async function POST(req: Request) {
  const { scores } = await req.json();
  const results: SyncResult[] = [];

  for (const clientScore of scores) {
    // 1. Check if score already exists (by client_id)
    const existing = await supabase
      .from('scores')
      .select('id, version, admin_override')
      .eq('client_id', clientScore.id)
      .single();

    if (existing?.admin_override) {
      // Admin already overrode this score — admin wins
      results.push({
        clientId: clientScore.id,
        status: 'conflict',
        serverVersion: existing
      });
      continue;
    }

    if (existing && existing.version > clientScore.serverVersion) {
      // Server has a newer version — conflict
      results.push({
        clientId: clientScore.id,
        status: 'conflict',
        serverVersion: existing
      });
      continue;
    }

    // 2. Validate score ranges
    if (!validateScore(clientScore)) {
      results.push({ clientId: clientScore.id, status: 'invalid' });
      continue;
    }

    // 3. Upsert score
    const { error } = await supabase
      .from('scores')
      .upsert({
        ...mapToDbScore(clientScore),
        version: (existing?.version || 0) + 1,
      });

    if (error) {
      results.push({ clientId: clientScore.id, status: 'error', error: error.message });
    } else {
      results.push({ clientId: clientScore.id, status: 'synced' });
    }
  }

  return Response.json({ results });
}
```

### 3.4 Score Validation

Server-side validation before accepting any score:

```typescript
function validateScore(score: OfflineScore): boolean {
  if (score.scoring_mode === 'strokes') {
    // Hole-by-hole: each hole 1-15, total 18-270 for 18 holes
    if (!score.hole_scores || score.hole_scores.length === 0) return false;
    return score.hole_scores.every(s => s >= 1 && s <= 15);
  }

  if (score.scoring_mode === 'points') {
    // Round-total: each 9-hole session roughly 135-500
    // (9 holes × 15 min to 9 holes × 50 max + ~50 supertube)
    if (!score.nine_1_total || score.nine_1_total < 100) return false;
    if (!score.nine_2_total || score.nine_2_total < 100) return false;
    if (score.nine_1_total > 500 || score.nine_2_total > 500) return false;
    return true;
  }

  return false;
}
```

---

## 4. Authentication

### 4.1 Flow

Supabase Auth handles the full auth lifecycle. Three sign-in methods for Phase 1:

1. **Apple Sign-In** — required for iOS App Store (any app with third-party auth must offer Apple)
2. **Google Sign-In** — primary Android flow, also available on iOS
3. **Email + magic link** — fallback for users who don't want social auth

```typescript
// Supabase client initialization
import { createClient } from '@supabase/supabase-js';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL!,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      storage: AsyncStorage,     // Persist sessions across app restarts
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false, // Not needed in React Native
    },
  }
);
```

### 4.2 Player Profile Creation

After first auth, the app creates a player record linked to the auth user. Division selection happens during onboarding or at league enrollment.

```typescript
// On first sign-in, create player profile
const { data: { user } } = await supabase.auth.getUser();
const { data: existingPlayer } = await supabase
  .from('players')
  .select('id')
  .eq('auth_id', user.id)
  .single();

if (!existingPlayer) {
  await supabase.from('players').insert({
    auth_id: user.id,
    email: user.email,
    full_name: user.user_metadata.full_name || '',
    display_name: user.user_metadata.full_name?.split(' ')[0] || '',
  });
}
```

### 4.3 Admin Role Check

Admin access is a boolean flag on the player record. No separate admin login — PL staff sign in with the same app and see additional screens.

```typescript
// Gate admin screens
const { isAdmin } = useAuthStore();
if (!isAdmin) return <Redirect href="/(tabs)/events" />;
```

In the API layer, admin routes verify the role server-side:

```typescript
// Middleware for admin API routes
async function requireAdmin(req: Request) {
  const token = req.headers.get('Authorization')?.replace('Bearer ', '');
  const { data: { user } } = await supabase.auth.getUser(token);
  const { data: player } = await supabase
    .from('players')
    .select('is_admin')
    .eq('auth_id', user.id)
    .single();

  if (!player?.is_admin) {
    throw new Response('Forbidden', { status: 403 });
  }
}
```

---

## 5. Payments (Stripe)

### 5.1 Flow

Players pay the $75 league fee through Stripe Checkout. The app does not handle card numbers — Stripe's hosted checkout handles PCI compliance.

```
Player taps "Join League"
        │
        ▼
App calls POST /api/payments/create-checkout
  → Server creates Stripe Checkout Session
  → Returns session URL
        │
        ▼
App opens Stripe Checkout (in-app browser)
  → Player enters payment info on Stripe's page
  → Stripe processes payment
        │
        ▼
Stripe sends webhook to POST /api/payments/webhook
  → Server verifies webhook signature
  → Creates enrollment record with payment_status = 'paid'
  → Sends push notification: "You're enrolled in [league]!"
        │
        ▼
App receives deep link back from Stripe
  → Shows enrollment confirmation
```

### 5.2 Why Not In-App Purchase

Apple's 30% commission applies to digital goods and services, but not to real-world events. League fees are for physical mini golf events at venues — this is explicitly exempt under Apple's guidelines (same category as event tickets, gym memberships, etc.). Stripe's 2.9% + $0.30 vs Apple's 30% is a significant difference at $75/player.

### 5.3 Stripe Objects

```
Stripe Product: "Putters League - 4-Week League"
  └── Stripe Price: $75.00 (one-time, per league)

Each league in our DB stores a stripe_price_id.
For different league pricing, create separate Stripe Price objects.
```

---

## 6. Push Notifications

### 6.1 Setup

Expo Notifications + Firebase Cloud Messaging (FCM) for Android, Apple Push Notification service (APNs) for iOS. Expo abstracts both behind a single API.

### 6.2 Notification Triggers (Phase 1)

| Trigger | Audience | Message |
|---------|----------|---------|
| Round started | All event players | "Round 1 has started at [venue]" |
| Partner submitted score | Your partner | "[Partner] submitted their score. Tap to verify." |
| Score verified | Score submitter | "[Partner] verified your score." |
| Score disputed | Score submitter + admin | "[Partner] disputed your score. Admin will review." |
| Auto-lock (30 min) | Both partners + admin | "Score auto-locked after 30 minutes." |
| Admin override | Affected player | "Your score was adjusted by an admin. Reason: [reason]" |
| League reminder | All enrolled | "League night tomorrow at [venue], [time]" |
| Admin broadcast | All event players | Custom message from admin |

### 6.3 Server-Side Sending

```typescript
// Send push notification via Expo's push API
import { Expo } from 'expo-server-sdk';
const expo = new Expo();

async function sendNotification(playerIds: string[], title: string, body: string, data?: object) {
  const tokens = await supabase
    .from('push_tokens')
    .select('expo_push_token')
    .in('player_id', playerIds)
    .eq('is_active', true);

  const messages = tokens.data
    .filter(t => Expo.isExpoPushToken(t.expo_push_token))
    .map(t => ({
      to: t.expo_push_token,
      title,
      body,
      data,
      sound: 'default',
    }));

  const chunks = expo.chunkPushNotifications(messages);
  for (const chunk of chunks) {
    await expo.sendPushNotificationsAsync(chunk);
  }
}
```

---

## 7. Leaderboard Computation

### 7.1 Per-Night Leaderboard

Computed on read. For Phase 1 with fewer than 200 players per event, this is fast enough as a direct query.

```sql
-- Per-night leaderboard for an event, respecting venue scoring mode
SELECT
  p.id,
  p.display_name,
  e_enroll.division,
  s.total_score,
  s.is_submitted,
  s.verified_by_partner,
  RANK() OVER (
    PARTITION BY e_enroll.division
    ORDER BY
      CASE WHEN l.scoring_mode = 'strokes' THEN s.total_score END ASC,
      CASE WHEN l.scoring_mode = 'points' THEN s.total_score END DESC
  ) as position
FROM scores s
JOIN players p ON s.player_id = p.id
JOIN rounds r ON s.round_id = r.id
JOIN events ev ON r.event_id = ev.id
JOIN leagues l ON ev.league_id = l.id
JOIN locations loc ON l.location_id = loc.id
JOIN enrollments e_enroll ON e_enroll.league_id = l.id AND e_enroll.player_id = p.id
WHERE ev.id = $1
  AND s.is_submitted = true
ORDER BY position;
```

### 7.2 Per-League Leaderboard (Cumulative)

Aggregates total scores across all event weeks within a league.

```sql
-- Cumulative league standings
SELECT
  p.id,
  p.display_name,
  e_enroll.division,
  SUM(s.total_score) as cumulative_score,
  COUNT(DISTINCT ev.id) as weeks_played,
  RANK() OVER (
    PARTITION BY e_enroll.division
    ORDER BY
      CASE WHEN loc.scoring_mode = 'strokes' THEN SUM(s.total_score) END ASC,
      CASE WHEN loc.scoring_mode = 'points' THEN SUM(s.total_score) END DESC
  ) as position
FROM scores s
JOIN players p ON s.player_id = p.id
JOIN rounds r ON s.round_id = r.id
JOIN events ev ON r.event_id = ev.id
JOIN leagues l ON ev.league_id = l.id
JOIN locations loc ON l.location_id = loc.id
JOIN enrollments e_enroll ON e_enroll.league_id = l.id AND e_enroll.player_id = p.id
WHERE l.id = $1
  AND s.is_submitted = true
  AND s.verified_by_partner = true
GROUP BY p.id, p.display_name, e_enroll.division, loc.scoring_mode
ORDER BY position;
```

### 7.3 Phase 2 Note: National Leaderboard

Per-location and national leaderboards require a normalization formula because Puttshack points (range ~270-600) and traditional strokes (range ~36-90) aren't directly comparable. This is explicitly a Phase 2 problem. Options include percentile ranking within each venue's scoring mode, a handicap system, or placement points per event.

---

## 8. Partner Verification Flow

This is the anti-cheating mechanism. Both players in a pairing must verify each other's scores.

```
Player A submits score
        │
        ▼
Score saved with is_submitted=true, verified_by_partner=false
        │
        ▼
Push notification → Player B: "Player A submitted 285 pts. Verify?"
        │
        ├── Player B taps "Confirm"
        │   → verified_by_partner=true
        │   → Push → Player A: "Score verified!"
        │   → Score is final
        │
        ├── Player B taps "Dispute"
        │   → partner_disputed=true, dispute_notes saved
        │   → Push → Admin: "Disputed score between A and B"
        │   → Both scores go to admin queue
        │
        └── No response within 30 minutes
            → auto_locked=true
            → Push → Both players + admin
            → Score goes to admin queue
```

**30-minute auto-lock:** A background job (Supabase Edge Function or Vercel Cron) checks for unverified scores older than 30 minutes and auto-locks them. This prevents a missing partner from blocking the leaderboard indefinitely.

```typescript
// Vercel Cron: runs every 5 minutes
// vercel.json: { "crons": [{ "path": "/api/cron/auto-lock", "schedule": "*/5 * * * *" }] }

export async function GET() {
  const thirtyMinAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString();

  const { data: staleScores } = await supabase
    .from('scores')
    .select('id, player_id, round_id')
    .eq('is_submitted', true)
    .eq('verified_by_partner', false)
    .eq('auto_locked', false)
    .lt('submitted_at', thirtyMinAgo);

  for (const score of staleScores || []) {
    await supabase
      .from('scores')
      .update({ auto_locked: true, auto_locked_at: new Date().toISOString() })
      .eq('id', score.id);

    // Notify both players and admin
    await sendAutoLockNotification(score);
  }

  return Response.json({ locked: staleScores?.length || 0 });
}
```

---

## 9. Scoring Engine

### 9.1 Two Modes, One Interface

Both scoring modes share the same Score table and the same submission/verification flow. The difference is in the input UI and the score interpretation.

| | Hole-by-Hole (Strokes) | Round-Total (Points) |
|---|---|---|
| **Input** | Score per hole (1-15 per hole) | Two 9-hole point totals |
| **Total** | Sum of all holes | Sum of two 9-hole totals |
| **Better score** | Lower | Higher |
| **Leaderboard sort** | Ascending | Descending |
| **Typical range** | 36-90 (18 holes) | 270-600 (two 9-hole rounds) |
| **Offline storage** | `hole_scores[]` array | `nine_1_total` + `nine_2_total` |
| **Venues** | Independent venues, standard courses | Puttshack (RFID-based) |

### 9.2 Puttshack Point Reference

Stored as a constant in the app for the collapsible reference card on the scorecard screen:

```typescript
export const PUTTSHACK_POINTS = {
  1: 50,   // Hole-in-one
  2: 40,
  3: 35,
  4: 30,
  5: 25,
  6: 20,
  7: 18,
  8: 16,
  9: 15,   // 9+ shots all score 15
} as const;

export const SUPERTUBE_BONUS_MAX = 50;
// Actual Supertube bonus varies by hole and performance
```

### 9.3 Venue Configuration

When PL onboards a new venue, the admin sets:
- `scoring_mode`: 'strokes' or 'points'
- `leaderboard_sort`: 'asc' or 'desc'
- Courses with hole count and par (for stroke mode)

The mobile app reads the venue's scoring_mode to determine which scorecard UI to show and how to sort the leaderboard.

---

## 10. Maps & Analytics

### 10.1 Google Maps (Event Discovery)

Used for the league/event discovery screen (P15) and league detail screens showing venue location.

```typescript
// react-native-maps with Google provider
import MapView, { Marker } from 'react-native-maps';

// Show venues with active leagues near the player
<MapView
  provider="google"
  initialRegion={playerLocation}
>
  {venues.map(v => (
    <Marker
      key={v.id}
      coordinate={{ latitude: v.latitude, longitude: v.longitude }}
      title={v.name}
      onPress={() => navigateToVenueLeagues(v.id)}
    />
  ))}
</MapView>
```

Google Maps gives $200/month in free credit, which covers roughly 28,000 map loads — well beyond Phase 1 needs. The `locations` table stores lat/lng coordinates set during venue onboarding.

### 10.2 Firebase Analytics

Basic event tracking for understanding usage patterns during the pilot. No custom analytics dashboard — just Firebase's built-in reports.

**Events to track in Phase 1:**

| Event | When | Why |
|-------|------|-----|
| `league_viewed` | Player opens a league detail | Measure discovery funnel |
| `enrollment_started` | Player taps "Join League" | Measure payment conversion |
| `enrollment_completed` | Stripe webhook confirms payment | Track revenue |
| `score_submitted` | Player submits a score | Core engagement metric |
| `score_verified` | Partner verifies a score | Verification compliance rate |
| `score_disputed` | Partner disputes a score | Flag potential UX issues |
| `leaderboard_viewed` | Player views leaderboard | Engagement after scoring |
| `qr_code_scanned` | Deep link from venue QR code | Measure venue signage effectiveness |

```typescript
import analytics from '@react-native-firebase/analytics';
await analytics().logEvent('score_submitted', {
  scoring_mode: 'points',
  league_id: leagueId,
  venue: 'puttshack_west_midtown',
});
```

---

## 11. Access Control Model

### 11.1 Key Constraint: No Venue Admin Access

Venues do not get admin access. PL controls all league management centrally. This is a confirmed business decision, not a technical limitation. The architecture reflects this:

- There is no "venue manager" role in the system
- The `is_admin` flag on the player record is the only access gate
- Admin promotion happens via direct database update by PL staff — no self-service
- All league creation, pairing, round control, and score overrides are PL-only operations

### 11.2 Role Matrix

| Action | Player | Admin |
|--------|--------|-------|
| View leagues and events | Yes | Yes |
| Enroll in a league | Yes | Yes |
| Enter own scores | Yes | Yes |
| Verify partner's score | Yes | Yes |
| View leaderboards | Yes | Yes |
| Create/edit leagues | No | Yes |
| Start/end rounds | No | Yes |
| Generate pairings | No | Yes |
| Override any score | No | Yes |
| Send broadcast notifications | No | Yes |
| Onboard new venues | No | Yes |
| View all scores across events | No | Yes |

---

## 12. Integration Hooks (Future-Proofing)

### 12.1 Fever Integration (if partnership closes)

The architecture supports adding Fever without restructuring. The integration point is a single webhook endpoint:

```
POST /api/integrations/fever/webhook
  → Receives ticket purchase data from Fever
  → Creates or finds player record (by email)
  → Creates enrollment record with payment_status = 'paid_via_fever'
  → Sends welcome push notification
```

The `enrollments` table already supports this — `stripe_payment_intent_id` would be null for Fever-originated enrollments, replaced by a `fever_ticket_id` field added when needed. No structural changes to the schema.

### 12.2 WeLevel / Website Integration

If the puttersleague.com website captures leads or registrations, they flow through the same API:

```
POST /api/players/register
  → Creates player record
  → Optionally enrolls in a specific league (if league_id provided)
  → Returns deep link to download the app
```

This endpoint exists regardless of who builds the website. The player database is the single source of truth.

### 12.3 Puttshack Score Entry (Awaiting Owner Decision)

Three options were proposed to owners for how Puttshack RFID scores get into the PL app. The architecture supports all three without changes:

- **Option A (player self-report):** Player reads point total from venue scoreboard, enters into the round-total scorecard. Partner verifies. This is the current default path — no additional integration needed.
- **Option B (event person enters):** Puttshack's event staff enters scores via an admin screen. Already supported by admin score entry flows.
- **Option C (photo verification):** Player enters total + uploads a photo of the scoreboard. The `score_photos` table and Supabase Storage already handle this. Photo is attached for admin review if disputed.

The recommended approach (A as primary, C as dispute fallback) requires zero additional architecture.

---

## 13. Environment & Deployment

### 13.1 Environment Variables

```bash
# Mobile app (.env)
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
EXPO_PUBLIC_GOOGLE_MAPS_KEY=AIza...

# Vercel API (.env on Vercel dashboard)
SUPABASE_URL=https://xxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...        # Bypasses RLS — server-side only
STRIPE_SECRET_KEY=sk_live_...
STRIPE_WEBHOOK_SECRET=whsec_...
EXPO_ACCESS_TOKEN=...                    # For sending push notifications
```

### 13.2 Deployment Pipeline

```
Local development
  → git push to GitHub
  → Vercel auto-deploys API (preview on PR, production on main)
  → EAS Build for mobile (expo build for TestFlight / Play Store)
  → Supabase migrations via CLI (supabase db push)
```

**Branch strategy:** Single `main` branch with feature branches for each build block. No staging environment for Phase 1 — Vercel preview deployments and Supabase's local dev mode are sufficient.

### 13.3 Testing Strategy

- **Unit tests:** Vitest for scoring calculations, leaderboard computation, validation logic
- **API tests:** Supertest for Vercel API routes against a test Supabase project
- **Device testing:** Manual on physical iPhone + Android device. Expo Go for fast iteration; EAS dev builds for native features (push notifications, Apple Sign-In)
- **Offline testing:** Airplane mode on physical device, enter scores, reconnect, verify sync
- **Payment testing:** Stripe test mode with test card numbers throughout development; switch to live mode only for pilot

---

## 14. Security Considerations

### 14.1 What's Handled by the Stack

- **Auth** — Supabase Auth handles JWT tokens, session refresh, and OAuth flows. No custom auth code.
- **Database access** — RLS policies ensure players can only read/write their own data. Admin operations go through the service_role key on Vercel (never exposed to the client).
- **Payment security** — Stripe handles all card data. The app never sees card numbers. Webhook signatures verify Stripe events are legitimate.
- **API protection** — All Vercel API routes validate the Supabase JWT before processing.

### 14.2 What Needs Manual Attention

- **Admin role escalation** — the `is_admin` flag is set directly in Supabase. There's no self-service admin promotion. Only PL staff with database access can grant admin.
- **Rate limiting** — Vercel's built-in rate limiting for API routes. Add custom rate limiting on score submission if abuse appears during pilot.
- **Score tampering** — the partner verification system is the primary anti-cheating layer. Photo evidence (option c from the score entry proposal) adds a secondary layer if needed.
- **Deep link hijacking** — use Universal Links / App Links with verified domain association to prevent other apps from intercepting the puttersleague.com/join/* URLs.

---

## 15. What This Architecture Does NOT Cover (Phase 2+)

These are explicitly deferred and should not be built into Phase 1:

- **Web admin dashboard** — Phase 1 admin controls are in-app only
- **Per-location and national leaderboards** — requires the normalization formula
- **Advanced pairing logic** — Phase 1 is random only
- **Fever/WeLevel integration** — webhooks will be added if partnerships close
- **Multi-language support** — English only for Phase 1
- **Analytics beyond Firebase** — basic event tracking is sufficient for pilot
- **CDN / image optimization** — Supabase Storage is sufficient at pilot scale
- **Automated backups** — Supabase handles this on their Pro plan; free tier has daily backups

---

## Quick Reference: Key Technical Decisions

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Routing | Expo Router (file-based) | Convention over configuration, matches Next.js mental model |
| State management | Zustand | Minimal boilerplate, TypeScript-first, persistence middleware |
| Offline storage | Expo SQLite | Mature, fast, works offline. Scores save locally first. |
| Client-side DB | Direct Supabase client | Fewer hops for reads. RLS handles authorization. |
| Server-side logic | Next.js API routes on Vercel | Serverless, auto-scales, deploys on push |
| Auth | Supabase Auth | Apple + Google + email, JWT-based, free tier |
| Payments | Stripe Checkout (hosted) | PCI compliant, no card handling, exempt from App Store 30% |
| Real-time | Supabase Realtime (WebSocket) | Built-in, no additional service needed |
| Push notifications | Expo Notifications + FCM/APNs | Expo abstracts platform differences |
| Leaderboard computation | Query-time (no materialized views) | Simpler at Phase 1 scale (<200 players/event) |
| Conflict resolution | Admin-always-wins | Simple, deterministic, matches business rules |
| Admin access | Boolean flag on player record | No separate admin app or login |
| File storage | Supabase Storage | Score photos, avatars. S3-compatible, integrated with RLS |
