# NEMAHAI User Roles, Permissions & Department Access Matrix

**Status:** Proposed authorization design for institutional validation — not approved for production  
**Version:** 1.0  
**Companion documents:** [Department-based user management & RBAC baseline](NEMAHAI_DEPARTMENT_USER_MANAGEMENT_RBAC.md), [Consolidated Requirements Traceability & Cross-Department Validation](NEMAHAI_CONSOLIDATED_REQUIREMENTS_TRACEABILITY_CROSS_DEPARTMENT_VALIDATION.md).

> This matrix translates discovery workflows into candidate access boundaries. It does not establish NEMAHAI's actual organization chart, staff appointments, delegated authorities or legal access rights. Every permission remains proposed until the institution's authorized owners approve it. The existing browser prototype does not enforce this matrix.

## 1. Authorization design principles

1. **Identity is not a role.** A user account identifies a person; a department identifies organizational affiliation; a position describes responsibility; a role profile groups permissions; a permission authorizes one defined action.
2. **Deny by default.** No access is granted merely because a user can log in, belongs to a department, is an HOD, or is an Owner.
3. **Server-side enforcement.** Enforce every permission on every API request and object access. Frontend menus are presentation only.
4. **Least privilege and purpose limitation.** Give only the minimum record fields and actions required for an assigned duty.
5. **Institution and campus scope.** Every data access must be scoped to the user's institution and, where applicable, approved campus, department, cohort, assigned students or cases.
6. **Segregation of duties.** A person must not approve their own high-impact transaction or change. Separate preparation, review, approval and posting where the approved policy requires it.
7. **Sensitive-data separation.** HR cases, welfare/counselling/safeguarding records, identity documents, payment evidence, credentials, security logs and audit records need additional controls.
8. **Time-bound elevated access.** Temporary privileges require named approval, a reason, expiry, logging and review.
9. **No self-escalation.** Users cannot assign themselves roles, expand their campus scope, approve their own access request or alter audit evidence.
10. **Traceability.** Record who requested, approved, granted, used for sensitive actions, changed and revoked access, with timestamps and before/after values where appropriate.

## 2. Permission notation

| Mark | Meaning |
|---|---|
| **P** | Proposed candidate permission; not an authorization until approved |
| **C** | Conditional: only for explicitly assigned records, fields, campus or workflow step |
| **A** | Approval capability proposed, subject to delegation and separation-of-duties checks |
| **—** | No access by default |
| **TBD** | Institutional decision required before a permission can be specified |

A mark in this design is not an active grant. Final permissions must be expressed as granular server-side permission codes, not inferred from a dashboard or job title.

## 3. Candidate role profiles

| Code | Candidate profile | Typical account holder | Boundary |
|---|---|---|---|
| DEV | FIFEHUB platform developer / technical maintainer | External implementation team | Technical maintenance in approved environments only; no standing access to live student, HR, finance or welfare content |
| OWN | Institution Owner / authorized sponsor | Named institutional authority | Governance, designated oversight and approved reports; not automatic unrestricted access to every confidential record |
| SYS | System Administrator | Institution-authorized system administrator | User, department, role configuration and technical administration; no default authority to alter business transactions or inspect confidential case content |
| ADM | Administration staff | Principal's Office / authorized administrative officer | Correspondence, approved decisions, policies and assigned administrative tasks |
| HOD | Department Head | Appointed head of a confirmed department | Department-scoped oversight, queues and approvals explicitly delegated by policy; not blanket access to all department records |
| REG | Admissions & Registry staff | Registrar / admissions officer | Applicant and student master records, enrolment and internal student lifecycle records |
| FIN-M | Finance manager / authorized finance approver | Head of Finance or delegated approver | Finance oversight, reconciliation and approvals within documented delegation |
| FIN-O | Finance operator | Accountant / cashier / finance clerk | Assigned finance entry and review tasks; no self-approval or unauthorized clearance |
| ACA | Academic staff | Academic officer / lecturer / academic HOD | Assigned programme, teaching, attendance and academic records |
| EXM | Examinations staff | Examination officer / authorized examiner | Exam administration, marks and result workflow according to assigned duties |
| HR | HR staff | HR manager / HR officer | Personnel records and HR workflows; confidential case access separately assigned |
| PRC | Procurement staff | Procurement officer | Requisitions, supplier, quotation and purchase workflow within delegation |
| STO | Stores / asset custodian | Storekeeper / asset officer | Stock, receipt, issue, custody and asset register functions |
| TECH | Biomedical / ICT technical service staff | Authorized technician | Assigned asset/service records and technical work orders; no automatic procurement or payment authority |
| LIB | Library staff (if service confirmed) | Librarian / assistant | Library catalogue and circulation records only |
| WEL | Student Welfare staff (if service confirmed) | Authorized welfare officer | Restricted welfare records and minimum necessary referrals |
| ICT | ICT support / security operator | Authorized ICT staff | Technical tickets, devices, system health and approved security events; business data access only when separately authorized |
| STU | Student portal user | Verified student | Own permitted profile, published results, finance statement and own requests only |

