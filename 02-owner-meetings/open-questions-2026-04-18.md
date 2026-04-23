# Open Questions for Amanda + Bryan

**Date:** 2026-04-18 (Session 27, Phase 2)
**Meeting:** Today's owner check-in
**Scope:** New questions surfaced since the Session 26 Phase 0 audit, plus still-open items from prior sessions that need owner input before Development Kickoff (Phase 7 of Session 27).

The numbering here matches the Q-numbers appended to `docs/PROJECT-NOTES.md` Open Questions so the two files stay in sync.

---

## A. New questions for today's meeting

### Q47. Who owns each of the five Fever contract asks?

The Amanda + Bryan brief (`02-owner-meetings/2026-04-18-amanda-bryan-brief.md`) lists five requests for Fever:
completeness SLA on buyer/owner email, freshness lag commitment, webhook delivery on the Phase 2 roadmap, per-attendee role flag, and credential rotation cadence.
Need a named owner per ask and a target date for each to be put in writing.

**PL recommendation:** Amanda leads all five given the existing Fever relationship. Target writing by end of next week.

### Q48. Are the five asks formalized in writing (email at minimum) before contract signature?

Verbal commitments will not hold if Fever's data quality drifts mid-season. Three of the five (completeness, freshness, credential rotation) are go/no-go for the polling-first architecture; a written record is required.

**PL recommendation:** Yes. Email or a signed side-letter. Signature blocked until confirmation lands.

### Q49. When does the Fever contract close?

PL-095 is still blocked. The load-test and Week-1 milestones in Phase 7 need a target signing date to plan against. Fever was "not yet signed but very likely" as of April 13.

### Q50. Follow-up cadence after Fever responds

Three of the asks are architecture-blocking. Need a scheduled follow-up call with Fever once their responses land so PL does not spend cycles polling for a non-answer.

### Q51. Weekly remote admin operator (PL-086 still blocked)

Amanda + Bryan cover the on-site coordinator role for MVP. The remote admin load (Fever import monitor, pairing review, dispute queue, standings verification) is estimated at 1 to 2 hours per week. No named owner.

Options previously raised: on-site staffing service, admin-experienced operator hire, rotating in-house duty, or fold into Amanda/Bryan capacity.

**PL recommendation:** Operator decision needed before development kickoff. Default to founders covering both on-site and remote for Season 1; formalize the remote duty on a shared calendar so nothing slips.

### Q52. Identity model flip awareness: phone to email as primary key

Phase 0 inverted the tier-1/tier-2 model: email is now the primary authoritative key, phone is the tier-2 tiebreaker, name + creation-timestamp is tier-3, admin manual-merge is tier-4.

**Owner confirmation:** Comfortable with this before we share `the-player-hub.pptx` externally? The current Slide 6 still reads "Phone is primary. Email is secondary," which is the pre-Phase 0 order. Must-fix before the deck leaves the room.

### Q53. Facebook App Review submission timeline (G-S-2)

Facebook Login App Review remains a pending risk. Until it clears, the Hub ships with Google + Apple enabled and Facebook hidden from the sign-in screen. Review can take 1 to 6 weeks depending on back-and-forth.

**Question:** Is MVP acceptable with Google + Apple only at launch, Facebook enabled after review clears? Who owns the submission (privacy policy, data-use declaration, demo video)?

**PL recommendation:** Yes to Google + Apple at launch. Josh owns the submission package and files during Phase 7.

### Q54. Apple `.p8` key rotation calendar owner

Apple Sign-In enforces a 6-month private-key rotation. Missing it locks every Apple-signed-in player out silently. Needs a named owner and a reminder on a shared calendar.

**PL recommendation:** Josh owns the rotation runbook, with a calendar reminder shared with Amanda and Bryan. First rotation falls 6 months after the Apple account is set up in Phase 7.

### Q55. Fever data-completeness monthly review

Escalation threshold is "partial-PII rate above 5%" on a rolling monthly window. No named owner yet.

**PL recommendation:** Josh compiles the monthly check and surfaces the number to Amanda; Amanda escalates to Fever if the number exceeds the threshold. Cadence: first Monday of each month.

### Q56. Invite-link signing-secret rotation owner

Per-season rotation of the invite-link signing secret is part of the D6 condition set. Small operation, but missed rotations break multi-ticket onboarding for the new season.

**PL recommendation:** Rotate automatically on "new season created" via a Next.js API route. Josh to implement during Phase 7. No ongoing owner needed.

