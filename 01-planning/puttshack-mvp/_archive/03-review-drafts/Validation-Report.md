# PLPS MVP: Pre-Development Validation Report

**Date:** April 12, 2026
**Assessor:** Claude Code (validation pass across all 9 current planning documents)
**Scope:** `01-planning/puttshack-mvp/` only. No v1 references.
**Status:** Findings identified and resolved. All documents updated April 12, 2026. See Resolution Tracker (Section 7) for status of each item.

## Documents Assessed

| Document | Role |
|----------|------|
| Technology-Plan.md | Authoritative technical reference |
| Executive-Summary.md | Exec summary with unit economics, risks, timeline |
| Product-Summary.md | User stories, functional/UX requirements, data specs |
| Risk-Mitigation-Plan.md | 5 critical risks with mitigations and acceptance criteria |
| Fever-API-Integration-Reference.md | Fever public API catalog |
| scope-tracker.html | Interactive scope tracker (PL-001 through PL-109) |
| PLPS-MVP-Overview.html | Founder-facing executive overview |
| System-Flow-Diagram.html | Interactive 6-tab architecture and data flow diagram |
| README.md | Document index |

---

## Summary

The plan is well-structured and the technology approach is sound for MVP scale. The adversarial review (Session 9) significantly improved the architecture, particularly the Vercel KV buffering pattern. However, the improvements from that review were not fully propagated back into the Technology-Plan's feature specs, creating contradictions that would confuse a developer.

**5 blocking findings** (contradictions or missing specs that must be resolved before build), **8 should-fix items**, **4 nice-to-haves**, and **5 unidentified risks**.

The technology stack is viable. The effort estimate needs adjustment from "~2 weeks" to "~3 weeks part-time" once missing scope items are included.

---

## 1. Blocking Findings

These contradictions would cause a developer to build the wrong thing or make incorrect assumptions.

### B-1. Leaderboard Data Source Contradiction

The documents disagree on where the leaderboard reads its data.

| Document | What It Says | Location |
|----------|-------------|----------|
| **Technology-Plan** | "Reads from Standings sheet via Apps Script web app endpoint (returns JSON)" | Line 380 (Section 5, Leaderboard spec) |
| **Executive-Summary** | "The leaderboard reads from Vercel-side data, not Sheets directly" | Line 87 |
| **Risk-Mitigation-Plan** | "The leaderboard reads from the same Vercel KV store for near-instant display" | Lines 92, 96 |
| **Risk-Mitigation-Plan** | Acceptance criterion: "Leaderboard reads from Vercel-side data store, not Sheets directly" | Line 118 |
| **Product-Summary** | FR-9 notes: "Reads from Vercel-side data store, not Sheets" | Line 84 |

**Impact:** A developer would not know whether to build the leaderboard reading from Vercel KV (fast, decoupled from Sheets) or from Sheets via Apps Script (simpler but defeats the purpose of the buffering architecture). These are fundamentally different implementations.

**Root cause:** Technology-Plan section 5 (Leaderboard spec) predates the adversarial review in Session 9 that introduced the Vercel KV pattern. The Risk Mitigation Plan and Executive Summary were updated; the Technology-Plan feature spec was not.

**Resolution:** Update Technology-Plan line 380 to: "Reads from Vercel KV (or Upstash Redis) for near-instant display. Google Sheets is the durable canonical record, updated via Apps Script batch pull." This aligns with the post-adversarial-review design in 4 of the 5 documents.

---

### B-2. Group Size Conflict

| Document | Group Size | Location |
|----------|-----------|----------|
| **Executive-Summary** | "groups of 2-4" | Line 20 |
| **Product-Summary** | FR-3: "Groups of 2-4" | Line 78 |
| **Technology-Plan** | "Players assigned to groups of 4-6 each session" | Line 284 (Section 5, Pairing Algorithm) |
| **Technology-Plan** | "Example group of 6: 2 confirmed pairs + 2 solo players" | Line 294 |
| **Technology-Plan** | Puttshack: "max 6 players per hole" | Line 46 |

