# Architecture Decision Matrix

**Date:** 2026-04-20
**Status:** Draft. Scored against the five architectures mapped in Session 28 and the six validation questions in `comms/skinny-mvp-validation-questions.md`. All six validation questions are still Open as of this session; scores reflect how dependent each architecture is on a favorable answer and how resilient it is to an unfavorable one.
**Purpose:** Give the owners and Josh a shared view of the tradeoffs across the full pivot spectrum so the Session 29 commit decision can be made from a single comparison rather than a narrative walkthrough.

---

## Architectures under evaluation

These are the five architectures mapped in Session 28, with the hour estimates from that session.

| # | Architecture | Hours | System of record | Auth | Leaderboard | Fever intake | Admin surface |
|---|---|---|---|---|---|---|---|
| 1 | Skinny MVP | 50 to 100 | GHL + Google Sheet | GHL contact + token-in-URL | Published Sheet (or Vercel wrapper) | Manual CSV | Coordinator in person + Sheet |
| 2 | Sheet-Only Lite | 80 to 140 | Google Sheet | Token-in-URL signed by Apps Script secret | Apps Script endpoint | Manual CSV | Sheet direct edit |
| 3 | Player Hub Lite | 92 to 145 | Supabase | Magic link only | 30-second polling | Manual CSV | Supabase Studio + read-only Sheet mirror |
| 4 | Sheet-Primary Lite | 94 to 150 | Supabase (identity) + Sheet (scores) | Magic link only | Published Sheet | Manual CSV | Sheet direct edit during league night |
| 5 | Full Player Hub | 255 to 362 | Supabase | Full OAuth (Google, Apple, Facebook) + magic-link fallback | Supabase Realtime | Fever Reporting API polling | Custom `/admin` dashboard |

---

## Methodology

### Criteria

Eleven criteria, grouped into three families.

**Validation-question resilience (6 criteria).** One per validation question in `comms/skinny-mvp-validation-questions.md`. Each scores the architecture by a single rule: how load-bearing is the favorable answer? An architecture that stays workable even if the answer lands no scores high. An architecture whose entire user experience collapses without a yes scores low.

1. **Q1 personal page in GHL.** Does the architecture depend on WeLevel/GHL delivering a tokenized, no-login, per-contact page to render the player experience?
2. **Q2 A2P 10DLC SMS registration.** Does the architecture's delivery loop depend on business SMS through GHL at volume?
3. **Q3 Fever daily CSV export.** Does the architecture rely on Fever's export being clean and complete?
4. **Q4 Puttshack QR-at-bay placement.** Does the architecture depend on QR scans at the bay as the identification moment for score entry?
5. **Q5 partners and tee times in S1.** Does the architecture preserve or forfeit the prior agreed-decision product promises on pairings and tee times?
6. **Q6 waiver handling.** Does the architecture complicate or simplify whatever waiver pattern Puttshack's insurer ultimately requires?

**Build economics (2 criteria).**

7. **Hour cost.** Developer hours (lower is better).
8. **Season 2 migration path.** How much of this architecture survives into Season 2 without rework?

**Operational reality (3 criteria).**

9. **On-night operational risk.** Probability and blast radius of a league-night failure that the coordinator cannot recover from in real time. This criterion carries a 2x multiplier. League night has no safety net: a bad experience for 100 players cannot be rolled back.
10. **Founder-operator tax.** How much of the build and weekly operation can Amanda and Bryan own directly (versus requiring Josh as a bottleneck)?
11. **Product-feature preservation.** How many of the prior-plan features (partner verification, pre-assigned pairings, tee times, personal page, live leaderboard) does this architecture deliver in Season 1?

### Weights

Default weights per the Session 29 prompt: each criterion gets weight 1, with a 2x multiplier on "on-night operational risk." Total weight across all criteria is 12. Maximum possible weighted score is 60 (score of 5 on every criterion).

### Scoring rubric

Each cell is 1 to 5, where 5 is the best outcome for this architecture on this criterion and 1 is the worst. Definitions:

- **5:** strongly favorable. The architecture is unaffected, fully preserves the feature, or produces the best outcome on the axis.
- **4:** favorable. Minor degradation or risk, easily mitigated.
- **3:** neutral or mixed. Comparable to other architectures or offset by compensating strengths.
- **2:** unfavorable. Meaningful degradation, fragility, or loss.
- **1:** strongly unfavorable. The architecture is brittle, forfeits the feature, or produces the worst outcome on the axis.

