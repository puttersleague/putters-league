**MVP Overview**

Season 1 Pilot — Single Location

April 2026

**SUMMARY**

**WHAT WE’RE BUILDING**

A web-based league platform that sells structured, recurring mini golf leagues at Puttshack venues. Players pay a flat fee for a 4-week season, get paired into groups, play weekly on off-peak nights, self-report scores with photo verification, and compete on a cumulative leaderboard. Puttshack provides venue space at no cost and benefits from increased food and beverage revenue.

**HOW IT WORKS**

Fever sells the season pass and processes payment. We import that purchase data into our database. WeLevel sends the welcome sequence, weekly group assignments, and SMS reminders. Players check in by tapping a link, play at Puttshack, then photograph the scoreboard and submit scores on their phone. Group members confirm each other’s scores via SMS. The leaderboard updates automatically on a public web page embedded on puttersleague.com.

**BLOCKING — DECISIONS REQUIRED**

●  **Fever contract.** Signing and customer data rights confirmation.

●  **Puttshack written agreement.** Course reservation, insurance, and a named staff contact.

●  **On-site coordinator.** Someone should be physically present on league nights for the pilot. Puttshack assigns staff (requested in the venue agreement) or PL sources a MyPanda assistant (\~$75–100/night).

●  **Insurance.** Confirm who covers venue insurance for league nights. 

●  **Cancellation policy.** Recommended: non-refundable after Week 1\. Pre-season cancellations get a full refund through Fever.

**USER \+ SYSTEM FLOWS**

| PLAYER DOES |  | SYSTEM DOES |
| ----: | :---- | :---- |

**1  Registration**

| PLAYER Finds the league on Fever, PL website, or in-venue QR code | → | SYSTEM PL website routes to Fever checkout. Fever handles payment ($? season pass for N weeks?). |
| ----: | :---: | :---- |

| PLAYER Completes Fever purchase (single or multi-ticket) | → | SYSTEM Admin imports Fever CSV into database. Onboarding workflow, creates contact and triggers welcome sequence. |
| ----: | :---: | :---- |

| PLAYER Receives welcome email. Fills out profile form (display name, partner preference). | → | SYSTEM WeLevel sends welcome email, profile form link, community group invite, and “Your First Session” guide. |
| ----: | :---: | :---- |

| MULTI-TICKET BUYER Receives post-purchase link. Shares it with their group. | → | SYSTEM Each invited person creates an account via the link. System auto-links them as a pre-formed group. |
| ----: | :---: | :---- |

**2  Before League Night**

  ***Repeats each week of the season***  

| ADMIN Reviews and publishes group pairings (one click) | → | SYSTEM Pairing algorithm runs. Partner-requested pairs locked for the seaso?. Solo players re-paired each week. Groups of 2–4. |
| ----: | :---: | :---- |

| PLAYER Receives group assignment and tee time (email 48h before, SMS 4h before) | → | SYSTEM WeLevel workflows send email (48h) and SMS (4h) with date, time, course, and partner names. Admin sends formatted roster to Puttshack venue contact. |
| ----: | :---: | :---- |

**3  League Night**

| PLAYER Taps “I’m Here” link in SMS reminder | → | SYSTEM Confirms attendance. Returns group assignment and course number(?). No login required (token-based auth via SMS link). |
| ----: | :---: | :---- |

| PLAYER Checks in at Puttshack front desk, gets coded RFID ball, plays round | → | SYSTEM Puttshack’s Trackaball system scores automatically on venue screens. PL has no integration with this system. |
| ----: | :---: | :---- |

| PLAYER (1 PER GROUP) Photographs the Puttshack scoreboard. Enters round total on phone via mobile web page. | → | SYSTEM Score \+ photo submit to server, buffered for reliability. Player gets instan(?)t confirmation. Database updated within 2 minutes. |
| ----: | :---: | :---- |

| GROUP MEMBERS Receive SMS with submitted scores. Tap to confirm or flag a dispute. | → | SYSTEM Batch job checks every 5 min. Confirmed scores accepted. No response after 30 min \= auto-accept. Disputes go to admin queue with photo evidence. |
| ----: | :---: | :---- |

| NO-SHOW Player doesn’t check in by start time | → | SYSTEM SMS reminder at start time. Auto-marked absent after 15 min. On-site coordinator adjusts groups. |
| ----: | :---: | :---- |

**4  After League Night**

| PLAYER Receives SMS with their score and a link to the live leaderboard | → | SYSTEM Standings engine recalculates cumulative points. Leaderboard updates on public web page (embedded on puttersleague.com). |
| ----: | :---: | :---- |

| PLAYER Checks leaderboard, shares with friends | → | SYSTEM Next-morning email digest: full standings, rank movement, and highlights. Leaderboard is publicly shareable via URL. |
| ----: | :---: | :---- |

| ADMIN (IF NEEDED) Reviews disputed scores in admin queue | → | SYSTEM Admin page shows photo on left, submitted scores on right. Accept or override buttons. Standings recalculate on resolution. |
| ----: | :---: | :---- |

**5  Season End**

| PLAYER Receives final standings email with winner announcement | → | SYSTEM Final standings calculated. WeLevel sends season wrap-up email with results, recognition, and a renewal offer (early-bird pricing for returning players). |
| ----: | :---: | :---- |

| PLAYER Decides whether to re-enroll for next season | → | SYSTEM Re-engagement outreach if no renewal after 7 days. Post-season satisfaction survey sent. |
| ----: | :---: | :---- |

