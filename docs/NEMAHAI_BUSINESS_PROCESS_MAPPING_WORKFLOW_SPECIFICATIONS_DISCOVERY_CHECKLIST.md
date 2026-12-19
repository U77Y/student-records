# NEMAHAI Business Process Mapping & Workflow Specifications Discovery Checklist

**Status:** Discovery template — pending validation by NEMAHAI process owners.  
**Purpose:** Convert department-level discovery into evidence-based, testable workflow specifications for the institution-wide CMIS.  
**Important:** This document defines a method and capture template. It does not assert that any proposed workflow is NEMAHAI policy, approve a process, or authorize production use.

## Instructions and notation
Create a separate workflow record for every distinct business process. Interview the people who perform, supervise and approve the work. Observe the real process where authorized. Capture the current ("as-is") process before proposing a future ("to-be") process. Label each statement **Confirmed**, **Proposed**, **Unknown** or **Disputed** and attach evidence/source references.

Do not invent approval thresholds, fee rules, grading rules, deadlines, retention periods, eligibility rules or legal interpretations. Use synthetic data in examples. Do not copy live student, staff, finance, health or welfare records into discovery documents.

## 1. Workflow inventory and boundaries
- List each process by department, campus and service area.
- Assign a unique workflow ID, short name, version and process owner.
- Define the trigger, start event, end event and intended outcome.
- Identify upstream and downstream processes and handoff points.
- Record inclusions, exclusions, variants and known manual workarounds.
- Distinguish a business workflow from a software screen or database operation.

## 2. Stakeholders, actors and responsibilities
- Identify each actor by institutional role, department and campus where relevant.
- Record who performs, reviews, approves, publishes, receives and audits each step.
- Define responsibility and decision authority separately.
- Identify external actors and systems, including regulators and service providers where applicable.
- Check segregation of duties, self-approval risks and least-privilege access.
- Validate the role map with the authorized process owner.

## 3. As-is process capture
- Document actual steps in their observed order, including handoffs and waiting points.
- Record forms, registers, spreadsheets, applications and other evidence used.
- Identify who creates, checks, corrects and stores each record.
- Capture normal, exceptional and failure paths.
- Record pain points with examples and evidence, not assumptions.
- Note campus-specific differences and informal workarounds.

## 4. To-be process proposal
- Describe the intended future process and the problem each change addresses.
- Show which steps are automated, assisted or remain manual.
- Identify changed responsibilities, controls and handoffs.
- Explain how the proposed process improves traceability, timeliness or accuracy.
- Record unresolved policy decisions separately from design proposals.
- Obtain process-owner review before treating a proposal as approved.

## 5. Events, triggers and preconditions
- Define the event that starts the workflow and who or what may initiate it.
- List preconditions, required permissions and required reference data.
- Define duplicate-submission and repeated-trigger handling.
- Identify scheduled, user-initiated and externally initiated events.
- Define what happens when preconditions are not met.
- Record timing assumptions without inventing deadlines.

## 6. Step-level specification
- Assign each step a stable ID and sequence/branch reference.
- Describe the action, responsible actor, input, output and evidence created.
- Identify validations and authorization checks at the point of action.
- Specify whether the step is synchronous, queued, delegated or external.
- Record expected errors and recovery path.
- Link every consequential step to its requirement IDs.

## 7. Decisions, approvals and segregation of duties
- Identify every decision point and the authority permitted to decide.
- Record approval criteria and their authoritative policy source.
- Define reject, return-for-correction, delegate and escalation paths.
- Prevent self-approval where policy or control design requires separation.
- Record how decisions, reasons, approver identity and timestamps are retained.
- Mark unknown approval rules as pending institutional decision.

## 8. Workflow states and transitions
- Define the finite set of business states and their meanings.
- Document valid transitions, triggering actors/events and guard conditions.
- Identify terminal, reversible and reopenable states.
- Define how rejected, cancelled, expired, withdrawn or superseded cases behave.
- Prevent unauthorized skipping or rewriting of approved states.
- Ensure the state model matches the actual policy and audit needs.