**Role assignment warning:** HOD is a position/approval context, not a universal super-role. A person may hold more than one role only after documented approval, conflict review and explicit scope. Combining roles must not bypass maker-checker controls.

## 4. Candidate permission matrix

The matrix is deliberately conservative. All P/A marks require institutional approval and a corresponding permission code, scope rule and audit event.

| Resource / action | OWN | SYS | ADM | HOD | REG | FIN-M | FIN-O | ACA | EXM | HR | PRC | STO | TECH | LIB | WEL | ICT | STU |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Institution/campus reference data: view | P | P | C | C | C | C | — | C | C | C | C | C | C | C | C | P | — |
| Department catalogue: manage | A | P | C | — | — | — | — | — | — | — | — | — | — | — | — | P | — |
| User account: create/invite | P | A | C | C* | — | — | — | — | — | C | — | — | — | — | — | C | — |
| User role/scope: assign or change | A | P | C | — | — | — | — | — | — | C | — | — | — | — | — | C | — |
| User access request: approve | A | C | A | A* | — | — | — | — | — | C | — | — | — | — | — | C | — |
| Student application/enrolment: manage | — | — | C | C | P | — | — | C | — | — | — | — | — | — | — | — | — |
| Student master record: correct | — | — | C | C | P/A* | — | — | C | C | — | — | — | — | — | — | — | — |
| Student personal profile: view | C | — | C | C | P | C | C | C | C | — | — | — | — | C | — | — | C |
| Fee schedule/charge: prepare | — | — | — | — | C | A | P | — | — | — | — | — | — | — | — | — | — |
| Payment: record submission/evidence | — | — | — | — | C | C | P | — | — | — | — | — | — | C* | — | — | C* |
| Payment: verify/reconcile | — | — | — | — | C | A | C | — | — | — | — | — | — | — | — | — | — |
| Debt clearance / exception: approve | — | — | — | — | C | A | — | — | C | — | — | — | — | — | — | — | — |
| Expense / supplier invoice: prepare | — | — | C | C | — | A | P | — | — | — | C | C | — | — | — | — | — |
| Expense / purchase: approve | — | — | A* | C | — | A* | — | — | — | — | A* | — | — | — | — | — | — |
| Academic programme / timetable: manage | — | — | — | A | C | — | — | P | C | — | — | — | — | — | — | — | — |
| Attendance / teaching records: manage | — | — | — | C | — | — | — | P | C | — | — | — | — | — | — | — | — |
| Exam schedule / candidate list: manage | — | — | — | C | C | — | — | C | P | — | — | — | — | — | — | — | — |
| Marks: enter / submit | — | — | — | C | — | — | — | C | P | — | — | — | — | — | — | — | — |
| Results: moderate / approve / publish | — | — | — | C | C | — | — | C | A* | — | — | — | — | — | — | — | — |
| Result correction / appeal: decide | — | — | C | C | C | — | — | C | A* | — | — | — | — | — | — | — | — |
| Internal certificate tracking: manage | — | — | — | — | P | — | — | C | C | — | — | — | — | — | — | — | C* |
| Staff personnel record: manage | — | — | — | C* | — | — | — | — | — | P | — | — | — | — | — | — | — |
| HR confidential case: access | — | — | — | — | — | — | — | — | — | C* | — | — | — | — | — | — | — |
| Procurement requisition / supplier: manage | — | — | C | C | — | C | — | — | — | — | P | C | — | — | — | — | — |
| Stock receipt / issue / adjustment: manage | — | — | — | C | — | C | — | — | — | — | C | P | C | — | — | — | — |
| Asset maintenance work order: update | — | — | — | C | — | — | — | — | — | — | — | C | P | — | — | C | — |
| Library catalogue / circulation: manage | — | — | — | — | — | — | — | — | — | — | — | — | — | P | — | C | C* |
| Welfare case: access / update | — | — | — | — | — | — | — | — | — | — | — | — | — | — | C* | — | — |
| Welfare accommodation instruction: receive | — | — | — | C* | — | — | — | C* | C* | — | — | — | — | — | P | — | C* |
| Technical support ticket: manage | — | C | C | C | C | C | C | C | C | C | C | C | C | C | C | P | C* |
| Audit trail: view | P* | C* | C* | C* | C* | C* | C* | C* | C* | C* | C* | C* | C* | C* | C* | C* | — |
| Audit trail: alter/delete | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — |
| Bulk export / data disposal: approve | A* | C* | A* | C* | C* | C* | — | C* | C* | C* | C* | C* | C* | C* | C* | C* | — |

