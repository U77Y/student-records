# NEMAHAI Database Constraints, Indexing & Transaction Integrity Specification

**Status:** Proposed database engineering specification — pending architecture and data-owner approval; not a production migration  
**Version:** 1.0  
**Scope:** Relational integrity, tenant isolation, uniqueness, checks, indexes, transaction boundaries, concurrency, idempotency, monetary correctness, migration safety and database-level verification.

> This document defines candidate engineering controls for the NEMAHAI CMIS. It does not authorize schema changes, production deployment, live data processing or a migration. Confirm business rules and data volumes before selecting constraints or indexes. Use synthetic data for testing.

## 1. Purpose and design authority

This specification translates the conceptual entity relationships and canonical field catalogue into database-level integrity requirements. It complements:
- `NEMAHAI_DATABASE_SCHEMA_DATA_MODEL_DISCOVERY_CHECKLIST.md`
- `NEMAHAI_CANONICAL_DATA_DICTIONARY_FIELD_CATALOGUE.md`
- `NEMAHAI_ENTITY_RELATIONSHIPS_BUSINESS_DATA_LIFECYCLE_SPECIFICATION.md`
- `NEMAHAI_DEPARTMENT_DATA_OWNERSHIP_FIELD_LEVEL_ACCESS_SPECIFICATION.md`
- `NEMAHAI_USER_ROLES_PERMISSIONS_DEPARTMENT_ACCESS_MATRIX.md`
- `NEMAHAI_API_ARCHITECTURE_BACKEND_SERVICE_DISCOVERY_CHECKLIST.md`

The database is the final integrity boundary for persisted relationships and concurrent writes, but it does not replace server-side authorization, domain validation, institutional approval or audit governance.

## 2. Current implementation evidence versus proposed design

The repository contains a PostgreSQL backend foundation and migration history. Existing examples include:
- UUID primary keys and institution-scoped unique constraints in the initial schema.
- Institution-scoped indexes for users, departments and audit logs.
- Migration 016 adding institution ownership to role and department assignments and composite tenant foreign keys for identity/creator/approver/audit-actor relationships.
- Finance implementation and integration checks in the existing backend branch/history.

These examples demonstrate patterns only. They do not prove that every proposed NEMAHAI domain is implemented, production-ready or institutionally approved. Do not infer complete schema coverage from the prototype or existing backend foundation.

## 3. Database platform and compatibility baseline

- PostgreSQL is the current backend design baseline; confirm the supported major version before implementation.
- Pin and test the exact PostgreSQL major version in local development, CI, staging and production.
- Document required extensions, collation, encoding, timezone handling and backup/restore compatibility.
- Avoid relying on version-specific syntax until the minimum supported version is agreed.
- Review every migration against the exact production target version before release.
- Do not use SQLite test success as proof of PostgreSQL constraint, locking or transaction behaviour.

## 4. Primary keys, foreign keys and referential actions

### 4.1 Primary keys
- Use stable generated internal identifiers, consistent with the approved entity model.
- Do not use mutable names, phone numbers, email addresses, NIDA numbers, registration numbers or external references as primary keys.
- Do not recycle identifiers after archival or disposal.
- For pure link tables, use a composite primary key or a surrogate key plus a separately approved unique constraint; choose based on lifecycle and audit requirements.

### 4.2 Foreign keys
- Every persisted relationship must be represented by a foreign key unless a documented technical exception is approved.
- Use NOT NULL only where the business relationship is mandatory.
- Ensure tenant-owned parent and child records cannot be cross-linked across institutions.
- For tenant-scoped relationships, prefer composite foreign keys that include institution_id where appropriate, backed by a matching unique key on the referenced parent.
- A service-layer check alone is insufficient protection against cross-tenant references.