## 9. Forms, fields and validation
- List data fields required at each step, with definitions and formats.
- Mark mandatory, optional, conditional and system-generated fields.
- Define allowed values, validation rules and cross-field dependencies.
- Identify sensitive fields and justify why they are needed.
- Define correction, missing-data and invalid-data handling.
- Avoid collecting information that is not necessary for the stated purpose.

## 10. Records, documents and evidence
- Identify records and attachments created, received, viewed or referenced.
- Define source, owner, version, authenticity checks and access rules.
- Specify whether the system stores a file or only a reference to an approved repository.
- Define evidence required for approval, rejection, correction and closure.
- Record retention and disposal requirements as pending until approved by authorized governance.
- Do not assume a user-supplied document proves the underlying fact.

## 11. Exceptions, errors and alternate paths
- List foreseeable exceptions and their trigger conditions.
- Define who may resolve each exception and what evidence is required.
- Specify safe handling for incomplete, inconsistent or duplicate records.
- Define retry, correction, cancellation and escalation behaviour.
- Ensure errors do not silently create partial or contradictory records.
- Record unresolved scenarios as open discovery actions.

## 12. Notifications and handoffs
- Identify which events require a notification and the intended recipient.
- Confirm approved channels, sender identity, message content and consent/purpose requirements.
- Define handoff ownership, acknowledgement and overdue escalation rules.
- Avoid exposing sensitive information in SMS, email or shared-device notifications.
- Record delivery failures, retries and communication history.
- Leave provider selection and notification costs unconfirmed until approved.

## 13. Service levels and timing
- Capture current processing times and waiting periods where reliable evidence exists.
- Identify policy deadlines, business calendars, campus hours and dependencies.
- Define proposed service targets only with process-owner approval.
- Specify pause, resume and clock-stop conditions.
- Define overdue alerts and escalation ownership.
- Do not invent statutory or institutional deadlines.

## 14. Access control and campus/department boundaries
- Map each step to required roles, permissions and data scope.
- Define whether access is institution-wide, campus-specific or department-specific.
- Confirm whether cross-campus work or delegated access is permitted.
- Specify sensitive-record restrictions and privileged actions.
- Define access review and revocation triggers.
- Test both permitted and denied access scenarios in the eventual implementation.

## 15. Data ownership, integrity and audit trail
- Identify the authoritative owner for each input and resulting record.
- Define record identifiers, relationships, provenance and duplicate prevention.
- Specify which changes require reason, evidence, approval or dual control.
- Preserve history for consequential changes; do not silently overwrite official records.
- Define correction and reversal processes separately from deletion.
- Ensure audit access is restricted and records are protected from tampering.

## 16. Department workflow coverage — Administration
- Map institutional correspondence, approvals, document routing and management decisions that are confirmed in scope.
- Identify registers, responsible officers, delegated authority and approval evidence.
- Capture campus-to-central-office handoffs and exception paths.
- Identify records requiring confidentiality or restricted access.
- Confirm which administrative workflows are excluded or handled by other systems.
- Obtain Administration process-owner validation.

## 17. Department workflow coverage — Finance
- Map fee assessment, payment receipt, verification, allocation, reconciliation, refunds/adjustments and reporting only where confirmed.
- Distinguish cash, bank, mobile-money and other payment channels actually used.
- Identify source evidence, transaction references, reviewers and segregation of duties.
- Map student account/debt lifecycle and dispute/correction paths where applicable.
- Separate payment evidence from confirmed receipt and verified revenue.
- Do not invent fee schedules, payment-provider integrations, accounting rules or approval thresholds.

