# NEMAHAI System Architecture & Technical Design — Discovery Checklist

**Status:** Architecture discovery and decision record only. This document is not an approved production architecture, security policy, hosting decision or implementation authorisation.

**Institution:** New Mafinga Health & Allied Institute (NEMAHAI)  
**Purpose:** Establish the requirements and decision evidence needed to design a coherent, secure, maintainable, institution-wide College Management Information System (CMIS).

## 1. Architecture governance and decision ownership
- [ ] Name the institutional sponsor, business owner, system owner and technical decision-makers.
- [ ] Identify department representatives who must validate their workflows and data requirements.
- [ ] Define who approves architecture, security, privacy, hosting, integrations, expenditure and production release.
- [ ] Establish an architecture decision record (ADR) for each material technical choice.
- [ ] Record alternatives, evidence, assumptions, risks, decision owner, date and review trigger.
- [ ] Separate confirmed requirements from proposals, assumptions and unresolved questions.
- [ ] Define change control and how architecture decisions are revisited as the institution grows.
- [ ] Confirm campus count, expected user numbers, peak concurrent users and growth horizon with NEMAHAI.

## 2. Business capabilities and system boundaries
- [ ] Map the CMIS capabilities to Administration, Finance, HR, Academic, Examination, Admissions & Registry, Procurement & Stores, Library, Student Welfare and ICT.
- [ ] Identify shared capabilities: identity, roles, campus structure, student/staff master records, workflow, documents, notifications, audit and reporting.
- [ ] Define which capabilities belong inside the CMIS and which remain with specialist external systems.
- [ ] Identify authoritative systems for every critical record and status.
- [ ] Define department ownership, hand-offs and separation-of-duties boundaries.
- [ ] Document cross-department workflows, including admissions-to-registry, finance-to-exam eligibility and academic completion-to-NACTVET tracking.
- [ ] Prevent duplicated master data and conflicting sources of truth.
- [ ] Define explicit out-of-scope items and deferred capabilities.

## 3. Application architecture and module boundaries
- [ ] Compare a modular monolith, service-oriented approach and microservices against actual team capacity and operating needs.
- [ ] Define module boundaries, dependencies and ownership.
- [ ] Specify which business rules live in the backend and must never rely only on browser validation.
- [ ] Define API boundaries between modules and the user interface.
- [ ] Define shared libraries and prevent circular module dependencies.
- [ ] Decide whether background jobs, queues or event processing are needed and for which workflows.
- [ ] Define how configuration differs by institution, campus, department and academic period.
- [ ] Avoid premature service splitting without demonstrated scale, reliability or independent deployment needs.

## 4. Frontend and user experience architecture
- [ ] Identify supported devices, browsers, screen sizes and accessibility requirements.
- [ ] Define staff desktop workflows and student/staff mobile self-service needs.
- [ ] Define frontend framework and version based on maintainability, security and team capability.
- [ ] Establish route structure, module navigation and role-aware user experience.
- [ ] Ensure UI visibility is not treated as an authorisation control; enforce access on the server.
- [ ] Define form validation, error messages, loading, empty, offline and retry states.
- [ ] Define safe session expiry and shared-device sign-out behaviour.
- [ ] Define Kiswahili/English language support and localisation requirements.
- [ ] Define accessibility, keyboard navigation, contrast and assistive-technology expectations.
- [ ] Avoid storing sensitive records or long-lived credentials in browser localStorage.

## 5. Backend and API architecture
- [ ] Select runtime, framework and supported versions using security updates, maintainability and available skills.
- [ ] Define REST or other API conventions, versioning, pagination, filtering and error format.
- [ ] Define request validation, output shaping and safe handling of untrusted input.
- [ ] Centralise authentication, authorisation, tenant/campus scoping and audit controls.
- [ ] Define transaction boundaries for multi-step financial, academic and approval workflows.
- [ ] Specify idempotency for retried operations and duplicate submission protection.
- [ ] Define background processing and safe job retry/dead-letter handling if required.
- [ ] Define API rate limits, request size limits, timeouts and abuse protection.
- [ ] Define health/readiness endpoints without exposing secrets or sensitive internals.
- [ ] Ensure business-critical actions are performed server-side and recorded in an audit trail.

## 6. Database and data architecture
- [ ] Confirm relational database requirements and evaluate PostgreSQL or other suitable options.
- [ ] Define institution, campus, department, academic year/term and programme relationships.
- [ ] Establish tenant isolation strategy and enforce it consistently in queries and database constraints.
- [ ] Define primary keys, external identifiers, uniqueness and referential integrity.
- [ ] Define normalisation and controlled denormalisation for reporting/performance.
- [ ] Define transaction isolation and concurrency behaviour for payments, results and approvals.
- [ ] Define migration versioning, review, rollback strategy and preflight checks.
- [ ] Define data retention, archival, correction and deletion policies with institutional approval.
- [ ] Define backup, point-in-time recovery and restore testing requirements.
- [ ] Define database access roles, encryption, connection pooling and credential rotation.
- [ ] Ensure sensitive data is not copied into logs, test fixtures or analytics without approval.

