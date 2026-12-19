# NEMAHAI Database Schema & Data Model Discovery Checklist

**Status:** Discovery only — not an approved schema, migration plan, or production implementation.  
**Institution:** New Mafinga Health & Allied Institute (NEMAHAI), Mafinga, Iringa, Tanzania.

## Purpose
Capture the institution's actual data entities, ownership, relationships, lifecycle, constraints, history, reporting needs, and migration rules before approving a production database design. Complete this with authorised data owners from each department. Do not use live personal data in this checklist.

## 1. Data governance and ownership
- [ ] Name the accountable owner for each data domain and the person authorised to approve definitions.
- [ ] Identify authoritative source systems, paper registers, spreadsheets, and duplicate records.
- [ ] Define who may create, read, correct, approve, archive, and export each record type.
- [ ] Record retention, archival, correction, legal-hold, and disposal requirements for review by the institution.
- [ ] Establish a data dictionary owner and change-approval process.

## 2. Institutional hierarchy and campus model
- [ ] Confirm legal/institution identity, campus count, campus names, and operational status.
- [ ] Decide which entities are institution-wide versus campus-specific.
- [ ] Confirm whether departments, programmes, fee schedules, stock locations, and staff assignments can span campuses.
- [ ] Define effective dates for campus and organisational changes.
- [ ] Decide how transfers between campuses are represented without losing history.

## 3. Identity and master records
- [ ] Define canonical student, applicant, staff, supplier, borrower, and asset identifiers.
- [ ] Specify identifier format, uniqueness scope, generation authority, and whether identifiers can ever be reused.
- [ ] Define minimum required fields and optional fields for each master record.
- [ ] Identify sensitive attributes and restrict their collection to a documented purpose.
- [ ] Define duplicate detection and human-reviewed merge/split procedures.
- [ ] Keep external identifiers (including NACTVET-related identifiers) distinct from internal IDs.

## 4. Admissions and student registry entities
- [ ] Map applicant, application, programme choice, admission decision, offer, enrolment, student profile, guardian/emergency contact, and document records.
- [ ] Define the applicant-to-student conversion and re-admission rules.
- [ ] Define programme, cohort/intake, academic year, campus, class/group, and study-status relationships.
- [ ] Record identity corrections as controlled, attributable changes.
- [ ] Define withdrawal, deferment, transfer, completion, and reactivation lifecycles.

## 5. Academic structure and curriculum
- [ ] Identify programme, award, course/module, curriculum version, academic year, semester/term, class, and teaching group entities.
- [ ] Define course prerequisites, credit/contact hours, and curriculum effective dates only from approved institutional rules.
- [ ] Model lecturer allocation, timetable, attendance, practical/clinical placement, and teaching delivery where required.
- [ ] Preserve historical curriculum versions for past cohorts.
- [ ] Confirm whether cross-campus teaching and shared modules are supported.

## 6. Assessment, examination, and results
- [ ] Map assessment components, examination events, candidate lists, marks, moderation, approval, publication, and correction records.
- [ ] Define the source of truth for grading scales, pass rules, resits, progression, and completion.
- [ ] Preserve original submitted marks and every authorised amendment with actor, timestamp, reason, and approval.
- [ ] Separate draft, moderated, approved, and published result states.
- [ ] Define examination eligibility and permit/ID relationships with Finance and Registry.
- [ ] Do not expose unpublished results through self-service interfaces.

## 7. Finance, fees, payments, and debt
- [ ] Map fee schedules, student charges, invoices/statements, payment transactions, allocations, waivers, refunds, reversals, and balances.
- [ ] Define the ledger model and whether balances are derived from immutable transactions.
- [ ] Specify currency and monetary precision (TZS and two decimal places only if institutionally confirmed).
- [ ] Define payment channels, provider references, settlement batches, reconciliation outcomes, and duplicate handling.
- [ ] Keep pending, verified, rejected, reversed, and refunded states distinct.
- [ ] Define expense, petty-cash, budget, approval, and supplier-payment entities if in scope.
- [ ] Identify who approves balance adjustments and how disputes are recorded.
- [ ] Do not invent fee rules or migrate unverified balances as settled facts.

