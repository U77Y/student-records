# NEMAHAI Department Workflow Specifications — Batch 1

**Departments covered:** Administration; Finance; Admissions & Registry; Academic; Examinations.  
**Status:** Detailed discovery specifications — proposed, not approved.  
**Version:** 1.0  
**Parent discovery artifacts:** Business Process Mapping & Workflow Specifications checklist; Institutional Governance & Requirements Traceability checklist.

> **Critical boundary:** These are structured workflow proposals to validate with NEMAHAI. They are not confirmed institutional procedures, approved policies, legal interpretations, or production requirements. All decision criteria, thresholds, deadlines, grading rules, fee schedules, approval authorities and retention rules must be confirmed by authorized process owners. No live-data access or production use is authorized.

## 1. Specification conventions

### 1.1 Status labels
- **Confirmed context:** Explicitly established project context, such as NACTVET being responsible for official certificate issuance.
- **Proposed flow:** A safe workflow pattern for discussion; requires process-owner validation.
- **Open decision:** A policy, authority, data or operational detail not yet confirmed.
- **Control requirement:** A safeguard that must be designed and tested if the related workflow is approved.

### 1.2 Common workflow record
Each workflow below identifies purpose, trigger, actors, proposed steps, decisions, states, records, exceptions, controls, acceptance scenarios and discovery questions. Map each workflow to stable requirement IDs in the requirements traceability matrix after NEMAHAI confirms it.

### 1.3 Common states
The labels Draft, Submitted, Under Review, Returned, Approved, Rejected, Completed and Cancelled are illustrative only. A workflow owner must approve the actual state names and transitions. Do not implement these labels as policy without confirmation.

### 1.4 Common cross-cutting controls
- Authenticate every user and enforce server-side authorization on every protected operation.
- Scope data by institution, campus and department according to approved access policy.
- Separate creation, verification, approval and publication where duties conflict.
- Record actor, timestamp, action, reason and relevant before/after values for consequential changes.
- Preserve an auditable history; use controlled correction/reversal rather than silent overwrite.
- Validate inputs server-side and make duplicate submissions safe to handle.
- Minimize personal data and restrict sensitive documents and exports.
- Provide accessible, mobile-usable interfaces and safe recovery from interrupted sessions.
- Use synthetic test data until lawful access and institutional approval for real data are established.

---

# 2. Administration Department

## ADM-WF-01 — Institutional correspondence intake and routing

**Purpose:** Track incoming correspondence and assign it to an accountable office without losing ownership or response history.

**Trigger:** A correspondence item is received through an institution-approved channel.

**Actors:** Receiving officer; registry/administrative clerk (if applicable); assigned office/owner; authorized reviewer; management recipient.

**Proposed flow:**
1. Receiving officer records minimum metadata: received date, channel, sender category, subject/reference, confidentiality classification and attachment reference.
2. System generates a unique tracking reference and records the receiving actor.
3. Authorized clerk classifies the item and proposes a responsible office and due date if policy defines one.
4. Authorized supervisor reviews routing where required.
5. Assigned office acknowledges ownership and records actions or requests clarification.
6. Draft response is prepared and reviewed under the institution's delegation rules.
7. Authorized person dispatches the response using an approved channel and records dispatch evidence.
8. Clerk closes the item only after required response/closure evidence is recorded.

**Decision points:** Confidential/restricted classification; correct receiving office; reassignment; response approval; closure eligibility.

**Illustrative states:** Received → Registered → Routed → In Progress → Awaiting Review → Responded → Closed. Returned, Reassigned and Cancelled may be needed after validation.

**Records/evidence:** Tracking ID, metadata, routing history, response versions, approval evidence, dispatch reference and closure reason.

**Exceptions:** Duplicate correspondence; wrong recipient; missing attachment; urgent matter; confidential envelope; external delivery failure; item requiring legal/management escalation.

**Controls:** Restrict confidential correspondence; do not expose sensitive subject lines on general dashboards; preserve routing and response history; prevent unauthorized closure or backdating.

**Acceptance scenarios:**
- An authorized clerk registers an item and receives a unique reference.
- An unauthorized user cannot view restricted correspondence.
- Reassignment preserves previous owner and action history.
- A failed dispatch cannot be marked as successfully delivered without evidence.
- A closed item remains searchable to authorized auditors.

**Open decisions:** Approved channels; classification scheme; responsible offices; response deadlines; who can approve and dispatch; physical-mail handling; retention and archive rules.

## ADM-WF-02 — Management decision and approval register

**Purpose:** Maintain a traceable record of management decisions and their assigned actions.

**Trigger:** An authorized meeting or decision-making authority produces a decision requiring follow-up.

**Actors:** Meeting secretary; decision owner; authorized approver/chair; action assignee; reviewer/auditor.

**Proposed flow:**
1. Secretary creates a decision record with meeting/reference, date, agenda item and source document.
2. Draft decision wording is entered with status clearly marked Draft.
3. Authorized chair/authority reviews and confirms the decision record.
4. Each action is assigned to an accountable owner with an agreed due date, if one is approved.
5. Assignees update progress and attach evidence.
6. Secretary or designated reviewer checks completion evidence.
7. Authorized authority closes, reopens or supersedes the action with a recorded reason.

**Decision points:** Whether a statement is a formal decision or discussion note; approval of wording; action reassignment; acceptance of completion evidence.

**Illustrative states:** Draft → Submitted for Confirmation → Confirmed → Action Assigned → In Progress → Evidence Submitted → Verified → Closed.

**Records/evidence:** Meeting reference, decision text, authority, action owner, due date, status history, evidence, review and closure.

**Exceptions:** Disputed minutes; confidential decision; absent action owner; overdue action; superseded decision; correction to published minutes.

**Controls:** Only authorized users confirm formal decisions; changes to confirmed records require correction workflow and audit; restrict confidential decisions; do not treat an action as complete solely because its assignee says so if independent verification is required.

**Acceptance scenarios:** Unconfirmed drafts are visibly distinguished; unauthorized users cannot confirm decisions; revised wording preserves prior version and reason; overdue actions appear only to permitted users.

**Open decisions:** Formal decision authority; meeting types; confidentiality categories; action escalation; evidence standards; archive/retention.

## ADM-WF-03 — Institutional document and policy version control

**Purpose:** Manage controlled institutional documents so staff can identify the current approved version.

**Trigger:** A new policy, procedure, form or controlled document is proposed, revised, approved or retired.

