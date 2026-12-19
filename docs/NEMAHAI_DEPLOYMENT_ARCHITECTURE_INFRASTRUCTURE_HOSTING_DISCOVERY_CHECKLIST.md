# NEMAHAI Deployment Architecture, Infrastructure & Hosting Discovery Checklist

**Status:** Discovery checklist — pending NEMAHAI ICT, management and technical review.  
**Purpose:** Establish the operational, hosting, network, deployment, cost and support requirements for a future institution-wide College Management Information System (CMIS).  
**Important:** This is not an approved hosting design, infrastructure specification, vendor selection, cost quotation, deployment runbook or evidence of production readiness.

## How to use this checklist
Interview NEMAHAI management, ICT, campus representatives, process owners and any proposed hosting/provider contacts. Record current evidence, accountable owner, options, cost basis, dependencies, risks, decision status and review date. Mark unknowns as Pending. Do not select a vendor, purchase infrastructure, expose services publicly or transfer institutional data based only on this checklist. Use synthetic data during evaluation.

## 1. Business objectives and operating model
- Confirm whether the system is required during office hours only or continuously, including evenings, weekends and examination periods.
- Identify business-critical workflows and the impact of downtime for Registry, Finance, Academic, HR and other departments.
- Define service ownership between NEMAHAI, internal ICT, the software maintainer and hosting/provider parties.
- Confirm who approves architecture, hosting expenditure, production changes and emergency actions.
- Establish support hours, escalation contacts and decision authority for incidents.
- Distinguish prototype, development, test, staging, pilot and production environments and their permitted uses.

## 2. Campus topology and connectivity
- Confirm the number and physical location of campuses and departments served by each campus.
- Document ISP providers, connection types, bandwidth, reliability, latency and service-level commitments.
- Assess wired LAN, Wi-Fi coverage, network segmentation, firewall and secure remote administration.
- Identify weak-signal areas, power interruptions and connectivity constraints affecting staff workflows.
- Decide whether users access a central hosted service, a private network or an approved hybrid design.
- Define safe behaviour during network loss, including queued work, read-only access and duplicate-submission prevention.

## 3. User, device and workload profile
- Confirm current and projected student, staff, administrator and external-user counts.
- Estimate concurrent users by campus, department and peak periods using measured or institution-approved assumptions.
- Inventory supported desktops, laptops, tablets, phones, printers and shared devices.
- Identify browser versions, operating systems, screen sizes, memory constraints and accessibility needs.
- Estimate transaction volumes for attendance, marks, payments, searches, reports, uploads and notifications.
- Model expected growth in users, records, documents, audit events and reporting workloads.

## 4. Hosting model options
- Evaluate managed cloud hosting, virtual private servers, institution-owned infrastructure and approved hybrid options.
- Compare operational responsibility, availability, security controls, support, scalability and exit portability.
- Identify data residency, cross-border transfer, privacy and contractual questions for qualified review.
- Confirm whether NEMAHAI requires private network access, public internet access or both.
- Assess whether any on-premises component is genuinely required and who will maintain it.
- Record the reason for selecting or rejecting each option; do not assume a provider or architecture before discovery.

## 5. Provider and vendor due diligence
- Identify candidate providers only after requirements and procurement rules are known.
- Review provider security documentation, incident history, support model and service status transparency.
- Confirm physical and logical access controls, encryption, backup options and subcontractors.
- Review service-level terms, maintenance windows, support response and escalation commitments.
- Confirm data ownership, export formats, deletion at contract end and assistance with migration.
- Review contract, privacy, data-processing, breach-notification and cross-border terms with qualified advisers.
- Record vendor lock-in, provider outage and account suspension risks.

## 6. Application architecture and deployment topology
- Confirm frontend, backend/API, database, background jobs, file/object storage and integration components.
- Define trust boundaries, network zones, ingress/egress paths and administrative access routes.
- Decide whether components are deployed together or separately based on measured operational needs.
- Document service dependencies, ports, protocols, DNS names and certificate requirements.
- Ensure database and administrative interfaces are not exposed directly to the public internet.
- Document architecture diagrams, ownership, versioning and change approval.

## 7. Compute, memory and capacity sizing
- Size CPU, memory and storage from workload estimates and representative performance tests.
- Identify peak resource consumers such as reports, bulk imports, exports and background jobs.
- Define capacity headroom and thresholds for scaling or investigation.
- Distinguish temporary build/test resources from persistent production infrastructure.
- Verify compatibility with the selected operating system, database and runtime versions.
- Reassess sizing after pilot telemetry rather than treating estimates as guaranteed requirements.

