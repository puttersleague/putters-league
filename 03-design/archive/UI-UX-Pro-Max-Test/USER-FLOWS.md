# Putters League — User Flows

All primary user flows for the mini golf league app.

---

## Flow 1: Event Registration

**Goal:** A player finds an upcoming event and registers to participate.

**Precondition:** User has an account and is logged in.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  [Home Screen]                                              │
│       │                                                     │
│       │ Sees "Upcoming Events" section                      │
│       │ (or taps Events tab in bottom nav)                  │
│       ▼                                                     │
│  [Events List Screen]                                       │
│       │                                                     │
│       │ Browses upcoming events                             │
│       │ Each card shows: date, course name,                 │
│       │ spots remaining, registration status                │
│       │                                                     │
│       │ Taps an event card                                  │
│       ▼                                                     │
│  [Event Detail Screen]                                      │
│       │                                                     │
│       │ Sees: date, time, course, map link,                 │
│       │ format (stroke/match), entry fee,                   │
│       │ registered players, spots left                      │
│       │                                                     │
│       │ Taps "Register" button (primary CTA)                │
│       ▼                                                     │
│  [Registration Confirmation Sheet]                          │
│       │                                                     │
│       │ Bottom sheet shows:                                 │
│       │   - Event summary (name, date, fee)                 │
│       │   - "Confirm Registration" button                   │
│       │   - "Cancel" text button                            │
│       │                                                     │
│       │ Taps "Confirm Registration"                         │
│       ▼                                                     │
│  [Success State]                                            │
│       │                                                     │
│       │ Button changes to checkmark + "Registered"          │
│       │ Toast: "You're in! See you on [date]."              │
│       │ Event card on list now shows "Registered" badge     │
│       │ Event added to Home screen "My Upcoming Events"     │
│       │                                                     │
│       │ Optional: "Add to Calendar" action appears          │
│       ▼                                                     │
│  [Home Screen — updated]                                    │
│       Event now visible in "My Upcoming Events"             │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Edge Cases

| Scenario                  | Handling                                                  |
|---------------------------|-----------------------------------------------------------|
| Event is full             | "Register" button replaced with "Join Waitlist"           |
| Already registered        | Button shows "Registered" (disabled) + "Withdraw" ghost button |
| Registration closes       | Button disabled: "Registration Closed"                    |
| Network error on submit   | Error toast with "Retry" action; button re-enabled        |
| User not logged in        | Redirect to login, then return to event detail            |

### Withdraw Sub-flow

```
[Event Detail — Registered] → Tap "Withdraw"
    → Confirmation dialog: "Withdraw from [Event Name]?"
    → Confirm → Success toast: "Registration cancelled"
    → Event removed from "My Upcoming Events"
```

---

## Flow 2: Live Score Tracking at an Event

**Goal:** During an event, a player enters their score hole by hole.

**Precondition:** User is registered for the event. Event day has arrived.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  [Home Screen — Event Day]                                  │
│       │                                                     │
│       │ "My Upcoming Events" shows today's event            │
│       │ with prominent "Start Scoring" button               │
│       │ (or auto-prompt via notification)                   │
│       │                                                     │
│       │ Taps "Start Scoring"                                │
│       ▼                                                     │
│  [Scorecard Screen]                                         │
│       │                                                     │
│       │ Shows full 18-hole grid:                            │
│       │   - Hole number + par for each                      │
│       │   - Score entry cells (tap to set)                  │
│       │   - Running total at bottom                         │
│       │   - +/- vs par running tally                        │
│       │                                                     │
│       │ Taps a hole cell (e.g., Hole 1)                     │
│       ▼                                                     │
│  [Score Entry — Inline]                                     │
│       │                                                     │
│       │ Cell expands or stepper appears:                    │
│       │   - Tap +/- to adjust score                         │
│       │   - Default starts at par value                     │
│       │   - Min: 1, Max: 10                                 │
│       │   - Color changes based on vs-par                   │
│       │     (green = under, gray = par,                     │
│       │      orange = over, red = double bogey+)            │
│       │                                                     │
│       │ Taps next hole or taps away to confirm              │
│       ▼                                                     │
│  [Scorecard — Updated]                                      │
│       │                                                     │
│       │ Score saved locally + synced when online            │
│       │ Running total updates                               │
│       │ Progress indicator: "6 of 18 holes completed"       │
│       │                                                     │
│       │ ... repeats for each hole ...                       │
│       │                                                     │
│       │ After Hole 18 entry:                                │
│       ▼                                                     │
│  [Scorecard Complete — Review]                              │
│       │                                                     │
│       │ Full scorecard summary:                             │
│       │   - All 18 holes with scores                        │
│       │   - Total score + vs par                            │
│       │   - Highlights (best hole, worst hole)              │
│       │   - "Submit Scorecard" primary CTA                  │
│       │   - "Edit Scores" secondary action                  │
│       │                                                     │
│       │ Taps "Submit Scorecard"                             │
│       ▼                                                     │
│  [Submission Confirmation]                                  │
│       │                                                     │
│       │ Confirmation dialog:                                │
│       │   "Submit your score of 52 (+4)?"                   │
│       │   "Scores cannot be changed after submission."      │
│       │   [Submit] [Go Back]                                │
│       │                                                     │
│       │ Taps "Submit"                                       │
│       ▼                                                     │
│  [Score Submitted — Success]                                │
│       │                                                     │
│       │ Success screen with:                                │
│       │   - Animated checkmark                              │
│       │   - Final score display (large)                     │
│       │   - "View Leaderboard" button                       │
│       │   - "Back to Home" button                           │
│       │                                                     │
└─────────────────────────────────────────────────────────────┘
```

### Score Entry Interaction Detail

```
Tap hole cell → Cell highlights with primary border
    → Stepper appears: [ - ]  4  [ + ]
    → Each tap: score animates (spring pop) + color updates
    → Tap outside cell or swipe to next → score confirmed
    → Haptic feedback on each increment
