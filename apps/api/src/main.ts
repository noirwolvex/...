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
  app.use("/v1/auth", rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 25,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: {
      statusCode: 429,
      error: "Too Many Requests",
      message: "محاولات كثيرة. انتظر قليلاً ثم حاول مجدداً."
    }
  }));

  const trustProxy = config.get<string>("TRUST_PROXY") === "true";
  if (trustProxy) {
    expressApp.set("trust proxy", 1);
  }

  const allowedOrigins = (config.get<string>("CORS_ORIGINS") ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    credentials: true,
    origin: (origin: string | undefined, callback: (error: Error | null, allow?: boolean | string | RegExp | Array<string | RegExp>) => void) => {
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