Scores are subjective judgments informed by the Session 28 analysis, the Skinny MVP Assessment, the validation questions doc, and the current Agreed Decisions table. Each score carries a one-line rationale below the matrix.

---

## The matrix

| Criterion (weight) | Skinny | Sheet-Only Lite | Player Hub Lite | Sheet-Primary Lite | Full Player Hub |
|---|---|---|---|---|---|
| Q1 personal page (1) | 2 | 4 | 5 | 5 | 5 |
| Q2 A2P 10DLC (1) | 2 | 3 | 4 | 4 | 3 |
| Q3 Fever CSV (1) | 3 | 3 | 4 | 3 | 3 |
| Q4 QR-at-bay (1) | 3 | 3 | 4 | 4 | 4 |
| Q5 partners and tee times (1) | 2 | 3 | 4 | 4 | 5 |
| Q6 waiver (1) | 4 | 4 | 4 | 4 | 4 |
| Hour cost (1) | 5 | 4 | 3 | 3 | 1 |
| Season 2 migration (1) | 2 | 1 | 5 | 3 | 5 |
| **On-night op risk (2)** | 3 | 2 | 4 | 2 | 3 |
| Founder-operator tax (1) | 5 | 3 | 2 | 3 | 1 |
| Product-feature preservation (1) | 2 | 2 | 4 | 4 | 5 |

### Rationale per cell

**Q1 personal page.** Skinny depends entirely on WeLevel delivering the tokenized per-contact page inside GHL; a "no" forces a mid-plan pivot (2). Sheet-Only Lite substitutes a Vercel page reading Apps Script, so Q1 is mostly irrelevant but the player-facing surface is less polished (4). Player Hub Lite, Sheet-Primary Lite, and Full Hub all provide the personal page natively via the Hub PWA, so Q1 becomes irrelevant (5 across).

**Q2 A2P 10DLC.** Skinny routes every player message through GHL SMS; failing 10DLC registration collapses the delivery loop (2). Sheet-Only Lite uses GHL SMS but email can stand in for most messages (3). The Hub variants use magic-link email as the primary identity channel and treat SMS as reminders only, so 10DLC failure degrades reminders but not onboarding (4 for both Lite variants). Full Hub originally leaned on SMS for check-in ("I'm Here") flows per Session 17; 10DLC matters more (3).

**Q3 Fever CSV.** Skinny, Sheet-Only Lite, and Sheet-Primary Lite all ingest via manual CSV; a dirty or phone-less export hurts the identity model everywhere (3 for each). Player Hub Lite ingests CSV into Supabase, which gives Josh a cleaner reconciliation surface than raw Sheet cells (4). Full Hub uses the Fever Reporting API if delivered; if Fever does not sign or provision the API, the architecture drops back to manual CSV anyway, so the score matches the others (3).

**Q4 QR-at-bay.** Skinny and Sheet-Only Lite use the QR as the only identification moment; typos at the bay create orphan scores the coordinator must absorb (3 each). Hub variants have an alternative path: players already authenticated in the Hub can submit from a personal page without re-typing identity, so the QR is a convenience not a dependency (4 across).

**Q5 partners and tee times.** Skinny silently drops both (2). Sheet-Only Lite permits best-effort grouping via coordinator spreadsheet work but does not build pairings into the data model (3). Hub Lite and Sheet-Primary Lite can preserve best-effort pairings as an intake field and roster export but drop tee times (4 each). Full Hub preserves both pairings and tee times as agreed in Session 17 (5).

**Q6 waiver.** A checkbox on the intake form is architecture-agnostic (4 across). The only differentiator would be if a wet-signature flow is required; every architecture would absorb it roughly the same way (the intake form is GHL-owned in all five).

**Hour cost.** Scored inversely to Session 28 estimates. 50 to 100 is 5 (Skinny). 80 to 140 is 4 (Sheet-Only Lite). 92 to 145 and 94 to 150 are both 3 (Hub Lite and Sheet-Primary Lite). 255 to 362 is 1 (Full Hub).

**Season 2 migration.** Skinny and Sheet-Only Lite require substantial rewrites to add Supabase, OAuth, Realtime, and an admin dashboard as player counts scale past one venue (2 and 1). Sheet-Primary Lite has Supabase for identity already but scores live in Sheet, so Season 2 requires consolidating score data into Postgres (3). Hub Lite's Season 2 path is additive: add OAuth, turn on Realtime, swap CSV for API (5). Full Hub is already there (5).

