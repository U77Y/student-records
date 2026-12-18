-- Finance payment register: records submissions and verification history.
-- This does not calculate student debt or claim direct bank verification.
CREATE TABLE IF NOT EXISTS finance_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  department_id UUID NOT NULL REFERENCES departments(id),
  student_reference VARCHAR(100) NOT NULL,
  student_name VARCHAR(180) NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  currency CHAR(3) NOT NULL DEFAULT 'TZS' CHECK (currency = 'TZS'),
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('bank', 'mobile_money', 'cash', 'other')),
  payment_reference VARCHAR(120),
  payment_date DATE NOT NULL,
  evidence_url TEXT,
  notes VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'verified', 'rejected')),
  submitted_by UUID NOT NULL REFERENCES users(id),
  reviewed_by UUID REFERENCES users(id),
  reviewed_at TIMESTAMPTZ,
  review_note VARCHAR(500),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (
    (payment_method IN ('bank', 'mobile_money') AND payment_reference IS NOT NULL AND length(trim(payment_reference)) > 0)
    OR payment_method IN ('cash', 'other')
  )
);

CREATE INDEX IF NOT EXISTS idx_finance_payments_institution_created
  ON finance_payments(institution_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_finance_payments_institution_status
  ON finance_payments(institution_id, status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_finance_payments_student
  ON finance_payments(institution_id, student_reference);
CREATE UNIQUE INDEX IF NOT EXISTS idx_finance_payments_unique_reference
  ON finance_payments(institution_id, payment_method, payment_reference)
  WHERE payment_reference IS NOT NULL;

CREATE TABLE IF NOT EXISTS finance_payment_events (
  id BIGSERIAL PRIMARY KEY,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  payment_id UUID NOT NULL REFERENCES finance_payments(id) ON DELETE RESTRICT,
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  event_type VARCHAR(30) NOT NULL CHECK (event_type IN ('submitted', 'verified', 'rejected')),
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_finance_payment_events_payment
  ON finance_payment_events(institution_id, payment_id, created_at DESC);

INSERT INTO permissions (code, description) VALUES
  ('finance.payments.read', 'View payment submissions in the assigned finance department'),
  ('finance.payments.create', 'Submit payment records in the assigned finance department'),
  ('finance.payments.review', 'Verify or reject pending payment submissions in the assigned finance department')
ON CONFLICT (code) DO NOTHING;

-- Finance workflows are additionally restricted in the API to accounts assigned
-- to the Finance & Accounting department. Generic staff/HOD accounts elsewhere
-- cannot access these routes just because they share a role.
INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN ('finance.payments.read', 'finance.payments.create')
WHERE r.code IN ('staff', 'hod')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'finance.payments.review'
WHERE r.code = 'hod'
ON CONFLICT DO NOTHING;

-- Preserve the event stream as append-only application history.
CREATE OR REPLACE FUNCTION prevent_finance_payment_event_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'finance payment events are append-only';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS finance_payment_events_no_update ON finance_payment_events;
CREATE TRIGGER finance_payment_events_no_update
BEFORE UPDATE OR DELETE ON finance_payment_events
FOR EACH ROW EXECUTE FUNCTION prevent_finance_payment_event_mutation();
