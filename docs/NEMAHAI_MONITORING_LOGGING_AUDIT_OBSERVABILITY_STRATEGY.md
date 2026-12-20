# NEMAHAI Monitoring, Logging, Audit & Observability Strategy

**Status:** Proposed institutional monitoring and evidence-governance strategy — pending NEMAHAI approval; NOT production-ready  
**Version:** 1.0  
**Scope:** Application and infrastructure observability, security events, business audit trails, alerting, incident evidence, dashboards, retention and operational governance.

> This is a design and decision document only. It does not deploy monitoring agents, create dashboards, configure alerts, collect telemetry, change application behaviour, access production systems, or authorise processing of real institutional data. Use synthetic data for design and testing until NEMAHAI approves the scope, controls, operators and hosting model.

## 1. Purpose and objectives

Define how NEMAHAI should detect, investigate and evidence service degradation, operational faults, security incidents and material business-record changes across the proposed College Management Information System (CMIS). Monitoring should help authorised people answer four distinct questions:

1. Is the service available and performing within approved expectations?
2. What failed, where did it fail, and what dependencies are affected?
3. Who or what performed a security-relevant or business-significant action, when, against which record, and with what outcome?
4. Can the institution investigate an incident using reliable, appropriately protected evidence?

Observability is not a substitute for access control, secure software design, business approvals, data governance, backup/restore or incident response. A green dashboard does not prove that records are correct, payments are reconciled, permissions are appropriate or a recovery copy is usable.

## 2. Current baseline and evidence boundaries

The repository describes a browser-based frontend test prototype with browser-local demo data, demo role selection and a basic audit trail. The README explicitly states that it has no production server/database, real authentication, server-enforced permissions, production-grade immutable audit controls, privacy controls or disaster recovery. The existing PostgreSQL backup/restore runbook is a draft and does not establish that production telemetry or central log storage exists.

Accordingly, this strategy is a target-state specification. It must not be read as evidence that metrics, log aggregation, tracing, alert delivery, SIEM, immutable storage, on-call coverage, SLOs or incident operations are currently implemented. Confirm the actual architecture, hosting provider, deployment topology and integrations before choosing products or estimating costs.

## 3. Principles

- **Purpose limitation:** collect only telemetry needed for security, reliability, support, accountability and approved reporting.
- **Least privilege:** restrict who can view, search, export, configure or delete each telemetry class.
- **Tenant isolation:** every institution-scoped event and query must be bound to the authenticated institution context; never rely on a client-supplied tenant identifier alone.
- **Integrity:** audit-critical events require durable, tamper-evident handling and monitored failure paths.
- **Data minimisation:** do not log passwords, tokens, session cookies, MFA seeds, recovery codes, full payment credentials, unnecessary identity data or document contents.
- **Separation of concerns:** operational logs, security events and business audit records have different purposes, schemas, access rules and retention needs.
- **Traceability:** correlate a request across services without exposing sensitive values in identifiers.
- **Resilience:** monitoring and alert delivery should not silently depend on the only service they are meant to monitor.
- **Proportionality:** alert on actionable conditions; avoid indiscriminate surveillance and noisy alerts.
- **Evidence-based claims:** distinguish configured, tested, operational and independently verified controls.

## 4. System and service inventory

Before implementation, maintain an inventory of components that actually exist in the approved deployment. Candidate components include:

- Browser frontend and static asset delivery.
- API gateway, application services and authentication/session service.
- PostgreSQL database, connection pool, migrations and scheduled maintenance.
- Background workers, queues, notification jobs and scheduled tasks, if approved.
- File/object storage for institutional uploads and evidence, if implemented.
- DNS, TLS, hosting, network, identity provider and external dependencies.
- Approved integrations such as payment-provider interfaces or NACTVET-related status exchange, if later confirmed.
- Backup jobs, backup storage and restore-validation processes.
- Monitoring collectors, log pipeline, alert routing and dashboards.

For each component record its owner, environment, criticality, dependencies, data classification, health signals, expected failure modes, monitoring owner and support route. Do not invent a component merely because it appears in a conceptual architecture.

