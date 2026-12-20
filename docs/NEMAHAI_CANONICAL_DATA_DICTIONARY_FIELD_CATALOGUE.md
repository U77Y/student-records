# NEMAHAI Canonical Data Dictionary & Field Catalogue

**Status:** Proposed discovery artefact — pending data-owner validation; not an approved production schema  
**Version:** 1.0  
**Purpose:** Establish consistent names, meanings, formats, provenance, sensitivity, ownership and validation questions for shared CMIS data fields.

> This catalogue is a design aid, not a claim that every listed field is currently collected or required at NEMAHAI. Confirm each field with its business owner. Do not create live database columns, collect live personal data or import legacy records solely because a field appears here.

## 1. How to use this catalogue

For each candidate field:
1. Confirm the business purpose and whether the field is necessary.
2. Confirm the authoritative source and who may create or correct it.
3. Agree the definition, format, allowed values and nullability.
4. Assign sensitivity and field-level read/write permissions.
5. Define validation, duplicate handling, history and retention.
6. Link it to the relevant workflow and requirement IDs.
7. Obtain domain-owner approval before schema implementation.

Status labels:
- **Proposed:** candidate definition only.
- **Unknown:** value, format, source or necessity needs discovery.
- **Conditional:** use only if the service/process is confirmed.
- **Approved:** may be used only after an explicit institutional decision is recorded.

## 2. Canonical naming and modelling conventions

- Use stable internal IDs as primary keys; do not use a person's name, phone number or mutable registration detail as a primary key.
- Use explicit foreign keys for institution, campus, department, programme, student, staff, workflow and source-record relationships.
- Store timestamps in UTC; render local time with the approved Tanzania timezone setting.
- Store monetary values as fixed-precision decimal amounts with explicit currency. Do not use floating-point arithmetic for money.
- Preserve original external references separately from internal IDs.
- Use controlled status codes and documented state transitions; avoid free-text status fields.
- Separate effective date, event timestamp, creation timestamp and last-update timestamp.
- Use nullable values only where the business meaning of “not supplied”, “not applicable”, “unknown” or “not yet decided” is explicit. Do not use empty strings as a substitute.
- Never reuse a deleted or retired identifier for a different person, payment, asset or case.
- Record source and provenance for imported, manually entered and externally received data.
- Do not place credentials, secrets, full payment evidence, HR case narratives or welfare case content in generic logs.

Suggested naming style: lower_snake_case for database fields, singular entity names, explicit units in field names where ambiguity is possible, and stable codes for controlled values.

## 3. Shared institutional and reference entities

| Entity | Candidate fields | Proposed owner | Sensitivity | Validation / open question |
|---|---|---|---|---|
| Institution | institution_id, institution_code, legal_name, display_name, status, effective_from, effective_to | Administration | Internal | Confirm official legal/display names and status source |
| Campus | campus_id, institution_id, campus_code, name, address_reference, status | Administration | Internal | Confirm campuses, official codes and whether records are campus-scoped |
| Department | department_id, institution_id, department_code, name, status, effective dates | Administration | Internal | Confirm actual organization chart and department names |
| Programme | programme_id, institution_id, programme_code, title, award_level, status, effective dates | Academic / Registry | Internal | Confirm authoritative programme catalogue and external regulator references |
| Academic period | period_id, institution_id, name, start_date, end_date, status | Academic | Internal | Confirm academic calendar and period naming |
| User identity | user_id, institution_id, staff/student link, account_status, created_at | ICT | Confidential | Keep account identity separate from staff/student business identity |
| Role assignment | assignment_id, user_id, role_code, scope_type, scope_id, valid_from, valid_to, approved_by | ICT with institutional approver | Restricted | Validate delegation, expiry, conflicts and audit |
| Workflow event | event_id, workflow_id, record_type, record_id, event_type, actor_id, event_time, reason_reference | Owning department | Confidential | Confirm event retention and safe audit payload |

## 4. Admissions and student registry catalogue