### 4.3 Delete and update actions
- Use RESTRICT/NO ACTION for authoritative parent records whose deletion would orphan consequential history.
- Use CASCADE only for dependent technical rows where deletion is explicitly safe and approved.
- Use SET NULL only when loss of the optional reference is valid and the action will not erase required actor/provenance evidence.
- Never cascade-delete financial ledger entries, verified payments, published results, audit history, certificate tracking evidence or approved procurement records.
- Prefer status transitions, archival or explicit correction events over destructive updates.
- Document each FK action and its business consequence in schema review.

## 5. Tenant, campus and department isolation

- Institution ownership must be explicit on institution-owned records.
- A child record's institution_id must match its referenced parent and relevant actor records.
- Use composite tenant foreign keys for relationships where both tenant and entity identity must match.
- Unique constraints must include institution_id when uniqueness is institution-scoped.
- Campus and department scoping must be enforced in server authorization and, where appropriate, validated relationally.
- Do not assume every department record has a campus_id; confirm shared and cross-campus operating patterns first.
- Cross-institution references must fail at the database boundary.
- A database tenant constraint does not by itself authorize a user to access a record within that tenant.

## 6. NOT NULL, CHECK and domain constraints

Use database constraints for stable, unambiguous invariants:
- required identifiers and tenant ownership;
- allowed technical status codes when the state set is approved;
- non-negative quantities or amounts where negative values are not valid;
- valid date ranges such as effective_to >= effective_from;
- precision/scale and currency representation;
- mutually exclusive values or required paired fields;
- positive sequence/version values;
- valid references to approved parent entities.

Do not encode unsettled institutional policy in CHECK constraints. Grading, pass marks, fees, eligibility, procurement limits, HR rules, welfare conditions and retention periods require domain-owner approval first.

Avoid constraints that depend on mutable external state or cross-row aggregates; enforce those through transactions, locking or controlled procedures.

## 7. Uniqueness, duplicate prevention and idempotency

### 7.1 Unique business references
For each candidate business key, define:
- owning institution and domain;
- uniqueness scope (global, institution, campus, period, provider/channel or another approved scope);
- case/whitespace normalization;
- whether reuse is allowed after retirement;
- treatment of null/unknown values;
- correction and merge process.

Candidate examples requiring approval:
- institution, campus and department codes;
- student and staff numbers;
- application references;
- programme and period codes;
- asset tags;
- provider payment references;
- external integration identifiers.

Never assume provider transaction references are globally unique across all channels or institutions.

### 7.2 Idempotency
- Use a durable idempotency key for retryable write operations where duplicate effects would be harmful.
- Scope keys by institution, operation and relevant provider/source.
- Persist the request fingerprint, processing outcome and resulting resource reference.
- Replaying the same key and same request must return the original outcome without repeating the business effect.
- Reusing the same key with a different payload must be rejected.
- Define key retention and expiry only after retry, reconciliation and audit requirements are approved.

## 8. Indexing strategy

Indexes must support measured query patterns and integrity constraints, not speculative optimisation.

### 8.1 Candidate index families
- Primary-key and unique indexes for stable identity and approved business keys.
- Foreign-key lookup indexes on child columns used for joins, deletes or parent updates; PostgreSQL does not automatically create indexes on referencing columns.
- Tenant-leading composite indexes for common institution-scoped lists and filters.
- Time-ordered indexes for audit/workflow history, with institution and record scope where query patterns justify them.
- Status/date indexes for operational queues only when selectivity and query plans support them.
- Partial indexes for well-defined active/pending subsets where status semantics are stable.
- GIN or other specialised indexes only for demonstrated JSONB, full-text or array query requirements.
- Avoid indexing secrets, unrestricted sensitive payloads or fields with no legitimate search use.