* **Conditional control:** Must be narrowed to explicit delegation, assigned record scope, campus, approved fields, case assignment or workflow step. For example, an HOD's access request capability does not permit approval of their own request; welfare-to-academic sharing is a minimal accommodation instruction, not the welfare case; student access is limited to the student's own records.

### Matrix limitations
- This is a review scaffold, not a ready-to-load production role seed.
- It intentionally does not grant a broad "Owner can read everything" or "ICT can read everything" permission.
- A dash is deny-by-default, not a claim that a person can never receive a separately approved temporary exception.
- Library and Welfare profiles are conditional on institutional confirmation that those services exist and are in scope.
- NACTVET is the official certificate issuer/verification authority; this system's candidate permissions cover college-side internal tracking only.

## 5. Sensitive data and special access rules

| Data class | Default access rule | Additional safeguard |
|---|---|---|
| Student identity/contact details | Registry and specifically assigned staff; other departments receive minimum necessary fields | Field-level permissions, correction history, campus/record scope |
| Student finance/payment evidence | Finance operators and authorized reviewers; student sees own permitted statement | Maker-checker, transaction audit, masked references where feasible, no public evidence URLs |
| Marks, moderation and results | Assigned academic/examination actors only; students see published own results | Separate entry/review/publication; preserve prior versions; log every change |
| HR personnel files | HR staff with assigned duties; manager access limited to approved fields | Restricted case permissions; access reason and audit |
| HR grievance/disciplinary material | Named HR case handlers and authorized decision-makers only | Separate case-level assignment; no department-wide HOD visibility by default |
| Welfare, counselling and safeguarding | Named welfare case handlers only | Strong case-level restrictions; no broad Owner/HOD/ICT access; no AI diagnosis or risk scoring |
| Disability/accommodation instructions | Authorized receiving staff get the minimum operational instruction | Do not expose diagnosis, counselling notes or case narrative unless separately lawful and explicitly approved |
| Passwords, MFA secrets and recovery codes | Never readable by normal users or administrators | Store hashes/encrypted secrets as appropriate; no plaintext display or export |
| Audit/security logs | Authorized audit/security roles, purpose-bound | Append-only design; access itself logged; no ordinary update/delete |
| Backups and exports | Named operators under approved procedure | Encryption, key separation, approval, retention and restore evidence |

## 6. Approval and segregation-of-duties controls

These are required design checks; exact institutional delegation must be confirmed.

| Action | Request / prepare | Review / approve | Prohibited self-approval |
|---|---|---|---|
| New user account | HOD/department owner or authorized administrator | Authorized SYS/ADM role per approved hierarchy | Requester cannot approve own account |
| Elevated role or campus scope | Department owner / HR where employment-driven | Institution-authorized SYS/OWN approver | Target user cannot approve own elevation |
| Payment verification | Finance operator | Authorized finance reviewer/manager | Submitter cannot verify own payment |
| Debt/fee exception | Authorized finance preparer | Delegated finance/management approver | Preparer cannot approve own exception |
| Expense / purchase | Requesting department / procurement preparer | Approver under approved delegation | Requester cannot approve own commitment |
| Stock adjustment / disposal | Storekeeper / custodian | Independent authorized reviewer | Custodian cannot solely approve unexplained adjustment |
| Marks and results | Assigned examiner / academic preparer | Authorized moderator and result approver | Entry alone cannot publish final results |
| Result correction | Authorized requester / examiner | Independent designated decision-maker | Original editor cannot solely authorize own correction |
| HR confidential case | Assigned HR handler | Authorized HR/management decision-maker | Case handler cannot self-authorize broader access |
| Welfare disclosure | Welfare case owner | Authorized welfare decision-maker | Receiving department cannot authorize access to case narrative |
| Data export / disposal | Data owner / requester | Authorized data owner and privacy/records approver | Requester cannot solely approve own bulk export/disposal |
| Production release | Technical release owner | Institutional sponsor and designated security/business approvers | Developer cannot unilaterally authorize production release |

