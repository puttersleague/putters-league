# PRD: Putters League — Score Entry & Partner Verification

**Author:** Josh Searcy
**Status:** Draft
**Last Updated:** 2026-04-11
**Project:** Putters League
**Stakeholders:** PL founders (design/product/development), Puttshack operations team (venue coordination), admin ops person (dispute resolution)

---

## 1. Problem Statement

At Puttshack venues, players complete their round and see their scores on the venue scoreboard (which displays live Trackaball points per hole and group totals). Currently, there is no structured way to capture those scores into Putters League's leaderboard system. Without a clear score entry and verification flow, players cannot trust the standings, disputed scores have no resolution path, and the league experience breaks down.

The core challenge: **Puttshack has no API and provides no data export.** Trackaball (the RFID scoring system) displays scores on venue screens but doesn't surface them to external systems. This means players must manually report their round totals, and there is no automated way to validate accuracy. 

Additionally, **leagues require trust.** In a competitive setting, unilateral score reporting invites cheating (intentional misreporting or typos). An anti-cheating mechanism is essential to the league's credibility, even at the casual/amateur level.

**The gap:** Without a structured score entry and verification flow, PL has no way to guarantee the integrity of standings, and disputed scores (intentional misreporting, honest mistakes, tie-breaking questions) have no clear escalation or resolution path.

---

## 2. Proposed Solution

A two-step score workflow that mirrors proven sports league patterns (cornhole leagues like Scoreholio, bowling leagues):

1. **Player self-reports the round total** from the Puttshack venue scoreboard into a mobile-web score entry form. They upload an optional photo of the scoreboard as evidence.
2. **Partner(s) verify the score** via an SMS confirmation link within a 30-minute window. If partners confirm, the score is finalized. If any partner flags it, both versions go to the admin queue for manual review. If no one responds in 30 minutes, the submitted score is auto-accepted.

This design has three key principles:
- **Players own accuracy.** Social pressure and photo evidence deter misreporting far more effectively than automated validation.
- **Partnerships enforce honesty.** By requiring partner confirmation, we create mutual accountability.
- **Admin is the last resort, not the default.** The 30-minute auto-accept window prevents games from stalling while waiting for every player to respond.

This is a Puttshack-specific flow. Other venues with APIs or on-site staff may use hole-by-hole entry in the future (Phase 2 or later).

---

## 3. User Stories

**As a** player finishing my round at Puttshack, **I want to** quickly enter my group's scores into the PL app **so that** our standings update and the leaderboard reflects the session immediately.

**As a** partner in a group, **I want to** confirm or flag my partner's submitted score **so that** I can ensure accuracy and protect the integrity of the league.

**As an** admin or founder, **I want to** see flagged/disputed scores with photo evidence **so that** I can resolve the dispute fairly and log the decision for the record.

**As a** player whose partner is not responding, **I want to** know that my score will be finalized after 30 minutes **so that** I don't have to chase them down to move forward.

**As a** Puttshack kiosk person, **I want to** be available to help players resolve score disputes or partner verification issues in real time **so that** the experience stays smooth even if the app has issues or players are confused.

---

## 4. Requirements

### 4.1 Functional Requirements

**Score Entry Interface**

| ID | Requirement | Priority |
|----|------------|----------|
| FR-1 | Player can access score entry page via a link (SMS, email, bookmarked URL) that opens a mobile-web form | Must Have |
| FR-2 | Score entry form displays all group members' names (from pre-assigned groupings) | Must Have |
| FR-3 | Player enters the round total score for each group member (not hole-by-hole; round total only for Puttshack) | Must Have |
| FR-4 | For Puttshack (points-based): player can optionally upload a photo of the scoreboard as verification | Should Have |
| FR-5 | Player can edit their own group's scores before final submission (not after) | Must Have |
| FR-6 | Player clicks "Submit Scores" to finalize entry and trigger verification notifications | Must Have |

**Partner Verification**