**Impact:** The pairing algorithm cannot be built without a definitive group size. Groups of 2-4 and groups of 4-6 produce different algorithm logic, different Puttshack course utilization, and different player experiences.

**Root cause:** "2-4" likely conflates partner pairs (2 people) with full group size. The Technology-Plan algorithm spec (4-6) matches the Puttshack venue constraint (max 6 per hole) and the working examples in the document.

**Resolution:** Align on **2-6** (updated post-Session 12 per owner decision). Minimum group = partner pair (2); max = 6 per Puttshack hole.

---

### B-3. Season Length Undefined and Inconsistent

| Document | Season Length | Location |
|----------|-------------|----------|
| **Executive-Summary** | "4 weeks" | Line 20 |
| **Product-Summary** | "4?-week" (flagged TBD with ?) | Lines 1, 31 |
| **Technology-Plan** | "N weeks (TBD)" | Lines 36, 151, 540+ |
| **Risk-Mitigation-Plan** | Implicitly 4 weeks (Weeks 1-4 structure) | Throughout |
| **Scope tracker** | PL-091: "TBD" | — |
| **Fever-API-Integration-Reference** | "4-6 week league" | Line 162 |

**Impact:** Season length drives the data model (Sessions count), pricing model, Fever listing configuration, and the pairing algorithm's round-robin cycle. "N weeks TBD" is honest but must be resolved before build.

**Resolution:** **Owner decision.** Recommend locking at **4 weeks** for Season 1 pilot and updating all documents. The season length is a configuration value in the Seasons sheet — trivial to change later. The Risk Mitigation Plan already assumes 4 weeks.

---

### B-4. Multi-Ticket Onboarding (PL-023) — MVP-Critical With No Feature Spec

| Document | What It Says | Location |
|----------|-------------|----------|
| **Product-Summary** | US-2: "As a buyer of multiple passes, I want to invite my group members" — **High priority** | Line 58 |
| **Product-Summary** | FR-14: "Multi-ticket onboarding: buyer receives post-purchase link" — **High, MVP-critical** | Line 94 |
| **System-Flow-Diagram** | Shows the multi-ticket branch with PL-023 label and open question callout | Tab 1 |
| **Risk-Mitigation-Plan** | "Session 9 proposed a solution but it's not built" — tracked as lower-priority risk | Line 349 |
| **Technology-Plan** | **No feature spec in section 5.** Not addressed. | — |

**Impact:** This is labeled "MVP-critical" and "High priority" in the Product Summary but has zero build spec. A developer would not know what to build. When a buyer purchases 4 passes, only the buyer is in the system. The other 3 people need an onboarding path or Week 1 becomes chaotic.

**Resolution:** Either:
- **(a)** Write a feature spec in Technology-Plan section 5: buyer receives unique invite link post-purchase, forwards to group members, each member completes profile form, system auto-links to buyer's enrollment. Estimated effort: 1-2 days.
- **(b)** Explicitly descope from MVP. Manual workaround: admin contacts multi-ticket buyers by phone/email to onboard remaining players. Document in admin runbook.

Given the "MVP-critical" label, **(a)** is recommended.

---

### B-5. Pricing Unresolved

| Document | Price | Location |
|----------|-------|----------|
| **Executive-Summary** | "$75" | Lines 20, 149 |
| **Product-Summary** | "$??" (explicitly flagged TBD) | Lines 1, 31, 57 |
| **Technology-Plan** | Open question: "What is the target league fee?" | Line 618 |
| **Scope tracker** | PL-091: "TBD" | — |
| **Risk-Mitigation-Plan** | "$75/player" used in examples | Lines 346 |

**Impact:** Cannot configure Fever listing, build Stripe fallback, or validate unit economics without a locked price.