| Field / group | Definition | Type / format candidate | Owner | Sensitivity | Validation / provenance |
|---|---|---|---|---|---|
| applicant_id | Stable internal identifier for an application | UUID or generated opaque ID | Registry | Confidential | Unique; never derived from NIDA or phone |
| application_reference | Human-readable application reference | Controlled string | Registry | Confidential | Unique within approved scope and period |
| applicant_name | Name as supplied/verified for the application | Text components, exact policy TBD | Registry | Confidential | Capture source and correction evidence |
| applicant_contact | Approved contact channel(s) | Structured contact fields | Registry | Confidential | Validate format; do not treat phone ownership as identity proof |
| programme_choice | Programme applied for | Programme FK | Registry / Academic | Confidential | Must reference an active/valid programme at application time |
| application_state | Current application workflow state | Controlled enum | Registry | Confidential | State transitions and actor must be logged |
| admission_decision | Offer/reject/defer or approved local decision code | Controlled enum | Authorized admissions authority | Confidential | Criteria and decision authority require approval |
| student_id | Stable internal student identifier | UUID/opaque ID | Registry | Confidential | Unique, immutable and not reused |
| registration_number | Institution-approved student-facing number | Controlled string | Registry | Confidential | Format and uniqueness scope must be confirmed |
| student_status | Enrolled, deferred, withdrawn, completed or other approved state | Controlled enum | Registry | Confidential | Define authoritative transition source |
| student_campus / programme / cohort | Current approved academic placement | Foreign keys / controlled references | Registry | Confidential | Keep history of transfers and effective dates |
| identity_document_reference | Pointer to approved evidence, not document contents in generic tables | Protected file reference | Registry | Restricted | Need, access, storage and retention require privacy review |

Do not assume NIDA number, date of birth, guardian details, disability, health information or other sensitive fields are required. Add only after purpose, necessity, lawful basis and safeguards are approved.

## 5. Finance catalogue

| Field / group | Definition | Type / format candidate | Owner | Sensitivity | Validation / provenance |
|---|---|---|---|---|---|
| fee_schedule_id / version | Approved schedule identity and version | UUID + version string | Finance | Confidential | Effective dates and approval reference required |
| fee_item_code | Stable charge category | Controlled code | Finance | Internal | Unique within approved chart/catalogue |
| charge_amount | Amount charged | Decimal(precision to approve) | Finance | Confidential | Currency and rounding rules required |
| currency_code | ISO currency code | CHAR(3) candidate | Finance | Internal | Confirm allowed currencies; do not assume all transactions are TZS |
| student_account_id | Internal student finance account | UUID/FK | Finance | Confidential | Link to student ID with tenant and institution scope |
| payment_reference | External transaction reference | Protected string | Finance | Confidential | Normalize for duplicate check; mask in list views |
| payment_channel | Cash, bank, mobile money or confirmed channel | Controlled enum | Finance | Internal | Use only institution-confirmed channels |
| payment_amount | Submitted/received amount | Fixed-precision decimal | Finance | Confidential | Positive amount; currency explicit |
| payment_state | Submitted, pending, verified, rejected or approved local states | Controlled enum | Finance | Confidential | Define transitions and who may perform each |
| verification_reference | Reviewer, bank statement or approved evidence reference | Protected reference | Finance | Confidential | Do not treat screenshot alone as verified receipt |
| balance_snapshot | Calculated balance at a defined point in time | Fixed-precision decimal | Finance | Confidential | Store calculation inputs/version; avoid unexplained manual overwrite |
| clearance_state | Internal clearance decision for a named workflow | Controlled enum | Finance | Confidential | Must not be inferred from unverified payments |
| expense_reference | Internal expense record identifier | UUID/opaque ID | Finance | Confidential | Link to approved evidence and workflow |
| expense_amount / category | Amount and approved classification | Decimal + controlled code | Finance | Confidential | Chart/accounting structure needs confirmation |

Never store bank passwords, mobile-money PINs, card security codes or authentication secrets. The CMIS should not claim a payment is verified merely because a payer supplied a reference or screenshot.

## 6. Academic and examinations catalogue

