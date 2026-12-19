# NEMAHAI System Operations, Maintenance, Support & Incident Management Discovery Checklist

**Status:** Discovery checklist — pending NEMAHAI management, ICT and departmental review.  
**Purpose:** Define the people, processes, controls and evidence required to operate, support and maintain a future institution-wide College Management Information System (CMIS).  
**Important:** This checklist is not an approved operating model, support contract, incident-response plan, maintenance schedule or evidence of production readiness.

## How to use this checklist
Interview management, ICT, department heads, campus representatives, system maintainers and relevant service providers. For each item record the current process, evidence, accountable owner, proposed decision, dependencies, risks, cost, approval status and review date. Mark unknowns as Pending. Do not assume that a person, vendor, support window, response target or operational policy has been approved. Use synthetic data during exercises.

## 1. Operational governance and accountability
- Identify the institutional service owner and executive sponsor for the CMIS.
- Define responsibilities across NEMAHAI management, ICT, departments, software maintainers and hosting providers.
- Establish who may approve operational policies, access changes, maintenance windows and emergency actions.
- Define separation of duties for administration, security oversight, finance operations and technical maintenance.
- Record decision authority, deputies, escalation contacts and approval evidence.
- Confirm the governance forum and review frequency for operational risks and service performance.

## 2. Service catalogue and criticality
- List each service and module expected to be operated, including Registry, Admissions, Finance, Academic, Examinations, HR, Procurement, Stores, Library, Welfare, reporting and portals.
- Identify service dependencies such as identity, database, file storage, network, messaging and external integrations.
- Classify business criticality with department owners and document the impact of disruption.
- Identify periods of heightened criticality, including admissions, fee deadlines, examinations and results publication.
- Define which functions may be temporarily unavailable and which require an approved workaround.
- Record service owner, technical owner, user groups and support route for each service.

## 3. Service hours and service objectives
- Confirm required operating hours by campus, department and user group.
- Establish whether evening, weekend, holiday or examination-period support is required.
- Agree measurable availability, response, restoration and communication objectives only after impact analysis.
- Distinguish service availability targets from support response targets and resolution estimates.
- Define maintenance windows, planned downtime notice periods and exception approval.
- Obtain formal institutional approval for service objectives; do not invent SLAs.

## 4. Support channels and request intake
- Identify approved support channels, such as a service desk, institutional email or telephone.
- Define how users report incidents, access requests, service requests and general questions.
- Capture minimum ticket information without requesting passwords, OTPs or unnecessary sensitive data.
- Assign a unique ticket/reference number and provide a way to track status.
- Define acknowledgement, ownership, updates, closure and reopening procedures.
- Decide how requests received through informal channels are recorded in the official support process.

## 5. Ticket classification and prioritisation
- Define categories for incidents, service requests, access, data correction, defects, security concerns and change requests.
- Establish impact and urgency criteria with departmental representatives.
- Define priority levels and examples relevant to a multi-campus college.
- Identify who may assign, change or override priority and require a reason for overrides.
- Separate a single-user issue from a campus-wide or institution-wide outage.
- Review classification consistency and ageing tickets regularly.

## 6. Triage, diagnosis and resolution
- Define first-line checks and information that support staff may safely collect.
- Establish escalation from first-line support to application, database, infrastructure or provider specialists.
- Require reproducible steps, timestamps, affected module, error reference and impact description where available.
- Define safe diagnostic access and prohibit sharing credentials or copying confidential records into tickets.
- Record diagnosis, workaround, resolution, validation and user confirmation.
- Distinguish a workaround from a permanent corrective fix and link recurring incidents to problem management.

## 7. Escalation and duty coverage
- Identify primary and backup contacts for operational, application, database, infrastructure and security issues.
- Define escalation thresholds based on impact, duration, data integrity and security exposure.
- Confirm who may be contacted outside normal working hours and under what authority.
- Establish handover requirements when an incident crosses shifts, teams or providers.
- Maintain and periodically verify contact details through an approved secure directory.
- Do not publish private staff contact information in public repositories or user-facing documentation.

## 8. Incident command and coordination
- Define when an incident is declared and who may act as incident lead.
- Establish roles for technical investigation, business impact assessment, communications and decision logging.
- Provide a shared incident record with timeline, actions, owners, decisions and current status.
- Define coordination across campuses and departments during widespread disruption.
- Establish criteria for invoking senior management, legal/privacy advisers or external providers.
- Record authority for containment, service suspension, failover and restoration decisions.