**On-night operational risk (2x weight).** Sheet-Only Lite and Sheet-Primary Lite put Apps Script on the critical path during peak concurrency; Session 10 Risk 2 flagged Apps Script cold-start and simultaneous-execution risk as a primary concern for Sheet-era architectures (2 each). Skinny keeps most writes off Apps Script but concentrates risk in coordinator throughput and tokenized-link failure modes (3). Hub Lite's magic-link path is the most validated pattern in the industry with the lowest on-night failure surface (4). Full Hub has more moving parts (OAuth providers, Realtime, Fever polling) and more places to fail in real time, but each piece is well-understood (3).

**Founder-operator tax.** Skinny is almost entirely GHL and Sheet configuration; Amanda and Bryan can own most of the weekly loop without Josh (5). Sheet-Only Lite needs Apps Script maintenance that Josh owns (3). Sheet-Primary Lite is hybrid: Amanda and Bryan edit cells on league night but Josh owns the Hub and Supabase wiring (3). Hub Lite is dev-owned end-to-end; Amanda and Bryan consume a read-only Sheet mirror or Supabase Studio (2). Full Hub has a custom admin dashboard Josh builds and maintains (1).

**Product-feature preservation.** Skinny and Sheet-Only Lite drop partner verification, pre-assigned pairings, and tee times, and the leaderboard is a published sheet or wrapper (2 each). Hub Lite and Sheet-Primary Lite keep the personal page as the Hub, add best-effort pairings, deliver a near-live leaderboard via 30-second polling or Sheet refresh, but drop partner verification and tee times for Season 1 (4 each). Full Hub preserves all prior decisions including Realtime and full partner verification (5).

---

## Weighted totals

Calculated as the sum of (score x weight) across all 11 criteria. Weight is 1 for every criterion except "on-night op risk" which is 2. Maximum possible score is 60.

| Architecture | Weighted total | Percent of max | Rank |
|---|---|---|---|
| Player Hub Lite | 47 | 78% | 1 |
| Full Player Hub | 42 | 70% | 2 |
| Sheet-Primary Lite | 41 | 68% | 3 |
| Skinny MVP | 36 | 60% | 4 |
| Sheet-Only Lite | 34 | 57% | 5 |

### How the totals roll up

**Player Hub Lite (47).** Lifts on three axes: the Hub provides the personal page natively (removes Q1 dependency), Supabase preserves a Season 2 migration path, and magic-link auth has the lowest league-night failure surface. Penalized on hour cost (3) and founder-operator tax (2) because Josh builds and owns it.

**Full Player Hub (42).** The baseline agreed plan from Session 17. Lifts on product-feature preservation, Season 2 migration (already there), Q5 (preserves both pairings and tee times). Penalized hard on hour cost (1) and founder-operator tax (1), which are the two biggest reasons this session is happening.