```

### Edge Cases

| Scenario                     | Handling                                                 |
|------------------------------|----------------------------------------------------------|
| Offline during event         | Scores saved locally, synced when connection restored. Banner: "Offline — scores will sync automatically" |
| Accidental score entry       | Tap cell again to re-enter stepper and adjust            |
| Leave app mid-round          | Scorecard persisted locally, resume on return            |
| Edit after partial submit    | Tap any completed hole to re-open stepper (pre-submission only) |
| Hole-in-one                  | Special animation + gold highlight on the cell           |
| Event not started yet        | Scorecard visible but entry disabled: "Scoring opens at [time]" |

---

## Flow 3: Season Progress

**Goal:** A player reviews their performance across the season.

**Precondition:** User has completed at least one event.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  [Home Screen]                                              │
│       │                                                     │
│       │ "Season Snapshot" card shows:                       │
│       │   - Current rank + points                           │
│       │   - Events played / total                           │
│       │   - Mini trend line (last 5 events)                 │
│       │                                                     │
│       │ Taps card or "Leaderboard" tab                      │
│       ▼                                                     │
│  [Leaderboard Screen]                                       │
│       │                                                     │
│       │ Season standings table:                             │
│       │   Rank | Name | Events | Avg | Total Pts            │
│       │   Current user row highlighted                      │
│       │                                                     │
│       │ Toggle: "Season" / "Last Event"                     │
│       │ Filter: by division (if applicable)                 │
│       │                                                     │
│       │ Taps own row (or "My Stats" action)                 │
│       ▼                                                     │
│  [Player Stats Screen]                                      │
│       │                                                     │
│       │ Section 1: Season Summary Cards                     │
│       │   ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│       │   │ Events   │ │ Avg Score│ │  Best    │           │
│       │   │   8/12   │ │   51.3   │ │   47     │           │
│       │   │ played   │ │ per event│ │  score   │           │
│       │   └──────────┘ └──────────┘ └──────────┘           │
│       │                                                     │
│       │ Section 2: Score Trend (Line Chart)                 │
│       │   X = event dates, Y = total score                  │
│       │   Shows improvement/decline over time               │
│       │   Tap data point → tooltip with event details       │
│       │                                                     │
│       │ Section 3: Performance Breakdown                    │
│       │   - Holes under par: 42%                            │
│       │   - Holes at par: 35%                               │
│       │   - Holes over par: 23%                             │
│       │   (Waffle chart or horizontal stacked bar)          │
│       │                                                     │
│       │ Section 4: Event History                            │
│       │   List of past events:                              │
│       │   [Date] [Course] [Score] [+/-] [Rank]             │
│       │                                                     │
│       │ Taps a past event                                   │
│       ▼                                                     │
│  [Past Event Scorecard]                                     │
│       │                                                     │
│       │ Read-only scorecard from that event                 │
│       │ Shows hole-by-hole scores with par comparison       │
│       │ Event leaderboard position                          │
│       │                                                     │
└─────────────────────────────────────────────────────────────┘
```