## 5. Telemetry classes and separation

Treat these as separate governed data classes:

| Class | Primary purpose | Examples | Main control |
|---|---|---|---|
| Metrics | Quantified health and trends | latency, error rate, queue depth, disk use | aggregate and minimise labels |
| Operational logs | Explain service behaviour | startup, validation failure, dependency timeout | structured, redacted, access-controlled |
| Traces | Follow a request across components | spans, dependency timing, trace IDs | sampling and sensitive-attribute filtering |
| Security events | Detect and investigate security activity | failed login, privilege change, denied access | restricted security access and alerting |
| Business audit events | Preserve who changed institutional records | payment decision, result publication, approval | durable, tamper-evident, domain-scoped |
| Availability checks | Detect reachability and user-path failures | synthetic health probes | synthetic accounts/data only |

Do not treat a general application log as the authoritative audit record. Do not infer business state from log messages when the transactional business record is authoritative. Do not place raw log lines, trace payloads or sensitive audit details into ordinary management dashboards.

## 6. Event and audit record model

Define a versioned, documented event envelope. At minimum, evaluate these fields where relevant:

- Event identifier generated by the trusted service.
- Event type, schema version and event category.
- UTC event timestamp and, where useful, separately recorded ingestion timestamp.
- Actor type and stable internal actor identifier; distinguish human, service account and system process.
- Institution/tenant identifier derived from the authenticated server context.
- Action, target object type and internal object identifier.
- Outcome: success, denied, rejected, failed or pending, with a controlled reason code.
- Source service, environment and request/correlation identifier.
- Approval or workflow reference where applicable.
- Before/after change metadata only where necessary and safe; prefer field names and controlled summaries over copying full records.
- Provenance for imports, batch operations and system-generated changes.

Use server-generated timestamps and identifiers. Synchronise clocks using an approved time source and record UTC consistently; render local time zones only at the presentation layer. A correlation ID is not an authentication credential and must not contain personal information.

## 7. Audit integrity, durability and access

Business audit records should be append-only to ordinary application roles. Corrections should create compensating or superseding events linked to the original event, not erase history. Restrict schema/table ownership, administrative access, retention changes and export operations. Consider cryptographic chaining, signed batches, immutable storage or independently controlled archival as defence-in-depth options; select and validate a design before claiming tamper evidence.

A database administrator or infrastructure administrator may have technical power to alter storage. Therefore, define independent integrity verification, privileged-access logging, separation of duties and alerting for audit configuration changes. A design that merely hides an edit button is not immutable.

Audit-critical event persistence must be transactionally coupled to the business change where feasible, for example through a transactional outbox. If a critical audit event cannot be durably recorded, define an explicit fail-closed policy for high-risk actions such as payment verification, result publication, role grants and certificate-status approvals. Do not silently commit the business change and discard its audit event. For lower-risk telemetry, bounded buffering and controlled degradation may be acceptable if loss is measured and surfaced. Approve each exception with the relevant domain owner and security authority.

## 8. Security event catalogue

Candidate security events include:

- Authentication success and failure, rate limiting and account lockout.
- Session creation, expiry, revocation and suspicious session behaviour.
- MFA enrolment, challenge failure, recovery and disablement.
- Password reset request, approval, completion and administrative reset.
- Role/permission grant, modification and revocation.
- Account creation, suspension, reactivation and deletion/deactivation.
- Access denied to a protected route, record, export or administrative function.
- Privileged access, emergency/break-glass use and configuration changes.
- Bulk export, unusual data-access volume and repeated failed access attempts.
- Audit pipeline failure, retention-policy change and log-integrity verification failure.
- Backup job failure, unexpected backup age and restore/administrative access events.

Capture enough context to investigate while avoiding passwords, tokens, MFA secrets, full request bodies and unnecessary personal data. Define detection thresholds from measured baselines and risk assessment rather than arbitrary universal numbers.

## 9. Application and API operational logging

Use structured logs with stable event names and severity levels. Candidate fields include timestamp, service, environment, release/build identifier, severity, event code, request ID, trace ID, duration, outcome and a redacted error category.

