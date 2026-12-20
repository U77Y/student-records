# NEMAHAI Department Data Ownership & Field-Level Access Specification

**Status:** Proposed discovery and design baseline — pending institutional validation; not approved for production  
**Version:** 1.0  
**Scope:** Institution-wide CMIS data domains, authoritative ownership, field sensitivity, access scope, cross-department sharing and lifecycle controls.

> Business ownership in this document means accountability for the meaning, quality, approval and authorized use of information. It does not mean ownership of the database, hosting account, source code or physical storage. All owners and permissions below are candidates until confirmed by NEMAHAI. Do not load this specification as production authorization.

## 1. Purpose and relationship to the baseline

This specification translates the candidate requirements register, department workflow specifications and User Roles, Permissions & Department Access Matrix into a field-aware data governance model.

It answers:
- Which department is the proposed business owner of a data domain?
- Which record is authoritative, and which systems or documents are only evidence or copies?
- Which field groups are needed for a business purpose?
- Which roles may create, read, correct, approve, export or dispose of each group?
- What minimum information may cross a department boundary?
- What history, approvals and safeguards must be retained?

Companion baselines:
- `NEMAHAI_USER_ROLES_PERMISSIONS_DEPARTMENT_ACCESS_MATRIX.md`
- `NEMAHAI_CONSOLIDATED_REQUIREMENTS_TRACEABILITY_CROSS_DEPARTMENT_VALIDATION.md`
- `NEMAHAI_DEPARTMENT_WORKFLOW_SPECIFICATIONS_BATCH_1_ADMIN_FINANCE_REGISTRY_ACADEMIC_EXAMINATIONS.md`
- `NEMAHAI_DEPARTMENT_WORKFLOW_SPECIFICATIONS_BATCH_2_HR_PROCUREMENT_LIBRARY_WELFARE_ICT.md`
- `NEMAHAI_BUSINESS_PROCESS_MAPPING_WORKFLOW_SPECIFICATIONS_DISCOVERY_CHECKLIST.md`

The requirement IDs below are candidate traceability links, not approved scope.

## 2. Status vocabulary and access notation

| Term | Meaning |
|---|---|
| Confirmed | Verified with an authorized owner and supported by evidence |
| Proposed | Candidate design requiring review |
| Unknown | Service, field, owner or rule has not been confirmed |
| Disputed | Stakeholders or evidence conflict; decision required |
| Public-institutional | Approved for general institutional communication; not necessarily public internet data |
| Internal | Routine business data limited to staff with a work purpose |
| Confidential | Personal, financial, academic, employment or operationally sensitive data |
| Restricted | High-impact case, credential, security or safeguarding data requiring named or tightly scoped access |

| Action | Meaning |
|---|---|
| Create | Register a new record or draft |
| Read | View the permitted record and fields |
| Correct | Submit or apply an authorized correction with history |
| Approve | Make a decision within documented delegation |
| Export | Extract records or fields outside the application |
| Dispose | Apply an approved retention/disposal process; not ordinary row deletion |

**Default:** Deny. A department assignment, HOD title, dashboard visibility or system-administrator account does not itself grant access to every field. Every request must pass institution, campus, department, record, field, purpose and workflow-state checks where applicable.

## 3. Ownership and access design principles

1. **One accountable business owner per authoritative domain.** Contributors and receiving departments may maintain their own records, but must not silently become the source of truth for another domain.
2. **Authoritative source is explicit.** A document attachment, screenshot, imported spreadsheet, email or payment notification is evidence unless an approved process designates it as authoritative.
3. **Separate business ownership from technical custody.** ICT operates approved technical controls; it does not become the business owner of student, finance, HR, academic or welfare content.
4. **Field-level minimization.** A role receives only the fields required for a defined task, not an entire joined record by convenience.
5. **Record-level scope.** Apply institution, campus, department, programme/cohort, assigned student, transaction, asset or case scope as relevant.
6. **No silent overwrites.** Corrections to consequential fields retain old value, new value, actor, reason, time, approval and evidence reference.
7. **No routine hard delete.** Use status, reversal, supersession, archival and approved disposal workflows. Legal holds suspend disposal.
8. **Purpose-bound cross-department handoffs.** A receiving department sees a minimal operational payload, not the sender's full source record.
9. **Sensitive fields are not inferred.** Do not infer diagnoses, disciplinary conclusions, financial clearance or legal status from incomplete data.
10. **Unconfirmed services remain out of scope.** Library and Student Welfare data domains remain conditional until NEMAHAI confirms service existence, owner and processing purpose.

