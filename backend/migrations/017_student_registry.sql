-- PostgreSQL-backed student master registry with institution-scoped placement history.
-- Personal identifiers such as NIDA, DOB, guardian details and health data are
-- intentionally excluded until NEMAHAI approves their purpose and safeguards.

CREATE TABLE student_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  registration_number VARCHAR(100) NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100),
  last_name VARCHAR(100) NOT NULL,
  student_status VARCHAR(20) NOT NULL DEFAULT 'enrolled'
    CHECK (student_status IN ('enrolled', 'deferred', 'withdrawn', 'completed')),
  created_by UUID NOT NULL,
  updated_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT student_records_registration_unique UNIQUE (institution_id, registration_number),
  CONSTRAINT student_records_id_institution_unique UNIQUE (id, institution_id),
  CONSTRAINT student_records_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_records_updater_tenant_fk
    FOREIGN KEY (updated_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);

CREATE INDEX idx_student_records_institution_name
  ON student_records (institution_id, last_name, first_name);

CREATE TABLE student_placements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  campus_name VARCHAR(180) NOT NULL,
  programme_name VARCHAR(180) NOT NULL,
  cohort_year SMALLINT NOT NULL CHECK (cohort_year BETWEEN 2000 AND 2200),
  effective_from TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  effective_to TIMESTAMPTZ,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT student_placements_date_range CHECK (effective_to IS NULL OR effective_to > effective_from),
  CONSTRAINT student_placements_student_tenant_fk
    FOREIGN KEY (student_id, institution_id)
    REFERENCES student_records (id, institution_id) ON DELETE RESTRICT,
  CONSTRAINT student_placements_creator_tenant_fk
    FOREIGN KEY (created_by, institution_id)
    REFERENCES users (id, institution_id) ON DELETE RESTRICT
);

CREATE UNIQUE INDEX idx_student_placements_one_current
  ON student_placements (student_id)
  WHERE effective_to IS NULL;

CREATE INDEX idx_student_placements_institution_student
  ON student_placements (institution_id, student_id, effective_from DESC);

INSERT INTO permissions (code, description) VALUES
  ('students.read', 'View institution student registry records'),
  ('students.create', 'Register students in the institution registry'),
  ('students.update', 'Update student identity and placement records')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code IN ('students.read', 'students.create', 'students.update')
WHERE r.code IN ('owner', 'admin')
ON CONFLICT DO NOTHING;
