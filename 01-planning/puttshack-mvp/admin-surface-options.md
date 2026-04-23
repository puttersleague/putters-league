# Admin Surface Options for Season 1 MVP

**Date:** 2026-04-20
**Status:** Scoped variants for decision. Recommendation below.
**Subject:** Three viable architectures that pair an MVP player experience with an operator-usable admin surface. Produced during Session 29 as the architecture investigation narrowed from five candidates to the two Sheet-Primary variants plus Hub Lite + /admin.

See companion: `architecture-decision-matrix.md`, `Skinny-MVP-Assessment.md`.

---

## Why this doc exists

The Session 28 investigation surfaced a real problem with Supabase Studio as the operator surface: it is a developer tool, not an operator tool. Mobile-hostile, superuser access, no undo, raw-SQL adjacent. Amanda and Bryan cannot safely use it from the floor of a noisy Puttshack on a league night with a phone in one hand.

That means any serious MVP variant needs *something* Amanda and Bryan can actually use to fix a typo, approve a disputed score, or look up a player mid-round. Three candidates fit the bill:

1. **Sheet-Primary Lite (bare).** Google Sheet is the system of record. Operators open the Sheet on a phone and edit cells directly.
2. **Sheet-Primary Lite + /admin.** Same as above, but add a thin branded `/admin` web page that wraps the most common ops (approve score, fix typo, look up player) so operators are not editing raw cells during a league night.
3. **Hub Lite + /admin.** Supabase is the system of record, the Player Hub is trimmed to essentials, and a thin `/admin` page is added for ops.

Skinny MVP (no software) remains the conservative fallback if the six validation questions land poorly. Full Hub + Supabase remains the long-term target. This document is about the middle ground.

---

## Variant A: Sheet-Primary Lite (bare)

### Stack

```
+---------------------------+--------------------------------------------+
| Layer                     | Choice                                     |
+---------------------------+--------------------------------------------+
| System of record          | Google Sheet (scores, players, pairings)   |
| Score entry               | Google Form, one submit per course         |
| Leaderboard               | Published Sheet range or /leaderboard page |
|                           | (Next.js reads Sheet via JSON)             |
| Comms / intake            | GHL forms + email + SMS                    |
| Auth                      | None (tokenized links, no login)           |
| Operator surface          | Google Sheet on phone (direct cell edit)   |
| Hosting                   | Vercel (leaderboard only)                  |
| Dev effort                | 70 to 110 hrs                              |
+---------------------------+--------------------------------------------+
```

### Pros

- Lowest dev effort of the three.
- Sheet formulas make the leaderboard feel like a live spreadsheet.
- Anything broken, Amanda opens the Sheet and fixes it.
- No auth, no RBAC, no middleware. Less to build, less to break.

### Cons

- Operator surface is a raw Google Sheet. One mis-typed cell corrupts scoring. No audit trail, no undo beyond Sheet version history.
- Apps Script concurrency (6-min execution, 30-sec simultaneous-execution lock, 10-sec HTTP timeout) is load-bearing at 100 players writing per course. Not proven.
- Two schemas to maintain: Sheet columns and GHL contact fields. Drift is manual to catch.
- No path to Season 2 without a rewrite. Sheet does not become Postgres, it gets thrown away.
- Operators doing ops from the floor are editing the canonical dataset in production with no guardrails.

---

## Variant B: Sheet-Primary Lite + /admin

### Stack

```
+---------------------------+--------------------------------------------+
| Layer                     | Choice                                     |
+---------------------------+--------------------------------------------+
| System of record          | Google Sheet (scores, players, pairings)   |
| Score entry               | Google Form, one submit per course         |
| Leaderboard               | Published Sheet range or /leaderboard page |
| Comms / intake            | GHL forms + email + SMS                    |
| Auth                      | Magic link for /admin only (2-3 operators) |
| Operator surface          | /admin Next.js page + Sheet as fallback    |
| Backend                   | Next.js API routes that read/write Sheet   |
|                           | via Google Sheets API (service account)    |
| Audit                     | Partial: /admin writes log to Sheet tab;   |
|                           | direct Sheet edits are not logged          |
| Hosting                   | Vercel                                     |
| Dev effort                | 82 to 132 hrs (12 to 22 extra vs bare)     |
+---------------------------+--------------------------------------------+
```

### Scope breakdown of the /admin add-on

