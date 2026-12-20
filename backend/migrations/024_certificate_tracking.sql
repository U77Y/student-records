-- NEMAHAI internal certificate clearance and external NACTVET tracking.
CREATE TABLE certificate_clearance_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  certificate_type VARCHAR(32) NOT NULL CHECK(certificate_type IN ('certificate','transcript','statement_of_results')),
  department_id UUID NOT NULL,
  clearance_name VARCHAR(120) NOT NULL,
  sort_order SMALLINT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT certificate_clearance_templates_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT certificate_clearance_templates_identity_unique UNIQUE(institution_id,certificate_type,department_id,clearance_name),
  CONSTRAINT certificate_clearance_templates_department_tenant_fk FOREIGN KEY(department_id,institution_id)
    REFERENCES departments(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_clearance_templates_creator_tenant_fk FOREIGN KEY(created_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE certificate_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  student_id UUID NOT NULL,
  certificate_type VARCHAR(32) NOT NULL CHECK(certificate_type IN ('certificate','transcript','statement_of_results')),
  status VARCHAR(32) NOT NULL DEFAULT 'clearance_pending'
    CHECK(status IN ('clearance_pending','cleared','approved','submitted_to_nactvet','verified','rejected','cancelled')),
  request_reason VARCHAR(500),
  requested_by UUID NOT NULL,
  approved_by UUID,
  approved_at TIMESTAMPTZ,
  submitted_by UUID,
  submitted_at TIMESTAMPTZ,
  nactvet_reference VARCHAR(120),
  external_status VARCHAR(24) NOT NULL DEFAULT 'not_submitted'
    CHECK(external_status IN ('not_submitted','pending','verified','rejected','correction_required')),
  external_checked_by UUID,
  external_checked_at TIMESTAMPTZ,
  external_notes VARCHAR(1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT certificate_requests_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT certificate_requests_student_tenant_fk FOREIGN KEY(student_id,institution_id)
    REFERENCES student_records(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_requests_requester_tenant_fk FOREIGN KEY(requested_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_requests_approver_tenant_fk FOREIGN KEY(approved_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_requests_submitter_tenant_fk FOREIGN KEY(submitted_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_requests_external_checker_tenant_fk FOREIGN KEY(external_checked_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_requests_reference_required CHECK(status NOT IN ('submitted_to_nactvet','verified','rejected') OR nactvet_reference IS NOT NULL)
);
CREATE TABLE certificate_clearances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  institution_id UUID NOT NULL REFERENCES institutions(id),
  request_id UUID NOT NULL,
  template_id UUID NOT NULL,
  department_id UUID NOT NULL,
  clearance_name VARCHAR(120) NOT NULL,
  status VARCHAR(16) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','cleared','hold')),
  reviewed_by UUID,
  reviewed_at TIMESTAMPTZ,
  notes VARCHAR(1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT certificate_clearances_id_tenant_unique UNIQUE(id,institution_id),
  CONSTRAINT certificate_clearances_request_template_unique UNIQUE(institution_id,request_id,template_id),
  CONSTRAINT certificate_clearances_request_tenant_fk FOREIGN KEY(request_id,institution_id)
    REFERENCES certificate_requests(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_clearances_template_tenant_fk FOREIGN KEY(template_id,institution_id)
    REFERENCES certificate_clearance_templates(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_clearances_department_tenant_fk FOREIGN KEY(department_id,institution_id)
    REFERENCES departments(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_clearances_reviewer_tenant_fk FOREIGN KEY(reviewed_by,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE TABLE certificate_request_events (
  id BIGSERIAL PRIMARY KEY,
  institution_id UUID NOT NULL REFERENCES institutions(id),
  request_id UUID NOT NULL,
  clearance_id UUID,
  event_type VARCHAR(48) NOT NULL,
  from_status VARCHAR(32),
  to_status VARCHAR(32),
  actor_user_id UUID NOT NULL,
  details JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT certificate_request_events_request_tenant_fk FOREIGN KEY(request_id,institution_id)
    REFERENCES certificate_requests(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_request_events_clearance_tenant_fk FOREIGN KEY(clearance_id,institution_id)
    REFERENCES certificate_clearances(id,institution_id) ON DELETE RESTRICT,
  CONSTRAINT certificate_request_events_actor_tenant_fk FOREIGN KEY(actor_user_id,institution_id)
    REFERENCES users(id,institution_id) ON DELETE RESTRICT
);
CREATE OR REPLACE FUNCTION prevent_certificate_event_mutation()
RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'certificate request events are append-only'; END; $$ LANGUAGE plpgsql;
CREATE TRIGGER certificate_request_events_no_update_delete BEFORE UPDATE OR DELETE ON certificate_request_events
FOR EACH ROW EXECUTE FUNCTION prevent_certificate_event_mutation();
CREATE INDEX idx_certificate_requests_student ON certificate_requests(institution_id,student_id,created_at DESC);
CREATE INDEX idx_certificate_requests_status ON certificate_requests(institution_id,status,created_at DESC);
CREATE INDEX idx_certificate_clearances_department ON certificate_clearances(institution_id,department_id,status);
INSERT INTO permissions(code,description) VALUES
 ('certificates.templates.manage','Configure required certificate clearance offices'),
 ('certificates.requests.create','Create certificate and transcript requests'),
 ('certificates.requests.read','View certificate request and clearance status'),
 ('certificates.clearance.review','Review clearance assigned to the user department'),
 ('certificates.requests.approve','Approve internally cleared certificate requests'),
 ('certificates.requests.submit','Record submission to NACTVET'),
 ('certificates.external.verify','Record externally confirmed NACTVET status')
ON CONFLICT(code) DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r CROSS JOIN permissions p
WHERE r.code IN ('owner','admin','hod') AND p.code IN
 ('certificates.templates.manage','certificates.requests.create','certificates.requests.read',
  'certificates.clearance.review','certificates.requests.approve','certificates.requests.submit','certificates.external.verify')
ON CONFLICT DO NOTHING;
INSERT INTO role_permissions(role_id,permission_id)
SELECT r.id,p.id FROM roles r JOIN permissions p ON p.code IN
 ('certificates.requests.create','certificates.requests.read')
WHERE r.code='student' ON CONFLICT DO NOTHING;