| ID | Requirement | Priority |
|----|------------|----------|
| FR-7 | All non-reporting group members receive an SMS notification within 2 minutes of score submission | Must Have |
| FR-8 | Notification includes a unique confirmation link (one per player, not one link for the whole group) | Must Have |
| FR-9 | Player taps link → simple mobile-web page shows their group's submitted scores and asks "Confirm or Flag?" | Must Have |
| FR-10 | "Confirm" button: one tap, no form. Adds player's confirmation to Sheets. SMS confirmation: "Scores confirmed for [group name]" | Must Have |
| FR-11 | "Flag" button: one tap opens a text field where player describes the issue (e.g., "My score was 185, not 180") | Must Have |
| FR-12 | Flagging sends an escalation notification to admin: "[Player name] flagged scores. Submitted: [scores]. Flagged reason: [text]. Photo attached: [yes/no]" | Must Have |
| FR-13 | If **no flags** and all partners confirm within 30 minutes, scores are **auto-finalized** and SMS confirms "Scores finalized" | Must Have |
| FR-14 | If **any flag** within the 30-min window, scores enter **disputed state** and notification goes to admin queue (not auto-finalized) | Must Have |
| FR-15 | If **no one responds** within 30 minutes, submitted scores are **auto-accepted** (default: reporter is telling the truth) and SMS notification sent to all group members: "Scores auto-finalized" | Must Have |

**Admin Dispute Resolution**

| ID | Requirement | Priority |
|----|------------|----------|
| FR-16 | Admin dashboard displays disputed/flagged scores with full context: reporter name, submitted scores, photo (if provided), flagged players and reasons | Must Have |
| FR-17 | Admin can view score history for a player/season (to check for patterns of disputes) | Should Have |
| FR-18 | Admin can override a score decision with a reason note logged: "Admin override. Decided submitted score [reason]. Who made decision, timestamp" | Must Have |
| FR-19 | Once admin resolves (approves or overrides), all group members receive a notification: "Score dispute resolved. Final: [scores]" | Should Have |

**Integration with Puttshack Kiosk Support**

| ID | Requirement | Priority |
|----|------------|----------|
| FR-20 | If a player flags "I can't reach my partner" or "dispute is unresolvable," Puttshack kiosk person can be paged/alerted by the system | Could Have |
| FR-21 | Kiosk person has read-only access to: group assignments, submitted scores, flagging status (for context if a player comes to desk) | Could Have |
| FR-22 | Kiosk person can contact founder/admin via SMS or a simple "escalate to admin" button in case of tie-breaking disputes | Could Have |

**Data Consistency & Scoring Logic**

| ID | Requirement | Priority |
|----|------------|----------|
| FR-23 | Only finalized/approved scores are included in the standings/leaderboard calculation | Must Have |
| FR-24 | Leaderboard updates immediately (within seconds) when scores are finalized | Should Have |
| FR-25 | Scoring modes are venue-configurable: Puttshack uses round-total points (higher=better); other venues may use hole-by-hole strokes (lower=better). Feature must support both. | Should Have |
| FR-26 | If a player submits scores for multiple groups (error case), system rejects and shows error: "You can only submit scores for your assigned group" | Should Have |

**Offline & Resilience**

| ID | Requirement | Priority |
|----|------------|----------|
| FR-27 | Score entry page works offline; submitted scores queue locally and sync when connection returns | Should Have |
| FR-28 | If partner verification SMS fails to send, system retries up to 3 times over 5 minutes, then creates an admin alert | Should Have |

---

### 4.2 Non-Functional Requirements