```
+----+---------------------------------+-------------+
| #  | Work item                       | Hrs (rough) |
+----+---------------------------------+-------------+
| 1  | Service-account setup, OAuth    | 1 to 2      |
|    | to Google Sheets API, env vars  |             |
| 2  | Magic-link auth for /admin      | 2 to 3      |
|    | (Next.js + email provider)      |             |
| 3  | /admin shell: layout, nav,      | 2 to 3      |
|    | auth middleware, role check     |             |
| 4  | Player lookup view              | 1 to 2      |
|    | (name/email/phone search)       |             |
| 5  | Score edit + approve view       | 2 to 4      |
|    | (fetch row, write back, log)    |             |
| 6  | Pairing / roster view           | 1 to 2      |
|    | (read-only this season)         |             |
| 7  | Action log tab in Sheet +       | 1 to 2      |
|    | append on every /admin write    |             |
| 8  | Mobile polish, error states,    | 2 to 4      |
|    | test on real phones             |             |
+----+---------------------------------+-------------+
|    | Total                           | 12 to 22    |
+----+---------------------------------+-------------+
```

### Pros

- Keeps Sheet as the source of truth, which is transparent and legible to operators and owners.
- Common ops now have a branded, mobile-friendly surface instead of raw-cell editing.
- Raw Sheet remains available as a fallback when /admin misbehaves.
- Formula-driven leaderboard continues to work without an ETL step.
- Less dev effort than Full Hub. Only 6 to 11 hrs more than Hub Lite + /admin.

### Cons

- Audit trail is partial. Direct Sheet edits bypass the log. In practice, operators *will* edit cells directly when /admin is flaky.
- Two schemas (Sheet + GHL) still exist. Migration to Postgres for Season 2 is still a rewrite.
- Apps Script concurrency risk is unchanged. Adding /admin on top does not fix the 100-player-write load question.
- /admin-over-Sheet-via-API is slower than /admin-over-Postgres: each operation is a round trip through the Sheets API, which is rate-limited (300 reads/min/project by default).
- Two code paths to keep in sync: the Google Form write path and the /admin write path both need to update the same Sheet structure without conflict.

---

## Variant C: Hub Lite + /admin

### Stack

```
+---------------------------+--------------------------------------------+
| Layer                     | Choice                                     |
+---------------------------+--------------------------------------------+
| System of record          | Supabase Postgres                          |
| Score entry               | Next.js form inside Player Hub Lite        |
| Leaderboard               | /leaderboard page, 30-sec polling          |
| Comms / intake            | GHL forms + email + SMS                    |
| Auth                      | Magic link (players + /admin)              |
| Operator surface          | /admin Next.js page (same auth, role check)|
| Backend                   | Next.js API routes + Supabase client       |
|                           | with row-level security                    |
| Audit                     | admin_actions table, every write logged    |
|                           | with operator id, timestamp, before/after  |
| Hosting                   | Vercel + Supabase                          |
| Dev effort                | 100 to 161 hrs (8 to 16 extra vs Hub Lite) |
+---------------------------+--------------------------------------------+
```

### Scope breakdown of the /admin add-on

```
+----+---------------------------------+-------------+
| #  | Work item                       | Hrs (rough) |
+----+---------------------------------+-------------+
| 1  | is_admin flag on users, RBAC    | 1 to 2      |
|    | middleware in Next.js           |             |
| 2  | /admin shell: layout, nav,      | 1 to 2      |
|    | auth gate                       |             |
| 3  | Player lookup view              | 1 to 2      |
|    | (search by name/email/phone)    |             |
| 4  | Score edit + approve view       | 2 to 3      |
|    | (fetch, edit, commit, log)      |             |
| 5  | Pairing / roster view           | 1 to 2      |
|    | (read-only this season)         |             |
| 6  | admin_actions audit table +     | 1 to 2      |
|    | write hooks                     |             |
| 7  | Mobile polish, error states,    | 1 to 3      |
|    | test on real phones             |             |
+----+---------------------------------+-------------+
|    | Total                           | 8 to 16     |
+----+---------------------------------+-------------+
```

### Pros

- Single source of truth. One schema to reason about.
- Full audit trail. Every operator edit is logged with who, when, before, after.
- Supabase Studio remains available as a break-glass developer tool; operators never need it.
- Cleanest Season 2 path. What you build for 100 players scales to 1,000 without a rewrite.
- Leaderboard reads are fast and unbounded. No Sheets API rate limit.
- Matches the stack already chosen in Sessions 17 and 27. No architectural about-face.

### Cons

