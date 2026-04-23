# P3: Profile Registration

**Route:** `/register`
**File:** `apps/hub/app/(auth)/register/page.tsx`
**Scope tracker:** PL-003, PL-022, PL-080
**Invariant:** phone number required on every profile-creation path. See memory `project_phone_required_hub`.

## Intent

Create or complete a `players` row for the authenticated user. Runs after OAuth callback when the callback handler detects either no `players` row or an incomplete one.

This screen is the single point of truth for the identity-model tier-2 key (phone). Once created, phone becomes the tiebreaker for ambiguous email matches across Fever, invite links, and walk-up registration.

## Entry paths

| Source | URL | Pre-filled |
|---|---|---|
| Fresh OAuth sign-up | `/register` | Name + email from OAuth provider. Phone empty. |
| Incomplete profile resume | `/register?resume=1` | Whatever the existing `players` row has. Phone empty since that is what made it incomplete. |
| Invite link | `/register?invite=<token>` | Name + email from invite record. Phone empty. |

## Layout

Single column, centered, max-width 480px. Stacked form fields.

```
┌────────────────────────────────────┐
│  Finish setting up your profile    │
│  Welcome, {firstName}.             │
│                                    │
│  Full name *                       │
│  [ pre-filled from OAuth        ]  │
│                                    │
│  Email *                           │
│  [ pre-filled, read-only        ]  │
│                                    │
│  Mobile phone *                    │
│  [ +1 (555) 123-4567            ]  │
│  We use this to confirm identity   │
│  when you check in on league night.│
│                                    │
│  [ Continue ]                      │
│                                    │
│  By continuing, you agree to the   │
│  Terms and Privacy Policy.         │
└────────────────────────────────────┘
```

## Field details

### Full name (required)
- Pre-filled from OAuth claim. User can edit.
- Validation: non-empty after trim.

### Email (required, read-only)
- Pre-filled from OAuth claim.
- Rendered read-only with a visible lock icon. This is the primary identity key; we do not let users edit it here. Email changes go through a separate flow post-MVP.

### Mobile phone (required)
- `type="tel"` + `inputMode="tel"`.
- Input mask: US-format with automatic `+1` prefix. A country-code dropdown is deferred post-MVP; for launch, all players are US.
- Validation: normalize to E.164 (`+1XXXXXXXXXX`). Reject numbers that do not match `/^\+1[2-9]\d{9}$/`.
- Helper text under the field: "We use this to confirm identity when you check in on league night."
- No SMS verification in MVP. This is a captured-only field. SMS OTP is post-MVP (PL-081 deferred).

### Continue button
- Primary CTA. Full width on mobile, right-aligned fixed-width on desktop.
- Disabled until all three fields validate.
- Shows a spinner during submit.

## Submit behavior

Server Action (`/register` POST handler):

1. Read current auth session via `getClaims()`. Reject if no session.
2. Normalize phone to E.164.
3. Check for conflict: `select id from players where phone_e164 = $1 and auth_user_id != $current_user_id`.
   - If conflict, return 409 with message "That phone number is already on another Putters League account. If you think this is a mistake, contact us at support@puttersleague.com." Do **not** reveal the other account's email.
4. Upsert the `players` row:
   - If row exists with matching `auth_user_id`: update `full_name`, `phone_e164`, `updated_at`.
   - If row exists matching `email` but no `auth_user_id`: claim it (set `auth_user_id`), update `full_name`, `phone_e164`, bump `tier` to `registered`.
   - If no row: insert new row with `tier = 'registered'`.
5. On success, redirect to `/` (P6 Hub Home).
6. On invite-link path (`?invite=<token>`): also mark the invite slot consumed (table added in Session 30).

## Error states

- **Network / 500:** inline error above the Continue button: "Something went wrong. Try again in a moment." No form state lost.
- **409 phone conflict:** inline error under the phone field. Phone field stays as the user typed it.
- **Validation error (missing field, bad phone format):** inline error under the offending field. Continue button stays disabled until resolved.

## Copy

```ts
export const copy = {
  title: "Finish setting up your profile",
  greeting: "Welcome, {firstName}.",
  labels: {
    fullName: "Full name",
    email: "Email",
    phone: "Mobile phone",
  },
  helpers: {
    phone: "We use this to confirm identity when you check in on league night.",
  },
  placeholders: {
    fullName: "Your name",
    phone: "+1 (555) 123-4567",
  },
  cta: "Continue",
  terms: "By continuing, you agree to the {termsLink} and {privacyLink}.",
  errors: {
    required: "Required.",
    phoneFormat: "Enter a valid US mobile number.",
    phoneTaken: "That phone number is already on another Putters League account. If you think this is a mistake, contact us at support@puttersleague.com.",
    server: "Something went wrong. Try again in a moment.",
  },
};
```

## Accessibility

- Every input has a visible `<label>` and an `aria-describedby` pointing at the helper text.
- Error messages use `role="alert"` when they appear.
- Keyboard submit (Enter in the phone field) triggers the Continue action.
- Focus moves to the first error field on validation failure.

## Out of scope

- Country code picker. US-only for MVP.
- SMS OTP verification. Post-MVP (was PL-081).
- Emergency contact. Removed in Session 22.
- Avatar upload. Post-MVP.
- Preferred pronouns. Post-MVP.
- Marketing consent toggle. GHL manages this via the venue Fever relationship; no toggle needed here.

## Test plan (Session 28)

1. Complete P1 Google sign-in as a brand-new user. Land on `/register` with name + email pre-filled.
2. Try to submit with phone empty. Continue disabled.
3. Enter `555-123-4567`. Continue disabled (leading digit invalid for US mobile).
4. Enter `415-555-0100`. Continue enabled.
5. Submit. Land on `/` (P6 stub).
6. Sign out. Sign in with a second account. Try to register with phone `415-555-0100`. Expect 409.
7. Sign out. Sign in with the original account. Visit `/register?resume=1`. Existing phone pre-fills (from the stored `players` row).
