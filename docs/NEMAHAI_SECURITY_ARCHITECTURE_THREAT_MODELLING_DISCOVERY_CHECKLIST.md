# NEMAHAI Security Architecture & Cybersecurity Threat Modelling Discovery Checklist

**Status:** Discovery checklist — pending institutional review and approval.  
**Purpose:** Identify security requirements, threats, controls, responsibilities and evidence for the proposed institution-wide College Management Information System (CMIS).  
**Important:** This document is not a security certification, penetration-test report, approved security policy or production deployment authorization.

## How to use this checklist
For each item, record the current practice, evidence, owner, risk, decision, target date and approval status. Mark items **Unknown** rather than guessing. Do not collect live credentials, secrets, student records or sensitive incident details in this checklist. Use synthetic examples during design and testing.

## 1. Security governance and accountability
- Who is the institutional information-security owner and who approves security risk?
- Who owns security for each campus, department, application, database, network and vendor?
- Define responsibilities for Owner, System Admin, HOD, Staff, ICT support, developers and external providers.
- Who can accept residual risk, approve exceptions and authorize emergency access?
- What policies, standards, contractual obligations and applicable Tanzanian requirements must be confirmed by the institution and qualified advisers?
- Define review frequency, evidence retention and escalation routes.

## 2. Asset inventory and system boundaries
- Inventory web/mobile clients, APIs, databases, identity services, endpoints, network equipment, backups, source repositories and integrations.
- Identify system owners, environment, location, data handled, criticality and dependencies.
- Separate development, test, staging and production environments.
- Identify shadow IT, shared devices, unmanaged endpoints and unsupported software.
- Record trust boundaries between campuses, departments, users, vendors and external services.

## 3. Threat modelling method and data flows
- Select and document a repeatable threat-modelling method (for example STRIDE, attack trees or misuse cases).
- Draw context, container, component and data-flow diagrams with trust boundaries.
- Model threats for authentication, authorization, student records, finance, results, HR, welfare, documents, reporting, backups and integrations.
- Include malicious insiders, compromised accounts, accidental disclosure, lost devices, ransomware, service disruption and vendor compromise.
- Record threat, affected asset, attack path, likelihood, impact, existing controls, treatment, owner and residual risk.
- Revisit models after material scope, architecture, provider or workflow changes.

## 4. Data classification, privacy and retention
- Classify public, internal, confidential and highly sensitive data with examples approved by NEMAHAI.
- Identify sensitive student identity, academic, financial, HR, disciplinary, counselling/welfare and safeguarding records.
- Define collection purpose, minimum necessary fields, authorized access, retention, archival and secure disposal.
- Determine which data may appear in logs, exports, notifications, analytics, support tickets and test fixtures.
- Define rules for data subject requests, corrections, disclosure and incident handling with institutional/legal review.
- Prohibit real personal data in public demos, unapproved AI tools, personal devices and unapproved test environments.

## 5. Identity lifecycle and authentication
- Define identity proofing and account creation for Owner, Admin, HOD, Staff, students and other approved user groups.
- Confirm unique accounts; prohibit shared accounts except documented, controlled service identities.
- Define password length, blocklist, secure hashing, reset, recovery, lockout/rate limiting and credential-stuffing controls.
- Define MFA requirements, enrollment, recovery-code custody, device changes and privileged-account step-up authentication.
- Define joiner, mover, leaver, suspension, reactivation and emergency access workflows.
- Confirm session expiry, rotation, revocation, concurrent-session policy and protection on shared devices.

## 6. Authorization, least privilege and separation of duties
- Validate the Owner → Admin → HOD → Staff delegation boundaries and department assignment rules.
- Define permissions by role, institution, campus, department, record ownership and workflow state where necessary.
- Enforce authorization on the server for every request; hiding a UI control is not authorization.
- Prevent privilege escalation, self-approval, unauthorized role changes and cross-department access.
- Define separation of duties for payment entry/review, expenses, marks entry/moderation/publication, procurement and sensitive HR actions.
- Define periodic access recertification and emergency privilege expiry.

## 7. Institution, campus and department isolation
- Confirm tenant and campus data ownership rules, including users assigned to multiple campuses if permitted.
- Test direct-object-reference and broken-object-level-authorization (BOLA/IDOR) attacks on every object endpoint.
- Enforce institution/campus/department scope in database queries, writes, exports, background jobs and file access.
- Prevent identifiers, filters, pagination, reports or guessed URLs from bypassing scope.
- Test cross-tenant references and foreign-key integrity at the database layer.
- Define and independently review any approved cross-campus or central-office access.

