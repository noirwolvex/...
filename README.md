# Social Platform — temporary project title

A Bahrain-first social platform planned for the GCC, with a mobile-first native app and a shared backend for future web experiences.

## Repository layout

- Mobile app: React Native + Expo + TypeScript at the repository root.
- API: NestJS + PostgreSQL + TypeScript in `apps/api`.
- Database migrations: `apps/api/database/migrations`.
- Account contract and mobile API client: `src/auth`.

## Mobile app foundation

- Cinematic intro on each cold app launch, with a skip control.
- Arabic-first sign-in and account creation.
- Email verification before first sign-in.
- Secure refresh-token persistence using expo-secure-store.
- Returning users restore their session without being asked to sign in again.
- New verified users complete profile setup before entering the home screen.
- Users can edit their display name, unique username, bio, country, city, language, and account visibility.

## API capabilities

- Registration and email verification.
- Sign-in, refresh-token rotation, and sign-out.
- Protected current-account and profile endpoints.
- PostgreSQL persistence for accounts, sessions, verification codes, and profiles.

See [apps/api/README.md](apps/api/README.md) for local setup and API details. See [docs/PROFILE-SYSTEM.md](docs/PROFILE-SYSTEM.md) for the onboarding/profile contract and current privacy scope.

## Run locally

Requirements: Node.js 22.23.2, npm, and Docker Desktop.

1. Run `npm install` from the repository root.
2. Copy `.env.example` to `.env` and set `EXPO_PUBLIC_API_URL`.
3. Configure `apps/api/.env` using `apps/api/.env.example`.
4. Run `docker compose up --build -d` from the repository root.
5. Run `npm start` from the repository root to start Expo.

For a physical phone, use the development computer's LAN IP address instead of `localhost` in `EXPO_PUBLIC_API_URL`.

## Important status

Source code and CI checks cover the mobile authentication/profile flow and the API/database schema. Actual sign-up still requires real SMTP credentials and a reachable API URL. The API has been smoke-tested against a temporary CI PostgreSQL database; production deployment and on-device testing remain separate tasks.

No credentials, secrets, or real user records are committed. The public product name and iOS/Android identifiers are temporary and must be finalized before store submission.