## 7. Account lifecycle and access governance

### Provisioning
1. Confirm the person's identity and active institutional relationship through an approved process.
2. Record institution, campus, department, position, manager, employment/student status and account expiry where applicable.
3. Select an approved role profile and assign only required permission codes.
4. Set record scope (institution, campus, department, cohort, assigned cases) separately from role.
5. Require independent approval for privileged roles, sensitive access and conflicting combinations.
6. Notify the user through an approved channel; require secure first-login setup and MFA according to approved policy.
7. Record requester, approver, provisioning operator, effective time and permission diff.

### Changes and periodic review
- Department transfer, acting appointment, campus move, leave, contract expiry or role change triggers a review of existing access.
- Remove obsolete permissions before or at the effective change time; do not accumulate roles indefinitely.
- Department owners periodically attest that each user's access is still necessary.
- Review privileged and sensitive-case access more frequently than ordinary staff access; exact intervals require institutional approval.
- Log denied access attempts and alert on suspicious privilege escalation or unusual bulk access.

### Suspension and termination
- HR or the authorized student/contract owner supplies the authoritative status event.
- ICT disables access and revokes active sessions, API tokens and assigned privileged credentials within the institution-approved response window.
- Preserve required audit and records-retention evidence; do not delete the user's history.
- Emergency suspension must be available to an authorized operator, logged with reason and reviewed afterward.
- Reactivation requires a fresh authorization check; never silently restore old privileges after a material role change.

### Temporary / break-glass access
- Must identify the user, reason, affected records, approving authority, start and expiry.
- Grant the smallest possible scope and duration.
- Require strong authentication and generate an alert/audit event.
- Review all actions after expiry; automatically revoke the temporary grant.
- Break-glass access must not become a routine workaround for missing approvals.

## 8. Permission code and implementation convention

Use granular permission identifiers with a consistent pattern such as:

`student.record.read`, `student.record.create`, `student.record.correct`, `finance.payment.submit`, `finance.payment.verify`, `finance.clearance.approve`, `exam.mark.enter`, `exam.result.publish`, `hr.case.read`, `welfare.case.read`, `welfare.accommodation.share`, `user.role.assign`, `audit.event.read`, `data.export.request`, `data.export.approve`.

These are examples only. Before implementation:
- Approve the permission catalogue and map each code to one resource, action, field scope and record scope.
- Define deny precedence, conflicting-role detection and explicit separation-of-duties rules.
- Resolve the permission from trusted server-side identity and current account status on each request.
- Validate institution/campus/department/record ownership in the data query itself, not only in UI code.
- Apply field-level filtering before returning data; do not rely on hiding columns in the browser.
- Record authorization decisions for sensitive actions and all grant/revoke operations.
- Write automated positive and negative tests for every role, scope, campus and sensitive-data boundary.
- Do not seed proposed permissions into production until signed approval is recorded.

## 9. Minimum authorization test catalogue

All tests must use synthetic accounts and records. Each test record must include the requirement ID, role, permission, scope, expected outcome, actual outcome, evidence, tester and build identifier.

