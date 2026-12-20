# NEMAHAI Data Governance, Master Data Management & Data Quality Strategy

**Status:** Proposed institutional governance and design baseline — pending NEMAHAI validation and formal approval  
**Version:** 1.0  
**Scope:** Institution-wide CMIS data governance, master/reference data, quality controls, stewardship, lifecycle, provenance and accountability.

> This document is a decision framework, not an approved institutional policy, production schema, legal opinion or evidence of regulatory compliance. Candidate owners and controls must be confirmed with NEMAHAI. Do not use it as authority to collect, disclose, migrate or change live records.

## 1. Purpose and relationship to existing specifications

This strategy establishes the governance layer connecting the existing canonical data dictionary, department data ownership and field-level access specification, entity lifecycle model, database integrity and migration strategies, privacy checklist, monitoring strategy and department workflows.

It defines:
- who is accountable for the meaning, quality and approved use of each data domain;
- how master, reference, transactional and analytical data are distinguished;
- how authoritative sources, identifiers, provenance and corrections are controlled;
- how data quality is measured, reviewed, remediated and reported;
- how cross-campus records and departmental handoffs remain consistent;
- which decisions must be made by NEMAHAI before implementation.

Companion documents remain authoritative for their detailed subject matter. This strategy does not replace them or silently approve their proposed fields, roles or workflows.

## 2. Status vocabulary and governance principles

| Status | Meaning |
|---|---|
| Confirmed | Verified with an authorised institutional owner and supporting evidence |
| Proposed | Candidate design requiring review |
| Conditional | Apply only if NEMAHAI confirms the service or process exists |
| Unknown | Evidence or decision is missing |
| Disputed | Owners or source records conflict; resolution is required |
| Approved | Explicitly authorised by the designated institutional decision-maker and recorded |

Principles:
1. **Accountability follows the business domain.** ICT provides technical custody and controls; it does not become the business owner of academic, finance, HR or student information.
2. **One authoritative record per defined business fact.** Multiple departments may consume a controlled view, but conflicting copies must not silently become competing sources of truth.
3. **Purpose before collection.** Every field and processing activity needs a defined, approved purpose and appropriate privacy review.
4. **Stable identity, mutable attributes.** Internal identifiers do not change when names, phone numbers, campus assignments or programme details change.
5. **No silent correction or destructive overwrite.** Consequential changes retain provenance, actor, timestamp, reason and required approval.
6. **Quality is owned, not delegated to software alone.** Validation can detect defects; accountable stewards resolve business meaning.
7. **Evidence is not automatically truth.** A screenshot, attachment, spreadsheet or notification is evidence unless an approved process designates it authoritative.
8. **Least privilege and minimum disclosure.** Quality work and reporting must not expose unnecessary personal or restricted data.
9. **Auditability without indiscriminate logging.** Preserve decision history while excluding secrets and unnecessary sensitive payloads.
10. **No fabricated institutional rules.** Unconfirmed policies, identifiers, retention periods, thresholds and approval delegations remain open decisions.

## 3. Governance operating model

Establish a Data Governance Committee or equivalent decision forum only after NEMAHAI confirms its membership and authority. Candidate responsibilities:

| Function | Candidate accountability | Decision boundary |
|---|---|---|
| Institutional sponsor | Approves governance mandate, priorities and material policy | Does not edit domain records as a substitute for owners |
| Data Governance Committee | Resolves cross-domain definitions, ownership disputes, standards and priorities | Cannot override legal obligations or delegated approval controls |
| Domain data owner | Accountable for definitions, quality objectives, access purpose and business acceptance | Approves domain rules within documented delegation |
| Data steward | Maintains dictionary, validation rules, issue queue and quality evidence | Does not independently approve own high-impact corrections |
| Record creator/custodian | Enters or maintains records with source evidence | Cannot certify unsupported facts |
| ICT/data platform custodian | Implements access, validation, lineage, backup and technical controls | Does not decide business truth |
| Privacy/legal adviser | Reviews lawful purpose, rights, sharing, retention and regulatory duties | Legal interpretation requires qualified advice |
| Internal reviewer/auditor | Independently examines evidence and control operation | Read-only or formally authorised review; no self-approval |

A person may hold more than one operational function only where NEMAHAI approves separation-of-duty safeguards. Record the approver, delegation, effective period and scope. A job title alone is not proof of authority.

