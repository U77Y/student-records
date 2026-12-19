# NEMAHAI Software Testing, Quality Assurance & Release Acceptance Discovery Checklist

**Status:** Discovery checklist — pending institutional and technical review.  
**Purpose:** Define how the proposed institution-wide College Management Information System (CMIS) will be verified, accepted, released, monitored and safely rolled back.  
**Important:** This document is a planning checklist, not evidence that tests have been executed, requirements accepted, or the system is production-ready.

## How to use this checklist
Interview process owners, ICT, developers and representative users. For each item record the requirement ID, risk, test method, test data, expected result, evidence location, responsible tester, approver, status and date. Mark unknowns as Pending; do not invent acceptance thresholds or treat a passing demo as institutional approval. Use synthetic or properly anonymized test data. Never copy live student, staff, financial, identity or welfare records into public issue trackers or test logs.

## 1. QA governance and responsibilities
- Identify who owns quality assurance, test planning, execution, defect triage and release approval.
- Separate developer, tester, business approver and production-release responsibilities where practical.
- Define HOD, Registry, Finance, HR, ICT and management participation in review and acceptance.
- Agree how requirements, risks, test cases, evidence and approvals are versioned.
- Define independence requirements for high-risk financial, academic and access-control workflows.
- Record exceptions, residual risks, waivers, approvers and expiry/review dates.

## 2. Requirements traceability and test coverage
- Give each approved requirement a stable identifier and measurable expected outcome.
- Link requirements to workflows, roles, API endpoints, database constraints and test cases.
- Map each requirement to positive, negative, boundary and authorization tests as appropriate.
- Identify untestable, ambiguous, conflicting or unapproved requirements before implementation.
- Track coverage by department, campus, user role, data sensitivity and risk.
- Prevent a checklist item or prototype screen from being mistaken for an implemented feature.

## 3. Risk-based test strategy and test levels
- Define risk classification using impact, likelihood, exposure and detectability.
- Set test levels: unit, component, integration, API/contract, system, end-to-end and acceptance.
- Decide which tests are automated, manual, exploratory or independently reviewed.
- Prioritize tenant isolation, permissions, financial records, marks/results, identity, audit and privacy.
- Define entry/exit criteria and required evidence for each test level.
- Agree when a risk requires specialist security, privacy, accessibility or performance testing.

## 4. Unit, component and static-quality checks
- Define unit-test expectations for validation, calculations, state transitions and permission helpers.
- Test boundary values, invalid input, null/empty values, rounding and date/time handling.
- Require linting, formatting, type checking and static analysis appropriate to the stack.
- Define minimum coverage expectations only after the team assesses meaningful coverage; line coverage alone is insufficient.
- Ensure tests are deterministic, isolated and do not depend on production services or personal data.
- Record dependency, license and known-vulnerability checks.

## 5. API, integration and contract testing
- Test authentication, authorization, tenant/campus scoping, validation and consistent error responses.
- Verify pagination, sorting, filtering, idempotency, duplicate submissions and transaction rollback.
- Test API schemas, version compatibility, rate limits, timeouts and safe retry behaviour.
- Use provider sandboxes or mocks for payment, messaging and other external services until approved.
- Verify webhook signatures, replay protection, event ordering and duplicate-event handling where applicable.
- Confirm no integration is described as live or verified unless a real authorized end-to-end test has succeeded.

## 6. User interface and end-to-end workflow tests
- Test complete user journeys from login through submission, review, approval, rejection and audit history.
- Cover desktop and mobile layouts, supported browsers, slow connections and interrupted sessions.
- Verify loading, empty, success, validation, permission-denied and service-error states.
- Ensure forms preserve safe user input after recoverable errors without duplicating transactions.
- Check navigation, labels, keyboard use, focus order and clear confirmation for consequential actions.
- Test English and Kiswahili interface content for consistency and correct meaning.

## 7. Identity, roles and authorization tests
- Verify Owner, Admin, HOD and Staff creation and approval rules against the approved hierarchy.
- Confirm users cannot grant themselves roles, permissions, departments or campus access.
- Test least privilege, denied-by-default behaviour and server-side authorization on every protected action.
- Verify HOD requests are limited to the HOD's assigned department and Admin approval rules.
- Test suspension, reactivation, password reset, forced password change, MFA and session revocation.
- Confirm UI hiding is never the only protection for a restricted operation.

## 8. Institution, campus and department isolation
- Create synthetic fixtures for multiple institutions, campuses, departments and user roles.
- Test cross-institution and cross-campus reads, writes, exports, searches and object-ID guessing.
- Verify background jobs, reports, file references, audit records and integrations preserve tenant scope.
- Test composite database constraints and transaction-level isolation where applicable.
- Confirm unauthorized cross-scope access is denied and safely logged without leaking record contents.
- Review isolation tests whenever schema, API, reporting or permission logic changes.

