# NEMAHAI Data Migration & Legacy Records — Discovery Checklist

**Status:** Discovery only. This checklist is not approval to access, copy, alter or import live institutional records.

**Institution:** New Mafinga Health & Allied Institute (NEMAHAI)  
**Purpose:** Establish a controlled, auditable method for assessing and migrating legacy records into a future College Management Information System (CMIS), without losing history or introducing unverified data.

## 1. Migration governance and scope
- [ ] Appoint an institutional migration owner and a technical migration lead.
- [ ] Identify accountable owners for Registry, Admissions, Finance, Academic/Examinations, HR, Procurement/Stores, Library and Student Welfare data.
- [ ] Confirm campuses, departments, programmes, academic years and record populations in scope.
- [ ] Define migration objectives, exclusions, milestones, acceptance authority and escalation route.
- [ ] Decide whether migration is one-time, phased by department/campus, or ongoing synchronisation.
- [ ] Record assumptions, dependencies, risks and decisions in a version-controlled migration register.
- [ ] Confirm who may authorise access to each source and who may approve imported data.

## 2. Source-system and record inventory
- [ ] List every source: paper registers, spreadsheets, databases, existing applications, accounting tools, email archives and physical files.
- [ ] Record source owner, location, format, system/version, date range and business purpose.
- [ ] Estimate record counts, file sizes, annual volumes and update frequency.
- [ ] Identify duplicate copies, unofficial working files and superseded versions.
- [ ] Identify records that exist only on paper or in scanned images.
- [ ] Determine whether source exports are complete, readable and technically extractable.
- [ ] Identify source systems that must remain available for reference after migration.
- [ ] Do not assume that a file labelled “master” is authoritative without owner confirmation.

## 3. Data ownership, authority and provenance
- [ ] Assign an accountable data owner and steward to each data domain.
- [ ] Identify the authoritative source for each field and record type.
- [ ] Document source-of-truth conflicts between departments or systems.
- [ ] Record provenance: source file/system, extraction date, source record key and responsible custodian.
- [ ] Define how disputed, unsigned, unofficial or unverified records are classified.
- [ ] Confirm authority to access, process, transfer, retain and archive each dataset.
- [ ] Define how records with no known source or owner are quarantined for review.
- [ ] Preserve the distinction between an original source value and any corrected or normalised value.

## 4. Privacy, security and handling controls
- [ ] Classify data by sensitivity, including identity, contact, finance, academic, HR, welfare and health-related information.
- [ ] Confirm applicable institutional policies and obtain appropriate privacy/legal advice before processing personal data.
- [ ] Define least-privilege access for extraction, staging, cleansing, import and review teams.
- [ ] Approve secure transfer channels, encryption, key custody and temporary storage locations.
- [ ] Prohibit public links, personal email transfers and unapproved removable media for confidential records.
- [ ] Define retention and secure disposal of temporary exports, working copies and rejected files.
- [ ] Keep credentials and encryption keys out of source code, spreadsheets, logs and migration packages.
- [ ] Record access to sensitive migration datasets and investigate unauthorised access.
- [ ] Use synthetic or properly de-identified examples for development and demonstrations.

## 5. Data domains and minimum record inventory
- [ ] Admissions: applications, decisions, offers, admission documents and enrolment history.
- [ ] Registry: student identity, internal IDs, campus, programme, status, transfers and lifecycle events.
- [ ] Finance: fee schedules, charges, receipts, payment references, allocations, balances, waivers and adjustments.
- [ ] Academic: programme structures, course registrations, lecturer allocations, attendance and assessment records.
- [ ] Examinations: marks, moderation, approval, publication, corrections, progression and completion.
- [ ] HR: staff identities, employment history, contracts, qualifications, professional credentials and leave records.
- [ ] Procurement/Stores: suppliers, requisitions, purchase orders, receipts, stock balances, movements and assets.
- [ ] Library: catalogue, borrower records, loans, returns, reservations and outstanding obligations.
- [ ] Student Welfare: only records explicitly authorised for migration, with restricted access and minimum necessary detail.
- [ ] Audit and administration: approvals, changes, access history and other records needed to preserve accountability.
- [ ] Confirm which domains are excluded, retained in source systems or migrated only as read-only archives.

