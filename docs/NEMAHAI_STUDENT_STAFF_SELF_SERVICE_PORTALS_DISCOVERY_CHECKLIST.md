# NEMAHAI Student & Staff Self-Service Portals — Discovery Checklist

**Status:** Discovery only. This checklist records questions for institutional review; it is not approved policy, a security assessment, or implemented functionality.

**Institution:** New Mafinga Health & Allied Institute (NEMAHAI)  
**Purpose:** Establish safe, practical self-service capabilities for students and employees across the institution and its campuses before design, quotation, or implementation.

## 1. Portal governance and scope
- [ ] Confirm whether student and staff portals are separate applications, separate areas of one application, or another approved model.
- [ ] Name the business owner and operational owner for each portal.
- [ ] Confirm campuses, programmes, student populations, staff categories and expected concurrent users.
- [ ] Identify which office owns each displayed data item and each request workflow.
- [ ] Confirm which services are in scope for the first release and which remain staff-assisted.
- [ ] Define support channels, operating hours, escalation and service expectations.

## 2. Identity, account activation and recovery
- [ ] Confirm authoritative source for student and employee identity records.
- [ ] Decide how accounts are provisioned, activated, suspended and closed.
- [ ] Define identity verification before first activation and account recovery.
- [ ] Confirm permitted login identifiers and authentication methods.
- [ ] Define MFA requirements and recovery controls based on risk and user access.
- [ ] Define session expiry, shared-device sign-out and suspicious-login handling.
- [ ] Ensure account recovery cannot be used to bypass Registry or HR identity correction controls.

## 3. Student profile and personal information
- [ ] List profile fields students may view.
- [ ] Identify fields students may propose to update (for example, phone number or contact details).
- [ ] Define evidence, review office and approval steps for changes to official identity, admission, campus or programme records.
- [ ] Preserve before/after values, actor, timestamp, reason and approval in an audit trail.
- [ ] Confirm how duplicate identities and disputed records are handled.
- [ ] Define emergency contact and guardian information rules, including who may view or change them.

## 4. Admissions, application and enrolment self-service
- [ ] Confirm whether applicants receive a portal before becoming registered students.
- [ ] Define application status stages and the information visible at each stage.
- [ ] Confirm document upload types, size limits, review status and resubmission process.
- [ ] Define offer acceptance, admission confirmation and enrolment steps.
- [ ] Clarify which decisions remain restricted to authorised Admissions & Registry staff.
- [ ] Define how applicants are notified of missing documents or decisions.

## 5. Student finance self-service
- [ ] Confirm which approved balances, fee schedules, statements and payment histories students may view.
- [ ] Define whether students can download statements or payment schedules.
- [ ] Confirm how payment references/control numbers are generated and communicated.
- [ ] Decide whether students may submit payment evidence and which formats are accepted.
- [ ] Define evidence review, rejection reasons, resubmission and status visibility.
- [ ] Make clear that submitted evidence is not proof of provider-side settlement.
- [ ] Confirm whether any live bank/mobile-money integration is planned; do not imply verification until an approved integration is implemented and tested.
- [ ] Define dispute and correction requests for balances without allowing students to edit ledger entries.
- [ ] Confirm privacy controls for financial information and guardian/sponsor access.

## 6. Academic self-service
- [ ] Confirm which approved programme, course, timetable and teaching information students may view.
- [ ] Define attendance visibility, correction request and lecturer/office review process.
- [ ] Confirm access to coursework, assessment schedules and submission status, if applicable.
- [ ] Define publication controls for examination results; students must not see draft or unpublished marks.
- [ ] Define how students raise result queries and how authorised staff investigate and approve corrections.
- [ ] Preserve the original result, revised result, reason, authorisation and timestamps.
- [ ] Confirm whether clinical/practical placement schedules and records are in scope.
- [ ] Define progression and completion status visibility using institution-approved rules only.

## 7. Examination eligibility and permits
- [ ] Document the official eligibility rules and the office authorised to approve exceptions.
- [ ] Define which eligibility conditions and outstanding requirements students can see.
- [ ] Confirm whether exam permits/IDs are generated in the portal and who authorises them.
- [ ] Define correction and appeal workflows for disputed eligibility.
- [ ] Do not calculate or display a definitive eligibility decision until the underlying rules and data are approved and validated.

## 8. NACTVET certificate requests and tracking
- [ ] Confirm the institution's internal process for completion checks, clearance and certificate-related requests.
- [ ] Define which request stages and tracking details students may view.
- [ ] Identify the responsible office for each internal review and approval.
- [ ] Define how official NACTVET status or verification information may be referenced, if an authorised source exists.
- [ ] Clearly distinguish internal college tracking from official NACTVET certificate issuance and verification.
- [ ] Do not present the college portal as issuing NACTVET certificates.

## 9. Library self-service
- [ ] Confirm catalogue search and availability information students may access.
- [ ] Define visibility of current loans, due dates, renewals, reservations and return history.
- [ ] Confirm lending limits, renewal rules, fines and clearance rules with the Library.
- [ ] Define how users request corrections to library records.
- [ ] Confirm access to digital resources and applicable licence/copyright restrictions.

## 10. Student welfare self-service
- [ ] Identify welfare requests, appointment booking and support information suitable for self-service.
- [ ] Define confidential intake and case-routing options.
- [ ] Identify which categories require restricted handling or immediate human review.
- [ ] Define safe contact preferences and how the portal avoids exposing sensitive requests on shared devices.
- [ ] Confirm referral, safeguarding and emergency escalation procedures with responsible institutional staff.
- [ ] Do not automate diagnosis, disciplinary decisions, safeguarding risk scores or sensitive case outcomes.
- [ ] Define what case status a student can see without exposing internal confidential notes.

