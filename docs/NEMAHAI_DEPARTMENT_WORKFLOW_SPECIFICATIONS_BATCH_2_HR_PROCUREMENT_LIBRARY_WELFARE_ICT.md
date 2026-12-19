# NEMAHAI Department Workflow Specifications — Batch 2

**Departments covered:** Human Resources & Staff Management; Procurement & Stores; Library; Student Welfare; ICT & System Administration.  
**Status:** Detailed discovery specifications — proposed, not approved.  
**Version:** 1.0  
**Prerequisite:** Batch 1 department workflow specifications and the institution-wide process mapping checklist.

> **Important:** This document describes proposed workflows for validation with NEMAHAI process owners. It does not claim these are current institutional procedures or approved policy. All eligibility rules, thresholds, delegations, deadlines, retention periods, employment terms, procurement limits and service targets must be confirmed by authorized NEMAHAI owners. No live data access, operational transaction, migration or production deployment is authorized.

## 1. Specification conventions

- **Confirmed context:** Explicitly established project context.
- **Proposed flow:** A design candidate requiring process-owner validation.
- **Open decision:** An unknown or disputed institutional rule.
- **Control requirement:** A safeguard to include if the workflow is approved.
- **Illustrative states:** Suggested labels only; not approved business policy.

For each workflow, validate trigger, actors, steps, decisions, state transitions, evidence, exceptions, authorization, audit, acceptance scenarios and open questions. Link approved requirements to stable IDs in the project traceability matrix.

## 2. Common controls across Batch 2

1. Enforce server-side authorization for every read, create, update, approval, export and download.
2. Apply institution, campus, department and record-level scope as approved; never rely on hidden UI controls alone.
3. Separate requester, reviewer, approver, custodian and administrator duties where required.
4. Record actor, timestamp, action, reason, affected record and relevant before/after values for consequential actions.
5. Preserve history; use controlled correction, reversal, supersession or closure rather than silent overwrite.
6. Collect only necessary personal information and restrict sensitive documents and exports.
7. Keep policy, configuration and approval matrices versioned with effective dates.
8. Treat integrations and imported records as untrusted until validated and reconciled.
9. Use synthetic data for development and testing until lawful institutional approval is documented.
10. Do not infer legal compliance, regulatory approval or production readiness from completion of a workflow document.

---

# 3. Human Resources & Staff Management

## HR-WF-01 — Staff requisition and recruitment approval

**Purpose:** Track an institutional request to recruit or fill a staff position.

**Trigger:** A department identifies a staffing need or an approved vacancy arises.

**Actors:** Requesting HOD/manager; HR officer; budget/Finance representative where required; authorized management approver; recruitment panel.

**Proposed flow:**
1. Requesting department records role, reason, campus, department, proposed employment type and required qualifications.
2. HR checks completeness, role classification and whether an approved position/vacancy exists.
3. Budget review is requested if institutional policy requires it.
4. HR routes the request to the authorized approving authority.
5. Approved recruitment is assigned a reference and recruitment plan.
6. HR records applicants and recruitment-stage outcomes only through approved access controls.
7. Authorized panel records interview/selection outcome and reasons.
8. HR routes the selected candidate to the offer/onboarding workflow.

**Decision points:** Vacancy approval; budget availability; job description; qualification requirements; selection authority; conflict of interest.

**Illustrative states:** Draft → Submitted → HR Review → Budget Review (if required) → Approval → Recruiting → Selection Review → Closed.

**Records/evidence:** Requisition, job description version, approval, applicant references, panel record, selection decision and audit trail.

**Exceptions:** Vacancy withdrawn; no suitable candidate; disputed selection; missing budget confirmation; duplicate requisition.

**Controls:** Restrict applicant data; record panel membership and conflicts; do not expose one applicant's information to another; preserve decision evidence; do not invent employment conditions.

**Acceptance scenarios:** Unapproved requisition cannot proceed to offer; panel decision records authority; applicant records are visible only to permitted roles; withdrawal retains history.

**Open decisions:** Approved staffing plan; recruitment channels; selection criteria; panel authority; budget approval; records retention; applicant communication.

## HR-WF-02 — Staff onboarding and personnel file

**Purpose:** Establish a controlled personnel record and complete approved onboarding tasks.

**Trigger:** An authorized appointment/engagement decision is accepted.

**Actors:** HR officer; new staff member; hiring manager/HOD; ICT administrator; payroll/Finance contact where applicable; authorized approver.

**Proposed flow:**
1. HR creates a staff onboarding case linked to the approved appointment.
2. Staff member submits only required identity, contact, qualification and employment documents through an approved secure channel.
3. HR checks document completeness and records verification status and verifier.
4. Hiring department confirms role, department, campus, supervisor and start arrangements.
5. ICT receives a minimum-information access request for approved systems and permissions.
6. HR records completion of induction, policy acknowledgements and required training where applicable.
7. Authorized HR reviewer closes onboarding when required steps are complete.
8. Personnel file access is limited to approved HR and management roles.

**Decision points:** Required documents; verification standard; role assignment; induction requirements; access approval; incomplete file handling.

**Records/evidence:** Appointment reference, personnel record, document inventory, verification, onboarding checklist, access request and completion sign-off.

**Exceptions:** Missing document; qualification verification pending; appointment withdrawn; staff member changes department; access request delayed.

**Controls:** Encrypt and restrict sensitive personnel documents; distinguish submitted from verified evidence; do not grant application access solely because a personnel record exists; audit access to restricted files.

**Acceptance scenarios:** Unverified document is clearly marked; staff cannot view another employee's personnel file; access is granted only after approved authorization; onboarding completion records the reviewer.

**Open decisions:** Required fields/documents; verification authorities; onboarding checklist; staff ID format; access request authority; retention and archive policy.

## HR-WF-03 — Contract, appointment and employment-status tracking

**Purpose:** Track employment instruments, effective dates and status changes without replacing the institution's authoritative legal records.

**Trigger:** Appointment, contract issuance, renewal, variation, confirmation, suspension or separation event.

**Actors:** HR officer; staff member; department manager; authorized management approver; legal adviser where institutionally required.

**Proposed flow:**
1. HR registers the employment instrument type, reference, parties, role, department, effective date and expiry/review date where applicable.
2. Authorized reviewer checks that the document matches the approved appointment decision.
3. Staff acknowledgement/signature is recorded through the institution-approved process.
4. HR stores a controlled copy or secure reference to the authoritative document.
5. Renewal or variation is initiated before the relevant date according to an approved reminder policy.
6. Authorized approver confirms changes and HR records the new version.
7. Superseded versions remain traceable and are not presented as current.
8. Employment status changes are recorded only from authorized evidence.

**Decision points:** Instrument type; approval authority; effective date; renewal; variation; status change; access classification.

**Records/evidence:** Contract reference/version, approval, acknowledgement, effective dates, variation history and status evidence.

**Exceptions:** Unsigned document; conflicting versions; late renewal; disputed status; missing approval.

**Controls:** No system-generated legal terms without approved templates; restrict contract visibility; preserve versions; avoid automatic termination or renewal decisions.

**Acceptance scenarios:** Current contract is distinguishable from superseded versions; unauthorized user cannot amend employment status; renewal history remains auditable.

**Open decisions:** Contract categories; approved templates; signatories; renewal workflow; legal review; retention; status vocabulary.

## HR-WF-04 — Professional qualifications, registrations, permits and licences

**Purpose:** Track evidence and expiry/review dates for professional credentials required for designated roles.

**Trigger:** Onboarding, new credential submission, renewal, expiry notification or role change.

**Actors:** Staff member; HR officer; department/HOD; credential verifier; authorized compliance reviewer.

**Proposed flow:**
1. Identify which credentials are required for the staff role based on an approved role/credential matrix.
2. Staff submits credential details and evidence through an approved secure channel.
3. HR records issuer, credential type, reference, issue/expiry dates and verification state.
4. Authorized verifier checks authenticity through the relevant official source or documented process.
5. HR records verified, pending, expired, rejected or not-applicable status as approved.
6. Approved reminders are sent before review/expiry dates.
7. Role or duty assignment review is routed to an authorized manager if a required credential is missing or expires.
8. Renewal evidence creates a new version/history entry.

**Decision points:** Credential required for role; authoritative verification method; validity; expiry handling; escalation authority.

**Records/evidence:** Credential metadata, secure evidence reference, verifier, source/date of verification and status history.

**Exceptions:** Issuer portal unavailable; credential format changes; name mismatch; renewal pending; suspected falsification.

