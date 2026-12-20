import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { jwtVerify, type JWTPayload } from "jose";
import type { Request } from "express";
import { DatabaseService } from "../database/database.service";

export interface AuthenticatedRequest extends Request {
  authUser?: {
    id: string;
    email?: string;
  };
}

@Injectable()
export class AccessTokenGuard implements CanActivate {
  private readonly secret: Uint8Array;
  private readonly issuer: string;
  private readonly audience: string;

  constructor(
    config: ConfigService,
    private readonly database: DatabaseService
  ) {
    this.secret = new TextEncoder().encode(
      config.getOrThrow<string>("JWT_ACCESS_SECRET")
    );
    this.issuer = config.get<string>("JWT_ISSUER") ?? "social-platform-api";
    this.audience = config.get<string>("JWT_AUDIENCE") ?? "social-platform-clients";
  }

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const authorization = request.headers.authorization;
    const match = authorization?.match(/^Bearer ([A-Za-z0-9._~-]+)$/);

    if (!match) {
      throw new UnauthorizedException("يلزم تسجيل الدخول للوصول إلى هذا المحتوى.");
    }

    let payload: JWTPayload;
    try {
      payload = (await jwtVerify(match[1], this.secret, {
        algorithms: ["HS256"],
        issuer: this.issuer,
        audience: this.audience,
        requiredClaims: ["sub", "sid", "iat", "exp"]
      })).payload;
    } catch {
      throw new UnauthorizedException("انتهت جلسة الدخول أو أن رمزها غير صالح.");
    }

    if (typeof payload.sub !== "string" || typeof payload.sid !== "string") {
      throw new UnauthorizedException("رمز الدخول غير صالح.");
    }

    // A transient database outage must not be translated into an invalid-token
    // response, otherwise the mobile client could erase a valid stored token.
    const activeSession = await this.database.query<{ id: string }>(
      `SELECT id
       FROM auth_sessions
       WHERE id = $1
         AND user_id = $2
         AND expires_at > NOW()
       LIMIT 1`,
      [payload.sid, payload.sub]
    );

    if (!activeSession.rows[0]) {
      throw new UnauthorizedException("انتهت جلسة الدخول أو تم إلغاؤها.");
    }

    request.authUser = {
      id: payload.sub,
      ...(typeof payload.email === "string" ? { email: payload.email } : {})
    };
    return true;
  }
}