## 9. Finance and payment workflow integrity
- Test payment submission, pending/verified/rejected transitions, reviewer authorization and rejection reasons.
- Verify a user cannot approve their own payment where separation of duties is required.
- Test duplicate transaction references, amount precision, currency, dates and invalid evidence links.
- Confirm only institution-approved verified transactions contribute to financial totals.
- Reconcile synthetic payment registers, summaries, exports and reports against independently calculated expected values.
- Test concurrent reviews, retries, reversals/corrections and immutable event history once rules are approved.
- Do not assume bank/mobile-money reconciliation or automatic payment verification exists until implemented and tested.

## 10. Academic and examination integrity
- Test mark entry, validation, moderation, approval, publication and authorized correction workflows.
- Verify draft/unpublished results cannot be exposed to unauthorized students or staff.
- Test result version history, correction reasons, approver identity and audit evidence.
- Validate examination eligibility against institution-approved rules and authoritative data.
- Test progression, transcripts and exports against approved grading and calculation rules.
- Verify certificate tracking clearly distinguishes college clearance and requests from NACTVET's official certificate issuance/verification.

## 11. HR, procurement, stores, library and welfare workflows
- Test department-specific access and confidentiality for HR contracts, qualifications and staff records.
- Test procurement approvals, goods receipt, stock movements, expiry and asset history against approved rules.
- Test library circulation, overdue handling, reservations and borrower privacy after policy confirmation.
- Test welfare case access, referrals and safeguarding controls with synthetic records only.
- Verify sensitive data is excluded from ordinary dashboards, notifications, exports and logs unless explicitly authorized.
- Confirm no unapproved automated decision, diagnosis or risk score is used for welfare or HR decisions.

## 12. Data validation, migration and reconciliation testing
- Test imports against approved schemas, required fields, formats, duplicate rules and rejected-row reporting.
- Verify migration mapping, source provenance, record counts, relationships and attachment integrity.
- Reconcile totals and samples with authorized source owners and documented acceptance tolerances.
- Test malformed files, oversized uploads, encoding, formula injection and malicious content handling.
- Run rehearsals on synthetic or approved masked copies before any production migration.
- Define rollback, quarantine and correction procedures for failed or partially completed imports.

## 13. Security and privacy verification
- Test common web/API risks including injection, broken access control, CSRF, XSS, SSRF and unsafe file handling as applicable.
- Verify session expiry, cookie flags, MFA recovery, rate limiting, secret handling and encryption configuration.
- Test audit completeness, tamper resistance, access to logs and protection against sensitive-data leakage.
- Verify notices, purpose limitation, retention, deletion/holds, rights workflows and disclosure controls against approved policy.
- Perform threat-led testing for payment fraud, result tampering, account takeover and privilege escalation.
- Require qualified security/privacy review for high-risk findings; do not claim compliance from automated scans alone.

## 14. Accessibility, usability and localization
- Agree accessibility target and applicable standard with the institution before acceptance.
- Test keyboard-only operation, visible focus, semantic labels, contrast, zoom and screen-reader compatibility.
- Test readability, error messages and workflow clarity with representative staff and students.
- Verify Kiswahili and English terminology, dates, currency and number formatting.
- Include users with different devices, connectivity conditions and accessibility needs.
- Record usability findings and prioritize barriers that prevent completion of essential tasks.

## 15. Performance, capacity and resilience
- Confirm expected concurrent users, transaction volumes, campuses, data growth and peak periods with NEMAHAI.
- Define measurable response-time, throughput and resource targets before performance acceptance.
- Test realistic workloads for login, search, dashboards, imports, exports and reports.
- Test slow networks, service dependency failures, database contention and resource exhaustion.
- Verify graceful degradation, safe retries, timeouts and recovery without duplicate financial or academic actions.
- Document test environment differences from the intended hosting environment.

## 16. Backup, restore and disaster-recovery tests
- Verify scheduled backup execution, encryption, checksums, access controls and retention policy.
- Perform isolated restore drills and validate database integrity, application compatibility and key totals.
- Test recovery of required encryption keys and secrets through an approved independent process.
- Measure actual recovery time and data-loss window against institution-approved RTO/RPO.
- Test backup failure alerts, corrupted backup detection and restore operator access.
- Do not label backups recoverable until a successful restore drill has been evidenced.

## 17. Browser, device and compatibility matrix
- Identify supported desktop/mobile operating systems, browsers and minimum versions.
- Test common screen sizes, touch interactions, printing and document export.
- Confirm behaviour on low-memory devices and constrained network connections.
- Test date/time, locale, encoding and file download compatibility.
- Record unsupported environments and communicate them before user acceptance.
- Re-test critical workflows after browser or dependency upgrades.

