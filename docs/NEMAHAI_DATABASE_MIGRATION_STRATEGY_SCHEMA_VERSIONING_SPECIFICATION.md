# NEMAHAI Database Migration Strategy & Schema Versioning Specification

**Status:** Proposed engineering and release-control specification — pending architecture, domain-owner, security/privacy and institutional approval; NOT production-ready  
**Version:** 1.0  
**Scope:** PostgreSQL schema evolution, migration governance, data backfills, compatibility, verification, recovery and release gates.

> This document does not authorize production DDL, live-data migration, database access, cutover, credential use or production deployment. Use synthetic data only until NEMAHAI has approved the scope, operators, controls and release plan.

## 1. Purpose and authority

Define a controlled approach for evolving the CMIS database without losing data, weakening integrity, breaking supported application versions or bypassing institutional approvals. This specification complements the database schema/data model, entity lifecycle, database integrity, privacy, QA, deployment and backup/restore documents. It is not a substitute for domain-owner decisions or a production change authorization.

## 2. Current baseline and evidence boundaries

The repository has a PostgreSQL backend foundation and a migration history, including migration 016 for identity tenant integrity. Existing migration examples are implementation evidence for those specific areas only. They do not establish that every proposed NEMAHAI domain is implemented, that the production database is known, or that a production migration has been tested. Confirm the actual deployed schema, PostgreSQL major version, migration runner, release topology and ownership before adopting this strategy.

## 3. Migration governance and ownership

Every migration must have:
- a stable identifier, purpose, author, reviewer, risk classification and linked requirement/decision IDs;
- an explicit list of affected tables, constraints, indexes, data and application versions;
- preconditions, execution steps, expected duration/locking profile and postconditions;
- an explicit rollback, forward-fix or restore strategy;
- synthetic test evidence and an approval record appropriate to its risk.

Separate author, reviewer and production operator where feasible. Production execution requires an authorized institutional change owner and a named operator. Emergency changes still require contemporaneous logging and retrospective review. No developer convenience or CI success constitutes institutional approval.

## 4. Migration naming, ordering and immutability

Use the repository's established migration naming convention after confirming it with maintainers; retain monotonically ordered, unique identifiers. Migration order must be deterministic and dependencies explicit. Once a migration is applied in a shared environment, treat it as immutable: do not edit its contents or reuse its identifier. Correct defects with a new migration. Record checksums or equivalent immutable content fingerprints so drift or tampering can be detected. A checksum mismatch must fail closed and require investigation, not silently reapply altered SQL.

## 5. Migration ledger and execution semantics

Maintain a database migration ledger containing at minimum migration identifier, checksum, applied timestamp, execution status, runner/version, and an auditable execution reference. The exact schema and storage location must be reviewed against the existing migration runner. The runner must:
- serialize concurrent migration attempts using a reliable lock;
- apply migrations in deterministic order;
- distinguish started, succeeded and failed attempts;
- stop on the first unsafe failure;
- never mark a migration successful before its full required work commits;
- detect missing, unknown, duplicated or checksum-mismatched migrations;
- support a read-only status/plan mode where practical.

Do not assume a single transaction can wrap all PostgreSQL DDL: commands such as CREATE INDEX CONCURRENTLY have transaction restrictions. Migration files must declare their transaction requirements and runner behavior.

## 6. Preflight checks and fail-closed behaviour

Before execution, verify database identity/environment, PostgreSQL version, schema version, required extensions, permissions, available disk, replication/backup state where applicable, active sessions and expected lock impact. Check required parent objects and migration prerequisites. Data preflight must detect duplicates, nulls, orphan references, invalid values and cross-tenant relationships before adding constraints or transforming records. If a precondition fails, stop without partially applying unsafe changes; produce a bounded, non-sensitive diagnostic report for authorized review. Never auto-delete or silently rewrite conflicting institutional records to make a migration pass.

## 7. Expand-and-contract and application compatibility

Prefer staged changes:
1. **Expand:** add backward-compatible nullable columns, tables or indexes; avoid immediately removing or renaming fields used by the current application.
2. **Deploy compatible code:** support old and new representations where necessary; write both only under a documented consistency rule.
3. **Backfill:** populate new structures in bounded, restartable batches.
4. **Validate:** reconcile counts, values, constraints and application behaviour.
5. **Switch:** move reads/writes to the new representation after readiness approval.
6. **Contract:** remove obsolete structures only after all supported application versions and jobs no longer depend on them and a separate approval gate is met.

Do not combine destructive column removal, data transformation and application cutover in one unreviewable step. Define the compatibility window for web workers, scheduled jobs, integrations and rollback candidates.

## 8. Data backfill design