**Controls:** Do not make legal fitness determinations automatically; restrict identity and credential documents; mark verification source and date; never treat an uploaded image as proof of authenticity by itself.

**Acceptance scenarios:** Unverified credential remains pending; expiry date triggers only an approved reminder; status change is auditable; unauthorized role cannot approve verification.

**Open decisions:** Credential matrix; official issuers; verification evidence; reminder timing; escalation policy; access and retention.

## HR-WF-05 — Staff attendance, shifts, leave and absence requests

**Purpose:** Record approved staff attendance and route leave/absence requests under institutional policy.

**Trigger:** Scheduled shift/session, attendance event or staff leave request.

**Actors:** Staff member; supervisor/HOD; HR officer; authorized approver; payroll/Finance (only where approved).

**Proposed flow:**
1. HR or authorized manager configures the approved work schedule and relevant staff assignment.
2. Attendance is captured through an approved method and linked to the correct date/shift.
3. Staff may submit a correction request with reason and evidence if required.
4. Leave request identifies leave type, dates and supporting information required by policy.
5. Supervisor reviews operational coverage and provides recommendation.
6. Authorized approver accepts, rejects or returns the request.
7. HR records approved leave/absence and makes minimum necessary updates to relevant schedules.
8. Any payroll handoff uses an approved, reviewed summary rather than unrestricted HR case details.

**Decision points:** Leave categories; entitlement; approval authority; schedule exceptions; correction; payroll impact.

**Records/evidence:** Schedule version, attendance event, correction request, leave request, decision and change history.

**Exceptions:** Missed attendance capture; shift swap; emergency absence; overlapping leave; disputed attendance; device/network outage.

**Controls:** Do not invent leave entitlements or working-hour rules; restrict medical/supporting documents; preserve original attendance and correction reason; separate approval from request.

**Acceptance scenarios:** Staff can request correction but cannot silently edit submitted attendance; unauthorized supervisor cannot approve another department's leave; rejected leave does not alter approved schedule.

**Open decisions:** Work schedules; attendance method; leave types/entitlements; delegation; correction windows; payroll interface; emergency process.

## HR-WF-06 — Performance review, training and professional development

**Purpose:** Record approved performance and development processes with confidentiality and fair review.

**Trigger:** Approved appraisal cycle, probation review or training request.

**Actors:** Staff member; supervisor; HOD; HR officer; training coordinator; authorized review panel.

**Proposed flow:**
1. HR configures an approved review cycle, role-specific objectives and forms.
2. Staff member and supervisor complete their respective sections.
3. Supervisor records evidence-based feedback and development needs.
4. Staff member may acknowledge or submit a response under the approved procedure.
5. Authorized reviewer finalizes the record and records any follow-up actions.
6. Training request is assessed against approved budget/eligibility rules.
7. Training attendance/completion evidence is attached to the staff development record.
8. Access is limited to staff member and authorized reviewers according to policy.

**Decision points:** Appraisal criteria; reviewer; acknowledgement; appeal; training approval; budget.

**Records/evidence:** Cycle/version, objectives, feedback, acknowledgement, review outcome, training request and completion evidence.

**Exceptions:** Reviewer conflict; staff absent; disputed feedback; incomplete evidence; cancelled training.

**Controls:** Restrict appraisal access; distinguish acknowledgement from agreement; no automated employment decisions; record review changes and reasons.

**Acceptance scenarios:** Staff member cannot alter finalized reviewer assessment; acknowledgement is distinct from approval; unauthorized department cannot access confidential appraisal.

**Open decisions:** Appraisal cycle; criteria; reviewer matrix; appeal process; training budget and approval; retention.

## HR-WF-07 — Staff grievance, disciplinary and confidential case handling

**Purpose:** Provide a restricted case record for authorized HR handling while preserving confidentiality and procedural fairness.

**Trigger:** A grievance, conduct concern or formal HR case is submitted or formally opened.

**Actors:** Staff member/complainant; designated HR case officer; authorized investigator; decision authority; support person/representative where policy allows.

**Proposed flow:**
1. Receive the concern through an approved channel and create a restricted case reference.
2. Classify sensitivity and assign only authorized case handlers.
3. Record allegations/concerns as reported, distinguishing allegation from established finding.
4. Notify relevant parties only as permitted by approved procedure.
5. Record evidence, interviews and actions with provenance and access restrictions.
6. Provide review/response opportunities under the approved process.
7. Authorized decision-maker records findings and outcome with reasons.
8. Record appeal/review and closure status; retain or dispose according to approved schedule.

**Decision points:** Case classification; investigator independence; interim measures; disclosure; decision authority; appeal.

**Records/evidence:** Case reference, restricted documents, action log, evidence provenance, decision, appeal and closure.

**Exceptions:** Conflict of interest; anonymous report; safeguarding concern; retaliation risk; urgent safety issue; external referral.

**Controls:** Strict need-to-know access; separate allegation from finding; audit every access/export; no broad dashboard exposure; no automated guilt/risk scoring; preserve confidentiality and procedural fairness.

**Acceptance scenarios:** Unauthorized staff cannot discover restricted case existence/details; every access is logged; case handler conflict triggers reassignment; allegations are not displayed as proven findings.

**Open decisions:** Approved policy; case authority; representation rights; investigation steps; appeal; external referral; retention and legal hold.

## HR-WF-08 — Staff separation and access revocation handoff

**Purpose:** Coordinate authorized staff exit and timely review of institutional access and assigned assets.

**Trigger:** Authorized resignation, end of appointment, retirement, transfer or other approved separation event.

**Actors:** HR officer; staff member; HOD/manager; ICT administrator; Stores/asset custodian; Finance/payroll; authorized approver.

**Proposed flow:**
1. HR records the approved separation event and effective date.
2. HR identifies relevant handoffs using an approved checklist.
3. HOD confirms work handover and outstanding responsibilities.
4. Stores/asset custodian records return/transfer of assigned property.
5. ICT receives a scoped access-change request and executes it under approved timing and authorization.
6. Finance/payroll receives only necessary status information for its approved close-out process.
7. HR confirms required documents and acknowledgements.
8. Authorized reviewer closes the separation case with unresolved items clearly recorded.

**Decision points:** Effective date; immediate versus scheduled access change; asset return; outstanding obligations; data handover; final approval.

**Records/evidence:** Separation authority, effective date, checklist, asset record, ICT ticket/reference, handover and close-out.

**Exceptions:** Urgent suspension; disputed separation; unreturned asset; active case/legal hold; staff transfer rather than exit.

**Controls:** HR event does not itself grant ICT access; access revocation must be explicitly authorized and logged; preserve institutional records; do not delete staff history or personal data without approved retention process.

**Acceptance scenarios:** ICT access change has a traceable request; unauthorized user cannot initiate high-impact revocation; asset return status remains visible; unresolved items prevent false “complete” status.

**Open decisions:** Separation categories; authority; timing; handover; asset checklist; payroll boundary; legal hold; retention.

---

# 4. Procurement & Stores

## PRC-WF-01 — Procurement plan and purchase requisition

**Purpose:** Capture a department's need and route it through approved procurement planning and authorization.

**Trigger:** Department identifies a requirement for goods, services, equipment or works.

**Actors:** Requesting staff; HOD; Procurement officer; budget owner/Finance; authorized procurement approver.

**Proposed flow:**
1. Requester records item/service description, purpose, quantity, required date, campus and specification reference.
2. HOD validates operational need.
3. Procurement checks whether the request belongs to an approved plan or requires an approved exception.
4. Finance/budget owner checks availability if policy requires.
5. Procurement reviews specification clarity and possible existing stock.
6. Authorized authority approves, rejects or returns the requisition.
7. Approved requisition becomes a traceable sourcing activity.

**Decision points:** Existing stock availability; budget; procurement route; specification; approval threshold; urgency.

**Records/evidence:** Requisition, specification, plan reference, stock check, budget confirmation, approval and status history.

**Exceptions:** Duplicate request; insufficient specification; unavailable budget; urgent request; stock already available.

**Controls:** No invented procurement thresholds or tender rules; requester cannot approve own request where segregation applies; preserve approved specification version; audit all changes after approval.

**Acceptance scenarios:** Unapproved requisition cannot progress to purchase order; stock availability check is recorded; changed specification requires re-review.

**Open decisions:** Procurement plan; thresholds; approval matrix; procurement methods; budget source; urgent purchase exception.

## PRC-WF-02 — Supplier registration and due diligence

**Purpose:** Maintain controlled supplier records and evidence of checks required by approved policy.