**Actors:** Document owner; author; reviewer; approving authority; document controller; staff readers.

**Proposed flow:**
1. Owner registers document title, type, owner, scope, version and current status.
2. Author creates a draft or submits a proposed revision with change summary.
3. Relevant reviewers comment or request changes.
4. Authorized approver accepts or rejects the revision.
5. Document controller publishes the approved version and marks its effective date as approved.
6. Superseded versions are retained according to approved records rules and clearly labelled.
7. Owner initiates periodic review or withdrawal when needed.

**Decision points:** Whether document is controlled; reviewer list; approval authority; effective date; publication audience; retirement.

**Illustrative states:** Draft → In Review → Returned → Approved → Published → Superseded/Withdrawn.

**Records/evidence:** Version history, authorship, review comments, approval evidence, publication record and supersession links.

**Exceptions:** Conflicting versions; urgent interim instruction; withdrawn approval; missing owner; document with personal/confidential content.

**Controls:** No draft displayed as approved policy; restrict edit rights; preserve version history; show current effective version; prevent unauthorized deletion.

**Acceptance scenarios:** A reader can identify the current approved version; a draft cannot be mistaken for approved policy; superseded version remains traceable; publication action records approver and time.

**Open decisions:** Document categories; approval matrices; effective-date rules; review frequency; repository and retention requirements.

## ADM-WF-04 — Administrative service request and office task routing

**Purpose:** Route routine administrative requests to the correct office with accountability.

**Trigger:** An authorized requester submits an administrative service request.

**Actors:** Requester; receiving clerk; assigned officer; supervisor; service owner.

**Proposed flow:** Submit request → validate required details → classify and route → acknowledge ownership → process or request clarification → review where required → communicate outcome → close with evidence.

**Decision points:** Request category; eligibility under an approved procedure; responsible office; need for supervisor review; closure.

**Records/evidence:** Request ID, requester identity, category, status history, assigned office, action notes, attachments and outcome.

**Exceptions:** Duplicate request; insufficient information; wrong category; request outside institutional scope; urgent or sensitive request.

**Controls:** Role-based visibility; minimum necessary data; no automatic approval of requests that require human authority; full reassignment history.

**Acceptance scenarios:** Requester can see permitted status; staff can access only assigned queues; reassignment retains history; closed request requires outcome.

**Open decisions:** Request categories; service targets; delegation; notification channels; requester eligibility.

---

# 3. Finance Department

## FIN-WF-01 — Student fee assessment and account posting

**Purpose:** Establish how approved fee obligations are calculated, communicated and recorded against a student account.

**Trigger:** An authorized event such as admission, registration, approved programme change or an approved fee adjustment.

**Actors:** Finance officer; authorized fee-schedule owner; Registry/Admissions representative; Finance reviewer; student/account holder (where portal access is approved).

**Proposed flow:**
1. Confirm the student/programme/campus/academic period record from an authoritative source.
2. Retrieve the fee schedule and applicable rules approved for that cohort and period.
3. Calculate proposed charges using only approved components and effective dates.
4. Present the assessment to an authorized reviewer where policy requires.
5. Post the approved charge to the student's account with source, schedule version and actor recorded.
6. Make the account statement available to authorized staff and, if approved, the student.
7. Process corrections through an authorized adjustment/reversal workflow rather than silently editing posted charges.

**Decision points:** Applicable fee schedule; exemptions/scholarships; instalment arrangements; late charges; programme/campus change; approval of adjustment.

**Illustrative states:** Draft Assessment → Under Review → Posted → Partially Settled/Settled/Overdue (only if institution approves these account states).

**Records/evidence:** Student reference, fee schedule/version, components, effective period, calculation, reviewer, posting event and adjustment history.

**Exceptions:** Missing programme data; conflicting student identity; outdated schedule; duplicate assessment; approved exemption; disputed charge.

**Controls:** Fee schedules must be approved and versioned; no developer-created rates; restrict adjustments; audit every posting and reversal; enforce institution/campus scoping.

**Acceptance scenarios:** An unapproved schedule cannot be used to post charges; a correction preserves original and revised values; duplicate trigger does not create duplicate charge; access to another campus is denied unless authorized.

**Open decisions:** Official fee schedules; fee components; academic cohorts; effective dates; exemptions; instalments; penalty policy; account ownership and statement rules.

## FIN-WF-02 — Payment receipt registration and evidence capture

**Purpose:** Record a reported payment and retain evidence pending independent verification.

**Trigger:** A payment is reported through an institution-approved channel or imported from an approved source.

**Actors:** Student/payer (if self-service is approved); cashier/Finance Staff; Finance reviewer; authorized bank/mobile-money reconciliation officer.

**Proposed flow:**
1. Identify the student account using an approved identifier and verify the account context.
2. Capture payment channel, amount, currency, transaction/reference number, payment date and source.
3. Attach or reference supporting evidence only through an approved secure mechanism.
4. Check duplicate references within the approved scope and flag potential duplicates.
5. Save the report as unverified/pending; do not treat it as confirmed revenue yet.
6. Assign it to an authorized verifier/reconciliation queue.
7. Notify the relevant staff or payer of receipt of the report, not confirmation of settlement.

**Decision points:** Valid channel; acceptable evidence; duplicate suspicion; account allocation; manual versus imported transaction.

**Illustrative states:** Reported → Pending Verification → Verified / Rejected / Needs Clarification → Allocated.

**Records/evidence:** Payment report, transaction reference, source, amount, currency, date, student/account reference, evidence pointer and state history.

**Exceptions:** Missing reference; unreadable evidence; duplicate reference; wrong account; partial payment; payment reversal; delayed bank/mobile-money settlement.

**Controls:** Separate payment registration from verification; evidence access restricted; no plaintext credentials or payment-card secrets; idempotent import/reporting; audit all allocation changes.

**Acceptance scenarios:** A reported payment remains unverified until authorized review; duplicate reference is flagged; rejected report requires reason; staff cannot verify their own report where segregation policy requires separation.

**Open decisions:** Accepted payment channels; transaction evidence standard; import formats; allocation rules; evidence storage; verification authority and timelines.

## FIN-WF-03 — Payment verification and reconciliation

**Purpose:** Confirm that reported payments correspond to authoritative transaction evidence and are correctly allocated.

**Trigger:** A payment report enters the verification queue or an approved bank/mobile-money statement is received.

**Actors:** Finance verifier; Finance supervisor; reconciliation officer; bank/payment provider as external source.

