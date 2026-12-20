CREATE TABLE IF NOT EXISTS email_verification_challenges (
  email TEXT PRIMARY KEY,
  code_hash CHAR(64) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  attempt_count SMALLINT NOT NULL DEFAULT 0
    CHECK (attempt_count BETWEEN 0 AND 5),
  last_sent_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  sent_count SMALLINT NOT NULL DEFAULT 1
    CHECK (sent_count BETWEEN 0 AND 3),
  window_started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS email_verification_challenges_expiry_idx
  ON email_verification_challenges (expires_at);
