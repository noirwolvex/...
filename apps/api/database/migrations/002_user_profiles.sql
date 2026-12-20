CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  username VARCHAR(24) NOT NULL,
  bio VARCHAR(160) NOT NULL DEFAULT '',
  avatar_url TEXT,
  country_code CHAR(2) NOT NULL DEFAULT 'BH',
  city VARCHAR(64) NOT NULL DEFAULT '',
  preferred_language VARCHAR(2) NOT NULL DEFAULT 'ar',
  account_visibility VARCHAR(10) NOT NULL DEFAULT 'public',
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_profiles_username_format
    CHECK (username ~ '^[a-z0-9_]{3,24}$'),
  CONSTRAINT user_profiles_country_code_format
    CHECK (country_code ~ '^[A-Z]{2}$'),
  CONSTRAINT user_profiles_language_allowed
    CHECK (preferred_language IN ('ar', 'en')),
  CONSTRAINT user_profiles_visibility_allowed
    CHECK (account_visibility IN ('public', 'private'))
);

CREATE UNIQUE INDEX IF NOT EXISTS user_profiles_username_lower_unique
  ON user_profiles (LOWER(username));