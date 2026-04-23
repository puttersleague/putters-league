# WeLevel — PL Setup Spec

**Purpose:** executable specification for configuring the Putters League WeLevel (GHL / LeadConnector) account.
**Status:** DRAFT (rev 2) — pending Josh review.
**Location ID:** `QAn1gatCY9viCg3VGEwD`
**Created:** 2026-04-22 (Session 35). Rev 2 separates Season 1 (skinniest-MVP) scope from Future Scope.

## 0. Answering review questions

**Q:** *What is the truly minimal viable configuration for Season 1?*

**A:** If we stripped this spec to the absolute floor — what we'd build to run a single 4-week pilot league with Amanda + Bryan on-site — it looks like this. Everything above the floor adds real value, but none of it is strictly required for the pilot to function.

| Element | Floor (S1 minimum) | Full S1 spec (§2–§7) | Rationale for lift |
|---|---|---|---|
| Custom fields | **3** — `pl_source`, `pl_venue`, `pl_enrollment_status` | 7 | Floor lets Workflow A and basic segmentation work. Remaining 4 fields enable Workflow D (re-enrollment), Fever attribution, and precise reminder timing. |
| Tags | **4** — `pl:prospect`, `pl:active-season`, `pl:alumnus`, `pl:pilot-cohort` | 7 | Drop the `pl:dnd-*` mirrors (derivable from native GHL DND flags) and `pl:venue-<slug>` (computable from `pl_venue`). |
| Pipeline | **3 stages** — Lead → Active → Alumnus | 6 stages | Collapses Registered + Paid into Active and folds Season Complete + Re-Enrolled into Alumnus. Coarser but coherent. |
| Workflows | **A + B** (welcome + reminders) | A + B + C + D | C (post-event NPS) and D (re-enrollment) are valuable but pilot-learning-only, not pilot-critical. Can be added mid-pilot or post-pilot. |
| Voice AI | **Inbound FAQ only** | Inbound FAQ + handoff + full KB | Strip the KB to schedule + pricing + venues + registration link. |
| Workflow AI | **Off** | Draft-assist on inbound messages | Coordinators can compose manually; save the tool-training step for post-pilot if volume warrants. |
| Funnels | **Audit-only** | Audit + possibly redesign | No build. |
| Webhook subscriptions | **2** — `ContactCreate`, `ContactUpdate` | 6 events | Enough to keep Sheets in sync; drop DND, tag, stage, and inbound-message webhooks for pilot. |

**Cost of going floor-only:** the pilot still works, but we learn less (no NPS, no re-enrollment funnel, noisier coordinator inbox), and we have to revisit the WeLevel config at the end of S1 to add C/D/Workflow AI for Season 2. Going to the full spec is roughly an extra 4–6 hours of WeLevel UI build and gives us a complete operator platform at pilot launch.

**Recommendation:** build the full spec. The incremental lift is small and the data we learn from NPS + re-enrollment is the most important signal for the business case beyond pilot. Document the floor here so the team understands what's essential vs what's optional.

---

## 0.1 Scope Framing

Season 1 uses the **skinniest-MVP spine:** Google Forms + Apps Script + Google Sheets + a Vercel-hosted leaderboard page. No Player Hub. No Supabase. WeLevel is the CRM + comms layer only.

**Everything below is tagged:**
- 🎯 **S1 (Season 1):** build this for the pilot
- 🔮 **Future:** documented for continuity; build post-pilot

---

## 1. Principles

1. **WeLevel is the CRM + comms layer.** It stores contact data, runs workflows, sends email/SMS, hosts the website + blog, and handles inbound calls (Voice AI). It does NOT store the canonical player roster (Sheets does).
2. **Identity = email (primary) + phone (secondary).** Matches the Sheets-spine identity model. Future-compatible with Supabase migration 0001 if/when backend flips.
3. **State in WeLevel is derived from Sheets, not authoritative.** Pipeline stage, enrollment status, nights attended all reflect what the Sheet says. WeLevel never writes back to the Sheet.
4. **No duplication of native fields.** GHL already has `firstName`, `lastName`, `email`, `phone`, `tags`, DND flags. Don't recreate these as custom fields.
5. **Naming:** custom fields prefixed `pl_`. Tags prefixed `pl:`. Keeps PL-specific config distinct from any agency or template scaffolding.

