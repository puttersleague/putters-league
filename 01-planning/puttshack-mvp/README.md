# puttshack-mvp — Puttshack Leagues MVP

**Status:** Pre-development. Architecture reviewed (April 10). Review conditions (R1-R5, D2, D8, Pro-tier contingency) applied to all planning docs. Fever contract remains the last blocking item.
**Last updated:** April 18, 2026

---

## Start Here

| Document | What it is | When to use it |
|----------|-----------|----------------|
| **scope-tracker.xlsx** | Scope tracker spreadsheet. Source of truth for feature status; update this first, then sync downstream docs by PL-XXX ID. | Every scope change starts here. |
| **summaries/solution-summary.md** | Two-minute technical orientation. Single page. | Fast read before any decision meeting. |
| **summaries/solution-summary-concept.md** | Plain-language companion. Non-technical audience. | Sharing with founders or partners without engineering background. |
| **summaries/Executive-Summary.md** | Detailed exec summary: concept, tech stack, unit economics, 5 risks, blocking items, implementation timeline. | Full context on the plan. |
| **Product-Summary.md** | User stories, *functional* UX requirements, data/integration specs. | The product spec. What to build and how it should work. |
| **hub-approach-summary.md** | Player Hub product intent, admin responsibilities, open questions, build scope. | Founder-facing approach doc. |
| **DESIGN.md** | Visual design system: "The Kinetic Course." Color philosophy, typography (Lexend + Plus Jakarta Sans), elevation, components, do's/don'ts. | Source of truth for every visual decision. Product-Summary's UX section describes *functional* UX only — DESIGN.md owns look and feel. |
| **MVP-Screen-Scope.md** | All MVP screens, split Player-facing vs. Admin-facing, cross-referenced to US-* / FR-* IDs and the `/screens/` prototypes. | Planning and design hand-off. |

## Planning + Architecture

| Document | What it is |
|----------|-----------|
| **Technology-Plan.md** | Full technology plan sent to founders. How it works for players, key decisions, costs, timeline, data ownership, open questions. Includes the post-MVP must-revisit list (R5). |
| **Risk-Mitigation-Plan.md** | 5 critical risks from adversarial review (April 10) with mitigation plans and acceptance criteria. |
| **architecture-review-findings.md** | Raw findings from the April 10 adversarial architecture review. |
| **architecture-review-synthesis.md** | Decision companion: what was accepted, deferred, or rejected from the review, and where each accepted condition landed in scope. |
| **Fever-API-Integration-Reference.md** | Catalog of Fever's public APIs. Informs partner negotiation and integration design. Polling is the MVP default; webhook is a contract ask. |
| **hub-approach-explained.html** | Long-form visual explainer of the Player Hub approach. Shareable. |

## Subfolders

**summaries/** — Three audience-tailored summaries (fast technical, fast plain-language, full detail). See `summaries/README.md`.

**diagrams/** — Text-based diagrams (architecture, data model, player journey).

| File | What it is |
|------|-----------|
| architecture-diagram.md | System architecture: Fever polling → fever_staging, GHL downstream, Supabase (with mv_standings, fever_staging, invite_slots), Next.js API, Player Hub PWA, R3 health route, D2 defense in depth |
| data-model.md | PostgreSQL entity relationship diagram with Supabase schema design, materialized view, staging table, and invite-slot model |
| player-journey.md | End-to-end player journey including R2 forced-flush between courses and R4 identity resolution at Fever import |

**screens/** — HTML prototypes for MVP screens (player P1–P12, admin A1–A9) plus the `wireframes.html` index. Cross-referenced in `MVP-Screen-Scope.md`.

**_archive/** — Superseded versions and working drafts. Nothing here is current. Grouped into `01-superseded-overviews/`, `02-veronica-exchanges/`, `03-review-drafts/`. Historical comms with Veronica, Amanda, and Bryan live in `_archive/02-veronica-exchanges/`.

---

## Related folders (outside puttshack-mvp/)

- `../v1-original/` — original v1 planning docs (pre-Puttshack pivot).
- `../../02-owner-meetings/` — owner meeting materials and the current founder deck (`the-player-hub.pptx`).
- `../../03-design/` — design system artifacts and earlier wireframes.