**Trigger:** New supplier proposed or existing supplier information requires review.

**Actors:** Supplier contact; Procurement officer; Finance/accounts reviewer; authorized approver; compliance reviewer where applicable.

**Proposed flow:**
1. Capture supplier identity and business contact details required by approved policy.
2. Request required registration, tax, banking or qualification evidence through an approved secure channel.
3. Check for duplicate supplier records and conflicting details.
4. Authorized staff verify evidence against appropriate authoritative sources where available.
5. Record review outcome and any restrictions or conditions.
6. Approver activates, rejects or returns the supplier record.
7. Changes to bank/payment details trigger enhanced independent verification under approved policy.

**Decision points:** Required documents; verification source; duplicate resolution; activation; restricted supplier status; bank detail change.

**Records/evidence:** Supplier profile, document references, verification source/date, approver and change history.

**Exceptions:** Missing documents; name mismatch; duplicate supplier; suspicious bank change; supplier inactive.

**Controls:** Restrict bank details; do not accept emailed change alone as sufficient verification unless approved; preserve old values; segregate supplier setup from payment execution.

**Acceptance scenarios:** Unapproved supplier cannot be selected for restricted procurement route; bank change requires approved verification; duplicate record is flagged for review.

**Open decisions:** Supplier eligibility; required evidence; verification method; approval; sanctions/conflict checks; data retention.

## PRC-WF-03 — Quotation, evaluation and purchase order

**Purpose:** Record sourcing and approval decisions leading to an authorized purchase commitment.

**Trigger:** Approved requisition enters sourcing.

**Actors:** Procurement officer; suppliers; evaluation panel; requesting department; budget owner; authorized approver.

**Proposed flow:**
1. Procurement selects an approved sourcing route.
2. Supplier invitations and quotation submissions are recorded with timestamps.
3. Procurement validates completeness and eligibility under approved rules.
4. Evaluation criteria and panel members are recorded before evaluation.
5. Panel records evidence-based evaluation and recommendation.
6. Authorized approver accepts or rejects recommendation.
7. Purchase order is generated from approved requisition and selected offer.
8. Supplier acknowledgement and any amendment are recorded as versioned events.

**Decision points:** Sourcing method; minimum quotations; evaluation criteria; conflict declarations; award authority; PO amendment.

**Records/evidence:** Requisition, invitation, quotations, evaluation matrix, panel declarations, approval, PO and supplier acknowledgement.

**Exceptions:** No valid quotation; supplier withdrawal; conflict of interest; price/quantity change; cancellation.

**Controls:** Do not hard-code quotation counts or monetary thresholds; restrict commercially sensitive bids; preserve submitted quotations; prevent unauthorized PO alteration.

**Acceptance scenarios:** Evaluation criteria are visible with version; award cannot bypass approval; PO amendment preserves previous version and reason; conflicted evaluator is handled under approved procedure.

**Open decisions:** Procurement methods; quotation rules; evaluation weights; panel authority; thresholds; contract/PO templates; amendments.

## PRC-WF-04 — Goods/service receipt, inspection and acceptance

**Purpose:** Record whether delivered goods or services match an approved order and are accepted by an authorized person.

**Trigger:** Delivery or service completion is reported.

**Actors:** Stores receiver; requesting department; technical inspector; Procurement officer; Finance/accounts reviewer.

**Proposed flow:**
1. Retrieve approved PO/contract and expected items or service milestones.
2. Record delivery reference, date, supplier and received quantities.
3. Inspect condition, specification, serial/batch details and completeness as applicable.
4. Record accepted, partially accepted, rejected or quarantined quantities with evidence.
5. Notify Procurement and Finance of discrepancies.
6. Authorized reviewer confirms acceptance according to policy.
7. Accepted goods move to stock/asset records; service acceptance links to contract milestone.
8. Invoice matching proceeds only against approved receipt/acceptance evidence.

**Decision points:** Inspection criteria; partial delivery; damage; serial/batch capture; acceptance authority; quarantine.

**Records/evidence:** PO, delivery note, inspection checklist, photos/evidence reference, accepted/rejected quantities and reviewer.

**Exceptions:** Wrong item; short delivery; damaged goods; expired batch; missing documentation; service incomplete.

**Controls:** Receiver cannot silently adjust PO; acceptance requires evidence; rejected goods are not counted as available stock; segregation of receiving and payment approval where required.

**Acceptance scenarios:** Short delivery is recorded as partial; rejected item is excluded from usable stock; invoice cannot be treated as fully received without acceptance evidence.

**Open decisions:** Inspection rules; acceptance authority; partial delivery handling; quarantine; service milestone acceptance; discrepancy resolution.

## PRC-WF-05 — Inventory receipt, issue, transfer and stock adjustment

**Purpose:** Maintain traceable stock balances across stores and campuses.

**Trigger:** Accepted receipt, authorized issue, inter-store transfer, return or approved adjustment.

**Actors:** Stores custodian; requesting department; HOD; receiving custodian; stock controller; authorized approver.

**Proposed flow:**
1. Create stock item using approved catalogue/unit-of-measure rules.
2. Record accepted receipt with supplier/PO, quantity, batch/serial and expiry where applicable.
3. Receive department issue request and verify authorization and availability.
4. Custodian records issued quantity, recipient, purpose and destination.
5. For transfer, sending and receiving custodians confirm dispatch and receipt.
6. Record returns, damage, expiry or write-off through an approved adjustment workflow.
7. Reconcile physical count with system balance and submit variances for review.

**Decision points:** Item identity; unit of measure; lot/batch; stock location; issue authority; transfer acceptance; adjustment approval.

**Records/evidence:** Stock ledger events, receipt, issue, transfer, return, count, adjustment reason and approvals.

**Exceptions:** Negative stock attempt; lost item; mismatch; expired batch; damaged item; transfer not acknowledged.

**Controls:** Append-only movement history; no silent quantity edit; scope by store/campus; restrict controlled items; approval for adjustments; distinguish available, reserved, quarantined and expired stock where policy requires.

**Acceptance scenarios:** Transfer reduces source and increases destination only after defined confirmation; adjustment records reason and approver; expired/quarantined stock cannot be issued where control is configured.

**Open decisions:** Item catalogue; costing/valuation; stock minimums; lot/expiry rules; transfer process; stock adjustment authority; campus stores.

## PRC-WF-06 — Asset register and assignment

**Purpose:** Track institutional assets, custody, location, condition and lifecycle events.

**Trigger:** Asset purchase/receipt, assignment, movement, maintenance, loss or disposal.

**Actors:** Stores/asset custodian; ICT/biomedical technical staff where relevant; department manager; assigned staff member; authorized approver.

**Proposed flow:**
1. Create asset record from accepted receipt with unique asset reference.
2. Capture category, make/model, serial number, acquisition reference, location and condition where available.
3. Assign asset to a department, room, campus or named custodian under approved policy.
4. Record acknowledgement of custody if required.
5. Record movement, condition inspection, repair/calibration and return events.
6. Report missing, damaged or retired assets through controlled workflow.
7. Authorized approver records disposal/retirement and links supporting evidence.
8. Preserve asset history for audit and maintenance.

**Decision points:** Asset classification; tag format; custodian; movement authority; maintenance requirement; disposal approval.

**Records/evidence:** Asset ID, receipt reference, serial, assignment, movement, maintenance, inspection, loss and disposal.

**Exceptions:** Missing serial; duplicate tag; asset moved without notice; theft/loss; irreparable equipment; transfer between campuses.

**Controls:** Asset identity must be unique; assignment history preserved; restrict sensitive location data where necessary; disposal requires authority; do not treat stock consumables as serialized assets unless classification says so.

**Acceptance scenarios:** Asset movement retains previous location; duplicate serial/tag is flagged; disposal requires approval and evidence; authorized auditor can reconstruct custody history.

**Open decisions:** Asset classes; tagging; depreciation/valuation boundary; custody acknowledgement; inspection frequency; disposal authority.

## PRC-WF-07 — Equipment maintenance, calibration and service history

**Purpose:** Track maintenance and calibration activities for institutional equipment, including biomedical equipment where applicable.

**Trigger:** Scheduled maintenance/calibration, reported fault, inspection or service event.

**Actors:** Equipment user; department/HOD; biomedical/technical engineer; external service provider; Stores/asset custodian; authorized reviewer.