---

## 2. Custom Fields (Contacts) 🎯 S1

Endpoint: `POST /locations/{locationId}/customFields` (GHL API v2)
Scope: `locations/customFields.write`
Model: `contact`

### 2.1 S1 fields to create (7)

Dropped from rev 1: `pl_group_id`, `pl_player_tier`, `pl_nights_attended`. These are Hub-era concepts — not useful until player-facing app exists. Sheets handles them internally.

| # | Field Key | Type | Purpose | Values |
|---|---|---|---|---|
| 1 | `pl_source` | SINGLE_OPTIONS | Registration origin | `fever`, `direct`, `walkup`, `admin_added` |
| 2 | `pl_venue` | SINGLE_OPTIONS | Home venue | `puttshack-atlanta-midtown`, `puttshack-atlanta-dunwoody`, `other` (extend as venues add) |
| 3 | `pl_league_session_id` | TEXT | Which season the player is enrolled in | e.g. `atl-2026-jun` (slug matches Sheets `Seasons` row) |
| 4 | `pl_enrollment_status` | SINGLE_OPTIONS | Journey state | `prospect`, `registered`, `paid`, `active`, `completed`, `churned` |
| 5 | `pl_re_enrollment_eligible` | CHECKBOX | Eligible for re-enrollment campaign | bool |
| 6 | `pl_fever_transaction_id` | TEXT | Link to Fever order when applicable | Nullable; only when `pl_source = fever` |
| 7 | `pl_last_league_night` | DATE | Most recent night attended | Drives pre-event reminder math and re-enrollment eligibility |

### 2.2 🔮 Future fields (do NOT create in S1)

| Field Key | When | Why deferred |
|---|---|---|
| `pl_group_id` | Hub era | Pairings display is a Hub feature; Sheets holds pairings internally for S1 |
| `pl_player_tier` | Hub era | Mirrors Supabase `player_tier` enum; only useful if we adopt Supabase |
| `pl_nights_attended` | Hub era | Running count is a Hub-UI stat; S1 views it directly in Sheets |
| `pl_preferred_partners` | Phase 2 community | Partner-matching is post-pilot |
| `pl_notes_admin` | Phase 2 | Use GHL native Notes for MVP |
| `pl_nps_score`, `pl_last_nps_date` | After Q2 playbook surfaces NPS flow | Needs workflow C to be live first |

### 2.3 Sync semantics (how Sheets populates S1 fields)

- **`pl_source`, `pl_fever_transaction_id`** — set once at contact creation (immutable post-creation)
- **`pl_venue`, `pl_league_session_id`** — set at registration; updated if player changes season/venue
- **`pl_enrollment_status`, `pl_re_enrollment_eligible`** — mutated by state transitions in Apps Script; pushed to WeLevel via PIT API call on change
- **`pl_last_league_night`** — updated after each league night when scores finalize

**Mechanism:** Apps Script function runs on Sheet edit triggers → detects relevant field changes → calls GHL API `PUT /contacts/{contactId}` with updated custom fields. See `WeLevel-Tech-Integration-Guide.md` §3 for the direct path.

---

## 3. Tags 🎯 S1

Tags complement custom fields by enabling simple workflow filters without custom-field reads.

### 3.1 S1 tags

| Tag | Applied when | Removed when |
|---|---|---|
| `pl:prospect` | Contact created with no paid registration | Paid registration completes |
| `pl:active-season` | Player has paid for current season | Season ends (moved to `pl:alumnus`) |
| `pl:alumnus` | Season ends, player did not re-enroll | Re-enrolls (moved back to `pl:active-season`) |
| `pl:dnd-sms` | Mirrors GHL native DND-SMS | DND removed |
| `pl:dnd-email` | Mirrors GHL native DND-email | DND removed |
| `pl:pilot-cohort` | Season 1 pilot flag (for reporting) | Never (preserves historical cohort) |
| `pl:venue-<slug>` | One per venue for quick segmentation | Player changes venue |

Tags in GHL auto-create on first use; no pre-creation needed. Apps Script sets them via `POST /contacts/{contactId}/tags`.

---

## 4. Pipeline 🎯 S1

Replace the stock "Direct Sales Pipeline" with a league-shaped pipeline.

### 4.1 Pipeline: "PL Season Pipeline"

