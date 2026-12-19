# NEMAHAI ICT & System Administration Requirements Discovery Checklist

**Status:** Discovery draft — pending confirmation by NEMAHAI.  
**Purpose:** Record the institution's ICT operating model, security requirements, support processes and technology constraints before implementation or quotation.  
**Rule:** Do not treat unanswered questions as approved requirements. Record the answer, evidence/source, owner and approval date.

## 1. ICT governance and ownership
- [ ] Who is accountable for the CMIS, and who is the day-to-day system owner?
- [ ] Is there an ICT department, ICT officer, external provider or shared responsibility model?
- [ ] Who approves new modules, configuration changes, integrations and releases?
- [ ] Who may create, disable and review user accounts?
- [ ] What policies govern acceptable use, data handling, access, incident reporting and retention?
- [ ] Is there a formal change-request and approval process?
- [ ] Who accepts each module and signs off before go-live?

## 2. Campuses, facilities and connectivity
- [ ] Confirm the number, names and locations of campuses and administrative sites.
- [ ] Identify which offices and users operate at each campus.
- [ ] What internet providers, connection types and approximate speeds are available per campus?
- [ ] Are there backup links, mobile data options or known outage patterns?
- [ ] Is local network/Wi-Fi available, and who administers it?
- [ ] Are power backup systems (UPS/generator/solar) available for network and server equipment?
- [ ] Must any workflow continue during internet outages? If yes, define exactly which actions and safe synchronization requirements.
- [ ] Are there physical access controls for network/server equipment?

## 3. Devices, operating systems and browsers
- [ ] Inventory the computers, tablets, phones, printers, scanners and network equipment used by each department.
- [ ] Record operating systems, versions, browser versions, device ownership and support status.
- [ ] Identify shared computers and risks from shared browser sessions.
- [ ] Confirm whether staff use personal devices (BYOD) and any restrictions.
- [ ] Identify printing/scanning requirements for forms, receipts, reports, IDs and attachments.
- [ ] Confirm accessibility, language and low-bandwidth requirements.
- [ ] Define minimum supported device/browser specifications.

## 4. Hosting, environments and technical architecture
- [ ] Who will own and pay for domain, DNS, hosting, database and any required third-party services?
- [ ] Is hosting on-premises, institution-approved cloud, or another arrangement?
- [ ] What data residency, jurisdiction, procurement or contractual constraints apply?
- [ ] Who administers production infrastructure and who can access it?
- [ ] Are separate development, test/staging and production environments required?
- [ ] How are configuration and secrets stored, rotated and recovered outside source control?
- [ ] What availability, maintenance-window and performance expectations are required?
- [ ] Who approves hosting costs and recurring subscriptions?
- [ ] Confirm whether the proposed architecture is acceptable before selecting a vendor or committing to a deployment model.

## 5. Identity, authentication and access control
- [ ] Confirm the institutional role hierarchy and department/campus boundaries.
- [ ] Define account creation, approval, onboarding, transfer, suspension and offboarding.
- [ ] Is institutional email available, and is it required for accounts or password recovery?
- [ ] What password policy and multi-factor authentication methods are acceptable?
- [ ] How should lost-device, compromised-account and staff-exit cases be handled?
- [ ] Are session timeout, concurrent-session limits and remote logout required?
- [ ] Who periodically reviews user access and signs off the review?
- [ ] Which actions require separation of duties or a second approver?
- [ ] Confirm whether external/temporary users need access and under what expiry controls.

## 6. Data protection, privacy and records governance
- [ ] Identify personal, financial, academic, HR, welfare and other sensitive data categories.
- [ ] For each category, identify authorised roles, purpose of use and permitted disclosure.
- [ ] Who is the institutional data owner/controller and who handles privacy requests or incidents?
- [ ] What legal, regulatory, contractual and institutional requirements apply? Confirm with the institution's responsible officer/adviser; do not assume.
- [ ] Define retention periods, archival rules, legal holds and secure disposal approvals.
- [ ] Define rules for exporting, printing, downloading and sharing records.
- [ ] Are encryption in transit and at rest required, and who approves key management?
- [ ] Are audit records required for viewing, editing, exporting, approvals and administrative actions?
- [ ] How are data-subject correction requests and disputed records handled?
- [ ] Confirm that sensitive welfare/counselling records require restricted access and separate governance.

