-- Extend account provisioning with explicit approval requests and role permissions.
ALTER TABLE users ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS approved_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS approved_at TIMESTAMPTZ;

CREATE TABLE IF NOT EXISTS staff_account_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  requested_by UUID NOT NULL REFERENCES users(id),
  department_id UUID NOT NULL REFERENCES departments(id),
  full_name VARCHAR(180) NOT NULL,
  username VARCHAR(100) NOT NULL,
  requested_role_code VARCHAR(60) NOT NULL DEFAULT 'staff'
    CHECK (requested_role_code IN ('staff', 'hod')),
  reason VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (institution_id, username)
);
CREATE INDEX IF NOT EXISTS idx_staff_requests_institution_status
  ON staff_account_requests(institution_id, status, created_at DESC);

INSERT INTO permissions (code, description) VALUES
  ('admins.create', 'Create institution administrator accounts'),
  ('staff.create', 'Create staff and HOD accounts'),
  ('staff.request', 'Request staff accounts for an assigned department'),
  ('staff_requests.read', 'View staff account requests'),
  ('staff_requests.review', 'Approve or reject staff account requests')
ON CONFLICT (code) DO NOTHING;
