-- Link each new Finance payment to the authoritative Student Registry.
-- Existing records remain nullable until a staff-reviewed reconciliation maps them.
ALTER TABLE finance_payments
  ADD COLUMN student_id UUID;

ALTER TABLE finance_payments
  ADD CONSTRAINT finance_payments_student_tenant_fk
    FOREIGN KEY (student_id, institution_id)
    REFERENCES student_records (id, institution_id) ON DELETE RESTRICT;

CREATE INDEX idx_finance_payments_student_id
  ON finance_payments (institution_id, student_id)
  WHERE student_id IS NOT NULL;