### 8.2 Index design rules
- Match column order to actual equality filters, range predicates, joins and sort order.
- Avoid duplicate or near-duplicate indexes without evidence.
- Account for write amplification, disk, vacuum and maintenance costs.
- Use EXPLAIN (ANALYZE, BUFFERS) with representative synthetic data and realistic tenant distributions.
- Review sequential scans rather than treating every scan as a defect.
- Establish index naming conventions and ownership.
- For large production tables, assess CREATE INDEX CONCURRENTLY and its migration constraints; do not run it inside a transaction block.
- Monitor index usage and bloat after release.

## 9. Transaction boundaries and atomic business operations

A transaction must include all database writes that together represent one indivisible business outcome.

Candidate atomic units:
- admission decision plus required student/placement creation or linkage;
- payment verification plus ledger posting/allocation and audit event;
- approved result publication plus version/event creation;
- procurement approval and purchase-order creation;
- goods receipt plus stock movement posting;
- maintenance completion plus authorized return-to-service decision;
- role assignment plus required audit event.

The exact operations and boundaries require domain-owner approval. Do not call an external provider while holding a long-running database transaction. Use an outbox or durable job pattern for reliable external side effects where approved.

If any required write fails, roll back the entire business unit. Do not leave a payment marked verified without its required ledger effect, or a published result without its publication record.

## 10. Isolation, locking and concurrent updates

- Start with PostgreSQL READ COMMITTED where appropriate, then explicitly design stronger protection for operations that need it.
- Use row-level locks for contested records and balances where the business rule requires serialization.
- Use SELECT ... FOR UPDATE only with a documented lock order and short transaction duration.
- Use optimistic concurrency with a version column or equivalent compare-and-swap rule for editable records where stale writes must be detected.
- Handle serialization failures and deadlocks with bounded retries of safe, idempotent operations.
- Never blindly retry a transaction that may have already caused an external side effect.
- Prevent lost updates to marks, payments, stock quantities, role assignments and other consequential records.
- Define isolation and locking through tested business scenarios, not blanket use of SERIALIZABLE.

## 11. Monetary and ledger integrity

- Use NUMERIC/DECIMAL with approved precision and scale; never FLOAT or REAL for money.
- Store currency explicitly. TZS and any decimal scale must be confirmed against institutional and provider requirements.
- Validate rounding rules at API and database boundaries.
- Keep payment submission, verification, ledger posting, allocation, reversal and refund as distinct concepts.
- Do not treat a user-entered amount or uploaded screenshot as verified settlement.
- Use immutable or append-only ledger entries for posted financial effects.
- Correct posted entries with linked reversals/adjustments, not silent edits or deletion.
- Derive balances from authoritative entries or a controlled, reconcilable projection.
- Protect against double posting with scoped unique keys, transaction boundaries and idempotency.
- Reconciliation must identify unmatched, duplicated, reversed and partially allocated transactions.

## 12. Academic and examination integrity

- Preserve original submitted marks and every approved correction/version.
- Published results must not be silently overwritten.
- Enforce approved uniqueness for student, course offering, assessment component and attempt only after resit/repeat rules are confirmed.
- Use transactions for moderation/approval/publication changes and their audit events.
- Prevent duplicate publication and stale concurrent mark updates.
- Keep eligibility decisions linked to the applicable rule/version and evidence.
- Do not encode grading, weighting, pass, progression or appeal policy until the institution approves it.

## 13. Inventory, assets and maintenance integrity

- Treat stock movements as the source of posted inventory changes; avoid direct balance overwrites.
- Prevent negative stock only if approved stock policy and concurrency controls support that invariant.
- Lock or safely serialize competing stock issues and receipts.
- Use idempotency for repeated receipt/import commands.
- Preserve asset custody/location periods and maintenance history.
- A closed maintenance ticket must not automatically imply an asset is fit for service.
- Return-to-service must be a separately authorized decision with actor, time, evidence and applicable competency.
- Confirm inventory valuation, unit conversions, partial receipt and disposal rules before schema enforcement.

## 14. Audit, workflow and event consistency

