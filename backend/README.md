# NEMAHAI Backend Foundation

Initial API foundation for the NEMAHAI CMIS department and identity workstream.

## Current endpoints

- `GET /api/health` — API and PostgreSQL connectivity check.
- `POST /api/auth/login` — username/password authentication, server-side PostgreSQL session.
- `GET /api/auth/me` — current authenticated user, roles, departments and permissions.
- `POST /api/auth/logout` — destroy current session.
- `POST /api/auth/change-password` — verify the current password, set a permanent password and invalidate other sessions.
- `POST /api/auth/mfa/setup` — create an encrypted pending authenticator secret and return the one-time setup secret/otpauth URI.
- `POST /api/auth/mfa/confirm` — verify a TOTP code, enable MFA and return ten one-time recovery codes.
- `POST /api/auth/mfa/disable` — disable MFA after current-password and authenticator-code verification.
- `POST /api/auth/mfa/recovery-request` — submit a non-enumerating, password-verified request when both the authenticator and recovery codes are lost.
- `GET /api/users/mfa-reset-requests` — Owner/Admin role-scoped MFA recovery approval queue.
- `POST /api/users/mfa-reset-requests/:requestId/review` — approve/reject recovery within the Owner/Admin hierarchy.
- `GET /api/auth/sessions` — list the signed-in user's active sessions using opaque management keys.
- `DELETE /api/auth/sessions/:sessionKey` — revoke one of the user's other sessions; the current session must use logout.
- `GET /api/departments` — list active departments in the signed-in user's institution.
- `POST /api/departments` — create a department with `departments.create` permission.
- `GET /api/users/staff` — administrator lists institution HOD and staff accounts.
- `GET /api/users/staff-requests/mine` — HOD lists only their own submitted requests.
- `GET /api/departments/mine` — authenticated user lists only departments assigned to their account.
- `GET /api/users/admins` — owner lists institution administrator accounts.
- `GET /api/users/admins/history` — owner views administrator registration history.
- `POST /api/users/admins` — owner creates an administrator.
- `POST /api/users/staff` — administrator creates an HOD or staff account.
- `POST /api/users/staff-requests` — HOD requests an account for an assigned department.
- `GET /api/users/staff-requests` — administrator lists account requests.
- `POST /api/users/staff-requests/:requestId/review` — administrator approves or rejects a request.
- `POST /api/users/password-reset-requests` — user requests recovery for their own account.
- `GET /api/users/password-reset-requests` — authorised Owner/Admin lists requests for their permitted role level.
- `POST /api/users/password-reset-requests/:requestId/review` — authorised Owner/Admin approves or rejects a request.
- `PATCH /api/users/:userId/status` — Owner suspends/reactivates Admin; Admin manages HOD/Staff.
- `GET /api/users/audit-logs` — role-scoped searchable institution audit history.
- `GET /api/users/:userId/sessions` — Owner views Admin sessions; Admin views HOD/Staff sessions.
- `DELETE /api/users/:userId/sessions/:sessionKey` — Owner/Admin revokes subordinate sessions within the same role boundary.
- `GET /api/finance/payments` — list institution- and Finance-department-scoped payment submissions; supports `status`, `q`, `limit` (1–100, default 50) and `offset` query parameters, plus total counts, status summaries and `hasMore` for pagination.
- `POST /api/finance/payments` — submit a payment record.
- `GET /api/finance/payments/:paymentId/events` — view payment submission and review history.
- `POST /api/finance/payments/:paymentId/review` — Finance HOD verifies or rejects a pending payment.

## Setup

1. Install Node.js 20+ and PostgreSQL.
2. Create an empty database for the project.
3. Copy `.env.example` to `.env` and set a strong random `SESSION_SECRET` (32+ characters), a dedicated random 32-byte `MFA_ENCRYPTION_KEY` (64 hex characters), and the correct `DATABASE_URL`. Keep the MFA key separate from the session secret and back it up securely; losing it makes enrolled authenticator secrets undecryptable. Generate it with `openssl rand -hex 32` and store it in the deployment secret manager.
4. Apply migrations `001_initial_schema.sql` through `016_identity_tenant_integrity.sql` in numeric order to the database. Migration 016 adds institution-scoped foreign keys for identity and audit relationships and stops if existing cross-institution references are detected.
5. Run `npm install`, `npm run typecheck`, `npm run build`, then `npm start`.

