import pg from "pg";
import * as argon2 from "argon2";

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});
const apiBase = process.env.API_BASE_URL || "http://127.0.0.1:4000";
const testEmails = [];

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function api(path, options = {}) {
  const method = options.method || "GET";
  const headers = {
    Accept: "application/json",
    ...(options.body === undefined ? {} : { "Content-Type": "application/json" }),
    ...(options.token ? { Authorization: "Bearer " + options.token } : {})
  };
  return fetch(apiBase + path, {
    method,
    headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) })
  });
}

async function readJson(response) {
  return response.json().catch(() => ({}));
}

try {
  assert((process.env.JWT_ACCESS_SECRET || "").length >= 32, "JWT_ACCESS_SECRET is not configured.");

  const unauthenticated = await api("/v1/users/me");
  assert(unauthenticated.status === 401, "Protected account access should require a session.");

  const timestamp = Date.now();
  const email = ("CI-SIGNUP-" + timestamp + "@EXAMPLE.INVALID").toLowerCase();
  const password = "Correct-Horse-Password-1";
  testEmails.push(email);

  const signup = await api("/v1/auth/register", {
    method: "POST",
    body: {
      email: email.toUpperCase(),
      displayName: "CI Direct Account",
      password,
      acceptedTerms: true
    }
  });
  const signupSession = await readJson(signup);
  assert(signup.status === 201, "Signup without email verification failed with HTTP " + signup.status + ".");
  assert(signupSession.user?.email === email, "Signup did not return the normalized account.");
  assert(signupSession.accessToken && signupSession.refreshToken, "Signup did not create a session.");

  const saved = await pool.query(
    "SELECT password_hash, email_verified_at FROM users WHERE lower(email) = $1",
    [email]
  );
  assert(saved.rowCount === 1, "Signup did not create an account.");
  assert(saved.rows[0].email_verified_at === null, "Email was marked verified without verification.");
  assert(await argon2.verify(saved.rows[0].password_hash, password), "Password hashing failed.");

  const account = await api("/v1/users/me", { token: signupSession.accessToken });
  assert(account.ok, "New users should be signed in immediately after signup.");

  const login = await api("/v1/auth/login", {
    method: "POST",
    body: { email, password }
  });
  assert(login.ok, "Login should work without email verification.");
  const loginSession = await readJson(login);

  const profile = await api("/v1/users/me/profile", {
    method: "PUT",
    token: loginSession.accessToken,
    body: {
      username: "ci_direct_profile",
      displayName: "CI Direct Account",
      bio: "Profile API regression test.",
      countryCode: "BH",
      city: "Muharraq",
      preferredLanguage: "ar",
      accountVisibility: "private"
    }
  });
  assert(profile.ok, "Profile setup should still work after direct signup.");
  const profileData = await readJson(profile);
  assert(profileData.profile?.username === "ci_direct_profile", "Profile data was not saved.");
  assert(profileData.profile?.onboardingCompleted === true, "Profile onboarding was not completed.");

  const duplicate = await api("/v1/auth/register", {
    method: "POST",
    body: {
      email,
      displayName: "Another Name",
      password: "Different-Password-456",
      acceptedTerms: true
    }
  });
  assert(duplicate.status === 409, "An existing email should not create a second account.");

  const refresh = await api("/v1/auth/refresh", {
    method: "POST",
    body: { refreshToken: loginSession.refreshToken }
  });
  assert(refresh.ok, "Session refresh should work after direct signup.");
  const refreshed = await readJson(refresh);
  assert(refreshed.refreshToken && refreshed.refreshToken !== loginSession.refreshToken, "Refresh token was not rotated.");

  const logout = await api("/v1/auth/logout", {
    method: "POST",
    body: { refreshToken: refreshed.refreshToken }
  });
  assert(logout.ok, "Logout should work.");

  console.log("Authentication smoke test passed: direct signup without email verification or SMTP, Argon2id password storage, immediate sign-in, protected profile setup, duplicate-email handling, refresh, and logout.");
} finally {
  if (testEmails.length > 0) {
    await pool.query("DELETE FROM users WHERE lower(email) = ANY($1::text[])", [testEmails]);
  }
  await pool.end();
}
