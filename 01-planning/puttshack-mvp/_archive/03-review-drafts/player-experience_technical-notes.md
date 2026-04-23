# Player Experience — Technical Notes

**Companion to:** player-experience.html
**Audience:** Josh & Veronica (not shared with Amanda/Bryan)
**Date:** April 7, 2026

---

## 1. Communication Touchpoint Table

| # | Touchpoint | Channel | Sender | Timing | System |
|---|---|---|---|---|---|
| 1 | Purchase confirmation | Email | Fever (auto) | Immediate | Fever |
| 2 | Welcome + profile form | Email | We Level workflow | < 1 hour after CSV import (not purchase) | We Level, triggered by Apps Script contact creation |
| 3 | Community invite | Email | We Level workflow | After form completion | We Level |
| 4 | First session guide | Email | We Level workflow | 2 days after invite | We Level |
| 5 | Weekly group assignment | Email | We Level workflow | 48h before session | We Level, data from Apps Script pairing |
| 6 | Game day reminder + check-in link | SMS | We Level workflow | 4h before session | We Level |
| 7 | Check-in confirmation | SMS | We Level workflow | On self-check-in | We Level, triggered by Vercel → Sheets write |
| 8 | Score confirm/flag request | SMS | We Level workflow | After group score submission | We Level, triggered by Vercel → Sheets write |
| 9 | Standings updated alert | SMS | We Level workflow | After all groups confirmed | We Level, triggered by Apps Script standings recalc |
| 10 | Weekly standings digest | Email | We Level workflow | Morning after session | We Level |
| 11 | Mid-season recap | Email | We Level workflow | After week 3 (of 6) | We Level |
| 12 | Final standings | Email | We Level workflow | After last session | We Level |
| 13 | Renewal offer | Email | We Level workflow | 3 days post-season | We Level |
| 14 | Re-engagement | Email + SMS | We Level workflow | 7 days post-season | We Level |

> **Note:** Touchpoint #2 timing depends on the import method. Manual Fever CSV import could mean up to a 24-hour delay. If a Fever→WeLevel connection can be formed (API, webhook, or Zapier/Make), welcome emails fire within minutes of purchase.

---

## 2. Score Confirmation Flow

1. **One player per group submits scores** via a Vercel-hosted mobile web page. This is the designated scorer for the group that session.

2. **Scores + scoreboard photo write to Google Sheets** via the Apps Script Web App endpoint. The Vercel page POSTs the score data and uploads the photo (stored as a Drive link in the sheet).

3. **Apps Script triggers We Level workflow** → SMS sent to all other group members with two links: a confirm link and a flag link.

4. **Confirm link:** Opens a Vercel page with a single "Confirm" button. One tap writes the confirmation to Sheets (player ID + timestamp).

5. **Flag link:** Opens a Vercel page with a text field for the player to describe the discrepancy. Submitting writes the flag details to Sheets.

6. **30-minute auto-accept:** An Apps Script time-driven trigger runs every 5 minutes, checking for unconfirmed scores older than 30 minutes. If no flags have been submitted, the scores are auto-accepted and marked as confirmed.

7. **Flagged scores:** The scoreboard photo serves as evidence. An admin reviews the flag and photo remotely and asynchronously. The admin makes the final call via the admin dashboard (Vercel page writing back to Sheets).

8. **After acceptance:** Apps Script recalculates standings for the session → triggers the standings alert SMS via We Level workflow.

> **Note:** The 30-minute auto-accept window is critical. Without it, you'd need 100% response rate from every player every week. Auto-accept assumes submitted scores are correct unless someone objects.

---

## 3. Check-In Flow

1. **We Level sends SMS 4 hours before session** with a unique check-in URL. The URL points to a Vercel-hosted page with the player ID and session ID embedded as query parameters.

2. **Player taps the link** → mobile web page loads → displays a single "I'm Here" button. No login required; the query params identify the player.

3. **Button click triggers a write:** Vercel calls the Apps Script Web App endpoint → writes a check-in timestamp to the attendance column in the Sessions sheet.

4. **Apps Script triggers We Level workflow** → confirmation SMS sent to the player with their group number and course assignment for the session.

5. **Non-responders:** 30 minutes after the session start time, an Apps Script time-driven trigger marks any players who haven't checked in as absent.

6. **Group adjustment for absences:** If an absence drops a group below 4 players, Apps Script auto-adjusts groups by redistributing players from larger groups. Affected players receive an SMS notification with their updated group assignment.

---

## 4. Partner Pairing Algorithm

### Registration Input

During registration, players can enter a partner preference (name or email) on the We Level profile form. The Enrollments sheet stores this as a `partner_request` field containing the Player ID of the requested partner.

### Mutual Request Detection

Apps Script checks for mutual requests: if Player A requested Player B **AND** Player B requested Player A, the pair is marked as a confirmed pair in the Enrollments sheet.

### Pairing Algorithm (runs before each session)

1. **Identify confirmed pairs** from the Enrollments sheet.
2. **Place pairs into groups** — each confirmed pair stays together in the same group.
3. **Fill remaining group slots** with solo players using round-robin no-repeat logic (players should not be grouped with the same people they played with in the prior session, as much as possible).
4. **Balance groups by current rank** using snake-draft ordering — top-ranked solo players are distributed across groups to prevent stacking.

### Edge Cases

- **Unmatched requests** (only one side requested): The requesting player is treated as a solo player with a soft preference flag. The algorithm will try to place them in the same group as their requested partner, but it is not guaranteed.
- **Group size:** 4–6 players per group. A group of 6 could consist of 3 pairs, 2 pairs + 2 solos, or 1 pair + 4 solos.

---

## 5. Key Assumptions Affecting Player Experience

1. **Welcome email timing depends on import method** — If using manual Fever CSV import, an admin downloads and uploads it via the admin dashboard, creating up to a 24-hour gap between purchase and PL welcome email. If a Fever→WeLevel connection can be formed (GoHighLevel supports webhooks and Zapier/Make; Fever has AsyncAPI specs), this gap shrinks to minutes. Fever sends its own purchase confirmation immediately either way, so the player isn't left in the dark. Explore the integration path before defaulting to manual.

2. **No real-time scoring during play** — No Puttshack API exists for reading live scores from their system. Standings update only after scores are manually submitted by a group member and confirmed (or auto-accepted) post-session. This must be set clearly in marketing and onboarding materials so players don't expect a live leaderboard during play.

3. **Puttshack screen name dropped from registration** — We can't read or write to Puttshack's system, so collecting a player's Puttshack screen name serves no technical purpose. It's an optional field at most — nice for social context but not functionally useful.

4. **Community group requires We Level login** — We Level Community is the recommended platform for player discussion and engagement, but it requires players to create a We Level account. This adds friction to the onboarding flow. Test the signup completion rate before launch. WhatsApp group is the fallback for Season 1 if We Level Community adoption is too low. Note: the PL website is also hosted on We Level at puttersleague.com.

5. **Score auto-accept carries a small accuracy risk** — If nobody in the group checks their SMS within the 30-minute window, incorrect scores could be accepted without challenge. The scoreboard photo is the safety net — an admin can retroactively correct scores if a dispute arises later. In practice (per the Scoreholio model for cornhole leagues), social pressure within the group and the low stakes of a recreational league make this a minimal risk.
