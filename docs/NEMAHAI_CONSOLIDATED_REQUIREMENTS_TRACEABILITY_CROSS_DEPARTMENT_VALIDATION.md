# NEMAHAI Consolidated Requirements Traceability & Cross-Department Validation

**Status:** Working discovery baseline — proposed and unapproved  
**Version:** 1.0  
**Scope source:** Department Workflow Specifications Batch 1 and Batch 2, plus the Business Process Mapping & Workflow Specifications Discovery Checklist.  
**Purpose:** Consolidate workflow-level needs into a reviewable, testable register before scope, architecture, estimates or implementation are baselined.

> **Important:** This document does not record client approval, verified current practice, legal compliance or production readiness. Requirement statements below are candidate requirements for validation. A blank owner, evidence item, decision or sign-off must remain unresolved until NEMAHAI supplies and approves it. Do not enter live personal, health, HR, finance or student data during discovery.

## 1. Baseline rules and status vocabulary

Each requirement receives a stable ID. Keep the ID when wording changes; record material changes in the change log. Do not silently delete requirements. Split a requirement only when it has independently testable outcomes, and link the new IDs to the original.

| Status | Meaning | Permitted interpretation |
|---|---|---|
| Unknown | No reliable institutional evidence yet | Do not design policy or implement |
| Proposed | Candidate need derived from a workflow draft | Validate with process owner |
| Confirmed | Process owner has confirmed the current need and evidence | Not yet approved for delivery |
| Disputed | Stakeholders or source records conflict | Resolve and record decision |
| Approved | Authorized institutional decision-maker has approved scope and acceptance criteria | May enter the approved baseline |
| Deferred | Explicitly postponed by authorized decision | Retain in register with reason/review date |
| Rejected | Explicitly rejected by authorized decision | Retain decision evidence and rationale |

**Current default:** All CMIS candidate requirements in this register are **Proposed** unless a row explicitly says Unknown. No item is Confirmed or Approved by this document.

## 2. Consolidated candidate requirements register

Priority is deliberately **TBD**. No implementation order, budget or service-level target is implied.