## 4. Candidate institutional data domains

| Domain / record | Proposed business owner | Candidate requirement IDs | Status / decision needed |
|---|---|---|---|
| Institution, campus, department, programme reference data | Administration with Registry/Academic custodians for their reference subsets | CMIS-001 | Proposed; approve structure and authority |
| Applicant and admission case | Admissions & Registry | CMIS-002 | Proposed; confirm admissions process and source documents |
| Student master and lifecycle record | Admissions & Registry | CMIS-003 | Proposed; confirm identifier and correction authority |
| Fee schedules and student charges | Finance | CMIS-004 | Proposed; confirm approved schedule, versioning and effective dates |
| Payment submissions, verification and reconciliation | Finance | CMIS-005 | Proposed; confirm accepted channels and source evidence |
| Student balance, debt review and clearance decision | Finance | CMIS-006 | Proposed; confirm rules and delegated approvers |
| Expenses and finance period-close records | Finance | CMIS-007 | Proposed; confirm accounting structure and policy |
| Programme, curriculum, timetable and teaching delivery | Academic | CMIS-008 | Proposed; confirm academic authority and record sources |
| Examination, marks, moderation and published results | Examinations | CMIS-009–010 | Proposed; confirm examination regulations and decision roles |
| College-side clearance and certificate tracking | Admissions & Registry | CMIS-011 | Proposed; NACTVET remains official certificate issuer/verification authority |
| Staff personnel and employment lifecycle | HR | CMIS-012 | Proposed; confirm approved HR data and retention |
| Staff identity, account and access lifecycle | ICT for technical account state; HR/department owner for authoritative employment/assignment events | CMIS-013 | Proposed; separate employment status from account state |
| Requisition, supplier and procurement process | Procurement | CMIS-014 | Proposed; confirm policy and thresholds |
| Stock, receipt, issue, custody and asset register | Stores | CMIS-015 | Proposed; confirm stock/asset authority |
| Equipment maintenance/service history | Competent biomedical/technical service owner to confirm | CMIS-016 | Proposed; confirm technical owner and competence controls |
| Library catalogue, circulation and licence records | Library, only if service is confirmed | CMIS-017 | Unknown; do not implement by assumption |
| Welfare, counselling, safeguarding and support case | Student Welfare, only if service is confirmed | CMIS-018–019 | Unknown; restricted processing and service confirmation required |
| ICT tickets, incidents, change and technical operations | ICT | CMIS-020 | Proposed; separate ticket content from business record content |
| Integration configuration and exchange logs | ICT integration owner; source business owner remains accountable for exchanged data meaning | CMIS-021 | Proposed; no live connection without approval |
| Records classification, retention, legal hold and disposal | Named records/data owners with institutional records/privacy governance | CMIS-022 | Proposed; owner and retention schedule unresolved |
| Management reports and KPI definitions | Management plus named source-domain owners | CMIS-023 | Proposed; each metric needs a definition and source owner |
| Correspondence, decisions and controlled policies | Administration / designated records owner | CMIS-024 | Proposed; confirm records classification |
| Notification content and delivery events | Business owner of the originating workflow; ICT is technical operator | CMIS-025 | Proposed; message delivery is not approval evidence |
| Backup, restore and continuity records | Institution-designated system/records owner; ICT/provider operate under approval | CMIS-026 | Proposed; approve recovery ownership and targets |

## 5. Field groups and sensitivity catalogue

The field examples below are design prompts, not a claim that NEMAHAI currently collects each field. Confirm necessity, definition, source and lawful purpose before collection.