## 8. Human resources and staff records
- [ ] Map staff profile, employment, contract, appointment, department assignment, campus assignment, qualifications, licence/permit, leave, attendance, and exit records.
- [ ] Define effective-dated transfers, acting appointments, contract renewals, and role changes.
- [ ] Restrict confidential HR, disciplinary, grievance, and payroll data to approved roles.
- [ ] Decide whether payroll is internal, imported, or integrated with an external system.
- [ ] Preserve credential verification source, date, status, and reviewer.

## 9. Procurement, inventory, and assets
- [ ] Map requisition, quotation, evaluation, purchase order, goods receipt, supplier invoice, and approval records.
- [ ] Define stock item, category, store/location, batch, serial number, expiry, stock movement, and stock count entities.
- [ ] Distinguish consumables, equipment, and fixed assets.
- [ ] Model biomedical equipment ownership, custody, maintenance, calibration, and disposal history where applicable.
- [ ] Define traceability from requisition to receipt, invoice, payment, and stock/asset update.

## 10. Library and learning resources
- [ ] Map bibliographic record, copy/item, borrower, loan, return, renewal, reservation, fine/charge, and digital resource.
- [ ] Define whether library inventory is shared across campuses or campus-specific.
- [ ] Record licensing, access expiry, and permitted use for digital resources.
- [ ] Keep circulation history and authorised adjustments traceable.

## 11. Student welfare and sensitive cases
- [ ] Define case metadata, referral, appointment/follow-up, support action, and closure records only to the minimum necessary detail.
- [ ] Separate highly sensitive case content from general student profile and ordinary management reports.
- [ ] Define strict access, confidentiality, retention, and safeguarding review requirements.
- [ ] Avoid storing unnecessary counselling narratives or sensitive attachments in broadly accessible tables.

## 12. Users, roles, permissions, and audit
- [ ] Model users separately from staff/student domain records where appropriate.
- [ ] Define institution, campus, department, role, permission, assignment, and effective-date relationships.
- [ ] Enforce tenant/institution boundaries in keys, foreign keys, queries, and service authorisation.
- [ ] Define separation of duties for payment review, result approval, HR approvals, and account administration.
- [ ] Record security-sensitive actions in append-only audit/event history with actor, time, target, action, and reason.
- [ ] Never rely on frontend hiding alone to enforce access.

## 13. Documents and file metadata
- [ ] Inventory document types, owners, associated records, sensitivity, retention, and access rules.
- [ ] Store file metadata and integrity hashes separately from binary storage where appropriate.
- [ ] Define versioning, replacement, expiry, malware scanning, and access logging.
- [ ] Do not put public file URLs or sensitive document contents in unrestricted records.
- [ ] Confirm approved storage and backup arrangements before implementation.

## 14. Relationships, cardinality, and lifecycle
- [ ] Draw entity-relationship diagrams for each domain and shared cross-domain entities.
- [ ] Confirm one-to-one, one-to-many, and many-to-many relationships with data owners.
- [ ] Identify optional versus mandatory relationships and valid lifecycle transitions.
- [ ] Define soft deletion versus archival; preserve financial, academic, and audit history.
- [ ] Specify referential actions (restrict, cascade, set null) per relationship; avoid blanket cascading deletes.
- [ ] Identify circular dependencies and transaction boundaries.

## 15. Data integrity and database constraints
- [ ] Define primary keys, unique constraints, foreign keys, check constraints, and not-null rules.
- [ ] Specify uniqueness scope including institution, campus, academic year, and provider where relevant.
- [ ] Define normalisation requirements and justified denormalised/read models.
- [ ] Define date/time zone handling and consistent timestamp semantics.
- [ ] Define decimal precision, enumerations/reference tables, null semantics, and validation ownership.
- [ ] Use database transactions for multi-record operations that must succeed or fail together.