## 18. Department workflow coverage — Admissions and Registry
- Map enquiry/application, eligibility review, selection, offer, acceptance, enrolment and student-record maintenance where applicable.
- Identify authoritative entry criteria, required documents and decision authority.
- Capture student identifier creation, duplicate resolution and correction requests.
- Map transfers, deferrals, withdrawals and other lifecycle events only when confirmed.
- Define handoffs to Finance, Academic, Examinations and Student Welfare.
- Do not encode unapproved admission criteria or official identity changes.

## 19. Department workflow coverage — Academic and Examinations
- Map programme/course setup, teaching allocation, attendance, assessment, moderation, approval and publication where applicable.
- Identify authoritative curricula, grading rules, eligibility criteria and academic calendars.
- Capture mark entry, review, correction, authorization and publication history.
- Map examination registration/permits and exception decisions where confirmed.
- Distinguish internal academic records from NACTVET's official certificate issuance/verification authority.
- Do not invent grading scales, pass marks, progression rules or certificate powers.

## 20. Department workflow coverage — Human Resources
- Map recruitment, onboarding, staff records, contracts, attendance, leave, appraisal, training and exit processes where confirmed.
- Identify confidential records, authorized HR actors and approval evidence.
- Track qualifications, professional registrations, permits and licence expiry where relevant.
- Define account creation, role assignment, suspension and revocation handoffs to ICT.
- Clarify payroll boundary and any external payroll system.
- Do not invent employment terms, statutory interpretations or payroll calculations.

## 21. Department workflow coverage — Procurement and Stores
- Map needs identification, requisition, quotations, approvals, purchase orders, receipt, inspection and payment handoffs where confirmed.
- Map stock receipt, issue, transfer, count, expiry and disposal where relevant.
- Identify supplier, asset, batch and custody records.
- Include biomedical equipment maintenance/calibration workflows only where institutionally required.
- Define segregation between requesting, approving, receiving and paying.
- Do not invent procurement thresholds, valuation rules or tax treatment.

## 22. Department workflow coverage — Library and Student Welfare
- For Library, map catalogue, membership, circulation, returns, renewals, reservations, fines and digital-resource access where confirmed.
- For Student Welfare, map intake, referral, follow-up, safeguarding and closure with strict confidentiality boundaries.
- Identify which details must be restricted from ordinary academic/administrative roles.
- Define escalation to qualified human professionals where needed.
- Do not automate counselling diagnosis, welfare risk decisions or disciplinary conclusions.
- Confirm whether the two service areas require separate access models and records.

## 23. Department workflow coverage — ICT and management
- Map account provisioning, access requests, support tickets, device/service management and incident escalation.
- Map change approval, release coordination, backup monitoring and recovery authorization.
- Define management dashboard/report generation and approval of metric definitions.
- Identify who may view security logs, export data and manage privileged configuration.
- Separate operational administration from business approval.
- Confirm support coverage, escalation and vendor responsibilities.

## 24. Integrations and external dependencies
- Identify external systems, APIs, files, payment providers, messaging services and regulatory interfaces involved.
- Record data owner, direction, frequency, format, authentication and failure handling.
- Define reconciliation and manual fallback where integrations fail.
- Require institutional approval, vendor due diligence and security/privacy review before connection.
- Do not assume NACTVET offers an integration endpoint or that a payment provider API is available.
- Never place live credentials or personal records in this discovery document.

## 25. Reporting and workflow metrics
- Identify reports produced by each workflow and their intended audience.
- Define each metric, source, calculation, refresh timing and owner.
- Distinguish operational counts from approved financial or academic figures.
- Specify filters, campus scope, export permissions and confidentiality controls.
- Define how corrections affect historical reports.
- Obtain approval for metric definitions before building dashboards.

## 26. Workflow usability and accessibility
- Identify users' devices, connectivity constraints, language needs and accessibility requirements.
- Capture shared-device, low-bandwidth and interrupted-session scenarios.
- Define clear validation messages and recovery without data loss.
- Ensure users can understand status, next action and responsible office.
- Test keyboard, screen-reader and mobile usability as appropriate.
- Avoid interface designs that expose confidential information to bystanders.

