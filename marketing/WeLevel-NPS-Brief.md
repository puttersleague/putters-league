# NPS for PL — Brief + Recommendation

**Purpose:** answer Setup Spec §11 open item #4 — what NPS mechanism should PL use, and which delivery tool?
**Created:** Session 36.

---

## 1. What NPS is

**Net Promoter Score.** A single-question survey:

> "How likely are you to recommend Putters League to a friend or colleague?"
> Scale: 0 (not at all likely) → 10 (extremely likely)

Responses classify as:
- **Promoters** — 9 or 10
- **Passives** — 7 or 8
- **Detractors** — 0 through 6

**NPS = %Promoters − %Detractors.** Range is −100 to +100. Industry benchmarks: +30 is good, +50 is excellent, +70 is world-class. Passives are ignored in the math but are monitored qualitatively (the "at-risk" middle).

Why PL uses it:
- One question → highest response rate of any survey format.
- Mobile-friendly — one tap on a number.
- Comparable across seasons, venues, and cohorts.
- Free-text follow-up ("why?") doubles as testimonial harvest for marketing.

## 2. Where NPS fires in PL

Per Setup Spec §5.3 (Workflow C — Post-Event Thank-You + NPS):
1. Trigger: score finalized for a player's **first** night of a season.
2. Wait 2 hours → "Thanks for playing — your score tonight" email.
3. Wait 18 hours → NPS send ("How was it? 0–10").
4. Score writes back to contact as `pl_nps_score` + `pl_last_nps_date`.

Subsequent nights get the thank-you email only (no NPS spam).

**Note on §2.2 vs §5.3 circular dependency:** `pl_nps_score` and `pl_last_nps_date` currently sit in §2.2 Future fields, but Workflow C (S1) writes them. If NPS ships in S1, promote both fields to §2.1 — or accept that Workflow C "writes" to a tab in Sheets only and doesn't sync back to WeLevel.

## 3. Three delivery options — compared

| Option | Setup effort | Round-trip to Sheet | Brand polish | Cost | Response rate | Notes |
|---|---|---|---|---|---|---|
| **GHL native form** | Low (~30 min) | Via webhook → Apps Script receiver; ~5–10 lines of code | Medium (GHL branding visible unless templated) | $0 | Depends on email channel deliverability | Stays in the WeLevel stack; zero new tools |
| **Typeform** | Medium (~1–2 hrs) | Typeform → Zapier → Sheet, or Typeform webhook → Apps Script `doPost` | High — best mobile UX, conversational single-page flow | $25+/mo (Basic); free tier tops at 10 responses/mo | Highest (~25–35% on cold email, ~50%+ on warm) | Adds a paid tool and a dependency |
| **Google Form** | Lowest (~15 min) | **Native**: form submission appends a row to a linked Sheet. Zero integration code. | Low (generic Google branding) | $0 | Depends on email channel — typically a few points below Typeform | Matches the skinniest-MVP shape exactly |

## 4. Recommendation

**Google Form for S1.**

Reasoning:
1. **Zero integration code.** Form submission lands directly in the Sheet. Apps Script computes the NPS value on a hidden tab; a `pushContactToGhl()` call on field change writes `pl_nps_score` and `pl_last_nps_date` back to the contact. No webhook receiver, no new auth flow, no third-party tool.
2. **Matches the rest of the stack.** Score entry is already a Google Form (verified-email mode). Using a Google Form for NPS means one less surface to secure, one less domain to brand, one less tool to train a coordinator on.
3. **Free.** No new monthly spend.
4. **Easy to migrate.** If response rate is disappointing, swap the link in the Workflow C email to Typeform — the webhook target changes, but the Sheet column layout and Apps Script downstream stay identical.

**Revisit Typeform when any of these become true:**
- Response rate falls below 15% over two complete seasons.
- A promoter-harvest flow needs conversational branching (e.g., "what would you tell a friend about PL?" → follow-up asking permission to use as a testimonial).
- Branding becomes a paid stakeholder ask.

**GHL native form** is viable as a middle path but offers no round-trip benefit over Google Form and no polish benefit over Typeform. Skip.

## 5. If accepted — what changes

- **Setup Spec §2.1** — promote `pl_nps_score` (NUMBER) and `pl_last_nps_date` (DATE) from §2.2 to §2.1. Field count goes from 7 to 9.
- **Setup Spec §5.3** — change "external form or GHL form" to "Google Form (link in email)" and reference this brief.
- **Session 42 Q3 execution** — add one step: create the Google Form + link to a `NPS` tab on the Sheet.
- **Session 43 integration wiring** — add one helper: `pushNpsScoreToGhl(email, score, date)` in Apps Script. Fires on form-submit trigger.