## One-time initial owner bootstrap

Run this only after applying the migration and confirming this database is the intended institution database. The command refuses to run if any user already exists in the database.

1. Set these variables in the backend process environment (do not commit them to Git):
   - `BOOTSTRAP_INSTITUTION_CODE` — e.g. `NEMAHAI`
   - `BOOTSTRAP_INSTITUTION_NAME` — official institution name
   - `BOOTSTRAP_OWNER_USERNAME` — unique owner login
   - `BOOTSTRAP_OWNER_FULL_NAME` — owner's full name
   - `BOOTSTRAP_OWNER_PASSWORD` — unique password of at least 14 characters
2. From the `backend` directory run `npm run bootstrap:owner`.
3. Remove the bootstrap variables from the environment immediately after the command succeeds. Keep the password in an approved password manager.
4. Start the API with `npm start` and test `GET /api/health`, then sign in through the frontend.

The bootstrap runs in a database transaction, hashes the password with bcrypt, creates the institution owner role, grants the owner only department read/create, administrator read/create, administrator reset/status management and institution audit permissions, seeds admin/HOD/staff roles with narrower permissions, and writes an audit event. The initial Owner is not forced to rotate the password supplied during the secure bootstrap. It does not create an owner password in source code or print the password. Do not run this against a database containing real users or production data without an approved change and backup.

No default owner, admin, password or public account-registration endpoint is provided. Provision the first institution owner through a reviewed, secure one-time administrative bootstrap process before enabling real logins.

## Security notes

- Passwords are verified against bcrypt hashes; plaintext passwords are never stored.
- Newly provisioned Admin/HOD/Staff accounts and users whose reset is approved must change the supplied temporary password before accessing any protected college module. The Owner can use the bootstrap password; ordinary password changes require the current password and at least 14 characters.
- Password changes invalidate other active sessions and create an audit event. The system retains the five most recent previous password hashes and rejects reuse during password changes and reset approvals.
- Users can inspect their own active sessions and revoke other sessions. The current session can only be ended with logout.
- Owner can inspect/revoke Admin sessions; Admin can inspect/revoke HOD/Staff sessions. Session management keys are HMAC-derived and raw session IDs/cookies are never returned by the API. Revocations are audited.
- Sessions are stored in PostgreSQL and use HttpOnly, SameSite=Lax cookies. Idle sessions expire after 30 minutes; active sessions have a 12-hour absolute lifetime. Each account may have at most five active sessions; a new login evicts the oldest session when needed, and the eviction is audited.
- Login is rate limited; Helmet headers and server-side permission middleware are enabled.
- Optional account MFA uses RFC 6238 TOTP (30-second period, six digits, SHA-1) with a ±1-step clock window. Authenticator secrets are encrypted at rest using AES-256-GCM and a dedicated `MFA_ENCRYPTION_KEY`; recovery codes are bcrypt-hashed, displayed once and single-use. Accounts with MFA enabled cannot sign in with password alone. Users should save recovery codes offline. MFA enrollment and disable controls are available from the signed-in account Security panel; setup and confirmation both require the current password. Pending enrollment secrets expire after ten minutes. Each accepted TOTP time-step is consumed once in PostgreSQL, preventing replay and concurrent duplicate logins. Users can disable/re-enrol using either a current TOTP or one unused recovery code, plus their current password. Enabling/disabling MFA revokes all other sessions while preserving the current session.
- If a user loses both the authenticator and all recovery codes, `POST /api/auth/mfa/recovery-request` verifies their password and creates a pending request without creating a login session or bypassing MFA. The response is deliberately generic to prevent account/MFA enumeration and the endpoint is rate-limited. Recovery-code consumption is transactional and audited; concurrent attempts cannot redeem the same code twice. Admin reviews HOD/Staff requests; Owner reviews Admin requests. Before approval, the institution must independently verify the person's identity outside the system. Approval clears the old authenticator secret and recovery codes and revokes every target session; the user must sign in again and enroll a new authenticator. Owner recovery is deliberately not self-service; it requires an institution-approved out-of-band bootstrap/support procedure.
- All tenant queries are scoped to the authenticated institution.
- No role or department self-selection is accepted at login.
- Do not deploy with development secrets or use real institutional data until deployment, TLS, backup/restore, CSRF review, account provisioning, monitoring and security testing are complete.