Record meaningful lifecycle events, validation failures, dependency timeouts, unexpected exceptions, queue processing outcomes and degraded-mode transitions. Include stack traces only in restricted diagnostic destinations with redaction and controlled access. Never expose internal stack traces, database details or secrets to end users.

Avoid logging complete HTTP headers, cookies, authorization values, query strings containing sensitive values, full request/response bodies or uploaded files. Define a reviewed allowlist of safe fields. Sanitise untrusted text to prevent log injection and newline spoofing.

## 10. Database and data-layer monitoring

Candidate PostgreSQL signals include availability, connection utilisation, connection wait time, query latency, transaction duration, lock waits, deadlocks, replication lag if applicable, storage capacity, table/index growth, autovacuum health, WAL growth and migration failures.

Capture slow-query diagnostics using approved thresholds and parameter redaction. Do not expose SQL parameter values or row contents in broad telemetry. Monitor database role/grant changes and unusual privileged access. Tenant-isolation violations and cross-tenant access denials should generate security-relevant events without copying the underlying record contents.

Database metrics and logs must be scoped to the actual hosting architecture. Do not assume replication, read replicas, managed database monitoring or PITR are enabled.

## 11. Infrastructure, storage and dependency monitoring

Where present, monitor CPU, memory, disk/inode capacity, network errors, TLS certificate expiry, DNS resolution, process restarts, container health and provider dependency status. For file storage, monitor capacity, access errors, upload/download failures, integrity checks and backup coverage.

Monitor external integrations by dependency, response class, timeout and circuit-breaker state. Store provider request references only when safe and necessary. Do not store API keys, bank credentials, payment secrets or full provider payloads in telemetry.

A provider outage must be distinguishable from an internal application failure. Avoid retry storms; define bounded retries, backoff, idempotency and queue-age alerts for any approved integration.

## 12. Background jobs, queues and scheduled work

For each implemented worker or scheduled job, record job type, execution ID, enqueue/start/end times, attempt count, outcome and a safe correlation reference. Monitor queue depth, oldest-message age, retry rate, dead-letter count, worker availability and processing duration.

Do not put full student records, uploaded documents or payment evidence in job logs. Ensure retries cannot duplicate financial or academic effects. A job that repeatedly fails must become visible to an accountable operator and must not be reported as successful merely because it was queued.

## 13. Business-domain audit coverage

Define events with each domain owner; examples below are candidates, not approved workflow decisions.

### 13.1 Admissions, registry and student records
Track creation, import, merge, correction, status changes, campus/course assignment, duplicate resolution and authorised disclosure. Record source and batch provenance for imports. Avoid placing names, identity numbers or complete student profiles in general logs.

### 13.2 Finance and payments
Track payment creation, evidence attachment reference, pending/verified/rejected decision, reviewer, reason, reversal/correction, fee configuration change, refund and reconciliation adjustment where those workflows are approved. Preserve the distinction between pending, verified and rejected. Monitoring must never mark a payment as paid, verify a transaction or initiate a bank action.

### 13.3 Academic and examinations
Track marks entry/correction, moderation, approval, result publication/unpublication, eligibility decisions, examination identifier changes, appeals and authorised overrides. Preserve prior versions, actor, reason and approval provenance. Alert on changes after publication and unusual bulk edits. Do not expose individual grades in broad operational dashboards.

### 13.4 HR and staff administration
Track staff record changes, contract and credential metadata changes, access grants/removals and approval events, subject to HR confidentiality. Keep medical, disciplinary and other highly sensitive material out of general logs and dashboards.

### 13.5 Procurement, stores and assets
If approved, track requisition, approval, purchase order, receipt, stock adjustment, issue/return, supplier change and asset lifecycle events. Record quantities and references needed for accountability, not unnecessary supplier or staff personal data.

### 13.6 Administration and governance
Track policy/configuration changes, campus/course setup, approval delegation, user lifecycle and report/export activity. Record the authorising authority and effective date for material configuration changes.