## 7. Multi-campus and institutional tenancy
- [ ] Confirm whether NEMAHAI campuses share one institution-wide student and staff identity.
- [ ] Define institution-wide versus campus-specific records, settings, fees, stock, users and reports.
- [ ] Define which roles may see one campus, multiple campuses or the whole institution.
- [ ] Define cross-campus transfers and history preservation.
- [ ] Define how a user assigned to multiple campuses is represented and authorised.
- [ ] Prevent campus filtering from being implemented only in the frontend.
- [ ] Test cross-campus and cross-institution access denial.
- [ ] Define whether future multi-institution tenancy is genuinely required; do not assume it from a single-client deployment.

## 8. Identity, roles and authorisation
- [ ] Confirm the Owner, System Admin, HOD and Staff hierarchy with institutional management.
- [ ] Define account provisioning, approval, suspension, transfer, exit and recovery workflows.
- [ ] Define role permissions and department/campus scope using least privilege.
- [ ] Separate role assignment from user account creation and approval.
- [ ] Define separation of duties for payment entry/review, marks entry/moderation, procurement/receiving and sensitive case access.
- [ ] Define MFA requirements, session expiry, concurrent sessions and device revocation.
- [ ] Define password policy, reset approval, recovery and privileged-account safeguards.
- [ ] Ensure permissions are checked server-side on every protected operation.
- [ ] Define periodic access reviews and audit evidence.
- [ ] Define emergency access with justification, time limit and independent review.

## 9. Security architecture and threat modelling
- [ ] Create a threat model covering account takeover, privilege escalation, tenant leakage, fraud, data theft and service disruption.
- [ ] Define secure transport, security headers, CSRF protections and safe cookie/session configuration.
- [ ] Define password hashing and encryption for data that requires encryption at rest.
- [ ] Define secrets management, key generation, storage, rotation, recovery and separation of duties.
- [ ] Define protection against SQL injection, XSS, SSRF, path traversal, insecure file uploads and deserialisation attacks.
- [ ] Define secure file storage, malware scanning, access checks and download expiry.
- [ ] Define dependency scanning, patching, vulnerability response and secure build pipelines.
- [ ] Define security logging, alerting, incident response and evidence retention.
- [ ] Commission independent security testing before production.
- [ ] Do not claim security controls are effective solely because code exists; require operational validation.

## 10. Privacy, records and governance
- [ ] Identify personal, financial, academic, employment and welfare data categories.
- [ ] Assign data owners and authorised purposes for collection and processing.
- [ ] Define data minimisation, accuracy, access, correction, retention and disposal requirements.
- [ ] Define stricter access boundaries for counselling, welfare, disciplinary and HR records.
- [ ] Define document classification and sharing restrictions.
- [ ] Review applicable Tanzanian privacy, education and sector requirements with qualified institutional/legal stakeholders.
- [ ] Define breach reporting, subject requests and records disclosure processes.
- [ ] Assess third-party hosting, backups, analytics and cross-border processing.
- [ ] Do not use real student/staff records in development or demonstration environments without documented approval and safeguards.

## 11. Workflow, audit and records integrity
- [ ] Define workflow states and allowed transitions for each critical business process.
- [ ] Record actor, role, institution/campus, timestamp, action, affected record and reason.
- [ ] Preserve before/after history for sensitive corrections and approvals where appropriate.
- [ ] Prevent silent overwriting of published results, verified payments and approved records.
- [ ] Define reversal/correction workflows instead of destructive edits.
- [ ] Define audit-log access, retention, integrity protection and export.
- [ ] Ensure audit events are committed consistently with the business transaction.
- [ ] Define evidence attachments, provenance and access controls.
- [ ] Confirm time zone, timestamp and clock-synchronisation conventions.

## 12. Integration and external system boundaries
- [ ] Reuse the separate System Integration & External Services discovery checklist.
- [ ] Define internal API contracts and ownership between CMIS modules.
- [ ] Define external integration adapters so provider-specific code does not contaminate core business rules.
- [ ] Define provider outage behaviour and manual fallback.
- [ ] Define data reconciliation, idempotency, authentication and webhook validation.
- [ ] Do not assume CRDB, mobile-money, NACTVET, SMS, email or identity-provider APIs are available.
- [ ] Require institutional/provider approval and acceptance tests before enabling external production connections.

## 13. Hosting, infrastructure and deployment
- [ ] Confirm whether hosting is institution-managed, approved third-party managed or another model.
- [ ] Establish data residency, ownership, access, availability and support requirements before selecting a provider.
- [ ] Define production, staging, test and development environment separation.
- [ ] Define network segmentation, firewall rules, TLS termination and administrative access.
- [ ] Define compute, memory, storage, database, bandwidth and backup capacity from measured workloads.
- [ ] Define deployment automation, configuration management and secrets injection.
- [ ] Define patching, operating-system/database maintenance and vulnerability response.
- [ ] Define domain, DNS, certificate renewal and service ownership.
- [ ] Confirm budget, recurring costs, procurement approval and exit strategy.
- [ ] Do not introduce paid cloud/server subscriptions without explicit approval and a costed comparison.
- [ ] Google Drive is not an application database or live server; use it for backups/documents only if institutionally approved, encrypted and access-controlled.

