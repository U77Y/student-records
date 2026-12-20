-- Academic course catalog, teaching/assessment, mark history and published results.
CREATE TABLE academic_courses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  course_code VARCHAR(40) NOT NULL,
  course_name VARCHAR(180) NOT NULL,
  programme_name VARCHAR(180) NOT NULL,
  year_of_study SMALLINT NOT NULL CHECK (year_of_study BETWEEN 1 AND 10),
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 3),
  credit_units NUMERIC(5,2) NOT NULL CHECK (credit_units > 0),
  status VARCHAR(16) NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_courses_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT academic_courses_code_unique UNIQUE(institution_id,programme_name,course_code),
  CONSTRAINT academic_courses_creator_tenant_fk FOREIGN KEY(created_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE academic_course_offerings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  course_id UUID NOT NULL,
  academic_year VARCHAR(9) NOT NULL CHECK(academic_year ~ '^[0-9]{4}/[0-9]{4}$'),
  semester_number SMALLINT NOT NULL CHECK(semester_number BETWEEN 1 AND 3),
  year_of_study SMALLINT NOT NULL CHECK(year_of_study BETWEEN 1 AND 10),
  status VARCHAR(16) NOT NULL DEFAULT 'open' CHECK(status IN ('open','locked','published')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_course_offerings_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT academic_course_offerings_identity_unique UNIQUE(institution_id,course_id,academic_year,semester_number),
  CONSTRAINT academic_course_offerings_course_tenant_fk FOREIGN KEY(course_id,institution_id)
    REFERENCES academic_courses(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_course_offerings_creator_tenant_fk FOREIGN KEY(created_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE academic_course_enrollments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  semester_enrollment_id UUID NOT NULL,
  student_id UUID NOT NULL,
  offering_id UUID NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'enrolled' CHECK(status IN ('enrolled','dropped')),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_course_enrollments_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT academic_course_enrollments_offering_identity_unique UNIQUE(id,offering_id,institution_id),
  CONSTRAINT academic_course_enrollments_identity_unique UNIQUE(institution_id,semester_enrollment_id,offering_id),
  CONSTRAINT academic_course_enrollments_semester_tenant_fk FOREIGN KEY(semester_enrollment_id,institution_id)
    REFERENCES academic_semester_enrollments(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_course_enrollments_student_tenant_fk FOREIGN KEY(student_id,institution_id)
    REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_course_enrollments_offering_tenant_fk FOREIGN KEY(offering_id,institution_id)
    REFERENCES academic_course_offerings(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_course_enrollments_creator_tenant_fk FOREIGN KEY(created_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE academic_assessment_components (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  offering_id UUID NOT NULL,
  component_code VARCHAR(40) NOT NULL,
  component_name VARCHAR(120) NOT NULL,
  component_type VARCHAR(24) NOT NULL CHECK(component_type IN ('continuous','practical','final_exam','other')),
  max_score NUMERIC(7,2) NOT NULL CHECK(max_score > 0 AND max_score <= 1000),
  weight_percent NUMERIC(5,2) NOT NULL CHECK(weight_percent > 0 AND weight_percent <= 100),
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_assessment_components_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT academic_assessment_components_offering_identity_unique UNIQUE(id,offering_id,institution_id),
  CONSTRAINT academic_assessment_components_code_unique UNIQUE(institution_id,offering_id,component_code),
  CONSTRAINT academic_assessment_components_offering_tenant_fk FOREIGN KEY(offering_id,institution_id)
    REFERENCES academic_course_offerings(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_assessment_components_creator_tenant_fk FOREIGN KEY(created_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE academic_marks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  course_enrollment_id UUID NOT NULL,
  component_id UUID NOT NULL,
  offering_id UUID NOT NULL,
  score NUMERIC(7,2) NOT NULL CHECK(score >= 0),
  entered_by UUID NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_marks_identity_unique UNIQUE(institution_id,course_enrollment_id,component_id),
  CONSTRAINT academic_marks_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT academic_marks_enrollment_offering_fk FOREIGN KEY(course_enrollment_id,offering_id,institution_id)
    REFERENCES academic_course_enrollments(id,offering_id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_marks_component_offering_fk FOREIGN KEY(component_id,offering_id,institution_id)
    REFERENCES academic_assessment_components(id,offering_id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_marks_enterer_tenant_fk FOREIGN KEY(entered_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE academic_mark_events (
  id BIGSERIAL PRIMARY KEY,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  mark_id UUID NOT NULL,
  old_score NUMERIC(7,2),
  new_score NUMERIC(7,2) NOT NULL,
  reason VARCHAR(500) NOT NULL CHECK(length(trim(reason)) >= 5),
  actor_user_id UUID NOT NULL,
  recorded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_mark_events_mark_tenant_fk FOREIGN KEY(mark_id,institution_id)
    REFERENCES academic_marks(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_mark_events_actor_tenant_fk FOREIGN KEY(actor_user_id,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE OR REPLACE FUNCTION prevent_academic_mark_event_mutation()
RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'academic mark events are append-only'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER academic_mark_events_no_update_delete BEFORE UPDATE OR DELETE ON academic_mark_events
FOR EACH ROW EXECUTE FUNCTION prevent_academic_mark_event_mutation();
CREATE TABLE academic_grading_scales (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  grade_code VARCHAR(8) NOT NULL,
  min_score NUMERIC(5,2) NOT NULL CHECK(min_score >= 0 AND min_score <= 100),
  max_score NUMERIC(5,2) NOT NULL CHECK(max_score >= 0 AND max_score <= 100 AND max_score >= min_score),
  grade_point NUMERIC(4,2) NOT NULL CHECK(grade_point >= 0 AND grade_point <= 10),
  classification VARCHAR(80) NOT NULL,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_grading_scales_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT academic_grading_scales_code_unique UNIQUE(institution_id,grade_code),
  CONSTRAINT academic_grading_scales_creator_tenant_fk FOREIGN KEY(created_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE academic_course_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  course_enrollment_id UUID NOT NULL,
  total_score NUMERIC(5,2) NOT NULL CHECK(total_score >= 0 AND total_score <= 100),
  grade_code VARCHAR(8) NOT NULL,
  grade_point NUMERIC(4,2) NOT NULL,
  classification VARCHAR(80) NOT NULL,
  published_by UUID NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT academic_course_results_enrollment_unique UNIQUE(institution_id,course_enrollment_id),
  CONSTRAINT academic_course_results_enrollment_tenant_fk FOREIGN KEY(course_enrollment_id,institution_id)
    REFERENCES academic_course_enrollments(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT academic_course_results_publisher_tenant_fk FOREIGN KEY(published_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE OR REPLACE FUNCTION prevent_academic_course_result_mutation()
RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'published academic results are immutable; use an audited correction workflow'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER academic_course_results_no_update_delete BEFORE UPDATE OR DELETE ON academic_course_results
FOR EACH ROW EXECUTE FUNCTION prevent_academic_course_result_mutation();
CREATE INDEX idx_academic_course_enrollments_student ON academic_course_enrollments(institution_id,student_id);
CREATE INDEX idx_academic_course_results_enrollment ON academic_course_results(institution_id,course_enrollment_id);

INSERT INTO permissions(code,description) VALUES
 ('academic.courses.manage','Manage academic course catalogue and offerings'),
 ('academic.marks.manage','Enter and correct student assessment marks'),
 ('academic.grading.manage','Configure institutional grading scale'),
 ('academic.results.read','View academic results and transcripts'),
 ('academic.results.publish','Approve and publish immutable academic results')
ON CONFLICT(code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('owner','admin','hod') AND p.code IN
 ('academic.courses.manage','academic.marks.manage','academic.grading.manage','academic.results.read','academic.results.publish')
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code='academic.results.read'
WHERE r.code='student' ON CONFLICT DO NOTHING;