| Domain | Candidate field groups | Default classification | Special handling |
|---|---|---|---|
| Institution/reference | institution ID, campus ID, department code, programme code, effective dates, status | Internal | Change approval and version history; avoid duplicate reference values |
| Applicant/admission | application ID, applicant identity/contact, programme choice, submitted evidence references, review status, decision and reason | Confidential | Restrict identity documents; record decision authority and evidence provenance |
| Student master | student ID, legal/preferred names where justified, contact, campus, programme, cohort, lifecycle status | Confidential | Registry-controlled correction; do not expose full profile to every department |
| Finance charges | charge code, fee schedule version, amount/currency, effective period, exemption/adjustment reference | Confidential | Finance-owned; approval and immutable version/effective-date history |
| Payment | payer/student reference, channel, amount, currency, transaction reference, submitted time, evidence pointer, verifier, state, rejection reason | Confidential | Mask sensitive references; evidence access separate from transaction summary; maker-checker |
| Balance/clearance | calculated balance, verified credits, disputed items, clearance status, decision reason, approver/time | Confidential | Never derive clearance from unverified payment; preserve calculation inputs and decision history |
| Expenses | expense category, supplier reference, amount, invoice reference, budget/cost centre if confirmed, approval, posting state | Confidential | Separate requester, approver, receiver and payer; no fabricated accounting codes |
| Academic | programme/course, lecturer allocation, timetable, attendance and assessment records | Confidential | Limit by programme/cohort and assigned teaching responsibility |
| Examination/results | candidate ID, exam session, mark components, moderation, final result, publication state, correction history | Restricted | Strong role separation; lock published version; retain old values and approval evidence |
| Certificate tracking | student ID, internal clearance checklist, request/submission reference, NACTVET response/verification reference, status | Confidential | Clearly label college tracking vs NACTVET-issued/verified artifact |
| HR personnel | staff ID, contact, appointment, contract dates, role, qualifications/licence metadata, attendance/leave status | Confidential | HR scope; line managers receive only approved operational fields |
| HR case | grievance/disciplinary/medical or other sensitive case details, evidence, handler, decision | Restricted | Named case access only; no broad HOD, Owner or ICT read by default |
| Procurement | requisition, supplier, quotation, evaluation, approval, purchase order, contract reference | Confidential | Supplier access and conflict checks; do not invent procurement thresholds |
| Stores/assets | item/asset ID, description, quantity, location, custodian, movement, condition, serial, service state | Internal / Confidential | Stock movements and adjustments are auditable; asset return-to-service only by competent authorized personnel |
| Technical maintenance | asset ID, work order, fault description, inspection, parts, service evidence, technician, competency/authorization, release decision | Confidential | Limit clinical/technical detail to assigned personnel; preserve service history |
| Library (conditional) | catalogue, borrower ID, loan/return, reservation, licence and inventory | Confidential | Student circulation details limited to authorized service staff; confirm service first |
| Welfare (conditional) | intake, referral, case narrative, counselling/safeguarding evidence, accommodation decision | Restricted | Separate case narrative from minimum operational instruction; human decision only |
| ICT/security | account ID, role/scope change, ticket, device, incident, security event, configuration change | Confidential / Restricted | Secrets never readable; security logs tightly scoped and access logged |
| Reporting | metric definition, source period, aggregation, campus scope, generated-by, export record | Based on source | Aggregate only where re-identification risk is controlled; row-level exports inherit source restrictions |

## 6. Department-by-department field access model

This is a candidate minimum-access model. The role codes align with the companion access matrix: OWN, SYS, ADM, HOD, REG, FIN-M, FIN-O, ACA, EXM, HR, PRC, STO, TECH, LIB, WEL, ICT and STU. DEV means the external platform developer and has no standing business-data entitlement.