## 4. Candidate domain ownership register

The following assignments are proposals to validate, not confirmed organisational appointments.

| Domain | Candidate accountable owner | Stewardship / contributors | Key source-of-truth question |
|---|---|---|---|
| Institution, campus, department | Administration | Authorised administration staff; ICT maintains technical identifiers | Which approved organisation chart and campus register governs? |
| Applicant and admission | Admissions & Registry | Admissions staff | Which signed decision and admission register is authoritative? |
| Student identity and enrolment | Registry | Registry staff; Academic and Finance contribute controlled facts | Which student master record and status history is authoritative? |
| Programme and curriculum | Academic | Academic office and approved programme coordinators | Which approved curriculum/version and regulator reference applies? |
| Academic delivery and attendance | Academic | Authorised lecturers and academic administrators | Which class/attendance source is approved? |
| Assessment, marks and results | Examinations with Academic governance | Examiners, moderators and authorised approvers | What constitutes the approved result and publication authority? |
| Fees, charges and finance policy | Finance | Authorised finance officers | Which approved fee schedule and effective date applies? |
| Receipts, payment and reconciliation | Finance | Cashiers/finance operators and independent reviewers | What evidence and review make a payment verified? |
| Staff and employment | HR | HR officers and authorised managers | Which signed contract and approved personnel record governs? |
| Procurement and suppliers | Procurement | Procurement officers and authorised approvers | Which approved vendor and procurement record is authoritative? |
| Stores and inventory | Stores / Procurement | Storekeepers and independent stock reviewers | Which receipt, issue and stock count establishes quantity? |
| Assets | Administration / designated asset custodian | Department custodians and Finance | Which asset register and verification record governs? |
| User accounts and access assignments | ICT with institutional authoriser | ICT administrators and role approvers | Who approves account identity, role and scope? |
| Audit events | Relevant business owner for event meaning; ICT for platform custody | Security/audit reviewers | Which event source and retention rule applies? |
| Library | Conditional | Library owner only if service confirmed | Does NEMAHAI operate this service and what system is authoritative? |
| Student Welfare | Conditional and restricted | Named authorised welfare professionals if service confirmed | Does the service exist, what minimum case data is necessary, and who may access it? |
| NACTVET certificate status | Registry tracks institutional process; NACTVET remains external issuer/validator | Authorised Registry staff | Which official NACTVET reference or verification result is available? |

For every domain, record the named owner, delegate, steward, backup steward, approval authority, escalation route, review date and evidence of appointment. Do not infer names or assign real people in this design document.

## 5. Data classification and handling

Use the classification vocabulary already proposed in the field-level access specification. Confirm definitions and examples institutionally before operational use.

- **Public-institutional:** explicitly approved for public or general institutional release.
- **Internal:** routine operational information restricted to staff with a work purpose.
- **Confidential:** personal, financial, academic, employment or otherwise sensitive information.
- **Restricted:** high-impact credentials, security material, safeguarding or tightly controlled case information.

Classification applies at field and record level, not merely at table level. A student profile may contain ordinary administrative fields and restricted attachments; a report must not inherit broad access merely because it combines them. Define masking, export, print, download, retention and sharing controls for each class.

Do not place passwords, tokens, encryption keys, full payment evidence, identity documents, detailed HR case narratives or welfare/counselling notes in generic logs, public repositories, test fixtures or unrestricted reports.

## 6. Data architecture vocabulary

| Data category | Meaning | Examples | Governance control |
|---|---|---|---|
| Master data | Relatively stable entities shared across workflows | Institution, campus, department, student, staff, programme, supplier, asset | Domain owner, canonical identity, lifecycle and duplicate controls |
| Reference data | Controlled lists and codes used to classify records | Student status, payment method, grade scale, workflow state | Versioned code set, effective dates and authorised change |
| Transactional data | Events recording a business action | Payment, receipt, stock movement, result publication, approval | Immutable or append-only history where required; reversal/correction workflow |
| Document/evidence data | Files or references supporting a decision | Signed approval, receipt evidence, contract, result sheet | Provenance, classification, access, integrity and retention |
| Derived/analytical data | Values calculated from governed source records | Balance, enrolment totals, debt ageing, completion rate | Defined formula, source lineage, refresh time and reconciliation |
| Audit/event data | Evidence of actions, access or system state changes | Login, permission change, approval, correction event | Protected access, reliable timestamps, integrity and retention |

