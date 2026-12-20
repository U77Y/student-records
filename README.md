# FIFEHUB College Student Records — Test MVP

A responsive, browser-based prototype for testing the College Student Records workflow.

## Run locally
1. Open `index.html` in a modern browser (Chrome recommended).
2. Choose a demo role and enter the system.
3. For the Student role, use the sample ID: `FH-2026-0001`.
4. Demo data is stored in the browser's localStorage.

## Demo roles
- **Owner:** overview and read-only institutional records, finance, academic records, certificate tracking, reports and audit log.
- **Admin:** student registration, finance entries, fee setup, results, certificate requests, campuses and courses.
- **Secretary:** student lookup, finance view and certificate tracking.
- **Student:** own dashboard, finance, published academic records and certificate requests.
- **Developer:** technical settings, institution name, logo text and global language.

## Current prototype features
- Student registration with generated internal Student ID.
- Separate optional NACTVET registration number.
- Multi-campus and course lists.
- Fee setup, payment recording, balances and transaction references.
- Academic results with draft/published status.
- Certificate request tracking. NACTVET remains the official certificate-issuing authority.
- CSV student import and student/payment CSV export.
- JSON local backup and basic audit trail.
- English / Kiswahili interface toggle.

## Requirements discovery documents
These documents collect institutional decisions before additional workflows are implemented. They are discovery checklists, not approved policy or implemented functionality.

- [User Roles, Permissions & Department Access Matrix](docs/NEMAHAI_USER_ROLES_PERMISSIONS_DEPARTMENT_ACCESS_MATRIX.md)
- [Department Data Ownership & Field-Level Access Specification](docs/NEMAHAI_DEPARTMENT_DATA_OWNERSHIP_FIELD_LEVEL_ACCESS_SPECIFICATION.md)
- [Canonical Data Dictionary & Field Catalogue](docs/NEMAHAI_CANONICAL_DATA_DICTIONARY_FIELD_CATALOGUE.md)
- [Entity Relationships & Business Data Lifecycle Specification](docs/NEMAHAI_ENTITY_RELATIONSHIPS_BUSINESS_DATA_LIFECYCLE_SPECIFICATION.md)
- [Database Constraints, Indexing & Transaction Integrity Specification](docs/NEMAHAI_DATABASE_CONSTRAINTS_INDEXING_TRANSACTION_INTEGRITY_SPECIFICATION.md)
- [Database Migration Strategy & Schema Versioning Specification](docs/NEMAHAI_DATABASE_MIGRATION_STRATEGY_SCHEMA_VERSIONING_SPECIFICATION.md)

