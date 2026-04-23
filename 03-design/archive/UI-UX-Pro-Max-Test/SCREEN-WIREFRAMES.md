# Putters League — Screen Wireframes

ASCII wireframes for all key screens. Reference DESIGN-SYSTEM.md for colors, spacing, and component specs.

---

## 1. Home Screen

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│  ← Status bar
├──────────────────────────────────┤
│                                  │
│  Putters League        [avatar]  │  ← h2, profile tap
│  Good morning, Josh              │  ← body, text.secondary
│                                  │
│ ┌──────────────────────────────┐ │
│ │ ★ MY UPCOMING EVENTS        │ │  ← section header
│ ├──────────────────────────────┤ │
│ │ ┌──────────────────────────┐ │ │
│ │ │  Pirate's Cove Classic   │ │ │  ← h3
│ │ │  Sat, Apr 12 · 2:00 PM  │ │ │  ← caption
│ │ │  8/16 spots filled       │ │ │  ← caption, text.secondary
│ │ │                          │ │ │
│ │ │  [  Start Scoring  ]     │ │ │  ← primary button (event day)
│ │ └──────────────────────────┘ │ │
│ │ ┌──────────────────────────┐ │ │
│ │ │  Volcano Valley Open     │ │ │
│ │ │  Sat, Apr 26 · 1:00 PM  │ │ │
│ │ │  [Registered] badge      │ │ │  ← success badge
│ │ └──────────────────────────┘ │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  SEASON SNAPSHOT             │ │
│ ├──────────────────────────────┤ │
│ │  Rank        Avg Score       │ │
│ │  #4          51.3            │ │  ← display size numbers
│ │                              │ │
│ │  ▁▂▃▂▄▅▃▆  ← mini sparkline │ │
│ │  8 of 12 events played       │ │  ← caption
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  RECENT RESULTS              │ │
│ ├──────────────────────────────┤ │
│ │  Pirate's Cove · Mar 29     │ │
│ │  Score: 49 (-2) · Rank: 2nd │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  LEAGUE FEED                 │ │
│ ├──────────────────────────────┤ │
│ │  Jane scored a hole-in-one!  │ │
│ │  2h ago                      │ │
│ │ ─────────────────────────── │ │
│ │  New event: Tiki Island 5/3  │ │
│ │  5h ago                      │ │
│ └──────────────────────────────┘ │
│                                  │
├──────────────────────────────────┤
│ [Home] [Events] [Card] [Lead] [Me]│ ← bottom nav
│   ●                              │   active = filled dot
└──────────────────────────────────┘
```

---

## 2. Events List Screen

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│                                  │
│  Events                          │  ← h1
│                                  │
│  [Upcoming]  [Past]              │  ← tab pills, active = filled
│                                  │
│ ┌──────────────────────────────┐ │
│ │  APR 12                      │ │  ← date badge (accent bg)
│ │  Pirate's Cove Classic       │ │  ← h3
│ │  Stroke Play · $10 entry     │ │  ← caption
│ │  8/16 spots · 2:00 PM        │ │  ← caption
│ │                   [Register] │ │  ← primary button (small)
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  APR 26                      │ │
│ │  Volcano Valley Open         │ │
│ │  Stroke Play · $10 entry     │ │
│ │  12/16 spots · 1:00 PM       │ │
│ │                [Registered ✓]│ │  ← success state
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  MAY 3                       │ │
│ │  Tiki Island Invitational    │ │
│ │  Match Play · $15 entry      │ │
│ │  3/16 spots · 10:00 AM       │ │
│ │                   [Register] │ │
│ └──────────────────────────────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  MAY 17                      │ │
│ │  Shipwreck Showdown          │ │
│ │  Stroke Play · $10 entry     │ │
│ │  16/16 spots · 2:00 PM       │ │
│ │              [Join Waitlist]  │ │  ← full event variant
│ └──────────────────────────────┘ │
│                                  │
├──────────────────────────────────┤
│ [Home] [Events] [Card] [Lead] [Me]│
│           ●                      │
└──────────────────────────────────┘
```

---

