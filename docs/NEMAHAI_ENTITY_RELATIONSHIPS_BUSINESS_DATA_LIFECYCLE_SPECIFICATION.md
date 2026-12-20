# NEMAHAI Entity Relationships & Business Data Lifecycle Specification

**Status:** Proposed conceptual design and discovery artefact — pending institutional validation; not an approved production schema  
**Version:** 1.0  
**Scope:** Institution-wide CMIS entities, relationships, cardinalities, identity, workflow lifecycle, history, correction, archival and migration dependencies.

> This document is a conceptual modelling baseline. It does not approve database tables, live data processing, institutional policy, retention periods, workflow states or production implementation. Validate every entity, relationship and rule with the accountable NEMAHAI owner. Use synthetic data only.

## 1. Purpose and relationship to existing baselines

This specification connects the canonical field catalogue to business workflows and the proposed access model. It describes how records relate and how they move through their lifecycle without silently losing history.

Companion documents:
- `NEMAHAI_CANONICAL_DATA_DICTIONARY_FIELD_CATALOGUE.md`
- `NEMAHAI_DEPARTMENT_DATA_OWNERSHIP_FIELD_LEVEL_ACCESS_SPECIFICATION.md`
- `NEMAHAI_USER_ROLES_PERMISSIONS_DEPARTMENT_ACCESS_MATRIX.md`
- `NEMAHAI_CONSOLIDATED_REQUIREMENTS_TRACEABILITY_CROSS_DEPARTMENT_VALIDATION.md`
- `NEMAHAI_DATABASE_SCHEMA_DATA_MODEL_DISCOVERY_CHECKLIST.md`
- `NEMAHAI_API_ARCHITECTURE_BACKEND_SERVICE_DISCOVERY_CHECKLIST.md`
- Department workflow specifications, Batch 1 and Batch 2.

The existing browser prototype is not a production CMIS and does not implement this model.

## 2. Modelling principles and status vocabulary

1. Give each entity a stable internal identifier; keep business-facing and external identifiers as separate attributes.
2. Model a relationship explicitly when it has its own dates, status, approval, history or business meaning.
3. Preserve historical relationships using effective dates and events rather than overwriting the current row.
4. Define cardinality from verified institutional evidence. Cardinalities in this document are candidate shapes, not approved rules.
5. Keep business ownership with the accountable department; technical storage by ICT does not transfer data ownership.
6. Enforce institution, campus, department, record and field scope on the server.
7. Use append-only audit/workflow events for consequential actions; corrections are new events or versions.
8. Keep sensitive HR, welfare, identity, payment and security content separated from general records and logs.
9. Do not use a screenshot, email, imported spreadsheet or external reference as verified truth without an approved validation process.

Status labels: **Proposed** = candidate design; **Unknown** = requires discovery; **Conditional** = only if the service exists and is approved; **Approved** = only after a recorded institutional decision. No item in this document is approved.

## 3. Conceptual institutional relationship map

Candidate high-level relationships:

```text
Institution
 ├── Campus
 ├── Department
 ├── Programme ── AcademicPeriod / Cohort
 ├── Staff ── StaffDepartmentAssignment ── Department
 ├── Applicant ── AdmissionCase ── AdmissionDecision
 │                                  └── Student
 └── UserAccount ── RoleAssignment ── scoped institution/campus/department

Student
 ├── StudentPlacement ── Programme / Cohort / Campus
 ├── StudentAccount ── Charge / PaymentSubmission / VerificationEvent
 ├── Enrolment ── CourseOffering ── Course / AcademicPeriod
 ├── AttendanceEvent
 ├── AssessmentAttempt ── Assessment ── ResultVersion
 ├── ClearanceCase
 └── CertificateTrackingCase ── External NACTVET references/artifacts

ProcurementRequisition ── Quotation ── PurchaseOrder ── GoodsReceipt
                                      └── Supplier
GoodsReceipt ── StockMovement ── StockItem / StoreLocation
Asset ── AssetCustody ── Staff/Campus/Department
Asset ── MaintenanceOrder ── MaintenanceEvent ── ReturnToServiceApproval

All consequential domains ── WorkflowInstance ── WorkflowEvent
All protected actions ── AuditEvent
External exchanges ── IntegrationJob / IntegrationEvent
```

