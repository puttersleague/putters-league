# Score Entry Alternatives — Reference

**Context:** Puttshack MVP league nights need non-technical operators (Amanda, Bryan) to enter 200 scores (100 players × 2 courses) on a phone during a 60–90 minute window. Session 30's POC validated that the **raw Google Sheets mobile editing path is hazardous** — transient Apps Script failures, orphan rows from concurrent edits, clunky mobile UX. This document catalogs alternatives and sketches one concrete implementation (Google Forms) that could be validated cheaply in Session 31 alongside the mobile-UX test.

---

## The architectural question

The real question is not "what's better than Apps Script" but **"what owns the write path for score data?"**

Any option that owns its own write path and exposes a controlled form interface will:
- Eliminate orphan-row races (no uncommitted cell edits to leak into bulk operations)
- Enforce required fields at submission (no half-typed rows)
- Validate data types at entry (no `520 pts` strings in a numeric column)
- Survive multi-operator coordination

Raw Sheet cell editing (Variant A) is the only path that fails on all four. Every alternative below passes.

Once you accept that, the architecture collapses to two decisions:
- **Data layer:** Google Sheets / Airtable / Supabase / Grist
- **Operator UI layer:** Google Forms / Glide / Softr / custom Next.js `/admin` / SMS bot

These are independent. You can mix and match.

---

## Options matrix

| Option | Data model | Concurrency-safe? | Operator UX on phone | Build cost | Notes |
|---|---|---|---|---|---|
| **Google Forms → Sheet** | Forms owns writes | ✅ | Good (mobile-native) | <1 hr | No row edits; needs second surface for disputes |
| **Airtable + Interface Designer** | Airtable | ✅ | Very good | 4–8 hrs | Relational DB; lock-in real |
| **Glide on Supabase or Airtable** | Whichever | ✅ | Excellent | 6–12 hrs | Lowest-effort mobile-first custom UI |
| **Retool / AppSmith / Budibase** | Any | ✅ | OK | 10–20 hrs | Overkill for 2 operators |
| **Grist** | Postgres-backed | ✅ | OK | 4–8 hrs | Cleanest open-source Sheets replacement |
| **SMS/WhatsApp bot** | Writes to Supabase | ✅ | Fast but high-variance | 12–20 hrs | Typo risk, parser brittleness |
| **Scoreholio** | Theirs | ✅ | Purpose-built | License only | Not fit for Puttshack points model |
| **Next.js `/admin` on Supabase** (Variant C) | Supabase | ✅ | Excellent (custom) | 18–29 hrs over Variant B | Standing recommendation |

---

## Per-option detail

### Google Forms → Sheet
**Strengths:** zero build time, free, battle-tested, mobile-native form UI, Google owns the write path (no orphan rows, no concurrency bugs). Google Forms dropdowns have built-in search — usable at 100 entries.

**Weaknesses:** Forms can only *append* rows. No in-place editing for disputes. Dropdowns are static unless you install the `formRanger` add-on (free) to auto-populate from a Sheet. Walk-up registration mid-event is clumsy — requires editing the Form to add new players.

**Best for:** the 95% of operator work that's "find player, type score, submit." See detailed sketch below.

### Airtable + Interface Designer
**Strengths:** proper relational DB (Players ↔ Scores ↔ Nights as linked tables), Interface Designer lets you build mobile-optimized admin views drag-and-drop, native iOS/Android app, concurrency handled at the DB level.

**Weaknesses:** replaces Sheets entirely — dual-schema cost doubles during any transition. Airtable's pricing climbs with usage. Migrating off Airtable later (to Supabase) is a real rewrite. You pay for hosted spreadsheet-DB in perpetuity.

**Best for:** teams committed to staying on Airtable for years.