## 3. Event Detail Screen

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│ ← Back                          │  ← chevron-left + "Events"
│                                  │
│  Pirate's Cove Classic          │  ← h1
│  Saturday, April 12 · 2:00 PM   │  ← body
│                                  │
│ ┌──────────────────────────────┐ │
│ │  FORMAT        ENTRY FEE     │ │
│ │  Stroke Play   $10           │ │
│ ├──────────────────────────────┤ │
│ │  COURSE        HOLES         │ │
│ │  Pirate's Cove 18            │ │
│ └──────────────────────────────┘ │
│                                  │
│  [  View Course Map  ]          │  ← ghost button, opens map
│                                  │
│ ─────────────────────────────── │
│                                  │
│  Registered Players (8/16)       │  ← h2
│                                  │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐   │
│  │ JD │ │ SM │ │ KL │ │ AR │   │  ← avatar circles
│  │Jane│ │Sam │ │Kim │ │Alex│   │     with initials
│  └────┘ └────┘ └────┘ └────┘   │
│  ┌────┐ ┌────┐ ┌────┐ ┌────┐   │
│  │ BP │ │ TC │ │ MR │ │ LW │   │
│  └────┘ └────┘ └────┘ └────┘   │
│                                  │
│  8 spots remaining               │  ← caption
│                                  │
│                                  │
│  ┌──────────────────────────────┐│
│  │     [   Register   ]        ││  ← primary button, full width
│  └──────────────────────────────┘│
│                                  │  ← safe area padding
└──────────────────────────────────┘
```

---

## 4. Scorecard Screen (Active Event)

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│ ← Back        Pirate's Cove     │
│               6 of 18 holes     │  ← progress caption
│                                  │
│  ┌─────────────────────────────┐ │
│  │  FRONT NINE                 │ │
│  ├────┬────┬────┬────┬────┬────┤ │
│  │  1 │  2 │  3 │  4 │  5 │  6 │ │  ← hole numbers
│  │ p3 │ p4 │ p3 │ p5 │ p3 │ p4 │ │  ← par values (small)
│  ├────┼────┼────┼────┼────┼────┤ │
│  │  3 │  4 │  2 │  5 │  4 │  · │ │  ← entered scores
│  │ =  │ =  │ -1 │ =  │ +1 │    │ │  ← vs par indicator
│  │gray│gray│grn │gray│org │    │ │  ← color coding
│  ├────┼────┼────┼────┼────┼────┤ │
│  │  7 │  8 │  9 │    │    │    │ │
│  │ p3 │ p4 │ p3 │    │    │OUT │ │
│  ├────┼────┼────┼────┼────┼────┤ │
│  │  · │  · │  · │    │    │ 18 │ │  ← front 9 total
│  └────┴────┴────┴────┴────┴────┘ │
│                                  │
│  ┌─────────────────────────────┐ │
│  │  BACK NINE                  │ │
│  ├────┬────┬────┬────┬────┬────┤ │
│  │ 10 │ 11 │ 12 │ 13 │ 14 │ 15 │ │
│  │ p4 │ p3 │ p4 │ p3 │ p5 │ p3 │ │
│  ├────┼────┼────┼────┼────┼────┤ │
│  │  · │  · │  · │  · │  · │  · │ │  ← dots = not yet entered
│  ├────┼────┼────┼────┼────┼────┤ │
│  │ 16 │ 17 │ 18 │    │    │    │ │
│  │ p4 │ p3 │ p4 │    │    │ IN │ │
│  ├────┼────┼────┼────┼────┼────┤ │
│  │  · │  · │  · │    │    │  — │ │
│  └────┴────┴────┴────┴────┴────┘ │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  TOTAL    18    +0  par      │ │  ← running total bar
│ │           (6 holes in)       │ │     (sticky bottom)
│ └──────────────────────────────┘ │
│                                  │
├──────────────────────────────────┤
│ [Home] [Events] [Card] [Lead] [Me]│
│                  ●               │
└──────────────────────────────────┘
```

### Score Entry Stepper (expanded on cell tap)

```
┌──────────────────────────────────┐
│                                  │
│         Hole 7 · Par 3           │
│                                  │
│       [ - ]    3    [ + ]        │  ← stepper controls
│                                  │
│           Par (=)                │  ← live vs-par label
│                                  │
│         [  Done  ]               │  ← confirm button
│                                  │
└──────────────────────────────────┘
```

---