## 8. Database and persistent storage
- Confirm database engine/version, supported extensions, storage performance and connection limits.
- Define persistent storage, volume encryption, filesystem permissions and capacity monitoring.
- Separate database data, backups, application logs and user-uploaded documents.
- Define database maintenance, patching, vacuum/index strategy and connection-pool management.
- Confirm high availability or replication needs from approved RTO/RPO and budget.
- Test restore and upgrade compatibility before changing production database versions.

## 9. File and document storage
- Inventory document categories, file sizes, formats, sensitivity and expected growth.
- Decide whether files belong in database storage, private object storage or another approved repository.
- Enforce private-by-default access, authorization checks, file type/size limits and malware scanning where appropriate.
- Use expiring authorized access links where supported; prohibit public buckets and unrestricted shared links.
- Define encryption, retention, versioning, legal hold, backup and deletion behaviour.
- Confirm document export and migration portability before selecting a storage provider.

## 10. Identity, administrative access and secrets
- Define administrator access paths, MFA requirements and least-privilege provider roles.
- Separate application users, database accounts, deployment identities and infrastructure administrators.
- Store secrets in an approved secret manager or protected environment configuration, never in Git or source code.
- Define secret generation, rotation, revocation, backup and emergency recovery responsibilities.
- Restrict SSH, remote desktop, control panels and database administration to approved paths.
- Audit privileged access and periodically review accounts, keys, tokens and permissions.

## 11. Network and perimeter security
- Define DNS, TLS certificates, reverse proxy, ingress rules and outbound network requirements.
- Restrict public ports and administrative access by source, identity and approved network controls.
- Configure secure headers, request size limits, timeouts and rate limits.
- Assess web application firewall or DDoS protection needs based on exposure and risk.
- Segment production from development/test networks and prevent test systems reaching production data.
- Test firewall and network changes in a controlled environment before deployment.

## 12. Environment separation and configuration
- Define separate development, CI, test, staging and production environments.
- Use distinct databases, storage locations, credentials, domains and encryption keys.
- Keep production secrets and real personal data out of local machines and CI logs.
- Manage environment configuration through reviewed, documented and access-controlled changes.
- Define safe synthetic fixtures and repeatable environment setup.
- Document configuration drift detection and recovery procedures.

## 13. CI/CD, source control and release deployment
- Confirm repository ownership, branch protection, code review and release tagging rules.
- Define automated build, test, dependency and migration checks before release.
- Use narrowly scoped deployment credentials with auditable access.
- Define artifact provenance, versioning, integrity checks and rollback-compatible releases.
- Require authorized approval for production deployment and database changes.
- Document deployment steps, expected duration, smoke tests and release evidence.

## 14. Database migrations and schema operations
- Define how migrations are versioned, reviewed, tested and applied.
- Test migrations on representative non-production copies and supported starting versions.
- Identify destructive or long-running changes and plan safe expand/contract transitions where needed.
- Require a verified backup or recovery point before consequential schema changes.
- Define locking, downtime, transaction and rollback limitations for each migration.
- Record migration owner, result, duration, validation and recovery action.

## 15. Availability, resilience and service continuity
- Agree service availability objectives based on business impact and budget.
- Identify single points of failure in hosting, DNS, network, database, storage and identity.
- Define health checks, restart policies, redundancy and failover requirements.
- Determine which workflows must remain available during provider or campus outages.
- Define degraded-mode behaviour and manual continuity procedures.
- Test recovery from representative component failures before relying on resilience claims.

## 16. Backup, restore and disaster recovery
- Obtain approved backup frequency, retention, RPO, RTO and recovery ownership.
- Define encrypted database, file and configuration backups with separate access controls.
- Protect encryption keys and recovery secrets through an approved independent process.
- Confirm offsite or geographically separate backup requirements and provider compatibility.
- Perform isolated restore drills and validate records, relationships, attachments and key financial totals.
- Test disaster scenarios including account loss, ransomware, provider outage and accidental deletion.
- Do not claim recoverability until restore evidence and measured recovery objectives are approved.

## 17. Monitoring, logging and alerting
- Define service, database, storage, network, security and application health indicators.
- Monitor availability, latency, error rates, resource use, failed jobs and backup outcomes.
- Define alert thresholds, severity, recipients, escalation and after-hours ownership.
- Centralize logs securely while minimizing personal and confidential data.
- Set retention, access, integrity and export controls for logs and monitoring data.
- Test alerts and incident handoffs; avoid relying on dashboards that nobody owns.

## 18. Security patching and vulnerability management
- Define responsibility and timelines for operating system, runtime, database and dependency updates.
- Track supported versions, end-of-life dates and critical security advisories.
- Test patches in staging and plan emergency patch procedures.
- Scan images, dependencies and infrastructure configuration using appropriate tools.
- Define vulnerability triage, remediation evidence, exceptions and risk acceptance.
- Review provider shared-responsibility boundaries so controls are not assumed to be handled by someone else.

