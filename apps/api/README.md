# Social Platform API

NestJS API for the Bahrain-first social platform. This milestone implements account registration, email verification, sign-in, refresh-token rotation, sign-out, and database health checks.

## Requirements

- Node.js 22.12+ to run NestJS 12; Node.js 22.22.3+ is required by the Nest CLI generator line. Node 22.23.2 satisfies both.
- PostgreSQL 15+.
- SMTP credentials for delivering verification codes.

## Local setup

From the repository root:

1. Start PostgreSQL:

   ```bash
   docker compose up -d postgres
   ```

2. Create the API environment file:

   ```bash
   copy apps\api\.env.example apps\api\.env
   ```

   In `apps/api/.env`, keep the local database URL using port 5433 and replace both secret placeholders with independent random values. Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and SMTP_FROM to a real mail provider.

   Generate a secret in Windows CMD with Node:

   ```cmd
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

   Run it twice: once for JWT_ACCESS_SECRET and once for VERIFICATION_CODE_PEPPER. Never commit the resulting values.

3. Install API packages:

   ```cmd
   cd apps\api
   npm install
   ```

4. Apply the initial schema:

   ```cmd
   npm run migrate
   ```

5. Run the API in development mode:

   ```cmd
   npm run start:dev
   ```

The API listens on port 4000 by default. Health check: `GET http://localhost:4000/v1/health`.

## Docker setup

After creating and configuring `apps/api/.env`, run from the repository root:

```bash
docker compose up --build -d
```

The API container waits for PostgreSQL, applies the idempotent initial migration, and starts the service.

## Authentication endpoints

All routes are under `/v1/auth`.

| Method | Path | Purpose |
|---|---|---|
| POST | `/register` | Create an unverified account and email a six-digit code |
| POST | `/verify-email` | Verify the code and create the first session |
| POST | `/resend-verification` | Send a fresh code to an unverified account |
| POST | `/login` | Sign in a verified account |
| POST | `/refresh` | Rotate the refresh token and return a new access token |
| POST | `/logout` | Revoke the supplied refresh token |

### Register request

```json
{
  "displayName": "Example User",
  "email": "person@example.com",
  "password": "at-least-8-characters",
  "acceptedTerms": true
}
```

Registration returns HTTP 202 with `verificationRequired: true` and the normalized email address. The code expires after 15 minutes and is limited to five attempts.

### Verify email request

```json
{
  "email": "person@example.com",
  "code": "123456"
}
```

Successful verification returns `accessToken`, `refreshToken`, and `user`, matching the mobile client contract.

### Session response

```json
{
  "accessToken": "<short-lived JWT>",
  "refreshToken": "<rotating opaque token>",
  "user": {
    "id": "<uuid>",
    "displayName": "Example User",
    "email": "person@example.com"
  }
}
```

## Security implemented

- Argon2id password hashing.
- Short-lived 15-minute HS256 access tokens.
- Random 256-bit opaque refresh tokens; only SHA-256 hashes are stored in PostgreSQL.
- Refresh-token rotation on every successful refresh.
- Six-digit email verification codes stored as HMAC digests, with 15-minute expiry and five-attempt cap.
- Parameterized SQL queries and transactional verification/session rotation.
- Helmet security headers, strict DTO validation, CORS allow-list, and IP-based auth route rate limiting.
- No credentials or secrets are committed.

## Production items still required

- Replace the in-memory rate-limit store with a shared Redis-backed store before running multiple API replicas.
- Add email delivery provider monitoring, retry queue, and bounce handling.
- Add password reset, multi-factor authentication, account deletion, login notifications, device/session management, and audit events.
- Deploy behind HTTPS and a correctly configured trusted proxy.
- Add automated integration tests and security review before allowing public sign-ups.
- Configure mobile `EXPO_PUBLIC_API_URL` to the public HTTPS API address.
