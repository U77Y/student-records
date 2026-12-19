-- Controlled password-reset requests. Secrets are never stored in this table.
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS password_reset_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  requested_by UUID NOT NULL,
  target_user_id UUID NOT NULL,
  reason VARCHAR(500) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT password_reset_request_requester_tenant_fk
    FOREIGN KEY (requested_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT password_reset_request_target_tenant_fk
    FOREIGN KEY (target_user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT password_reset_request_reviewer_tenant_fk
    FOREIGN KEY (reviewed_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_password_reset_requests_institution_status
  ON password_reset_requests (institution_id, status, created_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_password_reset_one_pending_per_target
  ON password_reset_requests (institution_id, target_user_id)
  WHERE status = 'pending';

INSERT INTO permissions (code, description) VALUES
  ('password_reset.request', 'Request a password reset for own account'),
  ('password_reset.review_staff', 'Review password reset requests for HOD and staff accounts'),
  ('password_reset.review_admin', 'Review password reset requests for administrator accounts')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'password_reset.request'
WHERE r.code IN ('owner', 'admin', 'hod', 'staff')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'password_reset.review_staff'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'password_reset.review_admin'
WHERE r.code = 'owner'
ON CONFLICT DO NOTHING;

-- Account lifecycle controls follow the same Owner/Admin authority boundary.
INSERT INTO permissions (code, description) VALUES
  ('accounts.status.manage_staff', 'Suspend or reactivate HOD and staff accounts'),
  ('accounts.status.manage_admin', 'Suspend or reactivate administrator accounts')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'accounts.status.manage_staff'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'accounts.status.manage_admin'
WHERE r.code = 'owner'
ON CONFLICT DO NOTHING;


-- Audited activity visibility: Admins see HOD/Staff activity; Owners see all institution activity.
INSERT INTO permissions (code, description) VALUES
  ('audit.logs.read_staff', 'Read audit activity involving HOD and staff accounts'),
  ('audit.logs.read_all', 'Read all institution audit activity')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'audit.logs.read_staff'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'audit.logs.read_all'
WHERE r.code = 'owner'
ON CONFLICT DO NOTHING;
