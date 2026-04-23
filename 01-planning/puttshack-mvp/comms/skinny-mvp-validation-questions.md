# Skinny MVP — Validation Questions

**Date:** 2026-04-19
**Purpose:** Six yeses required before committing to the Skinny MVP architecture for Season 1. Organized by stakeholder for parallel outreach. Target: all answers within one week.

See `../Skinny-MVP-Assessment.md` for the assessment these questions flow from.

---

## Status tracker

| # | Question | Owner | Stakeholder | Status | Decision needed by |
|---|----------|-------|-------------|--------|--------------------|
| 1 | Personal page in GHL | Josh | WeLevel | Open | 2026-04-26 |
| 2 | A2P 10DLC SMS registration | Josh | WeLevel | Open | 2026-04-26 |
| 3 | Fever daily CSV export | Amanda | Fever | Open | 2026-04-26 |
| 4 | Puttshack QR-at-bay placement | Amanda | Puttshack | Open | 2026-04-26 |
| 5 | Partners + tee times in S1 scope? | Owners (Amanda + Bryan) | Internal | **Proposed (Josh, 2026-04-19) — best-effort grouping, no tee times. Owner sign-off pending.** | 2026-04-22 |
| 6 | Waiver — checkbox sufficient? | Amanda | Puttshack risk/ops | Open | 2026-04-26 |

---

## For WeLevel (Josh leads)

### Q1 — Personal page pattern

The Skinny MVP plan calls for each player to have a unique, branded "personal page" inside our GoHighLevel instance, reachable from a tokenized link in any email or SMS we send them. No login. No password. The page shows their profile (editable), their scores so far, their current rank, the live leaderboard, the season schedule, and the rulebook.

Specifically:

(a) Can GoHighLevel render a public page that displays *this specific contact's* fields (name, scores, rank) based on a token in the URL — without requiring the contact to log in?

(b) If yes, how is the token generated and how is link safety handled (token expiry, rotation, revocation if a player loses their phone)?

(c) If no, what is the closest GHL-native pattern (e.g., a Client Portal that requires login, a magic-link login, or an embedded iframe pointing at an external app)?

(d) Are there examples in the GHL ecosystem we can review?

This answer is the largest single determinant of whether the Skinny MVP is configuration-only or requires custom development.

### Q2 — A2P 10DLC SMS registration

The Skinny MVP sends every league update to every player as both an email and a text. US carrier rules now require A2P 10DLC registration before business SMS can send through GoHighLevel at any meaningful volume.

(a) Is PL's GoHighLevel SMS sender registered for A2P 10DLC?

(b) If not, what is the timeline to complete registration, and what do you need from PL (EIN, brand details, sample messages, opt-in language)?

(c) Will the existing intake form's text-messages opt-in checkbox satisfy the carrier opt-in evidence requirement?

This affects launch date — registration runs 1–4 weeks and is invisible until the first send fails.

---

## For Fever (Amanda leads)

### Q3 — Daily ticket export

The Skinny MVP replaces a Fever API integration with a manual morning routine: PL downloads new ticket buyers from Fever as a spreadsheet and uploads to GoHighLevel.

(a) Can Fever provide a daily-exportable list of new ticket buyers for our league listing? CSV is preferred; XLSX is acceptable.

(b) What buyer fields are included? PL needs at minimum: full name, email. Strongly preferred: phone number. (Phone is optional in the Skinny MVP but unlocks live SMS, which is the larger half of the player communication design.)

(c) Is the export self-serve in the Fever partner portal, or does it require Fever support to generate?

(d) Where does Fever's data-completeness commitment land for these fields? (Specifically: what percentage of buyers will have a usable email, and what percentage will have a usable phone?)

This question is independent of, and lighter than, the formal Fever asks Amanda is already negotiating in the contract. We need a working CSV pattern even before the API conversation lands.

---

## For Puttshack (Amanda leads)

### Q4 — QR-at-bay placement, weekly