**Proposed flow:**
1. Retrieve the pending payment report and authorized source evidence.
2. Compare transaction reference, amount, currency, date, channel and settlement status.
3. Check whether the transaction has already been reconciled or reversed.
4. Verify identity/account allocation using approved matching rules.
5. Record Verified, Rejected or Needs Clarification with reason and evidence reference.
6. Post the verified receipt to the appropriate student account under approved accounting rules.
7. Reconcile unmatched, duplicate, reversed and partially settled items in a controlled exception queue.
8. Reviewer signs off the reconciliation period when required.

**Decision points:** Match confidence; discrepancy tolerance; allocation; partial settlement; reversal; escalation; period close.

**Records/evidence:** Source statement reference, matched transaction, reviewer, decision reason, allocation event, reconciliation batch and exception resolution.

**Exceptions:** Transaction absent from source; amount mismatch; same reference used twice; settlement reversed; wrong payer/account; delayed statement; provider outage.

**Controls:** Verified status requires authoritative evidence; separate preparer and reviewer where required; preserve statement/import provenance; prevent duplicate posting; lock or version closed reconciliation periods according to approved policy.

**Acceptance scenarios:** Unmatched transactions remain exceptions; a reversed transaction cannot remain counted as settled without adjustment; repeated import does not duplicate receipts; only authorized reviewers can finalize reconciliation.

**Open decisions:** Reconciliation frequency; source statement format; matching tolerances; accounting period rules; reviewer authority; treatment of fees/charges and reversals.

## FIN-WF-04 — Student account balance, debt review and clearance

**Purpose:** Provide an accurate, explainable account position and route clearance requests under approved institutional policy.

**Trigger:** Account inquiry, registration/assessment event, clearance request or approved statement cycle.

**Actors:** Finance officer; Finance reviewer; Registry/Admissions; authorized clearance decision-maker; student (where approved).

**Proposed flow:**
1. Build account position from posted charges, verified receipts, approved credits and authorized adjustments.
2. Exclude pending/unverified payment reports from confirmed settlement totals.
3. Display transaction-level explanation and calculation date.
4. Allow staff to flag disputed or unmatched items for investigation.
5. Receive a clearance request and validate the requested purpose.
6. Finance reviews account position and records a recommendation or confirmation according to approved authority.
7. Authorized decision-maker records clearance outcome and any conditions.
8. Preserve clearance history; later changes to the account do not erase the prior decision.

**Decision points:** Balance calculation; disputed charge; pending payment; approved instalment/exemption; clearance eligibility; authorized sign-off.

**Illustrative states:** Requested → Finance Review → Awaiting Evidence → Recommended/Not Recommended → Authorized Decision → Closed.

**Records/evidence:** Account ledger references, calculation breakdown, payment verification, disputes, reviewer, clearance decision and timestamp.

**Exceptions:** Unallocated receipt; pending transaction; disputed fee; approved waiver; account mismatch; late adjustment after clearance.

**Controls:** No hard-coded debt threshold or clearance rule; no clearance solely from a client-side balance; authoritative server calculation; dual review if policy requires; immutable decision history.

**Acceptance scenarios:** Pending payment does not silently reduce confirmed balance; an adjustment changes current balance while preserving history; clearance requires authorized role; staff cannot view restricted accounts outside their scope.

**Open decisions:** Debt definitions; clearance types; eligibility rules; approval authority; instalment/exemption treatment; statement access; dispute resolution.

## FIN-WF-05 — Finance expense request, approval and payment tracking

**Purpose:** Track an expense from request through authorization, supporting evidence, payment and reconciliation if this workflow is within CMIS scope.

**Trigger:** An authorized department submits a request for an institutional expense.

**Actors:** Requesting officer; budget holder; procurement (where applicable); Finance officer; approving authority; payment executor; reviewer.

**Proposed flow:**
1. Requester records purpose, department/campus, amount estimate, category and supporting documents.
2. System checks required fields and routes to the approved budget/authorization workflow.
3. Budget holder checks budget availability if that process and data are approved.
4. Procurement review occurs where required by policy.
5. Authorized approver accepts, rejects or returns the request with reason.
6. Finance records payment details and links the payment evidence.
7. Independent reviewer reconciles the expense against source evidence and any purchase/receipt record.
8. Expense is closed with a complete audit trail.

**Decision points:** Budget availability; procurement requirement; approval limit; supplier validation; payment method; receipt/inspection requirement.

**Illustrative states:** Draft → Submitted → Budget Review → Procurement Review (if required) → Approval → Authorized → Paid → Reconciled/Closed.

**Records/evidence:** Request, category, budget reference, quotation/PO reference where applicable, approvals, invoice/receipt, payment reference and reconciliation.

**Exceptions:** Budget unavailable; missing quotation; supplier dispute; partial delivery; rejected invoice; duplicate payment; cancelled request.

**Controls:** Do not invent thresholds or accounting treatment; segregation of requester/approver/payer; preserve evidence; prevent duplicate payment; link to procurement records where required.

**Acceptance scenarios:** Rejected expense cannot be paid through normal workflow; approver sees relevant evidence; payment record links to approved request; changes after approval require controlled re-approval.

**Open decisions:** Expense categories; budget ownership; procurement thresholds; approval matrix; payment instruments; tax/accounting rules; scope boundary with procurement system.

## FIN-WF-06 — Finance period close and management reporting

**Purpose:** Produce reviewable finance summaries from reconciled, authorized records.

**Trigger:** Approved reporting calendar or management request.

**Actors:** Finance preparer; Finance reviewer; Finance HOD; management reader; auditor (if authorized).

**Proposed flow:**
1. Select approved reporting period and campus/institution scope.
2. Identify unverified payments, unmatched transactions, open disputes and unreconciled expenses.
3. Reconcile source totals and account postings.
4. Generate draft report with metric definitions and source references.
5. Finance reviewer checks totals, exceptions and period boundaries.
6. Authorized owner approves and publishes the report.
7. Corrections create a new version with explanation rather than silently replacing a published report.

**Decision points:** Period cut-off; inclusion/exclusion rules; report approval; treatment of late transactions; publication audience.

**Records/evidence:** Report version, source snapshots/references, calculation definitions, exceptions, reviewer, approver and publication time.

**Exceptions:** Missing statement; late adjustment; duplicate posting; incomplete expense evidence; report mismatch.

