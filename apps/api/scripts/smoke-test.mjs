import pg from "pg";
import * as argon2 from "argon2";
import { createHash, createHmac } from "node:crypto";
import net from "node:net";

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: true } : undefined
});

const apiBase = process.env.API_BASE_URL || "http://127.0.0.1:4000";
const pepper = process.env.VERIFICATION_CODE_PEPPER || "";
const testEmails = [];
const deliveredCodes = new Map();
const deliveredCounts = new Map();

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function codeHash(email, code) {
  return createHmac("sha256", pepper)
    .update(email + ":" + code)
    .digest("hex");
}

function tokenHash(token) {
  return createHash("sha256").update(token).digest("hex");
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

async function startRegistration(email) {
  testEmails.push(email);
  const response = await api("/v1/auth/register", {
    method: "POST",
    body: { email }
  });
  assert(response.status === 202, "Registration should return 202, received " + response.status + ".");
  const result = await readJson(response);
  assert(deliveredCodes.has(email), "Registration did not deliver a verification email through SMTP.");
  return result;
}

async function setKnownChallengeCode(email, code) {
  const result = await pool.query(
    "UPDATE email_verification_challenges " +
    "SET code_hash = $2, expires_at = NOW() + INTERVAL '15 minutes', " +
    "attempt_count = 0, last_sent_at = NOW() - INTERVAL '61 seconds' " +
    "WHERE email = $1",
    [email, codeHash(email, code)]
  );
  assert(result.rowCount === 1, "Expected a pending email challenge to exist.");
}

async function verifyRegistration(email, code, displayName, password) {
  const response = await api("/v1/auth/verify-email", {
    method: "POST",
    body: {
      email,
      code,
      displayName,
      password,
      acceptedTerms: true
    }
  });
  const payload = await readJson(response);
  assert(
    response.ok,
    "Email verification failed with HTTP " + response.status + ": " + JSON.stringify(payload)
  );
  return payload;
}

async function createLegacyUnverifiedUser(email, oldPassword) {
  testEmails.push(email);
  const oldHash = await argon2.hash(oldPassword, { type: argon2.argon2id });
  const user = await pool.query(
    "INSERT INTO users (email, display_name, password_hash, accepted_terms_at) " +
    "VALUES ($1, 'Unverified Legacy', $2, NOW()) RETURNING id",
    [email, oldHash]
  );
  await pool.query(
    "INSERT INTO email_verification_codes (user_id, code_hash, expires_at, attempt_count) " +
    "VALUES ($1, $2, NOW() + INTERVAL '15 minutes', 0)",
    [user.rows[0].id, codeHash(email, "246810")]
  );
  return user.rows[0].id;
}

const smtpServer = net.createServer((socket) => {
  socket.write("220 localhost ESMTP ready\r\n");
  let buffer = "";
  let message = "";
  let inData = false;
  let recipient = "";

  socket.on("data", (chunk) => {
    buffer += chunk.toString("utf8");

    while (true) {
      if (inData) {
        const terminator = buffer.indexOf("\r\n.\r\n");
        if (terminator < 0) {
          const preserve = 4;
          if (buffer.length > preserve) {
            message += buffer.slice(0, -preserve);
            buffer = buffer.slice(-preserve);
          }
          break;
        }

        message += buffer.slice(0, terminator);
        buffer = buffer.slice(terminator + 5);
        const matches = message.match(/\b\d{6}\b/g) || [];
        if (recipient && matches.length > 0) {
          const normalizedRecipient = recipient.toLowerCase();
          deliveredCodes.set(normalizedRecipient, matches);
          deliveredCounts.set(
            normalizedRecipient,
            (deliveredCounts.get(normalizedRecipient) || 0) + 1
          );
        }
        socket.write("250 2.0.0 message accepted\r\n");
        inData = false;
        message = "";
        recipient = "";
        continue;
      }

      const lineEnd = buffer.indexOf("\r\n");
      if (lineEnd < 0) break;
      const line = buffer.slice(0, lineEnd);
      buffer = buffer.slice(lineEnd + 2);
      const command = line.split(" ")[0].toUpperCase();

      if (command === "EHLO" || command === "HELO") {
        socket.write("250-localhost\r\n250-SIZE 10000000\r\n250-8BITMIME\r\n250 HELP\r\n");
      } else if (command === "MAIL" || command === "RSET" || command === "NOOP") {
        socket.write("250 OK\r\n");
      } else if (command === "RCPT") {
        const match = line.match(/<([^>]+)>/);
        recipient = match ? match[1] : "";
        socket.write("250 OK\r\n");
      } else if (command === "DATA") {
        inData = true;
        socket.write("354 End data with <CR><LF>.<CR><LF>\r\n");
      } else if (command === "QUIT") {
        socket.write("221 Bye\r\n");
        socket.end();
      } else {
        socket.write("250 OK\r\n");
      }
    }
  });

  socket.on("error", () => undefined);
});

try {
  await new Promise((resolve, reject) => {
    smtpServer.once("error", reject);
    smtpServer.listen(2525, "127.0.0.1", resolve);
  });
  assert(pepper.length >= 32, "VERIFICATION_CODE_PEPPER is not configured.");
  assert(
    (process.env.JWT_ACCESS_SECRET || "").length >= 32,
    "JWT_ACCESS_SECRET is not configured."
  );

  const unauthenticated = await api("/v1/users/me");
  assert(
    unauthenticated.status === 401,
    "Expected /users/me without a token to return 401, got " + unauthenticated.status + "."
  );

  // Credential fields are forbidden during challenge creation.
  const attackerEmail = "ci-attacker-" + Date.now() + "@example.invalid";
  testEmails.push(attackerEmail);
  const rejectedEarlyPassword = await api("/v1/auth/register", {
    method: "POST",
    body: {
      email: attackerEmail,
      displayName: "Untrusted Registrant",
      password: "AttackerChosenPass1",
      acceptedTerms: true
    }
  });
  assert(
    rejectedEarlyPassword.status === 400,
    "Registration must reject password and profile fields before email ownership is verified."
  );
  const attackerAccount = await pool.query(
    "SELECT id FROM users WHERE lower(email) = $1",
    [attackerEmail]
  );
  assert(attackerAccount.rowCount === 0, "An unverified registration must not create a user row.");

  // Registration creates only a challenge, not a user or password.
  const email = "ci-signup-" + Date.now() + "@example.invalid";
  const registration = await startRegistration(email);
  assert(registration.verificationRequired === true, "Registration did not start verification.");
  const beforeVerify = await pool.query(
    "SELECT id FROM users WHERE lower(email) = $1",
    [email]
  );
  assert(beforeVerify.rowCount === 0, "User must not exist before successful email verification.");
  const challenge = await pool.query(
    "SELECT code_hash, attempt_count FROM email_verification_challenges WHERE email = $1",
    [email]
  );
  assert(challenge.rowCount === 1, "The pending challenge was not persisted.");
  assert(challenge.rows[0].code_hash !== "123456", "A raw OTP must never be stored.");

  const deliveredCandidates = deliveredCodes.get(email) || [];
  const firstCode = deliveredCandidates.find(
    (candidate) => codeHash(email, candidate) === challenge.rows[0].code_hash
  );
  assert(
    firstCode && /^\d{6}$/.test(firstCode),
    "No six-digit code in the delivered SMTP message matches the API's stored challenge digest. Captured candidates: " +
      deliveredCandidates.join(", ")
  );
  const firstSession = await verifyRegistration(
    email,
    firstCode,
    "CI Secure Account",
    "Correct-Horse-Password-1"
  );
  assert(firstSession.user && firstSession.user.email === email, "Verified session returned the wrong user.");
  assert(firstSession.refreshToken && firstSession.refreshToken.length >= 32, "Refresh token was not issued.");
  assert(firstSession.accessToken && firstSession.accessToken.length >= 16, "Access token was not issued.");

  const storedPassword = await pool.query(
    "SELECT password_hash, email_verified_at FROM users WHERE lower(email) = $1",
    [email]
  );
  assert(
    storedPassword.rowCount === 1 && storedPassword.rows[0].email_verified_at,
    "Verified account was not committed."
  );
  assert(
    await argon2.verify(storedPassword.rows[0].password_hash, "Correct-Horse-Password-1"),
    "The password supplied at verification was not stored."
  );

  // Unknown email and wrong password return the same failure.
  const wrongPassword = await api("/v1/auth/login", {
    method: "POST",
    body: { email, password: "Wrong-Password-123" }
  });
  const missingAccount = await api("/v1/auth/login", {
    method: "POST",
    body: {
      email: "missing-" + Date.now() + "@example.invalid",
      password: "Wrong-Password-123"
    }
  });
  const wrongBody = await readJson(wrongPassword);
  const missingBody = await readJson(missingAccount);
  assert(
    wrongPassword.status === 401 && missingAccount.status === 401,
    "Invalid logins must return 401."
  );
  assert(wrongBody.message === missingBody.message, "Login responses leak whether an account exists.");

  // Valid login and protected access.
  const loginResponse = await api("/v1/auth/login", {
    method: "POST",
    body: { email, password: "Correct-Horse-Password-1" }
  });
  assert(loginResponse.ok, "Correct login failed with HTTP " + loginResponse.status + ".");
  const loginSession = await readJson(loginResponse);
  const accountResponse = await api("/v1/users/me", { token: loginSession.accessToken });
  assert(accountResponse.ok, "A valid logged-in session could not access its account.");

  // Profile setup and uniqueness remain covered by this auth gate.
  const profileResponse = await api("/v1/users/me/profile", {
    method: "PUT",
    token: loginSession.accessToken,
    body: {
      username: "ci_secure_profile",
      displayName: "CI Secure Account",
      bio: "Profile API regression test.",
      countryCode: "BH",
      city: "Muharraq",
      preferredLanguage: "ar",
      accountVisibility: "private"
    }
  });
  assert(profileResponse.ok, "Profile save failed with HTTP " + profileResponse.status + ".");
  const savedAccount = await readJson(profileResponse);
  assert(savedAccount.profile && savedAccount.profile.username === "ci_secure_profile", "Username normalization failed.");
  assert(savedAccount.profile.onboardingCompleted === true, "Profile onboarding flag was not set.");

  // Duplicate registration does not disclose or alter a verified account.
  const duplicateRegistration = await api("/v1/auth/register", {
    method: "POST",
    body: { email }
  });
  assert(duplicateRegistration.status === 202, "Duplicate registration response should remain generic.");
  const duplicateChallenge = await pool.query(
    "SELECT email FROM email_verification_challenges WHERE email = $1",
    [email]
  );
  assert(duplicateChallenge.rowCount === 0, "A verified account must not receive a registration challenge.");
  assert(deliveredCounts.get(email) === 1, "Duplicate registration unexpectedly sent another verification email.");

  // Resend endpoint respects the database-backed 60-second cooldown.
  const cooldownEmail = "ci-cooldown-" + Date.now() + "@example.invalid";
  await startRegistration(cooldownEmail);
  const beforeResend = await pool.query(
    "SELECT last_sent_at, sent_count FROM email_verification_challenges WHERE email = $1",
    [cooldownEmail]
  );
  const resendCooldownResponse = await api("/v1/auth/resend-verification", {
    method: "POST",
    body: { email: cooldownEmail }
  });
  assert(resendCooldownResponse.ok, "Resend endpoint should return a generic success response.");
  let afterResend = await pool.query(
    "SELECT last_sent_at, sent_count FROM email_verification_challenges WHERE email = $1",
    [cooldownEmail]
  );
  assert(
    beforeResend.rows[0].last_sent_at.getTime() === afterResend.rows[0].last_sent_at.getTime(),
    "Resend cooldown was not enforced."
  );

  // The address-level ceiling is shared across IPs: at most three messages per hour.
  for (let attempt = 2; attempt <= 3; attempt += 1) {
    await pool.query(
      "UPDATE email_verification_challenges SET last_sent_at = NOW() - INTERVAL '61 seconds' WHERE email = $1",
      [cooldownEmail]
    );
    const allowedResend = await api("/v1/auth/resend-verification", {
      method: "POST",
      body: { email: cooldownEmail }
    });
    assert(allowedResend.ok, "Resend endpoint must keep a generic response under its address quota.");
  }
  await pool.query(
    "UPDATE email_verification_challenges SET last_sent_at = NOW() - INTERVAL '61 seconds' WHERE email = $1",
    [cooldownEmail]
  );
  const beforeQuotaBlock = await pool.query(
    "SELECT last_sent_at, sent_count FROM email_verification_challenges WHERE email = $1",
    [cooldownEmail]
  );
  const quotaBlockedResend = await api("/v1/auth/resend-verification", {
    method: "POST",
    body: { email: cooldownEmail }
  });
  assert(quotaBlockedResend.ok, "Quota-blocked resend should not disclose account state.");
  afterResend = await pool.query(
    "SELECT last_sent_at, sent_count FROM email_verification_challenges WHERE email = $1",
    [cooldownEmail]
  );
  assert(
    beforeQuotaBlock.rows[0].sent_count === 3 &&
    afterResend.rows[0].sent_count === 3 &&
    beforeQuotaBlock.rows[0].last_sent_at.getTime() === afterResend.rows[0].last_sent_at.getTime(),
    "The three-per-hour email resend quota was not enforced."
  );
  assert(
    deliveredCounts.get(cooldownEmail) === 3,
    "The SMTP test server did not receive exactly three verification emails for the address."
  );

  // OTP attempts are capped in the database.
  const otpEmail = "ci-otp-limit-" + Date.now() + "@example.invalid";
  await startRegistration(otpEmail);
  await setKnownChallengeCode(otpEmail, "654321");
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    const invalidOtp = await api("/v1/auth/verify-email", {
      method: "POST",
      body: {
        email: otpEmail,
        code: "000000",
        displayName: "OTP Test",
        password: "Correct-Horse-Password-2",
        acceptedTerms: true
      }
    });
    assert(invalidOtp.status === 400, "Invalid OTP attempt " + attempt + " should return 400.");
  }
  const blockedOtp = await api("/v1/auth/verify-email", {
    method: "POST",
    body: {
      email: otpEmail,
      code: "654321",
      displayName: "OTP Test",
      password: "Correct-Horse-Password-2",
      acceptedTerms: true
    }
  });
  assert(blockedOtp.status === 400, "The correct OTP must also be rejected after five failed attempts.");
  const attemptState = await pool.query(
    "SELECT attempt_count FROM email_verification_challenges WHERE email = $1",
    [otpEmail]
  );
  assert(attemptState.rows[0] && attemptState.rows[0].attempt_count === 5, "OTP attempt count was not persisted.");

  // Upgrade a legacy unverified account only after its mailbox owner submits
  // a fresh password with a valid code.
  const legacyEmail = "ci-legacy-" + Date.now() + "@example.invalid";
  const legacyOldPassword = "AttackerChosenPass1";
  const legacyUserId = await createLegacyUnverifiedUser(legacyEmail, legacyOldPassword);
  const unverifiedLogin = await api("/v1/auth/login", {
    method: "POST",
    body: { email: legacyEmail, password: legacyOldPassword }
  });
  const unverifiedBody = await readJson(unverifiedLogin);
  assert(
    unverifiedLogin.status === 401 && unverifiedBody.message === wrongBody.message,
    "Unverified accounts must use the same generic login error."
  );
  const legacySession = await verifyRegistration(
    legacyEmail,
    "246810",
    "Mailbox Owner",
    "MailboxOwnerFreshPass2"
  );
  const legacyPassword = await pool.query(
    "SELECT password_hash FROM users WHERE id = $1",
    [legacyUserId]
  );
  assert(
    await argon2.verify(legacyPassword.rows[0].password_hash, "MailboxOwnerFreshPass2"),
    "Legacy account password was not replaced during mailbox verification."
  );
  assert(
    !(await argon2.verify(legacyPassword.rows[0].password_hash, legacyOldPassword)),
    "The previous unverified registrant's password remained valid."
  );

  const duplicateUsername = await api("/v1/users/me/profile", {
    method: "PUT",
    token: legacySession.accessToken,
    body: {
      username: "ci_secure_profile",
      displayName: "Mailbox Owner",
      bio: "",
      countryCode: "BH",
      city: "",
      preferredLanguage: "en",
      accountVisibility: "public"
    }
  });
  assert(duplicateUsername.status === 409, "Duplicate usernames must return 409.");

  // A valid refresh rotates the token and records the consumed token hash.
  const oldRefreshToken = loginSession.refreshToken;
  const refreshResponse = await api("/v1/auth/refresh", {
    method: "POST",
    body: { refreshToken: oldRefreshToken }
  });
  assert(refreshResponse.ok, "A current refresh token could not be rotated.");
  const rotatedSession = await readJson(refreshResponse);
  assert(rotatedSession.refreshToken !== oldRefreshToken, "Refresh token was not rotated.");
  const history = await pool.query(
    "SELECT token_hash FROM auth_refresh_token_history WHERE token_hash = $1",
    [tokenHash(oldRefreshToken)]
  );
  assert(history.rowCount === 1, "Consumed refresh token was not recorded.");

  // Reuse of a consumed refresh token revokes the whole server-side session.
  const replayResponse = await api("/v1/auth/refresh", {
    method: "POST",
    body: { refreshToken: oldRefreshToken }
  });
  assert(replayResponse.status === 401, "A consumed refresh token must be rejected.");
  const revokedAccess = await api("/v1/users/me", { token: rotatedSession.accessToken });
  assert(
    revokedAccess.status === 401,
    "Refresh-token replay did not revoke the session's access token."
  );

  // A fresh login is still available; logout immediately invalidates its access token.
  const reLogin = await api("/v1/auth/login", {
    method: "POST",
    body: { email, password: "Correct-Horse-Password-1" }
  });
  assert(reLogin.ok, "A fresh login after session revocation failed.");
  const reLoginSession = await readJson(reLogin);
  const logoutResponse = await api("/v1/auth/logout", {
    method: "POST",
    body: { refreshToken: reLoginSession.refreshToken }
  });
  assert(logoutResponse.ok, "Sign-out endpoint failed.");
  const afterLogout = await api("/v1/users/me", { token: reLoginSession.accessToken });
  assert(afterLogout.status === 401, "Sign-out did not immediately revoke the access token.");

  console.log(
    "Authentication smoke test passed: email challenge before account creation, password chosen at verification, legacy-account recovery, generic login failures, OTP limits, resend cooldown, profile authorization, refresh rotation/reuse detection, and immediate logout revocation."
  );
} finally {
  if (testEmails.length > 0) {
    await pool.query(
      "DELETE FROM email_verification_challenges WHERE email = ANY($1::text[])",
      [testEmails]
    );
    await pool.query(
      "DELETE FROM users WHERE lower(email) = ANY($1::text[])",
      [testEmails]
    );
  }
  await pool.end();
  await new Promise((resolve) => smtpServer.close(() => resolve()));
}