**Sheet-Primary Lite (41).** Close behind Full Hub. Keeps the Hub for identity and pairings but lets Amanda and Bryan edit cells directly on league night, which is its distinctive value. Penalized on Apps Script concurrency risk (2 with 2x weight, so this single cell costs 6 points versus Hub Lite's 8 from the same criterion), split system of record, and on Season 2 migration.

**Skinny MVP (36).** Wins on hour cost and founder-operator tax but pays for it on Q1 dependency, Q2 dependency, Q5 reversal, product-feature preservation, and Season 2 migration. Only viable if all six validation answers land yes and owners accept the Q5 scope reduction.

**Sheet-Only Lite (34).** The lowest-scoring architecture. Inherits Apps Script concurrency risk (2 with 2x weight), the worst Season 2 migration path (1), and weak product-feature preservation (2). It consolidates onto one system but the system it consolidates onto is the one with the highest on-night failure risk.

---

## What the ranking tells us, and what it does not

### What it tells us

Player Hub Lite is the top option under the default weighting. The margin over Full Hub (5 points) and Sheet-Primary Lite (6 points) is real but not overwhelming, and is driven primarily by three criteria: hour cost, Season 2 migration, and on-night op risk. Under any reasonable weighting variation that preserves the 2x multiplier on on-night op risk, Player Hub Lite stays at or near the top.

Sheet-Only Lite is dominated. It is worse than Skinny MVP on every criterion except Q1 personal-page resilience, and the hour-cost advantage over Hub Lite is small. Unless a specific reason emerges to prefer a single-system architecture, Sheet-Only Lite can be eliminated from further consideration.

The Lite variants cluster tightly (41, 47). Under reasonable weighting variations, any of them could move up or down, which means the final call is not a matrix decision but a preference call on two specific questions: do Amanda and Bryan want direct edit rights on league night (picks Sheet-Primary Lite over Hub Lite), and is a 5-to-6 point margin enough to commit to the architecture that scales cleanly?

### What it does not decide

The matrix cannot resolve:

- Whether the Q1 answer from WeLevel makes Skinny MVP viable or impossible. Phase D (build-vs-buy on the personal page) picks that up when Q1 lands.
- Whether Fever's CSV export is clean enough to run any of the Lite architectures for a full season. Phase E (not needed unless a Sheet-first variant is a finalist) plus Q3's answer picks that up.
- Whether the coordinator workload in Skinny MVP is survivable for Amanda and Bryan at 100 players across 2 rounds. A dry-run rehearsal before Week 1 is the only real test.
- Whether Josh's hours estimate for the Lite variants holds up once the scope doc (Phase C) is written. Hour cost could shift by plus or minus 20 percent after that phase.

### Scenarios that would flip the ranking

**If Amanda or Bryan asks for direct cell-edit rights on league night:** Sheet-Primary Lite jumps above Hub Lite, because founder-operator tax shifts from 2 to 4 or 5 on Sheet-Primary. That changes the top rank.

**If Q1 lands with a strong "yes, out of the box" from WeLevel and all other five answers land yes:** Skinny jumps by roughly 3 points (Q1 from 2 to 5, Q2 from 2 to 4 if 10DLC is already done, smaller lifts on Q3, Q5, Q6 if they all land favorably). Even then, the Season 2 migration penalty and the product-feature preservation penalty keep Skinny below Hub Lite unless owners explicitly accept Season 2 as a rewrite.

**If Fever signs this month and commits to API provisioning within 60 days:** Full Hub's Q3 lifts from 3 to 5 and Season 2 migration stays at 5, but hour cost (1) and founder-operator tax (1) do not move. Full Hub still loses to Hub Lite on weighted total unless the owners also commit to a developer beyond Josh.

**If on-night op risk is re-weighted from 2x to 3x:** Hub Lite's margin widens. Sheet-Primary Lite and Sheet-Only Lite both drop further. Skinny holds roughly even.

---

## Recommendation carried forward from Session 28

The lean remains **Player Hub Lite**, now supported by a weighted matrix. Before Session 29 Phase C (deeper dive) or Phase G (commit) runs, two questions need explicit answers from Amanda and Bryan:

1. Do you want to edit cells directly on league night during Season 1? (This is the call between Hub Lite and Sheet-Primary Lite.)
2. Is a Season 2 migration path a hard requirement, or is accepting a rewrite in Season 2 acceptable if Season 1 ships faster or cheaper? (This is the call between any Lite variant and Skinny MVP.)

Both can be surfaced in the next owner touchpoint alongside the Q5 sign-off already scheduled for 2026-04-22.

---

## Next steps

1. Share this matrix with Amanda and Bryan ahead of the 2026-04-22 Q5 sign-off. Add the two questions above to that conversation.
2. When Q1 answer lands from WeLevel, update the Q1 row for Skinny and re-check whether Skinny crosses Hub Lite's score under the new data.
3. Phase C deep-dive on Player Hub Lite proceeds regardless: even if the final pivot is Sheet-Primary Lite or Full Hub, the scope work overlaps substantially.
4. Phase F (impact on `03-dev/`) is still valuable because it tells owners how much of Session 27's package they are retiring under each scenario. Recommend running it before Phase G.
5. Phase G (commit) only runs after all six validation answers land and owners sign off on the architecture choice. Scope tracker xlsx updates first, then downstream docs, then `03-dev/`.

---

## Sources

- [docs/PROJECT-NOTES.md](../../docs/PROJECT-NOTES.md) Session 28 entry and Agreed Decisions table
- [01-planning/puttshack-mvp/Skinny-MVP-Assessment.md](Skinny-MVP-Assessment.md) Verdict, conflicts, hidden-complexity gaps
- [01-planning/puttshack-mvp/comms/skinny-mvp-validation-questions.md](comms/skinny-mvp-validation-questions.md) The six validation questions and status tracker
- [docs/next-session-prompt.md](../../docs/next-session-prompt.md) Session 29 phase plan and default weights
- Memory: `project_phone_required_hub.md`, `project_puttshack_pairings.md`, `project_onsite_coordinator.md`, `project_fever_confirmed.md`
