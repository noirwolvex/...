import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { jwtVerify } from "jose";
import type { Request } from "express";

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

  constructor(config: ConfigService) {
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

    try {
      const { payload } = await jwtVerify(match[1], this.secret, {
        algorithms: ["HS256"],
        issuer: this.issuer,
        audience: this.audience,
        requiredClaims: ["sub", "iat", "exp"]
      });

      if (typeof payload.sub !== "string") {
        throw new UnauthorizedException("رمز الدخول غير صالح.");
      }

      request.authUser = {
        id: payload.sub,
        ...(typeof payload.email === "string" ? { email: payload.email } : {})
      };
      return true;
    } catch {
      throw new UnauthorizedException("انتهت جلسة الدخول أو أن رمزها غير صالح.");
    }
  }
}