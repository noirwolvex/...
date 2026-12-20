import {
  BadRequestException,
  Injectable,
  Logger,
  UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import type { QueryResultRow } from "pg";
import { SignJWT } from "jose";
import { DatabaseService } from "../database/database.service";
import { EmailService } from "./email.service";
import type { LoginDto } from "./dto/login.dto";
import type { RegisterDto } from "./dto/register.dto";
import type { VerifyEmailDto } from "./dto/verify-email.dto";

interface UserRecord extends QueryResultRow {
  id: string;
  email: string;
  display_name: string;
  email_verified_at: Date | null;
}
interface SessionRecord extends QueryResultRow {
  session_id: string;
  id: string;
  email: string;
  display_name: string;
}
interface ChallengeRecord extends QueryResultRow {
  email: string;
  code_hash: string;
  expires_at: Date;
  attempt_count: number;
  last_sent_at: Date;
}
interface LegacyVerificationRecord extends UserRecord {
  code_hash: string;
  expires_at: Date;
  attempt_count: number;
}
export interface PublicUser {
  id: string;
  email: string;
  displayName: string;
}
type VerificationResult =
  | { user: UserRecord }
  | { error: "invalid" | "expired" | "attempt-limit" | "already-verified" };

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  private readonly accessSecret: Uint8Array;
  private readonly verificationPepper: string;
  private readonly issuer: string;
  private readonly audience: string;
  private readonly dummyPasswordHash: Promise<string>;

  constructor(
    private readonly database: DatabaseService,
    private readonly email: EmailService,
    config: ConfigService
  ) {
    this.accessSecret = new TextEncoder().encode(
      config.getOrThrow<string>("JWT_ACCESS_SECRET")
    );
    this.verificationPepper = config.getOrThrow<string>("VERIFICATION_CODE_PEPPER");
    this.issuer = config.get<string>("JWT_ISSUER") ?? "social-platform-api";
    this.audience = config.get<string>("JWT_AUDIENCE") ?? "social-platform-clients";
    // Equalize the expensive password-hash operation for unknown email
    // addresses so login timing does not trivially reveal account existence.
    this.dummyPasswordHash = this.hashPassword(randomBytes(32).toString("hex"));
  }

  /**
   * Registration only starts an email challenge. No user row and no password
   * are persisted until the mailbox owner submits the code and chooses the
   * credentials in the verification request.
   */
  async register(input: RegisterDto): Promise<{
    verificationRequired: true;
    email: string;
    message: string;
  }> {
    const email = input.email.trim().toLowerCase();
    const code = String(randomInt(100_000, 1_000_000));
    const codeHash = this.hashVerificationCode(email, code);
    let shouldSend = false;

    await this.database.transaction(async (client) => {
      // Lock in the same order as verifyEmail (challenge, then user) to avoid
      // a register/verify deadlock when both requests target one email.
      const challenge = await client.query<{ email: string }>(
        `INSERT INTO email_verification_challenges
           (email, code_hash, expires_at, attempt_count, last_sent_at, created_at,
            sent_count, window_started_at)
         VALUES ($1, $2, NOW() + INTERVAL '15 minutes', 0, NOW(), NOW(), 1, NOW())
         ON CONFLICT (email) DO UPDATE
         SET code_hash = EXCLUDED.code_hash,
             expires_at = EXCLUDED.expires_at,
             attempt_count = 0,
             last_sent_at = NOW(),
             created_at = NOW(),
             sent_count = CASE
               WHEN email_verification_challenges.window_started_at <= NOW() - INTERVAL '1 hour'
               THEN 1 ELSE email_verification_challenges.sent_count + 1 END,
             window_started_at = CASE
               WHEN email_verification_challenges.window_started_at <= NOW() - INTERVAL '1 hour'
               THEN NOW() ELSE email_verification_challenges.window_started_at END
         WHERE email_verification_challenges.last_sent_at
               <= NOW() - INTERVAL '60 seconds'
           AND (
             email_verification_challenges.window_started_at <= NOW() - INTERVAL '1 hour'
             OR email_verification_challenges.sent_count < 3
           )
         RETURNING email`,
        [email, codeHash]
      );

      if (challenge.rowCount !== 1) return;

      const existing = await client.query<Pick<UserRecord, "id" | "email_verified_at">>(
        `SELECT id, email_verified_at
         FROM users
         WHERE lower(email) = $1
         FOR UPDATE`,
        [email]
      );

      if (existing.rows[0]?.email_verified_at) {
        await client.query(
          "DELETE FROM email_verification_challenges WHERE email = $1",
          [email]
        );
        return;
      }

      shouldSend = true;
      if (existing.rows[0]) {
        await client.query(
          "DELETE FROM email_verification_codes WHERE user_id = $1",
          [existing.rows[0].id]
        );
      }
    });

    if (shouldSend) {
      try {
        await this.email.sendVerificationCode(email, code);
      } catch {
        this.logger.warn("A registration verification email could not be delivered.");
      }
    }

    return {
      verificationRequired: true,
      email,
      message: "إذا كان البريد الإلكتروني متاحاً لإكمال التسجيل، فسيصلك رمز التحقق."
    };
  }

  async verifyEmail(input: VerifyEmailDto) {
    const email = input.email.trim().toLowerCase();
    const result = await this.database.transaction<VerificationResult>(async (client) => {
      const pending = await client.query<ChallengeRecord>(
        `SELECT email, code_hash, expires_at, attempt_count, last_sent_at
         FROM email_verification_challenges
         WHERE email = $1
         FOR UPDATE`,
        [email]
      );

      if (pending.rows[0]) {
        const challenge = pending.rows[0];
        if (challenge.attempt_count >= 5) return { error: "attempt-limit" };
        if (new Date(challenge.expires_at).getTime() <= Date.now()) {
          return { error: "expired" };
        }
        if (!this.isVerificationCodeValid(email, input.code, challenge.code_hash)) {
          await client.query(
            `UPDATE email_verification_challenges
             SET attempt_count = attempt_count + 1
             WHERE email = $1`,
            [email]
          );
          return { error: "invalid" };
        }

        const existing = await client.query<UserRecord>(
          `SELECT id, email, display_name, email_verified_at
           FROM users
           WHERE lower(email) = $1
           FOR UPDATE`,
          [email]
        );

        if (existing.rows[0]?.email_verified_at) {
          await client.query(
            "DELETE FROM email_verification_challenges WHERE email = $1",
            [email]
          );
          return { error: "already-verified" };
        }

        const passwordHash = await this.hashPassword(input.password);
        let user: UserRecord;
        if (existing.rows[0]) {
          const updated = await client.query<UserRecord>(
            `UPDATE users
             SET display_name = $1,
                 password_hash = $2,
                 accepted_terms_at = NOW(),
                 email_verified_at = NOW(),
                 updated_at = NOW()
             WHERE id = $3
             RETURNING id, email, display_name, email_verified_at`,
            [input.displayName.trim(), passwordHash, existing.rows[0].id]
          );
          user = updated.rows[0];
        } else {
          const created = await client.query<UserRecord>(
            `INSERT INTO users
               (email, display_name, password_hash, accepted_terms_at, email_verified_at)
             VALUES ($1, $2, $3, NOW(), NOW())
             RETURNING id, email, display_name, email_verified_at`,
            [email, input.displayName.trim(), passwordHash]
          );
          user = created.rows[0];
        }

        await client.query(
          "DELETE FROM email_verification_challenges WHERE email = $1",
          [email]
        );
        await client.query(
          "DELETE FROM email_verification_codes WHERE user_id = $1",
          [user.id]
        );
        return { user };
      }

      // Safely upgrade accounts created by the previous vulnerable flow:
      // the mailbox owner must choose a fresh password before verification.
      const legacy = await client.query<LegacyVerificationRecord>(
        `SELECT u.id, u.email, u.display_name, u.email_verified_at,
                v.code_hash, v.expires_at, v.attempt_count
         FROM users u
         INNER JOIN email_verification_codes v ON v.user_id = u.id
         WHERE lower(u.email) = $1
         FOR UPDATE OF u, v`,
        [email]
      );

      const row = legacy.rows[0];
      if (!row || row.email_verified_at) return { error: "invalid" };
      if (row.attempt_count >= 5) return { error: "attempt-limit" };
      if (new Date(row.expires_at).getTime() <= Date.now()) {
        return { error: "expired" };
      }
      if (!this.isVerificationCodeValid(email, input.code, row.code_hash)) {
        await client.query(
          "UPDATE email_verification_codes SET attempt_count = attempt_count + 1 WHERE user_id = $1",
          [row.id]
        );
        return { error: "invalid" };
      }

      const passwordHash = await this.hashPassword(input.password);
      const updated = await client.query<UserRecord>(
        `UPDATE users
         SET display_name = $1,
             password_hash = $2,
             accepted_terms_at = NOW(),
             email_verified_at = NOW(),
             updated_at = NOW()
         WHERE id = $3
         RETURNING id, email, display_name, email_verified_at`,
        [input.displayName.trim(), passwordHash, row.id]
      );
      await client.query(
        "DELETE FROM email_verification_codes WHERE user_id = $1",
        [row.id]
      );
      return { user: updated.rows[0] };
    });

    if ("error" in result) {
      // Keep invalid, expired, exhausted, and already-consumed challenges
      // indistinguishable to callers. The five-attempt database cap still
      // applies, while the route-level limiter supplies a per-IP 429.
      throw new BadRequestException("رمز التحقق غير صحيح أو لم يعد صالحاً.");
    }

    return this.createSession(result.user);
  }

  async resendVerification(rawEmail: string): Promise<{ message: string }> {
    const email = rawEmail.trim().toLowerCase();
    const code = String(randomInt(100_000, 1_000_000));
    const codeHash = this.hashVerificationCode(email, code);
    let shouldSend = false;

    await this.database.transaction(async (client) => {
      // Keep the same lock order as registration and OTP verification:
      // challenge row first, then account row.
      const challenge = await client.query<{ email: string }>(
        `UPDATE email_verification_challenges
         SET code_hash = $2,
             expires_at = NOW() + INTERVAL '15 minutes',
             attempt_count = 0,
             last_sent_at = NOW(),
             created_at = NOW(),
             sent_count = CASE
               WHEN window_started_at <= NOW() - INTERVAL '1 hour'
               THEN 1 ELSE sent_count + 1 END,
             window_started_at = CASE
               WHEN window_started_at <= NOW() - INTERVAL '1 hour'
               THEN NOW() ELSE window_started_at END
         WHERE email = $1
           AND last_sent_at <= NOW() - INTERVAL '60 seconds'
           AND (window_started_at <= NOW() - INTERVAL '1 hour' OR sent_count < 3)
         RETURNING email`,
        [email, codeHash]
      );
      if (challenge.rowCount !== 1) return;

      const user = await client.query<Pick<UserRecord, "id" | "email_verified_at">>(
        `SELECT id, email_verified_at
         FROM users
         WHERE lower(email) = $1
         FOR UPDATE`,
        [email]
      );
      if (user.rows[0]?.email_verified_at) {
        await client.query(
          "DELETE FROM email_verification_challenges WHERE email = $1",
          [email]
        );
        return;
      }
      shouldSend = true;
    });

    if (shouldSend) {
      try {
        await this.email.sendVerificationCode(email, code);
      } catch {
        this.logger.warn("A verification email resend could not be delivered.");
      }
    }

    return {
      message: "إذا كان طلب التحقق ما زال صالحاً، فسيصلك رمز جديد."
    };
  }

  async login(input: LoginDto) {
    const email = input.email.trim().toLowerCase();
    const selected = await this.database.query<
      UserRecord & { password_hash: string }
    >(
      `SELECT id, email, display_name, password_hash, email_verified_at
       FROM users
       WHERE lower(email) = $1
       LIMIT 1`,
      [email]
    );

    const user = selected.rows[0];
    if (!user) {
      const dummyHash = await this.dummyPasswordHash;
      await argon2.verify(dummyHash, input.password).catch(() => false);
      throw new UnauthorizedException("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }

    let validPassword = false;
    try {
      validPassword = await argon2.verify(user.password_hash, input.password);
    } catch {
      validPassword = false;
    }

    if (!validPassword || !user.email_verified_at) {
      throw new UnauthorizedException("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }

    return this.createSession(user);
  }

  async refresh(rawRefreshToken: string) {
    const oldHash = this.hashRefreshToken(rawRefreshToken);
    const rotated = await this.database.transaction(async (client) => {
      await client.query("DELETE FROM auth_sessions WHERE expires_at <= NOW()");

      const selected = await client.query<SessionRecord>(
        `SELECT s.id AS session_id, u.id, u.email, u.display_name
         FROM auth_sessions s
         INNER JOIN users u ON u.id = s.user_id
         WHERE s.refresh_token_hash = $1
           AND s.expires_at > NOW()
         FOR UPDATE OF s`,
        [oldHash]
      );

      const current = selected.rows[0];
      if (!current) {
        const reused = await client.query<{ session_id: string }>(
          `SELECT session_id
           FROM auth_refresh_token_history
           WHERE token_hash = $1
           FOR UPDATE`,
          [oldHash]
        );
        if (reused.rows[0]) {
          await client.query(
            "DELETE FROM auth_sessions WHERE id = $1",
            [reused.rows[0].session_id]
          );
          return { reuseDetected: true as const };
        }
        return null;
      }

      const nextRefreshToken = randomBytes(32).toString("base64url");
      const nextHash = this.hashRefreshToken(nextRefreshToken);
      await client.query(
        `INSERT INTO auth_refresh_token_history (token_hash, session_id, consumed_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (token_hash) DO NOTHING`,
        [oldHash, current.session_id]
      );
      await client.query(
        `UPDATE auth_sessions
         SET refresh_token_hash = $1,
             expires_at = NOW() + INTERVAL '30 days',
             last_used_at = NOW()
         WHERE id = $2`,
        [nextHash, current.session_id]
      );

      return {
        refreshToken: nextRefreshToken,
        sessionId: current.session_id,
        user: {
          id: current.id,
          email: current.email,
          display_name: current.display_name,
          email_verified_at: new Date()
        } as UserRecord
      };
    });

    if (!rotated || "reuseDetected" in rotated) {
      throw new UnauthorizedException("انتهت جلسة الدخول أو تم اكتشاف إعادة استخدام رمز قديم.");
    }

    return this.buildSession(rotated.user, rotated.refreshToken, rotated.sessionId);
  }

  async logout(rawRefreshToken: string): Promise<{ success: true }> {
    const hash = this.hashRefreshToken(rawRefreshToken);
    await this.database.transaction(async (client) => {
      const deleted = await client.query(
        "DELETE FROM auth_sessions WHERE refresh_token_hash = $1",
        [hash]
      );

      if (deleted.rowCount === 0) {
        const previous = await client.query<{ session_id: string }>(
          "SELECT session_id FROM auth_refresh_token_history WHERE token_hash = $1",
          [hash]
        );
        if (previous.rows[0]) {
          await client.query(
            "DELETE FROM auth_sessions WHERE id = $1",
            [previous.rows[0].session_id]
          );
        }
      }
    });
    return { success: true };
  }

  private async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1
    });
  }

  private hashVerificationCode(email: string, code: string): string {
    return createHmac("sha256", this.verificationPepper)
      .update(`${email}:${code}`)
      .digest("hex");
  }

  private isVerificationCodeValid(email: string, code: string, storedHash: string): boolean {
    const expected = Buffer.from(this.hashVerificationCode(email, code), "hex");
    const actual = Buffer.from(storedHash, "hex");
    return expected.length === actual.length && timingSafeEqual(expected, actual);
  }

  private hashRefreshToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private async createSession(user: UserRecord) {
    const refreshToken = randomBytes(32).toString("base64url");
    const created = await this.database.query<{ id: string }>(
      `INSERT INTO auth_sessions
         (user_id, refresh_token_hash, expires_at, created_at, last_used_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 days', NOW(), NOW())
       RETURNING id`,
      [user.id, this.hashRefreshToken(refreshToken)]
    );
    return this.buildSession(user, refreshToken, created.rows[0].id);
  }

  private async buildSession(user: UserRecord, refreshToken: string, sessionId: string) {
    const accessToken = await new SignJWT({
      email: user.email,
      displayName: user.display_name,
      sid: sessionId
    })
      .setProtectedHeader({ alg: "HS256", typ: "JWT" })
      .setIssuer(this.issuer)
      .setAudience(this.audience)
      .setSubject(user.id)
      .setIssuedAt()
      .setExpirationTime("15m")
      .sign(this.accessSecret);

    const publicUser: PublicUser = {
      id: user.id,
      email: user.email,
      displayName: user.display_name
    };
    return { accessToken, refreshToken, user: publicUser };
  }
}