This is a conceptual map, not a physical ER diagram or final table design. Optionality, relationship ownership and exact cardinalities remain subject to validation.

## 4. Identity, keys and relationship integrity

### 4.1 Internal identity

- Use opaque, stable internal IDs (UUID or another approved generated identifier) for primary keys.
- Never use names, phone numbers, email addresses, NIDA numbers, registration numbers or external references as primary keys.
- Preserve business-facing identifiers such as student registration number, staff number, asset tag and application reference in separate fields with explicit uniqueness scope.
- External identifiers must include issuer/source context where needed; two external systems may issue overlapping values.
- Do not reuse retired IDs. A duplicate-person merge must preserve source IDs, decision evidence, redirects and audit history.

### 4.2 Tenant and scope integrity

- Every institution-owned record must be bound to its institution.
- Campus and department references must be valid for the institution and effective date.
- Cross-institution foreign-key relationships must be rejected.
- Campus/department scope is not a substitute for field-level authorization.
- A user account is a technical identity, not the authoritative staff/student record.
- Role assignments need scope, validity dates, approver, reason and revocation history.

### 4.3 Candidate uniqueness constraints

Confirm each scope before implementation:
- Institution code: globally unique if an approved institutional registry requires it.
- Campus and department codes: unique within institution, unless policy specifies another scope.
- Programme code: unique within institution and applicable version/effective period.
- Application reference: unique within the approved institution and intake/period scope.
- Student registration number: uniqueness and re-admission rules require Registry approval.
- External payment reference: uniqueness may depend on institution, channel, provider and transaction date; do not assume a global unique constraint.
- Asset tag: unique within the asset-owning institution.
- Workflow and event IDs: globally unique internal IDs; human-readable references may have a scoped sequence.

## 5. Institutional reference entities

| Parent / entity | Child / relationship entity | Candidate cardinality | Validation required |
|---|---|---|---|
| Institution | Campus | One institution to zero or many campuses | Confirm current campus count, status and whether any entity is not campus-based |
| Institution | Department | One institution to zero or many departments | Approve organisation chart and effective dates |
| Institution | Programme | One institution to zero or many programmes | Confirm programme ownership and regulator mapping |
| Programme | ProgrammeVersion | One programme to one or many versions over time | Confirm curriculum/version governance |
| AcademicPeriod | Cohort / Intake | One period to zero or many cohorts | Confirm academic calendar and cohort definitions |
| Campus | DepartmentCampusAssignment | Many-to-many over effective periods if departments operate across campuses | Confirm actual operating model |
| Department | StaffDepartmentAssignment | One department to zero or many assignments | Confirm primary vs secondary appointments and dates |

Do not assume two campuses remain the permanent count. Current campus count and naming must be confirmed with NEMAHAI.

## 6. Admissions, student identity and placement lifecycle

### 6.1 Candidate entity chain

`Applicant → AdmissionCase → AdmissionDecision → Student → StudentPlacement`

- An Applicant may submit multiple AdmissionCases over time: candidate 1-to-many.
- Each AdmissionCase belongs to one Applicant: candidate many-to-1.
- An AdmissionCase may have one or more decision events or revisions, but only one current effective decision under the approved policy.
- A successful admission may create or link to one Student master record; do not create duplicate students for repeat applications.
- A Student may have multiple placements over time, for example programme, cohort or campus changes. Placement must be an effective-dated relationship entity.
- A Student may have multiple enrolments across periods and courses, subject to approved academic rules.

### 6.2 Lifecycle and controls

Candidate lifecycle: application received → completeness review → assessment/selection → decision → offer/response → registration/enrolment → active student → completion, withdrawal, deferral or another approved status.

These labels are illustrative, not approved NEMAHAI policy. Confirm actual states, decision authority, evidence and deadlines.

Required controls:
- Keep application history separate from the student master record.
- Preserve original application data and correction history.
- Do not treat an offer as proof of enrolment.
- Record admission decision actor, time, authority, reason and evidence.
- Student master creation/linking must include duplicate detection and human-reviewed resolution.
- Campus/programme/cohort transfer creates a new placement period; it must not erase the former placement.