**Controls:** Pending/rejected payments separated from verified receipts; tenant/campus filters enforced; export permissions restricted; published reports versioned; formula-injection-safe CSV export if CSV is supported.

**Acceptance scenarios:** Draft report cannot be represented as approved; same filters produce reproducible totals; user cannot export outside authorized scope; corrected report retains previous version and reason.

**Open decisions:** Reporting calendar; chart of accounts; report templates; accounting definitions; period-lock policy; approval and distribution.

---

# 4. Admissions & Registry Department

## REG-WF-01 — Applicant intake and application registration

**Purpose:** Capture and track an applicant's submission for a programme and intake.

**Trigger:** Applicant or authorized staff initiates an application through an approved channel.

**Actors:** Applicant; Admissions clerk; Registry reviewer; authorized admissions decision-maker; ICT support (for account/access issues).

**Proposed flow:**
1. Present approved intake, programme and application instructions.
2. Capture only required applicant details and contact information.
3. Assign a unique application reference.
4. Receive required documents using an approved secure channel and record document status.
5. Validate completeness and flag missing/unclear items.
6. Allow correction or additional evidence through a controlled resubmission process.
7. Route complete application to the authorized eligibility/selection process.

**Decision points:** Intake availability; programme choice; completeness; identity duplicate; document authenticity review; correction acceptance.

**Illustrative states:** Started → Submitted → Completeness Check → Awaiting Applicant → Ready for Review → Closed/Withdrawn.

**Records/evidence:** Application reference, applicant details, programme/intake, document inventory, submission timestamps and correction history.

**Exceptions:** Duplicate application; incorrect programme; missing documents; failed upload; applicant withdrawal; suspected false document.

**Controls:** Minimize personal data; restrict document access; detect likely duplicates without automatic rejection; record manual decision and evidence; protect shared-device sessions.

**Acceptance scenarios:** Each application has a unique reference; incomplete applications are clearly flagged; unauthorized staff cannot access restricted documents; correction preserves earlier submission history.

**Open decisions:** Application channels; required fields/documents; intake calendar; fees; identity checks; duplicate resolution; document review authority.

## REG-WF-02 — Eligibility assessment and selection decision

**Purpose:** Evaluate applications against institutionally approved admission criteria and record the decision.

**Trigger:** An application reaches the approved review-ready state.

**Actors:** Admissions reviewer; programme/department reviewer where applicable; selection committee/authorized authority; Registry clerk.

**Proposed flow:**
1. Reviewer opens an application within their assigned scope.
2. System presents the approved criteria version and verified application evidence.
3. Reviewer records criterion-by-criterion findings and missing evidence.
4. Where policy requires, a second reviewer or committee considers the application.
5. Authorized decision-maker records selected, not selected, waitlisted or request for clarification only if those outcomes are approved.
6. System records rationale, criteria version, reviewers and decision timestamp.
7. Applicant communication is initiated through an approved channel.

**Decision points:** Criteria satisfaction; equivalency; missing/unclear evidence; tie-break; waitlist; appeal/reconsideration.

**Records/evidence:** Criteria version, evidence references, reviewer findings, decision rationale, committee approval and notification record.

**Exceptions:** Conflicting reviewer findings; suspected fraudulent document; appeal; changed criteria; late application; unavailable committee member.

**Controls:** Criteria are versioned and approved before use; no automatic decision based on unapproved thresholds; reviewers cannot alter official criteria; decision audit history retained.

**Acceptance scenarios:** Reviewer sees the applicable criteria version; unapproved criteria cannot be used to finalize a decision; decision change requires reason and authority; applicant cannot view another applicant's record.

**Open decisions:** Entry criteria by programme/intake; equivalencies; selection authority; scoring; appeals; waitlist rules; deadlines.

## REG-WF-03 — Offer, acceptance and enrolment

**Purpose:** Convert an approved admission decision into an enrolled student record after required steps are completed.

**Trigger:** An authorized admission offer is approved.

**Actors:** Admissions officer; applicant; Registry officer; Finance officer (for approved payment confirmation); programme office; authorized approver.

**Proposed flow:**
1. Generate an offer from an approved decision and approved offer template.
2. Record issue date, response deadline if approved, programme, campus and conditions.
3. Applicant accepts, declines or requests clarification through an approved channel.
4. Staff verify completion of required enrolment documents and conditions.
5. Finance confirms required payment status using verified financial data, where policy requires.
6. Registry authorizes enrolment and creates/links the official student record.
7. Assign student identifier using the approved identifier policy.
8. Notify relevant departments of enrolment using minimum necessary information.

**Decision points:** Offer conditions; acceptance; deadline extension; outstanding requirements; financial clearance; enrolment approval.

**Records/evidence:** Offer version, applicant response, conditions, document checks, verified finance reference, enrolment approval and student ID assignment.

**Exceptions:** Offer expired; applicant requests deferral; incomplete documents; payment pending; duplicate existing student; programme no longer available.

**Controls:** Only authorized staff can convert an applicant to an enrolled student; avoid duplicate student records; preserve application-to-student linkage; do not mark pending payment as verified.

**Acceptance scenarios:** Enrolment cannot bypass required approval; duplicate identity triggers review; student record links to source application; changes to programme/campus are audited.

**Open decisions:** Offer validity; acceptance methods; enrolment conditions; student ID format; deferral/withdrawal rules; finance clearance requirements.

## REG-WF-04 — Student master record correction and lifecycle update

**Purpose:** Maintain accurate student records while protecting the integrity of official identity and academic history.

**Trigger:** Authorized student/staff correction request or an approved lifecycle event.

**Actors:** Student/requester; Registry clerk; Registry reviewer; authorized approver; affected department.

**Proposed flow:**
1. Receive a correction request identifying the record and field to be reviewed.
2. Capture reason and supporting evidence only as required.
3. Validate requester's identity and authority through an approved process.
4. Registry compares request against authoritative evidence.
5. Authorized reviewer accepts, rejects or requests clarification.
6. If approved, update the current value through a controlled change event.
7. Preserve previous value, new value, reason, evidence reference, actor and approval.
8. Notify affected offices where the approved process requires it.

**Decision points:** Whether requested field can be changed; acceptable evidence; need for higher-level approval; downstream impacts.

**Records/evidence:** Request, field identifier, old/new values, reason, evidence, reviewer, approval and downstream notification.

**Exceptions:** Conflicting evidence; disputed identity; duplicate record; request affecting published academic results; unauthorized request.