| Test ID | Scenario | Expected result |
|---|---|---|
| RBAC-T01 | Unauthenticated request accesses a protected endpoint | Denied |
| RBAC-T02 | Suspended, expired or pending account requests protected data | Denied |
| RBAC-T03 | User requests a record belonging to another institution | Denied with no data leakage |
| RBAC-T04 | User requests another campus record outside assigned scope | Denied |
| RBAC-T05 | HOD attempts to create Owner/System Administrator or assign self privileges | Denied and audited |
| RBAC-T06 | HOD requests staff account for another department | Denied |
| RBAC-T07 | Requester attempts to approve own account or privilege request | Denied |
| RBAC-T08 | Finance operator attempts to verify own submitted payment | Denied |
| RBAC-T09 | User attempts to alter or delete audit history | Denied |
| RBAC-T10 | ICT support user attempts to read welfare/HR case narrative without explicit case assignment | Denied |
| RBAC-T11 | Academic/Examinations user receives accommodation handoff | Only minimum approved instruction returned |
| RBAC-T12 | Student requests another student's profile, payment or result | Denied |
| RBAC-T13 | Examiner attempts to publish result without required moderation/approval | Denied |
| RBAC-T14 | Staff role changes or account is terminated | Obsolete permissions and sessions revoked |
| RBAC-T15 | Temporary access reaches expiry | Permission automatically revoked |
| RBAC-T16 | Bulk export requested without approval | Blocked; request and denial logged |
| RBAC-T17 | User combines conflicting roles to bypass maker-checker | Denied or constrained by conflict policy |
| RBAC-T18 | Frontend menu is manually altered to call a restricted API | Server rejects unauthorized action |

## 10. Institutional decisions required

| Decision ID | Question | Proposed decision owner | Status |
|---|---|---|---|
| RBAC-DEC-01 | Confirm actual departments, campuses, reporting lines and service existence. | Management / Administration | Open |
| RBAC-DEC-02 | Confirm named Owner, System Administrator, HOD and delegated approver roles. | Management | Open |
| RBAC-DEC-03 | Approve role catalogue and whether positions map to one or multiple profiles. | HR / Management | Open |
| RBAC-DEC-04 | Approve permission codes, field-level visibility and record scopes for each department. | Each process owner / ICT | Open |
| RBAC-DEC-05 | Approve who may create users, invite HODs, approve access and assign privileged roles. | Management / ICT | Open |
| RBAC-DEC-06 | Define campus boundaries and whether staff can work across campuses. | Management / department owners | Open |
| RBAC-DEC-07 | Approve maker-checker combinations and financial/examination approval delegations. | Finance / Academic / Examinations / Management | Open |
| RBAC-DEC-08 | Define HR and welfare case-level access, disclosure and emergency access. | HR / Welfare / privacy reviewer | Open |
| RBAC-DEC-09 | Define audit visibility, monitoring, review frequency and retention. | Management / ICT / Records | Open |
| RBAC-DEC-10 | Define access review intervals, expiry rules, suspension targets and break-glass review. | HR / ICT / Management | Open |
| RBAC-DEC-11 | Approve student portal visibility and parent/guardian access if applicable. | Registry / Management / privacy reviewer | Open |
| RBAC-DEC-12 | Approve bulk export, backup operator, support vendor and production access restrictions. | Data owners / ICT / Management | Open |

## 11. Approval and traceability

Map every approved role/permission decision to the consolidated requirement register, department workflow ID, policy/delegation evidence and authorization test IDs. Do not treat this matrix as signed merely because it is committed to source control.

| Sign-off | Name / role | Decision / conditions | Signature / date |
|---|---|---|---|
| Institutional sponsor / authorized management | TBD | Not reviewed | TBD |
| HR process owner | TBD | Not reviewed | TBD |
| Finance process owner | TBD | Not reviewed | TBD |
| Admissions & Registry process owner | TBD | Not reviewed | TBD |
| Academic process owner | TBD | Not reviewed | TBD |
| Examinations process owner | TBD | Not reviewed | TBD |
| Procurement & Stores process owner | TBD | Not reviewed | TBD |
| Student Welfare owner (if applicable) | TBD | Not reviewed | TBD |
| ICT / security owner | TBD | Not reviewed | TBD |
| Records / privacy or legal reviewer | TBD | Not reviewed | TBD |

## 12. Readiness conclusion

This matrix is a proposed authorization design for review. It is not a production-ready role seed, an approved delegation schedule, or evidence that the current prototype enforces secure access. The institution must validate its organization, job responsibilities, campus scope, sensitive-data handling and approval rules. Implement server-side enforcement, auditability, negative tests and formal UAT before real data or production use.

**The existing prototype remains NOT production-ready.** Do not enter live student, employment, welfare, identity or finance records into the browser-only demo.
