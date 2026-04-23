# Amanda + Bryan: Owner Meeting Brief

**Date:** April 18, 2026
**Author:** Josh
**Purpose:** Share the technology picture coming out of this week's partner-documentation audit, surface the contract asks that audit drives for Fever, and get your decisions on three items.

---

## Where we stand

The MVP technology plan holds up. A full audit of the Fever, WeLevel/GoHighLevel, and Supabase documentation this week produced 27 differences between the plan and the real vendor specs. Most are internal implementation details. Four change the story you should hear before the Fever contract closes.

## What changed in the technology picture

Three shifts matter for this meeting.

1. **Fever does not carry phone numbers.** The Reporting API returns name and email on buyers and on each attendee ticket, and both fields are nullable on any given record. The original plan used phone as the primary identity key. Phone now moves to Player Hub onboarding as a secondary tiebreaker. The player-confirmed email is the primary key.
2. **Fever has no public webhooks.** Every planning document had polling as the MVP path. The audit confirms polling is permanent unless Fever commits push delivery as a roadmap item. This moves webhook delivery from "maybe MVP" to "Phase 2 contract ask."
3. **Email fields are nullable on every Fever record.** Orders arriving with null email cannot resolve into the player database automatically. MVP scope now includes an admin-review queue for partial-PII orders. The scope is small (one admin screen, one counter), but it is new.

A fourth item is operational more than strategic. We are adopting the official GoHighLevel TypeScript SDK instead of hand-rolling GHL API calls. The SDK handles token refresh, webhook signature verification, and app install/uninstall events out of the box. This reduces custom code and removes three classes of integration bugs.

## Decisions we need from you today

1. **Who owns the Fever contract asks below?** The requests work best coming from the person with the existing Fever relationship. If that is Amanda, we need alignment on how and when they land in writing.
2. **Are you comfortable formalizing the asks in writing (email at minimum) before contract signature?** Verbal commitments will not hold if Fever's data quality degrades mid-season.
3. **Can we schedule a follow-up after Fever responds?** Three of the five asks are go/no-go for the polling-first MVP architecture (completeness SLA, freshness lag, credential rotation). The other two are roadmap (webhook delivery, per-attendee role flag).

## Fever contract asks

These tie directly to the audit findings. Each has a specific operational reason.

1. **Data-completeness SLA on `Buyer.email` and `Owner.email`.** Target: at least 95% non-null on paid orders. Below this, the admin-review queue becomes a weekly time sink for founders.
2. **Data-freshness commitment on `CREATED_DATE_UTC` queries.** Real-time, or a documented maximum lag (for example, 15 minutes). Our polling cadence depends on this. A multi-hour indexing lag would force cron intervals to 2+ hours and push registrations into next-day attention.
3. **Webhook delivery of purchase events as a Phase 2 roadmap commitment.** Polling is permanent for MVP. Webhook support would remove a class of retry, timeout, and cold-start problems for Season 2 and beyond.
4. **Per-attendee role flag on the `OrderItem` response.** Which ticket in a multi-ticket order belongs to the buyer. The current API does not mark this. Without it, the invite-link flow treats every ticket as "unknown" and resolves it through the Player Hub, which adds friction.
5. **Credential provisioning and rotation cadence.** Fever's API uses an OAuth 2.0 password grant. We need the provisioning account name, the rotation cadence, and the handoff path when credentials rotate. Without this, a mid-season credential change breaks the integration silently.

## Risk posture: what got smaller, what got added

Got smaller:
- GoHighLevel integration risk. The SDK adoption removes the failure modes around token refresh and webhook signature verification.
- Data-model ambiguity for player identity. The three-layer key model is now concrete and documented in Technology Plan §4 R4.

Got added:
- Admin-review queue for partial-PII Fever orders. Small scope, ~1 day.
- Apple Sign-In `.p8` key rotation every 6 months. Operational maintenance, calendar reminder.
- Supabase Realtime rule: never DELETE from `scores`. Dispute overrides use soft-status to avoid fan-out to every connected player. Single implementation rule.

Net: the risk surface is smaller, and the new items are maintenance cadence rather than architecture concerns.

## What is not in this brief

- Full 27-item audit. It lives at `01-planning/puttshack-mvp/partner-docs-audit.md`. Happy to walk through any of the 19 items not covered above in a longer session.
- Timeline or effort-estimate changes. The next session closes the remaining P1 and P2 items, then re-baselines the estimate table.
- Scope-tracker updates. Deferred to Session 26 by design. The IDs referenced above (PL-008, PL-015, PL-020, PL-021, PL-080) are already tracked.

---

## Appendix

### Technology decisions made this week

| Decision | Choice | Why |
|---|---|---|
| GHL API client | Official TypeScript SDK | Handles token refresh, webhook signature, app install lifecycle. Reduces custom code. |
| `fever_staging` upsert | Postgres function with raw SQL `ON CONFLICT` | Batch-durable, runs outside the request cycle, single conflict key on `fever_transaction_id`. |
| Identity primary key | Player-confirmed email (not phone) | Phone is not in the Fever schema. Email is the only field both sides can present. |
| Dispute resolution | Soft-status via `score_status = 'disputed_overridden'` | Supabase Realtime DELETE events cannot be filtered, so raw deletes fan out to every connected player. |
| PROPOSED PL-NEW items | Folded into PL-015 (Fever async), PL-021 (GHL OAuth tokens), PL-008 (Apple OAuth) | Keeps the scope tracker tight. No new top-level IDs. |

### What is still on the Session 26 list

Fourteen P1 items, four P2 items, and three P0 items that are implementation details rather than story changes:

- Fever async-search runbook. Polling already works; the runbook formalizes the two-call pattern and retry/backoff.
- GHL `oauth_tokens` table in Supabase. The SDK handles the mechanics. We persist per-location tokens in a new table.
- GHL webhook RSA-SHA256 signature language in Risk Mitigation Plan D2. The SDK verifies. The doc needs updating.
- Full P1/P2 propagation into `scope-tracker.xlsx`, `diagrams/data-model.md`, `Product-Summary.md`, `MVP-Screen-Scope.md`.

### Reference

- Audit: `01-planning/puttshack-mvp/partner-docs-audit.md`
- Technology Plan (updated this session): `01-planning/puttshack-mvp/Technology-Plan.md`
- Risk Mitigation Plan (updated this session): `01-planning/puttshack-mvp/Risk-Mitigation-Plan.md`

### Meeting outcome

_**Awaiting capture as of Session 27 (2026-04-18).** Paste meeting notes here or summarize them to Josh for transcription. Specifically needed:_

_1. Owner decision on each of the five Fever contract asks above (who leads, target date, written vs. verbal)._
_2. Answers to any of the ten new open questions from `02-owner-meetings/open-questions-2026-04-18.md` (Q47 through Q56 in `docs/PROJECT-NOTES.md`)._
_3. Any decisions on still-open carried items (Fever ticketing format, cancellation policy, QR destination, insurance, player acquisition, friend groups, GHL Community, Puttshack dates)._
_4. Follow-ups that must happen before Session 28._
