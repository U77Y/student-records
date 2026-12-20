-- NEMAHAI admission identity, NACTVET cross-reference, semester fee cycles and exam controls.
CREATE SEQUENCE nemahai_student_id_seq START WITH 1;
ALTER TABLE student_records
  ADD COLUMN nemahai_student_id VARCHAR(32),
  ADD COLUMN nactvet_number VARCHAR(100);

UPDATE student_records
SET nemahai_student_id = 'NEM-' || to_char(created_at, 'YYYY') || '-' ||
  lpad(nextval('nemahai_student_id_seq')::text, 6, '0')
WHERE nemahai_student_id IS NULL;

ALTER TABLE student_records
  ALTER COLUMN nemahai_student_id SET NOT NULL,
  ALTER COLUMN nemahai_student_id SET DEFAULT
    ('NEM-' || to_char(CURRENT_TIMESTAMP, 'YYYY') || '-' ||
     lpad(nextval('nemahai_student_id_seq')::text, 6, '0'));

CREATE UNIQUE INDEX student_records_nemahai_student_id_unique
  ON student_records (institution_id, nemahai_student_id);
CREATE UNIQUE INDEX student_records_nactvet_number_unique
  ON student_records (institution_id, upper(trim(nactvet_number)))
  WHERE nactvet_number IS NOT NULL AND length(trim(nactvet_number)) > 0;

ALTER TABLE student_records
  ADD CONSTRAINT student_records_nactvet_number_not_blank
  CHECK (nactvet_number IS NULL OR length(trim(nactvet_number)) > 0);

CREATE TABLE fee_programme_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  programme_name VARCHAR(180) NOT NULL,
  cohort_year SMALLINT NOT NULL CHECK (cohort_year BETWEEN 2000 AND 2200),
  academic_year VARCHAR(9) NOT NULL CHECK (academic_year ~ '^[0-9]{4}/[0-9]{4}$'),
  total_tuition NUMERIC(14,2) NOT NULL CHECK (total_tuition > 0),
  school_fee_per_semester NUMERIC(14,2) NOT NULL CHECK (school_fee_per_semester > 0),
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT fee_programme_plans_id_tenant_unique UNIQUE (id,institution_id),
  CONSTRAINT fee_programme_plans_identity_unique
    UNIQUE (institution_id,programme_name,cohort_year,academic_year),
  CONSTRAINT fee_programme_plans_creator_tenant_fk
    FOREIGN KEY (created_by,institution_id) REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_fee_programme_plans_lookup
  ON fee_programme_plans(institution_id,programme_name,cohort_year,academic_year,status);

CREATE TABLE academic_semester_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  academic_year VARCHAR(9) NOT NULL CHECK (academic_year ~ '^[0-9]{4}/[0-9]{4}$'),
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 3),
  year_of_study SMALLINT NOT NULL CHECK (year_of_study BETWEEN 1 AND 10),
  status VARCHAR(20) NOT NULL DEFAULT 'registered'
    CHECK (status IN ('registered','deferred','completed','withdrawn')),
  due_date DATE,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_semester_enrollments_id_tenant_unique UNIQUE (id,institution_id),
  CONSTRAINT academic_semester_enrollments_identity_unique
    UNIQUE (institution_id,student_id,academic_year,semester_number),
  CONSTRAINT academic_semester_enrollments_student_tenant_fk
    FOREIGN KEY (student_id,institution_id) REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_semester_enrollments_creator_tenant_fk
    FOREIGN KEY (created_by,institution_id) REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_academic_semester_enrollments_student
  ON academic_semester_enrollments(institution_id,student_id,academic_year,semester_number);