- Sheet is not a live fallback. If Supabase hiccups, operators cannot just open the Sheet.
- Highest dev effort of the three variants.
- Requires magic-link auth to exist on the player side too (it would anyway for Hub Lite, but it is a dependency).
- Leaderboard is not a published Sheet, so non-technical viewers cannot see the raw data.

---

## Side-by-side summary

```
+-----------------------+-----------+-----------+-----------+
| Criterion             | A: SPL    | B: SPL +  | C: Hub    |
|                       | bare      | /admin    | Lite +    |
|                       |           |           | /admin    |
+-----------------------+-----------+-----------+-----------+
| Dev hours (low-high)  | 70-110    | 82-132    | 100-161   |
| Source of truth       | Sheet     | Sheet     | Postgres  |
| Operator surface      | Raw cells | /admin +  | /admin    |
|                       |           | raw Sheet |           |
| Audit trail           | None      | Partial   | Full      |
| On-night op risk      | High      | Medium    | Low       |
| Concurrency risk      | High      | High      | Low       |
| Season 2 path         | Rewrite   | Rewrite   | Extend    |
| Schemas to maintain   | 2         | 2         | 1         |
| Leaderboard approach  | Formula   | Formula   | Polled    |
| Fallback if down      | Edit cell | Edit cell | None      |
+-----------------------+-----------+-----------+-----------+
```

### "Best if" statements

- **A (SPL bare) is best if** you are optimizing purely for dev hours, you trust Apps Script at 100-player load, and you accept that the Sheet IS the admin surface, with all the risk that implies.
- **B (SPL + /admin) is best if** you love the Sheet-as-spine model, want the leaderboard formula-driven, and are willing to accept a partial audit trail and dual-schema cost in exchange for 18-29 fewer dev hours than the Hub Lite path.
- **C (Hub Lite + /admin) is best if** you want a single source of truth, a full audit trail, and a Season 2 migration that is additive rather than a rewrite. Costs the most hours but removes the concurrency and audit gaps.

---

## Recommendation

**Hub Lite + /admin is the recommended path.**

Reasoning, in order of weight:

1. **On-night operational risk is the 2x-weighted criterion on the decision matrix, and only Hub Lite + /admin scores low on it.** Both Sheet-Primary variants inherit Apps Script concurrency risk at 100-player load, and that risk is structural, not fixable by adding /admin on top.

2. **Audit trail matters more than it looks.** Season 1 will have disputes, mis-entered scores, and partner-verification edge cases. A full `admin_actions` log is the difference between "we know what happened" and "we are reconstructing from memory." Variant B's partial audit is a real gap: the moment /admin misbehaves and Amanda opens the Sheet directly, that edit is invisible to the log.

3. **Single source of truth avoids a category of bugs.** The hours saved in Variant B are partially reinvested in reconciling Sheet/GHL schema drift and handling the two-code-path write problem.

4. **Season 2 path.** Hub Lite + /admin extends. Both Sheet-Primary variants throw away the Sheet and rebuild. That hidden cost does not show up in Season 1 hours, but it shows up in Q2 2027.

5. **Delta is small.** Hub Lite + /admin is 100-161 hours. SPL + /admin is 82-132 hours. At the midpoint, that is 18-29 hours, or about 2 to 4 days of focused work. Worth it for the structural wins.

**Caveat on the recommendation:** Josh's stated intent to POC the Sheet-Primary variants is right, and the recommendation above does not moot it. The recommendation rests on two empirical assumptions that should be challenged:

- *Assumption 1:* Apps Script struggles at 100-player concurrent write load. If a POC demonstrates Apps Script is fine at this load, the concurrency argument weakens and Variant B becomes more competitive.
- *Assumption 2:* /admin-on-top-of-Sheet is clunky enough that operators will bypass it. If a POC demonstrates the UX is crisp, the partial-audit argument weakens.

A POC of Variants A and B is therefore a disciplined way to either confirm or overturn the recommendation, not a redundant exercise.

---

## Form-surface branding subvariants (skinniest-MVP / Variants A and B)

Added 2026-04-21 (Session 33). For any Form-based admin surface, there are three ways to make the Google Form feel like part of the branded `leaderboard-web` site. These are subvariants within the Sheet-Primary Lite approach, not separate architectures.

### Subvariant 1 — Native Google Forms theming (recommended for skinniest-MVP)

