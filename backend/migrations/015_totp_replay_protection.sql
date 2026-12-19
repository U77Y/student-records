-- Prevent reuse of a TOTP time-step across concurrent or repeated authentications.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS mfa_last_totp_step BIGINT;