Do not store a derived balance as an independently editable fact if it is intended to be calculated from authoritative transactions. If a controlled snapshot is needed for performance or reporting, record its as-of time, calculation version and source watermark.

## 7. Canonical identifiers and reference-number policy

1. Use opaque, stable internal primary identifiers; UUID or another approved non-semantic scheme is a candidate, not a mandated implementation.
2. Do not use names, phone numbers, national identity numbers, email addresses, registration numbers or campus labels as primary keys.
3. Keep internal identifiers separate from external regulator, payment-provider, examination or legacy-system references.
4. Human-readable references may be issued for operational convenience, but their format, uniqueness scope, sequence, reset policy and disclosure risk require owner approval.
5. Never reuse an identifier that has been issued, retired, merged or referenced by an audit or transaction.
6. Store aliases and former references as dated relationships to the canonical record; do not erase the old reference.
7. Define uniqueness scope explicitly: institution-wide, campus-specific, programme-specific, academic-period-specific or provider-specific.
8. Handle concurrent number allocation transactionally; never rely on browser-generated counters or spreadsheet row numbers for authoritative identity.
9. Do not assume NIDA or another national identifier is collected, available, necessary or a valid matching key.
10. Document the source, format, effective period and validation method for every external identifier.

## 8. Master data domains and minimum control expectations

| Master domain | Candidate entities | Minimum control expectations |
|---|---|---|
| Institutional structure | Institution, campus, department, office | Approved hierarchy, stable code, effective dates, no accidental cascade deletion |
| Academic structure | Programme, curriculum version, course/module, cohort, academic period | Approved catalogue, version history, prerequisites and effective dates |
| Student | Applicant, student, enrolment, campus/programme affiliation | Identity resolution, status history, transfer history, controlled merges |
| Staff | Staff member, position, department assignment, contract reference | HR-controlled identity and employment history; restricted attachments |
| Finance reference | Fee item, fee schedule, payment method, account/cost centre if approved | Effective dates, approval, currency and version control |
| Supplier | Supplier, contact, approved vendor status | Duplicate review, verification evidence and status history |
| Stores | Item, unit of measure, store/location | Controlled units, item codes, stock movement history |
| Assets | Asset, category, location, custodian | Unique asset identity, transfer and disposal history |
| User/access | User account, role, scope assignment | Separate login identity from business identity; approval, expiry and audit |
| Workflow reference | Status code, reason code, decision type | Controlled state machine, documented meanings and versioning |

Library catalogue/borrower and Student Welfare case entities remain conditional until the institution confirms those services and their data requirements.

## 9. Source-of-truth register and conflict resolution

For each field or record type, maintain a source-of-truth register with:
- domain and attribute name;
- authoritative system, register, signed document or external authority;
- source owner and steward;
- evidence type and verification method;
- effective date and known limitations;
- permitted downstream copies and update direction;
- conflict-resolution owner and escalation path.

A downstream report, spreadsheet export, cached view or copied attachment is not automatically authoritative. When sources conflict:
1. prevent the disputed value from silently overwriting the current canonical value;
2. preserve both source claims and their provenance;
3. classify the record as disputed or pending verification;
4. route to the accountable domain owner;
5. obtain evidence and independent approval where required;
6. record the decision, rationale, actor, date and superseded value;
7. propagate the approved correction through controlled interfaces and reconcile affected records.

Never resolve a dispute solely by choosing the newest timestamp, most complete row or highest-ranking user.

## 10. Data quality dimensions and measurable definitions

Each domain owner must approve which dimensions apply and define numerator, denominator, exclusions, sampling method and review period.

| Dimension | Operational definition | Example control |
|---|---|---|
| Completeness | Required fields are populated for the applicable workflow state | Required field checks at submission |
| Validity | Values conform to approved format, type, range and code set | Date, currency, status and identifier validation |
| Uniqueness | One canonical record exists for the same real-world entity within an agreed scope | Candidate duplicate detection and review |
| Consistency | Related values agree across governed records and systems | Student programme and enrolment consistency |
| Accuracy | Values are supported by authoritative evidence | Source verification and sampled review |
| Timeliness | Data is recorded and updated within an approved service window | Late-entry and stale-record monitoring |
| Integrity | Relationships and transactions preserve business rules | Foreign keys, state transitions and balanced transactions |
| Referential integrity | References resolve to valid, correctly scoped records | FK and institution/campus scope checks |
| Lineage/provenance | Source and transformation history can be reconstructed | Import batch, source key and transformation version |
| Conformity | Data follows approved institutional definitions and standards | Dictionary and controlled terminology review |

