import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  TooManyRequestsException,
  UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import * as argon2 from "argon2";
import { createHash, createHmac, randomBytes, randomInt, timingSafeEqual } from "node:crypto";
import { SignJWT } from "jose";
import type { PoolClient, QueryResultRow } from "pg";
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

interface PublicUser {
  id: string;
  email: string;
  displayName: string;
}

interface VerificationResult {
  user?: UserRecord;
  error?: "invalid" | "expired" | "attempt-limit";
}

@Injectable()
export class AuthService {
  private readonly accessSecret: Uint8Array;
  private readonly verificationPepper: string;
  private readonly issuer: string;
  private readonly audience: string;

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
  }

  async register(input: RegisterDto): Promise<{
    verificationRequired: true;
    email: string;
    message: string;
    emailSent: boolean;
  }> {
    const email = input.email.trim().toLowerCase();
    const displayName = input.displayName.trim();
    const passwordHash = await argon2.hash(input.password, {
      type: argon2.argon2id,
      memoryCost: 19_456,
      timeCost: 2,
      parallelism: 1
    });

    let verificationCode = "";

    await this.database.transaction(async (client) => {
      const existing = await client.query<UserRecord>(
        `SELECT id, email, display_name, email_verified_at
         FROM users
         WHERE lower(email) = $1
         FOR UPDATE`,
        [email]
      );

      let user: UserRecord;
      if (existing.rows[0]) {
        user = existing.rows[0];
        if (user.email_verified_at) {
          throw new ConflictException("هذا البريد الإلكتروني مسجل بالفعل.");
        }
      } else {
        const created = await client.query<UserRecord>(
          `INSERT INTO users (email, display_name, password_hash, accepted_terms_at)
           VALUES ($1, $2, $3, NOW())
           RETURNING id, email, display_name, email_verified_at`,
          [email, displayName, passwordHash]
        );
        user = created.rows[0];
      }

      verificationCode = await this.replaceVerificationCode(client, user.id, email);
    });

    let emailSent = true;
    try {
      await this.email.sendVerificationCode(email, verificationCode);
    } catch {
      // Keep the unverified account so the user can request a new code after SMTP is configured.
      emailSent = false;
    }

    return {
      verificationRequired: true,
      email,
      emailSent,
      message: emailSent
        ? "أرسلنا رمز التحقق إلى بريدك الإلكتروني."
        : "تم حفظ طلب الحساب، لكن تعذر إرسال رسالة التحقق. استخدم إعادة الإرسال بعد ضبط خدمة البريد."
    };
  }

  async verifyEmail(input: VerifyEmailDto) {
    const email = input.email.trim().toLowerCase();
    const result = await this.database.transaction<VerificationResult>(async (client) => {
      const selected = await client.query<
        UserRecord & { code_hash: string; expires_at: Date; attempt_count: number }
      >(
        `SELECT u.id, u.email, u.display_name, u.email_verified_at,
                v.code_hash, v.expires_at, v.attempt_count
         FROM users u
         INNER JOIN email_verification_codes v ON v.user_id = u.id
         WHERE lower(u.email) = $1
         FOR UPDATE OF v`,
        [email]
      );

      const row = selected.rows[0];
      if (!row) return { error: "invalid" };
      if (row.attempt_count >= 5) return { error: "attempt-limit" };
      if (new Date(row.expires_at).getTime() <= Date.now()) {
        return { error: "expired" };
      }

      const expected = Buffer.from(this.hashVerificationCode(email, input.code), "hex");
      const actual = Buffer.from(row.code_hash, "hex");
      if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) {
        await client.query(
          "UPDATE email_verification_codes SET attempt_count = attempt_count + 1 WHERE user_id = $1",
          [row.id]
        );
        return { error: "invalid" };
      }

      const updated = await client.query<UserRecord>(
        `UPDATE users
         SET email_verified_at = COALESCE(email_verified_at, NOW()), updated_at = NOW()
         WHERE id = $1
         RETURNING id, email, display_name, email_verified_at`,
        [row.id]
      );
      await client.query("DELETE FROM email_verification_codes WHERE user_id = $1", [row.id]);
      return { user: updated.rows[0] };
    });

    if (result.error === "attempt-limit") {
      throw new TooManyRequestsException("تجاوزت عدد محاولات التحقق. اطلب رمزاً جديداً.");
    }
    if (result.error === "expired") {
      throw new BadRequestException("انتهت صلاحية الرمز. اطلب رمز تحقق جديداً.");
    }
    if (result.error || !result.user) {
      throw new BadRequestException("رمز التحقق غير صحيح أو انتهت صلاحيته.");
    }

    return this.createSession(result.user);
  }

  async resendVerification(rawEmail: string): Promise<{ message: string }> {
    const email = rawEmail.trim().toLowerCase();
    const selected = await this.database.query<UserRecord>(
      `SELECT id, email, display_name, email_verified_at
       FROM users
       WHERE lower(email) = $1
       LIMIT 1`,
      [email]
    );

    const user = selected.rows[0];
    if (!user || user.email_verified_at) {
      return { message: "إذا كان البريد بحاجة إلى التحقق فستصلك رسالة جديدة." };
    }

    const code = await this.database.transaction((client) =>
      this.replaceVerificationCode(client, user.id, email)
    );
    await this.email.sendVerificationCode(email, code);
    return { message: "إذا كان البريد بحاجة إلى التحقق فستصلك رسالة جديدة." };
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
      throw new UnauthorizedException("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }

    const validPassword = await argon2.verify(user.password_hash, input.password);
    if (!validPassword) {
      throw new UnauthorizedException("البريد الإلكتروني أو كلمة المرور غير صحيحة.");
    }

    if (!user.email_verified_at) {
      throw new ForbiddenException({
        code: "EMAIL_NOT_VERIFIED",
        message: "يرجى تأكيد بريدك الإلكتروني أولاً."
      });
    }

    return this.createSession(user);
  }

  async refresh(rawRefreshToken: string) {
    const oldHash = this.hashRefreshToken(rawRefreshToken);
    const rotated = await this.database.transaction(async (client) => {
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
        await client.query(
          "DELETE FROM auth_sessions WHERE refresh_token_hash = $1 AND expires_at <= NOW()",
          [oldHash]
        );
        return null;
      }

      const nextRefreshToken = randomBytes(32).toString("base64url");
      const nextHash = this.hashRefreshToken(nextRefreshToken);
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
        user: {
          id: current.id,
          email: current.email,
          display_name: current.display_name
        } as UserRecord
      };
    });

    if (!rotated) {
      throw new UnauthorizedException("انتهت جلسة الدخول. سجّل الدخول مجدداً.");
    }

    return this.buildSession(rotated.user, rotated.refreshToken);
  }

  async logout(rawRefreshToken: string): Promise<{ success: true }> {
    await this.database.query(
      "DELETE FROM auth_sessions WHERE refresh_token_hash = $1",
      [this.hashRefreshToken(rawRefreshToken)]
    );
    return { success: true };
  }

  private async replaceVerificationCode(
    client: PoolClient,
    userId: string,
    email: string
  ): Promise<string> {
    const code = String(randomInt(100_000, 1_000_000));
    const codeHash = this.hashVerificationCode(email, code);
    await client.query(
      `INSERT INTO email_verification_codes
         (user_id, code_hash, expires_at, attempt_count, created_at)
       VALUES ($1, $2, NOW() + INTERVAL '15 minutes', 0, NOW())
       ON CONFLICT (user_id) DO UPDATE
       SET code_hash = EXCLUDED.code_hash,
           expires_at = EXCLUDED.expires_at,
           attempt_count = 0,
           created_at = NOW()`,
      [userId, codeHash]
    );
    return code;
  }

  private hashVerificationCode(email: string, code: string): string {
    return createHmac("sha256", this.verificationPepper)
      .update(`${email}:${code}`)
      .digest("hex");
  }

  private hashRefreshToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
  }

  private async createSession(user: UserRecord) {
    const refreshToken = randomBytes(32).toString("base64url");
    await this.database.query(
      `INSERT INTO auth_sessions (user_id, refresh_token_hash, expires_at, created_at, last_used_at)
       VALUES ($1, $2, NOW() + INTERVAL '30 days', NOW(), NOW())`,
      [user.id, this.hashRefreshToken(refreshToken)]
    );
    return this.buildSession(user, refreshToken);
  }

  private async buildSession(user: UserRecord, refreshToken: string) {
    const accessToken = await new SignJWT({
      email: user.email,
      displayName: user.display_name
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