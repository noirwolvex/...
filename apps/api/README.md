# Social Platform API

NestJS API for the Bahrain-first social platform. It implements email-challenge registration, email verification, sign-in, refresh-token rotation/reuse detection, immediate session revocation, protected account access, and profile onboarding/editing.

## Requirements

- Node.js 22.23.2.
- PostgreSQL 15+.
- SMTP credentials for delivering verification codes.

## Local setup

From the repository root:

1. Start PostgreSQL:

       docker compose up -d postgres

2. Create the API environment file:

       copy apps\api\.env.example apps\api\.env

   Keep the local database URL on port 5433. Replace both secret placeholders with independent random values. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM.

   Generate a secret in Windows CMD with Node:

       node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"

   Run it twice: once for JWT_ACCESS_SECRET and once for VERIFICATION_CODE_PEPPER. Never commit these values.

3. Install API packages:

       cd apps\api
       npm install

4. Apply every numbered SQL migration:

       npm run migrate

5. Start the API:

       npm run start:dev

The API listens on port 4000 by default. Health check: GET http://localhost:4000/v1/health.

## Authentication routes

All routes are under /v1/auth.

| Method | Path | Purpose |
|---|---|---|
| POST | /register | Start an email challenge; does not create a user or save a password |
| POST | /verify-email | Verify the code and create the account using credentials submitted at verification |
| POST | /resend-verification | Resend an existing pending challenge after cooldown |
| POST | /login | Sign in a verified account |
| POST | /refresh | Rotate a refresh token; detect reuse and revoke the session |
| POST | /logout | Revoke the supplied session and its access tokens |

Registration intentionally accepts only an email address. The display name, password, and terms consent are submitted with the OTP during verification. The client keeps those proposed values in memory and does not persist them. An account is not created until the email challenge succeeds.

The response for registration and resend is deliberately generic to avoid disclosing whether an email belongs to an existing account. Login returns the same error for unknown users, incorrect passwords, and unverified accounts.

## Session security

- Passwords are hashed with Argon2id.
- OTPs are HMAC-SHA-256 digests, expire after 15 minutes, and allow at most five failed attempts.
- PostgreSQL enforces a 60-second email resend cooldown and a maximum of three verification emails per address per hour.
- Route-level per-IP limits are applied to login, registration, verification, and resend.
- Access tokens expire after 15 minutes and include a session ID. Protected endpoints verify both the JWT and the active session row.
- Refresh tokens are random 256-bit values. PostgreSQL stores only SHA-256 hashes.
- Each refresh rotates the token and records the consumed hash. Reuse revokes the session.
- Logout deletes the server-side session, immediately invalidating associated access tokens.
- The mobile app uses Expo SecureStore for refresh-token persistence and keeps access tokens in memory.
- The mobile client rejects non-HTTPS API URLs in production builds.

The per-IP limiter currently uses the default in-memory store. A production deployment with multiple API replicas must use a shared store such as Redis.

## Profile routes

All routes require Authorization: Bearer accessToken tied to an active session.

| Method | Path | Purpose |
|---|---|---|
| GET | /v1/users/me | Read the signed-in user's account and profile |
| PUT | /v1/users/me/profile | Create or update the signed-in user's profile |

## Database migrations

Migration files live in database/migrations and are applied in ascending order:

- 001_auth.sql: users, authentication sessions, and legacy email verification codes.
- 002_user_profiles.sql: unique usernames and user profile/preferences.
- 003_registration_challenges.sql: email challenges that do not create an account or store a password before mailbox verification.
- 004_refresh_token_reuse.sql: consumed refresh-token hashes used to detect replay and revoke sessions.

Migrations are idempotent for repeat local or CI execution.

## Validation

The API CI workflow applies migrations twice, runs npm audit, type-checks and builds the API, then runs the PostgreSQL-backed smoke tests. The smoke tests cover registration without premature user/password creation, successful email verification and account creation, Argon2id password persistence and successful login, generic failures for unknown users and incorrect passwords, OTP attempt limits and resend cooldown, safe recovery of legacy unverified accounts, protected profile access and username uniqueness, refresh rotation, refresh-token replay detection, and immediate logout revocation.

CI uses a temporary PostgreSQL database. SMTP delivery and real-device operation must still be verified with real test credentials and devices before release.

## Remaining production requirements

Password reset, account deletion, multi-factor authentication, device/session management UI, shared rate-limit storage, deployment behind HTTPS, real SMTP verification, and production privacy/legal policies remain separate milestones.
