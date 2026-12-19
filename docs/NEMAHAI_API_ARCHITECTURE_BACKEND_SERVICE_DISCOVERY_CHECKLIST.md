# NEMAHAI API Architecture & Backend Service Design — Discovery Checklist

**Status:** Discovery only. This document is not an approved API specification, backend architecture, security policy, or production implementation.  
**Institution:** New Mafinga Health & Allied Institute (NEMAHAI), Mafinga, Iringa, Tanzania.

## Purpose
Define the business and technical decisions required before designing or implementing the CMIS backend API. Validate requirements with department owners and ICT. Use synthetic data only during discovery and testing.

## 1. API governance and ownership
- [ ] Appoint an institutional API/product owner and technical owner.
- [ ] Identify business owners for Registry, Admissions, Finance, Academic, Examination, HR, Procurement, Stores, Library, Welfare, ICT, reporting, and self-service workflows.
- [ ] Define who approves endpoint scope, data access, breaking changes, and production releases.
- [ ] Maintain an API inventory with owner, purpose, consumers, sensitivity, lifecycle, and status.
- [ ] Record unresolved decisions, risks, dependencies, and sign-off evidence.

## 2. API style and interface standards
- [ ] Confirm whether HTTP REST/JSON is appropriate for each workflow; document any justified alternatives.
- [ ] Define resource naming, pluralisation, nesting limits, HTTP methods, and status-code conventions.
- [ ] Define request/response envelope conventions and consistent error structures.
- [ ] Specify UTF-8 handling, Kiswahili/English text, date/time formats, timezone, and decimal representation.
- [ ] Define content types, maximum payload sizes, and supported upload/download patterns.
- [ ] Decide whether synchronous requests, asynchronous jobs, or event-driven processing are needed per use case.
- [ ] Publish an OpenAPI specification as the reviewed contract once decisions are approved.

## 3. Domain boundaries and service ownership
- [ ] Map API resources and operations to domain owners: Identity, Institution/Campus, Registry, Admissions, Finance, Academic, Examination, HR, Procurement/Stores, Library, Welfare, Documents, Notifications, Reporting, and Audit.
- [ ] Decide whether the first release should be a modular monolith or separate deployable services based on operational capacity and scale evidence.
- [ ] Define module boundaries, dependency direction, and ownership of shared reference data.
- [ ] Prevent unrelated departments from directly changing another domain's authoritative records.
- [ ] Define cross-domain workflows and which domain owns each state transition.
- [ ] Avoid premature microservices and duplicated business rules without a demonstrated need.

## 4. Authentication and session lifecycle
- [ ] Confirm the approved authentication model and account provisioning authority.
- [ ] Define login, logout, session renewal, idle/absolute expiry, concurrent session, and revocation behaviour.
- [ ] Define MFA enrolment, recovery, reset approval, and emergency access.
- [ ] Define account activation, suspension, staff exit, student lifecycle, and credential recovery.
- [ ] Decide cookie/session versus token-based authentication only after reviewing browser, mobile, deployment, and threat requirements.
- [ ] If cookies are used, define Secure, HttpOnly, SameSite, CSRF protection, and Origin validation.
- [ ] If bearer tokens are used, define issuer, audience, expiry, rotation, revocation, storage, and replay controls.
- [ ] Never store raw passwords, recovery secrets, or long-lived credentials in application logs or source control.

## 5. Authorisation and department-level RBAC
- [ ] Translate approved Owner, System Admin, HOD, and Staff hierarchy into server-side permissions.
- [ ] Confirm Owner registers Admin only; Admin registers HOD/Staff; HOD requests Staff for the assigned department; Admin approves HOD requests.
- [ ] Define institution, campus, department, record ownership, and delegated-access scopes.
- [ ] Define permissions per action (view, create, update, submit, review, approve, publish, export, archive).
- [ ] Enforce separation of duties for payment review, marks approval, HR decisions, and account administration.
- [ ] Ensure HOD and Staff cannot access other departments unless explicitly authorised.
- [ ] Re-check account status and permissions on every protected request or through a documented safe cache strategy.
- [ ] Test horizontal and vertical privilege escalation, cross-campus access, and cross-institution access.

## 6. Tenant and campus isolation
- [ ] Define the institution/tenant identifier required on every tenant-owned resource.
- [ ] Define how campus scope is inherited, selected, or explicitly assigned.
- [ ] Enforce scope in route handlers, service/repository queries, joins, exports, background jobs, and audit events.
- [ ] Use database constraints and composite foreign keys where appropriate to prevent cross-tenant relationships.
- [ ] Reject client-supplied tenant/campus IDs that the authenticated principal is not authorised to use.
- [ ] Test object-ID substitution and guessed identifiers across institutions, campuses, and departments.
- [ ] Define institution-wide roles and exceptional cross-campus permissions explicitly.