---

## B. Still-open questions carried forward

These are unresolved from prior sessions and still block Phase 7 kickoff.

### Q32 / PL-032. Friend groups of 3 to 4 all requesting each other

Currently the pairing engine handles mutual pairs. Groups of 3 to 4 friends all requesting each other is out of scope unless confirmed. Full team registration (3 to 6 pre-formed teams) is explicitly Phase 2.

**PL recommendation:** Pairs-only for MVP. Revisit after Season 1 if demand surfaces.

### Q25 / PL-018. Cancellation and refund policy

**PL recommendation:** Full refund before Week 1, non-refundable after Week 1. Pre-season refunds through Fever; roster removal on PL side.

### Q40 / PL-025. QR code destination

Currently `qr-code.ai` points at `puttersleague.com`. Question is whether this changes when Fever is live.

**PL recommendation:** Keep website as the router; Fever listing is reached through the website. This preserves branded entry, analytics, and a single landing page to update later.

### PL-011. Fever ticketing format

Season pass, bundle, multi-session, timed entry, or open-date voucher? The 4-week commitment must map to one purchase cleanly.

**PL recommendation:** Season pass format aligned to a 4-week window. Amanda confirms with Fever.

### PL-092. Insurance coverage

Puttshack likely requires general liability. Budget $500 to $1,500/year. Question: does PL's existing tournament policy cover recurring league ops at a third-party commercial venue?

### PL-094. Player acquisition strategy

16-player floor, 100-player cap for Season 1. Fever marketplace helps but is not a committed channel. Which one of referral incentives, corporate team-building, Puttshack cross-promotion, or paid social is the committed lead channel?

### PL-063. GHL Community channel

Not enabled on the current WeLevel account. Deferred to Phase 2. Fallback for MVP: WhatsApp group or similar.

**Question:** Has WeLevel been asked to enable the module for Phase 2, and is WhatsApp (or equivalent) acceptable as the MVP fallback?

### PL-035. Puttshack date confirmation

League-night dates must be confirmed with Puttshack before tickets go on sale on Fever. Still blocked.

---

## C. Phase 0 decisions that should be on the owner's radar

Not open questions, but the owner should hear these before the next external conversation.

- Identity model: email primary, phone tier-2 tiebreaker, name + creation-timestamp tier-3, manual merge tier-4. Flipped from the prior phone-primary model.
- Phone required on every creation path: Hub onboarding, invite registration, walk-up, admin Create Player. Profile Edit rejects an attempt to clear phone.
- Fever polling is permanent for MVP (no webhook support from Fever today). 30 to 60 minute cadence.
- GHL TypeScript SDK adopted; it owns RSA-SHA256 webhook signature verification and token refresh. PL owns public-key rotation and webhookId-based replay protection.
- Score disputes are soft-status: original row updated to `disputed_overridden`, replacement row inserted with `supersedes` FK. Never DELETE from `scores`.
- Supabase SSR conventions: `getClaims()` in server code, `(select auth.uid())` wrapping in RLS, every RLS-referenced column indexed in the same migration.
- Apple `.p8` 6-month rotation is now an operational runbook line item.

---

## D. Deck corrections before external use

These are action items, not owner questions. Called out here because they touch today's conversation.

- `02-owner-meetings/the-player-hub.pptx` Slide 6: identity-model text must flip from "Phone is primary. Email is secondary" to "Email is primary. Phone is the tier-2 tiebreaker."
- Slide 20: "5-MIN POLLING" contradicts Slide 6's "30-60 min poll." Align to 30 to 60 min.
- Slides 7, 10, 17 are accurate on-slide but benefit from verbal augmentation per `the-player-hub-assessment-2026-04-18.md`.

---

## Sources

- [02-owner-meetings/2026-04-18-amanda-bryan-brief.md](../02-owner-meetings/2026-04-18-amanda-bryan-brief.md)
- [02-owner-meetings/the-player-hub-assessment-2026-04-18.md](../02-owner-meetings/the-player-hub-assessment-2026-04-18.md)
- [01-planning/puttshack-mvp/scope-tracker.xlsx](../01-planning/puttshack-mvp/scope-tracker.xlsx)
- [01-planning/puttshack-mvp/Risk-Mitigation-Plan.md](../01-planning/puttshack-mvp/Risk-Mitigation-Plan.md)
- [docs/PROJECT-NOTES.md](../docs/PROJECT-NOTES.md)