### Edge Cases

| Scenario                    | Handling                                                  |
|-----------------------------|-----------------------------------------------------------|
| No events completed yet     | Empty state: "Play your first event to see your stats!" + link to Events |
| Only 1 event completed      | Stats show single event data; trend line hidden (needs 2+ points) |
| Season hasn't started       | "Season starts [date]" + countdown or upcoming events     |
| Mid-season join             | Stats only reflect events since joining; note displayed   |

---

## Flow 4: Onboarding (New User)

**Goal:** A new user creates an account and joins the league.

```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│  [Welcome Screen]                                           │
│       │                                                     │
│       │ App logo + tagline                                  │
│       │ "Track your mini golf game"                         │
│       │                                                     │
│       │ [Create Account] — primary CTA                      │
│       │ [Sign In] — secondary                               │
│       ▼                                                     │
│  [Create Account Screen]                                    │
│       │                                                     │
│       │ Fields:                                              │
│       │   - Display Name *                                  │
│       │   - Email *                                         │
│       │   - Password * (with show/hide toggle)              │
│       │                                                     │
│       │ Inline validation on blur                           │
│       │ Required fields marked with asterisk                │
│       │                                                     │
│       │ Taps "Create Account"                               │
│       ▼                                                     │
│  [Join a League Screen]                                     │
│       │                                                     │
│       │ Enter league code or browse public leagues          │
│       │ (Skip option: "I'll do this later")                 │
│       │                                                     │
│       │ Enters code → validates → shows league name         │
│       │ Taps "Join"                                         │
│       ▼                                                     │
│  [Home Screen — First Time]                                 │
│       │                                                     │
│       │ Welcome message with user's name                    │
│       │ Upcoming events for the league                      │
│       │ Prompt to register for next event                   │
│       │                                                     │
└─────────────────────────────────────────────────────────────┘
```

---

## Flow 5: Quick Actions from Home

**Goal:** Overview of all entry points from the Home screen.

```
┌──────────────────────────────────────────┐
│              HOME SCREEN                 │
│                                          │
│  ┌─ My Upcoming Events ───────────────┐  │
│  │  [Event Card] → Event Detail       │  │
│  │  [Start Scoring] → Scorecard       │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌─ Season Snapshot ──────────────────┐  │
│  │  Rank: #4 | Pts: 186              │  │
│  │  Tap → Player Stats               │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌─ Recent Results ───────────────────┐  │
│  │  Last event: Pirate's Cove, 49    │  │
│  │  Tap → Past Event Scorecard       │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌─ League Feed ──────────────────────┐  │
│  │  "Jane scored a hole-in-one!"     │  │
│  │  "New event: Volcano Valley 4/15" │  │
│  └────────────────────────────────────┘  │
│                                          │
│  ┌────┬────┬────┬────┬────┐              │
│  │Home│Evts│Card│Lead│Prof│              │
│  └────┴────┴────┴────┴────┘              │
└──────────────────────────────────────────┘
```

---

## Navigation Map

```
Bottom Tab Bar
├── Home
│   ├── My Upcoming Events → Event Detail → Register / Start Scoring
│   ├── Season Snapshot → Player Stats
│   ├── Recent Results → Past Event Scorecard
│   └── League Feed (inline)
│
├── Events
│   ├── Upcoming Events List → Event Detail → Register
│   └── Past Events List → Past Event Detail → Scorecard (read-only)
│
├── Scorecard (active event)
│   ├── Hole-by-hole entry
│   ├── Review & Submit
│   └── Score Submitted → Leaderboard
│
├── Leaderboard
│   ├── Season Standings
│   ├── Last Event Results
│   └── Player Stats (tap any player)
│
└── Profile
    ├── My Stats (same as Player Stats)
    ├── League Info
    ├── Settings (notifications, theme)
    └── Sign Out
```

---

## State Diagram: Event Lifecycle (User Perspective)

```
[Upcoming]
    │
    │ User registers
    ▼
[Registered]
    │
    │ User withdraws ──→ [Upcoming] (re-registerable)
    │
    │ Event day arrives
    ▼
[Scoring Open]
    │
    │ User enters scores hole by hole
    ▼
[Scorecard Complete]
    │
    │ User submits
    ▼
[Submitted]
    │
    │ Results finalized
    ▼
[Completed] → viewable in Event History + Player Stats
```
