import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { ConfigService } from "@nestjs/config";
import helmet from "helmet";
import { rateLimit } from "express-rate-limit";
import { AppModule } from "./app.module";

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const config = app.get(ConfigService);
  const expressApp = app.getHttpAdapter().getInstance();

  app.use(helmet());

  const trustProxy = config.get<string>("TRUST_PROXY") === "true";
  if (trustProxy) {
    expressApp.set("trust proxy", 1);
  }

  const makeLimiter = (windowMs: number, limit: number, message: string) =>
    rateLimit({
      windowMs,
      limit,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      message: {
        statusCode: 429,
        error: "Too Many Requests",
        message
      }
    });

  app.use(
    "/v1/auth",
    makeLimiter(15 * 60 * 1000, 60, "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً.")
  );
  app.use(
    "/v1/auth/login",
    makeLimiter(15 * 60 * 1000, 8, "محاولات تسجيل دخول كثيرة. حاول لاحقاً.")
  );
  app.use(
    "/v1/auth/register",
    makeLimiter(15 * 60 * 1000, 8, "طلبات تسجيل كثيرة. حاول بعد قليل.")
  );
  app.use(
    "/v1/auth/verify-email",
    makeLimiter(15 * 60 * 1000, 10, "محاولات تحقق كثيرة. حاول لاحقاً.")
  );
  app.use(
    "/v1/auth/resend-verification",
    makeLimiter(60 * 60 * 1000, 5, "طلبات إعادة إرسال كثيرة. حاول لاحقاً.")
  );

  const allowedOrigins = (config.get<string>("CORS_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    credentials: true,
    origin: (
      origin: string | undefined,
      callback: (error: Error | null, allow?: boolean | string | RegExp | Array<string | RegExp>) => void
    ) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error("Origin is not allowed by CORS"));
    }
  });

  app.setGlobalPrefix("v1");
  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
    transformOptions: { enableImplicitConversion: true }
  }));

  const port = Number(config.get<string>("PORT") ?? 4000);
  await app.listen(port, "0.0.0.0");
  console.log(`Social Platform API listening on port ${port}`);
}

void bootstrap();