| Field / group | Definition | Type / format candidate | Owner | Sensitivity | Validation / provenance |
|---|---|---|---|---|---|
| course_id / course_code | Approved course identity | UUID + controlled code | Academic | Internal | Versioned course catalogue |
| curriculum_version | Curriculum effective for a cohort | Version reference | Academic | Internal | Preserve historical programme mapping |
| lecturer_assignment | Lecturer allocated to course/cohort/period | Relationship entity | Academic / HR | Confidential | Effective dates and approved assignment |
| attendance_event | Student attendance for a session | Event record | Academic | Confidential | Actor, session, correction reason and source |
| assessment_id | Assessment identity and type | UUID + controlled type | Academic / Examinations | Internal | Confirm assessment taxonomy |
| mark_component | Mark value and component metadata | Decimal or approved scale | Examinations | Restricted | Scale, max value, weighting and validation require approved rules |
| moderation_event | Review of marks/results | Event record | Examinations | Restricted | Reviewer, decision, reason and timestamp |
| result_version | Approved result snapshot/version | Versioned record | Examinations | Restricted | Published version immutable; corrections create a new version |
| publication_state | Draft, moderated, approved, published or other approved states | Controlled enum | Examinations | Restricted | Define exact state machine and authorized transitions |
| appeal_reference | Student appeal/correction case reference | UUID/opaque ID | Examinations | Restricted | Case-level access and retention approval |

Do not invent grading scales, pass marks, progression rules, result publication deadlines or appeal periods. Store only rules approved by NEMAHAI and the competent academic authority.

## 7. Staff and HR catalogue

| Field / group | Definition | Type / format candidate | Owner | Sensitivity | Validation / provenance |
|---|---|---|---|---|---|
| staff_id | Stable internal staff identifier | UUID/opaque ID | HR | Confidential | Unique, immutable |
| employment_reference | Approved staff number | Controlled string | HR | Confidential | Format and uniqueness scope to confirm |
| employment_status | Authoritative employment lifecycle state | Controlled enum | HR | Confidential | Source event, effective date and approver |
| appointment / contract | Position, type, start/end dates and approved document reference | Structured fields + protected reference | HR | Restricted | Employment terms and access need approval |
| qualification | Verified qualification metadata and evidence reference | Structured record | HR | Confidential | Verify issuer/status where required; do not over-collect |
| professional_registration | Licence/registration issuer, reference, validity and verification status | Structured record | HR | Confidential | Confirm which roles require it and who verifies |
| leave_record | Approved leave type, period and workflow state | Structured record | HR | Confidential | Sensitive supporting evidence separated |
| hr_case | Restricted grievance/disciplinary or other case | Separate case entity | HR | Restricted | Named case access; do not expose to general HOD/ICT roles |

Do not put medical notes, grievance narratives, disciplinary evidence or identity-document images in general staff profile responses. Confirm which HR fields are necessary and who may view each one.

## 8. Procurement, stores and technical asset catalogue

| Field / group | Definition | Type / format candidate | Owner | Sensitivity | Validation / provenance |
|---|---|---|---|---|---|
| requisition_id | Internal request identity | UUID/opaque ID | Procurement | Confidential | Unique and linked to requester/department |
| supplier_id | Supplier master identity | UUID/opaque ID | Procurement | Confidential | Verify supplier source and duplicate handling |
| quotation_reference | Supplier quote reference | Protected string | Procurement | Confidential | Preserve source document and receipt time |
| purchase_order_id | Approved purchase order | UUID/opaque ID | Procurement | Confidential | Approval state and versioned details |
| goods_receipt_id | Evidence of delivered goods | UUID/opaque ID | Stores | Confidential | Link to PO, receiver, quantities and inspection |
| stock_item_id | Catalogued stock item | UUID + controlled item code | Stores | Internal | Unit of measure and item definition approved |
| stock_movement | Receipt, issue, transfer, adjustment or disposal event | Immutable event | Stores | Confidential | Quantity, location, actor, reason and reference |
| asset_id | Identified equipment/asset | UUID + institutional tag | Stores / asset owner | Internal | Asset-tag policy and duplicate check |
| asset_custody | Assigned location/custodian and effective period | Relationship record | Stores | Confidential | Keep custody history |
| maintenance_order | Technical service request and work history | UUID/opaque ID | Competent technical owner | Confidential | Asset link, technician, evidence and status |
| return_to_service | Authorized technical release decision | Approval event | Competent technical authority | Restricted | Competence/authorization matrix required |

A maintenance entry must not automatically mark equipment safe or fit for service. Only an authorized competent person may make the release decision under an approved procedure.

## 9. Conditional Library and Student Welfare catalogue

### Library — conditional until service confirmed
Potential fields: catalogue_item_id, item_code, title/description, copy_id, borrower_student_id, loan_event, due_date, return_event, reservation_state and licence_reference. Proposed owner: Library. Classification may be Confidential where linked to an identifiable borrower. Confirm service existence, catalogue scope, digital licence model, fines/fees and circulation rules before implementation.