## 7. Endpoint and workflow design
- [ ] Create endpoint inventories by domain and user journey before implementation.
- [ ] For each endpoint record method, path, purpose, owner, permission, scope, validation, side effects, and audit requirement.
- [ ] Model workflows as explicit state transitions rather than unrestricted status updates.
- [ ] Define who may submit, review, reject, approve, publish, reverse, or reopen each workflow.
- [ ] Require reasons and supporting evidence where institutional policy demands them.
- [ ] Ensure NACTVET certificate issuance remains external; CMIS endpoints cover internal tracking and authorised verification only.
- [ ] Separate draft, submitted, reviewed, approved, and published data where applicable.

## 8. Validation and business-rule ownership
- [ ] Define validation at API boundary and enforce critical invariants again in the domain/database layer.
- [ ] Validate types, lengths, formats, ranges, required fields, references, and allowed state transitions.
- [ ] Define authoritative source for fees, grading, admission criteria, examination eligibility, HR entitlements, and procurement thresholds.
- [ ] Do not embed unconfirmed institutional policies as constants or assumptions.
- [ ] Normalise and validate external references without trusting client-provided status values.
- [ ] Return field-level validation errors without disclosing confidential records.

## 9. Database transactions and concurrency
- [ ] Identify multi-step operations that require atomic database transactions.
- [ ] Define transaction boundaries for payment recording/review, result approval/publication, admissions, stock movements, and account provisioning.
- [ ] Define isolation/locking strategy for concurrent updates and approval races.
- [ ] Use optimistic concurrency/version checks where appropriate to prevent lost updates.
- [ ] Define idempotency for retryable create/submit/payment callback operations.
- [ ] Ensure duplicate requests cannot create duplicate payments, approvals, marks, or stock movements.
- [ ] Define safe rollback and compensation for workflows spanning external providers.

## 10. Error handling and response semantics
- [ ] Standardise 400/401/403/404/409/422/429/5xx semantics and avoid leaking resource existence where sensitive.
- [ ] Use stable machine-readable error codes and safe human-readable messages.
- [ ] Include correlation/request IDs in responses and logs.
- [ ] Distinguish validation, authentication, authorisation, conflict, dependency outage, and internal errors.
- [ ] Never return stack traces, SQL errors, secrets, tokens, or sensitive personal data to clients.
- [ ] Define retryability and Retry-After behaviour for rate limits and transient dependency failures.

## 11. Pagination, filtering, sorting, and exports
- [ ] Define bounded server-side pagination for list endpoints.
- [ ] Set maximum page size and stable sorting rules.
- [ ] Whitelist filter and sort fields; parameterise all database queries.
- [ ] Apply authorisation scope before counts, filters, exports, and aggregates.
- [ ] Define CSV/PDF export permissions, audit events, row limits, and formula-injection protection.
- [ ] Use asynchronous export jobs for large datasets where necessary.
- [ ] Prevent exports from bypassing the same access controls as interactive views.

## 12. File and document APIs
- [ ] Define permitted document categories, file types, size limits, and record associations.
- [ ] Choose approved binary storage only after ICT/security and institution approval.
- [ ] Use private object access or controlled download endpoints; avoid public permanent links for sensitive files.
- [ ] Validate file signatures, scan for malware, generate safe filenames, and restrict archive extraction.
- [ ] Define upload authorisation, metadata, versioning, retention, deletion, and access audit.
- [ ] Avoid loading large file bodies into database rows unless there is a documented reason.

## 13. External integrations and webhooks
- [ ] Keep provider adapters isolated from domain business logic.
- [ ] Verify official API capability, contracts, sandbox access, and provider approval before implementation.
- [ ] Define outbound timeout, retry, backoff, idempotency, circuit-breaker, and manual fallback behaviour.
- [ ] Verify webhook signatures, timestamps, replay protection, and event identity before processing.
- [ ] Persist inbound event identity and processing outcome to prevent duplicate side effects.
- [ ] Keep provider credentials in approved secret management and separate environments.
- [ ] Do not claim live CRDB, mobile-money, email, SMS, or NACTVET integration without verified approval and testing.

## 14. Audit, event history, and observability
- [ ] Define auditable actions by domain, including actor, timestamp, target, action, outcome, reason, and correlation ID.
- [ ] Prevent ordinary application roles from modifying or deleting audit history.
- [ ] Avoid logging passwords, tokens, payment secrets, full sensitive payloads, or unnecessary personal data.
- [ ] Define structured logs, metrics, traces, health checks, and operational dashboards.
- [ ] Monitor latency, error rates, saturation, queue depth, database pool health, and external dependency failures.
- [ ] Define alert ownership, incident escalation, retention, and access to operational logs.