## 8. Web application and API security
- Map relevant OWASP Top 10 Web Application and OWASP API Security Top 10 risks to controls and tests.
- Review broken object/function-level authorization, authentication failures, unrestricted resource consumption, SSRF, security misconfiguration and unsafe API consumption.
- Define API authentication, authorization, validation, rate limits, pagination limits, versioning and error behavior.
- Prevent mass assignment, excessive data exposure, parameter tampering and insecure direct object references.
- Ensure sensitive operations are protected against replay, race conditions and unauthorized automation.
- Maintain an endpoint inventory with permission and data-classification requirements.

## 9. Input validation, injection and document handling
- Define server-side allowlist validation, type/length/range constraints and canonicalization.
- Prevent SQL/NoSQL/OS/LDAP injection, unsafe deserialization, template injection and command execution.
- Define safe CSV import/export, spreadsheet formula-injection protection and data validation.
- For uploads, define permitted types, size limits, content inspection, malware scanning, storage isolation and download authorization.
- Prevent path traversal, unsafe filenames, active content execution and public exposure of private documents.
- Store files outside executable web roots and use short-lived authorized access links where appropriate.

## 10. Browser security and transport
- Require HTTPS/TLS for all production traffic and secure service-to-service communication.
- Define secure cookie attributes, session protections, CSRF defenses, CORS allowlists and origin validation.
- Prevent stored/reflected/DOM XSS, clickjacking, open redirects and unsafe content rendering.
- Define Content Security Policy and security headers appropriate to the deployed architecture.
- Ensure sensitive data is not placed in URLs, browser storage, referrers or client-side logs.
- Test logout, session timeout, browser back-cache and shared-device behavior.

## 11. Financial integrity and fraud prevention
- Map threats to payment capture, reconciliation, receipts, fee changes, refunds, waivers, expenses, supplier payments and financial exports.
- Define maker-checker approvals, conflict-of-interest controls, transaction references, duplicate detection and immutable event history.
- Prevent unauthorized alteration/deletion of verified payments, balances, approval evidence and audit records.
- Define reconciliation against authoritative bank/mobile-money/provider evidence; never treat a user-entered status as provider verification.
- Require controlled reversal/correction entries rather than overwriting financial history.
- Define alerts, review evidence, exception handling and independent audit access.

## 12. Academic and examination integrity
- Map threats to attendance, marks entry, moderation, approval, result publication, eligibility, progression and transcript generation.
- Define who may enter, review, approve, publish and correct results; prohibit unauthorized self-approval.
- Preserve before/after values, actor, timestamp, reason and approval for every correction.
- Prevent unpublished results from appearing in student portals, exports, notifications or APIs.
- Define controls for bulk imports, lecturer accounts, exam permits and exceptional overrides.
- Keep NACTVET certificate issuance/validation distinct from the college's internal clearance and tracking.

## 13. Audit logging and evidence integrity
- Define security, authentication, authorization, finance, academic, HR, configuration and administrative events to record.
- Record actor, institution/campus scope, action, target, timestamp, outcome, reason and correlation identifier as appropriate.
- Prevent ordinary users and application administrators from silently altering or deleting audit history.
- Define protected log storage, access separation, integrity monitoring, retention and export controls.
- Avoid logging passwords, tokens, MFA secrets, full payment credentials or unnecessary sensitive personal data.
- Define time synchronization, clock drift monitoring and evidence preservation for investigations.

## 14. Cryptography, secrets and key management
- Inventory encryption needs for transport, databases, files, backups, tokens and sensitive configuration.
- Define approved algorithms, key generation, storage, access, rotation, revocation and recovery.
- Keep secrets out of source control, client bundles, logs, tickets, screenshots and ordinary backups.
- Separate production secrets from development/test and restrict access by role and environment.
- Define encryption-key backup and recovery procedures; loss of a key must be treated as a data-availability risk.
- Review cryptographic design with qualified security expertise before production.

## 15. Database, backup and recovery security
- Define least-privilege database accounts, network restrictions, patching, encryption and privileged access monitoring.
- Separate application, migration, reporting, backup and restore identities.
- Encrypt backups before off-site transfer; restrict sharing and retain integrity checks.
- Define backup frequency, retention, recovery point objective (RPO), recovery time objective (RTO) and accountable owners with NEMAHAI.
- Conduct isolated restore drills, validate data integrity and document outcomes.
- Protect backup credentials and encryption keys separately; test ransomware and accidental deletion scenarios.