Backfills must be deterministic, bounded and restartable. Define:
- stable keyset/range boundaries rather than unbounded table scans where possible;
- batch size and pacing based on measured load;
- checkpoint/cursor persistence and safe restart semantics;
- idempotent transformation rules and conflict handling;
- retry limits, dead-letter/quarantine handling and operator visibility;
- progress, duration, throughput, error and lag metrics without logging sensitive payloads;
- a final reconciliation query and sign-off by the owning domain.

A rerun must not duplicate ledger entries, workflow events, stock movements, results, payments or external side effects. Preserve source identifiers and provenance. Ambiguous mappings go to quarantine for authorized resolution; do not invent a match. Backfills must not trigger external communications or provider actions unless separately approved and safely idempotent.

## 9. Large-table and lock management

Estimate table size, row count, write rate, index size, WAL growth, replication lag and available disk using representative data. Identify operations that rewrite tables or acquire strong locks. Set a reviewed lock_timeout and statement_timeout where appropriate; do not set universal values without workload evidence. Use CREATE INDEX CONCURRENTLY only where supported by the runner and operational plan, accounting for its non-transactional behaviour and invalid-index recovery. Schedule potentially blocking work in an approved window and define abort thresholds. Do not claim zero downtime without measured evidence.

## 10. Constraints, indexes and tenant integrity

Migrations adding NOT NULL, UNIQUE, CHECK or foreign-key constraints must first assess existing data and provide an explicit validation path. For large tables, consider staged constraint validation only when compatible with the chosen PostgreSQL version and reviewed execution plan. Preserve institution-scoped keys and composite tenant relationships. Never weaken tenant isolation to get a migration through. Index additions/removals must be justified by integrity or measured query patterns; avoid duplicate indexes and unreviewed index drops. Reconcile the final schema against the database integrity specification.

## 11. Versioning and schema compatibility policy

Version the database schema independently from application release labels while maintaining a documented compatibility matrix. Each application release must declare its minimum and maximum supported schema versions or equivalent compatibility contract. Deployment must reject an unsupported pairing. Record migration bundle version, schema version and application build in operational diagnostics without exposing secrets or personal data. Compatibility must include background workers, scheduled jobs, import/export tools and integrations, not only the browser/API process.

## 12. CI migration verification

A suitable CI pipeline should, using disposable synthetic PostgreSQL databases:
- bootstrap an empty database and apply all migrations in order;
- verify the resulting schema and migration ledger;
- upgrade from each supported prior release baseline;
- test checksum mismatch, missing migration and out-of-order detection;
- run schema constraints, tenant-isolation and index existence checks;
- exercise application compatibility across the supported deployment sequence;
- run representative backfill fixtures, including duplicates, nulls, orphans and interrupted batches;
- test idempotent reruns and concurrent migration lock behaviour;
- verify failure leaves a known recoverable state;
- capture timing and lock observations for representative dataset sizes.

CI must not connect to production or use real student, staff, finance, HR or welfare records. A green CI run is technical evidence, not institutional approval or proof of production readiness.

## 13. Migration test environments and synthetic fixtures

Use isolated environments with a pinned PostgreSQL major version matching the proposed target. Keep development, CI, staging and production credentials and data separate. Synthetic fixtures should represent multiple institutions, campuses, departments, roles, payments, academic results, inventory and restricted records without reproducing real identities. Test both clean installs and upgrades. Staging must use approved data only; masking or pseudonymisation does not automatically authorize copying production data.

## 14. Rollback, forward-fix and compensating changes

Classify every migration as:
- **transactionally reversible** where rollback is technically safe and preserves data;
- **conditionally reversible** where rollback depends on compatibility, preserved source values or a defined recovery point;
- **irreversible/data-transforming** where a forward-fix or restore is safer than reversing.

Never promise rollback merely because a down-script exists. Dropped data, lossy transformations, external side effects and new business records may not be safely reversible. Prefer a forward-fix or compensating migration where reversing would destroy valid writes. Document what happens to writes made after migration and before rollback. A restore may lose post-backup transactions; quantify and approve that risk against the institution's RPO/RTO.

## 15. Deployment sequencing and release gates

A proposed controlled sequence:
1. approve change request, scope, owner, operator, maintenance window and user communication;
2. confirm tested backup and recoverable secrets/keys under the approved backup runbook;
3. verify target environment, schema version, application compatibility and preflight checks;
4. deploy backward-compatible application code where required;
5. run the approved migration with serialized execution and live operational monitoring;
6. verify ledger, schema, constraints, indexes, tenant boundaries and critical synthetic/safe smoke checks;
7. execute approved backfill and reconciliation where applicable;
8. switch application behaviour only after domain and technical gates pass;
9. monitor errors, latency, locks, replication, queues and data-quality indicators;
10. record release evidence and obtain explicit cutover acceptance.