| Domain | Create / maintain | Read | Correct / approve | Export / dispose |
|---|---|---|---|---|
| Reference data | Authorized Administration/SYS workflow; Registry and Academic maintain only delegated subsets | Staff see values needed for work | Designated owner approves structural changes; no self-approval | Restricted export; disposal only under records policy |
| Applicant and student master | REG creates and maintains | REG; other roles receive minimum necessary student fields for assigned tasks; STU sees own permitted profile | REG correction workflow with evidence and independent approval for identity-critical changes | REG/records owner requests; authorized data owner approves; no routine delete |
| Finance charges and payments | FIN-O records submissions and charges only within approved workflow | FIN-M/FIN-O; REG receives clearance state; STU sees own permitted statement | FIN-M or independent delegate verifies/approves; submitter cannot verify own payment | Finance owner approves scoped export; disposal follows retention/hold policy |
| Academic delivery | ACA creates assigned teaching records | ACA within programme/cohort; REG/EXM receive required subsets | Academic authority approves structure; corrections retain history | Named academic owner approves export; no raw bulk export by default |
| Examination/results | EXM and assigned ACA enter designated components | Assigned exam/academic roles; STU only published own results | Independent moderation/result authority; original editor cannot solely approve own correction | Restricted, approved exports; published result history retained |
| Certificate tracking | REG maintains college-side checklist and correspondence references | REG; Finance/EXM see only their clearance or evidence tasks; STU sees own status where approved | Internal clearance authority approves college workflow; NACTVET decisions remain external | Scoped tracking report only; official NACTVET artifact is not rewritten |
| HR personnel | HR creates/maintains | HR; line manager receives minimum operational fields explicitly approved | HR/authorized manager approves within delegation | HR/records approval; restricted case material excluded unless separately authorized |
| HR confidential case | Named HR case handler | Named handler and explicitly authorized decision-maker | Independent delegated authority; handler cannot self-expand access | Exceptional, logged and approved; hold/retention applies |
| Procurement | PRC maintains requisitions/supplier workflow | PRC; requesting department sees own request; Finance sees required commitment/payment fields | Delegated approver separate from requester/preparer | Approved procurement/records export only |
| Stores/assets | STO records receipts/issues/custody; TECH records assigned service work | STO/TECH and requesting unit see operationally necessary fields | Independent adjustment/stock approver; competent technical authority releases serviced equipment | Asset/stock owner approves; movement history is not deleted |
| Library (conditional) | LIB | LIB; STU own circulation summary if approved | Designated service owner | Scoped service export; confirm scope first |
| Welfare (conditional) | WEL | Named WEL case handler only; recipients receive approved minimum instruction | Authorized welfare decision-maker; no automated diagnosis or risk score | Exceptional case export only with documented authority; strict retention/hold |
| ICT/security | ICT manages technical tickets and configuration | ICT by assigned ticket/system/security scope; business users see own ticket status | Change/security approvers distinct from implementer where risk warrants | Logs/export under approved security/records process; no secret export |
| Management reporting | Source owners certify definitions and source data; reporting service computes | OWN/management and department roles receive authorized aggregates or scoped detail | Source owner approves metric meaning; management approves report use | Explicitly approved, minimized export; report never bypasses source permissions |

### Important role boundaries

- **OWN:** oversight and approved management reporting, not unrestricted access to confidential student, HR, finance or welfare narratives.
- **SYS / ICT:** technical account and platform administration, not default authority to alter business records or inspect confidential cases.
- **HOD:** department-scoped work and explicit delegation only; not all records in the institution.
- **DEV:** no standing access to live data; use synthetic data and approved temporary access for a documented support need.
- **STU:** own records only, and only fields/statuses approved for student self-service.
- **LIB / WEL:** no account or data domain should be enabled until service existence, purpose, owner and access rules are confirmed.

## 7. Cross-department minimum-data handoffs

| Handoff | Sender owns | Receiver may receive | Receiver must not receive by default |
|---|---|---|---|
| Admissions → Finance | Applicant/enrolment context | Student identifier, programme/campus, approved fee category and effective enrolment state | Full application evidence or unrelated personal documents |
| Finance → Registry / Examinations | Payment and clearance decision | Verified clearance state, amount/status relevant to the workflow, decision reference and timestamp | Bank credentials, full payment evidence or unrelated payer data |
| Registry → Academic / Examinations | Student master/lifecycle | Student identifier, name needed for identification, programme/cohort, active/eligible state | Full contact, identity-document images or finance history |
| Academic → Examinations | Teaching/assessment input | Course, cohort, approved assessment and attendance inputs needed for exam workflow | Unrelated academic notes or HR records |
| Examinations → Registry | Result/certificate tracking event | Approved result state, correction status, internal clearance requirements and reference | Unpublished marks beyond authorized recipient or private examiner notes |
| HR → ICT | Employment/account lifecycle event | Staff identifier, account action, effective date, department, approved role/scope request and expiry | Salary, grievance narrative, medical details or unrelated HR evidence |
| Procurement → Finance | Approved purchase/expense evidence | Supplier, approved order/invoice reference, amount, receipt/approval status and accounting fields confirmed by Finance | Unrelated supplier evaluation notes or private staff conflict material |
| Stores → Finance / Procurement | Goods receipt and stock/asset event | Item, quantity, order reference, inspection outcome and authorized receiving evidence | Unrelated inventory or staff personal information |
| Technical services → Stores / management | Asset maintenance | Asset ID, service state, fault/service summary, parts and authorized release decision | Unnecessary sensitive operational notes or unrelated patient information |
| Welfare → Academic / Examinations (conditional) | Welfare case | Minimum approved accommodation instruction, effective period and verification reference | Case narrative, counselling notes, diagnosis, safeguarding evidence |
| ICT → business owner | Incident/ticket | Affected service, impact, status, action needed and approved incident reference | Credentials, exploit details or unrelated security log contents |
| Source owners → management reporting | Domain-specific source records | Approved metrics and scoped summaries | Unfiltered cross-domain personal records or hidden restricted fields |