## 7. Student finance relationship and transaction lifecycle

### 7.1 Candidate entity chain

`Student → StudentAccount → FeeScheduleVersion → Charge`

`StudentAccount → PaymentSubmission → PaymentVerificationEvent`

`StudentAccount → LedgerEntry → BalanceSnapshot / ClearanceDecision`

Candidate relationships:
- One Student may have one or more StudentAccounts only if Finance confirms separate account structures; otherwise one account per approved institutional policy.
- A StudentAccount may have many Charges and PaymentSubmissions.
- A FeeSchedule has versions with effective periods; each Charge must retain the exact schedule/version and rule source used.
- A PaymentSubmission may have multiple verification events (e.g. pending, rejected, resubmitted or verified) while retaining a single current outcome as defined by policy.
- A verified payment may create one or more ledger allocations; allocation and split rules require Finance approval.
- BalanceSnapshot is derived from approved ledger events and calculation rules, not an independent editable truth.
- ClearanceDecision references the relevant account/balance snapshot, policy version, decision-maker and effective time.

### 7.2 Finance lifecycle safeguards

Candidate payment lifecycle: submitted → pending verification → verified or rejected → corrected/resubmitted where allowed → reconciled/closed.

- A payer-provided reference or screenshot is not proof of verified receipt by itself.
- Keep submitted, verified, rejected, reversed and refunded concepts distinct if the institution uses them.
- Never silently edit a verified transaction. Use an authorized reversal, adjustment or correction event linked to the original.
- Prevent duplicate processing with institution/channel/provider-aware idempotency and duplicate checks.
- Enforce maker-checker separation where approved; a person must not verify their own submission if policy requires independent verification.
- Store amounts as fixed-precision decimal with explicit currency.
- Clearance must use verified finance state and approved exception/waiver rules; never infer clearance from a pending payment.
- Keep bank/mobile-money credentials and payment authentication secrets out of CMIS records.

## 8. Academic, examination and result lifecycle

### 8.1 Candidate entity chain

`ProgrammeVersion → Course → CourseOffering → Enrolment`

`CourseOffering → TeachingAssignment / AttendanceEvent`

`Assessment → AssessmentComponent → AssessmentAttempt → MarkRecord`

`MarkRecord → ModerationEvent → ResultVersion → PublicationEvent`

Candidate relationships:
- A ProgrammeVersion may define many Courses; a Course may appear in multiple ProgrammeVersions.
- CourseOffering links a course to an academic period, cohort and approved delivery scope.
- TeachingAssignment links staff to an offering for an effective period; one offering may have multiple assignments.
- Enrolment links a Student to a CourseOffering; uniqueness and repeat-attempt rules require Academic approval.
- Assessment may contain multiple components and many student attempts.
- MarkRecord is scoped to the relevant student attempt/component and records scale/version.
- ResultVersion groups the approved result state for a student/period/programme according to confirmed academic rules.
- Moderation and publication are separate events with distinct authority.

### 8.2 Result lifecycle safeguards

Candidate lifecycle: configured → marks entered → submitted → moderated → approved → published → corrected/superseded or appealed under an approved process.

- Do not implement grading scales, pass marks, eligibility rules, weighting, progression or appeal deadlines until confirmed.
- A published result must not be silently overwritten.
- A correction creates a new result version with reason, evidence, approver and link to the superseded version.
- Preserve original marks, moderation outcomes and publication events.
- Restrict access to marks and unpublished results; student access is limited to approved published records.
- Keep examination eligibility as a recorded decision with rule version and evidence, not an untraceable Boolean toggle.

## 9. Certificate tracking and external authority boundary

Candidate entities: `ClearanceCase`, `CertificateTrackingCase`, `SubmissionPackageReference`, `ExternalResponseReference`, `ExternalCertificateReference`, `VerificationRecord`.

- A Student may have one or more certificate tracking cases only if NEMAHAI's actual award and re-issue process requires it.
- Each tracking case links to the relevant student, programme/award and internal clearance evidence.
- Submission and response references must preserve source, date, channel, status and evidence pointer.
- External identifiers and artifacts must remain clearly marked as externally issued.