| ID | Requirement |
|----|------------|
| NFR-1 | Score entry form loads in <2 seconds on 4G mobile connection |
| NFR-2 | Partner verification SMS is delivered within 2 minutes of score submission (SLA: 95% within 5 min) |
| NFR-3 | Admin dispute dashboard loads in <3 seconds with full context (scores, photo, flags, notes) |
| NFR-4 | Photo upload is optional; if provided, image is resized/compressed to <2MB for quick upload on cellular |
| NFR-5 | All player-facing pages (score entry, confirmation, flagging) are mobile-optimized (touch targets ≥44px per WCAG; text readable at mobile zoom) |
| NFR-6 | Admin dashboard is password-protected and logs all access (who viewed, when, what action) for audit purposes |
| NFR-7 | Score data is stored in Google Sheets (MVP) with full audit trail: original submission, all confirmations/flags, final decision, admin notes |
| NFR-8 | 30-minute auto-accept window is timezone-aware (for venues across multiple time zones) |
| NFR-9 | All notifications (SMS, email) include a unique group ID and session ID so disputes can be traced in Sheets |

---

### 4.3 Out of Scope (this version)

- **Hole-by-hole entry:** MVP is round-total only (Puttshack-specific). Hole-by-hole scoring is Phase 2, when PL pilots other venues.
- **Real-time scoring during play:** Puttshack RFID does not expose live data to external systems. No live leaderboard during play.
- **AI score validation:** No ML model to detect outliers or suspicious scores. MVP relies on human confirmation and admin review.
- **Automated Puttshack API integration:** Puttshack has no public API. Future conversations with Puttshack about data export are Phase 2.
- **Handicap or skill-based scoring adjustments:** All scores are reported as played. Handicapping, if added, is Phase 2+.
- **Tiebreaker logic:** Manual admin decision (playoff scheduling is a separate feature in Phase 2).
- **Score appeals after finalization:** Once admin approves a score, it is final. No further appeals (can revisit in Phase 2 if needed).

---

## 5. Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| Score submission compliance (same-night) | >90% of groups submit scores within 2 hours of session end | Sheets query: count of Groups with finalized scores / total groups per session |
| Partner verification response rate | >85% of non-reporting partners confirm/flag within 30 min | Sheets query: count of verifications received / count of notifications sent (by session) |
| Disputed score rate | <5% of submitted scores flagged/disputed | Sheets query: count of flagged scores / total finalized scores per season |
| Admin dispute resolution time | Median <24 hours to admin decision | Admin dashboard timestamp; policy: check disputes daily |
| Player satisfaction (post-season survey) | >4/5 avg rating on "Scores were fair and verified correctly" | Survey question in season-end email |
| Photo upload rate (optional) | >40% of submissions include photo | Sheets column tracking photo presence |
| Auto-accept accuracy | <1% player complaint rate on auto-finalized scores | Complaints tracked in admin disputes column |

---

## 6. Technical Approach

**Architecture:** Score entry and partner verification live on Vercel-hosted mobile-web pages. These pages read from and write to Google Sheets (via Apps Script and the Sheets API). SMS notifications are sent via GHL (which has Twilio integration) or directly via Twilio SDK. The admin dashboard is a password-protected Vercel page that queries Sheets in real time.

**Key technical decisions to resolve before implementation:**

1. **Notification delivery:** Should SMS confirmations come from GHL workflows (tight CRM integration) or directly from Vercel via Twilio SDK (simpler, less dependent on GHL configuration)? 
   - *Recommendation:* Use Twilio SDK from Vercel to reduce dependency on GHL workflow complexity. GHL can still send the initial "score submitted" notification for awareness.

2. **Photo storage:** Where should scoreboard photos be stored? Google Drive (free, tied to Google Workspace), Vercel Blob storage (paid but simple), or AWS S3 (more control but more ops overhead)?
   - *Recommendation:* Google Drive for MVP (free, within existing Google Workspace). Scoreboard photos don't need to be public; admin can review them in Sheets gallery view or download via API.

3. **Disputes sheet structure:** Should flagged/disputed scores have their own tab, or live in the Scores sheet with a "Status" column (finalized/flagged/appealed)?
   - *Recommendation:* One "Scores" sheet with a Status column + Dispute Notes column. Simpler than multiple tabs, easier to filter and audit.

