# puttshack-mvp — Folder Streamlining Recommendation

**Date:** 2026-04-18
**Author:** Claude (PM review)
**Scope:** `/Users/joshsearcy/Documents/Work/projects/putters-league/01-planning/puttshack-mvp/`

---

## TL;DR

The folder is not bloated, but it has drifted. Root now holds 18 files across summaries, product docs, tech docs, a deck, and two parallel hub explainers. Three subfolders are empty. README's `comms/` table no longer matches reality. `_archive/` has quietly grown to 30 files with no internal structure.

The folder is pre-build and about to hit a heavy design + engineering push. This is the last low-cost moment to tidy it — once build starts, stale planning docs will slow Veronica and design work.

**Highest-leverage actions (≤30 min of work):**

1. Delete the three empty subfolders (`comms/`, `artifacts/`, `leadership/`).
2. Move 4 superseded docs from root into `_archive/`.
3. Split `_archive/` into 3 themed subfolders.
4. Rewrite the `README.md` "Subfolders" section to match reality.
5. Decide whether the three root-level "summary" docs are three audiences or one doc with sections.

Nothing below requires destructive deletion. Everything can be moved/archived.

---

## 1. Current state (Apr 18, 2026)

### Root files — 21 (incl. this recommendation)

Sorted by most recent activity.

| # | File | Role | Modified | Status |
|---|------|------|----------|--------|
| 1 | `folder-streamlining-recommendation.md` | This doc | 2026-04-18 13:36 | New |
| 2 | `wireframes.html` (22 KB) | Wireframe index | 2026-04-18 03:24 | Overlaps with `/screens/` |
| 3 | `MVP-Screen-Scope.md` | Screen list + IDs | 2026-04-18 02:35 | Active |
| 4 | `README.md` | Index / start-here | 2026-04-18 02:35 | **Stale** — comms/ table references files that are now in `_archive/` |
| 5 | `scope-tracker.html` | Feature-status source of truth | 2026-04-18 02:35 | Active |
| 6 | `Product-Summary.md` (2,550w) | Product spec (US-*, FR-*) | 2026-04-18 02:34 | Active |
| 7 | `the-player-hub.pptx` (646 KB) | Founder deck | 2026-04-18 02:34 | Binary deliverable, lives in planning folder |
| 8 | `DESIGN.md` | Visual design system | 2026-04-18 02:32 | Active |
| 9 | `hub-approach-summary.md` (2,267w) | Hub intent, founder-facing | 2026-04-18 00:22 | Active |
| 10 | `architecture-review-findings.md` | Apr 10 review raw findings | 2026-04-18 00:21 | Active |
| 11 | `architecture-review-synthesis.md` | Review decisions companion | 2026-04-18 00:21 | Active |
| 12 | `Technology-Plan.md` (11,468w) | Full tech plan | 2026-04-17 23:56 | Active — founder-shared |
| 13 | `hub-approach-explained.html` (53 KB) | Long-form hub explainer | 2026-04-17 23:53 | Active |
| 14 | `solution-summary.md` (538w) | 2-min technical summary | 2026-04-17 23:45 | Active |
| 15 | `solution-summary-concept.md` (673w) | 2-min plain-language summary | 2026-04-17 23:45 | Active |
| 16 | `Fever-API-Integration-Reference.md` | Fever API catalog | 2026-04-17 23:43 | Active |
| 17 | `Executive-Summary.md` (2,355w) | Full exec summary | 2026-04-17 23:41 | Active |
| 18 | `Risk-Mitigation-Plan.md` | 5 risks + criteria | 2026-04-17 23:38 | Active |
| 19 | `technical-architect-review.md` | Pre-review brief | 2026-04-17 01:42 | **Superseded** by #10 + #11 |
| 20 | `hub-section-player-experience.html` (10 KB) | Section fragment | 2026-04-16 20:45 | **Likely superseded** by #13 |
| 21 | `hub-section-systems.html` (9 KB) | Section fragment | 2026-04-16 19:08 | **Likely superseded** by #13 |