**Resolution:** **Owner decision.** Recommend locking at **$75** (the working number used in Executive-Summary and Risk Mitigation Plan) and updating Product-Summary. The price is a configuration value in Fever/Stripe, not hardcoded anywhere in the technical build.

---

## 2. Should-Fix-Before-Build Findings

These inconsistencies would cause confusion or rework but wouldn't lead to fundamentally wrong implementations.

### S-1. Score Entry Path Conflict Within Technology-Plan

Technology-Plan section 2 Data Flow still describes an older design where the **admin** photographs scoreboards and enters scores. This contradicts:
- Section 5 (Score Ingestion spec): Player self-report with photo validation
- Risk-Mitigation-Plan section 2A: Scores hit Vercel, buffer in Vercel KV, Apps Script batch-pulls

Additionally, section 5 step 6 says "Accepted scores write to the Scores sheet via Apps Script web app endpoint" — this contradicts the Vercel KV buffering pattern where scores write to Vercel KV first, then Apps Script batch-pulls to Sheets.

**Fix:** Update Technology-Plan section 2 Data Flow to reflect the player self-report model. Update section 5 score ingestion to describe the Vercel KV buffering architecture (score → Vercel KV → Apps Script batch pull every 2 min → Sheets).

---

### S-2. Score Range Validation Lacks Course Type Specification

System-Flow-Diagram specifies validation ranges: "18-200 for 9 holes, 36-400 for 18 holes." Technology-Plan says "configurable min/max per course" without defaults. The league format — 9 holes or 18 holes per session — is never specified.

Puttshack has 4 nine-hole courses (Technology-Plan line 46). Playing 18 holes means two courses, which complicates group logistics and scoring.

**Fix:** **Owner decision** on 9 vs 18 holes per session. Likely 9-hole given logistics. Then set the default validation range in the Technology-Plan spec.

---

### S-3. Admin Roster Delivery (FR-11) — No Tech Plan Spec

Product-Summary FR-11 (line 86): "Admin roster delivery: one-click PDF email to Puttshack venue contact."
Risk-Mitigation-Plan (line 41): "'Send Roster to Puttshack' button generates and emails a formatted PDF."
Technology-Plan section 5 and section 7: Not mentioned. No feature spec. No effort estimate.

**Fix:** Add a brief spec in Technology-Plan section 5 (Admin Interface). Add to section 7 effort estimates: ~0.5 day (HTML-to-PDF generation + email via GHL API or SMTP).

---

### S-4. No-Show SMS Protocol (FR-12) — No Tech Plan Spec, Time Threshold Conflict

| Document | Auto-Mark Absent After | Location |
|----------|----------------------|----------|
| **Product-Summary** | FR-12: "15 min" (with ? mark) | Line 87 |
| **Risk-Mitigation-Plan** | "15 min after start" | Line 155 |
| **Technology-Plan** | "30 min" (gap table in section 5) | Line 445 |

The no-show SMS protocol is described in Product-Summary and Risk-Mitigation-Plan but has no feature spec in Technology-Plan and no entry in the communications table (section 5).

**Fix:** Add no-show SMS to the Technology-Plan communications table. Align the time threshold — recommend **15 minutes** per the Risk Mitigation Plan's detailed scenario table. Add as a GHL workflow item.

---

### S-5. Walk-Up Registration (FR-16/PL-024) — No Tech Plan Spec

Product-Summary FR-16: "Walk-up registration via QR code at venue, routing to PL website." Scope tracker PL-024: "Players can register day-of at the venue. QR codes already exist."

QR codes already exist at the test Puttshack location. Without a spec, a walk-up player who scans the QR code hits a dead end or an unintended destination.

**Fix:** Either spec it (QR code routes to Fever checkout or WeLevel/Stripe registration page) or explicitly descope and document what currently happens when someone scans the existing QR codes. Medium priority — a walk-up player on league night who can't register is a missed conversion.

