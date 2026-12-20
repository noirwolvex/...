import {
  ConflictException,
  Injectable,
  NotFoundException
} from "@nestjs/common";
import type { QueryResultRow } from "pg";
import { DatabaseService } from "../database/database.service";
import type { SaveProfileDto } from "./dto/save-profile.dto";

interface AccountRow extends QueryResultRow {
  id: string;
  email: string;
  display_name: string;
}

interface ProfileRow extends QueryResultRow {
  username: string;
  bio: string;
  avatar_url: string | null;
  country_code: string;
  city: string;
  preferred_language: "ar" | "en";
  account_visibility: "public" | "private";
  onboarding_completed: boolean;
}

export interface PublicProfile {
  username: string;
  bio: string;
  avatarUrl: string | null;
  countryCode: string;
  city: string;
  preferredLanguage: "ar" | "en";
  accountVisibility: "public" | "private";
  onboardingCompleted: boolean;
}

@Injectable()
export class UsersService {
  constructor(private readonly database: DatabaseService) {}

  async getCurrentAccount(userId: string) {
    const userResult = await this.database.query<AccountRow>(
      `SELECT id, email, display_name
       FROM users
       WHERE id = $1
       LIMIT 1`,
      [userId]
    );

    const user = userResult.rows[0];
    if (!user) {
      throw new NotFoundException("لم يتم العثور على الحساب.");
    }

    const profileResult = await this.database.query<ProfileRow>(
      `SELECT username, bio, avatar_url, country_code, city,
              preferred_language, account_visibility, onboarding_completed
       FROM user_profiles
       WHERE user_id = $1
       LIMIT 1`,
      [userId]
    );

    return {
      user: {
        id: user.id,
        email: user.email,
        displayName: user.display_name
      },
      profile: profileResult.rows[0]
        ? this.toPublicProfile(profileResult.rows[0])
        : null
    };
  }

  async saveCurrentProfile(userId: string, input: SaveProfileDto) {
    const username = input.username.toLowerCase();
    const displayName = input.displayName.trim();
    const bio = (input.bio ?? "").trim();
    const countryCode = input.countryCode.toUpperCase();
    const city = input.city.trim();

    try {
      await this.database.transaction(async (client) => {
        const userExists = await client.query<{ id: string }>(
          "SELECT id FROM users WHERE id = $1 FOR UPDATE",
          [userId]
        );

        if (!userExists.rows[0]) {
          throw new NotFoundException("لم يتم العثور على الحساب.");
        }

        await client.query(
          `UPDATE users
           SET display_name = $1, updated_at = NOW()
           WHERE id = $2`,
          [displayName, userId]
        );

        await client.query(
          `INSERT INTO user_profiles (
             user_id, username, bio, country_code, city,
             preferred_language, account_visibility,
             onboarding_completed, created_at, updated_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, TRUE, NOW(), NOW())
           ON CONFLICT (user_id) DO UPDATE SET
             username = EXCLUDED.username,
             bio = EXCLUDED.bio,
             country_code = EXCLUDED.country_code,
             city = EXCLUDED.city,
             preferred_language = EXCLUDED.preferred_language,
             account_visibility = EXCLUDED.account_visibility,
             onboarding_completed = TRUE,
             updated_at = NOW()`,
          [
            userId,
            username,
            bio,
            countryCode,
            city,
            input.preferredLanguage,
            input.accountVisibility
          ]
        );
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === "23505"
      ) {
        throw new ConflictException("اسم المستخدم مستخدم بالفعل. اختر اسماً آخر.");
      }
      throw error;
    }

    return this.getCurrentAccount(userId);
  }

  private toPublicProfile(row: ProfileRow): PublicProfile {
    return {
      username: row.username,
      bio: row.bio,
      avatarUrl: row.avatar_url,
      countryCode: row.country_code,
      city: row.city,
      preferredLanguage: row.preferred_language,
      accountVisibility: row.account_visibility,
      onboardingCompleted: row.onboarding_completed
    };
  }
}