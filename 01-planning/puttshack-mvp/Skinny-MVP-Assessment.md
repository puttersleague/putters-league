# Skinny MVP Assessment

**Date:** 2026-04-19
**Status:** Recommendation — green-light pending six validation answers
**Subject:** Pivot from Player Hub PWA + Supabase architecture to a configuration-only stack (GHL + Google Sheets + published leaderboard) for Season 1.

---

## Verdict

**Feasible, and a major effort reduction — but with real gaps to close.**

This is a well-framed strip-down. It keeps the commercial spine (Fever sales, Puttshack venue, $75 / 4 weeks, 100-player cap) and cuts the entire bespoke software build. If three or four specific questions resolve favorably, Season 1 can run on this architecture without writing a line of React Native or standing up Supabase.

---

## What this saves vs. the prior plan

The prior plan was 550–700 developer hours for the React Native + Supabase MVP, or 255–362 hours for the Website / Player Hub MVP. The Skinny MVP is essentially configuration work in GHL + a Google Sheet + a published leaderboard view. Rough estimate: **50–100 hours of mostly non-developer work** plus copywriting. That is a 5–10x reduction in build effort.

It also eliminates these scope items entirely:

- Supabase as system of record, plus Supabase Auth and Realtime
- The Player Hub PWA at `play.puttersleague.com`
- Fever Reporting API polling infrastructure (replaced with manual CSV download)
- GHL → Supabase bounce/unsubscribe sync pipeline
- Facebook App Review submission, Apple `.p8` rotation runbook, Google/Apple/Facebook OAuth providers
- The SMS check-in "I'm Here" flow (Puttshack kiosk handles arrival)
- Partner verification with the 30-minute auto-lock and the dispute queue
- Invite-link signing-secret rotation
- The bulk of the admin dashboard

It also meaningfully de-risks the two biggest known blockers. The Fever signing timeline matters less because the architecture works without API access — CSV is the primary path, not a fallback. And the identity-model tier-4 admin merge becomes academic because the on-site coordinator absorbs edge cases in person.

---

## Direct conflicts with prior agreed decisions — decide explicitly

These are not gaps in the Skinny MVP narrative; they are points where it silently reverses something already agreed and documented in PROJECT-NOTES.md. Flag intentionally so they are not re-litigated mid-season.

### Pairings, partners, and tee times

The prior plan has firm decisions: same partners persist across rounds, groups of 2–6, paired ahead of time with assigned tee times in a 6:30–7:00 window, players can request partners at registration, and Puttshack's own grouping is ignored because PL controls pairings. The Skinny MVP narrative has players "show up, head to their bay" with no partner request, no pre-assignment, and no tee time logic.

**Proposed resolution (Josh, 2026-04-19) — pending owner sign-off:** best-effort grouping, no tee times. Friend requests are captured on the intake form. PL builds the weekly roster sent to Puttshack honoring friend requests where bay capacity allows. Unmet requests rotate fairly and try again the following week. The pre-night reminder tells each player who they are grouped with. Tee times are dropped — players arrive within the 6:30–7:00 window and the Puttshack kiosk assigns play order.

This is lighter than strict pre-assignment (lower weekly founder burden) but preserves the friend-pairing product promise. Three downstream details still to land: intake form field design for partner requests, treatment of one-way (unreciprocated) requests, and whether multi-ticket purchasers route through the same "name your friends" flow rather than a separate invite-link flow. See `comms/skinny-mvp-validation-questions.md` Q5.

### Phone number: previously required, now optional

Memory note `project_phone_required_hub.md` records that phone was required at Hub onboarding specifically because it guarantees the identity-model tier-2 tiebreaker. Going optional is fine for a lighter experience, but it does re-open the identity reconciliation problem that the coordinator will absorb. Make this trade-off conscious.

### Score entry model

Prior plan: per-course (9 holes), score entered twice per session, Puttshack scoreboard resets between courses, with photo and partner verification. Skinny MVP aligns on per-course capture but drops partner verification and photo evidence. That is the right simplification if the coordinator is the back-stop, but the coordinator then becomes the verification layer, which increases on-night workload.

---

## Hidden complexity and gaps worth pressure-testing

### The "personal page" is the single biggest unknown

The spec describes a tokenized, no-login, personalized page inside GHL/WeLevel that shows Profile, Stats, and the live leaderboard, reached from a "hotel key card" link in every email and SMS. GHL's native building blocks — funnels, forms, surveys, client portal — do not cleanly deliver a public, tokenized, per-contact page that renders *this specific user's* data without a login.

It can be approximated with a public page, a URL token, and client-side JS hitting a Sheets / Apps Script endpoint, but that is a small custom build, not pure GHL configuration. Verify with WeLevel before planning around it. If it does not come out of the box, consider whether "personal page" is essential for Season 1 — a branded static leaderboard plus "your scores will be in tomorrow's email" may be sufficient.

