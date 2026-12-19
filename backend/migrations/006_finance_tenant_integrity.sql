-- Enforce institution ownership at the database boundary for Finance records.
-- API tenant checks remain required; these composite foreign keys provide defense in depth.

ALTER TABLE departments
  ADD CONSTRAINT departments_id_institution_unique UNIQUE (id, institution_id);
ALTER TABLE users
  ADD CONSTRAINT users_id_institution_unique UNIQUE (id, institution_id);
ALTER TABLE finance_payments
  ADD CONSTRAINT finance_payments_id_institution_unique UNIQUE (id, institution_id);

ALTER TABLE finance_payments
  ADD CONSTRAINT finance_payments_department_tenant_fk
    FOREIGN KEY (department_id, institution_id)
    REFERENCES departments (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT finance_payments_submitter_tenant_fk
    FOREIGN KEY (submitted_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT finance_payments_reviewer_tenant_fk
    FOREIGN KEY (reviewed_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT;

ALTER TABLE finance_payment_events
  ADD CONSTRAINT finance_payment_events_payment_tenant_fk
    FOREIGN KEY (payment_id, institution_id)
    REFERENCES finance_payments (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT finance_payment_events_actor_tenant_fk
    FOREIGN KEY (actor_user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT;