## 11. Student communications and preferences
- [ ] Confirm approved channels (portal inbox, SMS, email or other channels) and responsible sender identities.
- [ ] Define which messages are official notices and how delivery/acknowledgement is recorded.
- [ ] Let users manage permitted contact preferences without suppressing mandatory institutional notices.
- [ ] Define notification frequency, quiet periods, language and accessibility requirements.
- [ ] Avoid placing sensitive personal, academic, welfare or financial details in insecure message previews.
- [ ] Define bounced-message, failed-delivery and changed-contact handling.

## 12. Staff self-service
- [ ] Confirm which staff categories and employment statuses are eligible.
- [ ] Define staff access to their own profile, contact details and controlled correction requests.
- [ ] Confirm visibility and download rules for contracts, appointment letters and personal HR documents.
- [ ] Define staff credential, professional registration, permit and licence expiry visibility and update requests.
- [ ] Confirm leave requests, balances, approvals and cancellation workflows.
- [ ] Define attendance, shift, workload and timetable visibility/correction requests.
- [ ] Confirm access to CPD/training records and evidence submission.
- [ ] Define staff HR enquiries and request tracking.
- [ ] Keep approvals restricted to authorised supervisors/HR roles; staff must not approve their own requests.
- [ ] Confirm what staff may see about colleagues (default should be no access unless explicitly authorised).

## 13. Accessibility, language and device constraints
- [ ] Confirm English and Kiswahili content requirements and who approves translations.
- [ ] Design for mobile-first use, common Android devices and limited screen sizes.
- [ ] Define low-bandwidth performance targets and acceptable page/data sizes.
- [ ] Confirm accessibility requirements for keyboard navigation, contrast, text scaling and assistive technology.
- [ ] Define support for users with disabilities and alternative assisted-service routes.
- [ ] Test on campus networks and common mobile networks in both campuses.

## 14. Privacy, consent and delegated access
- [ ] Map each portal data field to its source, purpose, owner and authorised audience.
- [ ] Apply least privilege and institution/campus scoping to every read and write.
- [ ] Define privacy notices, lawful basis/consent requirements and retention with appropriate institutional advice.
- [ ] Confirm rules for parents, guardians, sponsors or other delegates, including student age/status and explicit authorisation.
- [ ] Provide revocation and expiry of delegated access.
- [ ] Prevent one student or staff member from accessing another person's records by changing URLs, IDs or request payloads.
- [ ] Define treatment of sensitive welfare, health-related, disciplinary and HR information.
- [ ] Ensure exports, downloads and printed pages respect the same access rules.

## 15. Audit, data ownership and approvals
- [ ] Record sign-in/security events and sensitive record access where appropriate.
- [ ] Audit profile-change requests, submissions, approvals, rejections and administrative overrides.
- [ ] Preserve original values and a traceable history for official record changes.
- [ ] Define retention, access to audit records and review responsibilities.
- [ ] Confirm each workflow's submitter, reviewer, approver and escalation authority.
- [ ] Ensure no user can approve their own request where separation of duties is required.

## 16. Offline use and shared-device safety
- [ ] Decide whether any portal function must work offline; default sensitive transactions to online server validation.
- [ ] Define whether cached information is permitted and which data must never be cached.
- [ ] Clear or protect local session data on logout, timeout and account switching.
- [ ] Provide clear warnings for shared/public devices and safe sign-out.
- [ ] Define behaviour during interrupted submissions so users can identify whether a request was received.
- [ ] Prevent duplicate payments/evidence submissions and duplicate requests on retry.

## 17. Testing and acceptance
- [ ] Test each portal role against a documented permission matrix.
- [ ] Test cross-student, cross-staff, cross-campus and cross-institution access denial.
- [ ] Test account activation, recovery, suspension, MFA and session revocation.
- [ ] Test approval boundaries, audit history and rejected/corrected requests.
- [ ] Test unpublished marks and confidential welfare/HR records remain inaccessible.
- [ ] Test accessibility, language, mobile layouts, low bandwidth and interrupted connectivity.
- [ ] Test uploads, file validation, malware scanning and storage access controls before enabling uploads.
- [ ] Complete user acceptance testing with representative students, staff and responsible offices.
- [ ] Obtain written sign-off from Registry, Finance, Academic, HR, ICT, Welfare and institutional management as applicable.

## 18. Self-service capability register and sign-off
For every proposed capability, record:
- [ ] Portal audience (applicant, student, staff, authorised delegate).
- [ ] User need and expected benefit.
- [ ] Data source and responsible office.
- [ ] View, submit, update-request or approval permissions.
- [ ] Required evidence and validation.
- [ ] Approval route, audit events and notification requirements.
- [ ] Privacy classification, retention and access restrictions.
- [ ] Campus/programme applicability and release priority.
- [ ] Dependencies, risks, test cases and acceptance owner.
- [ ] Decision: approved, deferred, rejected or needs further discovery.

**Institutional sign-off:** Record the name/role of each approving office, decision date, unresolved issues and version of the approved capability register. No capability should be treated as approved merely because it appears in this checklist.

## Implementation boundary
This document is for requirements discovery. It does not authorise collection of real student/staff data, portal launch, integrations, automated decisions or changes to official records. Implementation must follow approved workflows, security/privacy design, testing and institutional sign-off. The existing repository remains a test prototype and is **NOT production-ready**.
