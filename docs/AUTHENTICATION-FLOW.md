# Authentication and launch flow

## Registration

1. The app collects the display name, email, password, password confirmation, and terms consent.
2. The app sends the normalized email, display name, password, and terms consent to POST /v1/auth/register.
3. The API validates the email format and account fields, hashes the password with Argon2id, and creates the account.
4. The API issues an access token and refresh token immediately. No email is sent, and the user does not enter a verification code.
5. The app saves the refresh token using expo-secure-store, loads the current account, and takes a new user to profile setup.

The email address is stored in lowercase. It must have a valid email format, but the API does not check mailbox ownership in this development phase. A duplicate email cannot create another account or overwrite the existing credentials.

## Sign-in and session lifecycle

- Sign-in requires an existing account and its correct password. Email verification is not required.
- Passwords are verified using Argon2id.
- Missing users and incorrect passwords receive the same sign-in error.
- Access tokens are short-lived (15 minutes) and include a server-side session identifier (sid).
- The refresh token is a random 256-bit value. Only its SHA-256 hash is stored in PostgreSQL.
- Every successful refresh rotates the refresh token and records the consumed token hash.
- Reuse of a consumed refresh token revokes the associated server-side session.
- Protected endpoints validate the JWT and confirm that its session is still active in PostgreSQL.
- Sign-out removes the server-side session. This immediately invalidates both refresh and access tokens tied to that session.
- The app persists only the refresh token using expo-secure-store; access tokens remain in memory.
- If the API is unavailable during session restoration, the app keeps the stored refresh token and offers retry. It only clears the local token after an explicit invalid or expired-session response.

## API endpoints

POST /v1/auth/register
- Request: email, displayName, password, acceptedTerms=true
- Response: accessToken, refreshToken, and user.
- Creates the account and returns a signed-in session immediately. No mailbox verification is required.

POST /v1/auth/login
- Request: email, password
- Returns a session for an existing account when the password is correct.

POST /v1/auth/refresh
- Request: refreshToken
- Rotates the refresh token and returns a new session.

POST /v1/auth/logout
- Request: refreshToken
- Revokes the server-side session immediately.

Email verification and resend endpoints are not exposed while that feature is postponed. The previous email verification database tables and implementation files remain available for a later phase, but they are not part of the active sign-up flow.

## Security controls

- Argon2id password hashing.
- Email normalization and syntax validation.
- Duplicate-email protection; a repeated registration cannot replace account credentials.
- Strict DTO validation, parameterized SQL, Helmet, and CORS allow-list.
- Short-lived HS256 access tokens with issuer, audience, subject, issued-at, expiry, and session ID claims.
- Server-side access-token session checks for immediate logout and session revocation.
- 256-bit rotating refresh tokens; only token hashes are stored.
- Refresh-token reuse detection and session revocation.
- The mobile client requires HTTPS API URLs in production builds.
- Route-level login and registration limits.

The default rate-limit store is in-memory. A multi-instance production deployment must configure a shared store such as Redis so limits apply consistently across all API replicas.

## Important launch limitation

Until email ownership verification is re-enabled, anyone can register using an email address they do not own. The app must not display that address as verified or rely on it for password recovery or identity claims. Add and test email verification before public production launch.

## Remaining production requirements

- Re-enable email verification and test real SMTP delivery.
- Deploy the API behind HTTPS and configure the exact CORS origins and trusted proxy settings.
- Add password reset, account deletion, multi-factor authentication, and a user-facing device/session management screen.
- Add shared rate-limit storage and operational alerting.
- Complete real-device tests on Android and iOS, including app termination during refresh and offline startup.
- Publish privacy policy, terms, support contact details, and store declarations before public release.