| Stage | Meaning | Entry trigger | Exit trigger |
|---|---|---|---|
| 1. Lead | Interested, no payment | Contact created | Registration form submitted |
| 2. Registered | Signed up, awaiting payment | Registration form submitted | Payment succeeded |
| 3. Paid | Enrolled, paid for season | Payment succeeded | First league night attended |
| 4. Active Player | Attended ≥1 league night | First score recorded in Sheet | Season end date passes |
| 5. Season Complete | Finished season | Season end | Re-enrollment or inactivity |
| 6. Re-Enrolled | Signed up for next season | New season registration | (becomes Lead for next season's pipeline) |

Pipeline stage mirrors `pl_enrollment_status`. Apps Script keeps them in sync on state transitions.

---

## 5. Workflows 🎯 S1

All workflows authored in the WeLevel UI workflow builder (the v2 API is read-only for workflows). This spec documents the triggers + steps for reproducibility.

### 5.1 Workflow A — New-Contact Welcome

- **Trigger:** Contact Created
- **Filter:** `pl_source` is not empty (skips admin-stub contacts)
- **Steps:**
  1. Wait 2 minutes (debounce import-jitter)
  2. Branch on `pl_source`:
     - `fever` AND `buyer_contact_id = self` → email: "Thanks for buying — here's the invite link for your group" (multi-ticket buyer path; see `docs/Data-Flow-S1.md` §1.5)
     - `fever` AND `buyer_contact_id != self` → email: "Welcome to Putters League, see you at [venue]"
     - `direct` → email: "Thanks for registering — your league details"
     - `walkup` → email: "Great meeting you at Puttshack — here's how to join"
     - `admin_added` → no send (admin-driven)
  3. Add tag `pl:prospect` (if not already `pl:active-season`)
- **Email template:** branded HTML; links to puttersleague.com; merge `{{contact.first_name}}` and `{{contact.pl_venue}}`

> **Build-time note for Session 42 (flagged in Session 36 review):** the Contact Created trigger fires as soon as the `POST /contacts` call returns 201 — possibly *before* Apps Script has written `pl_source` on the contact. If the workflow hits the branch step with an empty `pl_source`, the filter drops the contact silently. Two options: (a) extend the "Wait 2 minutes" step to 5 minutes, giving Sheets sync time to catch up; (b) switch the trigger from Contact Created to "Custom Field Changed: `pl_source`." Option (b) is cleaner but requires `pl_source` to start null and then get set. Decide at build time after confirming behavior with a test contact.

### 5.2 Workflow B — Pre-Event Reminders

- **Trigger:** Date-based — uses either (a) custom field `pl_next_league_night` (DATE, Sheets-populated) or (b) GHL Appointment object if league nights are modeled as appointments. **Decide during execution** (open item #4).
- **Steps:**
  - T-48h: email reminder
  - T-24h: email reminder
  - T-2h: SMS "I'm Here" link — **conditional on A2P 10DLC approval** (Phase 0 blocker). If SMS unavailable, fall back to push notification via LeadConnector mobile or email.
- **Filter:** `pl_enrollment_status` in (`paid`, `active`); exclude `pl:dnd-email` / `pl:dnd-sms`

### 5.3 Workflow C — Post-Event Thank-You + NPS

- **Trigger:** Score finalized (Apps Script fires a webhook to WeLevel with `{email, score, session_id}`; workflow listens for `InboundMessage` or a custom webhook trigger)
  - **Note:** GHL doesn't natively listen to arbitrary webhooks; the likely mechanism is Apps Script calls `PUT /contacts/{contactId}` setting `pl_last_league_night`, which GHL's "Custom Field Changed" trigger detects. Confirm during execution.
  - **Verification (flagged Session 36):** the "Custom Field Changed" trigger on a `PUT /contacts` update is *assumed* to fire — unverified against our location. Before Session 42 build, a test script should: (1) create a test contact with `pl_last_league_night = null`, (2) PUT a new date value, (3) observe whether a Workflow C equivalent draft fires. If it does not, fall back to a time-based workflow scheduled from Apps Script (e.g., schedule a one-off workflow run at `now + 2h` via the GHL API after each finalized score).
- **Steps:**
  1. Wait 2 hours (post-event buffer)
  2. Send email: "Thanks for playing — your score tonight"
  3. Wait 18 hours
  4. Send email: "How was it? 1-10" (NPS link to external form or GHL form)
- **Filter:** First night of season → include NPS. Subsequent nights → email-only.

### 5.4 Workflow D — End-of-Season Re-Enrollment

- **Trigger:** Date trigger, season end date + 48h
- **Filter:** `pl_re_enrollment_eligible = true` AND `pl_enrollment_status = completed`
- **Steps:**
  1. Email: "Next season starts [date] — reserve your spot"
  2. Wait 7 days
  3. If no registration: second email "Last chance"
  4. Wait 14 days
  5. If no registration: tag `pl:alumnus`, remove `pl:active-season`

### 5.5 Stock workflows to pause

The 5 existing stock templates (AUBREY | WELEVEL AUTOMATIONS, Back Ops, Customer Experience, Marketing, Sales) — **pause, don't delete.** Preserve as reference.

---

## 6. Funnels 🎯 S1

**Action:** audit the existing "Putters League" 3-step funnel (Feb 1, 2026) against the current puttersleague.com registration flow.

- If the funnel drives a live registration path: keep as-is for pilot.
- If it's a template stub: leave, flag for Phase 2 redesign.

Do not build a new funnel for MVP — puttersleague.com (on WeLevel Sites + Blog) is the primary marketing surface, and the "direct" registration path flows through Fever or a simple form, not a GHL funnel.

---

## 7. AI Agents — Pilot Configuration 🎯 S1

Pilot-scope is inbound-only, human-in-the-loop.

### 7.1 Voice AI — 805-PUTT-OFF (inbound FAQ)

- **Agent name:** "Putters League FAQ"
- **Greeting:** "Thanks for calling Putters League — I can answer questions about schedules, venues, pricing, or registration. For anything else, say 'speak to a human' and I'll connect you."
- **Knowledge base topics (MVP):**
  1. Season schedule (current + upcoming)
  2. Venues + addresses
  3. Pricing ($75 MSRP / 4-week league — confirmed via Agreed Decisions)
  4. How to register (link to puttersleague.com)
  5. Where to find results (leaderboard URL — `leaderboard-web-chi.vercel.app` today; alias to `puttersleague.com/standings` once DNS configured)
- **Intent handoff:** "speak to a human" → forward to Josh's cell (primary) with Bryan's cell as fallback
- **Recording + transcription:** on
- **Outbound calls:** disabled
- **Cost model:** per-minute (confirm rate with AM in Phase 0)

### 7.2 Workflow AI — Draft-Assist (human-in-loop)

- **Enable:** Conversations inbox → "AI Draft" on inbound messages
- **Use:** coordinator reviews draft, edits, sends. No auto-reply.
- **Scope:** SMS + email replies only. No social DMs for MVP.

### 7.3 🔮 Future (do NOT configure in S1)

- Outbound Conversation AI (autoreply / autobook)
- Marketing AI autogenerate (content / email / social)
- Content AI
- Appointment-booking agent

---

## 8. 🔮 Future Scope (Phase 2+, explicitly out of S1)

Documented so nobody wastes time wiring these for pilot.

- **Player Hub + Supabase** — full authenticated player-facing app at `play.puttersleague.com`. Deferred; skinniest-MVP covers S1.
- **Backend-adapter / webhook receiver on Vercel** — only needed when Hub arrives. S1 uses Apps Script webhook directly.
- **`pl_group_id` / `pl_player_tier` / `pl_nights_attended` custom fields** — Hub-era field additions.
- **Reputation / Reviews** — Google Business not connected; defer.
- **Reporting dashboards** — Custom Reports, Attribution, Ad Reports.
- **Ad Manager** — Google Ads, Facebook Ads.
- **Community feature** (PL-063).
- **Outbound SMS autoreply.**
- **Appointment-booking via AI agent.**
- **Marketplace integrations beyond Stripe native.**

---

## 9. Execution Order (S1)

When this spec is approved, execute in this order. Assumes Q4 smoke-test has already validated the PIT auth path.

1. **Create the 7 S1 custom fields** via script (`03-dev/scripts/ghl-admin/ghl-create-custom-fields.mjs` — to be written). Idempotent.
2. **Tags auto-create on first use** — no pre-creation.
3. **Build "PL Season Pipeline"** in WeLevel UI. Six stages per §4.1.
4. **Pause the 5 stock workflows** in the UI.
5. **Build Workflows A–D** in the UI workflow builder. Set to Draft first; flip to Published after review.
6. **Audit the "Putters League" funnel** — one pass, note in PROJECT-NOTES.
7. **Configure Voice AI** inbound FAQ per §7.1. Assign 805-PUTT-OFF phone number (confirm in Phase 0). Test call before going live.
8. **Enable Workflow AI draft-assist** per §7.2.

---

## 10. Verification

- [ ] All 7 S1 custom fields visible in Settings → Custom Fields, model `contact`, with correct types and options
- [ ] Pipeline "PL Season Pipeline" visible with 6 stages
- [ ] Stock workflows show status = Paused
- [ ] Workflows A–D show status = Published, no builder errors
- [ ] Test contact created via Apps Script with all 7 fields populated; appears correctly in Contacts
- [ ] Test contact moves through all 6 pipeline stages via Apps Script-driven state transitions
- [ ] Voice AI answers test call with correct FAQ, handoff works on "speak to a human"
- [ ] Workflow AI draft appears in Conversations inbox on inbound test message
- [ ] LeadConnector mobile app shows configured workflows and can approve/send from the venue

---

## 11. Open Items for Josh

1. Confirm handoff numbers for Voice AI (Josh cell primary, Bryan fallback, or other ordering)
   - JS Answers: NOT my cell primary. TBD. Flag as decision the team needs to make.
   - **Status (Session 36):** ⏳ Tee'd up for founder-level call. Recommendation to consider: 805-PUTT-OFF → Bryan's cell → Amanda's cell → voicemail. Owners: Josh + Bryan + Amanda. Items for that call: phone number availability, after-hours coverage, whether venue staff (Puttshack / MyPanda) ever take live calls. Not a Claude decision.

2. Approve / edit the 4 workflow copy directions before UI build
   - JS Note: Do not take any action on this until we have a focused planning session. Note for a future session.
   - **Status (Session 36):** ⏸ Deferred to a dedicated planning session. Not a Phase 0 blocker; does not block Q3 execution scaffolding in Session 42 — workflows can be built with placeholder copy and refined before Publish.

3. Decide: `pl_next_league_night` custom field vs. GHL Appointments for league nights (affects Workflow B trigger)
   - JS NOTE: I need to read the GHL Appointments info. Can you generate an overview for me with a recommendation?
   - **Status (Session 36):** ✅ See `marketing/WeLevel-GHL-Appointments-Overview.md`. **Recommendation:** use GHL **Appointments** (native T-minus reminders, native workflow triggers on status changes); drop `pl_next_league_night` from any future §2.1 expansion. Keep `pl_last_league_night` — still useful for re-enrollment math.

4. Decide NPS mechanism: GHL form, Typeform, or short URL to a Google Form
   - JS NOTE: Can you provide a brief summary of what this does and provide me with a recommendation?
   - **Status (Session 36):** ✅ See `marketing/WeLevel-NPS-Brief.md`. **Recommendation:** Google Form for S1 — Sheet-native round-trip, zero integration code. If NPS ships in S1, promote `pl_nps_score` + `pl_last_nps_date` from §2.2 (Future) to §2.1 (S1) to resolve the Workflow C circular reference.

5. Confirm which venues beyond Atlanta-Midtown are in-scope for S1 (affects `pl_venue` enum values)
   - JS Note: Atlanta-Midtown is the S1 venue focus. Dunwoody is the next most probable venue.
   - **Status (Session 36):** ✅ `pl_venue` enum updated in §2.1 to `puttshack-atlanta-midtown, puttshack-atlanta-dunwoody, other`.

---

## Appendix A — Reference Links

- Dashboard audit: `marketing/WeLevel Dashboard Screens/WeLevel-Dashboard-Reference.md`
- Infrastructure overview: `docs/Infrastructure-Overview.md`
- Tech integration guide: `marketing/WeLevel-Tech-Integration-Guide.md`
- GHL API — custom fields: `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/locations.json` (paths `/locations/{id}/customFields`)
- GHL API — OAuth/PIT: `01-planning/.../apps/oauth.json`
- GHL API — Voice AI: `01-planning/.../apps/voice-ai.json`
- Smoke-test script: `03-dev/scripts/ghl-admin/ghl-smoke-test.mjs`