Do not publish a quality score without documenting its calculation, coverage, exclusions and limitations. A high completeness score does not prove accuracy.

## 11. Validation rules and quality gates

Validation should occur at the earliest practical boundary and be repeated server-side for authoritative writes. Browser-only validation is usability support, not a security or integrity control.

- **Capture:** type, requiredness, allowed values, date logic, units and source evidence.
- **Workflow transition:** required approvals, current state, actor authority and segregation of duties.
- **Persistence:** unique constraints, foreign keys, tenant/institution scope and transaction rules.
- **Import:** file structure, schema version, encoding, duplicate detection, row-level errors and batch totals.
- **Integration:** external reference, signature or verification evidence where supported; retry and idempotency rules.
- **Reporting:** metric definition, as-of timestamp, source completeness and reconciliation.
- **Correction:** reason, evidence, permission, approval and retained before/after values.

A rejected row must produce a safe, actionable error without exposing restricted data. Never silently discard invalid rows or report a successful import when some records failed.

## 12. Duplicate detection, identity resolution and merges

Duplicate detection may use candidate matching signals such as exact internal/external references, normalised names, dates or approved contact attributes. Matching rules must be validated for the population and must not treat any single personal attribute as conclusive identity.

- Use deterministic matching only where a unique, authoritative identifier and scope have been confirmed.
- Treat fuzzy matches as review candidates, not automatic merges.
- Keep a review queue with match rationale, confidence explanation, source references and assigned steward.
- Require an authorised domain owner and, for high-impact records, a second reviewer before merge.
- Preserve losing identifiers as aliases and keep all transactions, results, approvals, attachments and audit references traceable to the surviving canonical record.
- Prohibit merging across different people merely to clean a report or resolve a conflicting name.
- Provide a controlled unmerge/compensation process if a merge is later found incorrect.
- Do not merge finance transactions, staff employment records or academic results by deleting one side.

## 13. Lifecycle, correction, archival and disposal

The approved lifecycle for each domain must define create, validate, activate, update, suspend, correct, merge, supersede, archive, retain and dispose transitions.

1. Creation records the actor, source, time and applicable approval.
2. Activation follows the domain's required validation and approval.
3. Corrections create a new version or event and preserve the prior value and reason.
4. Deactivation prevents new use without destroying historical references.
5. Merge and supersession preserve aliases, links and decision history.
6. Archival preserves integrity, retrieval controls and legal-hold status.
7. Disposal occurs only under an approved retention schedule, legal review and documented authorisation.
8. Backups, exports and derived copies must be included in the lifecycle plan.

No routine hard-delete of authoritative academic, financial, HR, approval or audit history. Any lawful disposal exception must be designed with qualified advice and a documented, auditable process. This strategy does not set retention periods.

## 14. Transactional data and domain-specific integrity

### 14.1 Finance and payments
- Keep charges, payment attempts, receipts, allocations, waivers, reversals and adjustments distinguishable.
- A payment is not verified merely because a user selected a status, uploaded an image or supplied a reference.
- Preserve pending, verified and rejected states and the authorised reviewer, evidence reference, timestamp and rejection reason.
- Prevent duplicate posting through approved idempotency and uniqueness rules.
- Reconcile provider/bank evidence to internal entries before recognising verified revenue.
- Corrections use reversal/adjustment entries with a linked reason; do not rewrite a historical payment amount.
- Define fee schedules and balances only after Finance confirms rules, effective dates and treatment of partial payments, waivers and refunds.

### 14.2 Academic and examination records
- Preserve assessment source, assessor, moderation, approval, publication and amendment history.
- Distinguish draft, submitted, moderated, approved and published states as confirmed by institutional workflow.
- Restrict result amendments to authorised roles with reasons and evidence; retain prior published values.
- Define grade scales and rounding rules by approved programme/curriculum version.
- Reconcile totals and progression decisions against approved source records.