**Controls:** No direct self-service editing of official identity fields; protect sensitive documents; preserve audit history; prevent silent edits to published results or financial records.

**Acceptance scenarios:** Approved correction retains prior value and audit; unauthorized request is denied; disputed correction remains unresolved; linked reports reflect current approved value while history remains traceable.

**Open decisions:** Which fields can be corrected; evidence requirements; approval matrix; name/identity change procedure; lifecycle event definitions; retention.

## REG-WF-05 — Student transfer, deferment, withdrawal and completion status

**Purpose:** Record approved student lifecycle changes and coordinate their downstream effects.

**Trigger:** A student request or authorized institutional event initiates a lifecycle change.

**Actors:** Student/requester; Registry; Academic; Finance; Student Welfare (where relevant and permitted); authorized decision-maker.

**Proposed flow:**
1. Register the request/event and identify the student and programme.
2. Validate request completeness and applicable policy.
3. Obtain required departmental input (academic standing, financial position or other approved checks).
4. Authorized decision-maker records approval/rejection and rationale.
5. Registry updates the official lifecycle status using an approved status model.
6. Notify only departments that need the change to perform their duties.
7. Record effective date and any conditions.
8. Preserve the student's historical enrolment and academic records.

**Decision points:** Eligibility; outstanding obligations; effective date; return/re-entry; transfer destination; exceptions.

**Records/evidence:** Request, reviews, decision, effective date, current status, historical status transitions and notifications.

**Exceptions:** Conflicting departmental recommendations; late request; missing evidence; student unreachable; status reversal.

**Controls:** No destructive deletion of student history; status changes require authority; privacy-limited interdepartmental notifications; preserve academic and finance records according to approved policy.

**Acceptance scenarios:** Lifecycle transition records actor and authority; prior status remains visible to authorized users; rejected request does not alter official status; downstream users receive only permitted information.

**Open decisions:** Available lifecycle statuses; criteria; effective-date rules; re-entry; transfer agreements; cross-campus process; appeal.

---

# 5. Academic Department

## ACA-WF-01 — Programme and curriculum structure management

**Purpose:** Maintain approved programme structures and their effective versions.

**Trigger:** New programme/curriculum proposal, approved revision or scheduled academic-year setup.

**Actors:** Academic officer; programme coordinator; department/HOD; academic committee/authorized approver; Registry; Examinations.

**Proposed flow:**
1. Register programme proposal or curriculum revision with source and version.
2. Capture programme structure, modules/courses, credits/contact hours and prerequisites only where official policy defines them.
3. Identify affected cohorts and effective academic periods.
4. Programme/department reviewers validate content and dependencies.
5. Authorized academic authority approves or rejects the version.
6. Publish approved version to authorized academic and registry users.
7. Link students/cohorts to the correct curriculum version without retroactively changing historical records.
8. Manage future revisions through a new version and impact review.

**Decision points:** Approval authority; effective cohort; equivalency; transitional arrangements; module replacement.

**Records/evidence:** Programme version, source policy, reviewers, approval, effective cohort and change history.

**Exceptions:** Conflicting curriculum copies; late revision; student mid-programme; discontinued module; external accreditation change.

**Controls:** Only approved curriculum versions used for official progression; preserve historical curriculum mapping; restrict editing; audit all changes.

**Acceptance scenarios:** Historical cohort remains linked to its approved version; draft revision is not visible as active curriculum; approval evidence is required to publish.

**Open decisions:** Programme catalogue; authoritative curriculum sources; credits/contact hours; prerequisites; effective dates; approval authorities; external regulator requirements.

## ACA-WF-02 — Lecturer allocation and teaching timetable

**Purpose:** Allocate teaching responsibilities and publish a controlled timetable.

**Trigger:** Approved academic calendar, semester/term planning or an authorized timetable change.

**Actors:** Academic planner; programme coordinator; HOD; lecturer; room/lab coordinator; authorized reviewer.

**Proposed flow:**
1. Load approved programme/course offerings and available lecturer/resource data.
2. Draft lecturer allocations and timetable sessions.
3. Check workload, qualifications, room/lab capacity and timetable conflicts using approved rules.
4. Route conflicts for resolution by the responsible academic owner.
5. Authorized reviewer approves the schedule.
6. Publish the current timetable to authorized staff and students where approved.
7. Record amendments with reason, effective time and notification history.

**Decision points:** Lecturer suitability; workload limits; room/lab conflicts; clinical/practical placement; schedule change approval.

**Records/evidence:** Course offering, lecturer allocation, timetable version, conflict checks, approval and change log.

**Exceptions:** Lecturer absence; room unavailable; equipment failure; placement change; overlapping sessions; late enrolment.

**Controls:** Qualification/workload rules must be approved; avoid unauthorized timetable publication; preserve previous version; restrict personal staff information.

**Acceptance scenarios:** Conflicting allocation is flagged; only approved timetable is published; amendment records who changed it and why; affected users receive approved notification.

**Open decisions:** Academic calendar; workload limits; room/lab rules; lecturer qualifications; timetable authority; clinical placement process.

## ACA-WF-03 — Attendance capture and review

**Purpose:** Record and review student participation using institution-approved attendance rules.

**Trigger:** A scheduled teaching, practical, clinical or other approved learning session takes place.

**Actors:** Lecturer/instructor; student; programme coordinator; HOD/authorized reviewer; Registry/Examinations (if attendance affects eligibility).

**Proposed flow:**
1. Retrieve the approved session roster.
2. Authorized instructor records attendance using the approved method.
3. System validates session, date, class and instructor authority.
4. Instructor submits the register.
5. Corrections after submission require reason and authorized review.
6. Coordinator reviews anomalies and resolves disputed entries.
7. Approved attendance summary is made available to permitted users and downstream processes.

**Decision points:** Attendance categories; late arrival; excused absence; correction authority; eligibility impact.

**Records/evidence:** Session ID, roster version, attendance entries, instructor, submission time, corrections and approval.

**Exceptions:** Offline session; absent instructor; duplicate session; wrong roster; disputed attendance; device/connectivity failure.

**Controls:** No attendance backdating without traceable reason; role and session scope checks; preserve submitted version; avoid using attendance as eligibility criterion until approved policy is configured.

**Acceptance scenarios:** Instructor can record only assigned sessions; correction preserves original and reason; duplicate session submission is detected; unapproved attendance rules cannot block exam eligibility.

