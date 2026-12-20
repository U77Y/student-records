import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { pool } from '../src/db';

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
}

async function main() {
  const institutionCode = required('BOOTSTRAP_INSTITUTION_CODE').toUpperCase();
  const institutionName = required('BOOTSTRAP_INSTITUTION_NAME');
  const username = required('BOOTSTRAP_OWNER_USERNAME').toLowerCase();
  const fullName = required('BOOTSTRAP_OWNER_FULL_NAME');
  const password = required('BOOTSTRAP_OWNER_PASSWORD');

  if (!/^[A-Z0-9_-]{3,40}$/.test(institutionCode)) {
    throw new Error('Institution code must be 3-40 characters: A-Z, 0-9, underscore or hyphen.');
  }
  if (!/^[a-z0-9._-]{3,100}$/.test(username)) {
    throw new Error('Owner username must be 3-100 lowercase letters, numbers, dots, underscores or hyphens.');
  }
  if (password.length < 14 || password.length > 200) {
    throw new Error('Owner password must contain 14-200 characters.');
  }
  if (fullName.length > 180 || institutionName.length > 180) {
    throw new Error('Name fields must not exceed 180 characters.');
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('LOCK TABLE institutions IN EXCLUSIVE MODE');
    await client.query('LOCK TABLE users IN EXCLUSIVE MODE');

    const existing = await client.query('SELECT COUNT(*)::int AS count FROM users');
    if (existing.rows[0].count !== 0) {
      throw new Error('Bootstrap blocked: at least one user already exists. This command is one-time only.');
    }

    const institution = await client.query(
      `INSERT INTO institutions (code, name)
       VALUES ($1, $2)
       ON CONFLICT (code) DO UPDATE SET name = institutions.name
       RETURNING id, code, name`,
      [institutionCode, institutionName]
    );
    const institutionId = institution.rows[0].id;

    const passwordHash = await bcrypt.hash(password, 12);
    const userResult = await client.query(
      `INSERT INTO users
         (institution_id, username, full_name, password_hash, status, is_active)
       VALUES ($1, $2, $3, $4, 'active', TRUE)
       RETURNING id, username, full_name`,
      [institutionId, username, fullName, passwordHash]
    );
    const user = userResult.rows[0];

    await client.query(
      `INSERT INTO roles (institution_id, code, name, description, is_system)
       VALUES ($1, 'owner', 'Institution Owner', 'Initial institution owner account', TRUE)
       ON CONFLICT (institution_id, code) DO NOTHING`,
      [institutionId]
    );
    const roleResult = await client.query(
      'SELECT id FROM roles WHERE institution_id = $1 AND code = $2',
      [institutionId, 'owner']
    );
    const roleId = roleResult.rows[0].id;

    const permissions = [
      ['departments.read', 'View institution departments'],
      ['departments.create', 'Create institution departments'],
      ['admins.create', 'Create institution administrator accounts'],
      ['admins.read', 'View institution administrator accounts and registration history'],
      ['staff.create', 'Create staff and HOD accounts'],
      ['staff.read', 'View institution HOD and staff accounts'],
      ['staff.request', 'Request staff accounts for an assigned department'],
      ['staff_requests.read', 'View staff account requests'],
      ['staff_requests.review', 'Approve or reject staff account requests'],
      ['password_reset.request', 'Request a password reset for own account'],
      ['password_reset.review_staff', 'Review password reset requests for HOD and staff accounts'],
      ['password_reset.review_admin', 'Review password reset requests for administrator accounts'],
      ['accounts.status.manage_staff', 'Suspend or reactivate HOD and staff accounts'],
      ['accounts.status.manage_admin', 'Suspend or reactivate administrator accounts'],
      ['audit.logs.read_staff', 'Read audit activity involving HOD and staff accounts'],
      ['audit.logs.read_all', 'Read all institution audit activity'],
      ['sessions.manage_staff', 'View and revoke sessions belonging to HOD and staff accounts'],
      ['sessions.manage_admin', 'View and revoke sessions belonging to administrator accounts'],
      ['mfa.reset.review_staff', 'Review MFA recovery requests for HOD and staff accounts'],
      ['mfa.reset.review_admin', 'Review MFA recovery requests for administrator accounts'],
      ['students.read', 'View institution student registry records'],
      ['students.create', 'Register students in the institution registry'],
      ['students.update', 'Update student identity and placement records'],
      ['students.portal.manage', 'Provision and reset linked student portal accounts'],
      ['student.portal.access', 'Access the authenticated student self-service portal'],
      ['finance.payments.read', 'View institution finance payment records'],
      ['finance.payments.create', 'Record student payments for Finance review'],
      ['finance.payments.review', 'Verify or reject submitted student payments'],
      ['finance.fees.read', 'View institution fee plans, schedules and student balances'],
      ['finance.fees.manage', 'Configure tuition plans, ancillary fees and semester assessments'],
      ['finance.fees.adjust', 'Record audited student fee debit and credit adjustments'],
      ['finance.fees.override', 'Approve audited exam-number and exam-eligibility exceptions'],
      ['academic.enrollment.manage', 'Register students into academic semesters'],
      ['academic.exam.issue', 'Issue student examination numbers'],
      ['academic.exam.print', 'Print eligible student examination slips'],
      ['academic.exam.read', 'View academic semester and examination eligibility records'],
      ['academic.courses.manage', 'Manage academic course catalogue and offerings'],
      ['academic.marks.manage', 'Enter and correct student assessment marks'],
      ['academic.grading.manage', 'Configure institutional grading scale'],
      ['academic.results.read', 'View academic results and transcripts'],
      ['academic.results.publish', 'Approve and publish immutable academic results'],
      ['certificates.templates.manage', 'Configure required certificate clearance offices'],
      ['certificates.requests.create', 'Create certificate and transcript requests'],
      ['certificates.requests.read', 'View certificate request and clearance status'],
      ['certificates.clearance.review', 'Review clearance assigned to the user department'],
      ['certificates.requests.approve', 'Approve internally cleared certificate requests'],
      ['certificates.requests.submit', 'Record submission to NACTVET'],
      ['certificates.external.verify', 'Record externally confirmed NACTVET status']
    ];
    for (const [code, description] of permissions) {
      await client.query(
        'INSERT INTO permissions (code, description) VALUES ($1, $2) ON CONFLICT (code) DO NOTHING',
        [code, description]
      );
    }
    await client.query(
      `INSERT INTO role_permissions (role_id, permission_id)
       SELECT $1, id FROM permissions WHERE code = ANY($2::text[])
       ON CONFLICT DO NOTHING`,
      [roleId, ['departments.read', 'departments.create', 'admins.create', 'admins.read', 'password_reset.request', 'password_reset.review_admin', 'accounts.status.manage_admin', 'audit.logs.read_all', 'sessions.manage_admin', 'mfa.reset.review_admin', 'students.read', 'students.create', 'students.update', 'students.portal.manage', 'finance.payments.read', 'finance.payments.create', 'finance.payments.review', 'finance.fees.read', 'finance.fees.manage', 'finance.fees.adjust', 'finance.fees.override', 'academic.enrollment.manage', 'academic.exam.issue', 'academic.exam.print', 'academic.exam.read', 'academic.courses.manage', 'academic.marks.manage', 'academic.grading.manage', 'academic.results.read', 'academic.results.publish', 'certificates.templates.manage', 'certificates.requests.create', 'certificates.requests.read', 'certificates.clearance.review', 'certificates.requests.approve', 'certificates.requests.submit', 'certificates.external.verify']]
    );
    const roleDefinitions = [
      { code: 'admin', name: 'System Administrator', description: 'Institution system administrator', permissions: ['departments.read', 'departments.create', 'staff.read', 'staff.create', 'staff_requests.read', 'staff_requests.review', 'password_reset.request', 'password_reset.review_staff', 'accounts.status.manage_staff', 'audit.logs.read_staff', 'sessions.manage_staff', 'mfa.reset.review_staff', 'students.read', 'students.create', 'students.update', 'students.portal.manage', 'finance.payments.read', 'finance.fees.read', 'academic.enrollment.manage', 'academic.exam.issue', 'academic.exam.print', 'academic.exam.read', 'academic.courses.manage', 'academic.marks.manage', 'academic.grading.manage', 'academic.results.read', 'academic.results.publish', 'certificates.templates.manage', 'certificates.requests.create', 'certificates.requests.read', 'certificates.clearance.review', 'certificates.requests.approve', 'certificates.requests.submit', 'certificates.external.verify'] },
      { code: 'hod', name: 'Head of Department', description: 'Department-scoped head of department', permissions: ['departments.read', 'staff.request', 'password_reset.request', 'finance.payments.read', 'finance.payments.create', 'finance.payments.review', 'finance.fees.read', 'finance.fees.manage', 'finance.fees.adjust', 'finance.fees.override', 'academic.enrollment.manage', 'academic.exam.issue', 'academic.exam.print', 'academic.exam.read', 'academic.courses.manage', 'academic.marks.manage', 'academic.grading.manage', 'academic.results.read', 'academic.results.publish', 'certificates.templates.manage', 'certificates.requests.create', 'certificates.requests.read', 'certificates.clearance.review', 'certificates.requests.approve', 'certificates.requests.submit', 'certificates.external.verify'] },
      { code: 'staff', name: 'Staff', description: 'Institution staff account', permissions: ['departments.read', 'password_reset.request', 'finance.payments.read', 'finance.payments.create', 'finance.fees.read', 'academic.exam.read'] },
      { code: 'student', name: 'Student', description: 'Student self-service portal account', permissions: ['student.portal.access', 'academic.results.read', 'certificates.requests.create', 'certificates.requests.read'] }
    ];
    for (const role of roleDefinitions) {
      await client.query(
        `INSERT INTO roles (institution_id, code, name, description, is_system)
         VALUES ($1, $2, $3, $4, TRUE)
         ON CONFLICT (institution_id, code) DO NOTHING`,
        [institutionId, role.code, role.name, role.description]
      );
      await client.query(
        `INSERT INTO role_permissions (role_id, permission_id)
         SELECT r.id, p.id FROM roles r CROSS JOIN permissions p
         WHERE r.institution_id = $1 AND r.code = $2 AND p.code = ANY($3::text[])
         ON CONFLICT DO NOTHING`,
        [institutionId, role.code, role.permissions]
      );
    }
    await client.query(
      'INSERT INTO user_roles (user_id, role_id, institution_id, assigned_by) VALUES ($1, $2, $3, $1)',
      [user.id, roleId, institutionId]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, 'bootstrap.owner_created', 'user', $3, $4::jsonb)`,
      [institutionId, user.id, user.id, JSON.stringify({ username: user.username, method: 'one_time_cli_bootstrap' })]
    );

    await client.query('COMMIT');
    console.log('Initial institution owner created successfully.');
    console.log(`Institution: ${institution.rows[0].name} (${institution.rows[0].code})`);
    console.log(`Owner username: ${user.username}`);
    console.log('Password: not displayed. Store it in an approved password manager.');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error('Owner bootstrap failed:', error instanceof Error ? error.message : error);
  process.exitCode = 1;
  void pool.end();
});