- Persist the business write and its required audit/workflow event in the same transaction where both are database records.
- Keep audit history append-only for ordinary application roles.
- Record actor, tenant, action, entity reference, timestamp, correlation ID and approved reason metadata.
- Do not store passwords, tokens, MFA secrets, payment credentials or unrestricted HR/welfare narratives in generic audit JSON.
- Separate security events, business workflow events and integration delivery events where their access and retention needs differ.
- Define partitioning and retention only after event volume and approved retention are known.
- Audit reads/exports of restricted data where required by the approved security model.

## 15. Migration safety and schema evolution

- Migrations must be ordered, version-controlled, repeatable in CI and reviewed before production.
- Prefer additive, backward-compatible changes before destructive cleanup.
- For large tables, assess expand-and-contract migration: add compatible structure, backfill in controlled batches, dual-read/write only if justified, validate, then remove obsolete structures in a later release.
- Include preflight checks for existing invalid or cross-tenant data; abort rather than silently reassign records.
- Backfills must be bounded, observable, resumable and idempotent.
- Separate data repair from schema DDL where that improves review and rollback safety.
- Document lock duration, table rewrite risk, index build strategy and expected downtime.
- Do not assume every DDL operation can be rolled back safely after external or application effects.
- Record migration owner, approver, preconditions, verification queries and recovery plan.
- Test both upgrade from the supported prior version and restore/rebuild from an approved backup.

## 16. Backup, restore and recovery integrity

- Schema and data constraints must be validated after restore.
- Verify sequence/identity state, extensions, roles/grants, ownership, constraints, indexes and migration version.
- Restore drills must run in an isolated environment with integrations disconnected.
- Reconcile row counts, financial totals, critical foreign keys and representative workflow histories.
- Keep encryption and key recovery separate from database dump storage under an approved institutional process.
- No backup, restore drill or production recovery is claimed by this specification.

## 17. Verification and acceptance scenarios

| Test ID | Scenario | Expected outcome |
|---|---|---|
| DTI-T01 | Insert child record referencing a parent in another institution | Composite tenant FK rejects it |
| DTI-T02 | Insert duplicate institution-scoped business code | Unique constraint rejects it |
| DTI-T03 | Insert a child with a missing mandatory parent | FK/NOT NULL rejects it |
| DTI-T04 | Delete a parent with protected financial/result/audit history | RESTRICT/NO ACTION prevents destructive orphaning |
| DTI-T05 | Replay an identical payment verification request | Same outcome returned; no duplicate ledger posting |
| DTI-T06 | Reuse an idempotency key with a different payload | Reject conflict |
| DTI-T07 | Two users update the same mark version concurrently | One stale update is rejected or safely serialized |
| DTI-T08 | Two finance operators post the same external payment reference | Only one approved unique transaction is posted |
| DTI-T09 | Two users issue stock concurrently near available quantity | No unapproved negative stock or lost update |
| DTI-T10 | Payment verification succeeds but ledger write fails | Entire transaction rolls back |
| DTI-T11 | Result publication event insert fails | Result remains unpublished; transaction rolls back |
| DTI-T12 | Audit event insert fails for a mandatory audited operation | Business transaction rolls back or uses an explicitly approved durable audit mechanism |
| DTI-T13 | Add a CHECK constraint with existing violating rows | Preflight identifies violations; migration aborts safely |
| DTI-T14 | Build an index on a large table using unsafe transactional method | Migration review flags incompatible operation; approved safe approach required |
| DTI-T15 | Restore database with missing required extension or constraint | Restore validation fails; release gate remains closed |
| DTI-T16 | Query a tenant list using realistic synthetic data | Query plan and index choice meet agreed performance target |
| DTI-T17 | Submit amount with unsupported scale or invalid currency | API/database validation rejects it |
| DTI-T18 | Replay an integration delivery after timeout | Idempotent handling prevents duplicate side effect |
| DTI-T19 | Change a published result or verified payment in place | Direct mutation denied; version/reversal workflow required |
| DTI-T20 | Execute cross-campus access without approved scope | Server authorization denies access even if tenant FK is valid |