## 6. Identifiers, matching and duplicate resolution
- [ ] Identify all current and historical student, applicant, staff, supplier, asset and transaction identifiers.
- [ ] Define the future internal identifier strategy and uniqueness scope (institution/campus/domain).
- [ ] Preserve legacy identifiers as searchable aliases; do not silently replace or discard them.
- [ ] Establish matching rules using approved fields and evidence; do not rely on names alone.
- [ ] Define handling for spelling variations, changed names, missing dates, shared contact details and incomplete records.
- [ ] Create a duplicate-candidate queue for authorised human review.
- [ ] Never auto-merge uncertain identities or combine financial/academic histories without approval.
- [ ] Record merge decisions, retained identifiers, rejected candidates, reviewer and reason.
- [ ] Ensure NACTVET registration/certificate references remain distinct from the college's internal student ID.

## 7. Data quality profiling and cleansing
- [ ] Profile completeness, uniqueness, validity, consistency, accuracy evidence and timeliness.
- [ ] Identify missing mandatory fields, invalid formats, impossible dates and inconsistent campus/programme references.
- [ ] Identify inconsistent spellings, code lists, naming conventions, currencies and date formats.
- [ ] Agree approved reference data for campuses, programmes, departments, courses, statuses and terms.
- [ ] Define normalisation rules and retain original source values for traceability.
- [ ] Define which errors can be corrected mechanically and which require source-owner confirmation.
- [ ] Keep unresolved records in a quarantine/review queue rather than inventing missing values.
- [ ] Produce a data-quality report with counts, severity, owner and resolution status.

## 8. Finance records and reconciliation
- [ ] Identify the authoritative finance ledger and accounting period boundaries.
- [ ] Inventory fee schedules, charges, receipts, payment references, allocations, reversals, waivers and adjustments.
- [ ] Confirm currency, decimal precision, date/time conventions and transaction status definitions.
- [ ] Define how opening balances are calculated and approved for each student/account.
- [ ] Reconcile totals by campus, academic year, fee category, payment method and status against approved source reports.
- [ ] Separate verified receipts from pending, rejected, reversed or unsupported entries.
- [ ] Preserve transaction references and supporting evidence links where authorised and available.
- [ ] Record the source and approval for every opening balance or adjustment.
- [ ] Do not treat an unexplained spreadsheet balance as verified debt or revenue.
- [ ] Obtain written Finance sign-off for control totals and unresolved differences before cutover.

## 9. Academic and examination history
- [ ] Identify the approved curriculum/programme version applicable to each cohort and academic year.
- [ ] Map course codes, course names, credit/weighting fields and grading structures only after Academic approval.
- [ ] Preserve original marks, moderation outcomes, approvals, publication status and correction history where available.
- [ ] Distinguish draft, approved, published, withheld and disputed results.
- [ ] Define treatment of missing marks, incomplete assessments, repeats, transfers and exemptions.
- [ ] Reconcile student-course registrations and result counts by cohort and academic period.
- [ ] Confirm progression/completion status against institution-approved rules.
- [ ] Keep NACTVET award/certificate records distinct from internal academic completion and clearance records.
- [ ] Obtain Academic and Examinations sign-off for mapping rules and sample cohort reconciliation.

## 10. HR, procurement, library and welfare records
- [ ] HR: validate staff identity, employment dates, contract versions, credential evidence and access restrictions with HR.
- [ ] Procurement: preserve supplier identity, approvals, purchase orders, receiving records and invoice references.
- [ ] Stores/assets: reconcile quantities, units, batches/serials, asset tags, custody and condition.
- [ ] Library: reconcile borrower identities, catalogue records, loans, returns, reservations and outstanding items.
- [ ] Welfare: migrate only approved minimum necessary information; retain sensitive case notes in restricted handling paths.
- [ ] Define archive-only treatment where historical records should be retained but not operationally imported.
- [ ] Obtain separate data-owner sign-off for each domain.

## 11. Documents, scans and attachments
- [ ] Inventory document categories, formats, page counts, quality and physical/digital locations.
- [ ] Define a document classification and metadata scheme.
- [ ] Link each document to a verified person, transaction, asset or case only after identity confirmation.
- [ ] Preserve original files and distinguish originals from OCR text, converted files and working copies.
- [ ] Define file size/type restrictions, malware scanning and secure storage/access rules.
- [ ] Identify unreadable, incomplete, duplicated or misfiled documents for manual review.
- [ ] Confirm retention, legal hold and disposal requirements before destroying or discarding paper originals.
- [ ] Do not infer that OCR output is authoritative without human verification.

## 12. Mapping, transformation and import design
- [ ] Produce a field-level mapping from each approved source to the target CMIS schema.
- [ ] Document field meaning, type, format, required status, allowed values and transformation logic.
- [ ] Define date, timezone, currency, decimal, text encoding and null/unknown handling.
- [ ] Define deterministic import keys and idempotency so a retry cannot create duplicate records.
- [ ] Specify parent-child import order and referential integrity checks.
- [ ] Define rejected-row handling, error reports and safe reprocessing.
- [ ] Version mapping scripts, configuration and reference-data snapshots.
- [ ] Require peer review and data-owner approval for material transformation rules.
- [ ] Avoid destructive overwrites; imported records must retain source lineage and change history.

