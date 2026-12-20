# Social Platform — temporary project title

A Bahrain-first social platform planned for the GCC, with a mobile-first native app and a shared backend for future web experiences.

## Current foundation

- React Native + Expo SDK 58 + TypeScript.
- Cinematic intro on each cold app launch, with a skip control.
- Arabic-first sign-in and account creation screens.
- Secure refresh-token persistence on iOS and Android.
- Existing sessions are restored automatically; returning users do not see the login form again.
- Temporary network failures keep the refresh token and show a retry screen.
- Authentication API contract documented before a production backend is connected.

## Run locally

Requirements: Node.js 22.13 or newer and npm.

1. Install dependencies with npm install.
2. Copy .env.example to .env and set EXPO_PUBLIC_API_URL when the authentication API is available.
3. Run npm start.
4. Open the project on an Android or iOS device using a compatible Expo client or development build.

Useful commands:
- npm run android
- npm run ios
- npm run typecheck

## Authentication status

The app screens and API client are implemented, but the authentication backend is not part of this milestone. Without EXPO_PUBLIC_API_URL, registration and login deliberately report that the account server is not connected. No fake local account is created.

See docs/AUTHENTICATION-FLOW.md for the required API endpoints, response format, session lifecycle, and production security checklist.

## Temporary identifiers

The repository title, display name, slug, URL scheme, and iOS/Android application identifiers are placeholders. Confirm the final brand and identifiers before the first public store release; changing app identifiers after publication requires a separate migration strategy.