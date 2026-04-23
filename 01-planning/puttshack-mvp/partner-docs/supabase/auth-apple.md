---
source: https://supabase.com/docs/guides/auth/social-login/auth-apple
fetched: 2026-04-18
purpose: Apple Sign-In setup (OAuth + native) — Team ID, Services ID, .p8 key, 6-month secret rotation
---

# Login with Apple

Use Sign in with Apple with Supabase.

Supports web and native apps (iOS, macOS, watchOS, tvOS). Configure the Apple provider in the Supabase Dashboard for your project.

## Three usage modes

- **Web / web-based apps** — OAuth flow via Supabase Auth (Sign in with Apple REST API) OR Sign in with Apple JS directly in the browser
- **Native iOS/macOS/watchOS/tvOS** — Apple Authentication Services

On React Native / Expo, prefer native where possible.

## Critical maintenance: 6-month secret rotation

If you're using the OAuth flow (web, Flutter web, Kotlin non-iOS), Apple requires a **new secret key every 6 months** generated from the `.p8` signing key.

- Set a recurring 6-month calendar reminder for key rotation
- Store the `.p8` file securely — you'll need it for each rotation
- If lost/compromised: revoke in Apple Developer Console and create a new one
- Consider automating

Native-only implementations don't require secret rotation.

## Apple identity-token caveat: user full name

Apple's identity token does **not** include the user's full name.

- Full name is only provided on the **first sign-in** (initial app authorization)
- Subsequent sign-ins: `null`
- Must capture from native auth response and save via `updateUser`

```typescript
if (credential.fullName) {
  await supabase.auth.updateUser({
    data: {
      full_name: `${credential.fullName.givenName} ${credential.fullName.familyName}`,
      given_name: credential.fullName.givenName,
      family_name: credential.fullName.familyName,
    },
  })
}
```

If a user revokes and re-authorizes, Apple provides the full name again.

## OAuth flow for web

```ts
supabase.auth.signInWithOAuth({
  provider: 'apple',
})
```

Takes user to Apple's consent screen; redirects back with access + refresh tokens.

The OAuth flow does NOT expose user name. Options: use Sign in with Apple JS instead, collect in onboarding, or use a profiles table.

PKCE (SSR):

```js
await supabase.auth.signInWithOAuth({
  provider,
  options: { redirectTo: `http://example.com/auth/callback` },
})
```

### Next.js callback route

```ts
// app/auth/callback/route.ts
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

### Configuration: Web OAuth

Required info:

1. **Team ID** — 10-char alphanumeric, upper-right of Apple Developer Console
2. **Register email sources** for "Sign in with Apple for Email Communication" (enables relay emails when users hide their email)
3. **App ID** — uniquely identifies the app, reverse-domain (e.g. `com.example.app`). Configure Sign in with Apple in Capabilities. Leave Server-to-Server notification endpoints blank.
4. **Services ID** — uniquely identifies web services (e.g. `com.example.app.web`)
5. Configure Website URLs for Services ID:
   - Web domain: `<project-id>.supabase.co`
   - Redirect URL: `https://<project-id>.supabase.co/auth/v1/callback`
6. Create signing **Key** in Keys section. Use this + Team ID + Services ID + Key ID to generate a secret key. Store `AuthKey_XXXXXXXXXX.p8` securely.
7. Register the secret in the Apple provider page in Supabase Dashboard.

### Management API

```bash
export SUPABASE_ACCESS_TOKEN="your-access-token"
export PROJECT_REF="your-project-ref"

curl -X PATCH "https://api.supabase.com/v1/projects/$PROJECT_REF/config/auth" \
  -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "external_apple_enabled": true,
    "external_apple_client_id": "your-services-id",
    "external_apple_secret": "your-generated-secret-key"
  }'
```

Supabase provides a browser-side tool to generate the Apple client secret. Doesn't work in Safari — use Firefox or Chromium.

## Sign in with Apple JS (classic websites)

```ts
async function signIn() {
  const nonce = crypto.randomUUID()
  const data = await AppleID.auth.signIn()
  const { data: authData, error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: data.id_token,
    nonce: nonce,
  })

  if (data.user && data.user.name) {
    const fullName = [data.user.name.firstName, data.user.name.middleName, data.user.name.lastName]
      .filter(Boolean).join(' ')
    await supabase.auth.updateUser({
      data: {
        full_name: fullName,
        given_name: data.user.name.firstName,
        family_name: data.user.name.lastName,
      }
    })
  }
}
```

Event-driven variant with `usePopup: true`:

```ts
const nonce = crypto.randomUUID()

AppleID.auth.init({
  clientId: 'your-services-id',
  scope: 'name email',
  redirectURI: 'https://your-domain.com/auth/callback',
  usePopup: true,
  nonce: nonce,
})

document.addEventListener('AppleIDSignInOnSuccess', async (event) => {
  const { data: authData, error } = await supabase.auth.signInWithIdToken({
    provider: 'apple',
    token: event.detail.authorization.id_token,
    nonce: nonce,
  })
  // ... updateUser with name if present
})
```

Request scope `name email` on init.

### Configuration: Apple JS

1. App ID (same as OAuth)
2. Services ID (uniquely identifies website — use as clientId)
3. Website URLs for Services ID — redirect URL must point at your website
4. Register Services ID in Supabase Dashboard under _Client IDs_

