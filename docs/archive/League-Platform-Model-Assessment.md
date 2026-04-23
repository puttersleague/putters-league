# League Platform Model Assessment: WATL/IATF vs. Putters League

**Created:** April 4, 2026
**Context:** Owner meeting debrief. Analysis of axe throwing league organizations (WATL, IATF) as structural analogs for PL's league-in-a-box model, and how PL + Fever + WeLevel addresses the gaps those organizations leave open.

---

## WATL (World Axe Throwing League)

**Overview:** The dominant axe throwing league organization. 150+ affiliated venues across 20+ countries. Tens of thousands of registered players. Aggressive growth 2018-2022, now maturing.

**Business Model:** Revenue from venue affiliation fees ($2K-5K/yr), per-player league fees, tournament entry fees, and sponsorships. Venues pay to access the network; players pay to compete.

**Tech Platform:** Best-in-class. Proprietary scoring app (tablet/phone-based for league nights), global leaderboards, player profiles, rankings database, and registration/payment processing. This is WATL's strongest asset and primary moat.

**League Structure:** 8-10 week seasons, multiple per year. Standardized format: set number of rounds per match, points accumulate. Standard axe + hatchet disciplines. Skill tiers exist but historically flatter than IATF's.

**Competitive Pipeline:** Local league -> US/Canadian Open (or regional equivalent) -> World Axe Throwing Championship (WATC). Well-defined, large-scale, multi-day, streamed events with hundreds of competitors.

**Venue Relationship:** Annual membership fee gets venues: scoring platform, competitive pipeline access, branding/marketing materials, inclusion in venue locator. Venues must follow WATL rules, lane specs, and safety standards. Venues handle day-to-day operations and player recruitment.

**Demand Generation:** Weak. Brand assets and a venue locator. Filling lanes is the venue's problem. This is the critical gap.

**Strengths:** Technology platform, brand recognition, world championship production value, standardized cross-venue experience.

**Weaknesses:** Venue owners cite cost vs. value concerns, platform lock-in resentment, limited marketing support, and occasional rule changes that create friction. High switching costs breed tension when the relationship feels one-sided.

---

## IATF (International Axe Throwing Federation)

**Overview:** The alternative to WATL. 60-100 affiliated venues, primarily North America with some international presence. Smaller but dedicated player base. Positions itself as more community/sport-focused.

**Business Model:** Same framework as WATL (affiliation fees, player fees, tournament entry) but lower cost. Operates leaner. Lower affiliation fees are a key differentiator for attracting cost-sensitive venues.

**Tech Platform:** Functional but less polished than WATL. Scoring tools and rankings exist but the platform is a meaningful competitive disadvantage. Venues seeking turnkey digital solutions often choose WATL for this reason.

**League Structure:** 8-10 week seasons. Broader discipline set (big axe, standard hatchet, duals). Stronger investment in skill-level divisions. Designed to feel more like a traditional sports league.

**Competitive Pipeline:** Local -> regionals -> nationals -> IATF World Championship. Pipeline exists but events are smaller scale, more grassroots feel.

**Venue Relationship:** Lower financial obligation appeals to smaller operators or those resistant to WATL's pricing. Lighter touch overall.

**Demand Generation:** Weak. Same gap as WATL. Neither organization meaningfully helps venues fill lanes.

**Strengths:** Lower cost, strong community culture, multiple throwing disciplines, perceived as more sport-oriented and less corporate.

**Weaknesses:** Weaker technology, smaller competitive pipeline, less brand recognition, fewer resources for marketing and venue support.

---

## WATL vs. IATF Comparison

| Dimension | WATL | IATF |
|---|---|---|
| Venue count | 150+ | 60-100 |
| Countries | 20+ | 10-15 |
| Affiliation cost | Higher ($2K-5K/yr) | Lower |
| Tech platform | Strong (proprietary app, global leaderboards) | Functional but less polished |
| Disciplines | Standard + hatchet | Standard + big axe + duals |
| World championship | Large, well-produced, streamed | Smaller, community-focused |
| Community feel | More corporate/commercial | More grassroots/sport-purist |
| Venue marketing support | Limited (brand assets, locator) | Limited |
| Player recruitment burden | On the venue | On the venue |
| Revenue sharing | Fees flow up; venues keep walk-in/event revenue | Similar structure, lower fees |
| Venue complaints | Cost vs. value, platform lock-in | Weaker tech, smaller network effect |

**Key takeaway:** Both leave a gap in demand generation. The tech and competitive pipeline are the real value propositions, with WATL stronger on tech and IATF competing on cost and culture. Many venues affiliate with both to maximize their player pool.

---

## Putters League + Fever + WeLevel: The Model That Fills the Gap

PL's partnership structure solves the exact weakness that limits both WATL and IATF. Each partner handles a specialized function rather than one organization trying to do everything.

### Function Mapping