| ID | Candidate requirement / outcome to validate | Source workflow references | Proposed accountable owner | Dependencies / handoffs | Evidence required before approval | Acceptance evidence to define | Status |
|---|---|---|---|---|---|---|---|
| CMIS-001 | Maintain an authoritative institutional, campus, department and programme reference structure. | ADM-WF-03; REG-WF-01; ACA-WF-01; ICT-WF-01 | Administration / Registry | ICT, Academic | Approved organizational structure and campus/programme list | Approved reference-data tests; duplicate and change-history tests | Proposed |
| CMIS-002 | Register applicants and preserve a traceable transition from application to offer, acceptance and enrolment. | REG-WF-01–03; XWF-01 | Admissions & Registry | Finance, Academic | Admission forms, selection rules, approved authority matrix | End-to-end synthetic applicant scenarios; rejection/withdrawal paths | Proposed |
| CMIS-003 | Maintain a unique student master record with controlled corrections and lifecycle history. | REG-WF-03–05; FIN-WF-01–04; ACA-WF-03 | Admissions & Registry | Finance, Academic, Examinations | Student numbering rules, correction forms, source-of-truth decision | Duplicate detection, correction approval and audit tests | Proposed |
| CMIS-004 | Apply approved fee schedules and post student charges with version/source traceability. | FIN-WF-01; REG-WF-03; XWF-01 | Finance | Registry, Administration | Approved fee schedules, effective dates, exemption and adjustment rules | Reproducible calculation and authorized adjustment tests | Proposed |
| CMIS-005 | Record payment evidence and distinguish submitted, pending, verified and rejected transactions. | FIN-WF-02–03; XWF-01 | Finance | Student / payer channels, ICT | Receipt procedures, accepted payment channels, verification authority | Duplicate reference, rejection, reconciliation and audit tests | Proposed |
| CMIS-006 | Calculate balances and support controlled debt review and clearance decisions. | FIN-WF-04; EXM-WF-02; XWF-02 | Finance | Registry, Examinations | Approved debt rules, waivers, clearance authority and timing | Balance reconciliation; no clearance from unverified payments | Proposed |
| CMIS-007 | Record finance expenses and period-close reporting with approval and evidence history. | FIN-WF-05–06; PRC-WF-03–04; XWF-06 | Finance | Procurement, Stores, Administration | Expense policy, chart/accounting structure, approval matrix | Segregation-of-duties and period reconciliation tests | Proposed |
| CMIS-008 | Maintain programme, curriculum, lecturer allocation, timetable and academic delivery records. | ACA-WF-01–05; EXM-WF-01 | Academic | HR, Examinations, Registry | Approved programme structures, academic calendar and teaching records | Programme/version, timetable conflict and role tests | Proposed |
| CMIS-009 | Control examination setup, eligibility, assessment, moderation and result publication. | EXM-WF-01–06; FIN-WF-04; XWF-02–03 | Examinations | Finance, Academic, Registry | Examination regulations, eligibility rules, moderation and publication authority | Role separation, locked/published result and audit tests | Proposed |
| CMIS-010 | Process result corrections, appeals and re-marking without erasing prior approved outcomes. | EXM-WF-03–05; ADM-WF-02 | Examinations | Academic, Administration | Approved appeals/correction policy and decision authority | Before/after history, approval and notification tests | Proposed |
| CMIS-011 | Track internal student clearance and certificate-related records while respecting the external issuer boundary. | EXM-WF-06; XWF-04 | Registry | Finance, Examinations, NACTVET liaison | NACTVET procedures, institutional clearance checklist and approved communication evidence | Verify internal tracking only; no representation that college issues NACTVET certificates | Proposed |
| CMIS-012 | Maintain staff recruitment, onboarding, contracts, credentials, attendance, leave, development and separation records with restricted access. | HR-WF-01–08; XWF-05 | HR | Administration, ICT, relevant department heads | HR policies, approved personnel data fields, credential issuers and retention rules | Restricted access, lifecycle and access-revocation tests | Proposed |
| CMIS-013 | Ensure staff account provisioning, privilege changes, periodic review and separation handoff are authorized and auditable. | ICT-WF-01–02; HR-WF-08; XWF-05 | ICT | HR, department owners, Administration | Approved identity source, role matrix and emergency revocation procedure | Least-privilege, transfer, termination and audit tests | Proposed |
| CMIS-014 | Manage requisitions, supplier review, quotation/evaluation, purchase orders and approvals under approved procurement rules. | PRC-WF-01–03 | Procurement | Finance, Administration, Stores | Procurement policy, thresholds, approved templates and delegation | Approval-path, conflict and duplicate-order tests | Proposed |
| CMIS-015 | Record delivery, inspection, stock receipt/issue/transfer/adjustment, asset custody and disposal. | PRC-WF-04–08; XWF-06–07 | Stores | Procurement, Finance, technical services | Stock/asset registers, inspection criteria, custody and disposal rules | Quantity reconciliation, traceable movements and authorization tests | Proposed |
| CMIS-016 | Link equipment maintenance and service history to identified assets, with competent-person authorization for return to service. | PRC-WF-06–08; ICT-WF-07; XWF-07 | Technical / Biomedical or ICT owner (to confirm) | Stores, Procurement, campus users | Asset ownership, maintenance procedures and competence/authorization matrix | Asset history, service evidence and restricted return-to-service approval | Proposed |
| CMIS-017 | Manage library catalogue, membership, circulation, digital licences and inventory if these services are within institutional scope. | LIB-WF-01–06 | Library (existence and owner to confirm) | ICT, Finance where approved charges exist | Confirmation of service scope, catalogue and licence evidence, circulation rules | Circulation, inventory and licence access tests | Unknown |
| CMIS-018 | Handle student welfare intake, counselling, safeguarding, accommodation and support referrals only where these services exist and are approved for system scope. | SWF-WF-01–06; XWF-08 | Student Welfare (service scope/owner to confirm) | Academic, Examinations, Administration | Service catalogue, confidentiality rules, safeguarding and referral authority | Restricted-case access; minimum-data accommodation handoff tests | Unknown |
| CMIS-019 | Share only the minimum approved operational accommodation instruction with Academic/Examinations; do not expose welfare narratives. | SWF-WF-04; XWF-08 | Student Welfare | Academic, Examinations, privacy lead | Approved decision authority and minimum data specification | Confirm recipient sees instruction only, not confidential case file | Proposed |
| CMIS-020 | Provide ICT service requests, incident handling, change/release control, security response and asset/network support. | ICT-WF-03–07 | ICT | All departments, campus coordinators | Service catalogue, incident plan, change authority and campus inventory | Ticket lifecycle, release approval, incident evidence and asset tests | Proposed |
| CMIS-021 | Assess and govern external integrations before any live connection, including payment, messaging, identity and NACTVET-related services. | ICT-WF-08; FIN-WF-02–03; XWF-04 | ICT integration owner | Finance, Registry, provider, security/privacy reviewers | Provider/API evidence, contracts, data-flow and security/privacy assessment | Sandbox tests, idempotency, failure handling and formal go-live approval | Proposed |
| CMIS-022 | Control data access, exports, retention, legal holds, archival retrieval and secure disposal. | ICT-WF-09; ADM-WF-03; HR-WF-07; SWF-WF-03 | Records / data owners (to confirm) | ICT, privacy/legal lead, all departments | Data inventory, owner matrix, approved retention schedule and legal review | Export approval, scope restriction, hold and disposal evidence tests | Proposed |
| CMIS-023 | Provide management reporting from reconciled, permission-scoped source records with definitions and refresh rules. | FIN-WF-06; ACA-WF-05; EXM-WF-04; ADM-WF-02 | Management / report owners (to confirm) | Finance, Registry, Academic, Examinations, ICT | Report catalogue, KPI definitions, source owners and access policy | Reconcile reports to source registers; verify row-level access | Proposed |
| CMIS-024 | Maintain controlled institutional correspondence, decisions, policy versions and administrative service requests. | ADM-WF-01–04 | Administration | All process owners, Records | Correspondence classification, delegation, document control and retention rules | Version history, restricted access, approval and closure evidence | Proposed |
| CMIS-025 | Support approved notifications and communication channels without treating delivery as proof of approval or transaction success. | REG-WF-03; FIN-WF-02–04; EXM-WF-04; ICT-WF-03 | Process owner per notification | ICT, relevant recipients | Approved templates, channels, consent/notice and escalation rules | Delivery/failure logging, duplicate prevention and privacy tests | Proposed |
| CMIS-026 | Provide secure backup, restore, continuity and recovery operations under institution-approved ownership and targets. | ICT-WF-05; ICT-WF-06; ICT-WF-09 | ICT / system owner | Management, data owners, provider | Approved RPO/RTO, retention, key custody, storage and restore authority | Successful isolated restore drill and documented recovery evidence | Proposed |

