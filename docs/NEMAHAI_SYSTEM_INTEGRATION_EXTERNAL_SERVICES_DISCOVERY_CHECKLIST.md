# NEMAHAI System Integration & External Services — Discovery Checklist

**Status:** Discovery only. This checklist does not authorise live connections, credentials exchange, data transfer or vendor procurement.

**Institution:** New Mafinga Health & Allied Institute (NEMAHAI)  
**Purpose:** Identify and validate external systems, providers and interfaces that a future institution-wide CMIS may need to exchange data with, while preserving security, auditability, institutional control and clear ownership.

## 1. Integration governance and inventory
- [ ] Appoint an institutional integration owner and technical contact.
- [ ] List each requested integration, business purpose, sponsoring department and expected benefit.
- [ ] Identify the authoritative system for every exchanged data element.
- [ ] Classify each integration as read-only lookup, inbound data, outbound data, bidirectional exchange or notification-only.
- [ ] Define business owner, technical owner, data owner, support contact and escalation path.
- [ ] Confirm whether an integration is mandatory, optional, deferred or out of scope.
- [ ] Record provider, product/service name, contract status, environment and evidence source.
- [ ] Require written institutional approval before any external connection or data sharing.

## 2. Provider and capability verification
- [ ] Identify the legal provider and official product/service documentation.
- [ ] Verify that the provider actually offers the required API or supported interface.
- [ ] Obtain current API documentation, version, terms of use and support arrangements directly from the provider.
- [ ] Confirm whether the interface is available to education institutions in Tanzania and under what conditions.
- [ ] Confirm onboarding, institutional eligibility, approvals, contracts, fees and lead times.
- [ ] Distinguish documented capabilities from sales statements, assumptions or unverified third-party claims.
- [ ] Record evidence URL/document, date checked, contact and verification status.
- [ ] Do not represent an integration as available until provider access and technical feasibility are confirmed.

## 3. Integration use-case and workflow definition
- [ ] Describe the user/business event that initiates each exchange.
- [ ] Define the data sent, received, displayed and retained.
- [ ] Specify who initiates, reviews, approves, retries and reconciles the exchange.
- [ ] Define normal, delayed, rejected, duplicate, partial and failed outcomes.
- [ ] Identify whether a human must approve before an external action occurs.
- [ ] Define the authoritative status when the provider and CMIS disagree.
- [ ] Prevent external responses from silently overwriting approved institutional records.
- [ ] Define manual fallback procedures and how later reconciliation occurs.

## 4. Banking, CRDB and payment-provider integrations
- [ ] Confirm the exact bank/payment provider and institution-owned account/service involved.
- [ ] Establish whether an official merchant, collection, control-number, statement or transaction API exists for NEMAHAI's use case.
- [ ] Obtain official onboarding requirements, contracts, fees, test environment and technical documentation.
- [ ] Confirm supported payment methods, currencies, transaction identifiers and settlement statuses.
- [ ] Define how payment notifications are authenticated and matched to the correct student, invoice and institution.
- [ ] Define treatment of partial payments, overpayments, reversals, refunds, chargebacks, duplicates and late notifications.
- [ ] Establish reconciliation against provider statements and the institution's finance ledger.
- [ ] Ensure a callback or notification alone is not treated as final settlement without the provider's documented status semantics.
- [ ] Define idempotency, signature validation, replay protection and secure secret rotation.
- [ ] Retain manual Finance review and exception queues where required.
- [ ] Do not collect or store card PINs, mobile-money PINs, banking passwords or other customer authentication secrets.
- [ ] Do not claim CRDB or mobile-money integration exists until provider approval, sandbox tests and production acceptance are complete.

## 5. NACTVET and regulatory/qualification information
- [ ] Confirm the exact official NACTVET service or authorised channel relevant to the college's workflow.
- [ ] Verify whether an API or other approved electronic verification route is available to NEMAHAI.
- [ ] Confirm eligibility, institutional authorisation, permitted purpose, fees and access conditions.
- [ ] Define which identifiers and minimum data may be submitted for a verification request.
- [ ] Define how official responses, reference numbers, timestamps and evidence are stored.
- [ ] Distinguish internal college completion/clearance and request tracking from NACTVET decisions, award records and certificate issuance.
- [ ] Define manual verification fallback and how staff record the source and date of a check.
- [ ] Do not scrape restricted portals, bypass access controls or imply direct integration without formal authorisation.
- [ ] Do not describe the college as the issuer of NACTVET certificates.

