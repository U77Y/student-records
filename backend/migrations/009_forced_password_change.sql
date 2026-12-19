-- Force newly provisioned and reset accounts to choose their own password before using the system.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE;

CREATE INDEX IF NOT EXISTS idx_users_must_change_password
  ON users (institution_id, must_change_password)
  WHERE must_change_password = TRUE;