**Proposed flow:**
1. Select asset and verify identity, location and current service status.
2. Create service request with fault/symptom, priority category under approved policy and safe-use status.
3. Assign qualified internal technician or approved external provider.
4. Record inspection, work performed, parts used, test results and service evidence.
5. For calibration, record reference standard and certificate details where applicable.
6. Authorized technical reviewer checks completion and return-to-service evidence.
7. Update next due date only from approved schedule/rules.
8. Preserve downtime, service and safety history.

**Decision points:** Equipment isolation; technician qualification; external service; calibration standard; return-to-service authority; parts procurement.

**Records/evidence:** Asset ID, fault report, technician, service log, parts, test/calibration evidence, provider and approval.

**Exceptions:** Equipment unsafe; no spare part; provider unavailable; failed calibration; repeat fault; missing asset history.

**Controls:** Do not automatically mark equipment safe/fit for clinical use; only authorized competent personnel approve return-to-service; preserve calibration evidence; restrict patient-related details and use minimum necessary data.

**Acceptance scenarios:** Failed calibration blocks approved return-to-service status where configured; service log links to asset; only authorized technical role closes work order; next due date has source/rule.

**Open decisions:** Equipment criticality; maintenance schedules; calibration requirements; competent-person matrix; service-level targets; safety escalation; record retention.

## PRC-WF-08 — Stocktake, expiry, loss and disposal

**Purpose:** Reconcile physical stock/assets and route discrepancies, expiry and disposal decisions.

**Trigger:** Scheduled count, spot check, expiry review, loss/damage report or disposal proposal.

**Actors:** Stock counter; independent reviewer; Stores custodian; HOD; Finance; authorized disposal approver.

**Proposed flow:**
1. Create a count session with scope, location and authorized counters.
2. Capture physical quantities/condition without exposing expected balances where blind count is required.
3. Compare physical count to system ledger after submission.
4. Investigate variances and record explanation/evidence.
5. Submit adjustments for approval.
6. Identify expired/damaged/quarantined items and restrict issue where approved.
7. Prepare disposal proposal and route through authorized review.
8. Record final disposal evidence and update inventory/asset status.

**Decision points:** Count method; variance threshold; recount; expiry handling; disposal route; accounting treatment.

**Records/evidence:** Count session, counters, observed quantities, variance, investigation, adjustment approval and disposal record.

**Exceptions:** Count disagreement; missing item; expired batch; hazardous/regulated waste; asset under investigation.

**Controls:** Separate count and adjustment approval where required; never delete stock history; hazardous/biomedical waste follows approved specialist procedure; do not invent valuation or disposal rules.

**Acceptance scenarios:** Unapproved adjustment does not change stock ledger; recount preserves first count; disposed item cannot appear as available; audit trail links count to adjustment.

**Open decisions:** Count frequency; variance policy; recount authority; expiry controls; disposal process; waste handling; accounting treatment.

---

# 5. Library

## LIB-WF-01 — Catalogue and collection acquisition

**Purpose:** Maintain a searchable catalogue of physical and digital library resources.

**Trigger:** New resource proposed, received, donated, licensed or withdrawn.

**Actors:** Librarian; acquisition requester; Procurement; authorized library approver; digital resource/licensing owner.

**Proposed flow:**
1. Register acquisition request with title, author/creator, resource type, programme relevance and quantity.
2. Check for existing catalogue duplicates and current edition/format.
3. Route purchase requests through approved procurement workflow where applicable.
4. On receipt, verify item against order/donation evidence.
5. Create catalogue record and unique copy/item identifier.
6. Record location, classification, availability and licensing terms where applicable.
7. Publish permitted catalogue metadata to library users.
8. Withdraw or archive records through controlled process when resource is lost, damaged or superseded.

**Decision points:** Acquisition approval; duplicate; edition; classification; licence; access restrictions.

**Records/evidence:** Acquisition request, supplier/donation, catalogue metadata, item ID, classification and licence reference.

**Exceptions:** Duplicate edition; missing item; damaged delivery; expired digital licence; restricted resource.

**Controls:** Respect licence and copyright conditions; distinguish metadata from licensed content; restrict licensed files; preserve catalogue history.

**Acceptance scenarios:** Each physical copy has a distinct identifier; duplicate catalogue candidates are flagged; expired licence does not remain represented as unrestricted access.

**Open decisions:** Classification standard; acquisition authority; catalogue fields; digital licensing; donations; withdrawal policy.

## LIB-WF-02 — Membership and borrower registration

**Purpose:** Register eligible library users and apply approved borrowing permissions.

**Trigger:** Student/staff membership creation, renewal or status change.

**Actors:** Student/staff; librarian; Registry/HR source owner; authorized library supervisor.

**Proposed flow:**
1. Identify eligible user through an approved authoritative student/staff reference.
2. Retrieve only required identity and status fields.
3. Create library membership or link an existing membership.
4. Apply approved borrower category and borrowing permissions.
5. Record membership activation, expiry or suspension under approved policy.
6. Update eligibility when an authoritative source reports status change.
7. Resolve mismatches through Registry/HR rather than editing the source identity in Library.

**Decision points:** Eligibility; borrower category; membership period; suspension; manual exception.

**Records/evidence:** Membership ID, source reference, category, effective dates and status history.

**Exceptions:** Duplicate membership; inactive student/staff record; identity mismatch; source integration unavailable.

**Controls:** Library cannot alter official student/staff identity; avoid copying unnecessary HR/academic details; restrict borrower records and search.

**Acceptance scenarios:** Ineligible membership is flagged for review; duplicate identity does not create a second active account without approval; membership status change is traceable.

**Open decisions:** Eligibility categories; membership period; integration/source of truth; exceptions; access to borrower history.

## LIB-WF-03 — Loan, return, renewal and reservation

**Purpose:** Track circulation of library items according to approved lending rules.

**Trigger:** Borrower requests loan, return, renewal or reservation.

**Actors:** Borrower; librarian; circulation supervisor; catalogue/stock system.

**Proposed flow:**
1. Verify borrower identity and active membership.
2. Check item availability and any approved restrictions.
3. Apply approved loan duration, quantity limits and borrower category rules.
4. Record issue event, item ID, borrower reference, due date and issuing staff.
5. Record return condition and return time.
6. Process renewal only if approved rules permit and no conflicting reservation exists.
7. Queue reservation and notify next eligible borrower under approved policy.
8. Record overdue status only using approved calendar and grace-period rules.

**Decision points:** Loan eligibility; item restrictions; renewal; reservation priority; overdue calculation.

**Records/evidence:** Item ID, borrower ID, issue/return events, due date, renewal, reservation and staff actor.

**Exceptions:** Item missing; damaged return; membership expired; item reserved; offline circulation; disputed overdue status.

**Controls:** No invented loan periods or fines; each circulation event is auditable; restrict borrower history; prevent concurrent issue of one physical copy to multiple borrowers.

**Acceptance scenarios:** Unavailable item cannot be issued; return closes active loan; renewal preserves previous due date and event; concurrent issue requests are safely serialized.

**Open decisions:** Loan periods; item categories; borrowing limits; renewals; reservation priority; overdue/grace rules; offline procedure.

## LIB-WF-04 — Fines, fees, lost and damaged item resolution

**Purpose:** Track any approved financial or replacement obligation arising from library use.

**Trigger:** An approved policy event such as overdue, loss or damage is reviewed.

**Actors:** Librarian; borrower; library supervisor; Finance; authorized decision-maker.

**Proposed flow:**
1. Record the event and supporting evidence.
2. Determine whether approved policy defines a fee, replacement or waiver route.
3. Calculate a proposed amount only from approved, versioned rules.
4. Route disputed cases or waivers to an authorized reviewer.
5. If a payment is required, send a reference to Finance and rely on verified payment status.
6. Update library case after authoritative Finance confirmation.
7. Record waiver, replacement, payment or closure with reason and actor.

**Decision points:** Liability; amount; waiver; replacement; payment evidence; appeal.

**Records/evidence:** Loan/event, item condition, rule version, proposed amount, approval, Finance reference and outcome.

**Exceptions:** Borrower disputes event; item found after payment; item cannot be replaced; waiver request; payment pending.

**Controls:** Library must not mark a payment as verified; no unapproved fines; separate assessment and waiver approval; preserve disputes and corrections.

**Acceptance scenarios:** Pending payment does not close financial obligation; waiver records authority; unapproved fine rule cannot calculate charges; Finance confirmation is traceable.

**Open decisions:** Fine/replacement policy; rates; waivers; appeal; Finance interface; write-off authority.

## LIB-WF-05 — Digital resource access and licence management

**Purpose:** Control access to subscribed or institution-owned digital resources according to licence terms.

