# Putters League — User & System Flows (Mermaid)

Open this file in any Markdown previewer that supports Mermaid (VS Code with Mermaid extension, GitHub, or paste diagrams into [mermaid.live](https://mermaid.live) to see them rendered).

---

## Flow 1: Event Registration

```mermaid
flowchart TD
    A[Home Screen] -->|Sees Upcoming Events or taps Events tab| B[Events List Screen]
    B -->|Taps event card| C[Event Detail Screen]
    C -->|Taps Register| D[Registration Confirmation Sheet]
    C -->|Event full| E[Join Waitlist]
    C -->|Already registered| F["Registered (disabled) + Withdraw option"]
    D -->|Confirms| G[Success State]
    D -->|Cancels| C
    G -->|Event added to My Upcoming Events| H[Home Screen — Updated]

    F -->|Taps Withdraw| I[Confirmation Dialog]
    I -->|Confirms| A
```

---

## Flow 2: Live Score Tracking

```mermaid
flowchart TD
    A[Home Screen — Event Day] -->|Taps Start Scoring| B[Scorecard Screen]
    B -->|Taps hole cell| C[Score Entry — Stepper]
    C -->|"+/- to adjust, color updates vs par"| D[Score Confirmed]
    D -->|Repeats for each hole| B
    B -->|All 18 holes entered| E[Scorecard Complete — Review]
    E -->|Taps Edit Scores| B
    E -->|Taps Submit Scorecard| F[Submission Confirmation Dialog]
    F -->|Go Back| E
    F -->|Submit| G[Score Submitted — Success]
    G -->|View Leaderboard| H[Leaderboard]
    G -->|Back to Home| I[Home Screen]

    style C fill:#e8f5e9,stroke:#4caf50
    style G fill:#e8f5e9,stroke:#4caf50
```

---

## Flow 3: Season Progress

```mermaid
flowchart TD
    A[Home Screen] -->|Taps Season Snapshot card or Leaderboard tab| B[Leaderboard Screen]
    B -->|Toggle: Season / Last Event| B
    B -->|Taps own row or My Stats| C[Player Stats Screen]
    C -->|"Season Summary Cards (Events, Avg, Best)"| C
    C -->|Taps past event in Event History| D[Past Event Scorecard — Read Only]
```

---

## Flow 4: Onboarding

```mermaid
flowchart TD
    A[Welcome Screen] -->|Create Account| B[Create Account Screen]
    A -->|Sign In| F[Sign In Screen]
    B -->|"Enters name, email, password"| C{Validation}
    C -->|Valid| D[Join a League Screen]
    C -->|Invalid| B
    D -->|Enters league code or browses| E[Home Screen — First Time]
    D -->|Skip: I'll do this later| E
```

---

## Flow 5: Navigation Map

```mermaid
flowchart LR
    subgraph Bottom Tab Bar
        Home
        Events
        Scorecard
        Leaderboard
        Profile
    end

    Home --> H1[My Upcoming Events]
    Home --> H2[Season Snapshot]
    Home --> H3[Recent Results]
    Home --> H4[League Feed]

    H1 --> ED[Event Detail]
    ED --> Register
    ED --> StartScoring[Start Scoring]

    H2 --> PS[Player Stats]
    H3 --> PES[Past Event Scorecard]

    Events --> UE[Upcoming Events List]
    Events --> PE[Past Events List]
    UE --> ED
    PE --> PES

    Scorecard --> HBH[Hole-by-Hole Entry]
    HBH --> Review[Review & Submit]
    Review --> Leaderboard

    Leaderboard --> SS[Season Standings]
    Leaderboard --> LER[Last Event Results]
    Leaderboard --> PS

    Profile --> PS2[My Stats]
    Profile --> LI[League Info]
    Profile --> Settings
    Profile --> SignOut[Sign Out]
```

---

## Event Lifecycle — State Diagram

```mermaid
stateDiagram-v2
    [*] --> Upcoming
    Upcoming --> Registered: User registers
    Registered --> Upcoming: User withdraws
    Registered --> ScoringOpen: Event day arrives
    ScoringOpen --> ScorecardComplete: Scores entered hole by hole
    ScorecardComplete --> Submitted: User submits
    Submitted --> Completed: Results finalized
    Completed --> [*]
```

---

## System Architecture

```mermaid
flowchart TB
    subgraph Device["Player / Admin Device"]
        UI[Screens — UI] --> State[State — Zustand]
        State --> Offline[Offline Layer — Expo SQLite]
    end

    Device -->|Supabase JS Client| Supabase
    Device -->|Sync Queue| API

    subgraph Supabase["Supabase Platform"]
        DB[PostgreSQL]
        Auth[Auth — Sessions]
        RT[Realtime — WebSocket]
        Storage[Storage — Photos]
    end

    subgraph API["Vercel — Next.js API"]
        ScoreSubmit["/api/scores/submit"]
        ScoreVerify["/api/scores/verify"]
        Enroll["/api/leagues/enroll"]
        PayWebhook["/api/payments/webhook"]
        Admin["/api/admin/*"]
        Sync["/api/sync"]
    end

    API --> Supabase
    API --> Stripe[Stripe — Payments]
    Device --> Push[Expo Push / FCM — Notifications]
```

---

## Integration Map (External Systems)

```mermaid
flowchart LR
    subgraph Registration
        Fever[Fever — League Registration]
        PLDirect[PL App — Direct Tournament Registration]
    end

    subgraph Core["Putters League App"]
        Scoring[Scoring Engine]
        Leaderboards[Leaderboards]
        PlayerMgmt[Player Management]
    end

    subgraph External
        WeLevel[WeLevel CRM — Public Results]
        Puttshack[Puttshack — RFID Scoring]
    end

    Fever -->|"Puttshack league signups"| Core
    PLDirect -->|"Tournament signups"| Core
    Puttshack -->|"RFID round totals"| Scoring
    Core -->|"Results & standings"| WeLevel

    style Core fill:#e3f2fd,stroke:#1976d2
```