## 27. Workflow security, privacy and abuse cases
- Identify threats such as impersonation, unauthorized approval, record tampering, duplicate payments and data disclosure.
- Define preventive, detective and corrective controls for each risk.
- Identify sensitive data processing and any privacy impact assessment requirement.
- Define audit evidence, monitoring and incident escalation.
- Include negative tests for privilege escalation and cross-campus/tenant access.
- Require security/privacy review before live-data use.

## 28. Acceptance criteria and test scenarios
- Write observable acceptance criteria for normal, alternate and failure paths.
- Link scenarios to workflow IDs, requirement IDs, roles and expected outcomes.
- Include authorization, validation, audit, privacy, concurrency and recovery cases where relevant.
- Define test data and evidence without exposing real personal data.
- Identify the institutional user who will validate each scenario.
- Keep developer test results separate from formal user acceptance.

## 29. Workflow change, versioning and sign-off
- Record workflow version, author, process owner, reviewers and effective date.
- Maintain change history, rationale, affected requirements and downstream test impacts.
- Define who can propose, approve, publish and retire a workflow specification.
- Preserve superseded versions and approval evidence.
- Track unresolved questions, assumptions and dependencies.
- Obtain explicit process-owner and authorized institutional sign-off before implementation baseline.

## 30. Reusable workflow specification record
For every workflow, complete the following record in a separate controlled document or approved tracker:

| Field | Required capture |
|---|---|
| Workflow ID and title | Unique ID, department, campus and version |
| Status | Confirmed / Proposed / Unknown / Disputed |
| Process owner | Authorized institutional role and reviewer |
| Purpose and outcome | Business objective and expected result |
| Trigger and preconditions | Start event, permissions and required data |
| Actors and RACI | Performer, accountable owner, consulted and informed parties |
| As-is flow | Current steps, handoffs, evidence and exceptions |
| To-be flow | Proposed steps and changes, clearly labelled |
| States and transitions | State definitions, transition guards and terminal states |
| Inputs and outputs | Fields, records, documents and provenance |
| Decisions and controls | Approval criteria, segregation and audit evidence |
| Exceptions | Error, correction, retry, rejection and escalation paths |
| Notifications | Trigger, recipient, approved channel and content limits |
| Security and privacy | Access scope, sensitive data and control requirements |
| Integrations | External dependency, owner, data flow and fallback |
| Metrics | Definitions, sources, calculations and audience |
| Acceptance criteria | Testable expected outcomes and test owner |
| Open questions | Decision needed, owner and target review date |
| Approval | Evidence of process-owner and institutional authorization |

## 31. Cross-workflow consistency review
- Check shared student, staff, department, campus and programme identifiers for consistent ownership.
- Check that handoffs do not create conflicting or duplicated records.
- Check that role names, approval states and audit expectations are consistent.
- Check Finance/Academic/Registry dependencies and certificate tracking boundaries.
- Check that privacy restrictions survive cross-department reporting and notifications.
- Record conflicts for institutional decision rather than choosing an undocumented rule.

## 32. Discovery completion and implementation readiness gate
- Confirm the workflow owner has validated the as-is process and evidence.
- Confirm proposed to-be steps are approved or explicitly remain proposals.
- Confirm every step, decision, state and exception has an owner and requirement link.
- Confirm acceptance criteria, test scenarios and data needs are documented.
- Confirm policy, privacy, security, integration and operational dependencies are resolved or accepted by authorized owners.
- Do not start implementation of a workflow with unresolved high-impact policy or authority questions.
- Record readiness decision, conditions, approver and review date.

---
**Discovery outcome:** This checklist provides a consistent method for documenting NEMAHAI workflows. Actual workflows, institutional rules, roles, thresholds and approvals must be confirmed with authorized process owners. Completion of this document does not establish legal compliance, production readiness, permission to access live data or approval to deploy.
