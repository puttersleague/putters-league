# Executive Summary: Putters League — Score Entry & Partner Verification

**Prepared for:** Co-founders / Partners  
**Date:** 2026-04-11  
**Author:** Josh Searcy  
**Source:** `docs/PRD-score-entry-partner-verification.md`

---

## The Opportunity

Puttshack venues have RFID scoreboards that display scores in real time — but those scores never leave the venue. Players currently have no structured way to report their round totals into the league system, and there's no mechanism to verify accuracy. Without a clear score entry and verification workflow, league standings are untrustworthy, disputes have no resolution path, and players lose faith in the integrity of the competition.

This is the blocking feature for Season 1 launch. Every league night depends on it.

## What We're Proposing

A two-step score workflow that's proven in other amateur leagues (cornhole, bowling):

1. **Player self-reports** their group's round total from the Puttshack scoreboard into a mobile web form. They can optionally upload a photo of the scoreboard as evidence.
2. **Partners verify** via a simple SMS link within 30 minutes. If they confirm, scores lock in. If any partner flags it, both versions go to admin review. If no one responds in 30 minutes, the submitted score auto-accepts.

This design puts the burden on players (who are right there at the venue with the evidence) rather than on us. Social pressure and photo evidence deter misreporting. Partner verification creates mutual accountability. Admin steps in only when there's a real dispute.

The system is non-technical for our end: Google Sheets stores everything, SMS notifications are sent via Twilio, the admin dashboard is a simple web page. No new infrastructure, no APIs to Puttshack (they don't have one). Low cost, low ops overhead.

## Why This Matters

Scores are the heartbeat of a league. Without trust in the leaderboard, players stop caring about the stakes. This feature directly protects the $75/player league fee revenue by ensuring standings are legitimate. It also scales: once the flow works for Puttshack, we can adapt it for other venues.

## What It Takes

**Effort:** Moderate (2–3 weeks)

- Score entry form (round totals + optional photo): 3–4 days
- Partner confirmation (SMS, 30-min auto-accept): 3–4 days
- Auto-accept timer: 1–2 days  
- Admin dispute dashboard: 2–3 days
- Data model in Sheets: 1 day
- End-to-end testing (real SMS, photo upload, leaderboard sync): 2–3 days

**Not included in MVP:**
- Hole-by-hole entry (Puttshack-specific, round-total only for now)
- Real-time leaderboard during play (Puttshack RFID doesn't expose live data externally)
- AI score validation or outlier detection
- Tiebreaker logic (manual admin decision in Phase 2)

**Timeline:** Can be complete and tested before the first league night at Puttshack, assuming no blockers.

## How We'll Know It Worked

| Metric | Target | Measurement |
|--------|--------|-------------|
| Same-night submission compliance | >90% of groups submit within 2 hours of session end | Query: groups with finalized scores / total groups per session |
| Partner verification response rate | >85% confirm or flag within 30 min | Count: confirmations received / notifications sent |
| Disputed score rate | <5% of submitted scores flagged | Count: flagged scores / total finalized scores |
| Admin resolution time | <24 hours median to decision | Timestamp from admin dashboard |
| Player satisfaction | >4/5 on "scores were fair and verified" | Post-season survey |
| Auto-accept accuracy | <1% complaint rate on auto-finalized scores | Complaints tracked in admin disputes column |

## Key Risks and Open Questions

**Blocking question (must resolve before launch):**  
Puttshack has not confirmed that they will provide on-site staff (a kiosk person) for league operations. This person is essential for check-in coordination, multi-ticket edge cases, real-time dispute handling, and first-impression player experience. The system is designed to work without on-site admin (disputes can be resolved remotely), but the player experience degrades significantly if no one at the venue can help. **Action:** Must be resolved in writing with Puttshack before pilot launch. Options: (1) Request Puttshack assign a staff member as part of venue agreement, or (2) Hire a MyPanda assistant (hourly support via friendly partner business).

**Other material risks:**

- **Partner never responds within 30 minutes** (phone dead, SMS delayed). Mitigated by: 30-min auto-accept default assumes honesty. Post-Season-1, we can extend the window or offer a "partner unavailable" flag.
- **Disputes spike unexpectedly** (>15% flagged). Indicates either a trust problem or UX confusion. Mitigation: founders attend the next session to observe, survey players on what's causing friction, consider making photo mandatory instead of optional.
- **Score entry page crashes or is unreliable** during play. Mitigation: offline queueing in V1; for MVP, extensive testing on multiple networks, plus a PDF backup scorecard at the venue so players can enter manually if the app fails.
- **SMS delivery is delayed or dropped**. Partner verification depends on SMS working. Mitigation: Twilio SLA >99%, implement retry logic (re-send after 2 min), provide web-based fallback confirmation page.

The two biggest risks are both mitigatable in MVP — they don't block greenlight. The blocker is on-site admin confirmation from Puttshack.

## Recommendation

**Greenlight the MVP, with one mandatory precondition:** Confirm in writing with Puttshack that they will provide on-site staff (or confirm we will hire MyPanda support) before launch.

The feature is well-scoped (2–3 weeks), technically low-risk (using proven tools), and essential to the business (without it, Season 1 has no credible leaderboard). The design is sound: player self-report + partner verification + admin fallback is the industry standard for amateur sports leagues. The only real risk is operational (venue support), and that's a business decision, not a product one.

Once that question is answered, start build.
