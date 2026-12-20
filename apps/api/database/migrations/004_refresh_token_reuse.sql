CREATE TABLE IF NOT EXISTS auth_refresh_token_history (
  token_hash CHAR(64) PRIMARY KEY,
  session_id UUID NOT NULL REFERENCES auth_sessions(id) ON DELETE CASCADE,
  consumed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS auth_refresh_token_history_session_idx
  ON auth_refresh_token_history (session_id);
