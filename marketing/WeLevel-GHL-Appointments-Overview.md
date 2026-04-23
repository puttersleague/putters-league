# GHL Appointments — Overview + Recommendation for PL

**Purpose:** answer Setup Spec §11 open item #3 — should PL model league nights as a `pl_next_league_night` custom field on contacts, or as GHL Appointments?
**Source:** `01-planning/puttshack-mvp/partner-docs/welevel/ghl-api-v2-docs/apps/calendars.json` (GHL v2 Calendars API) + workflow triggers in the Workflows app schema.
**Created:** Session 36.

## 0. Player UX — what the end-user actually sees

**Q:** *What is the user experience of Appointments? What does it look like to the user? Does it live on a URL or is it purely a GHL/WL workflow item?*

**A:** An Appointment in GHL is a **data record**, not a page. Whether the player sees anything at all depends on which surfaces you wire:

| Surface | What the player sees | Notes |
|---|---|---|
| **Email reminders** (T-48h, T-24h) | A branded WeLevel email (subject + body + our HTML template) with appointment time, venue, and optional calendar attachment (`.ics` "Add to Calendar") | Default for PL. No new URL needed. |
| **SMS reminders** (T-2h) | Plain-text SMS with link to the "I'm Here" check-in form | A2P 10DLC-gated. |
| **Calendar file** (`.ics` attached to email) | Player opens the attachment; their own calendar app (Apple, Google, Outlook) shows the event | Native, zero hosting cost. |
| **Booking widget** (GHL-hosted) | Public URL where anyone can pick a time from your open slots | Only relevant for *self-service* booking. For PL's admin-assigned model (coordinator places players into league nights), this is Hub-era optional. |
| **LeadConnector mobile app** | Logged-in ops view of upcoming appointments | Admin-only — players do not have LeadConnector accounts. |
| **Public player page** | None today | Could be built into the Hub (Future) — "my league nights" view — but doesn't exist in S1. |

**So for S1, players experience Appointments entirely through email + SMS reminders.** There's no URL the player visits to "see their appointment" unless we build one (Hub-era). The Appointment object itself is invisible to the player — what they see is the workflow's output (emails, texts), which the Appointment triggers.

**Booking widget** is an optional side feature. PL's current model is *admin-assigned* — Bryan/Amanda places each paid player into the next league night — so the widget isn't needed. If PL ever wants player self-service booking ("pick your night"), the widget URL becomes visible on `puttersleague.com` or in an email CTA.

---

## 1. What Appointments are in GHL

GHL's appointment system has three resources:

- **Calendar** — a container that defines slot duration, buffers, open hours, and a `calendarType` (round_robin, event, class_booking, collective, service_booking, personal). Each Calendar can belong to a **Calendar Group** for visual grouping.
- **Appointment** (also called "Event") — a scheduled meeting between a Contact and a Calendar. Core fields:
  - `id`, `calendarId`, `locationId`, `contactId`, `startTime`, `endTime`
  - `title`, `description`, `address`
  - `appointmentStatus` — enum: `new` | `confirmed` | `cancelled` | `showed` | `noshow` | `invalid` | `active` | `completed`
  - `assignedUserId`
  - `isRecurring` + `rrule` (RFC 5545 recurrence)
  - `meetingLocationType` — `custom` | `zoom` | `gmeet` | `phone` | `address` | `ms_teams` | `google`
- **Custom fields attach to Contacts only.** Appointments themselves do not carry GHL custom fields — any per-night metadata lives on the associated Contact or in a separate system (Sheets).

## 2. Endpoints PL would use

| Action | Endpoint | Notes |
|---|---|---|
| Create league night for a player | `POST /calendars/events/appointments` | Requires `calendarId`, `locationId`, `contactId`, `startTime` |
| Update / reschedule / cancel | `PUT /calendars/events/appointments/{eventId}` | No separate cancel/reschedule endpoints — status and times updated in place |
| Get one | `GET /calendars/events/appointments/{eventId}` | |
| Query open slots | `GET /calendars/{calendarId}/free-slots` | Required: `startDate`, `endDate` as timestamps; optional: `timezone`, `userId`; max 31-day range |
| Attach notes | `POST /calendars/appointments/{appointmentId}/notes` | Useful for "no-show reason," "coordinator observation," etc. |

