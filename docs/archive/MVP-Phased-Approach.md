# Putters League App: MVP and Phased Approach

**Date:** April 2, 2026
**Purpose:** Align on what we build first, what comes later, and why the order matters.

---

## How the Three Systems Work Together

The Putters League app doesn't exist in isolation. It sits between two partner systems that each own a piece of the player experience.

**Fever** handles discovery and registration for Puttshack leagues. A player finds the league on Fever, pays through Fever, and then Fever sends that player's information to the PL app. PL doesn't control this step. Fever decides what data they share and how.

**The PL App** is where the actual league experience happens. Scoring, partner verification, leaderboards, pairings, notifications. This is what we're building.

**WeLevel** hosts puttersleague.com and displays public leaderboard results. After scores are finalized in the PL app, that data needs to flow out to the website so anyone can see standings.

The key point: **the app depends on Fever for player data coming in, and WeLevel for results going out.** Neither system is under our control, and both integrations require coordination that takes time to finalize.

For tournaments (not Puttshack leagues), the PL app handles everything directly: registration, payment via Stripe, scoring, and results. No Fever involvement.

> See the attached diagram: **System Integration Map** (`diagrams/integration-map.excalidraw`)

---

## The Phasing Problem

The current plan tries to ship everything at once: both scoring modes, full Fever integration, WeLevel sync, friend-request pairing, complete partner verification with every edge case, and offline sync. That's 550-700 hours of development for one person.

More importantly, several of those features depend on answers we don't have yet:
- Fever's data format and custom field support
- WeLevel's preferred integration method
- How friend-request pairing works across two registration systems

Building against assumptions means rework when reality differs. The alternative: **ship a focused pilot, learn from real players, then build the rest with real data.**

---

## Recommended Phases

### Phase 0: Pilot MVP (10-12 weeks)

**Goal:** Run one real Puttshack league night with the app. 50-100 players. Learn what works and what breaks.

**What's in:**
- Player registration and payment directly in the PL app (Stripe)
- Puttshack round-total scoring (the only mode needed for the launch partner)
- Partner verification: submit, partner confirms, admin escalation if needed
- Random pairing with admin override
- Per-night leaderboard (live, in-app)
- Admin controls: create events, manage scores, send notifications
- Offline score queueing (scores save locally, sync when connected)
- Push notifications (round start, partner submitted, results posted)

**What's not in (and why):**

| Feature | Why it waits |
|---------|-------------|
| Fever integration | We're still waiting on data format, custom fields, and refund answers. Direct signup works for a pilot. |
| WeLevel leaderboard sync | Integration format is TBD. Results live in the app first. |
| Hole-by-hole scoring | Puttshack uses round-total points. Add the second mode when non-Puttshack venues join. |
| Friend-request pairing | Adds significant complexity to the pairing engine. Random + admin override covers the pilot. |
| Per-league cumulative leaderboard | Needs multiple league nights of data. Build after the first night proves the model. |

**What we learn from the pilot:**
- Do players actually verify their partners' scores, or do they skip it?
- How often does offline mode get triggered?
- What admin actions does the PL team need most during a live event?
- Is random pairing acceptable, or do players insist on choosing partners?

These answers shape everything we build next.

### Phase 1: Post-Pilot (6-8 weeks)

**Built with real usage data from the pilot.** Likely includes:
- Fever webhook integration (spec should be finalized by then)
- Per-league cumulative leaderboard (across multiple league nights)
- Friend-request pairing (if the pilot confirms players want it)
- Hole-by-hole scoring mode (for non-Puttshack venues)
- Partner verification edge cases (based on what actually happened)

### Phase 2: Scale

- WeLevel leaderboard sync
- National leaderboard
- Multi-venue rollout tooling
- Tournament registration (separate flow from leagues)
- Social features

> See the attached diagram: **Phase Timeline** (`diagrams/phase-timeline.excalidraw`)

---

## The Scope Conversation

Every time a new feature idea comes up, the question is:

**"Does this need to work at the first Puttshack pilot, or is it something we add after we've proven the model works?"**

Almost everything is "after." The pilot is the forcing function. It turns hypothetical conversations into decisions grounded in real player behavior. Building the minimum that runs a successful league night, then expanding based on what we learn, is faster and cheaper than building everything upfront and discovering half of it needs to change.

---

## What This Approach Protects Against

1. **Building integrations against assumptions.** Fever and WeLevel specs aren't finalized. Shipping the pilot without them avoids rework.
2. **Over-engineering edge cases.** The partner verification flow has 5+ possible states. The pilot will show which ones actually happen in practice.
3. **Scope creep delaying the pilot.** Every feature added to Phase 0 pushes the first real league night further out. The fastest path to learning is the smallest thing that works.
4. **Wasted development on unused features.** Building hole-by-hole scoring before there's a single non-Puttshack venue means it sits unused while more important work waits.
