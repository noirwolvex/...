# Social Platform — temporary project title

A Bahrain-first social platform planned for the GCC, with a mobile-first native app and a shared backend for future web experiences.

## Repository layout

- Mobile app: React Native + Expo + TypeScript at the repository root.
- API: NestJS + PostgreSQL + TypeScript in `apps/api`.
- Database migration: `apps/api/database/migrations`.
- Shared authentication contract: the API endpoints documented in `apps/api/README.md`.

## Mobile app foundation

- Expo SDK 58 and React Native.
- Cinematic intro on each cold app launch, with a skip control.
- Arabic-first sign-in and account creation screens.
- Email verification before the first successful sign-in.
- Secure refresh-token persistence using expo-secure-store.
- Existing sessions are restored automatically; returning users do not see the login form again.
- Temporary network failures keep the refresh token and show a retry screen.

## API setup

Read [apps/api/README.md](apps/api/README.md) for local PostgreSQL, SMTP, migration, and API startup instructions.

## Mobile setup

Requirements: Node.js 22.13+ and npm.

1. Run `npm install` from the repository root.
2. Copy `.env.example` to `.env`.
3. Set `EXPO_PUBLIC_API_URL` to the API origin. For a physical phone, use the development computer's LAN IP address rather than localhost.
4. Run `npm start`.

## Important status

The app and API source have been added, and the local authentication flow is wired to the API contract. Actual sign-up requires PostgreSQL and valid SMTP settings. No credentials, secrets, or real user records are stored in this repository.

The public product name and iOS/Android identifiers are temporary and must be finalized before store submission.