### 14.3 Student and admissions records
- Separate applicant, admission decision, enrolment and student identity lifecycle.
- Preserve campus/programme transfers and status effective dates.
- Do not overwrite former names, identifiers or affiliations when a correction or transfer occurs.
- Track NACTVET certificate requests, internal clearance, submission references and external verification status only. **NACTVET remains the official certificate issuer/validator; the college must not be represented as issuing NACTVET certificates.**

### 14.4 HR, procurement, stores and assets
- HR records retain employment, contract and credential history with restricted access.
- Procurement records link requisition, approval, supplier, purchase order, receipt and invoice evidence.
- Stock is derived from controlled receipts, issues, returns and adjustments; physical counts require variance review.
- Asset transfers, custody, impairment and disposal retain approval and history.
- Supplier or staff master corrections must not rewrite historical transactions.

### 14.5 Conditional domains
Library and Student Welfare quality rules must not be implemented until NEMAHAI confirms service existence, owner, purpose, minimum fields, sensitivity and legal/retention controls. Welfare case information requires especially narrow access and must not be copied into general student dashboards.

## 15. Cross-campus, institution and tenant boundaries

The current prototype and prior specifications describe institutional and campus concepts; the final organisational and tenant model remains subject to discovery.

- Campus is an organisational scope and is **not automatically a tenant**.
- A student may have historical or concurrent campus relationships only if approved rules permit them; do not encode assumptions into uniqueness constraints.
- Define whether programme, course, staff, supplier, fee schedule and reference catalogues are institution-wide or campus-specific.
- Every cross-campus view, export, import, report and API must apply an explicit authorised scope.
- Record the originating campus and effective dates for campus-scoped transactions.
- Institution/tenant isolation must be enforced server-side and in database constraints where applicable, not by UI filters alone.
- Shared master records require an explicit owner and change propagation policy.
- Do not allow campus users to create duplicate institution-wide reference entities through local workarounds.

## 16. Imports, exports, migration and reconciliation

Every import/export process must have an owner, approved purpose, schema/version, access scope, source record, validation report, operator, timestamp and retention/disposal rule.

For imports:
1. inventory and authorise the source;
2. preserve an immutable source snapshot and checksum where appropriate;
3. map source fields to approved canonical definitions;
4. profile missing, malformed, duplicate and conflicting records;
5. stage and validate without changing authoritative data;
6. obtain domain-owner approval for exceptions and mapping;
7. execute an idempotent, logged import;
8. reconcile source counts, accepted rows, rejected rows and resulting totals;
9. retain a decision and exception register;
10. securely dispose of temporary files when permitted.

Exports must be purpose-bound, field-minimised, scoped, logged where appropriate and protected in transit and at rest. No public share links or personal email transfers for confidential records without explicit institutional approval and suitable safeguards.

Migration acceptance must reconcile counts and control totals by domain and period. A successful technical import does not establish business accuracy or completeness.

## 17. Data dictionary, metadata and change control

Maintain the canonical dictionary as a governed artefact. Each field definition should include:
- canonical name and business label;
- plain-language definition and permitted purpose;
- domain, entity and accountable owner/steward;
- type, format, unit, null meaning and allowed values;
- classification and permitted access;
- authoritative source and provenance;
- validation, uniqueness and relationship rules;
- lifecycle, correction and retention references;
- downstream dependencies, reports and interfaces;
- status, version, approver and effective date.

A proposed field or definition change requires impact analysis across forms, APIs, database constraints, imports, reports, integrations, training and retention. Breaking changes require versioning, migration plan, rollback/compensation plan and owner approval. Do not change a canonical definition merely to accommodate one spreadsheet.

## 18. Reporting, analytics and metric governance

Every institutional KPI must have a named owner and a documented metric definition: purpose, formula, numerator, denominator, population, exclusions, time basis, source domains, refresh time, campus scope and approval.

- Distinguish operational current-state figures from period-end snapshots.
- Define whether withdrawn, deferred, transferred, inactive or duplicate records are included.
- Avoid summing duplicated student or transaction rows created by joins.
- Reconcile finance and academic dashboards to approved registers.
- Show unknown, missing and stale data rather than silently treating it as zero.
- Apply row/field access and disclosure thresholds to reports and exports.
- Mark provisional metrics as provisional until owners approve them.
- Preserve metric definition versions so historical reports can be interpreted.

