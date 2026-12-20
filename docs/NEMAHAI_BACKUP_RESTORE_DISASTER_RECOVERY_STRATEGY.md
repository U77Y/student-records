# NEMAHAI Backup, Restore & Disaster Recovery Strategy

**Status:** Proposed institutional resilience and recovery strategy — pending NEMAHAI approval; NOT production-ready  
**Version:** 1.0  
**Scope:** PostgreSQL database, institutional files and evidence, application configuration, cryptographic secrets, backup operations, restore validation, disaster response and continuity planning.

> This document is a strategy and governance specification. It does not create a backup service, authorise access to a live database, move institutional data, configure storage, perform a restore, or approve production deployment. Use synthetic data for testing until NEMAHAI has approved the design and operators.

## 1. Purpose and recovery objectives

Establish how NEMAHAI CMIS data and supporting services should be protected and recovered after accidental deletion, corruption, hardware failure, provider outage, cyberattack, ransomware, credential compromise or site-level disaster. Recovery must preserve confidentiality, integrity, availability and auditability—not merely make the website respond again.

The institution must approve measurable Recovery Point Objective (RPO), Recovery Time Objective (RTO), maximum tolerable downtime, service priorities and acceptable data-loss windows. No numerical RPO/RTO is assumed by this document. Objectives must be realistic for the chosen hosting, backup, staffing and budget model and tested through drills.

## 2. Existing baseline and evidence boundaries

The repository contains a draft PostgreSQL backup/restore runbook at `backend/docs/backup-and-restore.md`. It describes an encrypted custom-format `pg_dump`, age encryption example, checksum recording, isolated PostgreSQL restore and validation steps. It explicitly does not claim a production backup, off-site upload or restore drill. CI migration smoke tests on PostgreSQL 16 do not prove disaster recovery.

This strategy extends that draft; it does not imply that scheduled backups, WAL archiving, point-in-time recovery (PITR), file backups, immutable storage, monitoring, secret escrow or recovery infrastructure currently exist. Confirm the actual hosting and storage architecture before selecting implementation technology.

## 3. Governance, ownership and authority

NEMAHAI must appoint:
- an accountable institutional owner for data resilience and recovery policy;
- a technical backup service owner;
- named primary and alternate backup/restore operators;
- custodians for encryption keys and application secrets;
- domain owners for post-restore reconciliation;
- an incident commander and institutional approver for disaster declaration and production cutover.

Define separation of duties, on-call contacts, escalation routes, operator identity verification and emergency access. Developers must not unilaterally declare a disaster, access confidential backups or approve production restore. Maintain an approved contact list outside the system being recovered. Review responsibilities whenever staff or vendors change.

## 4. Data and service inventory

Create and maintain a recovery inventory covering:
- PostgreSQL database contents, schema, migration ledger, roles/grants and required extensions;
- uploaded files, scanned documents, payment evidence and other institutional attachments, if implemented;
- application source/build artefacts and deployment configuration;
- identity provider, DNS, TLS certificates and network dependencies;
- secrets, session signing material, MFA encryption keys and recovery mechanisms;
- scheduled jobs, integration configuration, queues and required external references;
- audit records, operational logs and recovery documentation.

For each item record owner, authoritative source, sensitivity, storage location, dependencies, backup method, frequency, retention, recovery order, validation method and RPO/RTO classification. Do not assume that a database dump contains uploaded files, cluster-wide roles, external services or encryption keys.

## 5. Backup strategy and backup types

Choose a PostgreSQL protection design based on approved RPO/RTO, database size, workload, hosting capabilities and operator skills. Options may include:
- **Logical backups:** `pg_dump` custom format for portable database-level recovery and selected exports.
- **Physical/base backups:** database-cluster backups suitable for larger datasets and faster full-instance recovery, subject to version and tooling compatibility.
- **WAL archiving / PITR:** continuous write-ahead-log archiving with a valid base backup to recover to a selected point in time, if the platform and operating model support it.
- **Configuration and supporting artefacts:** separately versioned and protected backups of approved deployment configuration, roles/grants and necessary files.