## 9. Security incident and personal-data breach handling
- Align operational procedures with the security threat model and privacy/data-protection review.
- Define reporting routes for suspected account compromise, unauthorised access, malware, data exposure and lost devices.
- Preserve relevant logs and evidence with restricted access and documented handling.
- Require prompt containment decisions that preserve evidence and avoid unnecessary destruction.
- Define who assesses personal-data impact and obtains qualified Tanzanian legal/privacy advice on applicable notification duties and timelines.
- Keep security incident records separate from routine support tickets where confidentiality requires it.
- Do not claim regulatory compliance or a completed breach-response capability until reviewed and tested.

## 10. User account and access operations
- Define joiner, mover and leaver processes for students, staff, contractors and administrators.
- Require authorised requests and approval before granting, changing or revoking access.
- Verify department, campus, role and least-privilege requirements before changes.
- Define urgent suspension, lost-device response, credential reset and account recovery procedures.
- Review privileged accounts and dormant accounts at an approved interval.
- Record who requested, approved and executed each access change; never ask support staff to disclose passwords or MFA recovery codes.

## 11. Routine application administration
- List routine tasks such as academic-period setup, campus configuration, user support and approved reference-data maintenance.
- Identify which tasks are delegated to Registry, Finance, Academic, HR or ICT.
- Define approval and dual-control requirements for high-impact changes.
- Establish safe procedures for correcting records while preserving original values, reason, actor and timestamp.
- Prohibit direct database edits as a routine workaround; exceptional corrections require documented authorisation and audit evidence.
- Maintain a task calendar and named backup operators.

## 12. Monitoring, alerting and event response
- Identify application, database, infrastructure, network, storage, backup and integration signals that require monitoring.
- Define alert ownership, severity, acknowledgement and escalation.
- Establish thresholds through workload baselining rather than arbitrary assumptions.
- Monitor failed jobs, queue backlogs, storage exhaustion, certificate expiry and repeated authentication failures where appropriate.
- Avoid placing passwords, tokens or sensitive personal data in alerts.
- Test alert delivery and document how false positives and missed alerts are reviewed.

## 13. Logging, audit and evidence management
- Define which operational, security, access, administrative and business events must be recorded.
- Establish approved log access, retention, integrity protection and time synchronisation.
- Restrict access to audit records and record privileged access to them.
- Ensure logs support investigation without unnecessarily duplicating sensitive student, welfare, HR or financial data.
- Define evidence export, preservation and authorised disclosure procedures.
- Align retention periods with approved institutional policy and qualified legal/privacy review.

## 14. Capacity and performance operations
- Identify baseline and peak workloads by campus, user group and academic calendar.
- Monitor database connections, query performance, CPU, memory, storage, network and file growth.
- Define capacity review triggers and the approval process for scaling.
- Investigate performance degradation using measurable evidence and reproducible tests.
- Forecast growth in student records, documents, results, audit history and concurrent users.
- Record cost and operational consequences before adopting additional infrastructure.

## 15. Preventive maintenance and patching
- Inventory application dependencies, operating systems, database versions and third-party components.
- Define how security advisories and end-of-life notices are monitored.
- Establish patch testing, approval, maintenance windows, backup checks and rollback criteria.
- Prioritise critical vulnerabilities using documented risk assessment.
- Record patch versions, dates, operators, test evidence and exceptions.
- Do not apply untested changes directly to production except through a formally approved emergency process.

## 16. Change and configuration management
- Define change types: standard, normal, emergency and configuration-only.
- Require a change record describing reason, scope, risk, dependencies, owner and rollback plan.
- Identify required technical and business approvals.
- Maintain version-controlled configuration and prohibit secrets in source control.
- Separate development, test, staging and production configuration and data.
- Review emergency changes after implementation and retain the approval and evidence trail.

## 17. Release and deployment coordination
- Define release ownership, release calendar and stakeholder notification responsibilities.
- Require traceability from approved requirements to code changes, tests and release notes.
- Define pre-release checks, database migration controls and compatibility checks.
- Confirm backup status and rollback feasibility before high-risk releases.
- Conduct post-deployment smoke checks with relevant business owners.
- Record release outcome, defects, rollback decision and acceptance evidence.

## 18. Backup operations and restore verification
- Assign approved owners for backup scheduling, monitoring, encryption, access and recovery.
- Define backup frequency, retention, off-site requirements, RPO and RTO with management.
- Monitor backup completion and failures; ensure alerts reach an accountable operator.
- Protect encryption keys and recovery credentials separately under an approved secrets-recovery process.
- Schedule isolated restore drills and verify database, files, permissions and application behaviour.
- Record restore evidence and unresolved gaps; a successful backup job alone does not prove recoverability.