**Trigger:** New subscription/licence, renewal, expiry, access request or licence change.

**Actors:** Librarian; ICT administrator; Procurement/Finance; licence owner; authorized approver; users.

**Proposed flow:**
1. Register provider, resource, licence scope, permitted users, campus, concurrent-user limits and dates.
2. Review licence terms and privacy/security implications.
3. Obtain approved purchase/renewal authorization.
4. Configure access using provider-approved authentication or network controls.
5. Monitor availability and licence expiry without collecting unnecessary user activity.
6. Restrict or disable access when licence expires or authority is withdrawn.
7. Record renewal, amendment or termination and notify users as approved.

**Decision points:** User eligibility; campus scope; authentication; concurrent access; permitted download/printing; renewal.

**Records/evidence:** Licence version, provider, authorized scope, approval, configuration reference and expiry history.

**Exceptions:** Provider outage; account compromise; licence dispute; expired subscription; unauthorized redistribution.

**Controls:** Respect licence restrictions; do not store provider passwords in ordinary records; use approved secrets management; minimize usage analytics and access logs.

**Acceptance scenarios:** Expired licence is not represented as active; access respects authorized user group; licence scope change is auditable.

**Open decisions:** Providers; licence terms; access methods; permitted use; usage monitoring; renewal budget; offboarding.

## LIB-WF-06 — Library inventory and collection audit

**Purpose:** Reconcile catalogue records with physical/digital availability and record losses or corrections.

**Trigger:** Scheduled inventory, audit, reported loss or collection review.

**Actors:** Librarian; independent counter/reviewer; library supervisor; Stores/Finance where needed.

**Proposed flow:**
1. Define collection/location scope and inventory session.
2. Capture observed item IDs and condition.
3. Compare observed items with catalogue and circulation status.
4. Investigate missing, misplaced, duplicate or damaged items.
5. Record proposed catalogue/stock corrections.
6. Obtain approval for write-off/withdrawal where required.
7. Close inventory with exception report and evidence.

**Decision points:** Recount; missing item status; repair; replacement; withdrawal; write-off approval.

**Records/evidence:** Inventory session, item scans, observed location, discrepancy, investigation and approval.

**Exceptions:** Item on loan; item temporarily relocated; missing barcode; duplicate catalogue record; inaccessible collection.

**Controls:** Do not delete historical loan/catalogue records; segregate count and write-off approval; restrict sensitive borrower information.

**Acceptance scenarios:** Item on active loan is not automatically declared lost; correction preserves prior catalogue data; write-off requires approval.

**Open decisions:** Inventory frequency; scan method; count authority; missing-item procedure; write-off policy; digital collection audit.

---

# 6. Student Welfare

## SWF-WF-01 — Welfare support request intake and triage

**Purpose:** Provide a confidential route for students to request welfare support and reach an appropriate human support contact.

**Trigger:** Student submits a welfare request or an authorized staff member records a referral.

**Actors:** Student; designated welfare officer; authorized case supervisor; referral professional/service where applicable.

**Proposed flow:**
1. Present a clear explanation of the service, confidentiality limits and emergency route approved by the institution.
2. Capture the minimum information needed to understand the request and contact the student.
3. Assign a restricted case reference and sensitivity category.
4. Designated officer reviews the request and determines the appropriate human response.
5. Where referral is appropriate, explain and record the approved referral process and necessary information sharing.
6. Agree follow-up method with the student where feasible.
7. Close or transfer the case only with a recorded reason and authorized review.

**Decision points:** Case sensitivity; urgency according to approved human protocol; referral; confidentiality limits; safeguarding escalation.

**Records/evidence:** Case ID, minimum intake details, assigned officer, actions, referral and closure reason.

**Exceptions:** Student requests anonymity; immediate safety concern; duplicate request; unavailable officer; mistaken referral.

**Controls:** No automated diagnosis or risk scoring; strictly restrict case existence and content; explain confidentiality limits; route urgent safety issues to approved human emergency procedures.

**Acceptance scenarios:** Unauthorized staff cannot search welfare case details; only assigned/authorized officer sees case; referral records only necessary information; automated system does not decide clinical or disciplinary outcome.

**Open decisions:** Welfare service scope; confidentiality notice; emergency protocol; referral partners; staffing and duty roster; retention.

## SWF-WF-02 — Counselling appointment and follow-up coordination

**Purpose:** Coordinate appointment logistics while keeping counselling notes separate from general administrative records.

**Trigger:** Student requests or is offered an appointment under approved welfare procedure.

**Actors:** Student; counsellor/qualified support person; welfare coordinator; authorized supervisor.

**Proposed flow:**
1. Capture appointment request and safe contact preference.
2. Offer available appointment slots using approved scheduling rules.
3. Confirm booking and communicate only necessary logistical information.
4. Record attendance status and follow-up requirement.
5. Keep professional counselling notes in an appropriately restricted record system/process, not in general student profile fields.
6. Record referrals or follow-up tasks with the minimum necessary metadata.
7. Close scheduling case when coordination is complete.

**Decision points:** Appointment availability; provider qualification; cancellation; no-show; referral; confidentiality exception.

**Records/evidence:** Appointment ID, date/time, assigned provider, attendance status and limited follow-up metadata.

**Exceptions:** Student cancels; provider unavailable; urgent concern; shared-device notification risk.

**Controls:** Avoid collecting detailed counselling narratives in CMIS unless a separately approved secure clinical/case-record design exists; suppress sensitive notification previews; restrict scheduling visibility.

**Acceptance scenarios:** General academic staff cannot view counselling details; student can cancel through approved process; notifications do not disclose sensitive case subject.

**Open decisions:** Provider roles; scheduling method; separate record system; confidentiality and consent; retention; emergency handling.

## SWF-WF-03 — Safeguarding, harassment and serious incident referral

**Purpose:** Provide a restricted, accountable process for receiving and routing serious welfare or safeguarding concerns.

**Trigger:** A concern is reported by a student, staff member or authorized external source.

**Actors:** Reporter; designated safeguarding/welfare officer; authorized case lead; institutional safeguarding authority; external professional/authority where legally and institutionally required.

**Proposed flow:**
1. Receive the report through a designated safe channel.
2. Create a restricted case reference and record only essential facts as reported.
3. Explain confidentiality limits and any mandatory escalation process as approved by qualified institutional/legal guidance.
4. Route to the designated trained human officer.
5. Record immediate protective actions and referrals under approved procedure.
6. Restrict further disclosure to authorized persons with a documented purpose.
7. Track follow-up, review and closure by the authorized case lead.
8. Preserve evidence and legal holds according to approved policy.

**Decision points:** Urgency; designated authority; immediate protective action; external referral; disclosure; conflict of interest.

**Records/evidence:** Restricted report, time received, case handler, actions, referral references, review and closure.

**Exceptions:** Allegation concerns a case handler; anonymous report; multiple campuses; urgent danger; evidence preservation issue.

**Controls:** No automated credibility or risk score; allegations are not findings; need-to-know access; safe contact and anti-retaliation considerations; access/export auditing.

**Acceptance scenarios:** Conflict of interest causes reassignment; general dashboard shows no sensitive case details; report and finding are distinct; every disclosure has an authorized reason.

**Open decisions:** Safeguarding policy; designated officers; escalation matrix; reporting obligations; external referrals; confidentiality; retention and legal review.

## SWF-WF-04 — Disability accommodation and accessibility support

**Purpose:** Coordinate approved learning/access accommodations while limiting disclosure of sensitive personal information.

**Trigger:** Student requests an accommodation or an authorized referral is made.

**Actors:** Student; welfare/accessibility officer; Academic/Examinations representative; authorized decision-maker; qualified assessor where required.

**Proposed flow:**
1. Receive request and explain what information is needed and why.
2. Capture functional accommodation needs and supporting evidence only as approved.
3. Route sensitive evidence to restricted authorized reviewers.
4. Determine feasible adjustments with relevant departments under approved policy.
5. Record the approved accommodation instruction in a minimum-necessary operational form.
6. Notify only staff who need to implement the adjustment.
7. Review accommodation when circumstances or academic context changes.
8. Close or renew with documented authority.

**Decision points:** Evidence requirements; adjustment type; implementation feasibility; confidentiality; review date.

**Records/evidence:** Request, restricted evidence reference, decision, operational instruction, recipients and review history.

**Exceptions:** Urgent assessment; disputed request; unavailable facility; conflicting timetable; student declines disclosure.