These are proposed test cases, not implemented or passed test results.

## 18. Unresolved engineering and institutional decisions

| Decision ID | Decision required | Accountable reviewer | Blocks |
|---|---|---|---|
| DTI-DEC-01 | Confirm PostgreSQL major version and extension baseline | ICT / architecture owner | Compatibility |
| DTI-DEC-02 | Approve primary-key and ID generation convention | Architecture owner | Schema |
| DTI-DEC-03 | Approve tenant/campus/department key and FK patterns | ICT / data owners | Isolation |
| DTI-DEC-04 | Confirm uniqueness scope and normalization for each business identifier | Domain owners | Duplicate prevention |
| DTI-DEC-05 | Approve nullability, CHECK and status constraints per domain | Domain owners | Data validation |
| DTI-DEC-06 | Approve FK delete/update action catalogue | Architecture / data owners | Referential integrity |
| DTI-DEC-07 | Approve monetary precision, currency and rounding rules | Finance | Financial integrity |
| DTI-DEC-08 | Approve payment idempotency and provider-reference rules | Finance / ICT | Payment processing |
| DTI-DEC-09 | Approve ledger, allocation, reversal and reconciliation model | Finance | Financial records |
| DTI-DEC-10 | Approve result versioning, uniqueness and publication constraints | Academic / Examinations | Academic integrity |
| DTI-DEC-11 | Approve stock movement and concurrent issue/receipt rules | Procurement / Stores | Inventory |
| DTI-DEC-12 | Approve transaction boundaries and isolation for each critical workflow | Domain owners / ICT | Workflow correctness |
| DTI-DEC-13 | Approve index/query workload and performance targets | ICT / architecture owner | Performance |
| DTI-DEC-14 | Approve audit event consistency, access and retention | Security / records owner | Audit |
| DTI-DEC-15 | Approve migration downtime, backfill, rollback and recovery procedures | ICT / sponsor | Release |
| DTI-DEC-16 | Approve backup/restore validation and recovery objectives | ICT / sponsor | Recovery |
| DTI-DEC-17 | Approve data volumes, growth assumptions and partitioning thresholds | ICT / domain owners | Scale |
| DTI-DEC-18 | Approve operational monitoring for locks, deadlocks, slow queries and index health | ICT | Operations |

## 19. Review and implementation gate

Before implementing database changes:
1. Map every proposed constraint to an approved entity, field and business rule.
2. Confirm uniqueness scope and nullable semantics with the relevant data owner.
3. Validate tenant and campus isolation against the access matrix and actual data model.
4. Review transaction boundaries with Finance, Academic, Examinations, Procurement/Stores and ICT.
5. Prove concurrency behaviour with PostgreSQL integration tests and realistic synthetic fixtures.
6. Capture query plans and representative data distributions before adding indexes.
7. Run migration preflight, upgrade, rollback/recovery and restore tests on the supported PostgreSQL version.
8. Confirm audit, privacy, retention and backup controls with authorized institutional reviewers.
9. Obtain written approval before production DDL, live data migration or release.

### Sign-off register

| Domain | Reviewer | Decision / conditions | Date |
|---|---|---|---|
| Architecture / ICT | Pending | Pending | Pending |
| Finance | Pending | Pending | Pending |
| Admissions & Registry | Pending | Pending | Pending |
| Academic / Examinations | Pending | Pending | Pending |
| Procurement & Stores | Pending | Pending | Pending |
| HR / Administration | Pending | Pending | Pending |
| Security / privacy / records | Pending | Pending | Pending |
| Institutional sponsor | Pending | Pending | Pending |

---

**Final status:** Proposed database integrity and performance specification only. It is not an approved schema, migration, production database configuration, performance guarantee or authorization to process live institutional data.
