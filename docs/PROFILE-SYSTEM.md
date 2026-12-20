# Profile system

## Onboarding flow

1. A new account verifies its email address.
2. The API creates the authenticated session.
3. The mobile app loads `GET /v1/users/me`.
4. When `profile` is null or `onboardingCompleted` is false, the app shows profile setup instead of the home screen.
5. Saving the profile calls `PUT /v1/users/me/profile`. The API stores the profile and marks onboarding complete.
6. Returning users load the existing profile and proceed directly to the home screen. They can open the same form later to edit their information.

## Profile fields

- `username`: 3–24 ASCII letters, digits, or underscores; normalized to lowercase and unique case-insensitively.
- `displayName`: 2–40 characters.
- `bio`: up to 160 characters.
- `countryCode`: two-letter code, initially offering the six GCC countries in the mobile UI.
- `city`: up to 64 characters.
- `preferredLanguage`: `ar` or `en`.
- `accountVisibility`: `public` or `private`.

## Access control

The `users/me` routes require a signed JWT in the Authorization header. The guard verifies HS256 signature, issuer, audience, subject, issued-at and expiry claims. The user ID always comes from the verified token subject; clients cannot choose another user's ID.

## Privacy behavior

The selected public/private preference is persisted. Public profile discovery, follower approvals, and feed-level enforcement have not been built yet. Do not treat this preference alone as a complete private-account feature until those social graph/feed rules are implemented.

## Avatar

The mobile setup form uses a visual placeholder only. Upload, image validation, moderation, storage policies, and avatar URL management are a separate media-storage milestone.