**Open decisions:** Attendance categories; evidence; minimum attendance rules; correction windows; offline process; integration with exam eligibility.

## ACA-WF-04 — Practical, laboratory and clinical placement tracking

**Purpose:** Coordinate practical or clinical learning activities and record approved completion evidence.

**Trigger:** Approved programme requirement or placement schedule.

**Actors:** Academic coordinator; placement officer; lecturer/supervisor; student; host facility supervisor (where applicable); authorized reviewer.

**Proposed flow:**
1. Identify the cohort, placement requirement and approved learning outcomes.
2. Confirm placement site, capacity, supervisor and schedule.
3. Assign students under approved placement criteria.
4. Communicate placement instructions and permitted contact details.
5. Supervisor records attendance and competency evidence using approved forms.
6. Academic reviewer checks completeness and resolves exceptions.
7. Record approved completion status and link evidence to the student's academic record.

**Decision points:** Placement suitability; supervisor approval; safety requirements; reassignment; competency sign-off.

**Records/evidence:** Placement, site, schedule, supervisor, attendance, competency evidence, feedback and review outcome.

**Exceptions:** Site cancellation; student absence; supervisor unavailable; incomplete logbook; safety incident; disputed competency.

**Controls:** Limit access to sensitive placement/health-related information; no automated clinical competence decision; only authorized assessors sign off; preserve evidence and correction history.

**Acceptance scenarios:** Student sees only own approved placement information; supervisor can submit only assigned cohort records; competency sign-off requires authorized reviewer; incident details are restricted.

**Open decisions:** Programmes requiring placement; approved sites; learning outcomes; supervisor qualifications; logbook format; incident reporting and retention.

## ACA-WF-05 — Academic progression and performance review

**Purpose:** Provide a traceable review of a student's academic standing based on approved academic rules.

**Trigger:** Approved assessment results or scheduled progression review.

**Actors:** Academic officer; programme coordinator; HOD; Examinations; authorized academic committee; Registry.

**Proposed flow:**
1. Retrieve approved results and the curriculum version applicable to the student.
2. Apply only institution-approved progression rules and prerequisite relationships.
3. Generate a draft progression view with source result references.
4. Academic reviewer checks exceptions and missing results.
5. Authorized authority records progression decision and rationale.
6. Registry updates the official progression status after approval.
7. Notify affected offices and student only through approved channels.

**Decision points:** Progression criteria; missing/incomplete results; repeat/resit; interruption; appeal; curriculum transition.

**Records/evidence:** Student/cohort, curriculum version, result references, rule version, reviewer, decision and approval.

**Exceptions:** Result under review; disputed mark; incomplete assessment; curriculum change; appeal; missing external evidence.

**Controls:** Do not invent pass marks or progression rules; draft calculations are not official decisions; changes to published results follow Examinations authorization; preserve decision history.

**Acceptance scenarios:** Progression uses correct curriculum version; missing result is flagged rather than treated as zero unless policy says so; only authorized role finalizes decision.

**Open decisions:** Progression rules; resit/repeat policy; academic standing categories; committee authority; appeal and notification process.

---

# 6. Examinations Department

## EXM-WF-01 — Assessment and examination schedule setup

**Purpose:** Create and approve an examination schedule consistent with the approved academic calendar and available resources.

**Trigger:** Examination planning period or approved schedule revision.

**Actors:** Examinations officer; Academic coordinator; HOD; room/lab coordinator; authorized examinations authority.

**Proposed flow:**
1. Identify approved courses, cohorts and assessment events.
2. Draft schedule with date, time, duration, venue and responsible staff where applicable.
3. Check room capacity, equipment, invigilator availability and timetable conflicts.
4. Resolve conflicts with relevant academic owners.
5. Submit schedule for approval.
6. Publish approved schedule to permitted users.
7. Record and notify approved amendments with version history.

**Decision points:** Schedule conflicts; venue suitability; special arrangements; rescheduling; publication authority.

**Records/evidence:** Schedule version, course/cohort references, resource assignments, conflict review and approval.

**Exceptions:** Venue unavailable; lecturer/invigilator absence; equipment failure; timetable collision; emergency closure.

**Controls:** Draft schedule clearly marked; only approved version published; changes audited; sensitive special arrangements restricted.

**Acceptance scenarios:** Conflict is flagged; unapproved schedule is not shown as final; schedule amendment retains previous version and reason.

**Open decisions:** Examination calendar; duration rules; room capacity; invigilator assignment; special arrangements; approval authority.

## EXM-WF-02 — Examination eligibility and permit/ID control

**Purpose:** Determine and communicate examination eligibility under formally approved institutional rules.

**Trigger:** Examination registration window or scheduled eligibility check.

**Actors:** Examinations officer; Registry; Finance (only if policy requires verified financial clearance); Academic coordinator; authorized decision-maker; student.

**Proposed flow:**
1. Identify student, programme, cohort and examination event.
2. Retrieve relevant approved academic and administrative conditions.
3. Retrieve finance status only if an approved policy requires it; use verified financial records, not unverified payment claims.
4. Run a draft eligibility check with each condition and source displayed.
5. Route exceptions and disputed records to the responsible department.
6. Authorized Examinations authority reviews the case and records eligible, not eligible or pending decision.
7. Generate examination permit/ID only after authorized approval, if this is the institution's process.
8. Record issuance, reissue, revocation or correction with reason and actor.

**Decision points:** Eligibility rules; financial clearance requirement; attendance condition; outstanding assessment; exception/appeal; permit approval.

**Records/evidence:** Student/exam reference, rule version, academic/finance source references, exception resolution, eligibility decision and permit issuance history.

**Exceptions:** Pending payment; disputed balance; missing result; attendance correction; identity mismatch; late registration; lost permit.

**Controls:** Never hard-code unconfirmed eligibility conditions; pending payment is not verified payment; no automatic denial on incomplete data; authorized human review for exceptions; preserve permit history.

**Acceptance scenarios:** Eligibility output identifies each rule/source; pending evidence creates a review state, not a false pass/fail; only authorized role issues permit; reissue preserves previous permit history.

**Open decisions:** Eligibility criteria; role of debt/fees; attendance and assessment conditions; ID format; special cases; appeal; permit issuer and validation method.

## EXM-WF-03 — Mark entry, moderation and approval

**Purpose:** Capture assessment marks with controlled review and approval before official publication.

**Trigger:** Assessment marking is completed and authorized mark-entry window opens.