4. **30-minute timer implementation:** Should the auto-accept window be enforced by a scheduled Apps Script timer, or by a Vercel cron job that queries the Sheets and auto-updates statuses?
   - *Recommendation:* Vercel cron job (runs every 5 minutes, checks for scores older than 30 min with status "pending" and no flags, auto-updates to "finalized"). Apps Script timers are fragile and harder to debug.

5. **Partner notification linking:** Each partner gets a unique verification link. Should this be a short token (UUID) stored in Sheets, or should the link encode the player ID + session ID + group ID (stateless)?
   - *Recommendation:* Token in Sheets (easier to revoke, audit, and track if a link was used).

---

## 7. Build Phases

**MVP — Puttshack-specific score entry and partner verification**

The MVP proves the core flow works for a single Puttshack league night (48 players, 12 groups).

- Score entry form (round-total + optional photo) — moderate (3-4 days)
- Partner confirmation flow (SMS, 30-min auto-accept) — moderate (3-4 days)
- Auto-accept timer (Vercel cron + Sheets update) — trivial (1-2 days)
- Admin dispute dashboard (basic UI, read-only view) — moderate (2-3 days)
- Sheets data model (Scores, Disputes columns) — trivial (1 day)
- End-to-end testing with real SMS + photo upload — moderate (2-3 days)
- **Total: moderate (2-3 weeks)**

**V1 — Reliability, audit trail, and admin operations**

- Admin override capability with reason logging — moderate (1 week)
- Audit trail dashboard (who did what, when) — moderate (1 week)
- Score history view (per-player, per-season) — trivial (2-3 days)
- Offline score queueing (scores sync when connection returns) — moderate (3-4 days)
- Notification retry logic (SMS delivery guarantees) — trivial (1-2 days)
- Puttshack kiosk person read-only dashboard — moderate (2-3 days)
- **Total: moderate-significant (3-4 weeks)**

**V2 — Hole-by-hole entry, multi-venue support, and advanced validation**

- Hole-by-hole score entry for venues with manual tracking — significant (2 weeks)
- Venue-specific configuration (points vs. strokes, entry mode) — moderate (1 week)
- AI-assisted outlier detection (flag suspicious scores) — moderate (2 weeks, if investing in this)
- Photo validation (optical character recognition on scoreboards) — significant (3+ weeks, probably Phase 3+)
- Tiebreaker resolution workflow — moderate (1 week)
- **Total: significant (5-7 weeks, depending on AI investment)**

---

## 8. Open Questions

1. **Photo hosting and storage:** Should photos be stored in Google Drive (free, simple), Vercel Blob (paid, fast), or elsewhere? Need to confirm storage limits and retrieval speed for admin review. — *Product/architecture decision. Non-blocking for MVP (photo is optional) but should be confirmed before V1.*

2. **Dispute escalation to Puttshack kiosk:** Should the system actively alert the kiosk person when a score is disputed, or should they only check the dashboard if contacted? How should the alert system work (push notification, SMS to a staff phone, dashboard badge)? — *Operations/Puttshack coordination. Non-blocking for MVP (admin can handle remotely) but important for seamless player experience at the venue.*

3. **Photo requirement for high-variance scores:** Should the system auto-require a photo if a player's score is >X% different from their season average? This could be a V1 refinement to reduce disputes. — *Product decision. Non-blocking for MVP (social pressure is sufficient) but worth testing post-Season-1.*

4. **What happens if both partners submit conflicting scores simultaneously?** (e.g., Player A submits 185, Player B submits 180 for their group). Current design assumes one reporter per group. Should we lock to the first submission, or allow both and treat it as a flag? — *Feature design. Must be decided before implementation. Recommendation: lock to first submission, second attempt shows "Scores already submitted for this group" error.*

5. **Partner verification SMS sender ID:** Should SMS come from a recognizable PL number or a Twilio shortcode? Recognition improves open rates and reduces spam filtering. — *Operations decision. Non-blocking but should confirm carrier delivery (some shortcodes are blocked by carriers).*