### 13.7 Library and Student Welfare
These domains remain conditional until NEMAHAI confirms scope, data ownership, lawful purpose and confidentiality requirements. If included, define separate restricted event categories. Do not expose borrowing histories, welfare case details, counselling notes or sensitive student-support information in general audit views.

## 14. NACTVET certificate authority boundary

NACTVET remains the official certificate issuer and verification authority. The CMIS may audit internal student clearance, certificate-related request, institutional approval, submission preparation, submission reference, receipt of an external response and status tracking where the workflow is confirmed. It must identify the external source and timestamp for imported status.

The CMIS must not represent an internal request, local approval or monitoring event as certificate issuance or official verification by NACTVET. Do not fabricate an integration or claim live NACTVET connectivity.

## 15. Metrics, SLIs and service objectives

Select service-level indicators (SLIs) with institutional owners. Candidate indicators include:

- Availability of agreed critical user journeys, not merely server ping.
- Successful request ratio and server-side error rate.
- API latency percentiles for agreed endpoints.
- Authentication and authorised-access success rates, interpreted with security context.
- Database connection saturation, query latency and lock contention.
- Queue oldest-message age and job completion/failure rate.
- File upload/download success and storage capacity.
- Backup completion freshness and independently verified restore-test status.
- Audit-event delivery delay, persistence failure and integrity-check status.

NEMAHAI must approve service-level objectives (SLOs), measurement windows, exclusions, maintenance windows and error-budget policy. Do not invent availability percentages or latency commitments before workload, hosting and service hours are known. Report the measurement method and gaps alongside every SLO.

## 16. Alert severity and routing

Adopt an approved severity model. A candidate classification:

| Severity | Meaning | Example response expectation |
|---|---|---|
| SEV-1 Critical | Active compromise, material integrity risk or broad critical-service outage | Immediate escalation to designated incident authority |
| SEV-2 High | Major workflow unavailable or significant security control failure | Prompt technical and domain-owner response |
| SEV-3 Medium | Degraded service, repeated job failures or capacity warning | Triage within an approved support window |
| SEV-4 Low / Info | Informational trend or non-urgent maintenance signal | Review in routine operations |

For every alert define condition, evaluation window, severity, owner, recipient, acknowledgement target, escalation path, runbook, suppression rule and closure evidence. Thresholds and response times require approval. Avoid sending sensitive student or staff data in email, SMS or chat notifications; send a minimal alert identifier and direct authorised operators to a protected console.

## 17. Alert quality and failure handling

Tune alerts against baseline data and review false positives, false negatives, duplicate notifications and alert fatigue. Group correlated symptoms, deduplicate repeated events and suppress only with an expiry, reason and accountable approver. Never suppress critical audit-integrity or active-security signals without a documented risk decision.

Monitor the monitoring pipeline itself: collector health, ingestion delay, dropped events, storage exhaustion, alert delivery failure and configuration drift. Provide an independent notification path for critical monitoring outages where feasible. Define a safe local buffer and recovery process for transient telemetry outages.

If audit-event persistence fails, apply the domain-specific fail-closed rule from Section 7. If ordinary diagnostic logging fails, the service may continue only under an approved degraded-mode policy, with loss counters and an alert when the pipeline recovers. No silent data loss.

## 18. Dashboards and role-based visibility

Candidate dashboard audiences:

- **Institution owner / authorised executive:** high-level service availability, unresolved critical incidents, approved operational trends and aggregated workflow health.
- **ICT / operations:** infrastructure, application, database, queue, integration and backup-health diagnostics.
- **Security/privacy authority:** restricted security events, privileged activity, access reviews, integrity alerts and incident evidence.
- **Domain owners:** approved domain-specific workflow metrics and audit history for their area.
- **Support staff:** limited diagnostic context needed to resolve assigned tickets.

Dashboards must enforce server-side authorisation and tenant scoping. Hide sensitive fields by default, aggregate where possible, and separately authorise drill-down and export. A user who can view a business record must not automatically gain access to all security telemetry or other departments' audit records.

## 19. Incident detection, triage and evidence preservation

Establish an incident procedure covering detection, severity assignment, incident commander, containment, investigation, recovery, communications, evidence preservation and post-incident review. Distinguish security incidents, privacy incidents, availability incidents, data-integrity incidents and third-party outages.