**Stale signal:** everything flagged as superseded / overlap hasn't been touched since April 16–17. Every active doc has been touched in the last ~40 hours.

### Subfolders

| Folder | Contents | Status |
|---|---|---|
| `_archive/` | 30 files, mixed era (Apr 7–Apr 16) | **Unstructured** — needs internal grouping |
| `artifacts/` | empty | **Delete or populate** |
| `comms/` | empty (just `.DS_Store`) | **Delete** — files actually live in `_archive/` |
| `leadership/` | empty | **Delete or populate** |
| `diagrams/` | architecture, data model, player journey + excalidraw + png | Clean |
| `screens/` | 12 HTML prototypes (P7, P8, P9, P10, P4, P5, P2, P3, P11, A2, A6, A8) | Clean |

### `_archive/` breakdown (30 files)

Three natural groups emerge. Dates are last-modified.

**Veronica exchanges + adjacent owner comms (9 files):**

| File | Modified |
|---|---|
| `amanda-bryan-update.md` | 2026-04-08 00:08 |
| `owner-questions-email.md` | 2026-04-08 00:08 |
| `veronica-technical-update.md` | 2026-04-07 20:19 |
| `veronica-technical-brief-v1.md` | 2026-04-08 20:23 |
| `veronica-technical-brief-v2.md` | 2026-04-08 20:25 |
| `veronica-technical-brief-current.md` | 2026-04-08 21:35 |
| `veronica-qa.md` | 2026-04-10 18:13 |
| `veronica-reply.md` | 2026-04-10 18:56 |
| `veronica-review-responses-04-15.md` | 2026-04-16 14:53 |

**Superseded summaries / overviews (8 files):**

| File | Modified |
|---|---|
| `Putters-League-Executive-Summary.docx` | 2026-04-07 15:23 |
| `Putters-League-MVP-Executive-Summary.docx` | 2026-04-11 20:29 |
| `Putters-League-Product-Brief.docx` | 2026-04-12 00:48 |
| `PLPS-MVP-Overview.docx` | 2026-04-12 02:22 |
| `MVP Overview - JS edit 04.11.26.md` | 2026-04-12 02:30 |
| `PLPS-MVP-Overview.html` | 2026-04-12 20:52 |
| `player-hub-impact-outline.md` | 2026-04-16 14:53 |
| `mvp-doc-review-v-04-14.md` | 2026-04-15 02:11 |

**Review drafts + early tech artifacts (13 files):**

| File | Modified |
|---|---|
| `player-experience_technical-notes.md` | 2026-04-07 20:19 |
| `how-it-works_technical-notes.md` | 2026-04-07 22:16 |
| `JS-Input-and-Open-Questions.md` | 2026-04-07 22:16 |
| `player-experience.html` | 2026-04-07 22:16 |
| `Open-Questions-Proposed-Answers.md` | 2026-04-08 00:08 |
| `how-it-works.html` | 2026-04-08 00:08 |
| `Putters League Technology Plan — Adversarial Review.txt` | 2026-04-11 14:49 |
| `Tech-Stack-Validation-Prototype-Plan-A.md` | 2026-04-11 14:52 |
| `user-flow-tech-stack.html` | 2026-04-11 20:22 |
| `System-Flow-Diagram.html` | 2026-04-12 22:13 |
| `Validation-Report.md` | 2026-04-12 22:15 |
| `leadership-user-flows.html` | 2026-04-16 15:53 |
| `leadership-system-architecture.html` | 2026-04-16 16:27 |

All 30 archive files are April 7–April 16 vintage. Nothing archived has been touched in the last 48 hours — confirms the split is safe.

---

## 2. Files to merge

### A. Hub narrative — 4 files → 2

Current state: `hub-approach-summary.md`, `hub-approach-explained.html`, `hub-section-player-experience.html`, `hub-section-systems.html`.

The two `hub-section-*.html` files are single-section HTML fragments (one `<h1>` each: "What does a player actually do?" and "How do the systems fit together?"). The long `hub-approach-explained.html` (1,212 lines) is the consolidated version.