If any critical postcondition fails, stop the rollout and invoke the pre-approved decision tree: abort, forward-fix, restore or remain in compatibility mode. Do not improvise destructive rollback under pressure.

## 16. Backup, restore and recovery dependency

A migration is not production-eligible unless the approved backup and restore controls are operational and a compatible restore path has been demonstrated. Confirm backup freshness, integrity/checksum, encryption, access control, retention, key recovery and restore-test evidence. The backup/restore runbook remains a draft until NEMAHAI approves its owners, RPO/RTO, retention and storage. Do not assume personal consumer Google Drive is approved for confidential institutional data; any storage choice requires institutional approval and documented encryption, account ownership, MFA, access, retention and recovery controls.

## 17. Security, privacy and audit requirements

Use least-privilege migration credentials, separate from routine application accounts. Keep credentials in an approved secret manager or controlled runtime injection; never commit secrets, place them in migration files, logs, screenshots or shell history. Restrict who can execute and inspect migration output. Log migration identity, change reference, version, timestamps, outcome and relevant object-level changes without logging sensitive row contents. Review migrations for accidental exposure, weakened authorization, retention bypass, audit deletion or cross-tenant access. Any migration involving personal, financial, HR or welfare data requires privacy/security review and approved purpose, minimisation and handling.

## 18. Domain-specific migration safeguards

- **Identity and access:** preserve institution ownership and composite tenant integrity; do not silently merge users or grant roles.
- **Finance:** preserve fixed-precision amounts, transaction provenance, ledger history and idempotency; never mark payments verified through a schema backfill.
- **Academic/examinations:** preserve original marks, moderation, publication and version history; do not silently rewrite published results.
- **HR:** restrict employment and case data; do not infer employment status or credentials from incomplete records.
- **Procurement/stores/assets:** preserve approvals, receipts and stock movement history; do not manufacture stock balances to reconcile.
- **NACTVET tracking:** preserve external issuer references and the distinction between college internal clearance/tracking and NACTVET issuance/verification. NACTVET remains the official certificate issuer and verification authority; CMIS does not issue or validate its certificates.
- **Library and Student Welfare:** remain conditional and out of implementation scope until NEMAHAI confirms the services, data owners and lawful operating model. No migration of these datasets is implied.

## 19. Observability and operational response

Provide migration status, current step, elapsed time, batch progress, lock waits, failures, retry counts and reconciliation status to authorized operators. Alert on unexpected long locks, repeated batch failures, replication lag, disk/WAL pressure and post-migration integrity failures. Logs must be access-controlled and avoid personal data or secrets. Define who may pause, resume, abort or approve a forward-fix. Preserve an incident timeline and link it to the change record.

## 20. Documentation and schema drift control

Keep migration files, schema snapshots, compatibility matrix, deployment notes and runbooks version-controlled. Generate or inspect schema diffs in CI and require review for unexpected changes. Detect manual schema drift between declared migration state and actual schema; do not automatically overwrite drift. Document emergency/manual changes and reconcile them through a reviewed migration. Update the data dictionary, entity lifecycle, constraints/indexing specification, API contracts and operational documentation when a migration changes their assumptions.

## 21. Candidate verification scenarios

These are proposed test scenarios, not evidence of implemented or passed tests.

| Test ID | Scenario | Expected outcome |
|---|---|---|
| DMS-T01 | Bootstrap an empty supported PostgreSQL database | All migrations apply in deterministic order |
| DMS-T02 | Apply migration bundle twice | Second run is a safe no-op |
| DMS-T03 | Two runners start simultaneously | One obtains migration lock; no duplicate execution |
| DMS-T04 | Existing migration checksum differs | Fail closed and report mismatch |
| DMS-T05 | A required migration is missing | Detect gap and stop |
| DMS-T06 | Migration is presented out of order | Reject unless explicit dependency policy permits |
| DMS-T07 | Preflight finds cross-tenant references | Stop; preserve source rows for review |
| DMS-T08 | Preflight finds duplicate business keys | Stop or quarantine under approved rule; no silent deletion |
| DMS-T09 | Backfill process is interrupted mid-batch | Resume from checkpoint without duplicate effects |
| DMS-T10 | Same backfill batch is replayed | Idempotent result |
| DMS-T11 | Backfill encounters ambiguous identity match | Quarantine for authorized resolution |
| DMS-T12 | Large index build uses concurrent strategy | Runner handles non-transactional execution and invalid-index recovery |
| DMS-T13 | Lock wait exceeds approved threshold | Abort/pause safely and report |
| DMS-T14 | New application code runs against old compatible schema | Supported behaviour during expand phase |
| DMS-T15 | Old application code runs during expand phase | No incompatible schema dependency |
| DMS-T16 | Contract migration attempted while old workers remain | Block removal until compatibility gate passes |
| DMS-T17 | Constraint validation finds invalid rows | Preserve rows and fail validation without weakening constraint |
| DMS-T18 | Migration fails after partial non-transactional work | Known recovery path; ledger accurately reflects state |
| DMS-T19 | Rollback requested after irreversible data transform | Use approved forward-fix/restore decision, not unsafe reverse |
| DMS-T20 | Restore to compatible isolated PostgreSQL instance | Schema and approved reconciliation checks pass |
| DMS-T21 | Migration changes tenant-owned foreign keys | Cross-institution references remain rejected |
| DMS-T22 | Migration modifies finance or result structures | Historical provenance and versions remain intact |
| DMS-T23 | Schema differs from migration declaration | Drift is detected and investigated |
| DMS-T24 | Migration logs include sensitive fixture values | Test fails; logs must redact or omit restricted values |
| DMS-T25 | NACTVET tracking schema is migrated | External issuer boundary remains explicit; no college-issued certificate model |

