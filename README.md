# Social Platform — temporary project title

A Bahrain-first social platform planned for the GCC, with a mobile-first native app and a shared backend for future web experiences.

## Repository layout

- Mobile app: React Native + Expo + TypeScript at the repository root.
- API: NestJS + PostgreSQL + TypeScript in apps/api.
- Database migrations: apps/api/database/migrations.
- Account contract and mobile API client: src/auth.

## Current foundation

- Cinematic launch intro.
- Arabic-first sign-in and account creation.
- Direct signup with any syntactically valid email address; email ownership verification is postponed.
- Argon2id password hashing and protected account APIs.
- Secure refresh-token persistence using expo-secure-store.
- Refresh rotation, replay detection, and server-side session revocation.
- New accounts receive a session immediately and proceed to profile setup.
- Returning users restore their session without being asked to sign in again.

## Local setup

Requirements: Node.js 22.23.2, npm, and Docker Desktop.

1. Run npm install from the repository root.
2. Copy .env.example to .env and set EXPO_PUBLIC_API_URL.
3. Configure apps/api/.env using apps/api/.env.example. SMTP is not required for the current account flow.
4. Run docker compose up --build -d from the repository root.
5. Run npm start from the repository root to start Expo.

For a physical phone, use the development computer's LAN IP address instead of localhost in EXPO_PUBLIC_API_URL during development. Production builds require HTTPS.

See apps/api/README.md for API setup, auth contracts, migrations, and test coverage. See docs/AUTHENTICATION-FLOW.md for the complete account lifecycle.

## Current scope

The mobile application currently covers launch, direct registration, sign-in, session restoration, and profile setup/editing. Email ownership verification is postponed. The social feed, posts, follows, private messaging, notifications, media uploads, and admin tools have not been started.

Because email ownership is not checked yet, email addresses must not be treated as verified identity or used for recovery. Email verification, password reset, account deletion, multi-factor authentication, shared rate-limit storage, production API hosting, Android/iOS device testing, and public legal policies remain required before public launch. The public product name and app identifiers are temporary.