**NACTVET is the official certificate issuer and verification authority.** The college CMIS records internal clearance, submission, response and tracking only. It must not represent the college as issuing or validating NACTVET certificates, generate a purported official certificate, or replace NACTVET verification.

Confirm NACTVET process steps, accepted evidence and integration availability with the authorized liaison. Do not assume a live API exists.

## 10. HR, identity and role relationship lifecycle

Candidate entity chain:

`Staff → EmploymentRecord → StaffDepartmentAssignment`

`Staff → UserAccount → RoleAssignment → ScopeAssignment`

`Staff → CredentialRecord / LeaveCase / HRCase`

- A Staff record is the business identity; a UserAccount is a technical login identity.
- A staff member may have changing employment records or assignments over time, according to HR policy.
- A staff member may have multiple department assignments only if approved; each has effective dates and a primary/secondary designation if the institution uses one.
- A UserAccount may be linked to a staff or student identity; account creation does not prove employment or enrolment.
- RoleAssignment is time-bound, scoped and approved; role changes must not rewrite prior access history.
- Employment termination, suspension or transfer triggers an approved account/role review and revocation workflow; HR remains authoritative for employment events and ICT for technical account state.
- Credentials and professional licences require issuer, evidence reference, verification outcome and validity dates where applicable.

HR case notes, medical information, disciplinary material and welfare cases must not be merged into a general staff/student notes table. Restrict case content to named authorized roles. Confirm exact case categories and legal/retention requirements before modelling.

## 11. Procurement, stores, assets and maintenance lifecycle

### 11.1 Candidate entity chain

`Requisition → Quotation / SupplierEvaluation → PurchaseOrder → GoodsReceipt`

`GoodsReceipt → StockMovement → StockBalance`

`Asset → AssetCustody / AssetLocation`

`Asset → MaintenanceOrder → MaintenanceEvent → ReturnToServiceApproval`

- A requisition may have multiple quotation/evaluation records.
- A purchase order may be fulfilled by one or more goods receipts if partial deliveries are permitted.
- Goods receipt is separate from invoice/payment and from stock posting.
- Stock balance is derived from posted stock movements; do not use silent quantity overwrites.
- An Asset may have multiple custody and location periods, each effective-dated.
- An Asset may have multiple maintenance orders and events over its service life.
- A maintenance order may include parts/stock references, labour evidence and service outcomes.
- A return-to-service approval is a distinct restricted decision, not an automatic consequence of closing a maintenance ticket.

### 11.2 Lifecycle safeguards

Candidate procurement lifecycle: requested → reviewed → approved/rejected → sourcing → purchase order → delivery/inspection → accepted/partially accepted/rejected → closed.

Candidate maintenance lifecycle: reported → triaged → assigned → in service/repair → tested → awaiting authorized release → returned to service or withdrawn from service.

All state names and transitions require institutional approval. Confirm procurement thresholds, delegated authority, inspection rules, inventory valuation, disposal and maintenance competence requirements. Only an authorized competent person may approve return to service under an approved procedure.

## 12. Conditional Library and Student Welfare entities

### Library — conditional
Potential entities: CatalogueItem, ItemCopy, BorrowerLink, LoanEvent, ReturnEvent, Reservation and DigitalLicence. Model only if NEMAHAI confirms a Library service and its operating model. Confirm whether loans, digital resources, fines, fees, borrower eligibility and retention are actually applicable.

### Student Welfare — conditional
Potential entities: WelfareCase, Referral, CaseAssignment, RestrictedCaseEvent and MinimumAccommodationInstruction. Model only if NEMAHAI confirms the service, qualified roles, lawful purpose, confidentiality and safeguarding responsibilities.

Welfare case content must be restricted and separate from ordinary student profile data. No automated diagnosis, welfare risk scoring or automated disciplinary decisions. Library and Welfare remain disabled/out of implementation scope until confirmed.

## 13. Workflow events, corrections, versioning and audit

For every consequential workflow, keep a distinct WorkflowInstance and append-only WorkflowEvent (or an equivalent event history) where this is justified and approved.

