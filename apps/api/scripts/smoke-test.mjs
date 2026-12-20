import pg from "pg";
import { SignJWT } from "jose";

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});

const apiBase = process.env.API_BASE_URL ?? "http://127.0.0.1:4000";
const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET ?? "");
const issuer = process.env.JWT_ISSUER ?? "social-platform-api";
const audience = process.env.JWT_AUDIENCE ?? "social-platform-clients";
const insertedUserIds = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function createTestUser(label) {
  const result = await pool.query(
    `INSERT INTO users (email, display_name, password_hash, accepted_terms_at, email_verified_at)
     VALUES ($1, $2, 'ci-test-hash-not-used-for-login', NOW(), NOW())
     RETURNING id, email, display_name`,
    [`ci-profile-${label}-${Date.now()}@example.invalid`, `CI ${label}`]
  );
  const user = result.rows[0];
  insertedUserIds.push(user.id);
  return user;
}

async function tokenFor(user) {
  return new SignJWT({
    email: user.email,
    displayName: user.display_name
  })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuer(issuer)
    .setAudience(audience)
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(secret);
}

async function authorizedFetch(path, token, options = {}) {
  return fetch(`${apiBase}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      Authorization: `Bearer ${token}`,
      ...options.headers
    }
  });
}

try {
  assert(secret.length >= 32, "JWT_ACCESS_SECRET is not configured for the smoke test.");

  const unauthenticated = await fetch(`${apiBase}/v1/users/me`);
  assert(
    unauthenticated.status === 401,
    `Expected /v1/users/me without a token to return 401, received ${unauthenticated.status}.`
  );

  const firstUser = await createTestUser("first");
  const firstToken = await tokenFor(firstUser);

  const emptyAccountResponse = await authorizedFetch("/v1/users/me", firstToken);
  assert(emptyAccountResponse.ok, "Authenticated /users/me request failed.");
  const emptyAccount = await emptyAccountResponse.json();
  assert(emptyAccount.profile === null, "A new account should not have a profile before onboarding.");

  const profileResponse = await authorizedFetch("/v1/users/me/profile", firstToken, {
    method: "PUT",
    body: JSON.stringify({
      username: "CI_Profile",
      displayName: "CI Profile",
      bio: "Profile API smoke test.",
      countryCode: "BH",
      city: "Muharraq",
      preferredLanguage: "ar",
      accountVisibility: "private"
    })
  });
  assert(profileResponse.ok, `Profile save failed with HTTP ${profileResponse.status}.`);
  const savedAccount = await profileResponse.json();
  assert(savedAccount.profile?.username === "ci_profile", "Username was not normalized to lowercase.");
  assert(savedAccount.profile?.onboardingCompleted === true, "Profile onboarding flag was not set.");
  assert(savedAccount.profile?.accountVisibility === "private", "Private visibility was not stored.");
  assert(savedAccount.user?.displayName === "CI Profile", "Display name was not updated.");

  const secondUser = await createTestUser("second");
  const secondToken = await tokenFor(secondUser);
  const duplicateResponse = await authorizedFetch("/v1/users/me/profile", secondToken, {
    method: "PUT",
    body: JSON.stringify({
      username: "ci_profile",
      displayName: "Another User",
      bio: "",
      countryCode: "BH",
      city: "",
      preferredLanguage: "en",
      accountVisibility: "public"
    })
  });
  assert(
    duplicateResponse.status === 409,
    `Duplicate username should return 409, received ${duplicateResponse.status}.`
  );

  console.log("Profile smoke test passed: JWT guard, account lookup, profile onboarding, normalization, privacy setting, and username uniqueness.");
} finally {
  if (insertedUserIds.length > 0) {
    await pool.query("DELETE FROM users WHERE id = ANY($1::uuid[])", [insertedUserIds]);
  }
  await pool.end();
}