### Register interpretation
- Workflow references point to proposed workflow drafts, not proof that NEMAHAI currently performs the process.
- A requirement can depend on several workflows; one workflow can support multiple requirements.
- A requirement is not ready for development until owner, scope, rules, data authority, acceptance evidence, priority and approval are recorded.
- If a service does not exist at NEMAHAI, mark the related requirement Rejected or Deferred only after the authorized stakeholder confirms the decision.

## 3. Cross-department handoff validation matrix

Validate both sides of every handoff. The sending department must identify the event and minimum data; the receiving department must confirm acceptance, authority and exception handling.

| Handoff | Source → recipient | Minimum proposed handoff | Receiver confirmation / control | Open decision |
|---|---|---|---|---|
| H-01 | Admissions/Registry → Finance → Academic | Student reference, programme/campus, cohort, enrolment status and effective date | Finance confirms account setup; Academic confirms eligibility for academic setup | Which event makes enrolment official and which system owns each field? |
| H-02 | Finance → Examinations | Verified clearance state/reference, applicable period and timestamp; no unnecessary transaction details | Examinations checks the authoritative Finance status at decision time | Are fees a condition of examination eligibility, and who approves exceptions? |
| H-03 | Academic → Examinations → Registry | Approved assessment inputs, moderation outcome, publication status and student reference | Examinations validates academic source; Registry records approved result status | Which office owns final result publication and transcript data? |
| H-04 | Registry/Finance/Examinations → NACTVET liaison | Authorized request/record references and internal clearance evidence only | NACTVET remains official issuer/verification authority; college tracks its own submissions and responses | What official channels, formats and response evidence are available? |
| H-05 | HR → ICT | Staff identifier, employment/account status, department, approved role request and effective date | ICT validates authorization and applies least-privilege access; record completion | Who can request, approve, execute and urgently revoke access? |
| H-06 | Procurement/Stores → Finance | Approved order, supplier, receipt/inspection, invoice and discrepancy references | Finance performs approved matching and records payment decision | Two-way/three-way match rules, thresholds and accounting treatment? |
| H-07 | Stores → Biomedical/ICT maintenance | Asset ID, location/custodian, fault description and service history reference | Competent authorized technician records findings and return-to-service decision | Competence matrix, safety escalation and service responsibility? |
| H-08 | Student Welfare → Academic/Examinations | Minimum approved accommodation instruction and effective period only | Academic/Examinations acknowledge implementation without access to case narrative | Who authorizes accommodation and what is the minimum data set? |
| H-09 | Library → Finance | Approved charge/reference only if policy confirms a charge exists | Finance remains authoritative for payment verification and posting | Are fines/replacement charges actually used and approved? |
| H-10 | All departments → ICT / Records | Approved service request, data owner, sensitivity, purpose and scope | ICT/Records validate access, retention, export or support authorization | Who owns records, service levels and escalation at each campus? |