## 19. Privacy, data residency and records governance
- Confirm controller/processor responsibilities and approved processing locations with qualified Tanzanian privacy/legal advice.
- Inventory personal, sensitive, financial, academic, HR and welfare data stored or transmitted.
- Document purposes, access, retention, deletion, legal holds and data-subject request processes.
- Assess cross-border hosting, support access, backups and subprocessors before approval.
- Define encryption and access controls for data at rest, in transit and in backups.
- Do not treat hosting selection or encryption alone as proof of legal compliance.

## 20. Integrations and external connectivity
- Inventory payment, NACTVET, messaging, email, identity and other external dependencies.
- Confirm whether each integration is approved, technically available, contractually permitted and budgeted.
- Define secure outbound access, API credentials, webhook verification and retry behaviour.
- Document provider rate limits, outages, sandbox access and support escalation.
- Ensure external service failures do not corrupt financial or academic records.
- Keep integrations disabled until authorized credentials, privacy review and end-to-end tests are complete.

## 21. Cost model and total cost of ownership
- Estimate one-time setup, recurring hosting, storage, bandwidth, backups, monitoring and support costs.
- Include domain/DNS, certificates, email/SMS, payment provider fees and external integrations where applicable.
- Separate fixed costs, usage-based costs, taxes, foreign exchange exposure and optional services.
- Estimate development, maintenance, security updates, incident response and staff training effort.
- Define spending limits, budget owner, billing alerts and approval for upgrades.
- Compare total cost over an agreed period, including migration and exit costs; do not compare only advertised monthly compute prices.

## 22. Low-cost and no-subscription constraints
- Confirm the institution's budget ceiling and whether it prefers capital expenditure or recurring operational expenditure.
- Identify any requirement to avoid paid cloud/server subscriptions and clarify whether this applies to the institution, developer or both.
- Evaluate free tiers only after reviewing limits, inactivity suspension, backup, support, privacy and production terms.
- Do not store production database backups or confidential institutional records in a personal consumer drive without written institutional approval and a security review.
- If Google Drive or another file service is considered, define encryption before upload, account ownership, MFA, access restrictions, retention and recovery.
- Document the point at which a free tier or personal account becomes unsafe or operationally unsuitable.

## 23. Domain, DNS and TLS lifecycle
- Identify domain owner, registrar account owner, renewal responsibility and recovery contacts.
- Define DNS zones, record management, change approval and domain transfer controls.
- Automate or document certificate issuance, renewal, expiry alerts and revocation.
- Enforce HTTPS and secure cookie settings for production.
- Protect registrar and DNS accounts with MFA and restricted permissions.
- Plan domain/provider exit without losing institutional ownership or service identity.

## 24. Deployment operations and maintenance
- Define routine deployment, maintenance windows, restart, scaling and database maintenance procedures.
- Identify who handles user support, system administration, provider tickets and emergency response.
- Establish maintenance calendar, patch windows, capacity reviews and certificate renewals.
- Maintain runbooks for common failures and escalation to specialist support.
- Document change approvals, release notes, maintenance notifications and audit evidence.
- Ensure knowledge and access are not dependent on one individual account.

## 25. Migration, portability and provider exit
- Define export formats for database records, documents, audit history and configuration.
- Test restoration or migration to an alternative environment using non-production data.
- Confirm ownership and retrieval rights for backups, source code, domains and encryption keys.
- Document contract termination, data return, verified deletion and transition assistance.
- Assess proprietary services, APIs and architecture choices that increase lock-in.
- Maintain a tested exit plan proportionate to provider and operational risk.

## 26. Pilot, production readiness and sign-off
For each environment and release record:
- Environment purpose, architecture version, hosting provider and region/location.
- Approved capacity, connectivity, security and privacy requirements.
- Service objectives, support owner, monitoring and escalation contacts.
- Backup/restore evidence, RPO/RTO results and disaster-recovery status.
- Cost estimate, budget owner, billing alerts and procurement approval.
- Deployment, migration, rollback and post-release verification evidence.
- Outstanding risks, exceptions, approvers and review dates.
- Final decision: Approved for pilot, Approved for production, Rejected or Conditional Approval with explicit conditions.

### Final boundary
This checklist does not authorize purchasing, deployment, public exposure, production data transfer or production operation. Hosting, data location, security, cost and service-level decisions require NEMAHAI approval and appropriate legal, privacy, procurement and technical review. Production readiness must be demonstrated through implemented controls, executed tests, successful recovery drills, operational ownership and formal institutional sign-off.