## 15. Security controls and abuse resistance
- [ ] Threat-model public, authenticated, privileged, and provider-facing endpoints.
- [ ] Apply TLS, secure headers, request size limits, safe CORS policy, and strict input handling.
- [ ] Rate-limit authentication, password recovery, search, exports, and expensive operations.
- [ ] Protect against injection, IDOR/BOLA, mass assignment, SSRF, CSRF, XSS, and unsafe deserialisation.
- [ ] Use parameterised queries and explicit request DTOs; do not pass arbitrary client objects into persistence models.
- [ ] Apply least privilege to service accounts and database roles.
- [ ] Define dependency scanning, patching, secrets scanning, security review, and incident response.
- [ ] Obtain privacy/security review for sensitive student, HR, finance, and welfare APIs.

## 16. API versioning and change management
- [ ] Choose versioning strategy and compatibility policy.
- [ ] Define additive versus breaking changes and deprecation windows.
- [ ] Maintain changelog, OpenAPI history, and consumer impact register.
- [ ] Require contract review before changing shared schemas or endpoint semantics.
- [ ] Test old supported clients against new backend releases.
- [ ] Define rollback/forward-fix process and database/API compatibility windows.

## 17. Background jobs and asynchronous workflows
- [ ] Inventory tasks that should not block user requests (bulk imports, exports, notifications, reconciliation).
- [ ] Define queue technology only after hosting and operational constraints are known.
- [ ] Define job ownership, status, progress, cancellation, retry, dead-letter handling, and audit.
- [ ] Ensure jobs re-check user/institution permissions and data scope.
- [ ] Make jobs idempotent and safe to resume after worker restart.
- [ ] Define retention and privacy controls for queued payloads.

## 18. Testing and quality gates
- [ ] Unit-test domain rules, validation, permission policies, and state transitions.
- [ ] Integration-test APIs against the supported PostgreSQL version and isolated test database.
- [ ] Contract-test OpenAPI schemas and provider adapters.
- [ ] Test unauthenticated access, privilege escalation, tenant/campus leakage, and IDOR.
- [ ] Test concurrent updates, duplicate submissions, retries, timeouts, and partial failures.
- [ ] Test migration compatibility, rollback/forward-fix, and representative data volumes.
- [ ] Run accessibility and usability tests for web-facing workflows.
- [ ] Require CI checks, code review, security review, and documented acceptance before release.

## 19. Deployment, configuration, and operational readiness
- [ ] Confirm approved hosting, network boundaries, TLS termination, DNS, and environment separation.
- [ ] Define configuration and secret injection without committing credentials.
- [ ] Define health/readiness probes, graceful shutdown, database connection pooling, and deployment strategy.
- [ ] Define backup/restore ownership, RPO/RTO, restore drills, and incident runbooks.
- [ ] Define monitoring, alerting, log retention, support coverage, and cost ownership.
- [ ] Do not assume paid cloud/server services or deploy without institutional approval.

## 20. Performance and capacity
- [ ] Estimate concurrent users, peak registration/examination/payment periods, and request volumes.
- [ ] Set measurable latency and availability targets with institutional owners.
- [ ] Load-test representative workflows and realistic synthetic data volumes.
- [ ] Profile slow endpoints and database queries before adding caches or read replicas.
- [ ] Define protection against expensive unbounded searches, reports, and exports.
- [ ] Document capacity assumptions and revisit them as campuses and enrolment grow.

## 21. Acceptance and implementation boundary
- [ ] Department owners approve endpoint scope, data access, and workflow semantics.
- [ ] ICT/security approves authentication, authorisation, tenant isolation, secrets, logging, and operational controls.
- [ ] Finance validates payment/ledger endpoints; Academic/Examination validates result workflow endpoints.
- [ ] Registry validates identity and student lifecycle endpoints; HR validates confidentiality boundaries.
- [ ] Approve OpenAPI contract, permission matrix, threat model, test plan, and deployment runbook before implementation.
- [ ] Track unresolved decisions with owner, due date, impact, and evidence.
- [ ] Confirm synthetic-data-only testing until production readiness and data governance are approved.

## Required deliverables
1. API inventory and domain ownership map.
2. Reviewed OpenAPI specification and error contract.
3. Endpoint-to-role/permission/scope matrix.
4. Workflow/state-transition and transaction-boundary diagrams.
5. Threat model and security control checklist.
6. Test strategy, CI quality gates, and acceptance evidence.
7. Deployment, monitoring, backup/restore, and incident runbooks.

## Explicit non-assumptions
This checklist does not approve a framework, API gateway, microservices architecture, queue, hosting provider, identity provider, provider integration, institutional business rule, or production release. Select the simplest architecture that satisfies confirmed requirements and the institution's operating capacity. The repository remains a test prototype and is **NOT production-ready**.