---

### S-6. Cancellation/Refund Policy — Blocking Decision With No Feature Spec

Executive-Summary lists this as blocking item #5. Technology-Plan section 12 lists it under "What's Missing Entirely." Recommended policy: "season passes non-refundable after Week 1. Pre-season cancellations get full refund through Fever."

No functional requirement exists for: Fever-side refund process, Sheets-side enrollment status update, or pairing algorithm handling of permanent mid-season drops (vs. single-session absences).

**Fix:** **Owner decision** on policy. Then add FR covering enrollment status changes and pairing algorithm drop handling.

---

### S-7. Score Entry Actor Mismatch

Technology-Plan section 2 Data Flow says "Admin photographs scoreboards" and "Admin enters scores via Vercel score entry page." This is a remnant from an earlier design. All other documents describe the player self-report model.

**Fix:** Change "Admin" to "Player" in the Data Flow steps. Same root cause as S-1.

---

### S-8. "9 or 18 Holes" Ambiguity

The player journey references "Play 9 or 18 holes." The scoring engine in Technology-Plan section 5 assumes "same course per session" with no normalization. If some groups play 18 holes (two courses) while others play 9, the cumulative scoring comparison breaks.

**Fix:** Specify **9 holes per session** as the MVP default. This matches "same course per session" assumption, Puttshack's 4 nine-hole course layout, and group logistics. Update player journey language.

---

## 3. Nice-to-Have Improvements

These won't block development but would improve clarity.

| ID | Finding | Fix |
|----|---------|-----|
| **N-1** | Architecture diagram (`diagrams/architecture-diagram.md`) doesn't show the Vercel KV layer introduced in the adversarial review. | Add Vercel KV as a component between Vercel Frontend and Google Sheets. |
| **N-2** | Data model is missing `score_status` field (pending_confirmation / accepted / disputed / overridden) and `submitted_at` timestamp on the Scores sheet. Both are required for the 30-minute auto-accept batch job. | Add both columns to the Scores sheet definition. |
| **N-3** | Product-Summary still has `$??` and `4?` placeholder notation for price and season length. | Replace with final values once B-3 and B-5 are resolved. |
| **N-4** | Communications table in Technology-Plan section 5 is missing the individual score confirmation SMS sent to the submitting player after their group's scores are accepted. Product-Summary FR-7 implies this exists. | Add row to the communications table. |

---

## 4. Technology Viability Assessment

**Verdict: Sound for MVP scope. No blocking technology risks.**

