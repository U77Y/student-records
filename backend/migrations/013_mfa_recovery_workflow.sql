-- Controlled recovery when a user loses every authenticator and recovery code.
CREATE TABLE IF NOT EXISTS mfa_reset_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  target_user_id UUID NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT mfa_reset_request_target_tenant_fk
    FOREIGN KEY (target_user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT mfa_reset_request_reviewer_tenant_fk
    FOREIGN KEY (reviewed_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_mfa_reset_requests_institution_status
  ON mfa_reset_requests (institution_id, status, created_at ASC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_mfa_reset_one_pending_per_target
  ON mfa_reset_requests (institution_id, target_user_id)
  WHERE status = 'pending';

INSERT INTO permissions (code, description) VALUES
  ('mfa.reset.review_staff', 'Review MFA recovery requests for HOD and staff accounts'),
  ('mfa.reset.review_admin', 'Review MFA recovery requests for administrator accounts')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'mfa.reset.review_staff'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'mfa.reset.review_admin'
WHERE r.code = 'owner'
ON CONFLICT DO NOTHING;