**Controls:** Share accommodation instructions rather than full sensitive evidence; no automated disability inference; avoid discriminatory profiling; log access and changes.

**Acceptance scenarios:** Lecturer sees only relevant approved adjustment; restricted evidence remains inaccessible to general staff; accommodation change records approver and reason.

**Open decisions:** Accessibility policy; evidence standard; decision authority; appeal; emergency accommodation; review schedule.

## SWF-WF-05 — Student hardship, emergency assistance and referrals

**Purpose:** Track requests for approved support and referrals without creating unapproved financial or eligibility rules.

**Trigger:** Student requests hardship assistance or staff initiates a referral.

**Actors:** Student; welfare officer; authorized welfare committee/approver; Finance if an approved assistance payment is involved; external support provider.

**Proposed flow:**
1. Register a confidential request with minimum necessary circumstances.
2. Explain available support categories and any approved eligibility/assessment process.
3. Gather evidence only where policy requires and through a secure channel.
4. Authorized reviewer assesses the request and records recommendation.
5. Authorized decision-maker approves, declines or requests further information.
6. If financial support is approved, create a controlled handoff to Finance with minimum necessary payment data.
7. Record referral acceptance and follow-up where permitted.
8. Close the case with outcome and access restrictions.

**Decision points:** Eligibility; support type; amount/limits if financial; approval authority; referral; confidentiality.

**Records/evidence:** Case reference, support category, evidence reference, assessment, decision, Finance handoff and follow-up.

**Exceptions:** Emergency need; incomplete evidence; duplicate request; external referral unavailable; appeal.

**Controls:** No invented grant amount or eligibility threshold; welfare officer cannot create payment authority; Finance records actual payment; protect sensitive circumstances.

**Acceptance scenarios:** Unapproved assistance cannot be recorded as paid; Finance sees only required details; rejected request retains reason; sensitive case is excluded from general reports.

**Open decisions:** Assistance policy; funding; eligibility; amounts; approval matrix; external partners; appeal and retention.

## SWF-WF-06 — Accommodation, meals and student support service requests

**Purpose:** Coordinate institution-provided accommodation, meal or other support services if NEMAHAI confirms these services are in scope.

**Trigger:** Student requests, receives or changes an approved support-service allocation.

**Actors:** Student; welfare officer; accommodation/meal service coordinator; Finance if approved charges apply; authorized supervisor.

**Proposed flow:**
1. Confirm which service categories NEMAHAI actually operates.
2. Capture request and minimum eligibility information under approved policy.
3. Check availability/capacity using an authoritative service register.
4. Route allocation to an authorized decision-maker.
5. Record offer, acceptance, assignment and effective dates.
6. Track changes, maintenance/service issues or withdrawal.
7. If charges apply, link to Finance's authoritative account process rather than maintaining a separate unofficial balance.
8. Close the service record with history preserved.

**Decision points:** Eligibility; capacity; allocation priority; charges; safeguarding/accessibility; cancellation.

**Records/evidence:** Service request, capacity record, allocation, acceptance, dates, issue log and Finance reference where applicable.

**Exceptions:** No capacity; emergency relocation; service disruption; disputed allocation; student withdrawal.

**Controls:** Do not assume NEMAHAI operates hostels or meals; do not invent allocation priorities or charges; restrict sensitive welfare information; preserve allocation history.

**Acceptance scenarios:** Unconfirmed service category is not enabled as a production workflow; allocation requires authority; any charge links to Finance record; cancellation retains history.

**Open decisions:** Whether service exists; service owner; capacity; eligibility; allocation criteria; fees; complaints and safety procedure.

---

# 7. ICT & System Administration

## ICT-WF-01 — User account provisioning and role/department assignment

**Purpose:** Provision access based on an approved institutional identity and role hierarchy.

**Trigger:** Authorized onboarding, role change, transfer or access request.

**Actors:** Owner; System Admin; HOD; Staff requester; ICT support; HR/Registry source owner.

**Known project role boundary:** Owner registers Admin only. System Admin registers HOD/Staff and approves HOD staff requests. HOD requests Staff only for the assigned department; Admin approves. Staff operate only with assigned permissions and department. This hierarchy must still be validated against NEMAHAI's formal delegation.

**Proposed flow:**
1. Receive an authorized account request linked to a staff/student source record as applicable.
2. Validate identity, institution, campus, department, employment/enrolment status and requested role.
3. Enforce the approved role hierarchy and approval chain.
4. Create the account in a pending/active state according to approved onboarding.
5. Require secure credential setup and any approved MFA enrolment.
6. Assign least-privilege permissions and record the approver.
7. Review access after role/department change and remove obsolete permissions.
8. Suspend/revoke access through an authorized, auditable process.

**Decision points:** Account eligibility; role; department; campus; approval; MFA requirement; suspension.

**Records/evidence:** Request, identity source, role, scope, approver, activation, permission changes and session/security events.

**Exceptions:** Duplicate account; identity mismatch; conflicting department; urgent suspension; staff transfer; account compromise.

**Controls:** Server-side authorization; tenant/campus/department scoping; no self-approval; least privilege; audit role changes; secure password reset and session revocation.

**Acceptance scenarios:** HOD cannot create users outside assigned department; Staff cannot access unassigned modules; role revocation takes effect on protected requests; every role assignment has an authorized actor.

**Open decisions:** Formal role matrix; campus access; student accounts; MFA policy; temporary accounts; account review frequency; emergency access.

## ICT-WF-02 — Access request, privilege change and periodic review

**Purpose:** Control changes to existing permissions and periodically verify that access remains appropriate.

**Trigger:** New duty, temporary assignment, access review, audit finding or privilege request.

**Actors:** Requester; HOD/data owner; System Admin; security reviewer; authorized approver.

**Proposed flow:**
1. Requester specifies system/module, required action, business reason and duration if temporary.
2. Data owner/HOD validates business need and scope.
3. Security/System Admin checks role compatibility and segregation-of-duties conflicts.
4. Authorized approver accepts, rejects or returns request.
5. Admin applies the least-privilege change and records effective date/expiry.
6. User is notified of approved access.
7. Periodic review compares active permissions with current role/department records.
8. Unneeded access is removed through an approved change with audit evidence.

**Decision points:** Necessity; scope; temporary expiry; conflict; emergency access; review outcome.

**Records/evidence:** Request, business reason, approvals, permission diff, expiry, review and revocation.

**Exceptions:** Emergency access; approver unavailable; conflicting duties; temporary extension; orphaned account.

**Controls:** No privilege escalation by requester; time-bound access where possible; independent review for privileged roles; preserve before/after permission state.

**Acceptance scenarios:** Temporary permission expires or is flagged for review; rejected request changes no permission; access review produces a traceable action list.

**Open decisions:** Review frequency; privilege matrix; emergency access; time limits; approvers; evidence retention.

## ICT-WF-03 — Incident, service request and support ticket management

**Purpose:** Track technical incidents and user support requests through resolution.

**Trigger:** User reports an issue, monitoring detects a fault or ICT initiates planned support.

**Actors:** User; service desk; ICT technician; system owner; security/privacy lead for relevant incidents.

**Proposed flow:**
1. Create ticket with reference, service, issue summary, affected campus and contact preference.
2. Classify incident/request using approved categories and priority rules.
3. Assign to a responsible technician/team.
4. Record diagnosis, actions, workaround and user communications.
5. Escalate security/privacy, safety or service-wide incidents to designated responders.
6. Confirm resolution with evidence and user confirmation where appropriate.
7. Close or reopen with reason.
8. Review recurring incidents for problem management.

**Decision points:** Priority; escalation; security incident; affected service; workaround approval; closure.

**Records/evidence:** Ticket, reporter, timestamps, service, classification, assignment, work notes, resolution and closure.

**Exceptions:** Duplicate tickets; widespread outage; reporter unavailable; sensitive information in ticket; recurring issue.

**Controls:** Do not place passwords, authentication tokens or unnecessary health/student details in tickets; restrict security incident details; maintain audit; define priority targets only after approval.

**Acceptance scenarios:** Ticket can be traced from intake to closure; sensitive ticket is restricted; reassignment preserves history; unresolved issue cannot be marked resolved without required evidence.

**Open decisions:** Service catalogue; priority definitions; support hours; escalation matrix; service targets; user satisfaction; ticket retention.

## ICT-WF-04 — Change, release and configuration management

**Purpose:** Control modifications to application, infrastructure, integrations and configuration.

**Trigger:** Proposed software release, configuration change, database migration, security patch or infrastructure modification.

