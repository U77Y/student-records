-- Authenticator-based MFA (TOTP) with encrypted secrets and one-time recovery codes.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS mfa_secret_encrypted TEXT,
  ADD COLUMN IF NOT EXISTS mfa_pending_secret_encrypted TEXT,
  ADD COLUMN IF NOT EXISTS mfa_enabled_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS user_mfa_recovery_codes (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  institution_id UUID NOT NULL,
  code_hash TEXT NOT NULL,
  used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_mfa_recovery_codes_user_tenant_fk
    FOREIGN KEY (user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_user_mfa_recovery_codes_unused
  ON user_mfa_recovery_codes (user_id, institution_id, id)
  WHERE used_at IS NULL;