## 19. Data quality issue management

Use a controlled issue register or workflow with:
- issue ID, domain, severity and detection source;
- affected record references, minimised to what is necessary;
- dimension and rule violated;
- impact, scope and downstream dependencies;
- accountable owner, steward and due date;
- containment action and correction proposal;
- evidence and required approvals;
- resolution, verification and closure date;
- recurrence/root-cause classification.

Prioritise defects by impact on student safety/welfare, academic decisions, financial integrity, legal obligations, privacy, operational continuity and reporting. Do not close an issue solely because a field was edited; verify downstream consistency and evidence.

## 20. Candidate data quality indicators

Thresholds and targets must be approved after a baseline measurement; none are asserted here.

| Indicator | Candidate calculation | Owner / review |
|---|---|---|
| Required-field completeness | Valid populated required fields / applicable required fields | Domain steward; agreed cadence |
| Duplicate candidate rate | Unresolved duplicate candidates / records screened | Domain owner; periodic |
| Referential integrity exceptions | Invalid or orphan references / references checked | ICT plus domain owner |
| Unverified finance entries | Pending or unresolved payment entries by age | Finance |
| Result amendment traceability | Amendments with complete approval/evidence / amendments sampled | Examinations |
| Stale master records | Records past approved review date / records due for review | Domain owner |
| Import rejection rate | Rejected rows / submitted rows, by batch | Import owner |
| Issue ageing | Open issues by severity and elapsed time | Governance forum |
| Provenance coverage | Records with required source metadata / records sampled | Domain steward |
| Reconciliation variance | Difference between approved source and CMIS control totals | Relevant domain owner |

A metric must not incentivise unsafe behaviour, such as suppressing legitimate corrections to improve a score. Report numerator, denominator, sample coverage and limitations.

## 21. Access, privacy and ethical use

Apply the existing field-level access and privacy discovery specifications. Before a new collection, sharing, analytics or secondary use:
- confirm purpose and necessity;
- obtain qualified Tanzanian privacy/legal advice on applicable obligations and lawful basis;
- confirm controller/processor roles, notices and rights processes where applicable;
- assess sensitivity, risks, retention and cross-border/vendor handling;
- document approvals and technical safeguards;
- use minimised or de-identified data for testing and analytics where appropriate.

Do not claim PDPC registration, legal compliance, consent validity or a specific retention period without documentary confirmation and qualified review. Consent is not a universal substitute for identifying the correct lawful basis.

## 22. Security, audit and operational controls

- Enforce server-side authorisation and institution/campus scope for reads and writes.
- Use least privilege, time-bound elevated access and independent approval for high-impact actions.
- Audit master-data creation, correction, merge, deactivation, export, role change and reference-data changes.
- Protect audit records from ordinary operator alteration; define integrity verification and access review.
- Use reliable timestamps and record actor identity, action, target, outcome and reason without unnecessary sensitive payloads.
- Monitor unusual bulk edits, repeated import failures, duplicate payment references and abnormal export activity.
- Back up governed data and metadata under the approved backup strategy; test restore and reconciliation before relying on recovery claims.
- Separate development, test and production data; use synthetic data for development and demonstrations.
- Do not commit live records, credentials, evidence files, private exports or production logs to GitHub.

## 23. Data governance review cadence and escalation

NEMAHAI must approve actual review intervals. Candidate review events:
- periodic domain-owner review of definitions, duplicates, quality issues and stale records;
- review after material workflow, curriculum, finance or organisational changes;
- review after migration, integration, major incident or audit finding;
- immediate escalation of suspected fraud, unauthorised disclosure, academic-result tampering or material financial misstatement;
- periodic access recertification and steward succession review.

Escalation should identify the domain owner, privacy/security contact, institutional sponsor and independent reviewer. Do not invent service-level deadlines before staffing and operational capacity are known.

## 24. Implementation sequence and acceptance gates