- [Finance requirements discovery checklist](docs/NEMAHAI_FINANCE_DISCOVERY_CHECKLIST.md)
- [Department Workflow Specifications — Batch 1 (Administration, Finance, Admissions & Registry, Academic, Examinations)](docs/NEMAHAI_DEPARTMENT_WORKFLOW_SPECIFICATIONS_BATCH_1_ADMIN_FINANCE_REGISTRY_ACADEMIC_EXAMINATIONS.md)
- [Academic & Examination requirements discovery checklist](docs/NEMAHAI_ACADEMIC_EXAMINATION_DISCOVERY_CHECKLIST.md)
- [Department Workflow Specifications — Batch 2 (HR, Procurement & Stores, Library, Student Welfare, ICT)](docs/NEMAHAI_DEPARTMENT_WORKFLOW_SPECIFICATIONS_BATCH_2_HR_PROCUREMENT_LIBRARY_WELFARE_ICT.md)
- [HR & Staff Management requirements discovery checklist](docs/NEMAHAI_HR_STAFF_MANAGEMENT_DISCOVERY_CHECKLIST.md)
- [Consolidated Requirements Traceability & Cross-Department Validation](docs/NEMAHAI_CONSOLIDATED_REQUIREMENTS_TRACEABILITY_CROSS_DEPARTMENT_VALIDATION.md)
- [Procurement & Stores requirements discovery checklist](docs/NEMAHAI_PROCUREMENT_STORES_DISCOVERY_CHECKLIST.md)
- [Library Management requirements discovery checklist](docs/NEMAHAI_LIBRARY_MANAGEMENT_DISCOVERY_CHECKLIST.md)
- [Student Welfare requirements discovery checklist](docs/NEMAHAI_STUDENT_WELFARE_DISCOVERY_CHECKLIST.md)
- [Admissions & Registry requirements discovery checklist](docs/NEMAHAI_ADMISSIONS_REGISTRY_DISCOVERY_CHECKLIST.md)
- [ICT & System Administration requirements discovery checklist](docs/NEMAHAI_ICT_SYSTEM_ADMINISTRATION_DISCOVERY_CHECKLIST.md)
- [Reporting, Analytics & Management Dashboard requirements discovery checklist](docs/NEMAHAI_REPORTING_ANALYTICS_MANAGEMENT_DASHBOARD_DISCOVERY_CHECKLIST.md)
- [Notifications, Communication & Workflow Automation requirements discovery checklist](docs/NEMAHAI_NOTIFICATIONS_COMMUNICATION_WORKFLOW_AUTOMATION_DISCOVERY_CHECKLIST.md)
- [Student & Staff Self-Service Portals requirements discovery checklist](docs/NEMAHAI_STUDENT_STAFF_SELF_SERVICE_PORTALS_DISCOVERY_CHECKLIST.md)
- [Data Migration & Legacy Records requirements discovery checklist](docs/NEMAHAI_DATA_MIGRATION_LEGACY_RECORDS_DISCOVERY_CHECKLIST.md)
- [System Integration & External Services requirements discovery checklist](docs/NEMAHAI_SYSTEM_INTEGRATION_EXTERNAL_SERVICES_DISCOVERY_CHECKLIST.md)
- [System Architecture & Technical Design discovery checklist](docs/NEMAHAI_SYSTEM_ARCHITECTURE_TECHNICAL_DESIGN_DISCOVERY_CHECKLIST.md)
- [Database Schema & Data Model discovery checklist](docs/NEMAHAI_DATABASE_SCHEMA_DATA_MODEL_DISCOVERY_CHECKLIST.md)
- [API Architecture & Backend Service Design discovery checklist](docs/NEMAHAI_API_ARCHITECTURE_BACKEND_SERVICE_DISCOVERY_CHECKLIST.md)
- [Security Architecture & Cybersecurity Threat Modelling discovery checklist](docs/NEMAHAI_SECURITY_ARCHITECTURE_THREAT_MODELLING_DISCOVERY_CHECKLIST.md)
- [Privacy, Data Protection, Consent & Records Retention discovery checklist](docs/NEMAHAI_PRIVACY_DATA_PROTECTION_CONSENT_RECORDS_RETENTION_DISCOVERY_CHECKLIST.md)
- [Software Testing, Quality Assurance & Release Acceptance discovery checklist](docs/NEMAHAI_SOFTWARE_TESTING_QA_RELEASE_ACCEPTANCE_DISCOVERY_CHECKLIST.md)
- [Deployment Architecture, Infrastructure & Hosting discovery checklist](docs/NEMAHAI_DEPLOYMENT_ARCHITECTURE_INFRASTRUCTURE_HOSTING_DISCOVERY_CHECKLIST.md)
- [System Operations, Maintenance, Support & Incident Management discovery checklist](docs/NEMAHAI_SYSTEM_OPERATIONS_MAINTENANCE_SUPPORT_INCIDENT_DISCOVERY_CHECKLIST.md)
- [Department-based user management and RBAC baseline](docs/NEMAHAI_DEPARTMENT_USER_MANAGEMENT_RBAC.md)
- [Institutional Governance, Project Management & Requirements Traceability discovery checklist](docs/NEMAHAI_INSTITUTIONAL_GOVERNANCE_PROJECT_REQUIREMENTS_TRACEABILITY_DISCOVERY_CHECKLIST.md)
- [Backup and restore runbook draft](backend/docs/backup-and-restore.md)
- [Backup, Restore & Disaster Recovery Strategy](docs/NEMAHAI_BACKUP_RESTORE_DISASTER_RECOVERY_STRATEGY.md)
- [Monitoring, Logging, Audit & Observability Strategy](docs/NEMAHAI_MONITORING_LOGGING_AUDIT_OBSERVABILITY_STRATEGY.md)
- [Performance, Scalability & Capacity Planning Strategy](docs/NEMAHAI_PERFORMANCE_SCALABILITY_CAPACITY_PLANNING_STRATEGY.md)
- [Data Governance, Master Data Management & Data Quality Strategy](docs/NEMAHAI_DATA_GOVERNANCE_MASTER_DATA_MANAGEMENT_DATA_QUALITY_STRATEGY.md)
- [Business Process Mapping & Workflow Specifications discovery checklist](docs/NEMAHAI_BUSINESS_PROCESS_MAPPING_WORKFLOW_SPECIFICATIONS_DISCOVERY_CHECKLIST.md)

## Important limitations — NOT production-ready
This is a **frontend test prototype**, not a secure live college information system.

- No server/database: records exist only in the browser/device that entered them.
- Demo role selection is not real authentication; no passwords, OTP, secure sessions or permissions enforcement on a server.
- No live CRDB, bank, mobile-money, NACTVET or email integration.
- Payment status is manually selected in the demo; it is not verified against a provider.
- No production-grade encrypted backup, audit immutability, access control, privacy controls or disaster recovery.
- No official certificate generation or issuance.
- Do not enter real student personal data, NIDA numbers, financial details or confidential records.

## Recommended next phase
After the workflow is reviewed with the college, define the production backend, database, authentication, role permissions, data protection, integrations, backup/restore and deployment. Use synthetic test records until that work is completed.

## Deploy a preview with GitHub Pages
In the repository, open **Settings → Pages**, select **Deploy from a branch**, choose **main** and **/(root)**, then save. If GitHub Pages is unavailable for this private repository/account, use a local browser preview or an approved static hosting account. Do not upload real student data to a public preview.