A logical dump alone may not meet a short RPO because it captures a point-in-time snapshot only. WAL/PITR requires complete, continuous and verified WAL retention and a tested restore chain. Do not claim PITR unless it is configured, monitored and successfully drilled.

## 6. Backup frequency, retention and recovery tiers

Set frequency and retention by data criticality, change rate, legal/records requirements, storage cost and approved RPO. Define operational, daily, weekly, monthly and archival tiers only where the institution approves them. Specify retention start/end rules, legal holds, deletion approval, expiry monitoring and secure disposal.

Keep enough independent restore points to avoid relying on a single recent backup that may contain corruption or ransomware. Retention must account for the possibility that an incident is detected late. Never delete older recovery points merely because a newer backup completed until retention and restore coverage are verified.

## 7. Backup consistency and transaction integrity

Use database-native backup tools or supported storage snapshots with documented consistency guarantees. A filesystem copy of a running PostgreSQL data directory is not a valid backup unless performed through a supported physical-backup process. Record backup start/end time, database identity, server and tool versions, backup type, consistency method, size, checksum, encryption key identifier, operator and outcome.

Where backup spans PostgreSQL and file storage, define a consistent capture strategy or reconciliation mechanism so database references do not point to missing files and files are not silently orphaned. Document how transactions occurring during the backup window are represented.

## 8. Encryption, key custody and secret recovery

Encrypt confidential backups before transfer to off-site storage, using institution-approved algorithms and managed keys. Protect encryption keys separately from the backup data and primary hosting environment. Define:
- named key custodians and alternate custodians;
- protected key storage, access logging and MFA;
- recovery identity checks and dual-control approval where appropriate;
- key backup, rotation, revocation and emergency recovery procedures;
- periodic tests proving that authorised recovery operators can decrypt a backup.

The existing runbook identifies `MFA_ENCRYPTION_KEY` as essential to decrypt enrolled authenticator secrets. Preserve it through a separate approved secrets-recovery process; do not place it in a database dump or beside the dump in plaintext. Also protect session secrets, database credentials, API credentials and any file-encryption keys. Never commit secrets to Git, tickets, logs or ordinary documentation.

## 9. Off-site, isolated and immutable storage

Maintain recovery copies outside the primary failure domain. Select storage only after NEMAHAI approves account ownership, provider terms, data location, access, MFA, encryption, sharing, retention, audit and exit arrangements. Consider immutable or object-lock/versioned storage to reduce ransomware and malicious deletion risk where available and affordable.

Google Drive or any consumer account is not automatically an approved institutional backup destination. If NEMAHAI explicitly approves a Drive-based design, require an institution-controlled account, named custodians, MFA, restricted sharing, encrypted files before upload, retention controls, recovery access and periodic retrieval tests. Never create public links for backup artefacts. A second copy in the same account or same provider may not be independent enough to survive account compromise or provider-wide outage.

## 10. Integrity verification and backup monitoring

A successful command exit code is not sufficient evidence of a usable backup. Verify:
- non-zero expected artifact size and successful completion status;
- cryptographic checksum before and after transfer;
- encryption/decryption capability using controlled test procedures;
- expected database identity, backup timestamp and tool metadata;
- WAL continuity and archive freshness where PITR is used;
- file counts and checksums for separately backed-up attachments;
- remote object availability and access restrictions.

Monitor missed schedules, stale backups, failed uploads, checksum mismatches, storage capacity, expired credentials, WAL gaps, retention failures and unexpected deletion. Alert named operators through a channel independent of the affected CMIS service. Backup logs must not include passwords, keys or sensitive row contents.

## 11. Restore tiers and recovery order

