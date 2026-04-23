---
source: https://supabase.com/docs/guides/auth/social-login/auth-facebook
fetched: 2026-04-18
purpose: Facebook OAuth setup — app creation, email permission, Use Cases, App Review, callback URL
---

# Login with Facebook

Add Facebook OAuth to your Supabase project.

## Overview

Four parts:

1. Create + configure a Facebook Application on the Facebook Developers Site
2. Configure email permissions (required)
3. Add Facebook keys to Supabase
4. Add login code to client

## Access Facebook Developer account

Go to `developers.facebook.com` → Log In.

## Create a Facebook app

My Apps → Create App → Select type → Continue → Fill in info → Create App. Go to `Add Products to Your App`.

Callback URL pattern: `https://<project-ref>.supabase.co/auth/v1/callback` (find in Supabase Dashboard → Authentication → Sign In / Providers → Facebook).

### Local development callback URL

Supabase CLI local: `http://localhost:54321/auth/v1/callback` — must be registered in Facebook or OAuth fails.

## Set up Facebook Login for the app

From Add Products:

- Click Setup under Facebook Login
- Skip Quickstart; in left sidebar click Settings under Facebook Login
- Enter callback URI under **Valid OAuth Redirect URIs**
- Save Changes

## Configure email permissions (required)

Without email permissions, Facebook won't return the user's email, which breaks Supabase Auth.

1. In Facebook app dashboard → **Use Cases** under Build Your App
2. Find **Authentication and Account Creation** → Edit
3. Verify both `public_profile` and `email` show **Ready for testing**
4. If `email` is missing, click Add

## Copy Facebook app ID and secret

Settings / Basic → copy App ID + App Secret (click Show).

## Enter in Supabase

Supabase Dashboard → Authentication → Providers → Facebook → Enable → paste Client ID + Client Secret → Save.

### Management API

```bash
export SUPABASE_ACCESS_TOKEN="your-access-token"
export PROJECT_REF="your-project-ref"

curl -X PATCH "https://api.supabase.com/v1/projects/$PROJECT_REF/config/auth" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "external_facebook_enabled": true,
    "external_facebook_client_id": "your-facebook-app-id",
    "external_facebook_secret": "your-facebook-app-secret"
  }'
```

## Add login code to client app

JavaScript:

```js
async function signInWithFacebook() {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'facebook',
  })
  if (error) console.error('Error signing in with Facebook:', error.message)
}
```

Flutter:

```dart
await supabase.auth.signInWithOAuth(
  OAuthProvider.facebook,
  redirectTo: kIsWeb ? null : 'my.scheme://my-host',
  authScreenLaunchMode:
      kIsWeb ? LaunchMode.platformDefault : LaunchMode.externalApplication,
);
```

Flutter alternative (Facebook SDK + `signInWithIdToken`):

```yaml
dependencies:
  flutter_facebook_auth: ^7.0.0
```

```dart
final LoginResult result = await FacebookAuth.instance.login(
  permissions: ['public_profile', 'email'],
);
if (result.status == LoginStatus.success) {
  await Supabase.instance.client.auth.signInWithIdToken(
    provider: OAuthProvider.facebook,
    idToken: result.accessToken!.tokenString,
  );
}
```

Swift:

```swift
import SwiftUI

struct SignInWithFacebook: View {
  @Environment(\.webAuthenticationSession) var webAuthenticationSession

  var body: some View {
    Button("Sign in with Facebook") {
      Task {
        try await supabase.auth.signInWithOAuth(
          provider: .facebook,
          redirectTo: URL(string: "my.scheme://my-host")!,
          launchFlow: { @MainActor url in
            try await webAuthenticationSession.authenticate(
              using: url,
              callbackURLScheme: "my.scheme"
            )
          }
        )
      }
    }
  }
}
```

Configure URL scheme in Xcode → Target → Info → URL Types.

Kotlin:

```kotlin
suspend fun signInWithFacebook() {
    supabase.auth.signInWith(Facebook)
}
```

## PKCE flow (SSR)

```js
await supabase.auth.signInWithOAuth({
  provider,
  options: { redirectTo: `http://example.com/auth/callback` },
})
```

Server:

```js
const { data, error } = await supabase.auth.signInWithOAuth({
  provider,
  options: { redirectTo: 'http://example.com/auth/callback' },
})
if (data.url) redirect(data.url)
```

### Next.js callback route (`app/auth/callback/route.ts`)

```ts
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  let next = searchParams.get('next') ?? '/'
  if (!next.startsWith('/')) next = '/'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'
      if (isLocalEnv) return NextResponse.redirect(`${origin}${next}`)
      else if (forwardedHost) return NextResponse.redirect(`https://${forwardedHost}${next}`)
      else return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
```

(SvelteKit / Astro / Remix / Express variants omitted.)

## Sign out

```js
const { error } = await supabase.auth.signOut()
```

## Testing

Facebook apps start in **Development** mode:

- Only users with a role on the app (admins, developers, testers) can authenticate
- Others see "App Not Setup" error

Add test users: developers.facebook.com → your app → **App Roles > Roles** → add users as Tester/Developer/Administrator. Users accept invite via Facebook notifications.

## Going live — App Review

1. Complete **Settings > Basic** (App Icon, Privacy Policy URL, Terms of Service URL, App Domain)
2. Request permissions under **App Review > Permissions and Features** (`public_profile` usually pre-approved; `email` requires justification)
3. Submit for Review with:
   - Reviewer testing instructions
   - Screencast of Facebook Login flow
   - User data usage explanation
4. Review typically takes 1–5 business days

For basic auth (only `public_profile` + `email`) with "Authenticate and request data from users with Facebook Login" use case, full review may not be required.

## Troubleshooting

### "App not setup"
User has no role on the app while app is in Development mode. Add them as tester OR complete App Review.

### Email not returned
Check: user has confirmed email; app has `email` permission; permission shows "Ready for testing" in Use Cases > Authentication and Account Creation.

### "Redirect URI mismatch"
**Valid OAuth Redirect URIs** in Facebook must exactly match `https://<project-ref>.supabase.co/auth/v1/callback`. No trailing slashes or typos.

### Works locally, not in prod
Production URL must be in Valid OAuth Redirect URIs; App ID/Secret in Supabase must match Facebook; app must be in Live mode.
