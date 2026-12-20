-- Link one authenticated student portal account to each permanent Student Registry record.
-- Preserve the exact student identity and placement shown on an issued Exam Slip.
ALTER TABLE student_exam_numbers
  ADD COLUMN student_name_snapshot VARCHAR(180),
  ADD COLUMN nemahai_student_id_snapshot VARCHAR(32),
  ADD COLUMN nactvet_number_snapshot VARCHAR(100),
  ADD COLUMN registration_number_snapshot VARCHAR(100),
  ADD COLUMN programme_name_snapshot VARCHAR(180),
  ADD COLUMN campus_name_snapshot VARCHAR(180),
  ADD COLUMN year_of_study_snapshot SMALLINT;
ALTER TABLE users
  ADD COLUMN student_id UUID;

ALTER TABLE users
  ADD CONSTRAINT users_student_tenant_fk
  FOREIGN KEY (student_id, institution_id)
  REFERENCES student_records (id, institution_id)
  ON DELETE RESTRICT;

CREATE UNIQUE INDEX users_student_portal_account_unique
  ON users (institution_id, student_id)
  WHERE student_id IS NOT NULL;

CREATE INDEX idx_users_student_portal
  ON users (institution_id, student_id)
  WHERE student_id IS NOT NULL;

INSERT INTO permissions (code, description) VALUES
  ('students.portal.manage', 'Provision and reset linked student portal accounts'),
  ('student.portal.access', 'Access the authenticated student self-service portal')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'students.portal.manage'
WHERE r.code IN ('owner', 'admin')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'student.portal.access'
WHERE r.code = 'student'
ON CONFLICT DO NOTHING;