**Recommendation:** Archive the two section fragments. Keep `hub-approach-summary.md` (markdown, fast read) + `hub-approach-explained.html` (rich, shareable).

Agreed

### B. Three "summary" docs at root — keep or collapse?

`solution-summary.md` (538w), `solution-summary-concept.md` (673w), and `Executive-Summary.md` (2,355w) are three tiers of the same story. Not literal duplicates — they target fast-technical, fast-non-technical, and full-detail readers.

**Risk:** Three files means three drift surfaces. Once architecture review details get edited, they have to be synced across all three or they contradict each other.

**Two options:**

- **Option 1 — Keep three, move together.** Create `summaries/` and put all three in it, with a one-line README explaining which audience each targets. Easiest.
- **Option 2 — Collapse to one.** Fold both short summaries into `Executive-Summary.md` as a "TL;DR (technical)" and "TL;DR (plain language)" prelude. One doc, two TL;DRs, full body. Less drift risk.

Recommendation: **Option 1** for now (low effort, already differentiated by audience). Revisit at build kickoff — if they've drifted, collapse.

Agreed with Option 1

### C. Wireframes — `wireframes.html` vs `/screens/`

`wireframes.html` at root is 22 KB. `/screens/` has 12 individual prototypes. They don't clearly coexist.

**Recommendation:** Confirm whether `wireframes.html` is (a) an index that links to `/screens/*` or (b) an earlier all-in-one wireframe deck.

- If (a): keep, rename to `screens/index.html` or `wireframe-index.html`.
- If (b): move to `_archive/review-drafts/`.

I didn't open the full file; 30 seconds of manual check will resolve this.

The Screens and Wireframes should coexist. I  have moved 'wireframes.html' into the /screens/ folder
---

## 3. Files to archive (move out of root, keep for reference)

| File | Modified | Move to | Reason |
|---|---|---|---|
| `technical-architect-review.md` | 2026-04-17 01:42 | `_archive/review-drafts/` | Pre-review brief; superseded by `architecture-review-findings.md` + `architecture-review-synthesis.md` (both 2026-04-18 00:21) |
| `hub-section-player-experience.html` | 2026-04-16 20:45 | `_archive/hub-drafts/` | Section fragment; `hub-approach-explained.html` (2026-04-17 23:53) is the consolidated version |
| `hub-section-systems.html` | 2026-04-16 19:08 | `_archive/hub-drafts/` | Same as above |
| `the-player-hub.pptx` (646 KB) | 2026-04-18 02:34 | `/02-owner-meetings/` or `deliverables/` | Founder-facing binary deck, not a planning artifact. Planning folder shouldn't hold deliverables |

---

## 4. Folders to delete

| Folder | Why |
|---|---|
| `comms/` | Empty (just `.DS_Store`); the files README claims live here are actually in `_archive/` |
| `artifacts/` | Empty — no stated purpose |
| `leadership/` | Empty — no stated purpose |

If one of these has a future plan, leave a one-line placeholder `README.md` in it explaining intent. Empty directories with no README read as stale.

agreed

---

## 5. `_archive/` internal reorganization

Split the current flat archive into three themed subfolders. Keeps "history is findable" without making the root feel heavy.

```
_archive/
├── README.md                     ← one-paragraph index
├── 01-superseded-overviews/      ← 8 files (old summaries, product briefs, MVP overviews)
├── 02-veronica-exchanges/        ← 8 files (Veronica briefs v1/v2/current, Q&A, replies)
└── 03-review-drafts/             ← 14 files (adversarial review, validation report, early flow HTMLs, tech notes)
```

`_archive/README.md` should just say: "Nothing here is current. Grouped by topic. Check root for active docs." Three folder names + 30 files total — findable without effort.

Agreed
---

## 6. Proposed root layout (after cleanup)