## 5. Scorecard Review (Pre-Submit)

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│ ← Back       Review Scorecard    │
│                                  │
│           ┌──────────┐           │
│           │          │           │
│           │    52    │           │  ← display size, primary
│           │   +4     │           │  ← vs par, orange
│           │          │           │
│           └──────────┘           │
│                                  │
│  Front 9: 25 (+1)  Back 9: 27 (+3) │
│                                  │
│ ┌──────────────────────────────┐ │
│ │  HIGHLIGHTS                  │ │
│ │  Best:  Hole 3 — 2 (birdie) │ │  ← green accent
│ │  Worst: Hole 14 — 7 (+2)    │ │  ← red accent
│ │  Pars:  11 of 18             │ │
│ └──────────────────────────────┘ │
│                                  │
│  Full Scorecard ▼                │  ← expandable section
│ ┌────┬────┬────┬────┬────┬────┐  │
│ │  1 │  2 │  3 │  4 │  5 │  6 │  │
│ │  3 │  4 │  2 │  5 │  4 │  4 │  │
│ ├────┼────┼────┼────┼────┼────┤  │
│ │  7 │  8 │  9 │    │    │OUT │  │
│ │  3 │  5 │  4 │    │    │ 25 │  │  ← ... continues
│ └────┴────┴────┴────┴────┴────┘  │
│                                  │
│  [  Edit Scores  ]               │  ← ghost button
│                                  │
│  ┌──────────────────────────────┐│
│  │   [  Submit Scorecard  ]     ││  ← accent button, full width
│  └──────────────────────────────┘│
│                                  │
└──────────────────────────────────┘
```

---

## 6. Leaderboard Screen

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│                                  │
│  Leaderboard                     │  ← h1
│                                  │
│  [Season]  [Last Event]          │  ← tab pills
│                                  │
│ ┌──────────────────────────────┐ │
│ │  RK  NAME          AVG  PTS │ │  ← column headers (caption)
│ ├──────────────────────────────┤ │
│ │  1   Jane D.       48.2 210 │ │  ← gold rank icon
│ │  2   Sam M.        49.1 198 │ │  ← silver rank icon
│ │  3   Kim L.        50.0 192 │ │  ← bronze rank icon
│ ├──────────────────────────────┤ │  ← divider
│ │▌ 4   Josh S.       51.3 186 │ │  ← YOUR ROW (primary left
│ │▌     (You)                   │ │     border highlight)
│ ├──────────────────────────────┤ │
│ │  5   Alex R.       51.8 180 │ │
│ │  6   Beth P.       52.4 174 │ │
│ │  7   Tom C.        53.1 168 │ │
│ │  8   Maya R.       53.5 162 │ │
│ │  9   Leo W.        54.2 156 │ │
│ │ 10   Cris F.       55.0 150 │ │
│ │ 11   Pat H.        55.4 144 │ │
│ │ 12   Dana K.       56.1 138 │ │
│ └──────────────────────────────┘ │
│                                  │
│  Tap a player to view stats      │  ← helper text, caption
│                                  │
├──────────────────────────────────┤
│ [Home] [Events] [Card] [Lead] [Me]│
│                          ●       │
└──────────────────────────────────┘
```

---

## 7. Player Stats Screen

```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│ ← Back                          │
│                                  │
│  ┌────┐                         │
│  │ JS │  Josh S.                │  ← avatar + h1
│  └────┘  Rank #4 · 186 pts     │  ← body, text.secondary
│                                  │
│ ┌────────┐ ┌────────┐ ┌────────┐│
│ │Events  │ │Avg     │ │Best    ││
│ │  8/12  │ │ 51.3   │ │  47   ││  ← stat cards, display nums
│ │played  │ │per game│ │score  ││
│ └────────┘ └────────┘ └────────┘│
│                                  │
│  SCORE TREND                     │  ← h2
│ ┌──────────────────────────────┐ │
│ │  56 ┤                        │ │
│ │  54 ┤        *               │ │
│ │  52 ┤  *  *     *     *     │ │  ← line chart
│ │  50 ┤     *        *        │ │
│ │  48 ┤                    *  │ │
│ │  46 ┤                       │ │
│ │     └──┬──┬──┬──┬──┬──┬──┬─ │ │
│ │       E1 E2 E3 E4 E5 E6 E7 E8│ │
│ └──────────────────────────────┘ │
│                                  │
│  PERFORMANCE                     │  ← h2
│ ┌──────────────────────────────┐ │
│ │  Under par  ████████░░░ 42% │ │  ← horizontal stacked bar
│ │  At par     ███████░░░░ 35% │ │
│ │  Over par   █████░░░░░░ 23% │ │
│ └──────────────────────────────┘ │
│                                  │
│  EVENT HISTORY                   │  ← h2
│ ┌──────────────────────────────┐ │
│ │  Mar 29  Pirate's Cove      │ │
│ │          49 (-2) · 2nd      │ │  ← green for under par
│ ├──────────────────────────────┤ │
│ │  Mar 15  Volcano Valley     │ │
│ │          54 (+3) · 6th      │ │  ← orange for over par
│ ├──────────────────────────────┤ │
│ │  Mar 1   Tiki Island        │ │
│ │          51 (+1) · 4th      │ │
│ └──────────────────────────────┘ │
│  Show all events ▼               │
│                                  │
└──────────────────────────────────┘
```