Document recovery tiers and dependencies. A typical sequence, to be adapted to the approved architecture, is:
1. confirm incident scope, preserve evidence and obtain restore authority;
2. establish a clean, isolated recovery environment and secure operator access;
3. recover infrastructure prerequisites, DNS/network and approved secrets/key access;
4. restore PostgreSQL to a compatible version and apply required cluster roles/extensions;
5. restore supporting file/evidence storage and validate database-to-file references;
6. verify schema version, migration ledger, constraints, indexes and tenant isolation;
7. restore application configuration and deploy a compatible application build;
8. run technical smoke tests and domain reconciliation with external integrations disabled;
9. approve production cutover and reconnect integrations in a controlled order;
10. monitor, reconcile transactions and communicate service restoration.

Do not reconnect payment, SMS, email, NACTVET or other external integrations during a drill. Reconnection after a real incident requires separate approval and idempotency/reconciliation checks to avoid duplicate messages or transactions.

## 12. PostgreSQL restore and point-in-time recovery

The detailed commands belong in the operational runbook and must be validated against the chosen PostgreSQL version and backup tooling. At minimum:
- restore into a new isolated target, not over the damaged instance;
- verify artifact checksum before decrypting;
- decrypt using the approved recovery identity;
- use a compatible PostgreSQL major version and required extensions;
- restore database objects and recreate cluster-wide roles/grants through controlled configuration;
- for PITR, select a documented recovery target and verify the complete base-backup/WAL chain;
- keep application writes and integrations disabled until validation is complete;
- preserve the original failed system and forensic evidence where safe and lawful.

Record the selected recovery point, expected data loss, restore duration, errors and operator actions. Production cutover requires an explicit decision by the designated institutional authority.

## 13. Restore validation and domain reconciliation

Technical startup does not prove that institutional records are correct. Validate:
- migration ledger, schema objects, indexes, constraints and application compatibility;
- institution/campus/department tenant isolation and role boundaries;
- record counts and referential integrity;
- finance totals, payment references and ledger consistency against approved control reports;
- academic marks, moderation, publication and result version history;
- admissions and registry records and identity uniqueness;
- HR, procurement, stores and asset records within authorised access;
- audit history and timestamps;
- file/evidence availability, checksums and ownership;
- authentication, MFA and key-dependent functions.

Domain owners must approve reconciliation thresholds and sign off discrepancies. Never fabricate, silently discard or auto-correct financial, academic, HR or inventory differences during recovery. Quarantine unresolved discrepancies for authorised investigation.

## 14. Disaster scenarios and response playbooks

Prepare scenario-specific playbooks for:
- **Database corruption or accidental deletion:** stop writes, preserve evidence, identify last known-good recovery point, restore isolated and reconcile.
- **Ransomware or malicious administrator activity:** isolate affected systems, preserve forensic evidence, revoke compromised access, use independently protected recovery copies and verify clean restore environment.
- **Hosting/provider outage:** activate alternate recovery environment only if pre-approved; verify DNS, TLS, secrets and data transfer dependencies.
- **Site/network/power failure:** invoke continuity arrangements for authorised staff and communication; do not create uncontrolled offline copies of sensitive data.
- **Credential or key compromise:** revoke/rotate affected credentials through controlled process; assess backup confidentiality and ability to decrypt clean recovery copies.
- **Corrupt or incomplete backup:** quarantine the artifact, alert operators, select another verified restore point and investigate the failure.
- **File-storage loss:** recover attachments from independent backup and reconcile references before reopening dependent workflows.

Each playbook must specify triggers, decision authority, immediate containment, evidence preservation, communication, recovery steps, validation, cutover and post-incident review.

## 15. Ransomware resilience and clean recovery

Assume an attacker may compromise production credentials and attempt to delete or encrypt connected backups. Use separate backup identities, least privilege, MFA, restricted deletion rights, independent credentials and immutable/versioned copies where feasible. Avoid mounting backup storage as a writable drive for routine application processes. Maintain at least one recovery path whose credentials and control plane are not dependent on the compromised production environment.

Before restoring after malware or ransomware, rebuild or verify a clean environment, rotate compromised secrets, patch the entry point and confirm the restored data is not itself infected or corrupted. Coordinate forensic, legal/privacy and institutional response. Do not pay, negotiate or make external notifications solely on the basis of this technical document; follow the institution's approved incident and legal process.

