-- Enforce tenant ownership for staff-account requests and make audit history append-only.
ALTER TABLE staff_account_requests
  ADD CONSTRAINT staff_requests_requester_tenant_fk
    FOREIGN KEY (requested_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT staff_requests_department_tenant_fk
    FOREIGN KEY (department_id, institution_id)
    REFERENCES departments (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT staff_requests_reviewer_tenant_fk
    FOREIGN KEY (reviewed_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT;

CREATE OR REPLACE FUNCTION prevent_audit_log_mutation()
RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'audit_logs is append-only; UPDATE and DELETE are prohibited'
    USING ERRCODE = '55000';
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS audit_logs_no_update_delete ON audit_logs;
CREATE TRIGGER audit_logs_no_update_delete
  BEFORE UPDATE OR DELETE ON audit_logs
  FOR EACH ROW EXECUTE FUNCTION prevent_audit_log_mutation();