## 14. Availability, performance and scalability
- [ ] Estimate normal and peak concurrent users by role, campus and academic calendar period.
- [ ] Identify critical peak periods such as admissions, fee deadlines, examinations and results publication.
- [ ] Set measurable response-time and availability targets with institutional owners.
- [ ] Define performance budgets for key workflows and reports.
- [ ] Plan database indexes, query review, caching and pagination based on measured needs.
- [ ] Load-test realistic synthetic datasets and concurrent workflows.
- [ ] Define capacity monitoring and scale-up triggers.
- [ ] Define graceful degradation when non-critical integrations or reports are unavailable.
- [ ] Avoid claiming capacity based only on a small local demo.

## 15. Backup, disaster recovery and business continuity
- [ ] Obtain institutional approval for backup frequency, retention, encryption and storage locations.
- [ ] Define recovery point objective (RPO) and recovery time objective (RTO) for each critical service.
- [ ] Define database, document, configuration and encryption-key backup scope.
- [ ] Keep backup credentials and encryption keys separate from application data and repository code.
- [ ] Define immutable/offline or otherwise protected backup copies where feasible.
- [ ] Document restore procedures, responsible operators and escalation contacts.
- [ ] Schedule isolated restore drills and record measured results.
- [ ] Define outage workarounds and later reconciliation for Finance, Registry and Examination.
- [ ] Do not claim recoverability until a restore has been tested successfully.

## 16. Observability, support and operations
- [ ] Define structured logs, metrics, traces and correlation identifiers.
- [ ] Exclude passwords, tokens, full payment credentials and unnecessary personal data from telemetry.
- [ ] Define monitoring for application, database, queues, storage, certificates and integrations.
- [ ] Define alert ownership, severity levels and escalation.
- [ ] Define helpdesk process, incident categories and support hours.
- [ ] Define change, release, maintenance and incident communication.
- [ ] Define operational runbooks and administrator training.
- [ ] Define vendor support and escalation responsibilities.
- [ ] Define service health reporting and periodic operational review.

## 17. Testing and quality engineering
- [ ] Define unit, integration, API, browser, database migration and end-to-end test strategy.
- [ ] Test role, department, campus and tenant isolation at API and database layers.
- [ ] Test financial arithmetic, reconciliation, rounding and duplicate prevention.
- [ ] Test marks moderation, publication, correction history and examination eligibility rules once approved.
- [ ] Test concurrency, race conditions, retries and partial failures.
- [ ] Test backup restoration, disaster recovery and deployment rollback.
- [ ] Test accessibility, mobile usability, language and browser compatibility.
- [ ] Use synthetic data with documented fixtures and deterministic test setup.
- [ ] Define CI quality gates, dependency/security scans and required approvals.
- [ ] Record test evidence and unresolved defects; do not equate passing CI with production acceptance.

## 18. Migration, release and change management
- [ ] Align technical design with the Data Migration & Legacy Records checklist.
- [ ] Define migration rehearsal, data validation, reconciliation and sign-off.
- [ ] Define staged rollout by module, campus or user group.
- [ ] Define feature flags and safe rollback for incomplete capabilities.
- [ ] Define downtime windows and stakeholder communication.
- [ ] Define training, user guides and support readiness.
- [ ] Define acceptance criteria for each release and accountable approver.
- [ ] Keep prototype, staging and production data and credentials strictly separated.
- [ ] Do not migrate or cut over live records without written approval and a tested rollback plan.

## 19. Architecture decision register
For each decision, record:
- [ ] Decision ID, title, status and date.
- [ ] Requirement/problem being addressed and supporting evidence.
- [ ] Options considered and trade-offs.
- [ ] Selected option and rationale, or explicit unresolved status.
- [ ] Security, privacy, cost, reliability and maintenance impact.
- [ ] Owner, approver and review date/trigger.
- [ ] Dependencies, risks and implementation consequences.

## 20. Production architecture acceptance gate
- [ ] Business requirements and process owners have signed off.
- [ ] Architecture decisions and system boundaries are documented.
- [ ] Data model, tenant/campus isolation and access-control design are reviewed.
- [ ] Security and privacy assessments are complete with critical findings resolved.
- [ ] Hosting, support, costs, contracts and data ownership are approved.
- [ ] Backup/restore and incident-response procedures are tested.
- [ ] Integration capabilities and provider approvals are evidenced.
- [ ] Performance, accessibility and recovery targets are tested.
- [ ] Migration, training, operational support and rollback are ready.
- [ ] Institutional management formally authorises production release.

## Implementation boundary
This checklist is for discovery and architecture planning. It does not select a framework, database, hosting provider, cloud subscription, deployment topology or production security design on NEMAHAI's behalf. Existing prototype code and earlier technical branches are not proof of a complete or approved production architecture. Do not deploy with real student/staff data or enable production integrations until the relevant requirements, controls, tests, costs and institutional approvals are complete. The repository remains a test prototype and is **NOT production-ready**.