## 18. Test data governance and environment separation
- Define synthetic, anonymized and approved test-data sources and owners.
- Prohibit production credentials and unnecessary personal data in development, staging and CI.
- Separate development, test, staging and production credentials, databases and storage.
- Define secure test-data reset, retention and disposal procedures.
- Ensure screenshots, logs, fixtures and bug reports do not expose sensitive information.
- Restrict access to test environments and review access periodically.

## 19. CI/CD and automated release gates
- Define required checks for pull requests, protected branches and release candidates.
- Run relevant unit, integration, migration, browser, security and build checks in CI.
- Ensure CI uses isolated databases and synthetic fixtures and never production secrets/data.
- Require migrations to be tested from supported starting states and fail safely on invalid preconditions.
- Define handling of flaky tests, skipped tests, known failures and emergency exceptions.
- Keep deployment credentials protected and require authorized approval for production deployment.

## 20. Defect reporting, triage and retesting
- Use a standard defect record: summary, environment, steps, expected/actual result, severity, evidence and owner.
- Define severity/priority levels with examples and response expectations.
- Triage security, privacy, financial and academic-integrity defects urgently.
- Track status, root cause, affected versions, fix commit and regression tests.
- Require independent retesting for critical/high-risk fixes where practical.
- Define when a defect is fixed, deferred, accepted as residual risk or reopened.

## 21. User acceptance testing (UAT)
- Name authorized business representatives for each department and campus.
- Prepare scenario-based scripts from approved real workflows using synthetic or approved masked data.
- Agree prerequisites, expected outcomes, evidence, defect handling and retest procedure.
- Include exceptional, rejected, corrected and interrupted workflows, not only happy paths.
- Record each scenario as Pass, Fail, Blocked or Not Tested with evidence and responsible tester.
- Obtain explicit sign-off from the accountable institutional owner; developer demonstration is not UAT approval.

## 22. Release candidate and acceptance criteria
- Define release scope, version, change summary, known limitations and supported environments.
- Require traceability for all in-scope requirements and documented results for mandatory tests.
- Set institution-approved thresholds for critical defects, performance, security and operational readiness.
- Confirm migration, backup/restore, monitoring, support, training and rollback plans.
- Require no unresolved release-blocking security, privacy, finance or academic-integrity defects.
- Record risk acceptance explicitly; silence or an empty test report is not approval.

## 23. Deployment, rollback and post-release verification
- Define authorized release operator, approval window, communication and change record.
- Rehearse deployment and rollback in a representative non-production environment.
- Verify database migration compatibility and backup point before consequential changes.
- Define rollback triggers, decision authority, data reconciliation and user communication.
- Run post-deployment smoke tests for login, permissions, core workflows, reports and audit events.
- Monitor errors, performance, security alerts and user feedback after release.

## 24. Monitoring, support and continuous quality
- Define service health indicators, alert owners, escalation routes and support hours.
- Monitor application errors, failed logins, suspicious access, job failures and integration health.
- Protect monitoring data from exposing passwords, tokens, identity numbers or sensitive records.
- Review incidents, defects, user feedback and recurring operational failures.
- Schedule regression testing after policy, schema, integration, browser or infrastructure changes.
- Maintain a quality improvement backlog and periodic review with institutional owners.

## 25. Training, operational handover and documentation
- Define role-based training for Owner, Admin, HOD, Staff, ICT and support personnel.
- Prepare user guides, administrator procedures, troubleshooting and escalation instructions.
- Verify staff can complete critical workflows without developer intervention.
- Handover architecture, configuration, deployment, backup/restore and incident documentation.
- Record system limitations, vendor dependencies, support ownership and maintenance responsibilities.
- Obtain confirmation that operational owners understand their duties before pilot or production.

## 26. Approval register and final release sign-off
For each release decision record:
- Release/version, environment, scope and change summary.
- Requirement and test-case coverage, execution status and evidence references.
- Open defects, severity, accepted risks, waivers and expiry dates.
- Security/privacy review and migration/backup/restore evidence.
- UAT results and named departmental/campus approvers.
- Deployment owner, rollback authority, support owner and monitoring plan.
- Final decision: Approved, Rejected, or Conditional Approval with explicit conditions and review date.

### Final boundary
This checklist does not demonstrate that the CMIS has been tested, accepted, secured or approved for production. No production release, live-data migration or external integration should proceed solely because this checklist is complete. NEMAHAI must approve requirements, acceptance thresholds, responsible owners, operational controls and release authorization; critical tests must be executed and evidenced in an appropriately controlled environment.
