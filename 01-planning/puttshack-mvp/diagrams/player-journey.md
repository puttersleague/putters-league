# Player Journey & Communication Touchpoints

**Date:** April 17, 2026 (architecture review conditions applied)

## End-to-End Player Journey

```
                    DISCOVERY & PURCHASE
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   Fever Marketplace ─── or ─── Putters League Marketing Site (WL)   ║
║         │                            │                    ║
║         └──────────┬─────────────────┘                    ║
║                    ▼                                      ║
║          Fever White-Label Checkout                        ║
║          (season pass purchase)                            ║
║                    │                                      ║
║                    ▼                                      ║
║          📧 Fever Purchase Confirmation (auto)             ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
                         │
                         ▼
                    REGISTRATION
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   Next.js cron polls Fever Reporting API every 30-60 min   ║
║   → reconciles into fever_staging (idempotency keys)       ║
║   → resolves to Player via R4 (phone primary, email 2nd,   ║
║     admin manual-merge fallback)                           ║
║   (CSV import via admin page is runbook fallback only)     ║
║   Next.js API syncs new players to GHL                    ║
║                    │                                      ║
║                    ▼                                      ║
║   📧 Welcome Email (GHL) — "Here's what you bought"       ║
║      + Profile completion form link                       ║
║      [Sent from play.puttersleague.com/admin]              ║
║                    │                                      ║
║                    ▼                                      ║
║   Player completes form:                                  ║
║   • Display name                                          ║
║   • Skill level                                           ║
║   • Partner preference (who to play with)                 ║
║   • Puttshack screen name                                 ║
║                    │                                      ║
║                    ▼                                      ║
║   📧 Community Invite (We Level TBD) — join league group            ║
║                    │                                      ║
║                    ▼                                      ║
║   📧 "Your First Session" Guide (GHL)                      ║
║      — what to expect, venue details, league rules         ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
                         │
                         ▼
               WEEKLY PLAY CYCLE (× N weeks)
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   Next.js API runs group assignment algorithm              ║
║                    │                                      ║
║                    ▼                                      ║
║   📧 Session Email (GHL) — 48(tbd0 hours before                ║
║      "You're in Group 3 on Mayan course with             ║
║       Sarah, Mike, and your partner Alex"                 ║
║                    │                                      ║
║                    ▼                                      ║
║   📱 SMS Reminder (GHL) — 30-60 min before                 ║
║      "League night tonight! Puttshack [location]          ║
║       at 7pm. Check in now: [hub link]"                   ║
║                    │                                      ║
║                    ▼                                      ║
║   📱 Self-Check-In (Player Hub) — via SMS or open hub      ║
║      Player taps "I'm here"                               ║
║      → Confirmation SMS: "You're in Group 3,              ║
║        Mayan course. Look for Sarah, Mike, Alex"          ║
║                    │                                      ║
║                    ▼                                      ║
║   🏌️ PLAY AT PUTTSHACK (coordinator on-site)              ║
║      • Find your group (per check-in confirmation)        ║
║      • On-site coordinator available for questions        ║
║        and group management                               ║
║      • Play 2 courses × 9 holes (scoreboard resets        ║
║        between courses — capture scores after each)       ║
║      • Puttshack Trackaball tracks scores                 ║
║      • Socialize, eat, drink                              ║
║                    │                                      ║
║                    ▼                                      ║
║   📸 SCORE CAPTURE — COURSE 1 (player self-report)         ║
║      • One player photographs Puttshack scoreboard        ║
║      • Opens score entry page, enters group scores        ║
║      • Uploads scoreboard photo as evidence               ║
║                    │                                      ║
║                    ▼                                      ║
║   🛑 FORCED-FLUSH PROMPT (R2) — between courses            ║
║      Hub blocks course-2 entry until course-1 scores      ║
║      submit successfully (scoreboard resets and the       ║
║      course-1 numbers are gone after that).               ║
║                    │                                      ║
║                    ▼                                      ║
║   📸 SCORE CAPTURE — COURSE 2                              ║
║      Same flow as course 1. Idempotency key on            ║
║      (group_id, session_id, course_number,                ║
║      client_submission_id) absorbs retries safely.        ║
║                    │                                      ║
║                    ▼                                      ║
║   📱 Confirm/Flag Notification (GHL) — to all group members║
║      "Scores submitted for your group: [scores].          ║
║       Confirm or flag within 30 min."                     ║
║                    │                                      ║
║                    ▼                                      ║
║   Scores auto-accepted (no flags) or                      ║
║   flagged → photo evidence → founders resolve remotely    ║
║                    │                                      ║
║                    ▼                                      ║
║   mv_standings (R1) refreshes via debounced trigger;       ║
║   Realtime subscribers get updated leaderboard in real-time║
║                    │                                      ║
║                    ▼                                      ║
║   📱 SMS Standings Alert (GHL) — after all groups confirm  ║
║      "Standings updated! You scored 847 pts.              ║
║       Check the leaderboard: [link]"                      ║
║                    │                                      ║
║                    ▼                                      ║
║   📧 Standings Digest (GHL) — morning after                ║
║      "Week 3 results are finalized!                       ║
║       See the full leaderboard: [link]"                   ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
                         │
                         ▼ (midpoint)
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   📧 Mid-Season Email (We Level) — halfway point               ║
║      "Halfway there! Current standings, stats,            ║
║       fun facts, social share image"                      ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
                         │
                         ▼ (repeat weekly cycle)
                         │
                         ▼
                    SEASON END
╔══════════════════════════════════════════════════════════╗
║                                                          ║
║   📧 Final Standings (Imported into WL from PL DB)  ║
║      "Season 1 is complete! Final results:                ║
║       🥇 Sarah — 5,102 pts                                ║
║       🥈 Mike — 4,978 pts                                 ║
║       🥉 Alex — 4,891 pts                                 ║
║       Your final rank: #7 of 48"                          ║
║                    │                                      ║
║                    ▼                                      ║
║   📧 Renewal Offer (WL) — 3 days after finale            ║
║      "Season 2 starts [date]. Early bird pricing          ║
║       for returning players: [Fever link]"                ║
║                    │                                      ║
║                    ▼ (if no renewal after 7 days)          ║
║                                                          ║
║   📧📱 Re-engagement (WL) — email + SMS                  ║
║      "We miss you! Season 2 registration                  ║
║       closes in 5 days. [Fever link]"                     ║
║                                                          ║
╚══════════════════════════════════════════════════════════╝
```

