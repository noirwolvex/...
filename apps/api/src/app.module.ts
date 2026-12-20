import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DatabaseModule } from "./database/database.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { HealthController } from "./health.controller";

function validateEnvironment(config: Record<string, unknown>): Record<string, unknown> {
  const databaseUrl = config.DATABASE_URL;
  const accessSecret = config.JWT_ACCESS_SECRET;
  const verificationPepper = config.VERIFICATION_CODE_PEPPER;

  if (typeof databaseUrl !== "string" || !databaseUrl.startsWith("postgres")) {
    throw new Error("DATABASE_URL must be a PostgreSQL connection URL.");
  }
  if (typeof accessSecret !== "string" || accessSecret.length < 32) {
    throw new Error("JWT_ACCESS_SECRET must contain at least 32 characters.");
  }
  if (typeof verificationPepper !== "string" || verificationPepper.length < 32) {
    throw new Error("VERIFICATION_CODE_PEPPER must contain at least 32 characters.");
  }

  return config;
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnvironment
    }),
    DatabaseModule,
    AuthModule,
    UsersModule
  ],
  controllers: [HealthController]
})
export class AppModule {}