Auth: Bearer token via `Authorization: Bearer {token}`. OAuth access token OR Private Integration Token — both work (confirmed against `oauth.json` security schemes). Scope `calendars/events.write` for create/update; `calendars.readonly` for reads.

## 3. Booking widgets

Each Calendar carries a `widgetSlug` and `slug`. GHL hosts the booking widget externally; PL would either:
- Link players to the hosted widget URL pattern, or
- Embed the widget via iframe on `puttersleague.com` (Hub-era consideration).

No widget HTML is returned from the API directly.

## 4. Reporting

No appointment-level analytics endpoints in the Calendars API. For PL reporting (show rate, no-show rate, rescheduled count), we read appointment records directly and aggregate in Sheets (or Supabase in the Hub era).

## 5. Workflow triggers

Appointment events are first-class workflow triggers in GHL (defined in the Workflows app schema, not Calendars). PL gets these for free:

- **`AppointmentCreated`** — fires when an Appointment is created via API or UI
- **`AppointmentUpdated`** — fires on any PUT, including status changes
- **`AppointmentStatusChanged`** — fires specifically on `appointmentStatus` transitions
- Time-based triggers: **T-48h / T-24h / T-2h before `startTime`** are native workflow step types (no custom trigger code needed)

This is the mechanism that makes Appointments the better fit for Workflow B (pre-event reminders).

## 6. Recommendation for PL league-night modeling

**Use Appointments, not the `pl_next_league_night` custom field.**

### Why

1. **Workflow B trigger problem goes away.** The Setup Spec §5.2 trigger is undefined because a passive `DATE` custom field does not fire time-based workflows on its own. Appointments fire native T-48h / T-24h / T-2h reminder steps without any custom trigger work.
2. **Reminders are native.** Email and SMS reminder steps relative to `startTime` are built-in workflow actions — no Apps Script scheduling code required for the reminder cadence.
3. **Status transitions become data.** `showed` vs `noshow` vs `cancelled` are first-class statuses with workflow triggers. That's a cleaner signal than inferring attendance from score rows.
4. **Clear Hub-era path.** Player self-service ("book your league night") becomes a feature toggle: point players at the booking widget URL. No schema change.
5. **Drops a field.** If `pl_next_league_night` is never added to §2.1, the custom-field roster stays at 7 and the Sheet doesn't need to maintain a derived date column.

### Trade-offs

- **Operational:** Apps Script now has to create / update / cancel Appointments via API when admin moves a player between league nights. One additional API call per state change. Low cost.
- **One Calendar per venue:** set up a `PL-Puttshack-Atlanta-Midtown` calendar (and later Dunwoody). Mapping: `pl_venue` → `calendarId`.
- **Appointments don't carry custom fields.** Any per-night metadata that isn't date/time (group assignment, tee time, partner IDs) stays in Sheets, referenced by `contactId` + `startTime`.
- **Workflow B copy + filter logic still needs approval** (open item #2 remains deferred).

### What stays on the custom field side

- `pl_last_league_night` — **keep.** Still the simplest input for re-enrollment eligibility math. Apps Script updates it after each finalized score set. Drives the Workflow C + Workflow D filters.
- `pl_enrollment_status` — **keep.** Pipeline stage mirror.

### What changes if this is accepted

- `pl_next_league_night` never added to Setup Spec §2.1.
- Workflow B trigger in §5.2 rewritten as: *"Trigger: Appointment time-based — T-48h email, T-24h email, T-2h SMS (A2P-gated). Filter: `appointmentStatus` in (`confirmed`, `active`); contact not in DND."*
- Session 42 Q3 execution adds a step: create the `PL-Puttshack-Atlanta-Midtown` Calendar in the WeLevel UI. Session 43 integration wiring adds Apps Script helpers: `createLeagueNightAppointment(contactId, startTime, calendarId)`, `cancelLeagueNightAppointment(appointmentId)`.

### Open prereqs before building

1. Confirm GHL's AppointmentCreated/Updated/StatusChanged triggers are actually available on PL's WeLevel plan (they are standard, but Phase 0 AM email should confirm no plan-tier gate).
2. Confirm SMS (T-2h) is A2P 10DLC cleared.
3. Decide: one Calendar per venue, or one Calendar per (venue × season)? Recommendation: per venue. Keeps the `pl_venue` → `calendarId` map static across seasons.
