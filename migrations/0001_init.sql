CREATE TABLE IF NOT EXISTS oauth_states (
  state_hash TEXT PRIMARY KEY,
  browser_hash TEXT NOT NULL,
  code_verifier TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS invitation_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  github_user_id INTEGER NOT NULL,
  github_login TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('processing', 'sent', 'failed')),
  github_invitation_id INTEGER
);

CREATE INDEX IF NOT EXISTS invitation_attempts_user_time
  ON invitation_attempts (github_user_id, created_at);
CREATE INDEX IF NOT EXISTS invitation_attempts_time
  ON invitation_attempts (created_at);
