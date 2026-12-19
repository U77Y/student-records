-- Retain the five most recently replaced password hashes per account.
-- Passwords remain bcrypt hashes; plaintext credentials are never stored.
CREATE TABLE IF NOT EXISTS user_password_history (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  institution_id UUID NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_password_history_user_tenant_fk
    FOREIGN KEY (user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_password_history_recent
  ON user_password_history (user_id, institution_id, created_at DESC, id DESC);