---

## 8. Registration Confirmation (Bottom Sheet)

```
                    ┌──────────────────────────────────┐
                    │  ──────  (drag handle)            │
                    │                                  │
                    │  Confirm Registration             │  ← h2
                    │                                  │
                    │  Pirate's Cove Classic            │  ← h3
                    │  Saturday, April 12 · 2:00 PM    │  ← body
                    │  Entry fee: $10                   │  ← body
                    │                                  │
                    │  ┌────────────────────────────┐   │
                    │  │  [  Confirm Registration  ]│   │  ← primary button
                    │  └────────────────────────────┘   │
                    │                                  │
                    │  Cancel                           │  ← ghost text button
                    │                                  │  ← safe area
                    └──────────────────────────────────┘
```

---

## 9. Score Submitted Success Screen

```
┌──────────────────────────────────┐
│                                  │
│                                  │
│                                  │
│           ┌──────┐               │
│           │  ✓   │               │  ← animated check (primary)
│           └──────┘               │
│                                  │
│        Score Submitted!          │  ← h1, centered
│                                  │
│           ┌──────┐               │
│           │  52  │               │  ← display size
│           │  +4  │               │  ← vs par
│           └──────┘               │
│                                  │
│    Pirate's Cove Classic         │  ← body, centered
│    April 12, 2026                │  ← caption, centered
│                                  │
│                                  │
│  [  View Leaderboard  ]         │  ← primary button
│                                  │
│  Back to Home                    │  ← ghost text button
│                                  │
│                                  │
└──────────────────────────────────┘
```

---

## 10. Empty States

### No Upcoming Events
```
┌──────────────────────────────────┐
│                                  │
│         [calendar icon]          │
│                                  │
│     No upcoming events           │  ← h3, centered
│     Check back soon for new      │  ← body, text.secondary
│     events to join.              │
│                                  │
│     [  Browse Events  ]         │  ← secondary button
│                                  │
└──────────────────────────────────┘
```

### No Stats Yet
```
┌──────────────────────────────────┐
│                                  │
│          [trophy icon]           │
│                                  │
│     No stats yet                 │  ← h3, centered
│     Play your first event to     │  ← body, text.secondary
│     start tracking your game.    │
│                                  │
│     [  Find an Event  ]         │  ← primary button
│                                  │
└──────────────────────────────────┘
```

### Offline State
```
┌──────────────────────────────────┐
│ ▓ Offline — scores will sync ▓▓ │  ← warning banner
├──────────────────────────────────┤
│                                  │
│  (scorecard content continues    │
│   normally — local-first)        │
│                                  │
└──────────────────────────────────┘
```

---

## 11. Onboarding Screens

### Welcome
```
┌──────────────────────────────────┐
│                                  │
│                                  │
│                                  │
│          [app logo]              │
│                                  │
│       Putters League             │  ← h1, centered
│                                  │
│    Track your mini golf game.    │  ← body, centered
│    Compete with friends.         │
│    Improve every round.          │
│                                  │
│                                  │
│  [     Create Account     ]     │  ← primary button
│                                  │
│       Already have an account?   │
│       Sign In                    │  ← text link, secondary color
│                                  │
│                                  │
└──────────────────────────────────┘
```

### Create Account
```
┌──────────────────────────────────┐
│ ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓│
├──────────────────────────────────┤
│ ← Back                          │
│                                  │
│  Create Account                  │  ← h1
│                                  │
│  Display Name *                  │  ← label
│  ┌──────────────────────────────┐│
│  │                              ││  ← text input
│  └──────────────────────────────┘│
│                                  │
│  Email *                         │
│  ┌──────────────────────────────┐│
│  │                              ││  ← email input
│  └──────────────────────────────┘│
│                                  │
│  Password *                      │
│  ┌────────────────────────┬─────┐│
│  │                        │ Eye ││  ← password + toggle
│  └────────────────────────┴─────┘│
│  Min 8 characters                │  ← helper text, caption
│                                  │
│                                  │
│  [    Create Account    ]       │  ← primary button
│                                  │
│                                  │
└──────────────────────────────────┘
```