All handoffs require an identified purpose, receiving role, field list, record scope, delivery method, retention rule and audit event. A message or email notification is not a substitute for an authoritative state change.

## 8. Record lifecycle and integrity controls

For each domain, define and implement only after approval:

1. **Creation:** source, creator, required fields, duplicate key, provenance and initial state.
2. **Validation:** format, reference-data, cross-field and ownership checks.
3. **Review:** reviewer identity, delegated authority, conflict-of-interest and maker-checker rules.
4. **Approval:** decision, reason, evidence reference, effective date and state transition.
5. **Correction:** request, original value, proposed value, reason, evidence, independent approval where required and complete audit history.
6. **Reversal / cancellation:** compensating event and reason; never silently erase a posted payment, stock movement, result or approval.
7. **Archival:** read-only state, authorized retrieval, retention trigger and legal-hold check.
8. **Disposal:** only after the approved retention period, legal hold and owner authorization are checked; record a disposal certificate/event.

Do not implement a generic unrestricted edit or delete endpoint for consequential records.

## 9. Field-level authorization and masking requirements

Every API read and write must enforce authorization server-side. UI hiding is not security.

- Resolve authenticated identity, current account status, role assignments and scopes from trusted server-side data.
- Apply institution/campus/department/record predicates inside the data query.
- Apply field allow-lists before serializing API responses; do not fetch every field and merely hide columns in the browser.
- Separate permission codes for read, create, correct, approve, export and dispose.
- Check workflow state and maker-checker constraints for every consequential transition.
- Mask identifiers and payment references in list views where full values are not required.
- Never return passwords, password hashes, MFA secrets, recovery codes, session secrets or encryption keys.
- Keep HR case and welfare case payloads in separate access-controlled endpoints or equivalent isolation.
- Log sensitive reads, exports, corrections, approvals, denied access and privileged changes, subject to approved logging policy.
- Prevent bulk endpoints, search filters, report builders, CSV exports, notifications and background jobs from bypassing the same access rules.
- Re-check authorization when queued work executes; do not trust stale permissions captured at submission time.
- Use synthetic data in development, demonstrations and automated tests.

## 10. Audit event minimum schema

Candidate audit event fields:

| Field | Purpose |
|---|---|
| event_id | Unique immutable event identifier |
| institution_id | Tenant boundary |
| actor_user_id / actor_role | Authenticated actor and active role context |
| action | Create, read-sensitive, correct, approve, export, revoke, dispose, deny, etc. |
| resource_type / record_id | Affected domain and record |
| field_names | Field names affected; avoid copying sensitive values into general logs |
| scope_context | Campus/department/cohort/case scope applied |
| purpose / reason | User-provided or workflow-defined reason where required |
| before_hash / after_hash or protected diff | Integrity evidence; choose safe implementation that does not leak sensitive content |
| approval_reference | Related approval or workflow event |
| timestamp | Server-generated UTC timestamp |
| request_id / source | Correlation and source channel |
| outcome | Success, denied, failed or pending |
| export_metadata | Filter, count, destination class and approval reference where applicable |

Audit records must be append-only to ordinary application roles, access-controlled, tamper-evident and covered by retention/hold policy. Do not store plaintext credentials, complete identity documents, counselling narratives or payment evidence inside general audit logs.

## 11. Data quality, stewardship and source-of-truth rules

Each domain owner must nominate:
- **Data owner:** accountable institutional role for policy, access and quality decisions.
- **Data steward:** operational role responsible for definitions, validation, duplicates and correction queues.
- **Custodian:** ICT/provider role operating approved technical storage, backup and access mechanisms.
- **Approver:** named role or delegated authority for high-impact changes.
- **Receiving owners:** departments relying on specific fields or handoffs.