CREATE TABLE student_semester_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  enrollment_id UUID NOT NULL,
  student_id UUID NOT NULL,
  fee_plan_id UUID NOT NULL,
  academic_year VARCHAR(9) NOT NULL,
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 3),
  year_of_study SMALLINT NOT NULL CHECK (year_of_study BETWEEN 1 AND 10),
  tuition_percentage NUMERIC(5,2) NOT NULL CHECK (tuition_percentage IN (50.00,30.00,20.00)),
  tuition_due NUMERIC(14,2) NOT NULL CHECK (tuition_due >= 0),
  school_fee_due NUMERIC(14,2) NOT NULL CHECK (school_fee_due >= 0),
  total_due NUMERIC(14,2) GENERATED ALWAYS AS (tuition_due + school_fee_due) STORED,
  due_date DATE,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT student_semester_accounts_id_tenant_unique UNIQUE (id,institution_id),
  CONSTRAINT student_semester_accounts_enrollment_unique UNIQUE (enrollment_id),
  CONSTRAINT student_semester_accounts_enrollment_tenant_fk
    FOREIGN KEY (enrollment_id,institution_id) REFERENCES academic_semester_enrollments(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_semester_accounts_student_tenant_fk
    FOREIGN KEY (student_id,institution_id) REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_semester_accounts_plan_tenant_fk
    FOREIGN KEY (fee_plan_id,institution_id) REFERENCES fee_programme_plans(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_semester_accounts_creator_tenant_fk
    FOREIGN KEY (created_by,institution_id) REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_student_semester_accounts_student
  ON student_semester_accounts(institution_id,student_id,academic_year,semester_number);

CREATE OR REPLACE FUNCTION prevent_semester_fee_account_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'semester fee accounts are immutable financial snapshots';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER student_semester_accounts_no_update_delete
BEFORE UPDATE OR DELETE ON student_semester_accounts
FOR EACH ROW EXECUTE FUNCTION prevent_semester_fee_account_mutation();

CREATE TABLE finance_fee_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  academic_year VARCHAR(9) NOT NULL CHECK (academic_year ~ '^[0-9]{4}/[0-9]{4}$'),
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 3),
  override_scope VARCHAR(30) NOT NULL CHECK (override_scope IN ('exam_number','exam_eligibility')),
  reason VARCHAR(500) NOT NULL CHECK (length(trim(reason)) >= 10),
  approved_by UUID NOT NULL,
  approved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT finance_fee_overrides_id_tenant_unique UNIQUE (id,institution_id),
  CONSTRAINT finance_fee_overrides_student_tenant_fk
    FOREIGN KEY (student_id,institution_id) REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT finance_fee_overrides_approver_tenant_fk
    FOREIGN KEY (approved_by,institution_id) REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_finance_fee_overrides_student
  ON finance_fee_overrides(institution_id,student_id,academic_year,semester_number,approved_at DESC);

CREATE OR REPLACE FUNCTION prevent_finance_fee_override_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'finance fee overrides are append-only';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER finance_fee_overrides_no_update_delete
BEFORE UPDATE OR DELETE ON finance_fee_overrides
FOR EACH ROW EXECUTE FUNCTION prevent_finance_fee_override_mutation();

CREATE SEQUENCE nemahai_exam_number_seq START WITH 1;
CREATE TABLE student_exam_numbers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  enrollment_id UUID NOT NULL,
  academic_year VARCHAR(9) NOT NULL,
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 3),
  exam_number VARCHAR(40) NOT NULL,
  issued_by UUID NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  override_id UUID,
  CONSTRAINT student_exam_numbers_id_tenant_unique UNIQUE (id,institution_id),
  CONSTRAINT student_exam_numbers_identity_unique UNIQUE (institution_id,student_id,academic_year,semester_number),
  CONSTRAINT student_exam_numbers_number_unique UNIQUE (institution_id,exam_number),
  CONSTRAINT student_exam_numbers_student_tenant_fk
    FOREIGN KEY (student_id,institution_id) REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_exam_numbers_enrollment_tenant_fk
    FOREIGN KEY (enrollment_id,institution_id) REFERENCES academic_semester_enrollments(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_exam_numbers_issuer_tenant_fk
    FOREIGN KEY (issued_by,institution_id) REFERENCES users(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_exam_numbers_override_tenant_fk
    FOREIGN KEY (override_id,institution_id) REFERENCES finance_fee_overrides(id,institution_id) ON DELETE RESTRICT
);
CREATE OR REPLACE FUNCTION prevent_student_exam_number_mutation()
RETURNS trigger AS $exam_fn$
BEGIN
  RAISE EXCEPTION 'issued examination numbers are immutable';
END;
$exam_fn$ LANGUAGE plpgsql;
CREATE TRIGGER student_exam_numbers_no_update_delete
BEFORE UPDATE OR DELETE ON student_exam_numbers
FOR EACH ROW EXECUTE FUNCTION prevent_student_exam_number_mutation();

CREATE INDEX idx_student_exam_numbers_student
  ON student_exam_numbers(institution_id,student_id,academic_year,semester_number);

CREATE TABLE exam_slip_print_events (
  id BIGSERIAL PRIMARY KEY,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  exam_number_id UUID NOT NULL REFERENCES student_exam_numbers(id) ON DELETE RESTRICT,
  student_id UUID NOT NULL,
  printed_by UUID NOT NULL,
  printed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT exam_slip_print_events_student_tenant_fk
    FOREIGN KEY (student_id,institution_id) REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT exam_slip_print_events_printer_tenant_fk
    FOREIGN KEY (printed_by,institution_id) REFERENCES users(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT exam_slip_print_events_exam_tenant_fk
    FOREIGN KEY (exam_number_id,institution_id) REFERENCES student_exam_numbers(id,institution_id) ON DELETE RESTRICT
);
CREATE INDEX idx_exam_slip_print_events_exam
  ON exam_slip_print_events(institution_id,exam_number_id,printed_at DESC);

CREATE OR REPLACE FUNCTION prevent_exam_slip_print_event_mutation()
RETURNS trigger AS $$
BEGIN
  RAISE EXCEPTION 'exam slip print events are append-only';
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER exam_slip_print_events_no_update_delete
BEFORE UPDATE OR DELETE ON exam_slip_print_events
FOR EACH ROW EXECUTE FUNCTION prevent_exam_slip_print_event_mutation();

-- Include immutable semester charges in the institution-wide outstanding balance.
CREATE OR REPLACE VIEW student_fee_balances AS
WITH assessed AS (
  SELECT institution_id,student_id,SUM(amount_due)::numeric(14,2) AS assessed_amount
  FROM student_fee_assessments GROUP BY institution_id,student_id
  UNION ALL
  SELECT institution_id,student_id,SUM(total_due)::numeric(14,2) AS assessed_amount
  FROM student_semester_accounts GROUP BY institution_id,student_id
),
assessed_total AS (
  SELECT institution_id,student_id,SUM(assessed_amount)::numeric(14,2) AS assessed_amount
  FROM assessed GROUP BY institution_id,student_id
),
paid AS (
  SELECT institution_id,student_id,SUM(amount)::numeric(14,2) AS verified_paid_amount
  FROM finance_payments WHERE student_id IS NOT NULL AND status='verified'
  GROUP BY institution_id,student_id
),
adjusted AS (
  SELECT institution_id,student_id,
    SUM(amount) FILTER (WHERE adjustment_type='debit')::numeric(14,2) AS debit_adjustments,
    SUM(amount) FILTER (WHERE adjustment_type='credit')::numeric(14,2) AS credit_adjustments
  FROM student_fee_adjustments GROUP BY institution_id,student_id
)
SELECT a.institution_id,a.student_id,a.assessed_amount,
  COALESCE(p.verified_paid_amount,0)::numeric(14,2) AS verified_paid_amount,
  COALESCE(x.debit_adjustments,0)::numeric(14,2) AS debit_adjustments,
  COALESCE(x.credit_adjustments,0)::numeric(14,2) AS credit_adjustments,
  (a.assessed_amount+COALESCE(x.debit_adjustments,0)-COALESCE(x.credit_adjustments,0)
    -COALESCE(p.verified_paid_amount,0))::numeric(14,2) AS balance
FROM assessed_total a
LEFT JOIN paid p ON p.institution_id=a.institution_id AND p.student_id=a.student_id
LEFT JOIN adjusted x ON x.institution_id=a.institution_id AND x.student_id=a.student_id;

INSERT INTO permissions (code,description) VALUES
  ('academic.enrollment.manage','Register students for an academic semester'),
  ('academic.exam.issue','Issue student examination numbers'),
  ('academic.exam.print','Print eligible student examination slips'),
  ('academic.exam.read','View examination eligibility and issued examination numbers'),
  ('finance.fees.override','Approve audited finance exceptions for examination number or examination eligibility')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p
  ON p.code IN ('academic.enrollment.manage','academic.exam.issue','academic.exam.print','academic.exam.read')
WHERE r.code IN ('owner','admin','hod')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p
  ON p.code='finance.fees.override'
WHERE r.code IN ('owner','admin','hod')
ON CONFLICT DO NOTHING;
