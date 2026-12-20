# Authentication and launch flow

## Product behavior

1. Every cold app launch starts with the cinematic intro.
2. The app restores the existing session while the intro is playing.
3. A valid session proceeds directly to the signed-in area. The sign-in screen is not shown again.
4. A first-time visitor proceeds to sign-in and can switch to account creation.
5. A refresh token rejected by the API (HTTP 401 or 403) is removed and the visitor is asked to sign in again.
6. A network/server failure does not delete the saved refresh token. The app offers retry instead of incorrectly asking the user to log in again.
7. Sign-out revokes the server session where possible and then removes the local refresh token.

## Mobile token storage

- Only the rotating refresh token is persisted on the device.
- The short-lived access token is kept in React memory only and is not written to disk.
- The refresh token is stored with expo-secure-store, backed by iOS Keychain and Android Keystore.
- Never store passwords, raw credentials, or long-lived access tokens in AsyncStorage or plain files.

## Backend contract

Set EXPO_PUBLIC_API_URL to the HTTPS origin of the authentication API.

### POST /v1/auth/register

Request:
- displayName: string
- email: string
- password: string
- acceptedTerms: true

### POST /v1/auth/login

Request:
- email: string
- password: string

### POST /v1/auth/refresh

Request:
- refreshToken: string

### POST /v1/auth/logout

Request:
- refreshToken: string

### Successful response

Register, login, and refresh must return:
- accessToken: short-lived bearer token (at least 16 characters)
- refreshToken: rotated refresh token (at least 16 characters)
- user: object containing id, displayName, email, and optional avatarUrl

Refresh tokens should rotate on every successful refresh and the previous token should be invalidated server-side. Logout should revoke the current refresh-token family. Passwords must be hashed server-side with a modern password-hashing algorithm; they must never be logged.

## Not yet production-connected

The mobile UI and client contract are in place, but no authentication server or user database is included in this first milestone. Until the API is deployed and EXPO_PUBLIC_API_URL is configured, account submission intentionally returns a clear setup error rather than creating a fake local account.

## Before store submission

- Finalize the public product name and app identifiers.
- Publish privacy policy, terms, account deletion, and support contact details.
- Add email/phone verification, password reset, abuse prevention, rate limiting, and audit logging.
- Test refresh rotation, expired sessions, revoked sessions, offline startup, and multi-device sign-out.
- Complete Apple and Google store privacy declarations and review requirements.