### Student Welfare — conditional until service confirmed
Potential fields: welfare_case_id, assigned_case_handler, referral_event, restricted_case_note, safeguarding_event, accommodation_decision and minimum_accommodation_instruction. Proposed owner: Student Welfare. Case content is Restricted. Confirm service existence, qualified roles, confidentiality, safeguarding rules, lawful purpose and retention. No automated diagnosis, welfare risk scoring or automated disciplinary decisions.

## 10. ICT, identity, audit and integration catalogue

| Field / group | Definition | Type / format candidate | Owner | Sensitivity | Validation / provenance |
|---|---|---|---|---|---|
| account_id | Technical login identity | UUID/opaque ID | ICT | Confidential | Link to person record without duplicating business identity |
| role_assignment | Role, scope, approver and validity | Relationship record | ICT / authorized approver | Restricted | No self-assignment; time-bound and audited |
| session_record | Authenticated session metadata | Protected technical record | ICT | Restricted | Never expose session secrets |
| support_ticket | User issue, category, status, assignment and resolution | UUID + controlled values | ICT | Confidential | Limit ticket content to necessary details |
| security_event | Authentication, authorization or security event | Append-only event | ICT/security owner | Restricted | Restrict access; no secrets in logs |
| integration_job | External exchange identity, source, destination, state and correlation ID | Technical event | ICT integration owner | Confidential | No credentials or live personal payload in logs |
| audit_event | Actor, action, resource, scope, time, outcome and correlation ID | Append-only event | Data governance / ICT custodian | Restricted | Record sensitive access; protect against tampering |

Secrets, password hashes, MFA secrets, recovery codes, encryption keys and bearer tokens are never ordinary readable data dictionary fields.

## 11. Cross-domain identifiers and relationships

Candidate relationships to validate:
- One institution has one or more campuses and departments; exact cardinality is an institutional decision.
- A student may have multiple applications over time but one approved student master identity per institutional policy.
- A student is associated with programme/cohort placements over effective periods; do not overwrite history on transfer.
- Finance transactions reference the student account and retain original external payment reference and verification events.
- Academic enrolments, attendance and assessments reference approved student/programme/course/period identities.
- Examination results reference candidate, assessment/session and versioned moderation/publication events.
- Staff identity is separate from login account; one staff member may have changing assignments and roles over time.
- Procurement requisitions, purchase orders, goods receipts, supplier invoices and payments are distinct records linked by explicit references.
- Stock movement is event-based; asset custody and maintenance are separately versioned histories.
- NACTVET-issued certificate artifacts and verification outcomes are external records referenced by college-side tracking, not created as official college-issued certificates.
- **NACTVET is the official certificate issuer and verification authority.** The college CMIS records only internal clearance, submission, response and tracking information; it must not represent the college as issuing or validating NACTVET certificates.
- Welfare case and HR case are separate restricted entities; no generic shared “notes” table should expose their content across departments.

## 12. Data quality and validation rule register

| Rule ID | Candidate rule | Owner to confirm | Test evidence |
|---|---|---|---|
| DQ-01 | Stable internal identifiers are unique and never reused | ICT + domain owner | Duplicate/retired ID tests |
| DQ-02 | Foreign keys cannot cross institution boundaries | ICT / data owner | Cross-tenant negative tests |
| DQ-03 | Campus/department scope is valid for the effective date | Administration + domain owner | Scope and effective-date tests |
| DQ-04 | Monetary amounts use fixed precision and explicit currency | Finance | Rounding and currency tests |
| DQ-05 | Payment references are normalized and duplicate checks follow approved channel rules | Finance | Duplicate and near-duplicate tests |
| DQ-06 | Verified payment requires authorized verification evidence and reviewer | Finance | Maker-checker and evidence tests |
| DQ-07 | Published results cannot be silently overwritten | Examinations | Version and correction tests |
| DQ-08 | Employment/account lifecycle changes preserve effective dates and provenance | HR + ICT | Transfer and termination tests |
| DQ-09 | Stock movements are balanced, traceable events | Stores | Quantity reconciliation tests |
| DQ-10 | Asset release to service requires competent authorized approval | Technical owner | Unauthorized release negative test |
| DQ-11 | Restricted fields are excluded from unauthorized API, report, export and notification responses | Each domain owner + ICT | Field leakage tests |
| DQ-12 | Imported records retain source, import batch and reconciliation outcome | Domain owner + migration lead | Reconciliation tests |
| DQ-13 | Retention/disposal requires approved schedule and legal-hold check | Records owner | Hold/disposal tests |
| DQ-14 | Conditional modules remain disabled until institutional confirmation | Sponsor + product owner | Feature-gate test |

