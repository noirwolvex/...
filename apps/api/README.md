# Social Platform API

NestJS API for the Bahrain-first social platform. It currently implements account registration, email verification, sign-in, refresh-token rotation, sign-out, protected account access, and profile onboarding/editing.

## Requirements

- Node.js 22.23.2.
- PostgreSQL 15+.
- SMTP credentials for delivering verification codes.

## Local setup

From the repository root:

1. Start PostgreSQL:

   ```cmd
   docker compose up -d postgres
   ```

2. Create the API environment file:

   ```cmd
   copy apps\api\.env.example apps\api\.env
   ```

   Keep the local database URL on port 5433. Replace both secret placeholders with independent random values. Configure SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM.

   Generate a secret in Windows CMD with Node:

   ```cmd
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

   Run it twice: once for JWT_ACCESS_SECRET and once for VERIFICATION_CODE_PEPPER. Never commit these values.

3. Install API packages:

   ```cmd
   cd apps\api
   npm install
   ```

4. Apply every numbered SQL migration:

   ```cmd
   npm run migrate
   ```

5. Start the API:

   ```cmd
   npm run start:dev
   ```

The API listens on port 4000 by default. Health check: `GET http://localhost:4000/v1/health`.

## Docker setup

After configuring `apps/api/.env`, run from the repository root:

```cmd
docker compose up --build -d
```

The API container waits for PostgreSQL, applies every numbered migration, and starts the service.

## Authentication routes

All routes are under `/v1/auth`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | Create an unverified account and email a six-digit code |
| POST | `/verify-email` | Verify the code and create the first session |
| POST | `/resend-verification` | Send a fresh code |
| POST | `/login` | Sign in a verified account |
| POST | `/refresh` | Rotate the refresh token |
| POST | `/logout` | Revoke the supplied refresh token |

## Profile routes

All routes require `Authorization: Bearer <accessToken>`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/v1/users/me` | Read the signed-in user's account and profile |
| PUT | `/v1/users/me/profile` | Create or update the signed-in user's profile |

### Save profile request

```json
{
  "username": "example_user",
  "displayName": "Example User",
  "bio": "A short introduction.",
  "countryCode": "BH",
  "city": "Muharraq",
  "preferredLanguage": "ar",
  "accountVisibility": "public"
}
```

Username values are stored in lowercase and must contain 3–24 ASCII letters, digits, or underscores. A case-insensitive unique index prevents duplicate usernames. The API validates the country code, language, and visibility values and trims user-entered display text.

### Current account response

```json
{
  "user": {
    "id": "<uuid>",
    "displayName": "Example User",
    "email": "person@example.com"
  },
  "profile": {
    "username": "example_user",
    "bio": "A short introduction.",
    "avatarUrl": null,
    "countryCode": "BH",
    "city": "Muharraq",
    "preferredLanguage": "ar",
    "accountVisibility": "public",
    "onboardingCompleted": true
  }
}
```

A newly verified user receives `profile: null` until onboarding is completed. The mobile app routes the user to profile setup before showing the signed-in home screen.

## Database migrations

Migration files live in `database/migrations`. The migration runner applies all numbered SQL files in ascending order and each file is wrapped in its own transaction.

- `001_auth.sql`: users, authentication sessions, and email verification codes.
- `002_user_profiles.sql`: unique usernames and user profile/preferences.

Both migrations are idempotent for repeat local or CI execution.

## Security implemented

- Argon2id password hashing.
- Short-lived 15-minute HS256 access tokens.
- JWT signature, issuer, audience, algorithm, expiry, subject and required-claim checks on profile routes.
- Random 256-bit refresh tokens; only SHA-256 hashes are stored.
- Refresh-token rotation on each successful refresh.
- Email verification codes stored as HMAC digests, with a 15-minute expiry and five-attempt limit.
- Parameterized SQL and transactional profile writes.
- Strict DTO validation, Helmet, CORS allow-list, and authentication route rate limiting.
- No credentials or production secrets are committed.

## Scope and remaining work

- Profile image upload is not connected yet. The UI includes a designed avatar placeholder.
- Public profile lookup, follow requests, and enforcement of private-profile visibility in feeds are not implemented yet; the visibility preference is saved for the upcoming social graph/feed layer.
- Password reset, multi-factor authentication, account deletion, session/device management, audit events, and a shared Redis rate-limit store remain to be implemented before public launch.
- Deploy behind HTTPS and a correctly configured trusted proxy.
- Configure mobile `EXPO_PUBLIC_API_URL` to the public HTTPS API address.