## 7. Security operations and incident response
- [ ] Who receives reports of suspected phishing, malware, data exposure or unauthorised access?
- [ ] Define severity levels, escalation contacts and response time expectations.
- [ ] What is the process for containment, evidence preservation, investigation and recovery?
- [ ] Who may disable accounts, revoke sessions, isolate devices or suspend integrations?
- [ ] Are endpoint protection, patching, device encryption and screen-lock controls in place?
- [ ] Who monitors application, server, database and infrastructure logs?
- [ ] What security alerts must be generated, and who reviews them?
- [ ] How are vulnerabilities, dependency updates and penetration-test findings prioritised?
- [ ] Define incident notification and communication approvals.
- [ ] Do not place passwords, recovery codes, API keys or encryption keys in tickets, chat, source code or ordinary documents.

## 8. Backup, restore and business continuity
- [ ] Identify the authoritative data stores and all files/attachments requiring backup.
- [ ] Who owns backup execution, monitoring, retention and restore approval?
- [ ] Confirm backup frequency, retention periods, encryption and approved storage locations.
- [ ] Are offsite copies required, and who controls access to them?
- [ ] Define Recovery Point Objective (RPO) and Recovery Time Objective (RTO) for each critical service.
- [ ] How are encryption keys and other secrets recovered independently of database backups?
- [ ] Who may request and perform a restore, and who verifies restored data?
- [ ] How often must restore drills occur, and where are results recorded?
- [ ] Define continuity procedures for internet, power, hosting or cyber incidents.
- [ ] Confirm whether any manual fallback process is permitted and how later reconciliation is audited.
- [ ] No backup or restore capability is considered proven until a successful, documented restore test is completed.

## 9. Integrations and external services
- [ ] List required integrations (for example institutional email/SMS, payment providers, identity services, NACTVET-related workflows, accounting or learning platforms).
- [ ] For each integration, identify the official provider, business owner, documented API, fees, credentials owner and support contact.
- [ ] Confirm whether integration is technically and contractually authorised.
- [ ] Define data exchanged, direction, frequency, error handling and reconciliation.
- [ ] Define how credentials are stored, rotated, revoked and audited.
- [ ] Identify manual fallback when a provider is unavailable.
- [ ] Do not claim an integration exists or is approved until verified with the relevant provider and institution.

## 10. Helpdesk, training and user support
- [ ] Who provides first-line, second-line and technical support?
- [ ] What channels may users use to request help?
- [ ] Define support hours, priority levels, escalation path and response targets.
- [ ] Who approves user guides, training materials and training attendance?
- [ ] Which roles require initial and refresher training?
- [ ] How are incidents, service requests, known errors and resolutions recorded?
- [ ] Who communicates planned maintenance and service interruptions?
- [ ] What handover documentation and administrator training must be delivered?

## 11. Monitoring, maintenance and service reporting
- [ ] Which service-health indicators matter (availability, errors, latency, storage, backup status)?
- [ ] Who receives alerts and acts on them?
- [ ] Define routine patching, maintenance windows and release approval.
- [ ] Define database maintenance, capacity review and log-retention responsibilities.
- [ ] What reports are required for ICT operations, access reviews and security incidents?
- [ ] How are outages, root causes, corrective actions and recurring issues documented?
- [ ] Who reviews vendor performance and recurring service costs?

## 12. Migration, testing and acceptance
- [ ] Identify existing systems, spreadsheets, paper records and data owners.
- [ ] Who authorises extraction, transfer, cleansing and migration of existing records?
- [ ] Define data validation, duplicate handling, reconciliation and sign-off.
- [ ] Who supplies synthetic test data and approves test scenarios?
- [ ] Define user acceptance testing by department and campus.
- [ ] What security, performance, backup/restore and accessibility tests are mandatory?
- [ ] Who approves go-live, rollback criteria and post-launch support?
- [ ] Define how defects are classified, fixed, retested and accepted.

## 13. Vendors, procurement and support contracts
- [ ] Identify existing ICT vendors, service contracts, licences and renewal dates.
- [ ] Who is authorised to procure hardware, software, hosting and connectivity?
- [ ] What support, uptime, data ownership, confidentiality and exit terms are required in contracts?
- [ ] How will data be exported and returned if a vendor or hosting provider is changed?
- [ ] Who approves third-party access and how is it time-limited and monitored?
- [ ] Are recurring costs and total cost of ownership documented and approved?

## 14. Decisions, evidence and sign-off
For each unresolved item, record:
- Question / decision required
- NEMAHAI response
- Evidence or source document
- Responsible person / department
- Approval authority
- Date confirmed
- Impact on scope, cost, security or delivery
- Follow-up action and due date

## Implementation boundary
This checklist is for requirements discovery only. It does not establish that NEMAHAI has approved a hosting provider, network design, security policy, legal interpretation, integration, backup target, RPO/RTO, support SLA or production architecture. These decisions must be confirmed and approved before implementation.

## Acceptance
- ICT representative: ____________________  Date: __________
- Institutional management: ______________  Date: __________
- Data/privacy responsible officer (if designated): __________  Date: __________
