-- Configurable fee schedules, student assessments and an auditable adjustment ledger.
CREATE TABLE fee_schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  programme_name VARCHAR(180) NOT NULL,
  cohort_year SMALLINT NOT NULL CHECK (cohort_year BETWEEN 2000 AND 2200),
  academic_year VARCHAR(9) NOT NULL CHECK (academic_year ~ '^[0-9]{4}/[0-9]{4}$'),
  fee_code VARCHAR(60) NOT NULL,
  fee_name VARCHAR(180) NOT NULL,
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  due_date DATE,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'archived')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fee_schedules_id_institution_unique UNIQUE (id, institution_id),
  CONSTRAINT fee_schedules_identity_unique UNIQUE
    (institution_id, programme_name, cohort_year, academic_year, fee_code),
  CONSTRAINT fee_schedules_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_fee_schedules_institution_status
  ON fee_schedules (institution_id, status, academic_year, programme_name);

CREATE TABLE student_fee_assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  fee_schedule_id UUID NOT NULL,
  amount_due NUMERIC(14,2) NOT NULL CHECK (amount_due > 0),
  due_date DATE,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT student_fee_assessments_id_institution_unique UNIQUE (id, institution_id),
  CONSTRAINT student_fee_assessments_student_schedule_unique UNIQUE (student_id, fee_schedule_id),
  CONSTRAINT student_fee_assessments_student_tenant_fk
    FOREIGN KEY (student_id, institution_id)
    REFERENCES student_records (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_fee_assessments_schedule_tenant_fk
    FOREIGN KEY (fee_schedule_id, institution_id)
    REFERENCES fee_schedules (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_fee_assessments_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_student_fee_assessments_student
  ON student_fee_assessments (institution_id, student_id, created_at DESC);

CREATE TABLE student_fee_adjustments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  adjustment_type VARCHAR(10) NOT NULL CHECK (adjustment_type IN ('debit', 'credit')),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  reason VARCHAR(500) NOT NULL CHECK (length(trim(reason)) >= 5),
  reference VARCHAR(120),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT student_fee_adjustments_student_tenant_fk
    FOREIGN KEY (student_id, institution_id)
    REFERENCES student_records (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_fee_adjustments_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_student_fee_adjustments_student
  ON student_fee_adjustments (institution_id, student_id, created_at DESC);

CREATE OR REPLACE FUNCTION prevent_student_fee_ledger_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'student fee assessments and adjustments are append-only';
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER student_fee_assessments_no_update_delete
BEFORE UPDATE OR DELETE ON student_fee_assessments
FOR EACH ROW EXECUTE FUNCTION prevent_student_fee_ledger_mutation();

CREATE TRIGGER student_fee_adjustments_no_update_delete
BEFORE UPDATE OR DELETE ON student_fee_adjustments
FOR EACH ROW EXECUTE FUNCTION prevent_student_fee_ledger_mutation();

CREATE OR REPLACE VIEW student_fee_balances AS
WITH assessed AS (
  SELECT institution_id, student_id, SUM(amount_due)::numeric(14,2) AS assessed_amount
  FROM student_fee_assessments
  GROUP BY institution_id, student_id
),
paid AS (
  SELECT institution_id, student_id, SUM(amount)::numeric(14,2) AS verified_paid_amount
  FROM finance_payments
  WHERE student_id IS NOT NULL AND status = 'verified'
  GROUP BY institution_id, student_id
),
adjusted AS (
  SELECT institution_id, student_id,
    SUM(amount) FILTER (WHERE adjustment_type = 'debit')::numeric(14,2) AS debit_adjustments,
    SUM(amount) FILTER (WHERE adjustment_type = 'credit')::numeric(14,2) AS credit_adjustments
  FROM student_fee_adjustments
  GROUP BY institution_id, student_id
)
SELECT a.institution_id, a.student_id,
       a.assessed_amount,
       COALESCE(p.verified_paid_amount, 0)::numeric(14,2) AS verified_paid_amount,
       COALESCE(x.debit_adjustments, 0)::numeric(14,2) AS debit_adjustments,
       COALESCE(x.credit_adjustments, 0)::numeric(14,2) AS credit_adjustments,
       (a.assessed_amount + COALESCE(x.debit_adjustments, 0)
        - COALESCE(x.credit_adjustments, 0) - COALESCE(p.verified_paid_amount, 0))::numeric(14,2) AS balance
FROM assessed a
LEFT JOIN paid p ON p.institution_id = a.institution_id AND p.student_id = a.student_id
LEFT JOIN adjusted x ON x.institution_id = a.institution_id AND x.student_id = a.student_id;

INSERT INTO permissions (code, description) VALUES
  ('finance.fees.read', 'View institution fee schedules and student fee balances'),
  ('finance.fees.manage', 'Create fee schedules and assess fees to registered students'),
  ('finance.fees.adjust', 'Record audited student fee debit and credit adjustments')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'finance.fees.read'
WHERE r.code IN ('staff', 'hod')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN ('finance.fees.manage', 'finance.fees.adjust')
WHERE r.code = 'hod'
ON CONFLICT DO NOTHING;