## 13. Migration rehearsal and test environment
- [ ] Use an isolated non-production environment with synthetic or approved protected test data.
- [ ] Complete a small representative pilot before full-volume rehearsal.
- [ ] Test each source format and every domain-specific mapping.
- [ ] Measure extraction, transformation, import and validation duration.
- [ ] Test restart/retry behaviour, duplicate prevention and partial-failure recovery.
- [ ] Compare source and target record counts and control totals.
- [ ] Have department data owners review representative records and exception reports.
- [ ] Repeat rehearsals until agreed acceptance thresholds are met.
- [ ] Do not use the public prototype or browser localStorage as a migration staging database.

## 14. Reconciliation and acceptance criteria
- [ ] Agree control totals before migration (record counts, finance totals, result counts and document counts where applicable).
- [ ] Define acceptable variance as zero or a specifically approved, explained tolerance for each domain.
- [ ] Compare source-to-target counts, totals, key fields and relationship integrity.
- [ ] Sample records using a documented, risk-based selection method.
- [ ] Verify high-risk records (graduation/completion, balances, published results, staff credentials and approvals) individually as agreed.
- [ ] Produce exception lists with owner, severity, resolution and sign-off.
- [ ] Require data-owner approval; technical success alone is not business acceptance.
- [ ] Retain reconciliation evidence and the exact migration package/version used.

## 15. Cutover, freeze and rollback
- [ ] Decide the cutover date, business downtime window and communication plan.
- [ ] Define source-system freeze or controlled delta-capture process.
- [ ] Identify who authorises the final extraction and who confirms source completeness.
- [ ] Define final backup, restore point, rollback authority and maximum acceptable downtime.
- [ ] Establish go/no-go criteria and named decision-makers.
- [ ] Define how transactions entered during migration are captured and reconciled.
- [ ] Keep legacy systems read-only or otherwise controlled until formal acceptance.
- [ ] Define rollback triggers, steps, data reconciliation and user communications.
- [ ] Do not decommission or destroy source records immediately after import.

## 16. Post-migration operations and archival access
- [ ] Define ownership of migration exceptions and post-cutover corrections.
- [ ] Monitor failed imports, data mismatches, access issues and user-reported discrepancies.
- [ ] Define how a correction to migrated data is requested, reviewed, approved and audited.
- [ ] Decide how authorised users search historical/archive-only records.
- [ ] Define archive retention, access controls, backup and eventual disposal.
- [ ] Confirm ongoing synchronisation is not occurring unless separately designed and approved.
- [ ] Document support ownership, response process and escalation.

## 17. Migration security and technical verification
- [ ] Verify encryption in transit and at rest for approved migration staging and transfer.
- [ ] Verify role restrictions, tenant/campus boundaries and separation of duties.
- [ ] Test that import credentials are scoped, temporary and revoked after use.
- [ ] Ensure logs do not expose passwords, tokens, identity numbers or sensitive record payloads.
- [ ] Verify audit events identify the migration batch, operator, timestamp and source.
- [ ] Test integrity checksums for files and migration packages where appropriate.
- [ ] Test restore/recovery of the target environment before production cutover.
- [ ] Complete security review and resolve critical findings before live data migration.

## 18. Migration register and institutional sign-off
For each source/domain, record:
- [ ] Source name, owner, location, format, date range and estimated volume.
- [ ] Authority to access/process and sensitivity classification.
- [ ] Authoritative fields, identifiers, mappings and transformation version.
- [ ] Cleansing rules, duplicate decisions and unresolved exceptions.
- [ ] Extraction/import batch ID, operator, timestamps and target version.
- [ ] Source/target counts, financial or academic control totals and reconciliation evidence.
- [ ] Security controls, retention/disposal plan and archive decision.
- [ ] Acceptance status, outstanding risks and accountable approver.

**Required sign-off:** Institutional migration owner, ICT, and each relevant data owner (Registry, Finance, Academic/Examinations, HR and other departments in scope). Record names/roles, dates, evidence references, unresolved exceptions and the approved migration version.

## Implementation boundary
This document is for discovery and planning only. It does not authorise access to live records, bulk extraction, data cleaning, importing, source-system shutdown or production cutover. These activities require documented institutional authority, approved privacy/security controls, tested mappings, reconciliation evidence, rollback planning and data-owner sign-off. The existing repository remains a test prototype and is **NOT production-ready**.