| Component | Viable? | Notes |
|-----------|---------|-------|
| Google Sheets (1,152 rows/year) | Yes | Trivially within 10M cell limit. Years of headroom at single-location scale. |
| Vercel KV buffering for score ingestion | Yes | Correct pattern for decoupling player UX from Apps Script reliability. Free tier handles 12 concurrent writes easily (30 req/sec on free tier). |
| Apps Script 2-minute batch pull | Yes | Within Apps Script's time-driven trigger limits (minimum interval: 1 minute). 2-minute interval is conservative and correct. |
| 30-min auto-accept as 5-min batch job | Yes | Avoids per-submission timers (which Apps Script can't reliably manage). Worst case: a score auto-accepts at ~34 minutes instead of 30. Acceptable for a social league. |
| CORS at Vercel layer (not Apps Script) | Yes | Correct architectural choice. Apps Script Web Apps have well-documented CORS issues. All browser-facing calls go to Vercel API routes; Apps Script only runs server-to-server or on its own triggers. |
| Token-based SMS auth | Yes | Appropriate for social mini golf. No app download, no OAuth, no password wall. Token in URL is sufficient security for this use case. |
| ~500-700 lines Apps Script | Yes | Pairing (~200) + scoring (~150) + CSV import (~50) + GHL sync (~100) = ~500 lines. Reasonable for the stated functionality. |
| Vercel free tier | Yes | 48 players + public leaderboard + admin pages. Well within Hobby plan limits (100GB bandwidth, serverless function invocations). |

**One concern (not blocking):** Product-Summary (line 125) mentions "Service workers + Vercel KV for score entry resilience" for offline capability. Service workers with write-through-to-KV are nontrivial to implement correctly (conflict resolution, retry queues, cache invalidation). **Recommend deferring offline support to Phase 2** and relying on Puttshack WiFi for MVP. If WiFi is unreliable, a simpler fallback is "try again in a moment" messaging.

---

## 5. Effort Estimate Validation

### Current Estimates (Conflicting)

Technology-Plan contains two different summaries:

| Section | Estimate | Location |
|---------|----------|----------|
| Section 7 (Build vs. Buy table) | "< 4 weeks part-time" | Line 531 |
| Section 8 (Phase 1 task list) | "~2 weeks part-time for a technical operator" | Line 559 |

The itemized work in both sections totals to roughly 9-14 working days. The archive (`Open-Questions-Proposed-Answers.md` line 325-333) shows Josh revised the original "~2 weeks" to "< 4 weeks" to buffer for Fever coordination and end-to-end testing.

### Missing Scope Items

Features described in Product-Summary, Risk-Mitigation-Plan, or scope tracker that have **no effort estimate** in Technology-Plan:

| Item | Source | Est. Effort | Notes |
|------|--------|------------|-------|
| Multi-ticket onboarding (PL-023/FR-14) | Product-Summary FR-14 | 1-2 days | MVP-critical. Post-purchase invite link + profile form + auto-linking. |
| Admin roster delivery (FR-11) | Product-Summary FR-11 | 0.5 day | PDF generation + email. |
| No-show SMS workflow (FR-12) | Product-Summary FR-12 | 2-3 hours | GHL workflow configuration. |
| Walk-up registration (FR-16/PL-024) | Product-Summary FR-16 | 0.5 day | If in scope. QR code routing. |
| Vercel KV setup + integration | Risk-Mitigation-Plan | 0.5 day | Implicit in score entry estimate but not broken out. |
| Load testing (12 concurrent submissions) | Risk-Mitigation-Plan acceptance criteria (line 117) | 0.5 day | Simple script, but needs to be done before pilot. |
| Admin runbook | Risk-Mitigation-Plan (line 36) | 1 day | "Build the admin runbook before building admin tools." |

### Adjusted Estimate

Adding the missing items (conservatively ~4-5 working days) to the existing 9-14 day range:

**~3 weeks part-time** (~13-19 working days at 4 hrs/day) is the more defensible estimate. The "< 4 weeks part-time" from section 7 is actually the correct external number once the gaps are included.

**Resolution:** Reconcile the two summaries. Use **"~3 weeks part-time for a solo technical operator"** as the unified estimate. Note that this assumes PL-023 (multi-ticket onboarding) is in scope. If descoped, subtract 1-2 days.

---

## 6. Risk Coverage Gaps

The Risk-Mitigation-Plan covers 5 critical risks thoroughly. These additional risks are not addressed:

### Unidentified Risk 1: Email Linking Key Failure (Medium Severity)

Google Sheets is the system of record with email as the primary linking key across Fever, GHL, and Sheets (Technology-Plan section 4, line 192). If a player uses a different email at Fever checkout vs. GHL profile form, they become an orphaned record — enrolled in Fever but not onboarded in GHL, or vice versa.

Technology-Plan section 4 acknowledges this: "If player uses different emails across Fever/GHL/Sheets, orphaned records result." But no mitigation is specced.

**Recommendation:** Add a fuzzy-match step to the Fever CSV import (match on name + partial email if exact email match fails). Add a manual reconciliation queue to the admin page showing unmatched records. Low effort (~2-3 hours to build into the import flow).

### Unidentified Risk 2: Photo Submission Failure (Medium Severity)

The entire score verification system depends on photographing the Puttshack digital scoreboard. Failure modes:
- Scoreboard auto-cycles to next screen before photo is taken
- Poor lighting or angle makes photo unreadable
- Player's phone camera fails
- Player forgets to take photo before leaving the course

Executive-Summary (line 150) mentions this as a tracked lower-priority risk. No mitigation is specced beyond "include photo instructions in player guide."

**Recommendation:** Include "How to capture your score" instructions in the player onboarding guide (specific to Puttshack's scoreboard behavior). Allow admin manual score entry override without photo as a fallback. Consider a 2-photo recommendation (one during play, one at end) as mentioned in the Risk Mitigation Plan's "What This Plan Does NOT Address" section.

### Unidentified Risk 3: GHL/WeLevel Platform Outage on League Night (Medium Severity)

All player communications — check-in links, score confirmation SMS, group assignments — depend on GHL. A GHL outage on league night would leave players without check-in links, score confirmation, or group assignment reminders.

**Recommendation:** Identify which communications are critical-path for league night operations (check-in link, score confirmation SMS). For these, have a manual fallback: coordinator or founder sends group assignments and score confirmation requests via personal phone if GHL is unresponsive. Add GHL uptime check to the pre-league-night systems checklist mentioned in Risk Mitigation Plan's implementation sequence.

### Unidentified Risk 4: Duplicate Score Submissions (Low Severity)

Technology-Plan (line 357) says "Duplicate entry prevention (one submission per group per session)" but doesn't specify how this is enforced in Vercel KV.

**Recommendation:** Enforce a composite key of `group_id + session_id` with upsert logic in Vercel KV. If a second submission arrives for the same group+session, either reject it with a message ("Scores already submitted for this group") or overwrite the previous submission and restart the 30-minute confirmation window. Specify which behavior in the feature spec.

### Unidentified Risk 5: Player Data Privacy (Low Severity)

The system collects names, emails, phone numbers, and photographs, stored across Google Sheets, GHL, and Vercel KV. No privacy policy, data retention policy, or consent mechanism is mentioned in any document.

**Recommendation:** Low urgency for a 1-location US pilot with 48 players. But before scaling to multiple locations: add a privacy notice to the registration flow, define data retention periods, and ensure photo storage has appropriate access controls. Not a build blocker.

---

## 7. Resolution Tracker

### Blocking (Must Resolve Before Build)

| ID | Finding | Owner | Resolution | Status |
|----|---------|-------|-----------|--------|
| B-1 | Leaderboard data source contradiction | Technical | Updated Technology-Plan to Vercel KV pattern | DONE |
| B-2 | Group size conflict (2-4 vs 4-6) | Technical | Aligned all docs on 2-6 (owner override post-Session 12) | DONE |
| B-3 | Season length undefined | Founder decision | Locked at 4 weeks, all docs updated | DONE |
| B-4 | Multi-ticket onboarding has no spec | Technical | Feature spec written (Technology-Plan section 4C-2) | DONE |
| B-5 | Pricing unresolved | Founder decision | Pending owner discussion. Product-Summary updated to "TBD" with clean formatting. | OPEN |

### Should-Fix Before Build

| ID | Finding | Owner | Resolution | Status |
|----|---------|-------|-----------|--------|
| S-1 | Score entry path conflict (KV buffering not in Tech Plan) | Technical | Updated Tech Plan sections 2 and 5 to Vercel KV buffering | DONE |
| S-2 | Score range validation needs course type | Founder decision | 18 holes confirmed. Validation range set to 36-400. | DONE |
| S-3 | FR-11 roster delivery missing from Tech Plan | Technical | Added spec + effort estimate (0.5 day) to Admin Interface | DONE |
| S-4 | FR-12 no-show SMS missing, threshold conflicts | Technical | Added to comms table, aligned on 15 min. Added score-submission-proves-attendance override per Josh. | DONE |
| S-5 | Walk-up registration unspecced | Founder decision | Specced as QR → Vercel landing page → Fever/fallback (Technology-Plan section 4C-3) | DONE |
| S-6 | Cancellation policy has no feature spec | Founder decision | Assume Fever resolves. | DEFERRED |
| S-7 | "Admin" should be "Player" in Data Flow | Technical | Fixed in Tech Plan section 2 | DONE |
| S-8 | 9 vs 18 holes ambiguity | Founder decision | 18 holes confirmed. Scoring engine and validation updated. | DONE |

### Nice-to-Have

| ID | Finding | Owner | Resolution | Status |
|----|---------|-------|-----------|--------|
| N-1 | Architecture diagram missing Vercel KV | Technical | Added Vercel KV layer to architecture-diagram.md | DONE |
| N-2 | Data model missing score_status + submitted_at | Technical | Added score_status, submitted_at, confirmed_at to Scores sheet in Tech Plan and data-model.md | DONE |
| N-3 | Product-Summary has $?? placeholders | Technical | Cleaned up to "TBD" with clear formatting. Final price pending owner discussion. | PARTIAL |
| N-4 | Communications table missing submitter confirmation SMS | Technical | Added "Your scores are locked in!" SMS row | DONE |

### Effort Estimate

| Finding | Resolution | Status |
|---------|-----------|--------|
| "~2 weeks" vs "< 4 weeks" conflict | Reconciled to "~3 weeks part-time" in both sections | DONE |
| Missing scope items not estimated | Added effort estimates for PL-023 (1-2d), FR-11 (0.5d), FR-12 (2-3h), walk-up QR (0.5d), load testing (0.5d), admin runbook (1d), Vercel KV setup (0.5d) | DONE |

---

## What's Solid

The plan gets more right than wrong. Specifically:

1. **The technology stack is appropriate for the scale.** Google Sheets at ~1,152 rows/year is not even close to its limits. Vercel free tier handles this traffic trivially. Apps Script is sufficient for batch processing. Zero infrastructure cost is a real advantage.

2. **The Vercel KV buffering pattern is sound.** Decoupling the player-facing score submission from Apps Script reliability was the right call from the adversarial review. The 2-minute batch pull and 5-minute auto-accept batch job are both within Apps Script's constraints.

3. **The risk identification is thorough.** The 5 critical risks in the Risk-Mitigation-Plan are the right 5 risks. The mitigation plans are specific, actionable, and have measurable acceptance criteria. The 6-week implementation countdown is practical.

4. **The "disposable stack" philosophy is correct.** The explicit plan to migrate Sheets to Supabase and Apps Script to Next.js API routes when scale demands it avoids over-engineering the pilot.

5. **The self-organization model is well-reasoned.** The Scoreholio precedent is valid. The 30-minute auto-accept with photo evidence is a practical balance of integrity and operational simplicity. The measurable success/fail criteria for evaluating the model after Week 2 are specific and actionable.

6. **The scope tracker is comprehensive.** PL-001 through PL-109 covers the full feature surface. The status distribution (Decided / Needs Input / Blocked / TBD) gives clear visibility into what's resolved and what isn't.

---

## Recommended Next Steps

1. **Founders resolve the 3 owner decisions** in the Blocking section: season length (B-3), pricing (B-5), and multi-ticket onboarding scope (B-4).
2. **Technical operator resolves the 2 technical Blocking items**: leaderboard data source alignment (B-1) and group size alignment (B-2). These are document updates, not design decisions.
3. **Technical operator addresses Should-Fix items** S-1 through S-8 as part of a single document cleanup pass before handing the Technology-Plan to a developer.
4. **Reconcile the effort estimate** to "~3 weeks part-time" and add the missing scope items to the estimate table.
5. **Then build.** The technology approach is validated. The remaining blockers are business decisions (Fever contract, Puttshack agreement, on-site coordinator) that are correctly identified in the existing documents.