6. **Can a player edit their score after submission but before any partner confirms?** (e.g., "Oh wait, I mistyped, should be 180 not 185"). Current design disallows edits post-submission. Should this change? — *Product decision. Recommendation: allow one edit window (5 min) after submission but before partner notifications are sent. After that, flag process.*

7. **Admin decision logging format:** What detail is required in an admin override note? Free-form text, or a structured form with predefined reasons (typo, photo mismatch, group dispute, Puttshack staff confirmed, other)? — *UX/audit decision. Recommendation: structured form with "Other" + free-text field for consistency and searchability.*

---

## 9. Dependencies

- **Google Sheets API access:** Score entry and partner verification pages must have read/write access to the Scores and Disputes sheets.
- **Apps Script:** Pairing algorithm (run once per week to assign groups) is already built or planned. Score entry depends on an existing Groups sheet with pre-assigned group memberships.
- **GHL (Twilio) or Twilio SDK:** SMS notifications for partner verification. GHL workflows can trigger SMS, or Vercel can call Twilio directly.
- **Google Drive or similar storage:** For scoreboard photos (optional MVP, required by V1).
- **Vercel deployment pipeline:** Score entry, partner verification, and admin dashboard pages must be deployed to Vercel with environment variables for API keys and Sheets access.
- **Session data from Groups sheet:** Accurate group assignments (who is playing with whom) must be pre-populated before players can submit scores.
- **Feature-flow-designer session:** UX specs and wireframes for score entry form, partner verification page, and admin dispute dashboard (pre-implementation).

---

## 10. Risks