## 16. History, versioning, and provenance
- [ ] Identify which records require effective-dated history, immutable events, or version snapshots.
- [ ] Preserve who entered data, source document/system, import batch, verification status, and correction reason.
- [ ] Define how conflicting source records are resolved and who signs off.
- [ ] Ensure reports can distinguish current state from historical state.
- [ ] Prevent silent overwriting of approved marks, reconciled payments, or signed-off records.

## 17. Search, reporting, and performance
- [ ] List common searches, joins, dashboards, exports, and operational reports by department.
- [ ] Define report metric names, formulas, time periods, filters, and authoritative source tables.
- [ ] Estimate record volumes, concurrent users, peak periods, attachment sizes, and retention growth.
- [ ] Identify indexes from measured query patterns rather than speculative indexing.
- [ ] Define pagination, sorting, export limits, and protection against cross-campus/institution leakage.
- [ ] Consider read models/materialised views only where justified and with refresh rules.

## 18. Migration and reconciliation mapping
- [ ] Map each legacy source field to the approved target entity and field.
- [ ] Define transformations, reference-data mapping, identifier crosswalks, and rejected-row handling.
- [ ] Reconcile finance totals, student counts, academic histories, and document inventories before acceptance.
- [ ] Preserve source lineage, original files, import batch IDs, and migration timestamps.
- [ ] Require data-owner approval for uncertain identities, duplicates, missing marks, and disputed balances.
- [ ] Run repeatable migration rehearsals on protected copies or synthetic data before cutover.

## 19. Database security and privacy
- [ ] Define data classification and least-privilege access at application and database layers.
- [ ] Specify encryption in transit and at rest, secrets management, key rotation, and privileged access.
- [ ] Separate production, staging, development, and test datasets.
- [ ] Use synthetic or properly de-identified data for development and demonstrations.
- [ ] Define backup encryption, restore access, audit retention, incident response, and secure disposal.
- [ ] Obtain appropriate institutional and legal review for privacy, retention, and cross-border processing.

## 20. Schema evolution, environments, and operations
- [ ] Define version-controlled, ordered, repeatable database migrations.
- [ ] Require migration preflight checks, rollback/forward-fix strategy, and backups before production changes.
- [ ] Test migrations against representative volumes and supported PostgreSQL versions.
- [ ] Define connection pooling, transaction isolation, lock monitoring, backup/restore, and disaster recovery ownership.
- [ ] Monitor migration failures, slow queries, storage growth, replication/backup health, and integrity checks.
- [ ] Never apply destructive migrations to production without approved change control.

## 21. Acceptance, sign-off, and implementation boundary
- [ ] Each department's data owner reviews its entity model and definitions.
- [ ] ICT/security reviews access boundaries, tenant isolation, backup, and operational design.
- [ ] Finance validates ledger and reconciliation semantics; Academic/Examination validates result history.
- [ ] Registry validates student identity and lifecycle; HR validates employment history and confidentiality.
- [ ] Record unresolved decisions, risks, owners, and due dates in a decision register.
- [ ] Approve the data dictionary and ERD before production schema implementation.
- [ ] Approve migration mappings and reconciliation criteria separately from schema design.

## Required deliverables
1. Approved domain data dictionary.
2. Institution/campus and ownership matrix.
3. Entity-relationship diagrams and lifecycle/state diagrams.
4. Constraint, indexing, and audit design.
5. Data classification and access matrix.
6. Migration mapping and reconciliation plan.
7. Versioned schema migration plan and acceptance evidence.

## Explicit non-assumptions
This checklist does not approve a final schema, grading rules, fee policies, HR rules, retention periods, legal interpretations, database hosting, external integrations, or production migration. NACTVET remains the official certificate-issuing authority; the college's data model should represent internal tracking and authorised verification only. No live student/staff data or credentials should be collected for this discovery exercise.