## 16. Business continuity during service disruption

Define which institutional processes may continue manually during CMIS unavailability, who may authorise them, and how records are secured and reconciled after restoration. Establish approved downtime forms, sequential reference numbers, custody, access restrictions, storage, retention and dual verification for high-risk transactions. Manual continuity must not bypass Finance approval, examination controls, HR confidentiality or NACTVET authority.

Do not use personal messaging apps, personal cloud folders or unapproved spreadsheets to store confidential student, staff, finance, HR or welfare data. The institution must approve any temporary record mechanism and its reconciliation owner. Communicate service status and expected updates through approved channels without exposing sensitive details.

## 17. Backup security, privacy and records management

Classify backups as highly confidential institutional records. Apply least privilege, encryption in transit and at rest, access reviews, MFA, audit logs, retention limits, legal holds and secure disposal. Access to a backup can expose more records than an ordinary user role; restrict it accordingly. Restore drills must use synthetic data by default. Any use of real or de-identified records requires separate lawful-purpose, privacy and institutional approval.

Keep backup metadata and incident reports minimal. Do not put personal records, full database dumps, credentials, recovery codes or key material into GitHub issues, pull requests or ordinary logs. Define data-subject request, retention and legal-hold handling for backup copies with qualified Tanzanian privacy/legal review where required.

## 18. External services and NACTVET boundary

Document recovery dependencies for external providers, but do not assume they can be restored from CMIS backups. Preserve identifiers, request/response references and reconciliation evidence for integrations where implemented. NACTVET remains the official certificate issuer and verification authority. CMIS recovery covers the college's internal student clearance, certificate request records, submissions, responses and tracking only; it must not create a model in which the college issues or validates NACTVET certificates.

Library and Student Welfare remain conditional domains until NEMAHAI confirms that the services and data are in scope. No backup of such datasets is implied until their owners, lawful handling and access controls are approved.

## 19. Disaster declaration, communications and cutover authority

Define severity levels and objective triggers for declaring a disaster, invoking continuity procedures and authorising restore. Maintain an offline or independently accessible escalation tree. Assign one incident commander to coordinate technical operators, institutional leadership, domain owners, privacy/security advisers and vendors.

Communications should state service impact, approved manual alternatives, next update time and restoration status without disclosing personal data or exploitable security details. Only the designated authority may approve production cutover after technical and domain validation. Record the decision, evidence, risks accepted and any remaining reconciliation work.

## 20. Recovery drills, training and continuous improvement

Test more than backup creation. A drill programme should include:
- scheduled artifact retrieval and checksum verification;
- decryptability and key-custody exercise;
- isolated database restore and application smoke test;
- file/evidence restore and reference reconciliation;
- point-in-time recovery exercise if PITR is part of the approved service;
- ransomware/credential compromise tabletop;
- provider outage and alternate-environment tabletop;
- manual continuity and post-restore reconciliation exercise.

Record scenario, scope, participants, start/end time, recovery point, measured RPO/RTO, errors, evidence, unresolved gaps and corrective-action owner. Repeat after major architecture changes, incidents, key changes or provider changes. A tabletop exercise is not a technical restore drill; label evidence accurately.

## 21. Capacity, cost and provider exit

Estimate database growth, backup size, WAL volume, file storage, retention, egress, restore compute, encryption overhead and operator time. Compare total lifecycle cost and recovery capability, not storage price alone. Avoid dependence on a single provider or undocumented proprietary restore format. Keep export procedures, tool versions, key recovery and provider exit steps documented. Validate that the institution can retrieve and decrypt data if a provider account is suspended or a vendor relationship ends.

## 22. Operational runbook and evidence requirements

Maintain a restricted operational runbook containing exact environment-specific commands, approved identities, storage destinations, escalation contacts, retention settings, monitoring instructions, restore validation queries and sign-off records. Keep secrets out of the runbook. Separate general policy from sensitive operator details.