Preserve relevant event identifiers, timestamps, integrity metadata, access history and system state in a restricted evidence location. Record who collected, transferred, viewed and exported evidence. Preserve original evidence and perform analysis on controlled copies. Do not ask developers to download production records to personal devices or attach logs containing personal data to GitHub issues.

Escalate suspected personal-data breaches through the institution's approved privacy/legal process. This document does not determine legal notification duties or claim compliance with the Personal Data Protection Act or any regulator's requirements.

## 20. Retention, archival and deletion

Approve separate retention schedules for metrics, diagnostic logs, security events, business audit records, traces, alert history and incident evidence. Retention should reflect operational usefulness, sensitivity, institutional record obligations, legal review, storage cost and the ability to investigate delayed incidents.

Define archival format, integrity verification, encryption, access review, legal hold, deletion approval and evidence of deletion. Short-lived high-volume telemetry should not inherit the retention period of authoritative business records. Conversely, business audit history must not be shortened merely to reduce log storage costs.

No fixed retention duration is approved by this strategy. Do not use personal Google Drive folders or public links as a default log archive. Any cloud or off-site destination requires institutional approval, access controls, encryption, contractual review and a documented data-location decision.

## 21. Privacy and sensitive-data safeguards

Complete a data-flow and privacy review before enabling collection. Identify personal data, sensitive personal data, user identifiers, IP addresses, device attributes and behavioural patterns that may appear in telemetry. Document purpose, lawful basis, access, retention, processor/subprocessor arrangements and cross-border transfer implications with the institution's responsible advisers.

Use allowlisted attributes, pseudonymous identifiers where appropriate, redaction at source, restricted access, query auditing and export controls. Avoid collecting precise location, full identity numbers, full payment references or detailed welfare/HR content unless a documented need and approval exist. Do not treat pseudonymisation as anonymisation.

## 22. Access governance and privileged operations

Use named individual accounts, MFA where approved, least privilege, role separation and periodic access recertification. Separate duties for application administration, security monitoring, audit review, log-platform administration, retention configuration and evidence export where feasible.

Record privileged actions, access-policy changes, searches of sensitive audit data, bulk exports, retention changes and deletion attempts. Emergency access must be time-limited, justified, approved or retrospectively reviewed under a documented break-glass process. Service accounts must have owners, narrow scopes, rotation procedures and monitored use.

## 23. Clock, correlation and event ordering

Synchronise service and database clocks using approved time synchronisation. Store event times in UTC with sufficient precision and retain ingestion time separately to identify delayed delivery. Monitor clock drift on components that generate audit evidence.

Use a request ID for one inbound request and a trace ID for distributed execution. Propagate only across trusted boundaries, validate incoming identifiers and replace unsafe values. Correlation does not prove causality or transaction order; use database transaction identifiers, sequence numbers or explicit workflow references when reliable ordering is required.

## 24. Integration with backup and disaster recovery

Monitoring should expose backup-job outcome, last successful backup time, backup age, transfer verification, checksum/integrity outcome and restore-test status. Alert on missed schedules and stale copies against institution-approved objectives. Do not put backup contents, encryption keys or secrets into logs.

A successful backup job is not proof of recoverability. Report restore drills separately, with date, scope, operator, result and unresolved defects. Align monitoring retention and recovery dependencies with the approved Backup, Restore & Disaster Recovery Strategy. Do not claim PITR, off-site copies, immutable storage or restore readiness until independently verified.

## 25. Testing and validation strategy

Validate the design first with synthetic data and isolated non-production services. Candidate validation methods include schema validation, redaction tests, tenant-isolation tests, audit atomicity tests, event-loss simulation, clock-skew tests, alert routing tests, dashboard permission tests, retention/deletion tests, incident tabletop exercises and evidence-integrity checks.

Testing must verify both positive and negative cases: authorised users see the minimum required information; unauthorised users cannot search, export or infer restricted data. Test that failed audit persistence blocks designated high-risk actions and that the failure is visible to operators. Test alert delivery failure independently of the monitored application.