The institution must decide which source prevails when records disagree. Candidate rules:
- Registry controls the student master identifier and approved lifecycle record.
- Finance controls verified payment, charge and clearance records.
- Academic/Examinations control their respective teaching, assessment and result records under approved policy.
- HR controls authoritative employment and staff lifecycle events.
- ICT controls technical account state but must act on authorized HR/department lifecycle instructions.
- Procurement controls procurement workflow records; Stores controls physical receipt, movement and custody records.
- Technical service owner controls maintenance evidence and return-to-service authorization.
- NACTVET controls official certificate issuance and verification, not the college CMIS.
- Management reports are derived views; they do not replace source registers.

These are proposed boundaries and require named owner confirmation.

## 12. Data export, retention, legal hold and disposal

- No role receives unrestricted bulk export by default.
- Export requests identify purpose, fields, filters, population, campus, recipient, destination, format, expiry and owner approval.
- Apply the same row- and field-level access rules to exports as to interactive views.
- Encrypt approved exports in transit and at rest; use an institution-approved destination and named recipients.
- Do not assume personal Google Drive, personal email or public links are approved for confidential institutional data.
- Log export creation, download/access where feasible, recipient, expiry and deletion/return confirmation.
- Records retention periods, legal holds, archival and secure disposal methods remain unresolved until approved by NEMAHAI and qualified Tanzanian legal/privacy/records advisers.
- A legal hold blocks disposal even when a normal retention period would otherwise expire.
- Backups are not an informal archive; define backup retention and restore access separately.

## 13. Privacy and sensitive-data safeguards

Before live collection or migration:
- Confirm controller/processor roles, purposes, lawful basis, notices and applicable PDPC obligations with qualified Tanzanian advisers.
- Inventory every field and justify necessity, sensitivity, source and retention.
- Confirm access to children/guardian-related records if relevant to the actual student population.
- Assess high-risk HR, welfare, safeguarding, identity, finance and cross-campus processing.
- Define data-subject request, correction, objection and disclosure handling under approved policy.
- Review vendors, integrations, cross-border transfers and hosting/data residency.
- Conduct a DPIA or other required assessment where applicable.
- Do not use AI to diagnose, score welfare risk, decide disciplinary outcomes, infer sensitive traits or automatically approve high-impact decisions.

This specification does not establish legal compliance, valid consent, PDPC registration or a lawful retention schedule.

## 14. Field-level acceptance and negative test catalogue

Use synthetic records. The implementation must prove both allowed and denied outcomes.

| Test ID | Scenario | Expected result |
|---|---|---|
| DFO-01 | Finance operator requests another campus record outside assigned scope | Denied; no field values disclosed |
| DFO-02 | Academic user requests full payment evidence rather than clearance state | Denied; only approved clearance fields may be returned |
| DFO-03 | Student requests another student's profile or result | Denied |
| DFO-04 | HOD requests an HR grievance narrative without named case assignment | Denied |
| DFO-05 | ICT administrator requests welfare case narrative for routine support | Denied |
| DFO-06 | Welfare sends an approved accommodation handoff | Recipient receives instruction only; case narrative remains inaccessible |
| DFO-07 | Finance submitter attempts to verify own payment | Denied by segregation-of-duties rule |
| DFO-08 | Result editor attempts to publish or approve own correction without independent authority | Denied |
| DFO-09 | User changes a student identity-critical field without required reason/evidence/approval | Denied or routed to correction workflow |
| DFO-10 | CSV export attempts to include hidden restricted fields | Denied; export uses same field allow-list |
| DFO-11 | Search endpoint returns a restricted field omitted from detail endpoint | Denied; consistent field policy across APIs |
| DFO-12 | Background notification includes payment evidence or welfare narrative | Blocked; message uses approved minimum payload |
| DFO-13 | HR employment status changes and ICT account action is initiated | Account action follows authorized effective event; audit links both records |
| DFO-14 | A posted stock movement or verified payment is deleted | Denied; reversal/correction workflow required |
| DFO-15 | A record under legal hold reaches normal disposal date | Disposal blocked and hold recorded |
| DFO-16 | Developer uses synthetic data in a test environment | Allowed within approved environment; no production data access |
| DFO-17 | Management report user requests row-level data outside approved scope | Denied or aggregate-only result returned |
| DFO-18 | Role is removed while a queued export is pending | Execution re-checks authorization and denies if access is no longer valid |
| DFO-19 | User enumerates record IDs across institution boundary | No existence or field leakage |
| DFO-20 | Library or Welfare module is enabled before service-owner confirmation | Release gate fails; feature remains disabled |