Minimum candidate event metadata:
- event_id and workflow/record reference;
- event type and prior/new state;
- actor identity and effective authorization context;
- event timestamp and, where relevant, business effective date;
- reason code and explanatory note where permitted;
- evidence/document reference, not unrestricted embedded sensitive content;
- correlation/idempotency reference for retries and integrations;
- approval/reviewer identity where required.

Rules:
- Events are append-only to ordinary application roles; corrections are compensating events or formally versioned records.
- Record both event time (when recorded) and effective time (when the business change applies).
- Use optimistic concurrency or equivalent conflict detection for simultaneous updates to consequential records.
- A retry must not create duplicate charges, payments, stock movements, result publications or integration effects.
- Store before/after values only where necessary and approved; mask secrets and restricted content.
- Audit access to sensitive records and exports without copying sensitive payloads into generic logs.
- Audit-event retention and tamper-resistance requirements need institutional approval.

## 14. Archival, retention, legal hold and disposal

Candidate lifecycle: active → closed/completed → archived/restricted archive → eligible for disposal → disposed, subject to approved policy.

- Closure does not mean deletion.
- Archival must preserve integrity, provenance, authorized retrieval and required relationships.
- Retention periods must not be invented. Obtain a domain-specific schedule and qualified Tanzanian legal/privacy review.
- A legal hold, investigation, appeal, audit or other approved hold suspends routine disposal.
- Disposal requires authorized approval, scope verification, hold check, evidence of execution and audit record.
- Distinguish reversible deactivation, archival, anonymization/pseudonymization and irreversible disposal.
- Backups and replicas must be included in the approved disposal/retention design; deletion from the live UI alone is not complete disposal.
- Do not assume personal consumer Google Drive is an approved repository for confidential institutional records. Any file-storage choice requires NEMAHAI approval, account governance, encryption, access control, retention and recovery safeguards.

## 15. Referential integrity and data-quality controls

| Test ID | Candidate validation scenario | Expected outcome |
|---|---|---|
| ERL-T01 | Create a campus linked to a different institution | Reject cross-institution reference |
| ERL-T02 | Assign a student placement to an inactive/invalid programme period | Reject or route for authorized exception |
| ERL-T03 | Convert a repeat applicant into an existing student | Detect potential duplicate and require reviewed link/merge |
| ERL-T04 | Change student campus/programme | Preserve prior placement and create effective-dated history |
| ERL-T05 | Post a payment submission with a duplicate external reference | Apply approved scoped duplicate/idempotency rule |
| ERL-T06 | Mark a payment verified without an authorized verification event | Reject |
| ERL-T07 | Edit a published result in place | Reject; require versioned correction |
| ERL-T08 | Assign a role beyond the approver's institution/campus scope | Reject |
| ERL-T09 | Terminate staff employment while role assignments remain active | Trigger required review/revocation and preserve history |
| ERL-T10 | Post a stock issue greater than available quantity | Reject or require approved adjustment workflow |
| ERL-T11 | Close a maintenance order without authorized return-to-service approval | Do not mark asset fit/returned to service |
| ERL-T12 | Delete a record with an active legal hold | Block disposal |
| ERL-T13 | Expose HR/welfare restricted fields in an unauthorized report/export | Deny and record security event |
| ERL-T14 | Replay an integration event or payment request | Idempotent handling; no duplicate business effect |
| ERL-T15 | Add Library/Welfare data while service confirmation is absent | Keep module disabled and reject production activation |

These are candidate acceptance scenarios, not evidence that tests have been implemented or passed.

## 16. Migration order and dependency constraints

A possible migration sequence for synthetic development data, subject to architecture and domain approval:

1. Establish institution and approved reference-data identifiers.
2. Load campus, department, programme, programme versions and academic periods.
3. Establish staff/student/applicant identity matching and source crosswalks.
4. Import admissions and student master records with duplicate quarantine.
5. Load effective-dated student placements and enrolments.
6. Load fee schedule versions before charges; load payment submissions before verification and ledger reconciliation.
7. Load course offerings, assessments, marks, moderation and result versions in dependency order.
8. Load staff employment and assignment history before role-to-person linking; load account/role history only after identity and access review.
9. Load suppliers, requisitions, orders and receipts before stock movements; load asset custody and maintenance after asset identity is reconciled.
10. Load certificate tracking references without representing external NACTVET artifacts as college-issued.
11. Load audit and integration history only through approved, integrity-preserving migration methods.
12. Reconcile source counts, totals, relationships, exceptions and sample records with each data owner before any cutover decision.