## 4. Source-of-truth and data ownership decision register

This matrix proposes the *likely business owner to validate*; it does not declare the current system of record.

| Data domain | Proposed authoritative business owner | Candidate authoritative record | Downstream consumers | Decision required |
|---|---|---|---|---|
| Institutional structure and campuses | Administration / Management | Approved organization and campus register | All departments | Confirm official names, hierarchy and effective dates |
| Applicant and student identity | Admissions & Registry | Approved student master register | Finance, Academic, Examinations, Library if applicable | Unique identifier, duplicate resolution, correction authority |
| Programme and curriculum | Academic | Approved programme/curriculum register | Registry, Examinations, Finance | Programme versions and effective cohorts |
| Student charges and payments | Finance | Approved fee schedule, account ledger and verified payment register | Registry, Examinations, Management | Posting authority, provider evidence and reconciliation |
| Academic results | Academic / Examinations (boundary to approve) | Approved assessment and result register | Registry, students, Management | Who owns marks, moderation, publication and transcript |
| Certificate tracking | Registry / Examinations | Internal clearance and submission/response register | Student, Management | NACTVET interface and official evidence |
| Staff employment status | HR | Approved personnel/status register | ICT, department heads, Finance where approved | Minimum fields shared with other departments |
| User identities and access | ICT, based on authorized business requests | Identity/account and access audit register | All departments | Identity proofing, role authority and access review |
| Procurement and supplier records | Procurement | Approved requisition, evaluation and order register | Stores, Finance, Management | Approval authority and procurement method |
| Stock and asset custody | Stores / named asset custodian | Stock and asset register | Finance, Biomedical/ICT, departments | Asset ownership, location, movement and write-off |
| Library records | Library (if confirmed) | Catalogue, borrower and circulation register | Finance only for approved charges; ICT for access | Confirm service and system scope |
| Welfare records | Student Welfare (if confirmed) | Restricted welfare case register | Minimal operational handoff only | Confirm service, confidentiality and lawful access |
| Security, backup and system logs | ICT / security owner | Approved system logs, configuration and recovery records | Authorized management/auditors | Custody, retention, monitoring and access |
| Institutional correspondence and decisions | Administration / Records | Controlled correspondence and decision register | Assigned offices, Management | Classification, approval and archive rules |

## 5. RACI and approval matrix template

Complete this with named institutional roles during interviews. Do not assume that the developer, system administrator or department head is automatically the policy approver.