1. **Discover:** confirm institution structure, services, systems, data sources and decision authorities.
2. **Appoint:** name domain owners, stewards, delegates and governance forum.
3. **Inventory:** approve domain register, data inventory, source-of-truth register and classification.
4. **Standardise:** validate canonical dictionary, identifiers, reference data and metric definitions.
5. **Baseline:** profile authorised sample data using synthetic or appropriately de-identified data until live processing is approved.
6. **Design:** translate approved rules into schema constraints, APIs, workflows, access policies and quality queues.
7. **Test:** verify normal, exception, concurrent, cross-campus, import, correction, merge and audit scenarios.
8. **Pilot:** use an explicitly approved scope and acceptance authority; reconcile results before expansion.
9. **Operate:** assign issue ownership, review cadence, monitoring, training and change control.

A phase cannot pass because documentation exists alone. Acceptance requires named owners, evidence, approved decisions, tested controls and sign-off.

## 25. Candidate verification scenarios

These are proposed test scenarios, not evidence that tests have been executed. Use synthetic data and isolated environments.

| ID | Scenario | Expected control |
|---|---|---|
| DGQ-T01 | Create a campus master record without approval | Reject or hold pending authorised approval |
| DGQ-T02 | Create duplicate campus code within the defined uniqueness scope | Prevent duplicate and explain scope |
| DGQ-T03 | Rename a campus | Preserve stable ID and historical references |
| DGQ-T04 | Retire a department referenced by historical records | Block destructive deletion; retain history |
| DGQ-T05 | Create a programme version with overlapping effective dates | Apply approved conflict rule or require review |
| DGQ-T06 | Student changes campus | Preserve prior affiliation and effective dates |
| DGQ-T07 | Two fuzzy-matched student records are detected | Queue review; do not auto-merge |
| DGQ-T08 | Authorised owner approves a student merge | Preserve aliases, linked transactions and audit history |
| DGQ-T09 | An incorrect merge is discovered | Controlled unmerge/compensation retains traceability |
| DGQ-T10 | Import contains valid and invalid rows | Report accepted/rejected rows accurately; no silent loss |
| DGQ-T11 | Same import batch is submitted twice | Idempotency prevents duplicate authoritative records |
| DGQ-T12 | Import source conflicts with canonical record | Quarantine conflict for owner decision |
| DGQ-T13 | User edits a canonical reference list without authority | Deny and audit attempt |
| DGQ-T14 | Fee schedule changes effective next term | Preserve prior version and apply correct effective date |
| DGQ-T15 | Payment is marked verified without required evidence/reviewer | Prevent verified state |
| DGQ-T16 | Duplicate provider transaction reference is submitted | Prevent duplicate posting within approved scope |
| DGQ-T17 | Published result is corrected | Retain old value, reason, approval and new version |
| DGQ-T18 | Staff member views restricted HR attachment outside scope | Deny and record security event |
| DGQ-T19 | Campus user requests another campus's restricted records | Deny unless approved cross-campus scope exists |
| DGQ-T20 | Report joins one student to multiple transactions | Metric calculation avoids duplicate student counts |
| DGQ-T21 | A required field is not applicable for a workflow | Apply explicit null semantics rather than fabricated value |
| DGQ-T22 | Master record is deactivated | Historical transactions remain readable to authorised users |
| DGQ-T23 | Retention deadline conflicts with legal hold | Suspend disposal and preserve evidence |
| DGQ-T24 | Data quality score is reported | Show formula, denominator, exclusions and sample coverage |
| DGQ-T25 | A field definition changes | Impact analysis and versioned approval required |
| DGQ-T26 | Audit event is queried by ordinary operator | Enforce restricted read access and integrity protection |
| DGQ-T27 | NACTVET certificate status is updated from external evidence | College tracks request/status; issuer remains NACTVET |
| DGQ-T28 | Conditional Library or Welfare domain is not confirmed | Prevent activation/collection until scope and controls approved |
| DGQ-T29 | Export contains confidential fields outside user's purpose | Deny or minimise fields and log authorised export |
| DGQ-T30 | Restored database is used after recovery test | Reconcile master identities, transactions, references and audit history |

## 26. Unresolved institutional decisions