| Function | WATL/IATF (does it themselves, poorly or not at all) | Putters League Ecosystem |
|---|---|---|
| League infrastructure | Central org provides rules, format, season structure | **PL** -- app, scoring, pairings, verification, leaderboards |
| Tech platform | Proprietary scoring app + rankings | **PL App** -- React Native, real-time leaderboards, offline support |
| Demand generation | Venue's problem | **Fever** -- 200+ cities, geo-targeted discovery, "things to do" search funnel |
| Payment processing | Central org or venue handles | **Fever** (leagues, TBC) + **Stripe** (tournaments) |
| Marketing and social | Venue handles, poorly | **WeLevel** -- all social media, CRM, AI agents, nurture sequences |
| Website and public presence | Basic venue locator | **WeLevel** -- puttersleague.com, leaderboard display, landing pages |
| Venue operations | Venue runs everything on-site | **Puttshack** -- operates on-premise league activity with dedicated staff |
| Competitive pipeline | Local -> regional -> national -> world | **PL** -- per-night -> per-league -> per-location -> national. Leagues as "farm system" into tournament play |
| Walk-up conversion | Staff pitches, table cards | **QR codes** at venue (qr-code.ai -> puttersleague.com) + on-site registration (TBD) |
| Player retention | Seasonal re-enrollment, Facebook groups | **WeLevel CRM** -- automated nurture, re-enrollment campaigns, social engagement |

### System Architecture

```
                    PUTTERS LEAGUE
          (Platform, Scoring, Leaderboards,
           Pairings, Verification, App)
          /              |              \
         /               |               \
    FEVER            WELEVEL          PUTTSHACK
                                    
    Discovery        Social           On-site
    Ticketing        CRM              Operations
    Payment          Website          Staff
    Marketing        Nurture          Venue
    (TBC)            (Signed)         (Partner)
```

### Data Flow

```
User searches "things to do in [city]"
  -> Fever listing (PL league night at Puttshack)
    -> Fever ticket purchase
      -> Player data to WeLevel CRM
        -> WeLevel pushes to website + PL app backend
          -> Player notified to download app (method TBD)
            -> Player uses app for league play
              -> PL pushes registration list to Puttshack (for venue ops)
              -> PL pushes leaderboard to WeLevel (for website display)
```

Walk-up path: QR code at venue -> puttersleague.com -> registration (system TBD) -> PL app

### Why This Is Structurally Superior

**WATL's model:** Vertically integrated. Central org provides tech + rules. Charges venues $2K-5K/yr. Venues recruit players alone. Demand generation is the critical unsolved problem.

**PL's model:** Horizontally specialized. Central org provides tech + rules. Venues pay nothing. Three specialized partners handle the functions WATL leaves to chance:

- **Fever** fills the funnel (the thing WATL/IATF can't do). $1.8B platform, 200+ cities, millions of users searching for entertainment. PL events appear alongside concerts, exhibits, and experiences.
- **WeLevel** nurtures and retains (the thing venues neglect). CRM automation, social media management, AI agents (805-PUTT-OFF), re-enrollment campaigns.
- **Puttshack** runs the floor (the thing a central org can't do remotely). Dedicated event staff, kiosk management, on-site dispute resolution.
- **PL** owns the tech layer + competitive pipeline (the actual moat). Scoring, leaderboards, pairings, verification, player database.

**Revenue model advantage:** WATL charges venues AND players. PL charges only players ($75/4-week league). Venues pay nothing and gain F&B revenue from league traffic. Lower friction for venue acquisition.

**Pricing comparison:**
- WATL: $2K-5K/yr venue fee + player fees. $80-150 per player per 8-10 week season (~$13-19/week).
- PL: $0 venue fee. $75 per player per 4-week league (~$19/week). Competitive per-week rate, shorter commitment lowers barrier to entry.

### Risks and Mitigations

| Risk | WATL/IATF Lesson | PL Mitigation |
|---|---|---|
| Venue churn when enrollment dips | WATL's #1 complaint from venues | Fever handles demand gen, not the venue. But Fever is not yet signed -- this is the biggest open risk. |
| Platform lock-in resentment | WATL venues feel trapped by high fees + switching costs | PL charges venues nothing. Revenue comes from players. Much lower friction. |
| Tech underinvestment | IATF loses venues to WATL because of weaker tech | PL's app is purpose-built for mini golf. Must maintain investment to stay ahead. |
| Partner dependency | N/A for WATL (they do everything themselves) | PL depends on 3 external partners. Fever unsigned. If Fever falls through, demand gen falls back to WeLevel organic + venue QR codes. |
| Data fragmentation | N/A for WATL (single platform) | Fever -> WeLevel -> PL -> Puttshack. Four systems touching player data. Need clear system of record and sync direction. |
| Multi-ticket gap | N/A (axe throwing is individual registration) | A user buying 4 tickets only creates 1 CRM contact. Need post-purchase flow to capture all players before league night. |

### Open Questions Specific to This Model

1. **Fever signing status:** Not yet signed. Marketing, ticket sales, and payment processing (TBC). Timeline?
2. **Data flow specifics:** Does Fever push to WeLevel directly, or does PL need to broker the integration?
3. **Walk-up registration:** Which system handles day-of registration at the venue? PL app? Fever? WeLevel?
4. **QR code destination:** Currently qr-code.ai points to puttersleague.com. Should this change when Fever/app are live, or should the website route users?
5. **Puttshack registration list:** What format does Puttshack need for who's coming to an event? API, email, PDF roster?
6. **Multi-ticket onboarding:** How do unnamed guests from a group ticket purchase get into the PL app before league night?

---

## Summary

WATL proved that "league-in-a-box" works for experiential entertainment venues at scale (150+ venues). Their weakness -- and IATF's -- is demand generation. Venues that can't fill lanes churn.

PL's partnership model (Fever for demand, WeLevel for retention, Puttshack for operations, PL for tech) is structurally superior because it addresses the exact gap that limits axe throwing league organizations. The risk is partner dependency -- particularly Fever, which is not yet signed and represents the demand generation layer that makes the whole model work.

If the Fever deal closes, PL has a more complete ecosystem than anything in axe throwing. If it doesn't, PL needs a fallback demand generation strategy that doesn't depend on venues doing their own marketing.

---

## AxeScores App: Feature Reference for PL

AxeScores was IATF's companion app for league play (retired March 2025, replaced by a new IATF App). It's the closest existing product to what PL is building. 2.5/5 App Store rating with complaints about bugs and outdated league data — a cautionary example of underinvestment in tech.

### AxeScores Features

**Player Matching:**
- **Player Lobby** — browse online players available to challenge
- **Search** — find players by AxeScores nickname
- **Roulette** — spin for a random opponent match-up
- Three ways to find an opponent: browse online, search by name, or random match

**Scoring:**
- Score entire matches in-app following IATF league rules
- Target cross-section displayed on screen — tap where your throw landed
- Video + chat built-in for remote match verification (feature later retired as too costly and low usage)

**Rankings & Stats:**
- **CRS (Collins Rating System)** — proprietary single-number player rating
- **Global rankings** with regional filtering
- Player performance graphs (last 10 seasons)
- Player profiles with photo, bio, home league info

**League & Tournament:**
- League management and stats
- Tournament tab for past and ongoing competitions
- League pages showing participants

### Feature Mapping: AxeScores vs. Putters League

| AxeScores Feature | PL Equivalent | Notes |
|---|---|---|
| Player Lobby / Search / Roulette matching | Partner request at registration + auto-pairing engine | PL's is more structured (pre-assigned groups with tee times) vs. AxeScores' ad-hoc challenge model |
| Tap-target scoring | Hole-by-hole scorecard + round-total entry | PL has two scoring modes. Puttshack flow is simpler (enter total from venue scoreboard) |
| Video verification | Partner verification + photo of scoreboard | PL's verification is peer-based, not video. Lower tech burden. |
| CRS rating system | Leaderboard tiers (night/league/location/national) | PL doesn't have a single rating number yet. Worth considering for Phase 2+. |
| Performance graphs (10 seasons) | Player profile / stats history | Phase 3 in current plan |
| Global rankings + regional filter | Per-location + national leaderboards | Direct parallel. PL's location tier maps to regional filter. |
| League/tournament tabs | Event list with league vs. tournament distinction | PL already has this in the prototype |

### What PL Does Better Than AxeScores

- **Pre-assigned pairings with tee times** vs. ad-hoc challenges. More structured, better for high-volume league nights (100+ players).
- **Dual scoring modes** (hole-by-hole strokes + Puttshack round-total points). AxeScores only supported one format.
- **Partner verification without video overhead.** Peer-based confirmation is lighter, cheaper, and more reliable than live video.
- **Fever-driven demand generation.** AxeScores had zero demand gen — filling lanes was entirely on the venue.
- **WeLevel CRM for retention.** AxeScores had no automated player nurture or re-enrollment campaigns.

### What PL Should Learn From AxeScores

- **Player rating system (CRS equivalent).** A single portable number that follows a player across venues and seasons. Critical for a sport building a competitive pipeline (leagues -> tournaments). Recommend for Phase 2.
- **Remote/social matching was a dead end.** AxeScores retired remote matches — too costly, too little usage. PL should focus on in-venue league play, not remote features.
- **Underinvestment kills the app.** AxeScores' 2.5/5 rating and buggy reputation hurt IATF's credibility with venues. PL must maintain quality or the tech moat erodes.
- **Seasonal performance history matters.** Players want to see their progression over time. Plan for stats history early even if display is Phase 3.

### Sources

- [AxeScores - App Store](https://apps.apple.com/us/app/axescores/id1514178580)
- [AxeScores - IATF](https://internationalaxethrowingfederation.com/axescores-app/)
- [AxeScores 2.0 Launch](https://internationalaxethrowingfederation.com/axe-scores-2-0-launch/)
- [Introducing the IATF App](https://internationalaxethrowingfederation.com/introducing-the-iatf-app/)
