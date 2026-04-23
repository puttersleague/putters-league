---
source: https://supabase.com/docs/guides/auth/social-login/auth-google
fetched: 2026-04-18
purpose: Google OAuth setup (web, iOS, Android, Chrome extension) + Next.js callback route
---

# Login with Google

Use Sign in with Google on the web, in native apps or with Chrome extensions.

Supabase Auth supports Sign in with Google for the web, native applications (Android, macOS, iOS), and Chrome extensions.

Two ways to use it:

- Application code for web, native apps, Chrome extensions
- Google's pre-built solutions (personalized sign-in buttons, One Tap, automatic sign-in)

## Prerequisites

- Prepare a Google Cloud project
- In the Google Auth Platform console, configure:
  - **Audience** (which Google users can sign in)
  - **Data Access (Scopes)** (what the app can access)
  - **Branding** and **Verification** (logo + name on consent screen — may take a few business days)

### Required scopes

- `openid` (add manually)
- `.../auth/userinfo.email` (default)
- `.../auth/userinfo.profile` (default)

More scopes (sensitive/restricted list) may trigger verification.

### Consent-screen branding

Recommended: set up a custom domain and verify brand. Users otherwise see `<project-id>.supabase.co` which looks like phishing.

Good approach: `auth.example.com` or `api.example.com` if app is hosted on `example.com`.

## Project setup (common)

In the Google Auth Platform console > Clients, obtain a Client ID and Client Secret.

### Web Application

1. New OAuth client ID → **Web application**
2. **Authorized JavaScript origins** — your app URL (e.g. `https://example.com`); for local dev add `http://localhost:<port>`
3. **Authorized redirect URIs** — Supabase callback URL (from Google provider page in Supabase Dashboard). Local dev: `http://127.0.0.1:54321/auth/v1/callback`
4. Save Client ID + Client Secret → register in Supabase Dashboard

### Android

1. New OAuth client ID → **Android** (provide SHA-1 fingerprint)
2. Register Client ID in Supabase Dashboard (add both dev + prod SHA-1 fingerprints)

### iOS

1. New OAuth client ID → **iOS** (Bundle ID, App Store ID, Team ID)
2. Register Client ID; enable **Skip nonce check**
3. Add `CFBundleURLTypes` to `Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleTypeRole</key>
    <string>Editor</string>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>com.googleusercontent.apps.861823949799-vc35cprkp249096uujjn0vvnmcvjppkn</string>
    </array>
  </dict>
</array>
```

### Desktop Flutter

Configure as if it were a Web application.

### Native iOS (Swift)

Uses `GoogleSignIn-iOS`:

```swift
import GoogleSignIn

class GoogleSignInViewController: UIViewController {
  func googleSignIn() async throws {
    let result = try await GIDSignIn.sharedInstance.signIn(withPresenting: self)
    guard let idToken = result.user.idToken?.tokenString else { return }
    let accessToken = result.user.accessToken.tokenString

    try await supabase.auth.signInWithIdToken(
      credentials: OpenIDConnectCredentials(
        provider: .google,
        idToken: idToken,
        accessToken: accessToken
      )
    )
  }
}
```

Add web client ID and iOS client ID in the Supabase Dashboard's Google provider under _Client IDs_, comma-separated. Enable **Skip nonce check**.

### Kotlin Multiplatform

Same web/iOS flow; add relevant Client IDs to the Supabase Dashboard.

### Chrome Extension

New OAuth client ID → **Chrome Extension** (Extension Item ID). Register in Dashboard under _Client IDs_.

## Local development config

`.env`:

```env
SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET="<client-secret>"
```

`supabase/config.toml`:

```toml
[auth.external.google]
enabled = true
client_id = "<client-id>"
secret = "env(SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET)"
skip_nonce_check = false
```

Multiple client IDs: concatenate with commas, web's client ID first.

## Management API configuration

```json
{
  "external_google_enabled": true,
  "external_google_client_id": "your-google-client-id",
  "external_google_secret": "your-google-client-secret"
}
```

## Signing users in

### Application code