## 6. SMS, email and communication providers
- [ ] Confirm approved SMS aggregator, email service or other communication provider.
- [ ] Verify sender ID registration, domain authentication, delivery reporting and local regulatory/provider requirements.
- [ ] Define message categories, authorised senders, recipient sources and permitted content.
- [ ] Define consent/preferences where applicable, opt-out handling and mandatory-notice exceptions.
- [ ] Confirm supported languages, Unicode/Kiswahili characters, message length and delivery cost.
- [ ] Define delivery receipts, retries, duplicate suppression and invalid-number handling.
- [ ] Keep sensitive finance, academic, HR and welfare details out of insecure message content/previews.
- [ ] Confirm provider data location, retention, subcontractors and access controls.
- [ ] Establish budget limits, usage monitoring and approval for bulk campaigns.
- [ ] Ensure portal inbox remains the authoritative record where appropriate; SMS/email delivery is not proof that a user read a notice.

## 7. Identity, authentication and directory services
- [ ] Determine whether an institutional identity provider or directory already exists.
- [ ] Confirm supported standards and exact provider capability (for example, OIDC or SAML) before selecting a design.
- [ ] Define account linking, unique subject identifiers, role mapping and deprovisioning.
- [ ] Establish MFA, session, recovery and emergency-access expectations.
- [ ] Prevent external identity claims from granting institutional roles without local approval.
- [ ] Define treatment of users without institutional email or reliable phone access.
- [ ] Document account suspension, staff exit, student completion and role-change synchronisation.
- [ ] Avoid storing third-party passwords or using insecure shared credentials.

## 8. Accounting, payroll and other institutional systems
- [ ] Inventory existing accounting, payroll, HR, learning, library or document systems.
- [ ] Identify the authoritative owner of suppliers, chart of accounts, payroll results, staff and other shared data.
- [ ] Define whether exchange is file-based, API-based or manual and why.
- [ ] Agree field mappings, codes, identifiers, posting periods and reconciliation controls.
- [ ] Define approval boundaries; CMIS must not silently post financial or payroll transactions.
- [ ] Confirm whether payroll is in scope or remains in an existing specialist system.
- [ ] Define error handling, correction, reversal and audit requirements.
- [ ] Confirm licensing, contracts, vendor support and data-export rights.

## 9. API and technical interface requirements
- [ ] Obtain current interface specifications and versioning/deprecation policy.
- [ ] Define authentication method, scopes, least privilege and credential ownership.
- [ ] Require TLS for network transport and validate certificates.
- [ ] Define request/response schemas, validation, character encoding and timezone rules.
- [ ] Define rate limits, quotas, payload limits, pagination and timeout behaviour.
- [ ] Define idempotency keys for operations that may be retried.
- [ ] Define webhook signature verification, timestamp tolerance and replay protection where webhooks are supported.
- [ ] Define correlation IDs and safe diagnostic logging.
- [ ] Define version compatibility, change notification and upgrade testing.
- [ ] Never place API keys, tokens, private keys or passwords in Git, browser code, screenshots or ordinary logs.

## 10. Data protection and cross-border processing
- [ ] Map personal data fields exchanged, purpose, data subjects and recipient/provider.
- [ ] Establish the institution's authority and applicable privacy obligations before sharing.
- [ ] Minimise data sent; do not transfer whole student/staff records when a small subset is sufficient.
- [ ] Confirm provider data residency, cross-border transfers, subprocessors and onward sharing.
- [ ] Agree retention, deletion, access/correction requests and breach notification responsibilities.
- [ ] Define encryption, key custody, access review and secure deletion.
- [ ] Complete a privacy/security risk assessment for sensitive or high-impact integrations.
- [ ] Ensure welfare and HR data receive appropriately restricted handling.
- [ ] Obtain institutional approval and any required notices/agreements before production data exchange.