Never migrate a child record whose parent identity is unresolved. Keep rejected/quarantined records with reason and source reference. No live migration is authorized by this document.

## 17. Unresolved institutional decisions

| Decision ID | Decision required | Proposed owner | Blocks |
|---|---|---|---|
| ERL-DEC-01 | Confirm institution, campus and department hierarchy and effective-date rules | Administration | Reference model |
| ERL-DEC-02 | Confirm identifier formats, uniqueness scopes and duplicate merge authority | Registry / HR / ICT | Identity |
| ERL-DEC-03 | Confirm applicant-to-student conversion, re-admission and multiple application rules | Registry | Admissions |
| ERL-DEC-04 | Confirm student placement, transfer, deferral, withdrawal and completion lifecycle | Registry / Academic | Student lifecycle |
| ERL-DEC-05 | Confirm account cardinality, fee schedule versioning, ledger and allocation rules | Finance | Finance |
| ERL-DEC-06 | Confirm accepted payment channels, external reference uniqueness and reversal/refund rules | Finance | Payment lifecycle |
| ERL-DEC-07 | Confirm academic period, cohort, enrolment and repeat-course relationship rules | Academic | Academic model |
| ERL-DEC-08 | Confirm assessment, mark, moderation, result version and appeal lifecycle | Examinations | Result model |
| ERL-DEC-09 | Confirm NACTVET tracking evidence, reference fields and external interaction process | Registry / NACTVET liaison | Certificate tracking |
| ERL-DEC-10 | Confirm staff identity, employment, department assignment and account-link rules | HR / ICT | HR and access lifecycle |
| ERL-DEC-11 | Confirm procurement, partial receipt, invoice, stock and asset lifecycle rules | Procurement / Stores | Procurement/assets |
| ERL-DEC-12 | Confirm technical maintenance and return-to-service authority | Technical service owner | Maintenance |
| ERL-DEC-13 | Confirm Library and Welfare service existence and processing scope | Institutional sponsor | Conditional modules |
| ERL-DEC-14 | Approve workflow event, correction, versioning and audit-history requirements | Domain owners / ICT | All consequential records |
| ERL-DEC-15 | Approve retention, legal hold, archival, backup and disposal schedules | Records owner / legal adviser | Records lifecycle |
| ERL-DEC-16 | Approve migration source inventory, reconciliation and cutover authority | Domain owners / sponsor | Migration |
| ERL-DEC-17 | Approve relationship cardinalities and uniqueness constraints for each domain | Domain owners / architecture owner | Physical schema |
| ERL-DEC-18 | Approve cross-campus scope and data sharing boundaries | Sponsor / Administration / privacy lead | Authorization |

## 18. Review and implementation gate

Before translating this conceptual model into database tables or APIs:
- Validate each entity with its business owner and confirm that the process actually exists.
- Confirm every relationship's optionality, cardinality, uniqueness scope and effective-date semantics.
- Reconcile the model against the canonical data dictionary, workflow specifications, requirements register and access matrix.
- Confirm sensitivity, purpose, lawful basis, minimum fields, field-level permissions and export restrictions.
- Define state machines and transition authorities with domain owners; do not treat illustrative states as policy.
- Approve event history, correction, reversal, concurrency, idempotency and audit requirements.
- Approve retention, legal holds, archival, disposal, backup and recovery requirements.
- Validate migration mappings and synthetic test scenarios before any live-data proposal.
- Obtain security/privacy review and documented institutional sign-off.
- Version the approved schema and API contracts; record change impact and migration compatibility.

### Sign-off register

| Domain | Reviewer | Decision / conditions | Date |
|---|---|---|---|
| Administration / institutional structure | Pending | Pending | Pending |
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

**Final status:** Proposed conceptual entity-relationship and lifecycle specification only. It is not an approved physical database schema, production workflow, legal determination or authorization to collect, migrate or process live institutional data.