| Activity / decision | Responsible (does work) | Accountable (final owner) | Consulted | Informed | Evidence of authority |
|---|---|---|---|---|---|
| Approve scope and requirements baseline | TBD | TBD | Process owners, ICT, privacy/legal | Project stakeholders | Signed decision / minutes |
| Approve fee schedules and adjustments | TBD | TBD | Finance, Registry, Management | Affected users | Approved schedule / delegation |
| Verify payment and clear account | TBD | TBD | Finance, Registry | Examinations where authorized | Reconciliation and approval record |
| Approve and publish results | TBD | TBD | Academic, Examinations, Registry | Students / Management as approved | Moderation and publication record |
| Approve staff role and access | TBD | TBD | HR, department owner, ICT | User | Approved access request |
| Approve procurement commitment | TBD | TBD | Procurement, Finance, Stores | Requesting department | Delegation / procurement record |
| Approve welfare accommodation disclosure | TBD | TBD | Welfare, privacy lead, receiving office | Student as appropriate | Restricted authorization record |
| Approve integration or production release | TBD | TBD | ICT, business owner, security/privacy | Management | Formal go-live/change approval |
| Approve export, retention exception or disposal | TBD | TBD | Data owner, Records, ICT, legal/privacy | Requester | Approved request / disposal record |

RACI definitions: **R** performs; **A** is ultimately accountable; **C** provides input; **I** receives information. Assign one accountable role per decision unless institutional governance explicitly defines otherwise.

## 6. Acceptance evidence and validation gate

For each Approved requirement, create one or more test cases with:
- Requirement ID and linked workflow ID(s).
- Preconditions, role, campus and synthetic test data.
- Normal path, negative path, exception and recovery path.
- Expected result, validation rule and audit event.
- Evidence artifact (test report, screenshot with synthetic data, signed checklist or controlled log).
- Tester, institutional witness, date, build/commit and result.
- Defect ID and retest evidence where a test fails.

| Gate | Required evidence | Gate outcome |
|---|---|---|
| G0 — Process exists | Process owner confirms service/process exists and is in scope | Otherwise mark Unknown / Deferred / Rejected by decision |
| G1 — Current state validated | Interview notes and sanitized current forms/registers/policies | Gaps and campus differences recorded |
| G2 — Future state approved | Workflow, actors, exception paths and authority matrix | Process owner and authorized approver sign |
| G3 — Data and privacy approved | Field inventory, source-of-truth owner, sensitivity, purpose, access and retention | Privacy/security review complete |
| G4 — Requirement baselined | Stable ID, measurable acceptance criteria, priority, dependency and release target | Authorized baseline approval |
| G5 — Build verified | Linked tests, security checks, defect disposition and traceability | Technical QA evidence accepted |
| G6 — UAT accepted | Institutional users execute agreed scenarios using synthetic or specifically authorized test data | Signed UAT result and open-risk acceptance |
| G7 — Release authorized | Hosting, backup/restore, support, training, migration, security and rollback evidence | Separate written production authorization |

Passing a technical test does not equal institutional acceptance. A draft workflow or this register alone never authorizes production deployment.

## 7. Unresolved decision log