Acceptance evidence should include API-level tests, database query-scope tests, export tests, audit review and authorized business-owner sign-off. Passing developer tests is not institutional acceptance.

## 15. Open institutional decisions

| ID | Decision required | Accountable decision owner to confirm | Blocks |
|---|---|---|---|
| DFO-DEC-01 | Confirm actual campuses, departments, reporting lines and effective organizational structure | Institutional sponsor / Administration | Reference-data ownership |
| DFO-DEC-02 | Name each domain owner, steward, custodian and delegated approver | Institutional sponsor and HODs | All data-domain access |
| DFO-DEC-03 | Approve student identifiers, master fields, duplicate resolution and correction evidence | Registry / Administration | Student master implementation |
| DFO-DEC-04 | Approve fee schedules, payment channels, verification evidence and clearance authority | Finance / management | Finance implementation |
| DFO-DEC-05 | Approve grading, moderation, result publication, correction and appeals policy | Academic / Examinations / management | Results implementation |
| DFO-DEC-06 | Confirm NACTVET-related college workflow and permitted evidence exchange | Registry / authorized NACTVET liaison | Certificate tracking |
| DFO-DEC-07 | Approve staff data fields, case restrictions, employment lifecycle source and retention | HR / management | HR implementation |
| DFO-DEC-08 | Approve procurement thresholds, roles, conflict controls and stock/asset authority | Procurement / Finance / management | Procurement and Stores |
| DFO-DEC-09 | Confirm biomedical/technical asset ownership and return-to-service competency matrix | Technical service owner / management | Maintenance workflow |
| DFO-DEC-10 | Confirm whether Library and Student Welfare services exist and are in CMIS scope | Institutional sponsor / service owners | LIB/WEL modules |
| DFO-DEC-11 | Approve field classification, masking, export, recipient and destination policy | Data owners / privacy lead | Reporting and export |
| DFO-DEC-12 | Approve retention schedule, legal-hold process and disposal authority | Records owner / legal adviser / management | Archival and disposal |
| DFO-DEC-13 | Confirm privacy roles, lawful purposes, notices, PDPC obligations and DPIA needs | Institution / qualified Tanzanian privacy adviser | Live data processing |
| DFO-DEC-14 | Approve hosting, encryption, key custody, backup and restore access model | Sponsor / ICT / provider | Deployment and continuity |
| DFO-DEC-15 | Approve privileged access, temporary support and emergency access process | Sponsor / ICT / security owner | Production RBAC |
| DFO-DEC-16 | Approve metric definitions and source-of-truth conflict resolution | Management / domain owners | Management reporting |

## 16. Implementation readiness gate

Do not implement field-level authorization from this document alone. Before a domain is released:
- A named institutional owner and steward have accepted the domain boundary.
- Required fields, definitions, source and sensitivity are approved.
- Role, action, field and record-scope rules are mapped to the companion permission catalogue.
- Cross-department handoffs specify exact minimum payloads and recipients.
- Correction, approval, reversal, retention and legal-hold paths are approved.
- Threat/privacy review and negative test cases are complete.
- API, database query, report, export, notification and background-job enforcement are verified.
- Synthetic-data tests pass and evidence is retained.
- Business owner completes UAT and signs the domain-specific release decision.
- Operational ownership, backup/restore and incident response are ready.

### Sign-off record

| Area | Named institutional reviewer | Decision / conditions | Date |
|---|---|---|---|
| Administration / reference data | Pending | Pending | Pending |
| Admissions & Registry | Pending | Pending | Pending |
| Finance | Pending | Pending | Pending |
| Academic | Pending | Pending | Pending |
| Examinations | Pending | Pending | Pending |
| HR | Pending | Pending | Pending |
| Procurement & Stores | Pending | Pending | Pending |
| Technical / Biomedical services | Pending | Pending | Pending |
| Library (if confirmed) | Pending | Pending | Pending |
| Student Welfare (if confirmed) | Pending | Pending | Pending |
| ICT / security | Pending | Pending | Pending |
| Management / institutional sponsor | Pending | Pending | Pending |
| Privacy / records / legal adviser | Pending | Pending | Pending |

---

**Final status:** This is a proposed data-governance and field-access specification for discovery and review. It is not an approved NEMAHAI policy, legal opinion, production permission model, or evidence that every listed service exists. Do not use live personal data or deploy these permissions until authorized institutional validation, privacy/security review, implementation tests and formal sign-off are complete.