**Actors:** Lecturer/marker; second marker/moderator (if required); course coordinator; HOD; authorized examinations approver; Registry.

**Proposed flow:**
1. Open the correct assessment, course, cohort and student roster.
2. Authorized marker enters marks against the approved assessment structure and maximum values.
3. System validates permitted range and completeness based on approved rules.
4. Marker submits the mark sheet; subsequent editing is restricted.
5. Moderator/reviewer checks anomalies and samples or all marks according to approved policy.
6. Discrepancies are returned with comments or escalated for resolution.
7. Authorized authority approves the result set.
8. Approved results are transferred to the publication workflow with a locked version reference.

**Decision points:** Assessment weight; maximum marks; moderation sample; discrepancy resolution; approval authority; correction after approval.

**Records/evidence:** Assessment definition/version, marker identity, marks, submission, moderation comments, approvals and version history.

**Exceptions:** Missing mark; absent student; late submission; duplicate entry; mark outside range; marker dispute; system outage.

**Controls:** Server-side validation; role/course assignment checks; separation of marker and approver where required; no silent changes after submission; all corrections carry reason and approval.

**Acceptance scenarios:** Unauthorized marker cannot edit course marks; out-of-range mark is rejected; submitted sheet is protected from unapproved edits; correction creates traceable new version.

**Open decisions:** Assessment components/weights; marking scales; absent/missing categories; moderation policy; approval matrix; correction authority.

## EXM-WF-04 — Result publication and student access

**Purpose:** Publish only approved examination results to authorized audiences.

**Trigger:** Formal approval of a result set for publication.

**Actors:** Examinations officer; authorized approver; Registry; student; ICT support.

**Proposed flow:**
1. Confirm result set approval and version.
2. Check publication scope, cohort, programme and academic period.
3. Verify that unresolved holds or corrections are handled according to approved policy.
4. Authorized officer publishes the approved version.
5. System records publication event, actor, time and version.
6. Students access only their permitted results through an approved channel.
7. Corrections after publication follow the formal result-correction workflow and create a new publication version.

**Decision points:** Publication authorization; audience; release timing; withheld results; correction/republication.

**Records/evidence:** Approved result version, publication approval, publication event, access logs where appropriate and correction history.

**Exceptions:** Wrong cohort selected; accidental publication; result dispute; delayed approval; portal unavailable.

**Controls:** Draft/unapproved results are never exposed as official; enforce per-student authorization; bulk exports restricted; publication and correction fully audited.

**Acceptance scenarios:** Student cannot view another student's results; unapproved result cannot be published; correction creates a new version and reason; authorized staff can identify which version was published.

**Open decisions:** Publication authority; release calendar; result visibility; withheld-result rules; portal access; notification method; correction process.

## EXM-WF-05 — Result correction, appeal and re-marking

**Purpose:** Process challenges or corrections to examination results without erasing the original decision history.

**Trigger:** A student/staff request, verified data-entry error or authorized review identifies a potential result issue.

**Actors:** Student/requester; Registry/Examinations clerk; marker; moderator; HOD; authorized appeals/academic authority.

**Proposed flow:**
1. Register the request with result reference, reason and date.
2. Validate requester identity and whether the request is within the approved process.
3. Route to the appropriate reviewer without exposing unrelated student records.
4. Retrieve original approved mark sheet and evidence.
5. Review arithmetic/data-entry or academic grounds under approved policy.
6. Record recommendation and supporting evidence.
7. Authorized authority approves or rejects correction/appeal.
8. If approved, create a corrected result version, retain original and link the decision.
9. Republish only through the approved publication workflow.

**Decision points:** Admissibility; correction versus re-marking; reviewer assignment; appeal authority; outcome and effective date.

**Records/evidence:** Request, original result version, review notes, evidence, decision, corrected version and publication history.

**Exceptions:** Late request; missing original evidence; conflict of interest; disputed moderation; repeated appeal; request concerns identity rather than mark.

**Controls:** No direct editing of published marks; conflict-of-interest review; preserve original value and reason; limit sensitive appeal documents; only authorized authority approves outcome.

**Acceptance scenarios:** Original result remains retrievable; unauthorized user cannot change mark; approved correction is traceable and republished; rejected request retains reason and evidence.

**Open decisions:** Appeal window; grounds; fees if any; reviewers; re-marking process; final authority; notification and retention.

## EXM-WF-06 — Transcripts, statements and certificate tracking handoff

**Purpose:** Coordinate approved academic record outputs and the internal tracking of certificate-related requests without misrepresenting regulatory authority.

**Confirmed context:** NACTVET is responsible for official certificate issuance/verification. NEMAHAI's internal process may cover student clearance, records, requests, approvals, submission tracking and receipt/verification records. The exact NACTVET process and any available integration remain to be confirmed.

**Trigger:** Student requests an academic statement/transcript or an internal certificate-related tracking request is initiated.

**Actors:** Student; Registry; Examinations; Finance (only for approved clearance checks); authorized institutional approver; NACTVET as external authority where applicable.

**Proposed flow:**
1. Register request type and identify the student and relevant cohort.
2. Verify academic record approval and identity under institutional procedure.
3. Check any required internal clearance using approved rules and verified source records.
4. Route request for authorized institutional review.
5. Produce internal transcript/statement only under approved institutional authority and template.
6. For certificate tracking, record internal readiness, request/dispatch reference and NACTVET status only when supported by authoritative evidence.
7. Record receipt or verification evidence from the appropriate official source.
8. Communicate status without implying the college itself issued an NACTVET certificate.

**Decision points:** Document type; internal clearance; transcript approval; certificate request eligibility; external submission; status evidence.

**Records/evidence:** Request, academic approval reference, clearance reference, internal dispatch/receipt reference, NACTVET evidence and communication history.

**Exceptions:** Academic record incomplete; disputed mark; clearance unresolved; external processing delay; no official verification response; lost document.

**Controls:** Separate internal institutional documents from official NACTVET certificates; do not fabricate external status; restrict identity documents; no claim of direct NACTVET integration without verified interface and approval.

**Acceptance scenarios:** System labels internal transcript separately from external certificate; status is updated only with evidence; user cannot mark certificate issued without authorized source evidence; full request and handoff history remains auditable.

**Open decisions:** Which outputs NEMAHAI is authorized to produce; approved templates; clearance rules; NACTVET submission method; status evidence; student communication; integration feasibility.

---

# 7. Cross-department handoff specifications