**Effort:** Trivial (~15-30 min).
**What:** Use the Form editor's built-in Theme panel. Upload a header banner image (1600×400 PNG) matching the Leaderboard design. Set theme color and background color to the admin palette. Pick a font family from Google's limited list. Add a prominent "Enter Scores (Admin)" button on the Leaderboard page that deep-links to the Form's `/viewform` URL.
**What you keep:** Google's footer chrome ("Never submit passwords through Google Forms"), the `docs.google.com` URL, the default form layout. Cannot inject custom CSS.
**Best for:** A 4-week pilot where admins recognize the branded entry point on the Leaderboard and the Form's interior need only be "themed, not native." The perceived coherence comes from the entry point, not the Form itself.

### Subvariant 2 — Iframe-embed the Form on the Vercel site

**Effort:** Moderate (~1 hr).
**What:** Add a `/admin/enter-score` page to `leaderboard-web` (Next.js) that wraps `<iframe src="https://docs.google.com/forms/d/e/<FORM_ID>/viewform?embedded=true">` with Vercel-hosted header and footer. URL now lives on your domain. Form trigger fires unchanged.
**What you keep:** The iframe interior is still Google-styled and sandboxed — parent CSS cannot reach inside it. Mobile iframes can misbehave (double scrollbars, awkward sizing) and need tuning. Google's footer chrome still visible inside the frame.
**Best for:** When domain consistency matters for a stakeholder demo or partner walkthrough, and you accept the interior still feels like Google.

### Subvariant 3 — Custom Next.js form POSTing to Apps Script `doPost`

**Effort:** Significant (~2-4 hrs).
**What:** Build a fully native admin page at `/admin/enter-score` in `leaderboard-web`. Player dropdown populated from a new `doGet` endpoint that reads the `Players` tab (or baked at build time). Form fields for course, score, entered-by. POSTs JSON to the existing Apps Script `/exec` URL (validated in Session 33 Test 1A). Full styling control, native mobile behavior, custom validation messages.
**Tradeoff / ripple effect:** This is materially the same surface as **Variant B's `/admin`**, just sitting on the Apps Script backend instead of Google Sheets API directly. Building this means the skinniest-MVP is no longer skinniest — you've de-facto built most of Variant B's admin surface. If you reach the point of needing this, it's a signal to decide between Variant B and Variant C explicitly, not to continue incrementally adding to the Form path.

### Recommended path for skinniest-MVP

**Subvariant 1** for the pilot. Graduate directly to Subvariant 3 if and when the Form UX becomes a pilot blocker — skip Subvariant 2 unless domain-on-your-URL is a hard requirement for a specific stakeholder moment, since the middle path doesn't pay for itself long-term.

### Related operational detail: alphabetizing the player dropdown

For per-season player roster population into the Form's Player Name dropdown, three tiers:

1. **Manual sort + paste** (trivial, ~10 min/season) — Sort `Players` tab by `name` column, copy, paste into Form options. First-name-primary sort comes naturally from "First Last" name format.
2. **Apps Script `refreshPlayerDropdown()`** (~1-2 hrs once, reusable) — Use `FormApp` API to rebuild the dropdown from the Players tab. Run via custom menu item.
3. **formRanger add-on** (~30-45 min once, reusable) — Third-party Google Forms add-on that auto-populates from a Sheet range. Note: formRanger is already a named variant in the Session 34 survey, so using it here doubles as POC data.

Recommended for pilot: Tier 1. Graduate to Tier 2 if roster churn during the season becomes a pain point.

---

## Next step

Plan (not build) a proof-of-concept in Claude Code. The POC should answer:

1. Does Apps Script hold up when 100 Google Form submissions land in a ~30-minute window, with /admin occasionally writing on top?
2. How painful is keeping Sheet columns and GHL contact fields in sync when the schema changes?
3. Does /admin-over-Sheets-API feel acceptable on a phone, or is it noticeably slower than /admin-over-Postgres would be?
4. How much of the projected 12-22 hours is real, and where are the unknowns?

A handoff prompt to Claude Code is generated alongside this doc.

---

## Sources

- [01-planning/puttshack-mvp/architecture-decision-matrix.md](architecture-decision-matrix.md)
- [01-planning/puttshack-mvp/Skinny-MVP-Assessment.md](Skinny-MVP-Assessment.md)
- [01-planning/puttshack-mvp/comms/skinny-mvp-validation-questions.md](comms/skinny-mvp-validation-questions.md)
- [docs/PROJECT-NOTES.md](../../docs/PROJECT-NOTES.md)
- Memory: `project_onsite_coordinator.md`, `project_puttshack_ops.md`, `project_fever_confirmed.md`, `project_phone_required_hub.md`
