# P1: Sign In

**Route:** `/sign-in`
**File:** `apps/hub/app/(auth)/sign-in/page.tsx`
**Scope tracker:** PL-001, PL-003, PL-005, PL-008
**Dependencies:** Supabase auth providers configured per runbook step C. Google + Apple live. Facebook stubbed pending App Review (G-S-2).

## Intent

First screen a new or returning player hits. Three actions, in priority order:

1. Continue with Google (primary CTA).
2. Continue with Apple (iOS affinity, required for App Store policy if we ever ship native).
3. Continue with Facebook (**stubbed until Facebook App Review clears**).
4. Continue with Email (fallback; magic-link flow; handles the case where a player has no social account or both social flows fail).

No username/password. Email-link is the only email-based path.

## Layout

Single column, centered, max-width 420px on desktop. Full-width on mobile.

```
┌─────────────────────────────────┐
│  [Putters League wordmark]      │
│                                 │
│  Welcome back                   │
│  Sign in to your Player Hub.    │
│                                 │
│  [ Continue with Google   ]     │  <- Google branding
│  [ Continue with Apple    ]     │  <- black pill, Apple logo
│  [ Continue with Facebook ]     │  <- disabled + tooltip "Coming soon"
│                                 │
│  ─── or ───                     │
│                                 │
│  [ email input                ] │
│  [ Send magic link            ] │
│                                 │
│  New to Putters League?         │
│  [ Create your profile ]  →     │
│                                 │
└─────────────────────────────────┘
```

## Behavior

**Google button** calls `supabase.auth.signInWithOAuth({ provider: 'google' })` with `redirectTo` set to `/auth/callback`. FedCM flag enabled means the browser renders the One-Tap UI when available; the button is the fallback.

**Apple button** calls `supabase.auth.signInWithOAuth({ provider: 'apple' })` same shape. Apple's Services ID is the OAuth client; Supabase holds the `.p8` key.

**Facebook button** renders with `disabled` attribute + `aria-disabled="true"`. Tooltip on hover: "Coming soon". Feature flag `FEATURE_FACEBOOK_AUTH` (read from env at build time) flips it to enabled. When off, do not attach any `onClick` handler.

**Email magic-link** form: single email input, `<button type="submit">Send magic link</button>`. Calls `supabase.auth.signInWithOtp({ email })`. On success, replace the form with "Check your email. We sent a link to <email>. It expires in 15 minutes." No redirect.

**Create profile link** → `/register`. Same page handles new-user registration (P3).

## Post-sign-in redirect

After OAuth callback lands:

1. Server-side Route Handler at `/auth/callback` reads the session.
2. Looks up `players` by `auth_user_id`.
3. If found **and** profile complete (phone_e164 present), redirect to `/` (P6 Hub Home).
4. If found but incomplete, redirect to `/register?resume=1`.
5. If not found, redirect to `/register` (new profile).

The phone-required invariant (PL-080, `project_phone_required_hub`) means step 4 is a real case: someone who signed in but bailed before entering phone.

## States

- **Initial:** all buttons enabled except Facebook (feature-flag-dependent).
- **Loading (after button press):** disable all buttons, show a subtle spinner inside the pressed button.
- **OAuth error:** return to initial state, show an error toast "We couldn't sign you in. Try again or use a different method." Do not surface the raw Supabase error.
- **Magic-link sent:** replace form with confirmation text. Include "Didn't get it?" link that re-triggers `signInWithOtp`.

## Copy

Every string through a `copy` object so it can be swapped later without scavenging JSX:

```ts
export const copy = {
  title: "Welcome back",
  subtitle: "Sign in to your Player Hub.",
  google: "Continue with Google",
  apple: "Continue with Apple",
  facebook: "Continue with Facebook",
  facebookTooltip: "Coming soon",
  emailPlaceholder: "you@example.com",
  magicLinkCta: "Send magic link",
  magicLinkSent: "Check your email. We sent a link to {email}. It expires in 15 minutes.",
  newHere: "New to Putters League?",
  createProfile: "Create your profile",
  oauthError: "We couldn't sign you in. Try again or use a different method.",
};
```

## Accessibility

- Every button is `<button type="button">` except the magic-link submit which is `type="submit"`.
- Focus ring is visible (do not disable `:focus-visible` styles).
- Color contrast on disabled Facebook button must still hit WCAG AA (4.5:1 for the text) so it can be read; only the outline drops to `muted-foreground`.
- Screen-reader labels on every icon-only element (though this screen has none planned).

## Out of scope

- Phone sign-in. Phone is captured in P3 Registration only.
- "Remember me" checkbox. Supabase sessions persist by default; no need.
- Password reset. No passwords.
- SSO or enterprise providers. Post-MVP consideration.

## Test plan (Session 28)

1. Visit `/sign-in` in a fresh browser profile.
2. Click "Continue with Google", OAuth consent, grant, redirect to `/register`.
3. Complete P3, land on `/`.
4. Sign out. Visit `/sign-in` again. Click "Continue with Google", skip consent, land on `/`.
5. Visit `/sign-in` in a browser where Facebook button is the feature-flag-off default. Confirm the button is disabled and has a tooltip.
6. Submit magic-link. Confirm confirmation text renders and email arrives.
7. Click magic link. Confirm redirect works.