Implicit flow:

```js
supabase.auth.signInWithOAuth({
  provider: 'google',
})
```

PKCE flow (SSR):

```js
await supabase.auth.signInWithOAuth({
  provider,
  options: {
    redirectTo: `http://example.com/auth/callback`,
  },
})
```

On the server:

```js
const { data, error } = await supabase.auth.signInWithOAuth({
  provider,
  options: { redirectTo: 'http://example.com/auth/callback' },
})
if (data.url) {
  redirect(data.url)
}
```

### Next.js callback route (`app/auth/callback/route.ts`)

```ts
import { NextResponse } from 'next/server'
import { createClient } from '@/utils/supabase/server'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  let next = searchParams.get('next') ?? '/'
  if (!next.startsWith('/')) {
    next = '/'
  }

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      const forwardedHost = request.headers.get('x-forwarded-host')
      const isLocalEnv = process.env.NODE_ENV === 'development'
      if (isLocalEnv) {
        return NextResponse.redirect(`${origin}${next}`)
      } else if (forwardedHost) {
        return NextResponse.redirect(`https://${forwardedHost}${next}`)
      } else {
        return NextResponse.redirect(`${origin}${next}`)
      }
    }
  }

  return NextResponse.redirect(`${origin}/auth/auth-code-error`)
}
```

(SvelteKit / Astro / Remix / Express callback-route variants omitted for brevity — see source URL if needed.)

### Saving Google provider tokens

To get a `provider_refresh_token`, request offline access + consent prompt:

```js
const { data, error } = await supabase.auth.signInWithOAuth({
  provider: 'google',
  options: {
    queryParams: {
      access_type: 'offline',
      prompt: 'consent',
    },
  },
})
```

### Google Pre-Built Solutions (One Tap, Sign In With Google button)

Load Google's client:

```html
<script src="https://accounts.google.com/gsi/client" async></script>
```

Use the HTML Code Generator to create a button. Swap to JavaScript callback and set `data-use_fedcm_for_prompt="true"` for Chrome third-party-cookie compatibility.

Example:

```html
<div
  id="g_id_onload"
  data-client_id="YOUR_GOOGLE_CLIENT_ID"
  data-context="signin"
  data-ux_mode="popup"
  data-callback="handleSignInWithGoogle"
  data-nonce=""
  data-auto_select="true"
  data-itp_support="true"
  data-use_fedcm_for_prompt="true"
></div>
<div class="g_id_signin" data-type="standard"></div>
```

Callback:

```ts
async function handleSignInWithGoogle(response) {
  const { data, error } = await supabase.auth.signInWithIdToken({
    provider: 'google',
    token: response.credential,
  })
}
```

Nonce (optional but recommended):

```js
const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
const encoder = new TextEncoder()
const encodedNonce = encoder.encode(nonce)
crypto.subtle.digest('SHA-256', encodedNonce).then((hashBuffer) => {
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashedNonce = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
})
// hashedNonce → Google; nonce → signInWithIdToken
```

### One-Tap with Next.js (client component)

```tsx
'use client'

import type { accounts, CredentialResponse } from 'google-one-tap'
import { useRouter } from 'next/navigation'
import Script from 'next/script'
import { createClient } from '@/utils/supabase/client'

declare const google: { accounts: accounts }

const generateNonce = async (): Promise<string[]> => {
  const nonce = btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
  const encoder = new TextEncoder()
  const encodedNonce = encoder.encode(nonce)
  const hashBuffer = await crypto.subtle.digest('SHA-256', encodedNonce)
  const hashArray = Array.from(new Uint8Array(hashBuffer))
  const hashedNonce = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('')
  return [nonce, hashedNonce]
}