## 22. Unresolved decisions

| Decision ID | Decision required | Proposed owner | Blocks |
|---|---|---|---|
| DMS-DEC-01 | Confirm deployed and target PostgreSQL major versions and extensions | ICT / architecture | Compatibility |
| DMS-DEC-02 | Confirm migration runner, naming convention and current ledger behaviour | Backend / ICT | Governance |
| DMS-DEC-03 | Approve migration author, reviewer, operator and production change authority | Sponsor / ICT | Execution |
| DMS-DEC-04 | Approve checksum, immutability and migration repair policy | Architecture / ICT | Integrity |
| DMS-DEC-05 | Define schema/application compatibility window and supported releases | Architecture | Deployment |
| DMS-DEC-06 | Approve lock, timeout, maintenance-window and abort thresholds | ICT / operations | Availability |
| DMS-DEC-07 | Approve backfill checkpoint, quarantine and reconciliation ownership | Domain owners | Data transformation |
| DMS-DEC-08 | Confirm actual table sizes, write rates and growth assumptions | ICT / domain owners | Capacity |
| DMS-DEC-09 | Approve CI upgrade baselines and synthetic dataset profiles | QA / backend | Verification |
| DMS-DEC-10 | Define rollback versus forward-fix decision authority | Sponsor / ICT | Recovery |
| DMS-DEC-11 | Approve backup frequency, retention, RPO/RTO and restore operators | Sponsor / ICT | Recovery |
| DMS-DEC-12 | Approve secrets/key recovery and storage controls | ICT / security | Restore |
| DMS-DEC-13 | Approve production migration approval evidence and change record | Sponsor / ICT | Release |
| DMS-DEC-14 | Confirm staging data policy and whether any de-identified data use is lawful/approved | Privacy lead / domain owners | Staging |
| DMS-DEC-15 | Approve migration audit-log access and retention | ICT / records owner | Audit |
| DMS-DEC-16 | Confirm domain-specific reconciliation owners and acceptance thresholds | Finance / Registry / Academic / HR / Stores | Cutover |
| DMS-DEC-17 | Confirm whether Library and Student Welfare services/data are in scope | Institutional sponsor | Conditional modules |
| DMS-DEC-18 | Confirm NACTVET reference/response handling and external integration boundary | Registry / NACTVET liaison | Certificate tracking |

## 23. Review and approval gate

Before any implementation or production proposal:
- verify this strategy against the actual repository migration runner and deployed schema;
- review each migration's data impact, dependencies, lock profile and compatibility;
- obtain domain-owner approval for all business transformations and reconciliation rules;
- complete security/privacy review and least-privilege operator design;
- run clean-install, upgrade, failure, concurrency, backfill and recovery tests on synthetic PostgreSQL data;
- approve backup/restore, secrets recovery, RPO/RTO and release/rollback authority;
- record explicit institutional acceptance and a separate production change authorization.

### Sign-off register

| Area | Reviewer | Decision / conditions | Date |
|---|---|---|---|
| Database / architecture | Pending | Pending | Pending |
| Backend / migration runner | Pending | Pending | Pending |
| QA / release | Pending | Pending | Pending |
| ICT / operations | Pending | Pending | Pending |
| Security / privacy | Pending | Pending | Pending |
| Finance data owner | Pending | Pending | Pending |
| Admissions / Registry | Pending | Pending | Pending |
| Academic / Examinations | Pending | Pending | Pending |
| HR | Pending | Pending | Pending |
| Procurement / Stores | Pending | Pending | Pending |
| Institutional sponsor | Pending | Pending | Pending |

---

**Final status:** Proposed database migration and schema versioning specification only. Documentation-only; no migration code, production DDL, live-data processing, backup, restore, cutover or production authorization is included. The NEMAHAI CMIS remains **NOT production-ready**.