```
puttshack-mvp/
├── README.md                              ← updated (see §7)
├── scope-tracker.html                     ← source of truth
│
├── Executive-Summary.md
├── solution-summary.md                    ← or move both into summaries/
├── solution-summary-concept.md
│
├── Product-Summary.md
├── MVP-Screen-Scope.md
├── hub-approach-summary.md
├── hub-approach-explained.html
├── DESIGN.md
│
├── Technology-Plan.md
├── Fever-API-Integration-Reference.md
├── Risk-Mitigation-Plan.md
├── architecture-review-findings.md
├── architecture-review-synthesis.md
│
├── diagrams/                              ← unchanged
├── screens/                               ← unchanged (+ wireframes.html if kept as index)
└── _archive/
    ├── 01-superseded-overviews/
    ├── 02-veronica-exchanges/
    └── 03-review-drafts/
```

**Drops from root:** `technical-architect-review.md`, `hub-section-*.html` (×2), `the-player-hub.pptx`, empty `comms/` / `artifacts/` / `leadership/` folders. That's 3 files + 3 empty folders removed from the working surface.

Agreed

### Optional further grouping

If the root still feels heavy, three grouping folders — each holding 3–5 files — would cut visual clutter without changing filenames:

```
01-summaries/     Executive-Summary.md, solution-summary.md, solution-summary-concept.md
02-product/       Product-Summary.md, MVP-Screen-Scope.md, hub-approach-summary.md, hub-approach-explained.html, DESIGN.md
03-technical/     Technology-Plan.md, Fever-API-Integration-Reference.md, architecture-review-findings.md, architecture-review-synthesis.md, Risk-Mitigation-Plan.md
```

Scope tracker and README stay at root. I'd only do this if you find yourself scrolling the root. For 13 active files it's probably not needed yet.

---

## 7. README.md corrections needed

Two accuracy fixes on `README.md`:

1. **`comms/` table is wrong.** README lists 6 files (`amanda-bryan-update.md`, `veronica-*`) as living in `comms/`. They're actually in `_archive/`. Either (a) move them to `comms/` and restore it, or (b) delete the comms table and note "historical comms archived in `_archive/02-veronica-exchanges/`".

Agree with delete the comms table and note "historical comms archived in `_archive/02-veronica-exchanges/

2. **Planning + Architecture section is missing two live docs.** `Technology-Plan.md` is listed, but `Risk-Mitigation-Plan.md` is listed too — good. However, `technical-architect-review.md` isn't listed anywhere (because it's stale). If you archive it per §3, no change needed. If you keep it, add a row and note "superseded".

Agreed

3. **Add scope-tracker.html to the "Start Here" table**, not just the Planning + Architecture table. Per the memory-saved convention, it's the source of truth — it deserves top billing.

Agreed

---

## 8. Recommended execution order

If you want to do this in one sitting (~20 minutes):

1. Delete `comms/.DS_Store` + empty `comms/` / `artifacts/` / `leadership/` folders.
2. Move `technical-architect-review.md` and the two `hub-section-*.html` files into a new `_archive/03-review-drafts/` / `_archive/hub-drafts/`.
3. Move `the-player-hub.pptx` to `/02-owner-meetings/` (or create `deliverables/`).
4. Create the three `_archive/` subfolders, move the 30 archived files into them.
5. Decide on `wireframes.html` (peek at content, then keep or archive).
6. Update `README.md` — fix the comms table, promote `scope-tracker.html`.
7. Commit.

None of this touches the 13 active working docs. It's all structural.

Agreed

---

## 9. What I deliberately did **not** recommend

- **Don't merge `Executive-Summary.md` into `Technology-Plan.md`.** Different audiences (owner vs. builder). Keep separate.
- **Don't delete `_archive/` contents.** Pre-build, the decision trail still has value. Reorganize only.
- **Don't touch `/diagrams/` or `/screens/`.** They're already tidy.
- **Don't rename files.** Renames break links in `scope-tracker.html`, `Product-Summary.md`, and the README cross-references. Only move.

---

## Sources

- [01-planning/puttshack-mvp/README.md](./README.md)
- [01-planning/puttshack-mvp/MVP-Screen-Scope.md](./MVP-Screen-Scope.md)
- [01-planning/puttshack-mvp/_archive/](./_archive/)