**Actors:** Change requester; technical owner; developer; QA reviewer; security reviewer; authorized change approver; release operator.

**Proposed flow:**
1. Create change record with scope, reason, affected services, risk and rollback plan.
2. Link code/commit, issue, test evidence and deployment target.
3. Review security, privacy, data migration and service impact.
4. Obtain required approval before production change.
5. Deploy to approved non-production environment and execute validation.
6. Approver authorizes production release under the change policy.
7. Record deployment result, migration version, monitoring and rollback decision.
8. Close change with evidence and post-release review.

**Decision points:** Change type; emergency classification; test evidence; data migration; downtime; rollback; approval.

**Records/evidence:** Change ID, commit/release, test results, approvals, deployment logs, migration and rollback.

**Exceptions:** Failed deployment; urgent security patch; migration inconsistency; provider outage; rollback failure.

**Controls:** Protect production secrets; peer review; least-privilege deployment; backups and restore evidence before high-risk migration; no unapproved production change.

**Acceptance scenarios:** Production deployment requires approval; release links to tested commit; rollback plan is recorded; failed migration leaves service in a known state.

**Open decisions:** Environment strategy; approval authority; release windows; emergency change process; rollback targets; versioning; audit retention.

## ICT-WF-05 — Backup, restore and disaster recovery coordination

**Purpose:** Ensure approved institutional data and service configurations can be recovered after loss or outage.

**Trigger:** Scheduled backup, incident, restore request or disaster recovery exercise.

**Actors:** Backup operator; database administrator; system owner; security owner; authorized restore approver; management.

**Proposed flow:**
1. Identify approved systems/data sets, owners, sensitivity and recovery requirements.
2. Configure backup frequency, encryption, access and retention from approved policy.
3. Monitor job success and record backup metadata/checksums.
4. Store backup copies only in institution-approved locations and access scopes.
5. Protect encryption keys/secrets through a separate approved recovery process.
6. Receive restore request and obtain authorization.
7. Restore into an isolated environment and validate integrity before reconnecting service.
8. Record restore evidence, recovery time, data-loss window and lessons.
9. Conduct periodic recovery exercises and update runbooks.

**Decision points:** Backup scope; RPO/RTO; retention; offsite location; restore authority; key recovery; production cutover.

**Records/evidence:** Backup job, artifact reference, checksum, encryption, operator, access, restore request, validation and exercise report.

**Exceptions:** Backup failure; corrupted artifact; unavailable key; ransomware; provider outage; incomplete restore.

**Controls:** Never store secrets alongside backups; no public sharing links; encrypt before offsite transfer; restrict restore privileges; validate restore in isolation; do not claim backup success without evidence.

**Acceptance scenarios:** Restore requires authorization; checksum mismatch is detected; encrypted backup cannot be opened without approved key recovery; exercise produces documented results.

**Open decisions:** Approved storage/provider; RPO/RTO; frequency; retention; key custody; offsite approval; restore roles; exercise schedule.

## ICT-WF-06 — Security event and vulnerability response

**Purpose:** Coordinate detection, triage, containment, remediation and review of security events.

**Trigger:** Monitoring alert, user report, vulnerability disclosure, suspicious access or confirmed compromise.

**Actors:** Security lead; ICT responder; system owner; privacy/data protection lead; management; external specialist/provider where approved.

**Proposed flow:**
1. Record event with timestamp, affected service and source.
2. Triage severity using an approved incident classification.
3. Preserve relevant logs/evidence with chain-of-custody considerations.
4. Contain affected account/service using authorized action.
5. Assess potential data exposure and involve privacy/legal leadership under approved incident procedure.
6. Remediate vulnerability and validate fix in a controlled environment.
7. Restore service only after authorized safety/security checks.
8. Complete incident review, lessons and corrective actions.

**Decision points:** Severity; containment; evidence preservation; notification obligations; external support; recovery authorization.

**Records/evidence:** Event ID, alert, timeline, affected assets, decisions, evidence references, remediation and closure.

**Exceptions:** False positive; active compromise; insider threat; provider-managed service; missing logs; multiple campuses affected.

**Controls:** Restricted incident access; no deletion/alteration of evidence; credentials rotated through approved process; no unsupported legal notification claims; avoid exposing exploit details in general tickets.

**Acceptance scenarios:** Security incident is separated from routine ticket; containment action records authority; evidence access is restricted; closure requires remediation/review evidence.

**Open decisions:** Incident response plan; severity matrix; response roles; notification decision process; external contacts; evidence retention.

## ICT-WF-07 — Campus network, device and endpoint asset management

**Purpose:** Maintain an inventory and support lifecycle for institutional ICT devices and campus connectivity.

**Trigger:** Device acquisition, deployment, movement, fault, patching, loss or retirement.

**Actors:** ICT technician; campus coordinator; Stores/asset custodian; assigned user; network administrator.

**Proposed flow:**
1. Register device/network asset with unique identifier, type, serial, campus and owner.
2. Record approved configuration baseline and software/firmware version where appropriate.
3. Assign device to user, room or service.
4. Record network connection and approved access profile.
5. Track patching, maintenance, repair, movement and incident history.
6. Report lost/stolen device and initiate authorized access/key revocation.
7. Retire or dispose through approved asset process.
8. Review inventory and configuration drift periodically.

**Decision points:** Device ownership; permitted software; network segmentation; patch priority; remote access; retirement.

**Records/evidence:** Asset ID, serial, assigned user, campus/location, configuration, patch events and retirement.

**Exceptions:** Unknown device; unsupported OS; stolen device; network outage; shared workstation; failed patch.

**Controls:** No shared administrator credentials; least privilege; approved endpoint protection; secure disposal; restrict sensitive location and user mapping.

**Acceptance scenarios:** Unregistered device is flagged; movement preserves history; lost device incident triggers approved access review; retired device is removed from active inventory but retained in history.

**Open decisions:** Device standards; endpoint management; campus topology; network segmentation; patch policy; remote support; disposal.

## ICT-WF-08 — Integration and external service onboarding

**Purpose:** Approve, configure and monitor connections between CMIS and external services.

**Trigger:** Proposed payment, messaging, identity, accounting, NACTVET or other external integration.

**Actors:** Business owner; ICT integration owner; vendor/provider; security/privacy reviewer; Finance/Registry owner; authorized approver.

**Proposed flow:**
1. Register business purpose, data exchanged, service owner and provider.
2. Confirm authoritative source and system-of-record responsibilities.
3. Review API/documentation, authentication, scopes, data location, cost and service terms.
4. Complete privacy/security/vendor assessment and approval.
5. Create test credentials in approved secrets storage and use synthetic data in sandbox.
6. Implement validation, timeouts, retries, idempotency, audit and failure handling.
7. Test reconciliation and exception scenarios before production credentials.
8. Obtain formal go-live approval and monitor provider/service health.
9. Revoke credentials and export/retain data safely when integration ends.

**Decision points:** Necessity; legal basis; data fields; provider trust; hosting/data transfer; costs; outage fallback; go-live approval.

**Records/evidence:** Integration register, data-flow map, contract/terms, risk review, credentials owner, test evidence and approval.

**Exceptions:** Provider outage; schema change; compromised key; duplicate webhook; rejected transaction; integration sunset.

**Controls:** No live credentials in Git or chat; least-privilege scopes; signature validation for webhooks; idempotent processing; no real personal data in sandbox unless separately authorized; NACTVET integration must not be assumed available.

**Acceptance scenarios:** Unapproved integration cannot receive live credentials; repeated webhook does not duplicate a transaction; provider outage is visible; secret revocation is auditable.

**Open decisions:** Provider selection; API availability; contracts; data transfer; authentication; retry policy; support; cost and exit plan.

## ICT-WF-09 — Data access, export, retention and secure disposal request

**Purpose:** Control high-impact data extracts and records disposal in accordance with approved institutional policy.

**Trigger:** User requests data export, bulk access, correction support, archive retrieval or disposal.

**Actors:** Requester; data owner; privacy/security reviewer; System Admin; records manager; authorized approver.

**Proposed flow:**
1. Register purpose, data scope, recipient, format, deadline and legal/operational basis as required.
2. Data owner checks necessity and minimum scope.
3. Privacy/security reviewer checks sensitivity, sharing and transfer risks where required.
4. Authorized approver accepts, rejects or narrows request.
5. Admin generates a scoped export using approved secure delivery.
6. Record recipient, delivery, expiry/access and any required acknowledgement.
7. For disposal, verify retention expiry, legal hold and owner authorization before approved deletion.
8. Record disposal evidence without retaining the disposed content unnecessarily.