## 11. Reliability, reconciliation and failure handling
- [ ] Define availability expectations and provider service commitments.
- [ ] Define connection, read and write timeouts and safe retry policy.
- [ ] Distinguish transient failures from permanent validation or authorisation errors.
- [ ] Prevent retry storms and duplicate transactions.
- [ ] Define durable queueing or controlled retry records where asynchronous exchange is required.
- [ ] Provide a monitored exception queue with accountable resolution owner.
- [ ] Reconcile sent, received, accepted, rejected and settled records.
- [ ] Define manual fallback, outage communications and recovery reconciliation.
- [ ] Define alert thresholds and escalation for prolonged provider outages.
- [ ] Avoid making the whole CMIS unavailable solely because a non-critical external service is unavailable.

## 12. Security, fraud prevention and audit
- [ ] Threat-model each integration and its trust boundary.
- [ ] Use separate credentials and permissions for sandbox, test and production.
- [ ] Store secrets in an approved secrets-management process, not in source code or shared documents.
- [ ] Rotate/revoke credentials and certificates on a documented schedule and after suspected compromise.
- [ ] Validate inbound data and treat provider payloads as untrusted input.
- [ ] Restrict outbound destinations and protect against SSRF and unsafe redirects.
- [ ] Verify provider signatures/authentication before processing callbacks.
- [ ] Log actor/service identity, event type, correlation ID, timestamp and outcome without exposing sensitive payloads.
- [ ] Alert on unusual volume, repeated failures, signature errors and unexpected permission use.
- [ ] Define incident ownership, evidence preservation and provider notification steps.

## 13. Environments, testing and release
- [ ] Confirm provider sandbox/test availability and test-account approval.
- [ ] Use synthetic test identities and transactions wherever possible.
- [ ] Test success, rejection, timeout, malformed payload, duplicate, replay and out-of-order event cases.
- [ ] Test reconciliation and manual fallback with responsible department staff.
- [ ] Verify tenant/campus boundaries and least-privilege scopes.
- [ ] Conduct security review and resolve critical/high-risk issues before production.
- [ ] Obtain technical, business, Finance/Registry and ICT acceptance as applicable.
- [ ] Define production rollout, monitoring, rollback and provider support contacts.
- [ ] Confirm no real transactions or official record changes occur during sandbox testing.

## 14. Costs, contracts and vendor management
- [ ] Record setup, recurring, per-message, per-transaction, support and change fees.
- [ ] Confirm taxes, currency, minimum commitments and payment terms.
- [ ] Identify contract owner, renewal date, termination rights and service credits.
- [ ] Confirm ownership/export of institution data and transition support on termination.
- [ ] Review provider security assurances and incident history using reliable evidence.
- [ ] Define vendor access approvals, support windows and audit rights.
- [ ] Compare alternatives using total cost, availability, data protection and operational burden.
- [ ] Obtain budget approval before enabling billable usage.
- [ ] Avoid unapproved paid cloud/server dependencies.

## 15. Integration register and sign-off
For every proposed integration, record:
- [ ] Business purpose, sponsoring department and process owner.
- [ ] Provider identity, official documentation, evidence and verification date.
- [ ] Capability and access eligibility confirmed by provider.
- [ ] Data fields, direction, frequency, source of truth and sensitivity.
- [ ] Authentication, scopes, secrets owner and environment separation.
- [ ] Fees, contracts, service levels, quotas and support contact.
- [ ] Failure modes, reconciliation, fallback and incident handling.
- [ ] Privacy/security assessment and retention arrangements.
- [ ] Test results, acceptance evidence, release/rollback plan and operational owner.
- [ ] Decision: approved for design, pilot only, deferred, rejected or awaiting provider confirmation.

**Institutional sign-off:** Obtain approval from the sponsoring department, ICT/security, data owner, Finance where payments or costs are involved, and institutional management as required. Record approver roles, decision dates, conditions and evidence references.

## Implementation boundary
This checklist is discovery only. It does not establish that any provider offers an API, that NEMAHAI is eligible for access, or that any integration is implemented. Do not request or store production credentials, transmit real personal/financial data, trigger payments or alter official records until provider capability, institutional authority, contracts, privacy/security controls, testing and written sign-off are complete. The repository remains a test prototype and is **NOT production-ready**.
