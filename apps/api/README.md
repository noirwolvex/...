# Social Platform API

NestJS API for the Bahrain-first social platform. It implements direct account creation, sign-in, refresh-token rotation/reuse detection, immediate session revocation, protected account access, and profile onboarding/editing.

## Requirements

- Node.js 22.23.2.
- PostgreSQL 15+.

SMTP is not required for the current registration or sign-in flow. Email ownership verification is postponed.

## Local setup

From the repository root:

1. Start PostgreSQL:

       docker compose up -d postgres

2. Create the API environment file:

       copy apps\api\.env.example apps\api\.env

   Set DATABASE_URL and replace JWT_ACCESS_SECRET with a random secret of at least 32 characters. SMTP values and a dedicated verification-code pepper are not required right now.

   Generate a secret in Windows CMD with Node:

       node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"

   Never commit the generated value.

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
| POST | /register | Create an account and return a signed-in session immediately |
| POST | /login | Sign in using the registered email and password |
| POST | /refresh | Rotate a refresh token; detect reuse and revoke the session |
| POST | /logout | Revoke the supplied session and its access tokens |

Registration accepts email, displayName, password, and acceptedTerms=true. The email is normalized to lowercase and validated for syntax, but ownership is not checked and no verification message is sent. A newly created account receives access and refresh tokens in the same response. The mobile app then loads the account and moves directly to profile setup.

A duplicate email cannot create a second account or replace the existing password. The user should sign in with the existing credentials instead. Unknown users and incorrect passwords receive the same generic login error.

Email verification and resend routes are intentionally not exposed while that feature is postponed. The existing email-related database structures and service code are retained for a later phase.

## Session security

- Passwords are hashed with Argon2id.
- Account creation validates the email format, display name, password length, and terms consent.
- Access tokens expire after 15 minutes and include a session ID. Protected endpoints verify both the JWT and the active session row.
- Refresh tokens are random 256-bit values. PostgreSQL stores only SHA-256 hashes.
- Each refresh rotates the token and records the consumed hash. Reuse revokes the session.
- Logout deletes the server-side session, immediately invalidating associated access tokens.
- The mobile app uses Expo SecureStore for refresh-token persistence and keeps access tokens in memory.
- The mobile client rejects non-HTTPS API URLs in production builds.
- Route-level rate limits apply to login and registration.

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
- 003_registration_challenges.sql: retained for the future email-verification phase; not used by direct registration.
- 004_refresh_token_reuse.sql: consumed refresh-token hashes used to detect replay and revoke sessions.

Migrations are idempotent for repeat local or CI execution.

## Validation

The API CI workflow applies migrations twice, runs npm audit, type-checks and builds the API, then runs PostgreSQL-backed smoke tests. The tests cover direct registration without SMTP or email verification, password hashing, immediate account access and login, duplicate-email protection, profile setup and username uniqueness, refresh rotation, and logout.

CI uses a temporary PostgreSQL database. Real-device operation and production deployment still need separate verification.

## Important launch note

Until email ownership verification is re-enabled, a person can register using an email address they do not own. Do not treat the email as verified or use it for password recovery or identity claims. Before public production launch, add email verification and password recovery, then test real SMTP delivery.

Password reset, account deletion, multi-factor authentication, device/session management UI, shared rate-limit storage, deployment behind HTTPS, and production privacy/legal policies remain separate milestones.
