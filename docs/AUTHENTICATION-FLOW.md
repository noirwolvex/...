# Authentication and launch flow

## Registration and email ownership

1. The app collects the proposed display name, email, password, confirmation, and terms consent.
2. The registration request sends only the normalized email address. The API creates a short-lived email challenge; it does not create a user row or persist the proposed password.
3. The app keeps the proposed display name and password in memory only while the verification screen is open.
4. The mailbox owner enters the six-digit code. The verification request sends the code together with the display name, password, and terms consent.
5. The API locks and validates the challenge, enforces its expiry and five-attempt limit, hashes the submitted password with Argon2id, and creates or safely upgrades the account in one database transaction.
6. A verified account receives a session. The app then loads the current account and profile.
7. A user who already has a verified account cannot replace its credentials through registration or email verification.

This ordering prevents a person who merely knows another person's email address from preselecting the password for that person's eventual account. The one-time code is never stored in plaintext; its HMAC digest is stored in PostgreSQL. Challenges expire after 15 minutes, and the database enforces a 60-second resend cooldown.

The older email_verification_codes flow remains supported only to safely upgrade pending accounts created before this change. The mailbox owner must submit a new password during that upgrade; the password attached to the old unverified account is replaced before the account is marked verified.

## Sign-in and session lifecycle

- Missing users, wrong passwords, and unverified accounts receive the same sign-in error to reduce account enumeration.
- Passwords are verified using Argon2id.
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
- Request: email
- Starts an email challenge. It does not accept display name, password, or terms fields. Strict DTO validation rejects unexpected properties. The response is intentionally generic and does not confirm whether the email already belongs to a verified account.

POST /v1/auth/verify-email
- Request: email, code, displayName, password, acceptedTerms=true
- Creates the account or safely upgrades a legacy unverified account only after the code is validated.

POST /v1/auth/resend-verification
- Request: email
- Resends only an existing pending challenge, subject to cooldown and rate limits. Responses do not reveal whether an account exists.

POST /v1/auth/login
- Request: email, password

POST /v1/auth/refresh
- Request: refreshToken

POST /v1/auth/logout
- Request: refreshToken

## Security controls

- Argon2id password hashing.
- HMAC-SHA-256 verification-code digests and constant-time comparison.
- Six-digit email challenges with a 15-minute expiry and five-attempt database limit.
- 60-second database-backed resend cooldown.
- Per-IP route limits for registration, verification, resend, and login, in addition to the auth-wide limit.
- Short-lived HS256 access tokens with issuer, audience, subject, issued-at, expiry, and session ID claims.
- Server-side access-token session checks for immediate logout and reuse revocation.
- 256-bit rotating refresh tokens; only token hashes are stored.
- Refresh-token reuse detection and session revocation.
- Parameterized SQL, strict DTO validation, Helmet, and CORS allow-list.
- HTTPS is required by the mobile API client in production builds.

The default rate-limit store is in-memory. A multi-instance production deployment must configure a shared store such as Redis so per-IP limits apply consistently across all API replicas.

## Remaining production requirements

- Configure and test real SMTP delivery.
- Deploy the API behind HTTPS and configure the exact CORS origins and trusted proxy settings.
- Add password reset, account deletion, multi-factor authentication, and a user-facing device/session management screen.
- Add shared rate-limit storage and operational alerting.
- Complete real-device tests on Android and iOS, including app termination during refresh, offline startup, email delivery, and recovery.
- Publish privacy policy, terms, support contact details, and store declarations before public release.
