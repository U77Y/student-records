# NEMAHAI Library Management — Requirements Discovery Checklist

**Status:** Discovery draft — pending review and approval by NEMAHAI.  
**Purpose:** Establish library services, collections, circulation, access, and reporting requirements before implementation.  
**Important:** This checklist is not an approved library policy, copyright opinion, or institutional lending rule.

## 1. Library structure and service model
- [ ] Confirm campuses and library locations.
- [ ] Confirm whether each campus has a library, reading room, departmental collection, or shared central library.
- [ ] Identify library opening hours, service days, holidays and after-hours access needs.
- [ ] Identify library staff, supervisors and responsible management.
- [ ] Confirm whether the library serves students, lecturers, other staff, visitors or external members.
- [ ] Define membership eligibility and approval.
- [ ] Confirm whether physical, digital and reference-only collections are in scope.

## 2. Member and borrower records
- [ ] Define borrower categories and required profile fields.
- [ ] Confirm the authoritative student/staff identity source and unique identifiers.
- [ ] Define membership registration, activation, suspension, expiry and exit processes.
- [ ] Confirm how campus, programme, year/class and department are associated with members.
- [ ] Define member status changes when students defer, graduate, transfer or leave.
- [ ] Confirm whether borrower photographs or identity-document copies are genuinely necessary; minimise sensitive data.
- [ ] Define who can view and update member records.
- [ ] Agree how duplicate and incorrect member records are corrected with an audit trail.

## 3. Catalogue and collection management
- [ ] Define material types: books, journals, periodicals, reference works, reports, theses, teaching resources and digital resources.
- [ ] Confirm catalogue fields: title, author, edition, publisher, publication year, ISBN/ISSN, subject, language and classification.
- [ ] Select the cataloguing and classification standards already used by the library, if any.
- [ ] Define accession/inventory numbers and barcode or QR requirements.
- [ ] Track multiple copies, volumes, editions and item-level identifiers.
- [ ] Record campus, branch, shelf/location and collection category.
- [ ] Define acquisition source, donation records and purchase references.
- [ ] Define withdrawn, lost, damaged, missing and archived item states.
- [ ] Confirm who may create, edit, merge and withdraw catalogue records.
- [ ] Define catalogue import templates and duplicate detection.

## 4. Circulation: borrowing, returns and renewals
- [ ] Define which material types can be borrowed and which are reference-only.
- [ ] Confirm borrower loan limits by member category.
- [ ] Define loan periods, due-date calculation, weekends and public holidays.
- [ ] Define issue, return, renewal, reservation and cancellation workflows.
- [ ] Confirm whether renewals are blocked when another borrower has reserved an item.
- [ ] Define handling of overdue, lost, damaged or unreturned items.
- [ ] Confirm whether loans can be transferred between campuses and how items are returned.
- [ ] Define how staff record exceptions and who approves them.
- [ ] Preserve transaction history; do not silently delete or overwrite circulation events.

## 5. Reservations and queues
- [ ] Confirm whether members may reserve currently borrowed or available items.
- [ ] Define queue ordering, reservation expiry and member notification.
- [ ] Define collection windows and what happens when a reservation is not collected.
- [ ] Confirm whether reservations are campus-specific or can be fulfilled across campuses.
- [ ] Define staff override rules and required reasons.
- [ ] Confirm whether high-demand items require special lending rules approved by management.

## 6. Fines, fees and clearance
- [ ] Confirm whether overdue fines, replacement charges or other library fees exist.
- [ ] If fees exist, document the institution-approved rates, exemptions, caps and effective dates; do not assume them.
- [ ] Define who assesses, waives, adjusts and approves charges.
- [ ] Confirm how payments are recorded and reconciled with Finance.
- [ ] Define how disputes and lost/damaged item cases are handled.
- [ ] Confirm whether library clearance is required for graduation, transfer or exit, and who authorises it.
- [ ] Define the interface with student finance/debt records without duplicating or silently changing financial balances.
- [ ] Confirm how a clearance decision and its evidence are retained.

