-- Pending MFA enrollment secrets expire so abandoned setup sessions cannot be completed indefinitely.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS mfa_pending_secret_created_at TIMESTAMPTZ;