The Skinny MVP places a small printed QR code on the table at each Puttshack bay on league nights. Players scan it to log scores.

(a) Will Puttshack staff print and place these QR codes at each bay before doors on each league night, with a design provided by PL? This is roughly 25 bays for a 100-player night, four times per season.

(b) If Puttshack prefers not to own this, can the on-site coordinator (Amanda + Bryan for MVP) place them in the 30 minutes before doors open?

(c) Either way: any operational or aesthetic constraints on the design (size, material, adhesive, branding overlap with Puttshack signage)?

### Q6 — Waiver handling

PL's intake form will capture a waiver acknowledgment via checkbox if Puttshack's coverage requires it.

(a) Does Puttshack's existing liability and insurance coverage extend to PL's recurring league at Midtown Atlanta, or does PL need its own policy / rider?

(b) If a waiver is required, will a checkbox acknowledgment in our intake form satisfy the carrier's standard, or do they require a wet/electronic signature on a specific waiver form?

(c) If a specific waiver form is required, can Puttshack share the template?

This has been an open question in the prior planning docs and needs to land in writing before the Fever listing goes live.

---

## For Owners (Amanda + Bryan, internal — Josh facilitates)

### Q5 — Partners and tee times in Season 1?

**Proposed approach (Josh, 2026-04-19) — pending owner sign-off:**

> *Being grouped with friends. If a player asked to be grouped with specific people on the intake form, we do our best to put them on the same bay when we send the roster to Puttshack. This happens behind the scenes — players just show up and find their friends already there. If we can't honor a request in a given week (bay capacity, solo buyers needing a spot, late arrivals), we rotate fairly and try again the following week. The pre-night reminder tells each player who they're grouped with so there are no surprises at the door.*

Net effect: friend pairings preserved as a *best-effort* operational promise (lower founder burden than strict locked pairings); tee times dropped — Puttshack's kiosk assigns play order as players arrive within the 6:30–7:00 window.

This drops two of the prior plan's explicit decisions: assigned tee times and same-partners-persist-across-rounds-as-a-guarantee. In their place: a softer, weekly-rotated promise.

**Owner sign-off needed on three downstream details:**

(a) **Intake form field design for partner requests.** Free text ("Jane Smith and Bob Jones") is easy to fill but hard to match — names may not match Fever ticket names, typos break grouping. A "share your invite link" pattern (each buyer gets a link they can share with friends, who self-register and auto-link) is cleaner but adds an intake step. Recommendation: free text for Season 1, since coordinator can reconcile during roster build.

(b) **One-way vs. reciprocated requests.** If Jane requests Bob but Bob does not request Jane, do we group them? Recommendation: yes — honor any one-way request when capacity allows.

(c) **Multi-ticket purchases (one buyer, several enrollments).** Prior planning treated this as a separate flow with an invite link the buyer forwards to their group. With "best-effort grouping by name," a multi-ticket buyer can simply name their friends in the intake form and it is handled the same way. Confirm this is acceptable as the Season 1 pattern.

This needs to land before the public Fever listing copy is finalized and before the GHL intake form is built, because both depend on the partner-request mechanic.

---

## After answers

Once these six are resolved:

- Update `Skinny-MVP-Assessment.md` with the resolution column populated.
- If all six land yes (or yes + Option B for Q5), update `PROJECT-NOTES.md` with the architecture pivot and supersede the Player Hub / Supabase decisions from Sessions 17–27.
- If two or more land no, reconvene to evaluate: stay on Skinny MVP with workarounds, fall back to the Website MVP (255–362 hours), or stay on the full Player Hub plan.

---

## Sources

- [01-planning/puttshack-mvp/Skinny-MVP-Assessment.md](../Skinny-MVP-Assessment.md) — Full assessment
- [docs/PROJECT-NOTES.md](../../../docs/PROJECT-NOTES.md) — Agreed decisions on pairings, tee times, phone capture, Fever, waiver