## 7. Digital resources and copyright controls
- [ ] Identify licensed databases, e-books, journals and institutional repositories.
- [ ] Confirm licence terms, permitted user groups, campus/IP restrictions and expiry dates.
- [ ] Define authentication and access methods for off-campus use.
- [ ] Confirm whether the system stores files, links to licensed platforms or only maintains catalogue metadata.
- [ ] Define access controls for theses, student work, examination materials and restricted documents.
- [ ] Confirm copyright permissions before uploading, sharing or distributing any digital content.
- [ ] Define digital resource renewal reminders and licence-owner responsibilities.
- [ ] Do not bypass paywalls, licence restrictions or digital rights controls.

## 8. Search, discovery and user experience
- [ ] Define search fields: title, author, subject, ISBN, keyword, category and accession number.
- [ ] Confirm filters for campus, material type, availability, language and publication date.
- [ ] Define whether students can view their loans, due dates, reservations and account notices.
- [ ] Confirm accessibility, mobile usability and English/Kiswahili language needs.
- [ ] Define catalogue visibility for guests and unauthenticated users.
- [ ] Confirm whether users need recommendations or reading lists, and who curates them.

## 9. Roles, permissions and operational controls
- [ ] Map librarian, assistant, library HOD, student borrower, lecturer and management roles as applicable.
- [ ] Define campus-level and collection-level access.
- [ ] Separate catalogue maintenance, circulation, fine adjustment and clearance approval where required.
- [ ] Define who can override due dates, waive charges, mark items lost or approve write-offs.
- [ ] Define temporary delegation and staff exit/access revocation.
- [ ] Confirm read-only audit access for authorised management.
- [ ] Require reason and actor identity for sensitive overrides and corrections.

## 10. Notifications and communication
- [ ] Confirm approved notification channels: in-app, email, SMS or other channels.
- [ ] Define reminders for due dates, overdue items, reservations ready for collection and membership expiry.
- [ ] Confirm message templates and language.
- [ ] Define delivery retry, failed-message handling and notification preferences.
- [ ] Confirm who may send bulk notices and how recipients are selected.
- [ ] Avoid exposing borrower details in messages sent to shared or unverified contact channels.

## 11. Reports, audit and data protection
- [ ] Define reports: catalogue inventory, available/borrowed items, overdue loans, reservations, lost/damaged items, acquisitions, usage and member activity.
- [ ] Confirm filters by campus, date, category, programme and material type.
- [ ] Define report/export permissions and audit logging for exports.
- [ ] Record who creates, edits, issues, returns, renews, reserves, adjusts and clears records, with timestamps.
- [ ] Define retention periods for borrower history, circulation events and supporting documents.
- [ ] Minimise personal data and restrict access to individual borrowing histories.
- [ ] Confirm backup, restore, incident response and authorised data access requirements.
- [ ] Define how corrections and data-subject requests are handled under applicable institutional policy.

## 12. Data migration, integrations and sign-off
- [ ] Identify existing catalogues, spreadsheets, accession registers, borrower lists and circulation records.
- [ ] Identify source owners, formats, duplicates, missing fields and data quality risks.
- [ ] Agree opening inventory verification and sign-off by campus.
- [ ] Confirm integration with student/staff registry, authentication, Finance and notification services.
- [ ] Define barcode scanners, label printers, computers and network requirements.
- [ ] Confirm whether offline circulation is required and how later synchronisation conflicts are resolved.
- [ ] Agree import validation, reconciliation and rollback procedures.
- [ ] Library staff validate workflows and acceptance criteria.
- [ ] NEMAHAI management approves policy decisions, roles, retention and final scope before implementation.

## Implementation boundary
Until NEMAHAI confirms its rules, the system must not invent loan periods, borrowing limits, fine rates, clearance conditions, access eligibility or retention periods. Digital content must only be made available within the institution's licence and copyright permissions. Prototypes must use synthetic data. Production use requires approved policies, privacy and access controls, audit testing, backup/restore testing and operational sign-off.