## 19. Disaster recovery and business continuity
- Identify scenarios such as hosting outage, campus connectivity failure, ransomware, data corruption and provider loss.
- Define minimum critical services and approved manual continuity procedures.
- Establish recovery priorities and dependencies with business owners.
- Decide who may declare a disaster and authorise recovery or failover.
- Test recovery procedures in a controlled environment and document actual recovery times.
- Obtain approval for recovery objectives and plans; do not claim tested resilience without evidence.

## 20. Data correction, records and operational exceptions
- Define how users request correction of student, finance, academic, HR and other institutional records.
- Require identity/authority checks and approval by the responsible record owner.
- Preserve before-and-after values, reason, requester, approver, operator and timestamp.
- Define handling of duplicate records, disputed payments, result corrections and certificate-tracking discrepancies.
- Establish exception queues, ageing review and escalation for unresolved records.
- Prohibit deletion or silent alteration of official history outside an approved, auditable process.

## 21. Third-party and provider operations
- Inventory hosting, connectivity, messaging, payment, identity and other service providers.
- Identify contract owner, technical contact, support route, service dependencies and renewal dates.
- Define how provider incidents, maintenance notices and service changes are communicated.
- Review provider access, confidentiality, data processing, subcontractors and exit arrangements.
- Establish evidence requirements for provider security and availability claims.
- Require institutional procurement, privacy and legal review before sharing real institutional data or credentials.

## 22. Operational documentation and knowledge transfer
- Identify required runbooks for common tasks, incidents, releases, backup, restore and recovery.
- Assign an owner, reviewer, version and review date to each operational document.
- Keep secrets and sensitive contact details out of general documentation and public repositories.
- Document known limitations, dependencies, workarounds and escalation routes.
- Require handover and knowledge-transfer evidence when responsibilities change.
- Test runbooks with an operator who was not their original author.

## 23. Training and user communications
- Identify training needs by role, department, campus and level of technical confidence.
- Define onboarding and refresher training for users, HODs, administrators and support staff.
- Provide safe guidance for passwords, MFA, phishing, shared devices and reporting incidents.
- Establish communication templates for planned maintenance, outages, restoration and known issues.
- Ensure messages do not expose sensitive personal or institutional information.
- Collect feedback and measure whether training reduces recurring support issues.

## 24. Asset, licence and configuration inventory
- Maintain an approved inventory of servers, endpoints, network equipment, software, certificates and service accounts.
- Record asset owner, custodian, campus, status, warranty, licence and replacement date where relevant.
- Define secure disposal, reassignment and data sanitisation procedures.
- Track domain, TLS certificate, software licence and provider renewal dates.
- Restrict configuration inventory access where it could expose security-sensitive details.
- Reconcile the inventory periodically against actual operational assets.

## 25. Cost, usage and service-provider oversight
- Identify budget owner and approval route for recurring and one-off operational costs.
- Track hosting, domain, connectivity, messaging, backups, licences, support and maintenance costs.
- Define usage limits, billing alerts and review of unexpected charges.
- Compare costs against service objectives and institutional constraints before scaling.
- Document free-tier limits, service dependencies and the risks of relying on non-contractual services.
- Do not assume a consumer account or free service is approved for confidential institutional records.

## 26. Problem management and continual improvement
- Identify recurring incidents and analyse root causes rather than repeatedly applying workarounds.
- Maintain a problem register with impact, evidence, owner, corrective action and due date.
- Conduct blameless post-incident reviews for significant incidents.
- Track corrective actions to closure and verify whether they prevent recurrence.
- Review service metrics, support trends, risks and user feedback with management.
- Record operational lessons and update training, controls and runbooks accordingly.

## 27. Operational acceptance and sign-off
- Confirm named service owner, technical owner, support contacts and approved operating hours.
- Confirm approved service catalogue, priorities, escalation paths and service objectives.
- Verify access lifecycle, audit/logging, monitoring, patching and change procedures.
- Review backup/restore evidence, disaster recovery tests and incident exercises.
- Confirm provider contracts, data-protection review, operating budget and support arrangements.
- Record open risks, exceptions, owners, due dates and acceptance conditions.
- Obtain formal NEMAHAI approval for pilot or production operations separately.

### Final boundary
This checklist does not authorise production launch, live-data processing, infrastructure purchases, provider access or incident-response execution. Operational procedures must be agreed with NEMAHAI, aligned with approved security and privacy controls, resourced, tested and formally accepted. Use synthetic data until the institution approves the relevant environment and safeguards.
