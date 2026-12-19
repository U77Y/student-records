# NEMAHAI Notifications, Communication & Workflow Automation Requirements Discovery Checklist

**Status:** Discovery draft — pending confirmation and approval by NEMAHAI.  
**Purpose:** Define how the CMIS communicates events, routes approvals, reminds responsible users and records delivery outcomes across campuses and departments.  
**Principle:** Notifications inform users; they do not replace authorisation, approval, official records or human judgement.

## 1. Communication governance and ownership
- [ ] Who owns institutional communications sent through the CMIS?
- [ ] Which departments may authorise messages to students, staff, guardians or external parties?
- [ ] Who approves message templates, sender identities, languages and branding?
- [ ] Which messages are operational, academic, financial, emergency or promotional?
- [ ] Define prohibited content and sensitive data that must never be sent through ordinary notifications.
- [ ] Who maintains recipient groups and verifies that contact details are current?
- [ ] Define complaint, opt-out, correction and escalation procedures.
- [ ] Confirm applicable consent, privacy, communications and record-retention requirements with the responsible institutional officer.

## 2. Notification events and business triggers
- [ ] List events that may trigger a notification: application status, admission offer, registration, fee posting, payment verification/rejection, timetable changes, examination notices, results publication, certificate request updates, HR actions, library due dates and approved welfare follow-ups.
- [ ] For each event, identify the authoritative source record and the event owner.
- [ ] Define exactly when a notification is triggered (for example, after approval or publication, not while a record is still draft).
- [ ] Identify events that must never send automatically.
- [ ] Define duplicate-event suppression and idempotency so retries do not send repeated messages.
- [ ] Define which events require immediate delivery versus a scheduled digest.
- [ ] Confirm whether campus, department, programme, cohort or individual targeting is permitted.

## 3. Channels and provider requirements
- [ ] Confirm required channels: in-app inbox, email, SMS or other institution-approved channels.
- [ ] Identify approved providers, sender IDs, domain authentication and account owners.
- [ ] Verify provider APIs, delivery receipts, rate limits, service availability and pricing before committing to integration.
- [ ] Define fallback channel and escalation when a provider is unavailable.
- [ ] Confirm whether WhatsApp or other messaging channels are permitted and under what official account and policy.
- [ ] Define channel-specific message length, attachment and link restrictions.
- [ ] Keep credentials and API keys in approved secret storage; never commit them to the repository or message templates.

## 4. Recipient identity, contact data and preferences
- [ ] Identify the authoritative source for student, staff and approved external contact details.
- [ ] Define phone/email verification and correction procedures.
- [ ] How are invalid, shared, changed or recycled phone numbers handled?
- [ ] Can users choose language, channel, quiet hours or non-essential notification preferences?
- [ ] Which notices are mandatory service communications and which may be opted out of?
- [ ] Define consent evidence and withdrawal handling where required.
- [ ] How are guardians or emergency contacts authorised and verified before messages are sent?
- [ ] Prevent exposure of recipient lists through CC, group SMS or visible bulk recipient fields.

## 5. Message templates and content control
- [ ] Create an approved template catalogue with purpose, owner, audience, channel and language.
- [ ] Who may create, edit, test, approve, publish, retire and version templates?
- [ ] Define permitted merge fields and validate them against the intended recipient.
- [ ] Prevent sensitive details (passwords, full identity numbers, private welfare information, detailed debt or marks) from appearing in insecure messages.
- [ ] Require clear institution identity, contact route and safe next step in official notices.
- [ ] Define link safety, expiry and authentication requirements for any self-service link.
- [ ] Record template version and approval for every sent message.
- [ ] Support English/Kiswahili wording only after review by an authorised language/content owner.

## 6. Workflow and approval routing
- [ ] Identify each workflow needing routing: admission decisions, fee adjustments, payment review, marks moderation/publication, certificate tracking, procurement, leave, HR actions and other approved processes.
- [ ] For each workflow, define initiator, reviewer, approver, authority limits and escalation owner.
- [ ] Define whether approval is sequential, parallel or conditional.
- [ ] Define required evidence, comments, rejection reasons and resubmission rules.
- [ ] Prevent self-approval and conflicts of interest where required.
- [ ] Define delegation/acting arrangements, start/end dates and audit requirements.
- [ ] Define what happens when an approver is absent, account is disabled or deadline expires.
- [ ] Ensure notifications cannot approve, reject or alter the underlying workflow by themselves.

## 7. Reminders, deadlines and escalation
- [ ] List approved deadlines and responsible roles for each process.
- [ ] Define reminder schedule, timezone, working days, holidays and quiet hours.
- [ ] Define escalation thresholds and who receives overdue alerts.
- [ ] Avoid sending reminders after completion, cancellation, rejection or reassignment.
- [ ] Define snooze, acknowledgement and resolution behaviour.
- [ ] Prevent reminder storms using rate limits, batching and deduplication.
- [ ] Who may change due dates or escalation rules, and how is that change audited?
- [ ] Confirm whether SMS costs require approval or limits per department/campaign.