## 16. Hosting, network and infrastructure hardening
- Assess hosting models only after institutional constraints, data residency, support, cost and ownership are confirmed.
- Define network segmentation, firewall rules, administrative access, remote support and secure campus connectivity.
- Harden operating systems, containers, reverse proxies, databases and deployment pipelines.
- Define patch/vulnerability remediation timelines by severity and exposure.
- Prohibit default credentials, unnecessary services, public database access and unmanaged production consoles.
- Record physical security, power, connectivity and environmental dependencies for any on-premises components.

## 17. Software supply chain and secure development
- Define secure coding standards, peer review, protected branches, release approvals and developer access boundaries.
- Scan dependencies, containers and build artifacts; maintain an inventory/SBOM where appropriate.
- Define dependency pinning, update review, vulnerability triage and end-of-life handling.
- Protect CI/CD credentials, signing keys, build runners and release artifacts.
- Separate test data from production data and ensure secrets are not embedded in builds.
- Define security requirements and acceptance criteria in design, implementation and change management.

## 18. Third-party services, integrations and webhooks
- Inventory payment, NACTVET, SMS/email, identity, accounting/payroll, hosting and support providers.
- Verify provider identity, contractual role, data use, security evidence, breach notification and subcontractors.
- Authenticate and authorize API integrations; validate webhook signatures, timestamps, replay protection and idempotency.
- Minimize transferred data and document purpose, retention, location and access.
- Define credential rotation, provider outage behavior, fallback and termination/revocation procedures.
- No live credentials or personal-data exchange until NEMAHAI and the relevant provider formally approve.

## 19. Monitoring, detection and alerting
- Define security events, log sources, monitoring ownership, alert severity and response hours.
- Detect repeated login failures, MFA changes, privilege changes, unusual exports, cross-tenant access attempts and suspicious financial actions.
- Define alert routing, escalation, suppression, evidence preservation and false-positive review.
- Monitor service health, database capacity, backup completion, certificate expiry and dependency vulnerabilities.
- Protect monitoring dashboards and alerts from unauthorized access or tampering.
- Test alerts using controlled synthetic scenarios.

## 20. Incident response and breach management
- Name incident commander, technical responders, institutional decision-makers and external contacts.
- Define severity levels, triage, containment, eradication, recovery and post-incident review.
- Cover compromised accounts, data exposure, ransomware, lost devices, payment fraud, result tampering and provider compromise.
- Define evidence handling, chain of custody, time records and communication approval.
- Confirm applicable notification obligations and timelines with qualified Tanzanian legal/regulatory advisers; do not assume them.
- Run tabletop exercises and record corrective actions.

## 21. Security testing and assurance
- Define threat-based test plans for authentication, authorization, tenant isolation, financial integrity and academic integrity.
- Include SAST, dependency/container scanning, DAST, API tests, fuzzing and manual penetration testing as appropriate.
- Test negative cases, privilege boundaries, concurrency, replay, rate limiting, file uploads and export leakage.
- Require independent testing before handling real institutional data or production launch.
- Track findings by severity, owner, due date, remediation evidence and retest result.
- Define release-blocking vulnerabilities and documented risk-acceptance authority.

## 22. Security operations, training and support
- Define staff security awareness for phishing, passwords, MFA, privacy, shared devices and incident reporting.
- Define secure onboarding/offboarding for developers, vendors and support personnel.
- Ensure support staff use approved, time-limited access and synthetic or masked data wherever possible.
- Define maintenance windows, emergency changes, patch approvals and rollback.
- Establish security contact channels and periodic policy/training review.
- Measure completion and test understanding rather than relying only on attendance.

## 23. Risk register, decisions and approval gates
- Maintain a prioritized risk register linked to assets, data flows, threats, controls and test evidence.
- Record unresolved assumptions, control gaps, compensating controls, owners and target dates.
- Obtain explicit approval for residual high risks, exceptions, cross-campus access and external data transfers.
- Confirm security acceptance criteria for prototype, pilot, production launch and later releases.
- Require sign-off from institutional leadership, ICT/security owner, relevant department owners and qualified advisers.
- Reassess after incidents, major releases, new integrations, hosting changes or material institutional changes.

## 24. Evidence and sign-off record
For each decision capture:
- Checklist item and requirement identifier.
- Current practice and supporting evidence (without secrets or unnecessary personal data).
- Decision: Approved / Rejected / Deferred / Unknown.
- Responsible owner and approver.
- Risk rating, mitigation, due date and verification evidence.
- Date and version of approval.

### Final boundary
Completing this checklist does not itself make the prototype secure or production-ready. No production deployment, live personal-data migration, external integration, security certification or penetration test is claimed by this document. All controls must be designed, implemented, independently tested and formally accepted before production use.