### Glide (on Supabase or Airtable)
**Strengths:** drag-and-drop mobile app builder designed for internal tools. Templates exist for "form + list" patterns. Point it at Supabase and you get Variant C's operator surface without writing UI code. Amanda gets an app-store-quality experience — big "Add Score" button, searchable player list, tap-to-edit disputes.

**Weaknesses:** $25–99/mo starting. Some customization limits. Glide's own brand visible on free tier.

**Best for:** "Variant C-lite" — Supabase as DB, Glide as admin UI. Lowest-effort way to get a production-grade operator surface.

### SMS / WhatsApp bot
**Strengths:** fastest possible entry for a power user. `P015 C1 520` over SMS, parser writes to Supabase. No app to open.

**Weaknesses:** typos become silent data corruption if the parser is permissive; visible friction if strict. No partner verification flow. Debugging "why didn't my score land?" over SMS is terrible. High-variance outcome.

**Best for:** a prototype worth exploring if Amanda herself prefers it after trying alternatives.

### Scoreholio
Retired from the PL stack (Squabbit reference in glossary). Geared to cornhole/shuffleboard, not Puttshack points. Not worth revisiting.

### Next.js `/admin` on Supabase (Variant C)
Standing recommendation from Session 29. Highest build cost but highest ceiling. Fully custom UX tuned to the Puttshack points model, dispute queue, partner verification, tee-time adjustments — everything. Session 30's findings strengthened this case qualitatively.

---

## Recommendation

**Primary:** Variant C (Supabase + thin `/admin`) remains strongest for the full operator job. The 18–29 hour delta over Variant B buys a concurrency-safe data layer and an admin surface matched to the real workflow.

**Low-effort alternative worth testing:** a **Glide app on Supabase**. Replaces the custom `/admin` build cost with drag-and-drop UI. Effectively "Variant C-lite."

**Zero-effort validation experiment (Session 31 candidate):** build the Google Forms entry flow (below) and compare against the raw-Sheets mobile UX test. If Forms wins by a wide margin, that validates the broader hypothesis: *any write-path-owning tool beats raw Sheets*, and Variant A is functionally dead regardless of load-test outcomes.

**The uncomfortable reframe:** every alternative that fixes the mobile UX also fixes the concurrency problem — because they all own the write path. Once you're looking at alternatives seriously, the "Sheet as database" assumption is optional, and Variant C's marginal cost over Variant B (the `/admin` page) is something you need regardless of data layer.

---

## Google Forms entry form — concrete sketch

### Architecture

```
┌──────────────────────┐         ┌──────────────────────┐
│  Amanda's phone      │  HTTPS  │  Google Forms        │
│  (bookmarked URL)    │ ──────→ │  (write path owner)  │
└──────────────────────┘         └──────────┬───────────┘
                                            │ append
                                            ▼
                        ┌────────────────────────────────┐
                        │  POC Sheet                     │
                        │  ├── Players (roster)          │
                        │  ├── Scores (FORMS OWNS)       │← QUERY
                        │  └── Leaderboard (formula)     │
                        └────────────────┬───────────────┘
                                         │ gviz
                                         ▼
                        ┌────────────────────────────────┐
                        │  Vercel leaderboard (Session 30)│
                        │  https://leaderboard-web-chi…  │
                        └────────────────────────────────┘
```

Forms replaces the admin-typing-into-cells write path. Everything downstream (Leaderboard formula, Vercel fetch) stays the same.

### Form design

Five questions, one per screen on mobile:

1. **Player** — dropdown, 100 entries shown as `P015 — Chidinma Okafor`. Populated via the `formRanger` add-on (free, pulls from the Players tab on a schedule). Google Forms dropdowns support keyboard search on mobile — typing "chi" jumps to Chidinma.
2. **Course** — radio: `C1` or `C2`.
3. **League Night** — dropdown of current-season nights (`LN001 — 2026-05-06`, etc.). Small list, hand-maintained in the form or via `formRanger` pointed at a Seasons tab.
4. **Points** — short-answer number input (mobile browsers show numeric keypad). Validation: integer, 0–2000.
5. **Entered By** — dropdown: `Amanda`, `Bryan` (or collected automatically from the admin's Google email if you require sign-in — see "Auth" below).

Optional settings:
- Turn ON "Allow response editing" if you want admins to be able to change their own last submission (good for typo recovery).
- Turn OFF "Limit to 1 response" (admins submit many).
- Confirmation message: "Submit another" — short redirect loop for rapid sequential entry.

### Schema mapping

When you link a Form to a Sheet, Google creates a new tab (default name `Form Responses 1`). Column order is fixed by form question order, with `Timestamp` always in column A.

**Strategy: retire the existing Scores tab and make the Form Responses tab the canonical Scores source.**

```
Form Responses 1 (rename → "Scores")
┌───────────────┬──────────────────────┬────────┬──────────────┬────────┬────────────┐
│ A: Timestamp  │ B: Player            │ C: Crs │ D: Night     │ E: Pts │ F: Entered │
│   (auto)      │ "P015 — Chidinma O." │ "C1"   │ "LN001 — …"  │ 590    │ "Amanda"   │
└───────────────┴──────────────────────┴────────┴──────────────┴────────┴────────────┘
                                                                   ↓
                                    Helper columns (not owned by Forms):
                                    G: player_id       =LEFT(B2, FIND(" — ", B2)-1)
                                    H: player_name     =MID(B2, FIND(" — ", B2)+3, 100)
                                    I: league_night_id =LEFT(D2, FIND(" — ", D2)-1)
```

Columns G/H/I are ARRAYFORMULAs that auto-populate as rows arrive. Forms ignores them (it owns only A–F).

### Leaderboard QUERY adjustment

Current formula (from Session 30 scaffold, `sheet-primary-setup.gs:181`):
```
QUERY(Scores!B2:F, "SELECT B, C, COUNT(B), SUM(F), AVG(F) WHERE F IS NOT NULL GROUP BY B, C ORDER BY SUM(F) DESC LABEL …", 0)
```

Adjusted for Forms column layout (aggregating by helper cols G/H for player_id/name, summing col E for points):
```
QUERY(Scores!E2:H, "SELECT G, H, COUNT(G), SUM(E), AVG(E) WHERE E IS NOT NULL GROUP BY G, H ORDER BY SUM(E) DESC LABEL …", 0)
```

Or cleanly: move the helper columns to the left of `points` so the QUERY range is contiguous. Either works.

### Mobile operator flow

1. Amanda opens a bookmarked Forms URL (add to home screen as a PWA-like shortcut on iOS/Android).
2. Screen 1: "Player" — she taps the dropdown, types `wei`, taps `P003 — Wei Chen`, Next.
3. Screen 2: "Course" — taps `C1`, Next.
4. Screen 3: "League Night" — one option pre-selected for tonight, Next.
5. Screen 4: "Points" — numeric keypad, types `495`, Next.
6. Screen 5: "Entered By" — taps `Amanda`, Submit.
7. Confirmation → "Submit another response" → loops to screen 1.
8. Meanwhile: response appended to Scores tab, Leaderboard QUERY recomputes, Vercel picks up on next 60s revalidate.

**Estimated time per score:** 8–15 seconds once familiar. 200 scores distributed across 2 operators = ~15–25 minutes of collective entry time. Plenty of margin for a 60–90 minute event window.

### Auth options

Three choices for identifying who's entering:

| Option | Effort | UX | Audit trail |
|---|---|---|---|
| Require Google sign-in to submit | Form setting, 30s | Amanda must be signed in on her browser | Email captured automatically |
| Manual dropdown of admin names | Added field, 30s | One extra tap per submission | Admin-selected string |
| Short shared PIN field | Added field + validation | Clunky | Weak |

Recommend requiring Google sign-in **only if all admins have Google accounts they're comfortable using on their personal phones.** Otherwise manual dropdown. For POC: dropdown.

### Setup steps

1. Open the POC Sheet → Tools → Create a form. (Or from `forms.google.com` and link later.)
2. Rename the form: `PL Puttshack MVP — Score Entry`.
3. Add the five questions above. Use `Short answer` with number validation for Points; `Dropdown` for Player, Night, Entered By; `Multiple choice` for Course.
4. Install the **formRanger** Google Forms add-on. Point Player dropdown at `Players!A2:A101` (or use the `player_id — player_name` combined format by adding a helper column `=A2 & " — " & B2` in Players and pointing formRanger at that).
5. Link form responses to this Sheet: Form settings → Responses → View in Sheets.
6. A new tab `Form Responses 1` appears. Decide strategy:
   - **Strategy A (clean):** rename old `Scores` tab → `Scores_archived_pre_forms`. Rename `Form Responses 1` → `Scores`. Update Leaderboard QUERY to new column positions.
   - **Strategy B (parallel):** keep old Scores tab. Let Forms write to `Form Responses 1`. Update Leaderboard QUERY to read from `Form Responses 1` instead of `Scores`. Old Scores tab unused.
7. Add helper columns G/H/I to the Forms tab with ARRAYFORMULA to split combined fields.
8. Update the Leaderboard QUERY (see above).
9. Test a submission from your phone. Verify:
   - Row appears in the Forms tab
   - Helper columns resolve `player_id` / `player_name` / `league_night_id`
   - Leaderboard recomputes
   - Vercel leaderboard picks up within 60s
10. Bookmark the form URL on Amanda's and Bryan's phones.

### Limitations and mitigations

| Limitation | Mitigation |
|---|---|
| Forms can only append, not edit | Disputes handled by admin editing the Scores tab directly — rare enough (single-digit per night) that raw-cell editing is tolerable for these specific rows |
| Static dropdowns — new players require form edit | `formRanger` auto-updates dropdown on a schedule (e.g., hourly) from the Players tab |
| No real-time validation beyond type | Admin manually confirms player name before submitting — dropdown shows full name, hard to mis-select |
| No offline submission | Google Forms requires connectivity. At Puttshack this is a WiFi/cell question, not a Forms question. Not worse than raw Sheets. |
| Orphan-row concurrency bug from Session 30 | **Does not apply** — Forms owns writes atomically; no uncommitted-cell state can leak |
| `setup()` rebuild workflow from Session 30 | Unaffected — Form is a separate object, doesn't get wiped by `setup()` running on the Sheet |

### Test plan (for Session 31 or a separate slot)

1. Build the form per steps above (~45 minutes including formRanger setup).
2. Repeat the Session 31 mobile UX test using the Form URL instead of raw Sheet editing. Enter 20 scores. Time it.
3. Compare seconds-per-score against the raw-Sheets test.
4. Test the concurrency hazard from Session 30: open the form on two phones, submit simultaneously. Expected result: both writes land cleanly as separate rows. No orphan rows possible.
5. Trigger `clearScores()` via Apps Script while a form submission is mid-flight (admin has finished typing but hasn't tapped Submit). Expected result: submission still appends cleanly after clear — Forms' write is atomic and can't be interleaved.
6. Verify the Vercel leaderboard correctly reflects Form-submitted scores.

If Forms wins the mobile UX comparison by a wide margin, update `session-30-notes.md` with the finding. That result alone may be sufficient to rule Variant A out and reduce Session 32's scope.

---

## References

- Session 30 findings: `01-planning/puttshack-mvp/poc/session-30-notes.md`
- Session 29 variants + recommendations: `01-planning/puttshack-mvp/admin-surface-options.md`
- Architecture matrix: `01-planning/puttshack-mvp/architecture-decision-matrix.md`
- formRanger add-on: https://workspace.google.com/marketplace/app/formranger
- Google Forms docs: https://support.google.com/docs/topic/9055404