## 13. Migration and legacy mapping

For every source spreadsheet, register, paper form or legacy application:
- Identify source owner, version, date range, record count and sensitivity.
- Map source columns to canonical fields; mark unmatched, ambiguous and conflicting fields.
- Define normalization, deduplication and validation rules.
- Preserve original source reference and import batch ID.
- Separate rejected, quarantined and accepted rows with reason codes.
- Reconcile counts and domain totals with the source owner.
- Use synthetic or de-identified samples during development.
- Do not overwrite authoritative records when imports disagree; route conflicts for owner decision.
- Obtain data-owner and privacy approval before extracting or migrating live records.

## 14. Unresolved field and schema decisions

| ID | Decision | Owner | Blocks |
|---|---|---|---|
| DDC-01 | Approved institution/campus/department/programme codes | Administration / Academic | Reference entities |
| DDC-02 | Student identifier and registration-number formats | Registry | Student master |
| DDC-03 | Minimum applicant/student personal fields and evidence requirements | Registry / privacy lead | Admissions |
| DDC-04 | Fee, currency, rounding, payment-channel and duplicate-reference rules | Finance | Finance |
| DDC-05 | Approved grading scale, assessment components and result states | Academic / Examinations | Results |
| DDC-06 | Staff identifiers, HR field groups and restricted case boundaries | HR | HR |
| DDC-07 | Supplier, procurement, stock unit and asset-tag conventions | Procurement / Stores | Procurement/assets |
| DDC-08 | Technical asset taxonomy and maintenance release fields | Technical service owner | Maintenance |
| DDC-09 | Library service and data scope | Sponsor / Library | Library module |
| DDC-10 | Welfare service and data scope | Sponsor / Welfare | Welfare module |
| DDC-11 | Official certificate tracking evidence and NACTVET reference fields | Registry / NACTVET liaison | Certificate tracking |
| DDC-12 | Retention, legal hold, archive and disposal metadata | Records owner / legal adviser | Lifecycle |
| DDC-13 | Approved date/time, timezone and effective-date conventions | ICT / domain owners | All domains |
| DDC-14 | Searchable fields, masking and export policy | Domain owners / privacy lead | Search/reporting |
| DDC-15 | Canonical schema versioning and backward-compatibility policy | ICT / architecture owner | Implementation |

## 15. Review and implementation gate

Before schema implementation:
- Review each field with the accountable business owner.
- Remove fields without a defined business purpose.
- Confirm source, format, nullability, allowed values, uniqueness and relationship.
- Confirm sensitivity, field-level permissions, masking and export treatment.
- Confirm audit, correction, effective-date, retention and legal-hold behaviour.
- Validate relationships and cardinalities against actual institutional processes.
- Link approved fields to workflows, requirements, API contracts and tests.
- Complete security/privacy review for restricted and high-risk data.
- Approve migration mappings and reconciliation evidence before live import.
- Record the decision, approver, date, conditions and schema version.

### Sign-off

| Domain | Reviewer | Decision / conditions | Date |
|---|---|---|---|
| Institution / Administration | Pending | Pending | Pending |
| Admissions & Registry | Pending | Pending | Pending |
| Finance | Pending | Pending | Pending |
| Academic | Pending | Pending | Pending |
| Examinations | Pending | Pending | Pending |
| HR | Pending | Pending | Pending |
| Procurement & Stores | Pending | Pending | Pending |
| Technical / Biomedical | Pending | Pending | Pending |
| Library (conditional) | Pending | Pending | Pending |
| Student Welfare (conditional) | Pending | Pending | Pending |
| ICT / security | Pending | Pending | Pending |
| Privacy / records / legal adviser | Pending | Pending | Pending |
| Institutional sponsor | Pending | Pending | Pending |

---

**Final status:** Proposed canonical field catalogue only. It is not an approved database schema, a legal determination, or permission to collect/process live personal data. All field definitions, owners, classifications, retention and validation rules require institutional confirmation before implementation.