| ID | Decision required | Proposed decision owner |
|---|---|---|
| DGQ-DEC-01 | Who formally sponsors and chairs data governance? | Institutional leadership |
| DGQ-DEC-02 | Which departments and services are confirmed in scope? | Institutional leadership |
| DGQ-DEC-03 | Who are the named owner and steward for each domain? | Department heads / leadership |
| DGQ-DEC-04 | What is the approved institution/campus/department hierarchy? | Administration |
| DGQ-DEC-05 | Which master domains are institution-wide versus campus-specific? | Governance forum |
| DGQ-DEC-06 | What internal identifier formats and uniqueness scopes are approved? | Registry / ICT / domain owners |
| DGQ-DEC-07 | Which external identifiers are collected, necessary and authoritative? | Relevant domain owner with privacy/legal review |
| DGQ-DEC-08 | What are the official programme, curriculum and academic-period sources? | Academic |
| DGQ-DEC-09 | What is the approved student identity, transfer, duplicate and merge process? | Registry |
| DGQ-DEC-10 | Which finance records and evidence establish payment verification and reconciliation? | Finance |
| DGQ-DEC-11 | What are approved fee, waiver, refund and adjustment rules? | Finance / leadership |
| DGQ-DEC-12 | Who may approve, amend and publish examination results? | Academic / Examinations |
| DGQ-DEC-13 | What staff record categories and access restrictions are required? | HR |
| DGQ-DEC-14 | What supplier, stock, unit-of-measure and asset standards are in use? | Procurement / Stores / Administration |
| DGQ-DEC-15 | Does NEMAHAI operate Library and Student Welfare services within this CMIS scope? | Institutional leadership |
| DGQ-DEC-16 | What classification labels, export controls and access review cadence are approved? | Leadership / ICT / privacy adviser |
| DGQ-DEC-17 | Who determines retention periods and legal-hold procedures? | Records owner / qualified legal adviser |
| DGQ-DEC-18 | Which legacy systems/registers are authoritative for each domain? | Domain owners |
| DGQ-DEC-19 | Which data quality targets and review intervals are achievable and approved? | Domain owners / governance forum |
| DGQ-DEC-20 | Which KPIs and metric formulas are official management definitions? | Leadership / relevant owners |

## 27. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Conflicting spreadsheets become competing masters | Source-of-truth register, stewardship and controlled imports |
| Duplicate identities cause wrong academic or finance linkage | Safe matching queue, human review and traceable merge |
| Unapproved field collection increases privacy exposure | Purpose/necessity review and approved dictionary |
| Cross-campus data leakage | Server-side scope enforcement and negative access tests |
| Unreviewed reference changes corrupt reports | Versioned reference data and independent approval |
| Payment or result corrections erase history | Append-only events, reversal/version workflow and audit |
| Poor source data is imported as fact | Staging, provenance, exception handling and reconciliation |
| Quality targets encourage unsafe shortcuts | Balanced metrics, transparent denominators and owner review |
| Conditional services expose unnecessary sensitive data | Keep inactive until service, purpose and controls are confirmed |
| Governance depends on one individual | Named deputy, documented process and succession review |

## 28. Evidence and artefact register

Maintain controlled, versioned copies of:
- approved governance charter and decision log;
- domain owner/steward register and delegation evidence;
- domain inventory and source-of-truth register;
- canonical data dictionary and reference-data catalogue;
- classification and access matrix;
- data quality rules, baselines, issue register and remediation evidence;
- import/export and migration approvals and reconciliation reports;
- KPI definitions and metric version history;
- retention schedule, legal-hold and disposal approvals;
- test evidence, pilot acceptance and change records.

Store confidential evidence only in an institution-approved repository with suitable access and retention controls. This GitHub repository is for design artefacts and synthetic examples, not confidential institutional records.

## 29. Production-readiness boundary

The repository currently describes a browser-based test prototype whose demo data is held in browser localStorage. This document does not create a production database, server-side validation, master-data service, identity-resolution engine, quality dashboard, access-control enforcement, audit immutability, privacy programme or institutional governance appointments.

No live NEMAHAI records have been profiled, imported, corrected, merged, reconciled or tested by this documentation change. No institutional policy, legal compliance status, data quality baseline, target threshold, retention period, hosting arrangement or owner appointment is asserted. Continue using synthetic test data until NEMAHAI authorises a properly governed and secured environment.

## 30. Approval and change history

Approval is pending. Before operational adoption, record:
- approving institutional body and named authority;
- approved version and effective date;
- domains and services covered;
- named owners, stewards and delegates;
- linked policies and legal/privacy review;
- exceptions, review cadence and next review date.

Any material change to ownership, canonical definitions, identifier policy, quality rules, classification, retention or metric definitions must be versioned and approved through the institution's change-control process.