If using Apple JS only, OAuth settings are NOT needed.

## Native Sign in with Apple in Expo

```tsx
// components/Auth.native.tsx
import { Platform } from 'react-native'
import * as AppleAuthentication from 'expo-apple-authentication'
import { supabase } from 'app/utils/supabase'

export function Auth() {
  if (Platform.OS === 'ios') {
    return (
      // ... AppleAuthentication.AppleAuthenticationButton
      // scopes: [FULL_NAME, EMAIL]
      // on success: supabase.auth.signInWithIdToken({ provider: 'apple', token: credential.identityToken })
      // if credential.fullName: updateUser with name
    )
  }
  // Non-iOS: fall back to signInWithOAuth({ provider: 'apple', options: { redirectTo: 'your-app-scheme://auth/callback' } })
}
```

- Sign in with Apple is not natively available on Android
- Configure deep linking for callback
- OAuth config (Services ID, etc.) required for non-iOS

### Configuration: Expo native

With Expo Go, App ID = `host.exp.Exponent` — add to **Client IDs** in Dashboard.
Development builds with custom `bundleIdentifier` (e.g. `com.example.app`, `.dev`, `.preview`) — add ALL variants.

1. App ID with Sign in with Apple capability
2. Register all relevant App IDs under _Client IDs_ in Dashboard

## Native Sign in with Apple in Flutter (iOS/macOS)

Uses `sign_in_with_apple` package:

```dart
import 'package:sign_in_with_apple/sign_in_with_apple.dart';
import 'package:supabase_flutter/supabase_flutter.dart';
import 'package:crypto/crypto.dart';

Future signInWithApple() async {
  final rawNonce = supabase.auth.generateRawNonce();
  final hashedNonce = sha256.convert(utf8.encode(rawNonce)).toString();

  final credential = await SignInWithApple.getAppleIDCredential(
    scopes: [
      AppleIDAuthorizationScopes.email,
      AppleIDAuthorizationScopes.fullName,
    ],
    nonce: hashedNonce,
  );

  final idToken = credential.identityToken;
  if (idToken == null) throw const AuthException('No ID Token');

  final authResponse = await supabase.auth.signInWithIdToken(
    provider: OAuthProvider.apple,
    idToken: idToken,
    nonce: rawNonce,
  );

  // Save full name on first sign-in
  if (credential.givenName != null || credential.familyName != null) {
    await supabase.auth.updateUser(
      UserAttributes(data: {
        'full_name': '${credential.givenName ?? ''} ${credential.familyName ?? ''}'.trim(),
        'given_name': credential.givenName,
        'family_name': credential.familyName,
      }),
    );
  }

  return authResponse;
}
```

## Non-Apple platforms (Android, Web, Windows, Linux)

Use `signInWithOAuth(OAuthProvider.apple, ...)`. This opens a browser.

```dart
await supabase.auth.signInWithOAuth(
  OAuthProvider.apple,
  redirectTo: kIsWeb ? null : 'my.scheme://my-host',
  authScreenLaunchMode:
      kIsWeb ? LaunchMode.platformDefault : LaunchMode.externalApplication,
);
```

Do NOT follow the sign_in_with_apple package's Android/Web setup docs for Supabase — those don't apply.

## Native Sign in with Apple in Swift

```swift
import AuthenticationServices
import Supabase

SignInWithAppleButton { request in
  request.requestedScopes = [.email, .fullName]
} onCompletion: { result in
  Task {
    guard let credential = try result.get().credential as? ASAuthorizationAppleIDCredential else { return }
    guard let idToken = credential.identityToken.flatMap({ String(data: $0, encoding: .utf8) }) else { return }

    try await client.auth.signInWithIdToken(
      credentials: .init(provider: .apple, idToken: idToken)
    )

    if let fullName = credential.fullName {
      // build full name string from givenName/middleName/familyName
      try await client.auth.update(user: UserAttributes(data: [
        "full_name": .string(/* fullName */),
        "given_name": .string(fullName.givenName ?? ""),
        "family_name": .string(fullName.familyName ?? ""),
      ]))
    }
  }
}
```

## Native Sign in with Apple in Kotlin (Compose Multiplatform)

Uses `compose-auth`:

```kotlin
val supabaseClient = createSupabaseClient(supabaseUrl = "...", supabaseKey = "...") {
  install(GoTrue)
  install(ComposeAuth) {
    appleNativeLogin()
  }
}
```

```kotlin
val authState = supabaseClient.composeAuth.rememberSignInWithApple(
  onResult = { result ->
    when(result) {
      is NativeSignInResult.Success -> {
        // handle fullName (first sign-in only, iOS only)
      }
      else -> { /* handle other states */ }
    }
  }
)
```

### Kotlin config

**For iOS:** App ID with Sign in with Apple capability; register all App IDs in Supabase Dashboard under _Client IDs_.

**For non-iOS (Android/Desktop/Web):** configure Web OAuth (Team ID, email sources, Services ID, signing key + secret).

Dependencies:

```kotlin
dependencies {
    implementation("io.github.jan-tennert.supabase:gotrue-kt:VERSION")
    implementation("io.github.jan-tennert.supabase:compose-auth:VERSION")
    implementation("io.github.jan-tennert.supabase:compose-auth-ui:VERSION")
}
```

Minimums: Kotlin 1.9.0+, Compose Multiplatform 1.5.0+.
