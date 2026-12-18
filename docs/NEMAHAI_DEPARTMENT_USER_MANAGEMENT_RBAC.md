# NEMAHAI CMIS — Department-Based User Management & RBAC

**Status:** Requirements/design baseline for review. This document does not claim that production authentication or authorization has been implemented.

## 1. Objective

Extend the FIFEHUB College Student Records prototype toward a multi-department College Management Information System (CMIS) for New Mafinga Health & Allied Institute (NEMAHAI). All users authenticate through one central login portal. After authentication, the server resolves the user's institution, account status, role, department and permissions, then routes the user to the appropriate dashboard.

## 2. Core access model

Keep these concepts separate:

- **Account identity:** the individual user account and login credentials.
- **Department:** the organisational unit the user belongs to.
- **Role/position:** the user's responsibility, such as Head of Department (HOD), Accountant or Lecturer.
- **Permissions:** the specific actions and records the user may access.

A department is not itself a security role. Two people in Finance may have different permissions.

## 3. Account creation and authority

Proposed hierarchy:

1. **FIFehub Developer** provisions the initial Institution Owner account.
2. **Institution Owner** creates or authorises System Administrator accounts.
3. **System Administrator** creates and maintains departments, assigns HODs, and creates staff accounts or invites HODs.
4. **HOD** may request or initiate staff accounts for their own department only if the Institution Owner/System Administrator has explicitly granted that permission. New accounts remain pending until approved by an authorised administrator.
5. **Admissions/Registrar staff** create student records and student portal accounts through the approved admissions workflow. Student access is limited to the student's own permitted information.

No user may grant themselves a role, department or permission. HODs cannot create administrators, owners or users in other departments. The Owner does not automatically receive unrestricted access to sensitive operational records; Owner access must be explicitly defined and audited.

## 4. Central login and dashboard routing

- Provide one login page for all account types; do not ask users to select their role at login.
- Authenticate using the account identity, then load role, department, institution and permissions from the trusted backend.
- Route users to their authorised dashboard after successful authentication.
- Reject disabled, suspended, unapproved or expired accounts.
- Enforce authorisation on every backend request; hiding a menu item in the frontend is not security.
- Apply institution and campus boundaries to records where relevant.

## 5. Initial department catalogue (confirm with NEMAHAI)

The following is a proposed starting catalogue, not a confirmed organisational chart:

- Administration / Principal's Office
- Admissions & Student Registry
- Finance & Accounting
- Human Resources (HR)
- Academic Affairs
- Examinations
- Procurement & Stores
- Library
- Student Welfare / Hostel
- ICT / System Support

The institution must confirm actual departments, campus structure, reporting lines, and whether any units should be combined or separated before production configuration.

## 6. Example positions and access boundaries

| Department | Example positions | Typical access scope |
|---|---|---|
| Administration | Principal, authorised administrator | Institutional oversight and approved management reports |
| Admissions & Registry | Registrar, admissions officer | Applications, enrolment and authorised student records |
| Finance | Head of Finance, accountant, cashier | Fees, receipts, balances, reconciliation and approved expenses |
| HR | HR manager/officer | Staff profiles, contracts, qualifications, permits and leave |
| Academic Affairs | Academic officer, HOD | Programmes, courses, teaching allocations and academic records |
| Examinations | Examination officer, authorised examiner | Exam schedules, submissions, moderation, approval and result history |
| Procurement & Stores | Procurement officer, storekeeper | Requests, purchase records, stock and inventory |
| Library | Librarian, assistant | Library catalogue, loans and returns |
| Student Welfare | Welfare/hostel officer | Welfare and accommodation records within assigned permissions |
| ICT | ICT support officer | Technical support and approved system administration; no default access to confidential business data |

These are examples only. Final permissions must be approved by NEMAHAI and documented in a role-permission matrix.

## 7. Minimum security and audit requirements

- Unique user accounts; no shared departmental credentials.
- Secure password hashing, protected sessions, account recovery and optional MFA.
- Server-side role-based and, where needed, attribute-based access checks.
- Least-privilege defaults and explicit approval for elevated permissions.
- Record who created, approved, changed, suspended or reactivated an account, including timestamp and relevant before/after values.
- Log sensitive record access and all high-impact changes, especially payments, results, staff records and user permissions.
- Prevent ordinary users from editing or deleting audit history.
- Support account suspension, role/department changes, staff exit and access revocation.
- Apply backups, restore testing and data-protection controls before real institutional data is used.

## 8. Required workflow before implementation

1. NEMAHAI confirms its department list, campuses and reporting structure.
2. Each department nominates its HOD and identifies staff positions.
3. FIFEHUB and NEMAHAI agree a role-permission matrix and approval rules.
4. Build the backend identity, department, role, permission and audit model.
5. Implement central authentication and server-side authorisation.
6. Test cross-department isolation, campus boundaries, account lifecycle and audit events using synthetic data.
7. Obtain institutional acceptance before migrating or entering real student/staff records.

## 9. Prototype limitation

The existing repository is a browser-based prototype. Its demo role selection and browser localStorage are not production authentication, secure account provisioning, server-enforced permissions or tamper-resistant audit logging. This requirements document does not change those technical limitations. Do not use real personal, academic, employment or financial data until a secure backend and operational controls have been implemented and tested.
