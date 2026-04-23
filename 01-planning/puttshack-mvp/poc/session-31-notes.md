# Session 31 POC Notes — Mobile Operator UX + Forms Probe

**Date:** 2026-04-20
**Scope:** Mobile operator UX test (Sheets app vs. Google Forms) + Forms capabilities probe + Variant C architecture clarification.
**Headline:** Forms *passed* the mobile UX test and was decisively better than the Sheets mobile app — **but this is not a variant decision**. Forms is one option. formRanger, Supabase-direct paths, and approaches not yet surfaced all remain in scope for Session 32.

---

## What ran

- **Task 1A — Raw Sheets mobile app, 20 scores.** Executed on phone against Session 30 POC Sheet. Qualitative finding: painful. Not recommended for a live 100-player event.
- **Task 1B — Google Forms build + mobile entry.** Built a Form bound to the POC Sheet. Tested score submission on phone. Qualitative finding: materially better than the Sheets app — tap targets larger, validation present, no accidental cell edits.
- **Tasks 2 + 3 — bad-data + delete-row.** Run on the Sheets side (covered by the Sheets UX pass).
- **Forms probe.** Explored formRanger (dynamic dropdowns from Sheet ranges), Form response → Sheet wiring, and the question of whether Forms can prevent duplicates.

## What's decided

- **Sheets mobile app as the operator surface is out.** No scenario in which Amanda or Bryan edits cells directly on a phone during a live event.

## What's explicitly NOT decided

- **Variant B (Forms + Sheet + Vercel) is not the chosen path.** Forms passing the mobile UX test promotes Variant B from "probably untenable" to "viable option" — nothing more.
- The Variant A vs. B vs. C decision remains **open** pending Session 32.

## Architectural findings (Forms)

Documented during the Forms probe, all relevant to Session 32's decision:

- **Duplicate submissions are structurally possible.** Forms has no native cross-row uniqueness constraint. Two submissions for the same `(player_id, course_id, night_id)` will both land as separate rows. Mitigations considered: (a) Sheet-side `ARRAYFORMULA` duplicate-flag column, (b) QUERY-level dedup via `GROUP BY` with `MAX(submitted_at)`, (c) Apps Script `onFormSubmit` trigger that rejects/flags dupes, (d) DB-level `UNIQUE` constraint (only available under Variant C). Structural problem Forms cannot solve on its own.
- **Form field → Sheet schema gap.** Current Form skipped the combined `P002 — Maria Garcia` dropdown format, so Sheet rows are missing `player_id` and `league_night_id`. Two paths forward if Variant B proceeds: Path 1 — helper `ARRAYFORMULA` columns on Sheet that derive `player_id`/`night_id` from Form fields; Path 2 — rebuild the Form with combined dropdowns (formRanger supports this). Neither is free; both are load-bearing for the Leaderboard QUERY.
- **Forms is the wrong tool for player self-service.** Forward-looking scenario: players scanning a QR code at Puttshack to self-enter their own scores. Shared QR code + identity model is incompatible with Forms' anonymous-submission model (or with Google-Account-auth Forms, which requires players to have personal Google accounts and surfaces their email to the admin — both unacceptable). The Player Hub (Variant C's architecture) is the only path that cleanly supports this: QR deep-links to an authenticated Hub session, and identity comes from auth rather than from the QR itself.

## Variant C architecture — consolidated

Josh's "Player Hub Lite" layer/tool table was refined into the authoritative Variant C chart. Two row changes vs. Hub Lite as originally sketched:

1. **Admin surface** row replaced — `/admin` Next.js page (mobile-first, magic-link auth, role-gated via `is_admin` flag + RBAC middleware, custom UI for roster paste / score entry / dispute edits, `admin_actions` audit log on every write). The mobile-first property is load-bearing — it's the reason `/admin` exists instead of Supabase Studio. The audit log is load-bearing for dispute resolution and post-mortems.
2. **Admin backend** row added — Next.js API routes + Supabase client with row-level security; `admin_actions` table captures `operator_id`, timestamp, and before/after values for every mutation. This is the structural fix for the Session 30 orphan-write failure mode.

All other rows (Ticket sales, Ticket data ingest, Intake/profile, Player comms, Player auth, Player interface, Score entry, Player data store, Score data store, Leaderboard compute, Leaderboard display, Personal page, Partner verification) match Hub Lite unchanged. The score-data-store row's `UNIQUE(player_id, course_id, night_id)` constraint is the other single biggest structural advantage over Variant B — Forms cannot enforce this, Postgres does it for free.

Full chart is in the chat transcript for this session.

## Open questions carried into Session 32

- **formRanger variant vs. plain Forms.** Does formRanger's dynamic-dropdowns capability materially close the Form-field → Sheet-schema gap, or does it just change the friction surface?
- **Supabase-direct variants.** Paths that use Supabase as the write path without a full Hub build — e.g., a minimal `/admin` route over Supabase with no player-facing PWA. Cost-benefit against Forms-based Variant B.
- **Approaches not yet surfaced.** Explicit ask from Josh: what *haven't* we considered? Candidates worth exploring include: Airtable as write surface, Retool/Tooljet for operator admin, Supabase Studio + mobile-safe custom policies, Tally/Typeform as Forms alternatives with better validation, Cloudflare Workers + D1 (lighter-weight than Supabase). None of these are recommendations — they're the space Session 32 should survey before narrowing.

## Artifacts

- `01-planning/puttshack-mvp/poc/session-31-test-script.md` — test script + capture slots (partial fills)
- `01-planning/puttshack-mvp/poc/session-30-notes.md` — unchanged
- POC Google Sheet — `13fUbjjnGlvdmP1w9-lzIgKju53ryikSkfTdhnL1FKJ8`
- POC Google Form — bound to the above Sheet as `Form Responses` (exact sheet tab name TBC)
- Vercel leaderboard — `https://leaderboard-web-chi.vercel.app` (unchanged from Session 30)

## Status

- Sheets mobile app eliminated as an admin surface.
- Forms promoted to viable option (not chosen).
- Four variant families on the table for Session 32: Forms-based (plain), Forms-based (formRanger), Supabase-direct, and "approaches not yet considered."
- Variant C architecture chart is the authoritative reference for the Supabase-direct end of the spectrum.
- No Agreed Decisions changed.
