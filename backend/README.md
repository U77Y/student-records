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