**Decision points:** Purpose; fields; recipient; transfer method; retention; legal hold; disposal authority.

**Records/evidence:** Request, approvals, dataset description, export hash/reference, delivery log, expiry and disposal certificate/reference.

**Exceptions:** Overbroad request; third-party recipient; legal hold; subject access request; compromised link; unknown data owner.

**Controls:** No public links; encryption; least-data export; time-limited access; log access; no deletion under hold; secure disposal must follow approved technical and legal process.

**Acceptance scenarios:** Export cannot proceed without required approvals; recipient scope is recorded; held record cannot be disposed; expired sharing access is revoked where supported.

**Open decisions:** Data owners; export categories; approval matrix; secure channels; retention schedule; legal hold; disposal standard.

---

# 8. Cross-department handoffs

## XWF-05 — HR to ICT account lifecycle
- HR provides only an authorized staff status/role event and effective date.
- ICT independently validates the request and applies account/permission changes.
- HR personnel documents are not copied into ICT tickets unless strictly necessary.
- Transfers trigger review of old and new department permissions.
- Open decision: authoritative event source, timing and emergency revocation procedure.

## XWF-06 — Procurement/Stores to Finance
- Requisition and purchase approval precede commitments according to approved policy.
- Receipt/inspection evidence is linked to the order.
- Finance receives invoice, order and acceptance references needed for matching.
- Disputed/partial deliveries remain visible as exceptions.
- Open decision: exact three-way/two-way matching rules and accounting treatment.

## XWF-07 — Stores to Biomedical/ICT maintenance
- Asset ID and custody/location are shared with the authorized technician.
- Service request and maintenance evidence link to asset history.
- Return-to-service decision belongs to a qualified authorized person.
- Procurement receives approved parts/service requests through its own workflow.
- Open decision: technical competence matrix and safety escalation.

## XWF-08 — Welfare to Academic/Examinations
- Welfare provides only an approved operational accommodation instruction when needed.
- Sensitive case narratives and evidence remain restricted.
- Academic/Examinations confirm implementation without receiving unnecessary personal details.
- Open decision: approved accommodation decision authority and minimum data fields.

## XWF-09 — Library to Finance
- Library records an approved fee/obligation proposal only if policy supports it.
- Finance remains authoritative for payment verification and account posting.
- Library updates case status from a verified Finance reference.
- Open decision: whether fines/replacement fees exist and their approved rules.

---

# 9. Requirements and acceptance traceability register

The following IDs are placeholders for discovery. They are not approved institutional requirements.

| Placeholder ID | Workflow | Requirement to validate | Evidence needed | Owner |
|---|---|---|---|---|
| HR-01 | HR-WF-01 | Staff requisition and recruitment approval | Staffing plan and recruitment procedure | HR |
| HR-02 | HR-WF-02 | Staff onboarding/personnel file | Onboarding forms and document policy | HR |
| HR-03 | HR-WF-03 | Contract/status tracking | Approved employment instruments | HR |
| HR-04 | HR-WF-04 | Credential verification | Role/credential matrix and issuer process | HR |
| HR-05 | HR-WF-05 | Attendance and leave | Attendance/leave policy | HR |
| HR-06 | HR-WF-06 | Appraisal and training | Appraisal/training procedure | HR |
| HR-07 | HR-WF-07 | Restricted HR case handling | Grievance/disciplinary policy | HR |
| HR-08 | HR-WF-08 | Separation and access handoff | Exit checklist and delegation | HR/ICT |
| PRC-01 | PRC-WF-01 | Requisition and planning | Procurement plan and approvals | Procurement |
| PRC-02 | PRC-WF-02 | Supplier onboarding | Supplier due diligence procedure | Procurement |
| PRC-03 | PRC-WF-03 | Quotation/evaluation/PO | Procurement methods and templates | Procurement |
| PRC-04 | PRC-WF-04 | Receipt and acceptance | Inspection and delivery records | Stores |
| PRC-05 | PRC-WF-05 | Inventory movements | Stock register and issue forms | Stores |
| PRC-06 | PRC-WF-06 | Asset custody | Asset register and tagging policy | Stores |
| PRC-07 | PRC-WF-07 | Maintenance/calibration | Maintenance logs and competence matrix | Technical/Stores |
| PRC-08 | PRC-WF-08 | Stocktake and disposal | Count and disposal procedure | Stores |
| LIB-01 | LIB-WF-01 | Catalogue/acquisition | Catalogue and acquisition policy | Library |
| LIB-02 | LIB-WF-02 | Membership eligibility | Borrower categories/source records | Library |
| LIB-03 | LIB-WF-03 | Circulation rules | Loan/return registers | Library |
| LIB-04 | LIB-WF-04 | Fines/lost/damaged items | Approved library fee policy | Library/Finance |
| LIB-05 | LIB-WF-05 | Digital licence access | Licence terms/provider inventory | Library/ICT |
| LIB-06 | LIB-WF-06 | Library inventory | Stocktake and write-off process | Library |
| SWF-01 | SWF-WF-01 | Welfare intake and triage | Welfare service procedure | Student Welfare |
| SWF-02 | SWF-WF-02 | Counselling scheduling | Confidentiality and appointment procedure | Student Welfare |
| SWF-03 | SWF-WF-03 | Safeguarding/incident referral | Safeguarding policy | Student Welfare |
| SWF-04 | SWF-WF-04 | Accessibility accommodation | Accessibility policy and forms | Student Welfare |
| SWF-05 | SWF-WF-05 | Hardship support/referrals | Assistance policy and funding authority | Student Welfare |
| SWF-06 | SWF-WF-06 | Accommodation/meals support | Confirmation of service scope and rules | Student Welfare |
| ICT-01 | ICT-WF-01 | Account provisioning and roles | Approved identity/role matrix | ICT |
| ICT-02 | ICT-WF-02 | Privilege change/review | Access control policy | ICT |
| ICT-03 | ICT-WF-03 | Support ticket lifecycle | Service catalogue and escalation | ICT |
| ICT-04 | ICT-WF-04 | Change/release management | Change policy and release evidence | ICT |
| ICT-05 | ICT-WF-05 | Backup/restore/DR | Approved recovery requirements | ICT |
| ICT-06 | ICT-WF-06 | Security event response | Incident response plan | ICT/Security |
| ICT-07 | ICT-WF-07 | Device/network inventory | Asset/network standards | ICT |
| ICT-08 | ICT-WF-08 | External integrations | Provider/API/security assessment | ICT |
| ICT-09 | ICT-WF-09 | Export/retention/disposal | Data ownership and retention schedule | ICT/Records |

---

# 10. Process-owner interview and evidence checklist

For every workflow, validate with the responsible owner:
1. Does this department actually perform this process at NEMAHAI?
2. What starts the process and who may initiate it?
3. Which current form, register, policy or system is authoritative?
4. Who performs, reviews and approves each step?
5. What are the normal, exception, appeal and emergency paths?
6. Which data fields and documents are necessary?
7. What evidence proves each approval or completion?
8. Do campuses or programmes follow different procedures?
9. Which other departments receive a handoff?
10. What records are confidential, restricted or subject to legal hold?
11. Which rules are formal policy and which are informal practice?
12. Who can sign off the future workflow and acceptance tests?

Request sanitized evidence only where authorized: blank forms, redacted completed examples, policy versions, sample registers, service logs, asset lists, approval matrices, licence summaries and report templates. Do not collect unnecessary personal, medical, disciplinary, financial or credential data during discovery.

---

# 11. Batch 2 implementation-readiness gate

Before any workflow is baselined for implementation:
- Confirm the department and process actually exist and are within agreed project scope.
- Validate the current-state process with its owner and relevant users.
- Approve the future-state flow and role/approval matrix.
- Confirm authoritative source systems and ownership for every key data field.
- Approve sensitive-data handling, access restrictions and retention.
- Confirm campus-specific differences and cross-department handoffs.
- Document exception, correction, appeal and emergency paths.
- Create testable acceptance criteria and name institutional validators.
- Resolve or explicitly accept high-impact open decisions.
- Assess integration, hosting, training, operational support and total-cost implications.
- Record formal sign-off before implementation.

**Final status:** Batch 2 is a discovery specification draft only. It does not assert that NEMAHAI currently operates every described service, including accommodation, meals, counselling, digital library subscriptions or specific HR processes. It does not authorize live data access, payroll, procurement commitments, stock movements, welfare case processing, access changes, integrations, migration, deployment or production use.