const OneTapComponent = () => {
  const supabase = createClient()
  const router = useRouter()

  const initializeGoogleOneTap = async () => {
    const [nonce, hashedNonce] = await generateNonce()
    const { data: { claims }, error } = await supabase.auth.getClaims()
    if (claims) { router.push('/'); return }

    google.accounts.id.initialize({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      callback: async (response: CredentialResponse) => {
        const { data, error } = await supabase.auth.signInWithIdToken({
          provider: 'google',
          token: response.credential,
          nonce,
        })
        if (error) throw error
        router.push('/')
      },
      nonce: hashedNonce,
      use_fedcm_for_prompt: true,
    })
    google.accounts.id.prompt()
  }

  return <Script src="https://accounts.google.com/gsi/client" onLoad={initializeGoogleOneTap} async />
}

export default OneTapComponent
```

## Native mobile implementation

### Android with Expo (`@react-native-google-signin/google-signin`)

```tsx
import {
  GoogleSignin,
  GoogleSigninButton,
  statusCodes,
} from '@react-native-google-signin/google-signin'
import { supabase } from '../utils/supabase'

export default function () {
  GoogleSignin.configure({
    webClientId: 'YOUR CLIENT ID FROM GOOGLE CONSOLE',
  })

  return (
    <GoogleSigninButton
      onPress={async () => {
        await GoogleSignin.hasPlayServices()
        const response = await GoogleSignin.signIn()
        if (isSuccessResponse(response)) {
          const { data, error } = await supabase.auth.signInWithIdToken({
            provider: 'google',
            token: response.data.idToken,
          })
        }
      }}
    />
  )
}
```

### Android native (Kotlin + Credential Manager)

```kotlin
implementation("androidx.credentials:credentials:<latest>")
implementation("com.google.android.libraries.identity.googleid:googleid:<latest>")
implementation("androidx.credentials:credentials-play-services-auth:<latest>")
```

ProGuard:

```proguard
-if class androidx.credentials.CredentialManager
-keep class androidx.credentials.playservices.** {
  *;
}
```

```kotlin
val rawNonce = UUID.randomUUID().toString()
val bytes = rawNonce.toByteArray()
val md = MessageDigest.getInstance("SHA-256")
val hashedNonce = md.digest(bytes).fold("") { str, it -> str + "%02x".format(it) }

val googleIdOption: GetGoogleIdOption = GetGoogleIdOption.Builder()
    .setFilterByAuthorizedAccounts(false)
    .setServerClientId("WEB_GOOGLE_CLIENT_ID")
    .setNonce(hashedNonce)
    .build()

val request = GetCredentialRequest.Builder().addCredentialOption(googleIdOption).build()
val result = credentialManager.getCredential(request = request, context = context)
val googleIdToken = GoogleIdTokenCredential.createFrom(result.credential.data).idToken

supabase.auth.signInWith(IDToken) {
    idToken = googleIdToken
    provider = Google
    nonce = rawNonce
}
```

### Kotlin Multiplatform (Compose Auth plugin)

- Android: Credential Manager
- iOS: `GoogleSignIn-iOS`
- Other: normal OAuth via `supabase.auth.signInWith(Google)`

Create OAuth creds for both Web + Android. Use the Web Client ID for `googleNativeLogin()`.

### Flutter

Use `google_sign_in` on iOS/Android; `signInWithOAuth(OAuthProvider.google, ...)` for Web/macOS/Windows/Linux.

### Chrome Extensions

Manifest:

```json
{
  "permissions": ["identity"],
  "oauth2": {
    "client_id": "<client ID>",
    "scopes": ["openid", "email", "profile"]
  }
}
```

Flow:

```ts
const manifest = chrome.runtime.getManifest()
const url = new URL('https://accounts.google.com/o/oauth2/auth')
url.searchParams.set('client_id', manifest.oauth2.client_id)
url.searchParams.set('response_type', 'id_token')
url.searchParams.set('access_type', 'offline')
url.searchParams.set('redirect_uri', `https://${chrome.runtime.id}.chromiumapp.org`)
url.searchParams.set('scope', manifest.oauth2.scopes.join(' '))

chrome.identity.launchWebAuthFlow(
  { url: url.href, interactive: true },
  async (redirectedTo) => {
    const params = new URLSearchParams(new URL(redirectedTo).hash)
    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: 'google',
      token: params.get('id_token'),
    })
  }
)
```