Do not run load tests, penetration tests, fault injection or destructive recovery exercises against production without explicit written approval, scope, schedule, rollback plan and responsible operators.

## 26. Candidate verification scenarios

These are proposed acceptance scenarios, not executed tests or evidence of implementation.

| ID | Scenario | Expected result |
|---|---|---|
| MLAO-T01 | API request generates structured operational event | Required safe fields and correlation identifiers are present |
| MLAO-T02 | Sensitive headers and tokens are supplied in a synthetic request | Secrets are redacted and absent from stored logs |
| MLAO-T03 | Malicious newline/control characters appear in user input | Log output remains safely structured; no forged event line |
| MLAO-T04 | One request crosses multiple services | Correlation is preserved without leaking personal data |
| MLAO-T05 | Client submits a forged tenant identifier | Server context governs tenant scope; forged value is rejected/ignored |
| MLAO-T06 | User queries another tenant's telemetry | Access is denied and a security event is recorded |
| MLAO-T07 | Unauthorised user attempts audit export | Export is denied and the attempt is auditable |
| MLAO-T08 | Business record update succeeds | Corresponding audit event is durably associated with the transaction |
| MLAO-T09 | Audit persistence fails during payment verification | Configured fail-closed behaviour prevents un-audited verification |
| MLAO-T10 | Audit persistence fails during result publication | Configured fail-closed behaviour prevents un-audited publication |
| MLAO-T11 | Ordinary diagnostic log sink becomes unavailable | Approved degraded mode is applied; loss is counted and surfaced |
| MLAO-T12 | Duplicate event is delivered by a retry | Idempotency/deduplication prevents misleading duplicate business history |
| MLAO-T13 | Audit event is altered by a privileged test actor | Integrity verification detects the alteration or records the limitation |
| MLAO-T14 | Role grant or revocation occurs | Actor, target, scope, reason and outcome are recorded |
| MLAO-T15 | MFA disable/recovery or break-glass use occurs | Restricted security event and required alert are generated |
| MLAO-T16 | Repeated failed authentication exceeds approved threshold | Alert routes to the authorised security recipient |
| MLAO-T17 | Database connection pool approaches saturation | Actionable alert identifies service and impact without exposing row data |
| MLAO-T18 | Queue age or dead-letter count exceeds approved threshold | Alert identifies affected job class and runbook |
| MLAO-T19 | Payment changes from pending to rejected or verified | Reviewer, outcome, reason and provenance are retained; monitoring does not decide status |
| MLAO-T20 | Published academic result is amended | Prior version and authorised correction provenance remain traceable |
| MLAO-T21 | Internal certificate request is approved | Audit labels it as an institutional action, not NACTVET issuance |
| MLAO-T22 | Library/Welfare data is included in a synthetic test | Access remains restricted according to separately approved scope |
| MLAO-T23 | Log retention expires for a diagnostic event | Approved deletion occurs and required deletion evidence is retained |
| MLAO-T24 | Legal hold is applied to incident evidence | Held evidence is excluded from routine deletion |
| MLAO-T25 | Monitoring collector stops sending data | Independent pipeline-health alert is generated |
| MLAO-T26 | Alert destination becomes unavailable | Delivery failure is detected and independent escalation is attempted |
| MLAO-T27 | Service clock drifts beyond approved tolerance | Clock-health alert is raised; UTC and ingestion timestamps remain distinguishable |
| MLAO-T28 | Dashboard user attempts unauthorised drill-down | Server-side access control denies access and records the attempt |
| MLAO-T29 | Backup job is missed or backup becomes stale | Alert is raised against approved schedule and RPO policy |
| MLAO-T30 | Synthetic incident evidence is exported | Export is authorised, minimised, integrity-checked and access-audited |

## 27. Unresolved institutional decisions

The following require NEMAHAI confirmation before implementation:

| ID | Decision required |
|---|---|
| MLAO-DEC-01 | Who is the accountable executive owner for monitoring, audit and observability policy? |
| MLAO-DEC-02 | Which environments and system components are in the approved first release? |
| MLAO-DEC-03 | What hosting, database and deployment topology will actually be used? |
| MLAO-DEC-04 | Which monitoring/logging provider or self-managed approach is acceptable within budget? |
| MLAO-DEC-05 | Where may institutional telemetry be stored, and what data-location restrictions apply? |
| MLAO-DEC-06 | Which roles may view operational, security and business audit data? |
| MLAO-DEC-07 | Who may administer the telemetry platform, change retention and export evidence? |
| MLAO-DEC-08 | Which business events are mandatory audit events in each department? |
| MLAO-DEC-09 | Which high-risk actions must fail closed if audit persistence is unavailable? |
| MLAO-DEC-10 | What retention periods and archival rules apply to each telemetry class? |
| MLAO-DEC-11 | What SLOs, service hours, maintenance windows and RPO/RTO-linked alerts are acceptable? |
| MLAO-DEC-12 | Who receives SEV-1/SEV-2 alerts, and what are the approved acknowledgement/escalation targets? |
| MLAO-DEC-13 | What independent alert channel is available if the primary application or monitoring platform fails? |
| MLAO-DEC-14 | Which identity/MFA and privileged-access events must be monitored in the first release? |
| MLAO-DEC-15 | What privacy/legal review, processor assessment and cross-border review are required? |
| MLAO-DEC-16 | Are Library and Student Welfare included, and what separate confidentiality boundaries apply? |
| MLAO-DEC-17 | What is the approved internal workflow and evidence reference for NACTVET-related status tracking? |
| MLAO-DEC-18 | Who approves incident declaration, evidence preservation, external communication and post-incident closure? |
| MLAO-DEC-19 | What baseline period and workload data will be used to tune thresholds and alert noise? |
| MLAO-DEC-20 | How often will access recertification, alert review, integrity verification and incident exercises occur? |

## 28. Implementation phases and exit criteria

1. **Discovery and approval:** confirm architecture, owners, event catalogue, data classification, privacy review, retention, budget and service priorities.
2. **Design:** approve event schemas, redaction rules, tenant scoping, audit persistence pattern, dashboards, alert routes and runbooks.
3. **Non-production foundation:** deploy only to an approved isolated environment using synthetic records; validate security and telemetry pipeline controls.
4. **Pilot:** select a limited set of workflows with domain-owner sign-off; verify alert usefulness, access boundaries and operational support.
5. **Controlled production readiness review:** complete security/privacy review, operational handover, backup integration, incident exercises and documented acceptance before any production activation.
6. **Continuous governance:** review access, retention, event coverage, alert quality, SLOs and incident lessons on an approved schedule.

No phase is complete solely because a document or dashboard exists. Record evidence, owner, date, test environment, result and outstanding risk for each exit criterion.

## 29. Operational readiness and limitations

This strategy does not establish production readiness. Before real institutional records are processed, NEMAHAI must approve and implement the actual application security controls, server-side authorisation, audit persistence, log redaction, monitoring platform, alert routing, retention, privacy safeguards, backup/restore, support coverage and incident procedures.

The current browser-local prototype's basic audit trail must not be represented as an immutable institutional audit system. No real telemetry should be committed to this repository. Do not place credentials, production logs, personal data, screenshots of confidential dashboards, database dumps or incident evidence in GitHub.

## 30. Related documents

- Repository README — current prototype capabilities and production limitations.
- User Roles, Permissions & Department Access Matrix.
- Department Data Ownership & Field-Level Access Specification.
- Security Architecture & Cybersecurity Threat Modelling discovery checklist.
- Privacy, Data Protection, Consent & Records Retention discovery checklist.
- System Operations, Maintenance, Support & Incident Management discovery checklist.
- Deployment Architecture, Infrastructure & Hosting discovery checklist.
- Backup and Restore runbook draft.
- Backup, Restore & Disaster Recovery Strategy.
- Database Constraints, Indexing & Transaction Integrity Specification.
- Consolidated Requirements Traceability & Cross-Department Validation.

---
**Document control:** Proposed for institutional review. No operational control, retention period, service objective, vendor, legal conclusion or production implementation is approved by this document alone.