## XWF-01 — Admissions to Registry to Finance to Academic
- Admissions decision and offer must have a traceable reference.
- Registry enrolment must link to the source application and approved student identifier.
- Finance receives only the minimum information required to assess the account.
- Academic receives the approved programme/cohort/curriculum linkage.
- Each receiving department acknowledges or flags missing/contradictory data.
- Open decision: exact handoff triggers, required fields and authoritative owner for each field.

## XWF-02 — Finance clearance to Examinations
- Examinations may request a finance status only if NEMAHAI policy requires it.
- Finance supplies an authorized, timestamped status/reference, not unrestricted account details.
- Pending/unverified payments remain distinct from verified receipts.
- Examinations applies its approved eligibility rules and records the decision.
- Open decision: whether financial clearance is a condition of examination eligibility and who authorizes exceptions.

## XWF-03 — Academic results to Examinations to Registry
- Academic assessment data is submitted under course/assessment authority.
- Examinations coordinates moderation, approval and official publication if that is the approved responsibility model.
- Registry consumes approved results for progression and official student record functions.
- Corrections must propagate as versioned events, not silent overwrites.
- Open decision: precise division of duties between Academic, Examinations and Registry.

## XWF-04 — Internal clearance and NACTVET certificate tracking
- College departments provide internal records and clearance evidence under approved policy.
- Authorized institutional staff submit or track requests through the confirmed external process.
- NACTVET remains the official certificate issuer/verifier.
- The CMIS records external status only when supported by authoritative evidence.
- Open decision: exact NACTVET process, data exchange, reference format and any available integration.

---

# 8. Requirements and acceptance traceability register

Populate this register after process-owner interviews. IDs below are placeholders for the discovery team, not approved institutional requirements.

| Placeholder ID | Workflow | Requirement to validate | Evidence needed | Owner |
|---|---|---|---|---|
| ADM-01 | ADM-WF-01 | Correspondence tracking and routing | Existing register/sample process | Administration |
| ADM-02 | ADM-WF-02 | Management decision/action register | Approved minutes/decision procedure | Administration |
| ADM-03 | ADM-WF-03 | Controlled document versions | Document control policy | Administration |
| FIN-01 | FIN-WF-01 | Approved fee assessment | Fee schedule and approval evidence | Finance |
| FIN-02 | FIN-WF-02 | Payment reporting and evidence | Payment channels and receipt process | Finance |
| FIN-03 | FIN-WF-03 | Payment verification/reconciliation | Statements and reconciliation procedure | Finance |
| FIN-04 | FIN-WF-04 | Account balance and clearance | Debt/clearance policy | Finance |
| FIN-05 | FIN-WF-05 | Expense approval and payment | Expense and procurement policy | Finance |
| FIN-06 | FIN-WF-06 | Period close and reporting | Approved report definitions | Finance |
| REG-01 | REG-WF-01 | Applicant intake | Application form and intake procedure | Admissions/Registry |
| REG-02 | REG-WF-02 | Eligibility and selection | Approved entry criteria | Admissions |
| REG-03 | REG-WF-03 | Offer and enrolment | Offer/enrolment policy | Registry |
| REG-04 | REG-WF-04 | Student record correction | Identity/record correction procedure | Registry |
| REG-05 | REG-WF-05 | Student lifecycle changes | Transfer/deferral/withdrawal rules | Registry |
| ACA-01 | ACA-WF-01 | Curriculum version management | Approved curricula | Academic |
| ACA-02 | ACA-WF-02 | Lecturer/timetable allocation | Calendar and allocation policy | Academic |
| ACA-03 | ACA-WF-03 | Attendance records | Attendance policy and registers | Academic |
| ACA-04 | ACA-WF-04 | Practical/clinical placements | Placement requirements and forms | Academic |
| ACA-05 | ACA-WF-05 | Academic progression | Approved progression rules | Academic |
| EXM-01 | EXM-WF-01 | Examination schedule | Examination calendar/procedure | Examinations |
| EXM-02 | EXM-WF-02 | Examination eligibility | Approved eligibility rules | Examinations |
| EXM-03 | EXM-WF-03 | Mark entry/moderation | Assessment and moderation policy | Examinations |
| EXM-04 | EXM-WF-04 | Result publication | Publication authorization procedure | Examinations |
| EXM-05 | EXM-WF-05 | Result correction/appeal | Appeal/correction policy | Examinations |
| EXM-06 | EXM-WF-06 | Transcript/certificate tracking | Document authority and NACTVET process | Registry/Examinations |

---

# 9. Process-owner interview and evidence checklist

For each workflow, ask the process owner to demonstrate the current process using a sanitized example:
1. What event starts the process, and who may initiate it?
2. Which form, register, policy or system is authoritative?
3. Who performs each step, and who has final approval authority?
4. What are the normal, exception and appeal paths?
5. Which fields and documents are genuinely required?
6. What evidence proves that a step or approval occurred?
7. Which campus or department variants exist?
8. What happens when a person, system, payment or external provider is unavailable?
9. Which reports or notifications are produced, and who may see them?
10. What records must be preserved, corrected or restricted?
11. Which rules are written policy versus informal practice?
12. Who can approve the future workflow and its acceptance tests?

Evidence to request, subject to authorization and data minimization:
- Current blank forms and sanitized completed examples.
- Approved policy/procedure versions and decision matrices.
- Sanitized register extracts or screenshots with personal identifiers removed.
- Existing report templates and definitions.
- Process owner and reviewer confirmation.
- Known exception examples with confidential details removed.

---

# 10. Batch 1 implementation-readiness gate

A workflow is not ready for implementation merely because it appears in this document. Before implementation:
- The relevant NEMAHAI process owner validates the current-state map.
- The future-state flow is approved or clearly marked as a proposal.
- Role and approval authority are documented.
- Policy rules and data sources are authoritative and versioned.
- Exceptions, corrections and audit requirements are specified.
- Privacy/security and campus boundaries are reviewed.
- Each requirement has testable acceptance criteria and a named institutional validator.
- Dependencies on other departments and external providers are recorded.
- Unresolved high-impact questions are closed or explicitly accepted by an authorized decision-maker.
- Scope, cost, schedule and operational support implications are reviewed.
- Formal sign-off is recorded before this workflow is baselined for implementation.

**Final status:** Batch 1 is a discovery specification draft. It does not assert that the described flows are NEMAHAI's current process, and it does not authorize live-data access, financial transactions, result publication, certificate issuance, migration, deployment or production use.