### A2P 10DLC SMS registration

US carrier approval for business SMS through GHL is a 1–4 week process and is non-negotiable for bulk texting. If WeLevel has not already completed this for PL's account, it is a schedule risk that is invisible until the first send bounces. Confirm status this week.

### The at-bay QR is identification-lite, not identification

Typing an email or phone on a phone keyboard at a noisy bay is friction-prone and typo-prone. A Fever buyer whose OAuth email is `x@fevermail.com` but who types their "real" `x@gmail.com` at the bay creates an orphan score. The coordinator absorbs it — but that is another line item on the coordinator's plate.

A cheap mitigation: the QR code URL encodes the `bay_id`, and the form auto-fills if the player is coming from a tap on their personal page (signed token in URL). Still GHL-configurable; just needs design.

### Coordinator workload is higher than it sounds

The coordinator is being asked to do, per night: greet arrivals, place QR codes, confirm every player submitted after each round, check Trackaball screens for anyone who did not, enter fallback scores, capture Trackaball photos for disputes, approve scores as they come in, and stay 15–30 minutes post-round. At 100 players × 2 rounds in a ~2-hour window, that is non-trivial for Amanda + Bryan — especially because they are also doing founder work (player welcomes, F&B coordination, dispute judgment). One full-rehearsal dry-run before Week 1 is cheap insurance.

### Leaderboard rendering from a published Google Sheet

Published sheets are cached up to ~5 minutes, unbranded, and not mobile-optimized. This works, but it looks like a Google Doc. A lightweight Vercel page that reads the public sheet via its JSON endpoint and wraps it in PL branding is a 4–8 hour lift and preserves the brand. Worth the investment.

### Scoring math clarification

Two 9-hole courses per night. Is the weekly score the sum of the two courses, the higher of the two, or both counted separately? Puttshack scoring is points-based (higher wins), so this matters — players will ask. Define it in the rulebook before Week 1.

### Waiver via checkbox

The phrase "only if Puttshack's coverage requires it" is still open from the prior plan. If Puttshack's insurer wants a signed waiver, a GHL form checkbox may or may not satisfy them. Get a written answer from Puttshack risk/ops before the Fever listing goes live — this has been open for a while.

### Fever CSV export

The whole sales-window loop depends on Fever providing a daily exportable ticket list with buyer email and (ideally) phone. This was open question Q46 / part of PL's Fever asks. Confirm before committing to this architecture — if the export is not clean, someone is re-typing from PDFs every morning.

### Dispute resolution without player-side photos

Previously the player photographed the Trackaball screen at submit. Skinny MVP drops this, putting Trackaball-screen evidence entirely on the coordinator. Consider keeping the player photo as *optional* in the score-entry form — it costs nothing in the form and gives a fallback when the coordinator missed a screen.

---

## What "done" should look like before commit

Six clear yeses before locking this in:

1. WeLevel can stand up the personal-page pattern (or a workable equivalent).
2. A2P 10DLC SMS registration is complete or scheduled.
3. Fever daily CSV export is real and clean.
4. Puttshack accepts the QR-at-bay per-week responsibility (or the coordinator owns it).
5. An explicit decision on whether partners and tee times are in-scope for S1 or deferred.
6. Waiver handling matches Puttshack's insurer expectations.

None of these are show-stoppers individually. Two or more landing "no" starts to erode the savings and pushes work back into custom territory.

---

## Recommendation

Green-light the Skinny MVP as the working plan for Season 1, with a one-week validation sprint to close the six items above. If all six land yes, this is a clean 5–10x effort reduction with no meaningful loss to the Season 1 learning goal. If two or more land no, revisit — the Website MVP (~255–362 hours) is likely still the right fallback, not the full React Native plan.

Validation questions are drafted in `comms/skinny-mvp-validation-questions.md`.

---

## Sources

- [docs/PROJECT-NOTES.md](../../docs/PROJECT-NOTES.md) — Agreed decisions, partnership status, prior MVP architecture, open questions
- [01-planning/puttshack-mvp/Technology-Plan.md](Technology-Plan.md) — Prior architecture (Vercel KV + Sheets + Apps Script v1.1; superseded by Player Hub + Supabase per Session 17)
- [01-planning/puttshack-mvp/Risk-Mitigation-Plan.md](Risk-Mitigation-Plan.md) — Adversarial review of the Sheets-era plan
- [01-planning/puttshack-mvp/Validation-Report.md](Validation-Report.md) — Pre-development validation findings
- Memory: `project_phone_required_hub.md`, `project_onsite_coordinator.md`, `project_puttshack_pairings.md`, `project_puttshack_ops.md`, `project_fever_confirmed.md`