| Risk | Severity | Mitigation |
|------|----------|------------|
| **Photo upload fails or is unreliable on poor cellular connections** | Medium | Make photos optional in MVP. Test on 4G with compression. Provide fallback: player can email scoreboard photo to admin separately if app upload fails. |
| **Partner never responds to SMS within 30 min (e.g., phone dead, SMS delayed)** | Medium | 30-min auto-accept default assumes honesty. This mitigates the risk but doesn't eliminate it. Post-Season-1, consider extending window to 1 hour or offering a "partner unavailable" flag (player submits alone, goes straight to admin queue). |
| **Disputes spike unexpectedly (>15% of scores flagged)** | High | Indicates a trust problem or UX confusion. Immediate action: (1) Founders attend next session to observe score entry process, (2) Send survey asking what's causing disputes, (3) Consider whether photo requirement should be mandatory instead of optional, (4) Simplify score entry form if players are confused. |
| **Puttshack kiosk person is unavailable during a league night (no staff)** | High | Score entry and verification are designed to work without on-site staff (player self-serve). However, disputes require admin intervention. Mitigation: (1) Confirm before MVP launch that Puttshack will have a kiosk person on-site, (2) Have founder or ops person available on-call for real-time escalation, (3) Document escalation path clearly so players know who to contact. |
| **Score entry page is unreliable or crashes during play** | Medium | Offline queueing (V1) helps. MVP mitigation: (1) Extensive testing on multiple devices/networks before launch, (2) Have a PDF backup scorecard printed at the venue so scores can be entered manually if app fails, (3) SMS-based score entry option (player texts scores to a number, admin parses and enters) as fallback. |
| **Notification SMS delivery is delayed or dropped** | Medium | Partner verification depends on SMS working. Mitigation: (1) Use Twilio or a carrier with high delivery SLA (99%+), (2) Implement retry logic (re-send after 2 min if no read receipt), (3) Provide a web-based confirmation page as fallback (player can confirm via browser if SMS link doesn't arrive). |
| **Admin is overwhelmed by disputes, resolution time exceeds 24 hours** | Medium | Early warning: if disputes are >5% and mounting, escalate to "auto-accept all disputed scores" temporarily and batch-resolve later. Mitigation: create dispute triage process (high-confidence disputes approved quickly, edge cases escalated to founders). |
| **Player tries to cheat by submitting inflated scores; photo is faked or absent** | Low | This risk is acceptable for MVP given the stakes (bragging rights, not prize money). Social pressure and partner verification deter most cheating. If high-value tournaments are added later, photo requirement becomes mandatory. |

---

## 11. Ripple Effects & System Impact

**Data model changes:**
- Scores sheet gains Status column (finalized/flagged/disputed/appealed/overridden), PhotoURL, SubmittedBy, SubmittedAt, ConfirmedBy (list), FlaggedBy (list), FlagReasons (text), AdminDecision, AdminNotes, AdminTimestamp.
- Disputes may get its own sheet or live in Scores as filtered rows.

**Leaderboard calculation:**
- Standings query must filter to "finalized" or "overridden" scores only. Flagged/disputed scores are excluded from the leaderboard until resolved.

**Notification system:**
- New SMS notification type: "Score submitted for confirmation" (goes to all partners except reporter).
- New SMS notification type: "Score dispute flagged" (goes to admin).
- New SMS notification type: "Score finalized" or "Scores auto-accepted" (goes to all group members).

**Player journey:**
- Post-play flow: Player → score entry page → SMS confirmations (for others) or waits for confirmation (if reporter) → leaderboard updates.
- For non-reporters: SMS notification + link → confirmation page → SMS confirmation receipt.

**Admin ops workload:**
- New weekly task: check disputes (if any) and resolve within 24 hours. Estimated 15-30 min/week per active venue.
- Need admin dashboard training for ops person.

**Puttshack coordination:**
- Must confirm kiosk person will be on-site (or designate an admin backup).
- Kiosk person should be trained on score entry process and dispute escalation.
- Roster must be sent to Puttshack in advance so staff can verify check-in.

---

## 12. Reference to Existing Decisions

The following decisions from PROJECT-NOTES.md are foundational to this feature:

- **Score editing:** "Players cannot edit after final submit. Admin-only overrides." (LINE 29) → Implemented as: player can edit before submission; after submission, only admin can change.
- **Partner verification:** "Partners must verify/confirm each other's scores before finalization (anti-cheating)." (LINE 31) → Core mechanic of this PRD.
- **Partner interaction:** "View-only. Partners see but cannot edit each other's scores." (LINE 30) → Implemented as: partner can confirm or flag, not edit.
- **30-min auto-accept:** "30-min no-response auto-lock (conflicts → admin queue)." (LINE 46) → Implemented as: 30-min window, auto-accept if no flags, disputes go to admin queue.
- **Puttshack scoring:** "Points-based, not strokes. [...] Puttshack-specific flow." (LINES 37, 45) → Round-total entry (no hole-by-hole MVP).
- **Partner disputes:** "Both versions → admin queue, admin decides." (LINE 46) → Implemented in FR-12 through FR-19.
- **Puttshack kiosk person:** "Available as fallback." (LINE 45, 39) → Referenced in FR-20 through FR-22.
- **Tech stack (MVP):** "Google Sheets + Apps Script + Vercel frontend" (LINE 55) → All components used in this feature.

---

## 13. Acceptance Criteria (MVP Ready to Launch)

Score entry and partner verification are ready for Season 1 launch when:

1. ✅ Score entry form loads <2 sec on 4G and works offline.
2. ✅ Partner confirmation SMS delivered within 5 min of submission (95% SLA).
3. ✅ Auto-accept fires correctly at 30 min; scores marked "finalized" in Sheets.
4. ✅ Admin dashboard shows disputed scores with full context (photo, flags, reasons).
5. ✅ End-to-end flow tested: one group submits, partners confirm, leaderboard updates within 10 sec.
6. ✅ Photo upload optional but functional (compression, storage, admin retrieval).
7. ✅ Puttshack kiosk person briefed and has dashboard access (read-only) for context.
8. ✅ Ops runbook written and tested (import Fever CSV, generate pairings, resolve disputes, update leaderboard).
9. ✅ Founders can operate the admin dashboard without developer assistance.
10. ✅ All player-facing pages mobile-optimized and accessible.