For each backup and restore event retain: unique event ID, operator, approval reference, source/target environment, backup type, artifact identifier, checksum, encryption key identifier, timestamps, tool/database versions, outcome, validation evidence and exceptions. Retain only what is necessary under the approved records policy. Never represent a planned or simulated event as an actual completed backup or restore.

## 23. Release and production-readiness gates

Backup and disaster recovery must not be described as operational or production-ready until all applicable gates pass:
- institutional inventory, owners and service criticality are approved;
- RPO, RTO, retention and continuity procedures are approved;
- backup schedules and monitoring are configured and observed;
- encrypted off-site copies are independently accessible and protected;
- key and secret recovery is tested by authorised custodians;
- database, file and configuration recovery paths are tested;
- restore drills demonstrate measured recovery objectives;
- domain reconciliation and cutover approval are documented;
- ransomware/provider/site-disaster playbooks are reviewed and exercised;
- unresolved risks, costs, vendor responsibilities and exit arrangements are accepted.

A successful CI migration test or an example command in a runbook does not satisfy these gates.

## 24. Candidate verification scenarios

These are proposed scenarios, not evidence that tests or drills have been run.

| Test ID | Scenario | Expected outcome |
|---|---|---|
| BDR-T01 | Create a logical backup using the approved least-privilege account | Backup completes without excessive privileges |
| BDR-T02 | Backup artifact is zero bytes or unexpectedly small | Alert and reject artifact as unverified |
| BDR-T03 | Checksum changes during transfer | Integrity verification fails and artifact is quarantined |
| BDR-T04 | Encrypted backup is retrieved from off-site storage | Retrieval and checksum verification succeed |
| BDR-T05 | Authorised custodian performs key recovery | Decryption succeeds with access logged |
| BDR-T06 | Unauthorised operator requests decryption | Access denied and event recorded |
| BDR-T07 | Restore a logical dump to an isolated compatible PostgreSQL instance | Database restores and technical checks pass |
| BDR-T08 | Required cluster roles or extensions are absent | Restore gate detects dependency and stops cutover |
| BDR-T09 | Backup references files stored separately | File recovery and reference reconciliation identify missing objects |
| BDR-T10 | WAL archive has a gap in a PITR design | PITR readiness fails; no false recovery claim |
| BDR-T11 | Recover to an approved point in time | Recovered state matches selected target within documented limits |
| BDR-T12 | Backup schedule is missed | Independent alert reaches designated operator |
| BDR-T13 | Retention expiry would remove the only viable restore point | Deletion is blocked pending policy and recovery coverage check |
| BDR-T14 | Ransomware compromises primary environment credentials | Independent recovery copy remains protected |
| BDR-T15 | Backup storage account is unavailable | Approved alternate retrieval/continuity process is invoked |
| BDR-T16 | MFA encryption key is unavailable | Recovery gate blocks unsafe authentication workaround |
| BDR-T17 | Restored tenant-owned records contain cross-institution references | Integrity validation fails and records are preserved for investigation |
| BDR-T18 | Finance totals differ after restore | Cutover blocked pending authorised reconciliation |
| BDR-T19 | Academic result versions or audit history are missing | Domain validation fails; no silent reconstruction |
| BDR-T20 | Restored application attempts external notifications | Integrations remain disabled during drill |
| BDR-T21 | Restore operator tries to overwrite damaged source immediately | Procedure requires isolated restore and evidence preservation |
| BDR-T22 | A manual continuity record is reconciled after recovery | Duplicate and missing transaction checks are completed |
| BDR-T23 | Restore completes but measured RTO exceeds approved target | Incident is recorded and corrective plan required |
| BDR-T24 | Backup contains real personal data in a test environment without approval | Test fails; data access is blocked and incident process followed |
| BDR-T25 | NACTVET certificate tracking data is recovered | College tracking is restored without representing CMIS as certificate issuer |
| BDR-T26 | Library/Welfare data is included without confirmed scope and owner | Backup scope is rejected pending institutional decision |