## Communication Summary

| # | Touchpoint | Channel | Sender | Timing |
|---|-----------|---------|--------|--------|
| 1 | Purchase confirmation | Email | Fever (auto) | Immediate |
| 2 | Welcome + profile form | Email | GHL workflow | < 1 hour after import |
| 3 | Community invite | Email | GHL workflow | After form completion |
| 4 | First session guide | Email | GHL workflow | 2 days after invite |
| 5 | Weekly group assignment + coordinator intro | Email | GHL workflow | 48h before session |
| 6 | Weekly reminder + self-check-in link | SMS | GHL workflow | 30-60 min before session |
| 7 | Check-in confirmation | SMS | WL workflow | On self-check-in |
| 8 | Score confirm/flag request | SMS | GHL workflow | After group score submission |
| 9 | Standings updated alert | SMS | GHL workflow | After all groups confirmed |
| 10 | Weekly standings digest | Email | GHL workflow | Morning after session |
| 11 | Mid-season recap | Email | GHL workflow | After week 3 (of 6) |
| 12 | Final standings | Email | GHL workflow | After last session |
| 13 | Renewal offer | Email | GHL workflow | 3 days post-season |
| 14 | Re-engagement | Email + SMS | GHL workflow | 7 days post-season |

## Key Experience Moments

**High-stakes moments** (must not fail):
- Welcome email arrives quickly after purchase — sets the tone
- Group assignment email — this is where the excitement builds
- Self-check-in confirmation — reassures player they're in the right place
- Score confirmation flow — the moment the Scoreholio model earns trust or loses it

**Differentiation moments** (where Putters League creates loyalty):
- Partner pairing — "I get to play with my friend every week"
- Self-check-in → group confirmation — "I know exactly where to go"
- Score submission ownership — players feel involved in running the league, not just participating
- Leaderboard competition — "I moved up 3 spots this week"
- Community group — social proof and peer connection between sessions
- On-site coordinator — a familiar face who makes it feel organized and professional

**The coordinator investment:** For MVP, founders Amanda and Bryan attend all league nights as on-site coordinators. Post-MVP, evaluate MyPanda (~$75-100/night) or Puttshack staff assignment — tracked on the R5 post-MVP revisit list. A dedicated on-site coordinator creates a "VIP league experience" that helps with retention and word-of-mouth. After the format is proven, evaluate whether a volunteer League Captain model can deliver the same experience at lower cost.
