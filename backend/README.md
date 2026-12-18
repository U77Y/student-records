# NEMAHAI Backend Foundation

Initial API foundation for the NEMAHAI CMIS department and identity workstream.

## Current endpoints

- `GET /api/health` — API and PostgreSQL connectivity check.
- `POST /api/auth/login` — username/password authentication, server-side PostgreSQL session.
- `GET /api/auth/me` — current authenticated user, roles, departments and permissions.
- `POST /api/auth/logout` — destroy current session.
- `GET /api/departments` — list active departments in the signed-in user's institution.
- `POST /api/departments` — create a department with `departments.create` permission.

## Setup

1. Install Node.js 20+ and PostgreSQL.
2. Create an empty database for the project.
3. Copy `.env.example` to `.env` and set a strong random `SESSION_SECRET` (32+ characters) and the correct `DATABASE_URL`.
4. Apply `migrations/001_initial_schema.sql` to the database.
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

The bootstrap runs in a database transaction, hashes the password with bcrypt, creates the institution owner role, grants only the currently implemented department read/create permissions, and writes an audit event. It does not create an owner password in source code or print the password. Do not run this against a database containing real users or production data without an approved change and backup.

No default owner, admin, password or public account-registration endpoint is provided. Provision the first institution owner through a reviewed, secure one-time administrative bootstrap process before enabling real logins.

## Security notes

- Passwords are verified against bcrypt hashes; plaintext passwords are never stored.
- Sessions are stored in PostgreSQL and use HttpOnly, SameSite=Lax cookies.
- Login is rate limited; Helmet headers and server-side permission middleware are enabled.
- All tenant queries are scoped to the authenticated institution.
- No role or department self-selection is accepted at login.
- Do not deploy with development secrets or use real institutional data until deployment, TLS, backup/restore, CSRF review, account provisioning, monitoring and security testing are complete.

## Not yet implemented

This is a backend foundation, not a complete production CMIS. User provisioning/approval APIs, HOD delegation rules, full audit event service, password reset/MFA, campus scoping, server-backed account provisioning and automated tests remain to be implemented. The static frontend now calls the backend login, session restore and logout endpoints; its student/finance/academic records remain browser-local prototype data and are not backed by PostgreSQL. The existing static frontend still uses its prototype flow until a later integration step.