## 25. Unresolved institutional decisions

| Decision ID | Decision required | Proposed owner | Blocks |
|---|---|---|---|
| BDR-DEC-01 | Approve service criticality tiers and recovery priorities | Institutional sponsor / department heads | Recovery order |
| BDR-DEC-02 | Approve RPO and RTO per service/data tier | Sponsor / ICT / domain owners | Backup design |
| BDR-DEC-03 | Confirm PostgreSQL hosting, version and available backup capabilities | ICT / architecture | Tool selection |
| BDR-DEC-04 | Select logical, physical and/or WAL/PITR strategy | ICT / database owner | Recovery capability |
| BDR-DEC-05 | Approve backup frequency, retention and legal-hold policy | Sponsor / records owner | Retention |
| BDR-DEC-06 | Appoint backup owner, restore operators and alternates | Sponsor / ICT | Operations |
| BDR-DEC-07 | Approve off-site provider, account ownership and data location | Sponsor / privacy / ICT | Storage |
| BDR-DEC-08 | Approve encryption algorithms, key custodians and recovery controls | Security / ICT | Decryption |
| BDR-DEC-09 | Confirm all file/evidence stores and consistency requirements | Domain owners / ICT | Complete recovery |
| BDR-DEC-10 | Approve monitoring, alert destinations and escalation schedule | ICT / operations | Detection |
| BDR-DEC-11 | Approve restore validation queries and domain reconciliation owners | Finance / Registry / Academic / HR / Stores | Cutover |
| BDR-DEC-12 | Define disaster declaration and production cutover authority | Institutional sponsor | Incident command |
| BDR-DEC-13 | Approve downtime/manual continuity records and reconciliation process | Department heads / records owner | Business continuity |
| BDR-DEC-14 | Approve drill frequency, scope and evidence retention | Sponsor / ICT / QA | Assurance |
| BDR-DEC-15 | Define ransomware response, clean-room recovery and forensic support | Security / ICT / sponsor | Cyber recovery |
| BDR-DEC-16 | Approve vendor outage, provider exit and alternate hosting arrangements | Sponsor / ICT / procurement | Provider resilience |
| BDR-DEC-17 | Confirm lawful backup scope and handling for sensitive HR, welfare and student records | Privacy lead / domain owners | Privacy |
| BDR-DEC-18 | Confirm NACTVET tracking and any external integration recovery dependencies | Registry / NACTVET liaison | Certificate tracking |

## 26. Review and approval gate

Before implementation:
- reconcile this strategy with the actual hosting, PostgreSQL, file-storage and deployment architecture;
- update the existing backup/restore runbook with approved environment-specific procedures;
- approve service inventory, owners, RPO/RTO, retention, storage, keys and operators;
- complete privacy/security and vendor due diligence;
- configure and monitor backups using synthetic test data first;
- perform isolated restore, file recovery and key recovery drills;
- exercise incident, ransomware and continuity playbooks;
- record measured results, gaps, corrective actions and institutional sign-off.

### Sign-off register

| Area | Reviewer | Decision / conditions | Date |
|---|---|---|---|
| Institutional sponsor | Pending | Pending | Pending |
| ICT / infrastructure | Pending | Pending | Pending |
| Database / backend | Pending | Pending | Pending |
| Security / privacy | Pending | Pending | Pending |
| Finance data owner | Pending | Pending | Pending |
| Admissions / Registry | Pending | Pending | Pending |
| Academic / Examinations | Pending | Pending | Pending |
| HR | Pending | Pending | Pending |
| Procurement / Stores | Pending | Pending | Pending |
| QA / operations | Pending | Pending | Pending |

---

**Final status:** Proposed Backup, Restore & Disaster Recovery strategy only. Documentation-only; no backup schedule, off-site upload, encryption-key operation, restore drill, PITR, production recovery or cutover has been performed or authorised. The NEMAHAI CMIS remains **NOT production-ready**.