## System Administrator dashboard

The System Administrator can create departments, create HOD/staff accounts assigned to a department, view the institution HOD/staff directory and review HOD staff-account requests. HOD requests are limited to the requester's assigned department. Apply migrations through `016_identity_tenant_integrity.sql`; existing administrator sessions must sign out and sign back in to refresh permissions. Department and staff data is served by the PostgreSQL API.

## HOD workspace

HOD accounts sign in through the same login page. The server-provided `hod` role routes them to the HOD workspace. It shows only departments assigned to that HOD and staff-account requests submitted by that HOD. A HOD can submit a staff request only for an assigned department; the request does not create an account. An institution administrator must approve or reject it and supply the initial password when approving. HODs cannot view other HODs' requests or approve their own requests.

## Staff workspace

Staff accounts sign in through the same authenticated login flow and receive a dedicated read-only workspace. The workspace displays the signed-in user's name, username, server-provided role code(s), authenticated session status and active department assignments returned by `GET /api/departments/mine`. It does not expose other users' records or enable student, finance, attendance, academic, timetable or other department operations. Those workflows must be discovered and approved before implementation.

## Owner dashboard

The institution owner can view administrator accounts, create administrator accounts and review the latest administrator-registration audit events from the Owner Dashboard. Apply migrations through `016_identity_tenant_integrity.sql`; existing owner sessions must sign out and sign back in to refresh permissions.

## Backup and restore operations\n\nSee [the PostgreSQL backup and restore runbook](docs/backup-and-restore.md). It is an operational procedure draft, not an automated backup job. A production backup, off-site upload, secret-recovery test and isolated restore drill have not yet been performed.\n\n## Not yet implemented

This is a backend foundation, not a complete production CMIS. HOD delegation beyond staff-account requests, campus scoping and production deployment controls remain outstanding. MFA enrollment, login enforcement, recovery-code handling and hierarchical lost-factor recovery are implemented with API/browser CI coverage. A full independent security review, operational recovery policy and production deployment controls remain outstanding. Login security enforces 30-minute inactivity expiry, 12-hour absolute session lifetime and a five-session per-account limit. Account provisioning, password recovery/rotation, account lifecycle, session management, audit viewing and the Finance payment register have automated CI coverage for syntax/typecheck/build, PostgreSQL migrations and API integration, tenant isolation, and Playwright browser workflows. Production deployment, operational monitoring, backup/restore drills and independent security review remain outstanding. The student and academic records remain browser-local prototype data; they are not backed by PostgreSQL. Authenticated Finance workspace users now use the PostgreSQL-backed payment register rather than the older local Finance prototype.


## Finance & Accounting — payment register (phase 1)

Finance payment records are stored in PostgreSQL. A staff/HOD account must be assigned to an active department named `Finance & Accounting` or coded `FINANCE`; generic staff/HOD accounts in other departments are denied by the API. Finance staff can submit and view records. A Finance HOD can verify or reject pending submissions. Each submission and decision writes a payment-event row and an institution-scoped audit event. Payment-event history is append-only, and the API exposes no edit/delete route for payment submissions.

The register captures student reference/name, amount in TZS, payment method, transaction reference (required for bank/mobile money), payment date, optional evidence URL and notes. The list API supports server-side search across student reference/name, transaction reference, payment ID and submitter, plus bounded pagination; the CSV export retrieves all pages matching the active search and status filters. Evidence URL is a reference only; file upload/storage is not implemented. Verification is a manual college review, not a bank API integration. Student balances, fee schedules, reconciliation, expenses and financial statements are not implemented yet because PostgreSQL student/fee master data and approved workflows are not yet in place. Existing accounts must sign out and sign back in after migration `005_finance_payments.sql` so the session receives the new permissions.