## 8. In-app inbox and user experience
- [ ] Should users have a persistent notification inbox with read/unread status?
- [ ] Define filters, priority, archive, search and retention behaviour.
- [ ] Which notices require acknowledgement, and what constitutes valid acknowledgement?
- [ ] Can users navigate to the relevant record, subject to permission checks?
- [ ] Ensure a notification does not reveal record details to a user who has since lost access.
- [ ] Define mobile, desktop, low-bandwidth and accessibility expectations.
- [ ] Provide clear distinction between informational notices, warnings and actions requiring attention.

## 9. Delivery tracking, failures and retries
- [ ] What delivery states are needed (queued, sent to provider, delivered if confirmed, failed, expired, cancelled)?
- [ ] Distinguish provider acceptance from confirmed delivery or user reading.
- [ ] Define retry count, backoff, expiry and dead-letter handling.
- [ ] Who monitors failed messages and resolves invalid contacts or provider faults?
- [ ] Define how provider callbacks/webhooks are authenticated and replay-protected.
- [ ] Ensure duplicate callbacks or retries do not duplicate workflow actions.
- [ ] Define how provider outages and message backlogs are communicated.
- [ ] Record failure reason safely without storing unnecessary message secrets or sensitive payloads.

## 10. Bulk communications and campaigns
- [ ] Which roles may send bulk messages and to which authorised audiences?
- [ ] Require preview, recipient count, sample review and approval before sending?
- [ ] Define safeguards for accidental all-student/all-staff messages.
- [ ] Confirm whether bulk messages need two-person approval and scheduled release.
- [ ] Define rate limits, provider cost estimates and sending windows.
- [ ] Prevent arbitrary spreadsheet uploads from becoming unverified recipient lists.
- [ ] Record audience definition, template version, approver and delivery summary.
- [ ] Define correction or follow-up procedure after an erroneous bulk message.

## 11. Sensitive communications and safeguarding
- [ ] Identify communications involving welfare, counselling, safeguarding, disability, complaints, disciplinary or medical-related matters.
- [ ] Restrict recipients and content to the minimum necessary.
- [ ] Use neutral notifications that direct authorised users to a secure application view rather than exposing sensitive case details.
- [ ] Confirm whether any sensitive workflow must use a separate approved channel or manual contact.
- [ ] Define emergency communication authority and verification procedures.
- [ ] Do not automatically disclose sensitive student information to guardians or third parties without an approved basis.
- [ ] Do not automate diagnosis, disciplinary outcomes or high-impact decisions through message rules.

## 12. Audit, privacy and retention
- [ ] Record event ID, recipient reference, channel, template/version, sender/initiator, approval, timestamps and delivery status.
- [ ] Define which message content is retained, masked or not stored.
- [ ] Restrict access to message history and recipient contact data.
- [ ] Log template changes, audience selection, bulk send approvals, retries and administrative overrides.
- [ ] Define retention and deletion schedules for messages, delivery logs and provider metadata.
- [ ] Define how users request correction of contact details or challenge an inappropriate message.
- [ ] Ensure exports and audit reports follow institution, campus and department access controls.

## 13. Integration, operations and cost control
- [ ] Identify the official provider owner, API documentation, contract, pricing and support contact for each channel.
- [ ] Define queue infrastructure, monitoring, availability and operational ownership.
- [ ] Define secret rotation, webhook validation and provider account recovery.
- [ ] Estimate message volume by channel, department and month using realistic assumptions.
- [ ] Define budget caps, approval thresholds, usage alerts and provider billing reconciliation.
- [ ] Identify service dependencies and safe behaviour when the notification service is unavailable.
- [ ] Define backup/restore expectations for templates, workflow definitions and audit history.
- [ ] Define test/sandbox accounts and ensure test messages cannot reach real recipients.

## 14. Testing and acceptance
- [ ] Test each event trigger against approved source-record transitions.
- [ ] Test wrong recipient, missing contact, revoked access and duplicate event scenarios.
- [ ] Test approval order, self-approval prevention, delegation and overdue escalation.
- [ ] Test retry/backoff, provider outage, invalid callback and duplicate webhook cases.
- [ ] Test bulk-send preview, recipient counts, cost limits and cancellation.
- [ ] Test that sensitive content is not exposed in SMS/email previews or logs.
- [ ] Verify audit completeness, access controls and retention behaviour.
- [ ] Obtain acceptance from ICT, relevant department owners and institutional management before enabling live messages.

## 15. Notification and workflow register
For every proposed notification or automated workflow, record:
- Workflow/event name and business purpose
- Triggering source record and exact state transition
- Recipient role/person and audience-selection rule
- Channel and approved template/version
- Content classification and sensitive-data restrictions
- Initiator, reviewer, approver and escalation path
- Schedule, timezone, quiet hours and expiry
- Retry, duplicate-suppression and failure handling
- Provider, estimated cost and accountable owner
- Audit/retention requirements
- Test evidence, acceptance status and approval date

## Implementation boundary
This checklist does not approve any messaging provider, sender ID, consent model, automated approval, reminder schedule, bulk campaign or escalation policy. These must be confirmed by NEMAHAI and, where applicable, the relevant provider and responsible adviser. Notifications must never bypass role permissions, approval controls or the authoritative workflow record.

## Acceptance
- Institutional management: ____________________  Date: __________
- ICT representative: __________________________  Date: __________
- Registry/Admissions representative: ___________  Date: __________
- Finance representative: _______________________  Date: __________
- Academic/Examinations representative: __________  Date: __________
- HR/Student Welfare representatives: ___________  Date: __________
