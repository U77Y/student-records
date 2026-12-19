-- Enforce institution ownership for identity and organizational relationships.
-- Existing mismatches abort the migration instead of silently reassigning records.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN users u ON u.id = ur.user_id
    JOIN roles r ON r.id = ur.role_id
    WHERE u.institution_id <> r.institution_id
  ) THEN
    RAISE EXCEPTION 'Cross-institution user_roles rows exist; reconcile them before migration 016';
  END IF;
  IF EXISTS (
    SELECT 1 FROM user_departments ud
    JOIN users u ON u.id = ud.user_id
    JOIN departments d ON d.id = ud.department_id
    WHERE u.institution_id <> d.institution_id
  ) THEN
    RAISE EXCEPTION 'Cross-institution user_departments rows exist; reconcile them before migration 016';
  END IF;
  IF EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN users actor ON actor.id = ur.assigned_by
    JOIN users target ON target.id = ur.user_id
    WHERE actor.institution_id <> target.institution_id
  ) THEN
    RAISE EXCEPTION 'Cross-institution user_roles assigners exist; reconcile them before migration 016';
  END IF;
  IF EXISTS (
    SELECT 1 FROM user_departments ud
    JOIN users actor ON actor.id = ud.assigned_by
    JOIN users target ON target.id = ud.user_id
    WHERE actor.institution_id <> target.institution_id
  ) THEN
    RAISE EXCEPTION 'Cross-institution user_departments assigners exist; reconcile them before migration 016';
  END IF;
  IF EXISTS (
    SELECT 1 FROM departments d JOIN users u ON u.id = d.created_by
    WHERE d.institution_id <> u.institution_id
  ) OR EXISTS (
    SELECT 1 FROM users target JOIN users actor ON actor.id = target.created_by
    WHERE target.institution_id <> actor.institution_id
  ) OR EXISTS (
    SELECT 1 FROM users target JOIN users actor ON actor.id = target.approved_by
    WHERE target.institution_id <> actor.institution_id
  ) OR EXISTS (
    SELECT 1 FROM audit_logs a JOIN users actor ON actor.id = a.actor_user_id
    WHERE a.institution_id <> actor.institution_id
  ) THEN
    RAISE EXCEPTION 'Cross-institution creator, approver, or audit actor references exist; reconcile them before migration 016';
  END IF;
END;
$$;

ALTER TABLE roles
  ADD CONSTRAINT roles_id_institution_unique UNIQUE (id, institution_id);

ALTER TABLE user_roles
  ADD COLUMN institution_id UUID;
UPDATE user_roles ur
SET institution_id = u.institution_id
FROM users u
WHERE u.id = ur.user_id;
ALTER TABLE user_roles
  ALTER COLUMN institution_id SET NOT NULL,
  ADD CONSTRAINT user_roles_user_tenant_fk
    FOREIGN KEY (user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE CASCADE,
  ADD CONSTRAINT user_roles_role_tenant_fk
    FOREIGN KEY (role_id, institution_id)
    REFERENCES roles (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT user_roles_assigner_tenant_fk
    FOREIGN KEY (assigned_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE SET NULL (assigned_by);

ALTER TABLE user_departments
  ADD COLUMN institution_id UUID;
UPDATE user_departments ud
SET institution_id = u.institution_id
FROM users u
WHERE u.id = ud.user_id;
ALTER TABLE user_departments
  ALTER COLUMN institution_id SET NOT NULL,
  ADD CONSTRAINT user_departments_user_tenant_fk
    FOREIGN KEY (user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE CASCADE,
  ADD CONSTRAINT user_departments_department_tenant_fk
    FOREIGN KEY (department_id, institution_id)
    REFERENCES departments (id, institution_id) ON DELETE RESTRICT,
  ADD CONSTRAINT user_departments_assigner_tenant_fk
    FOREIGN KEY (assigned_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE SET NULL (assigned_by);

-- Nullable actor/creator references must also belong to the same institution.
ALTER TABLE departments
  ADD CONSTRAINT departments_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE SET NULL (created_by);

ALTER TABLE users
  ADD CONSTRAINT users_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE SET NULL (created_by),
  ADD CONSTRAINT users_approver_tenant_fk
    FOREIGN KEY (approved_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE SET NULL (approved_by);

ALTER TABLE audit_logs
  ADD CONSTRAINT audit_logs_actor_tenant_fk
    FOREIGN KEY (actor_user_id, institution_id)
    REFERENCES users (id, institution_id) ON DELETE SET NULL (actor_user_id);