| Decision ID | Question requiring institutional answer | Proposed decision owner | Evidence / participants | Status |
|---|---|---|---|---|
| DEC-001 | Confirm exact campuses, departments, programmes, student/staff populations and current process owners. | Management / Administration | Organization chart, campus register, interviews | Open |
| DEC-002 | Confirm which proposed Library and Student Welfare services exist and belong in scope. | Management / relevant service owners | Service catalogue, staff confirmation | Open |
| DEC-003 | Approve student identity, duplicate resolution and correction authority. | Registry | Existing registers and forms | Open |
| DEC-004 | Approve fee schedules, payment verification evidence, debt rules and clearance exceptions. | Finance / Management | Fee policy, sample redacted reconciliations | Open |
| DEC-005 | Confirm examination eligibility, result moderation/publication and appeals authority. | Academic / Examinations | Regulations, calendars, approval records | Open |
| DEC-006 | Confirm internal certificate tracking and NACTVET communication/verification process. | Registry / Examinations | Current official guidance and sanitized correspondence | Open |
| DEC-007 | Approve staff data fields, credential verification and HR-to-ICT account lifecycle. | HR / ICT | HR forms, role matrix, exit procedure | Open |
| DEC-008 | Confirm procurement methods, approval thresholds, matching and asset custody. | Procurement / Finance / Stores | Policy, templates, registers | Open |
| DEC-009 | Confirm biomedical/ICT maintenance ownership and technical return-to-service authority. | Management / technical lead | Asset list, maintenance procedure, competence evidence | Open |
| DEC-010 | Approve data owners, privacy roles, retention schedule, legal holds and disclosure controls. | Management / Records / privacy/legal adviser | Data inventory and qualified Tanzanian review | Open |
| DEC-011 | Approve hosting, campus connectivity, identity, backup targets, key custody and recovery operators. | Management / ICT | Hosting and operational assessment | Open |
| DEC-012 | Confirm integrations, provider availability, contracts, costs and production credentials authority. | Business owner / ICT | Provider documentation and due diligence | Open |
| DEC-013 | Approve report definitions, management access and export controls. | Management / data owners | Report catalogue and sample templates | Open |
| DEC-014 | Confirm project scope, priority, budget, delivery phases, training and ongoing support model. | Sponsor / Management | Signed scope and project decision | Open |

## 8. Conflict, duplication and change control

### Conflict resolution
1. Preserve both conflicting statements and identify their source, date and stakeholder.
2. Mark the affected requirement **Disputed**; do not choose the more convenient interpretation.
3. Identify the authorized decision owner and obtain documentary evidence or a recorded decision.
4. Update the requirement, workflow and linked acceptance criteria together.
5. Record decision ID, rationale, approver and effective date; retain the prior version.

### Duplicate control
- Search by outcome and source workflow before creating a new ID.
- If two entries describe the same outcome, keep the more complete stable ID and mark the other as merged/retired with a link; do not reuse IDs.
- Similar workflows may still require separate requirements when owners, data sensitivity, approval or acceptance differ.
- Cross-department handoffs must have one sending owner and one receiving owner, even when several modules participate.

### Change log
| Version | Date | Change | Author | Approval reference |
|---|---|---|---|---|
| 1.0 | 2026-12-19 | Initial consolidated discovery register and validation framework | FIFEHUB project working draft | Not approved |

## 9. Institutional review and sign-off

**Review status:** Not yet reviewed or signed by NEMAHAI in this document.

| Sign-off role | Name / title | Decision (Approve / Return / Reject) | Conditions / comments | Signature / date |
|---|---|---|---|---|
| Project sponsor / management representative | TBD | TBD | TBD | TBD |
| Administration / process governance owner | TBD | TBD | TBD | TBD |
| Finance process owner | TBD | TBD | TBD | TBD |
| Admissions & Registry process owner | TBD | TBD | TBD | TBD |
| Academic process owner | TBD | TBD | TBD | TBD |
| Examinations process owner | TBD | TBD | TBD | TBD |
| HR process owner | TBD | TBD | TBD | TBD |
| Procurement & Stores process owner | TBD | TBD | TBD | TBD |
| Library process owner (if applicable) | TBD | TBD | TBD | TBD |
| Student Welfare process owner (if applicable) | TBD | TBD | TBD | TBD |
| ICT / security owner | TBD | TBD | TBD | TBD |
| Records / privacy or legal reviewer | TBD | TBD | TBD | TBD |

## 10. Readiness conclusion

This consolidated register provides traceability from proposed department workflows to candidate system outcomes, cross-department handoffs, data ownership decisions and acceptance evidence. It is a discovery control artifact, not an approved requirements baseline.

**No requirement is authorized for implementation solely because it appears here.** Obtain process-owner validation, institutional decisions, privacy/security review, measurable acceptance criteria and formal sign-off. Continue using synthetic data. Do not connect live payment, NACTVET, messaging or other external services; migrate real records; or deploy a production CMIS until separate approvals and release gates are satisfied.
