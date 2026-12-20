import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import bcrypt from 'bcryptjs';
import { decryptMfaSecret, makeTotp } from '../dist/src/mfa.js';

process.env.MFA_ENCRYPTION_KEY = '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';
import pg from 'pg';

if (process.env.NODE_ENV !== 'test') {
  throw new Error('Refusing to run Finance integration tests unless NODE_ENV=test.');
}
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const port = Number(process.env.TEST_API_PORT || 4173);
const origin = `http://127.0.0.1:${port}`;
const password = 'Integration-Test-Only-2026!';
let server;

async function seed() {
  const institution = (await pool.query(
    "INSERT INTO institutions (code, name) VALUES ('TEST-NEMAHAI', 'NEMAHAI Integration Test') RETURNING id"
  )).rows[0].id;
  const finance = (await pool.query(
    "INSERT INTO departments (institution_id, code, name) VALUES ($1, 'FINANCE', 'Finance & Accounting') RETURNING id",
    [institution]
  )).rows[0].id;
  const ict = (await pool.query(
    "INSERT INTO departments (institution_id, code, name) VALUES ($1, 'ICT', 'ICT') RETURNING id",
    [institution]
  )).rows[0].id;

  const staffRole = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'staff', 'Staff') RETURNING id",
    [institution]
  )).rows[0].id;
  const hodRole = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'hod', 'Head of Department') RETURNING id",
    [institution]
  )).rows[0].id;
  const adminRole = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'admin', 'System Administrator') RETURNING id",
    [institution]
  )).rows[0].id;
  const ownerRole = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'owner', 'Institution Owner') RETURNING id",
    [institution]
  )).rows[0].id;
  const studentRole = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'student', 'Student') RETURNING id",
    [institution]
  )).rows[0].id;

  const grants = await pool.query(
    "SELECT id, code FROM permissions WHERE code IN ('finance.payments.read','finance.payments.create','finance.payments.review','finance.fees.read','finance.fees.manage','finance.fees.adjust','password_reset.request','password_reset.review_staff','password_reset.review_admin','accounts.status.manage_staff','accounts.status.manage_admin','audit.logs.read_staff','audit.logs.read_all','sessions.manage_staff','sessions.manage_admin','staff.create','mfa.reset.review_staff','mfa.reset.review_admin','academic.enrollment.manage','academic.exam.issue','academic.exam.print','academic.exam.read','finance.fees.override','students.portal.manage','student.portal.access','academic.courses.manage','academic.marks.manage','academic.grading.manage','academic.results.read','academic.results.publish','certificates.templates.manage','certificates.requests.create','certificates.requests.read','certificates.clearance.review','certificates.requests.approve','certificates.requests.submit','certificates.external.verify')"
  );
  assert.equal(grants.rows.length, 37, 'Finance, Academic Records, Certificate Tracking, Student Portal, password reset, lifecycle, audit, session and MFA permissions must exist after migrations');
  for (const grant of grants.rows) {
    if (['finance.payments.read','finance.payments.create','finance.fees.read','password_reset.request'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [staffRole, grant.id]);
    }
    if (['finance.payments.read','finance.payments.create','finance.payments.review','finance.fees.read','finance.fees.manage','finance.fees.adjust','finance.fees.override','academic.enrollment.manage','academic.exam.issue','academic.exam.print','academic.exam.read','academic.courses.manage','academic.marks.manage','academic.grading.manage','academic.results.read','academic.results.publish','certificates.templates.manage','certificates.requests.create','certificates.requests.read','certificates.clearance.review','certificates.requests.approve','certificates.requests.submit','certificates.external.verify','password_reset.request'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [hodRole, grant.id]);
    }
    if (['student.portal.access','academic.results.read','certificates.requests.create','certificates.requests.read'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [studentRole, grant.id]);
    }
    if (grant.code === 'students.portal.manage') {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [adminRole, grant.id]);
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [ownerRole, grant.id]);
    }
    if (['password_reset.request','password_reset.review_staff','accounts.status.manage_staff','audit.logs.read_staff','sessions.manage_staff','staff.create','mfa.reset.review_staff'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [adminRole, grant.id]);
    }
    if (['password_reset.request','password_reset.review_admin','accounts.status.manage_admin','audit.logs.read_all','sessions.manage_admin','mfa.reset.review_admin'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [ownerRole, grant.id]);
    }
  }

  const hash = await bcrypt.hash(password, 4);
  async function makeUser(username, fullName, roleId, departmentId) {
    const userId = (await pool.query(
      "INSERT INTO users (institution_id, username, full_name, password_hash, status, is_active) VALUES ($1,$2,$3,$4,'active',TRUE) RETURNING id",
      [institution, username, fullName, hash]
    )).rows[0].id;
    await pool.query('INSERT INTO user_roles (user_id, role_id, institution_id) VALUES ($1,$2,$3)', [userId, roleId, institution]);
    await pool.query('INSERT INTO user_departments (user_id, department_id, institution_id) VALUES ($1,$2,$3)', [userId, departmentId, institution]);
    return userId;
  }

  const foreignInstitution = (await pool.query(
    "INSERT INTO institutions (code, name) VALUES ('TEST-OTHER-COLLEGE', 'Other College Tenant Test') RETURNING id"
  )).rows[0].id;
  const foreignFinance = (await pool.query(
    "INSERT INTO departments (institution_id, code, name) VALUES ($1, 'FINANCE', 'Finance & Accounting') RETURNING id",
    [foreignInstitution]
  )).rows[0].id;
  const foreignStaffRole = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'staff', 'Staff') RETURNING id",
    [foreignInstitution]
  )).rows[0].id;
  const foreignUserId = (await pool.query(
    "INSERT INTO users (institution_id, username, full_name, password_hash, status, is_active) VALUES ($1,'other.college.finance','Other College Finance Staff',$2,'active',TRUE) RETURNING id",
    [foreignInstitution, hash]
  )).rows[0].id;
  await pool.query('INSERT INTO user_roles (user_id, role_id, institution_id) VALUES ($1,$2,$3)', [foreignUserId, foreignStaffRole, foreignInstitution]);
  await pool.query('INSERT INTO user_departments (user_id, department_id, institution_id) VALUES ($1,$2,$3)', [foreignUserId, foreignFinance, foreignInstitution]);
  const foreignPaymentId = (await pool.query(
    `INSERT INTO finance_payments
      (institution_id, department_id, student_reference, student_name, amount, currency, payment_method, payment_reference, payment_date, submitted_by)
     VALUES ($1,$2,'OTHER-COLLEGE-STUDENT','Other College Student',45000,'TZS','bank','OTHER-COLLEGE-REF','2026-12-18',$3)
     RETURNING id`,
    [foreignInstitution, foreignFinance, foreignUserId]
  )).rows[0].id;

  return {
    institution,
    studentRole,
    finance,
    ict,
    foreignInstitution,
    foreignFinance,
    foreignUserId,
    foreignPaymentId,
    staffId: await makeUser('finance.staff.test', 'Finance Staff Test', staffRole, finance),
    hodId: await makeUser('finance.hod.test', 'Finance HOD Test', hodRole, finance),
    adminId: await makeUser('system.admin.test', 'System Admin Test', adminRole, finance),
    ownerId: await makeUser('institution.owner.test', 'Institution Owner Test', ownerRole, finance),
    otherStaffId: await makeUser('ict.staff.test', 'ICT Staff Test', staffRole, ict),
    staffRoleId: staffRole,
    hodRoleId: hodRole,
    ictDepartmentId: ict
  };
}

async function request(path, { method = 'GET', cookie, body, omitOrigin = false } = {}) {
  const response = await fetch(origin + path, {
    method,
    headers: {
      ...(!omitOrigin ? { Origin: origin } : {}),
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await response.text();
  let data = null;
  try { data = text ? JSON.parse(text) : null; } catch { data = text; }
  return { response, data };
}

async function login(username, suppliedPassword = password) {
  const { response, data } = await request('/api/auth/login', {
    method: 'POST',
    body: { username, password: suppliedPassword }
  });
  assert.equal(response.status, 200, `Login failed for ${username}: ${JSON.stringify(data)}`);
  const setCookie = response.headers.get('set-cookie');
  assert.ok(setCookie, 'Login should set a session cookie');
  return setCookie.split(';', 1)[0];
}

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch(origin + '/api/health');
      if (response.ok) return;
    } catch {}
    await delay(250);
  }
  throw new Error('API server did not become healthy in time');
}

try {
  const fixtures = await seed();
  await pool.query('INSERT INTO user_departments(user_id,department_id,institution_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',
    [fixtures.hodId,fixtures.ict,fixtures.institution]);
  const studentId = (await pool.query(
    `INSERT INTO student_records
       (institution_id, registration_number, first_name, last_name, created_by, updated_by)
     VALUES ($1,'NEM-TEST-001','Integration','Student One',$2,$2)
     RETURNING id`,
    [fixtures.institution, fixtures.staffId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO student_placements
       (institution_id, student_id, campus_name, programme_name, cohort_year, created_by)
     VALUES ($1,$2,'Main Campus','Diploma in Nursing',2026,$3)`,
    [fixtures.institution, studentId, fixtures.staffId]
  );
  const foreignStudentId = (await pool.query(
    `INSERT INTO student_records
       (institution_id, registration_number, first_name, last_name, created_by, updated_by)
     VALUES ($1,'OTHER-STUDENT-001','Other','Tenant',$2,$2) RETURNING id`,
    [fixtures.foreignInstitution, fixtures.foreignUserId]
  )).rows[0].id;
  await assert.rejects(
    pool.query(
      `INSERT INTO finance_payments
        (institution_id, department_id, student_id, student_reference, student_name, amount, currency, payment_method, payment_date, submitted_by)
       VALUES ($1,$2,$3,'CROSS-TENANT-STUDENT','Foreign Student',1000,'TZS','cash','2026-12-18',$4)`,
      [fixtures.institution, fixtures.finance, foreignStudentId, fixtures.staffId]
    ),
    (error) => error.code === '23503' && error.constraint === 'finance_payments_student_tenant_fk',
    'Finance payment must reject a Student Registry record from another institution'
  );

  // Database-level tenant integrity: a Finance payment cannot combine an
  // institution with another institution's department or user.
  await assert.rejects(
    pool.query(
      `INSERT INTO finance_payments
        (institution_id, department_id, student_reference, student_name, amount, currency, payment_method, payment_date, submitted_by)
       VALUES ($1,$2,'CROSS-TENANT-DEPT','Cross Tenant Department',1000,'TZS','cash','2026-12-18',$3)`,
      [fixtures.institution, fixtures.foreignFinance, fixtures.staffId]
    ),
    (error) => error.code === '23503',
    'Finance payment must reject a department owned by another institution'
  );
  await assert.rejects(
    pool.query(
      `INSERT INTO finance_payments
        (institution_id, department_id, student_reference, student_name, amount, currency, payment_method, payment_date, submitted_by)
       VALUES ($1,$2,'CROSS-TENANT-USER','Cross Tenant User',1000,'TZS','cash','2026-12-18',$3)`,
      [fixtures.institution, fixtures.finance, fixtures.foreignUserId]
    ),
    (error) => error.code === '23503',
    'Finance payment must reject a submitter owned by another institution'
  );
  await assert.rejects(
    pool.query(
      `INSERT INTO finance_payment_events (institution_id, payment_id, actor_user_id, event_type, details)
       VALUES ($1,$2,$3,'submitted','{}'::jsonb)`,
      [fixtures.institution, fixtures.foreignPaymentId, fixtures.staffId]
    ),
    (error) => error.code === '23503',
    'Finance payment event must reject a payment owned by another institution'
  );
  await assert.rejects(
    pool.query(
      `INSERT INTO finance_payments
        (institution_id, department_id, student_reference, student_name, amount, currency, payment_method, payment_date, submitted_by, reviewed_by)
       VALUES ($1,$2,'CROSS-TENANT-REVIEWER','Cross Tenant Reviewer',1000,'TZS','cash','2026-12-18',$3,$4)`,
      [fixtures.institution, fixtures.finance, fixtures.staffId, fixtures.foreignUserId]
    ),
    (error) => error.code === '23503',
    'Finance payment must reject a reviewer owned by another institution'
  );
  await assert.rejects(
    pool.query(
      `INSERT INTO finance_payment_events (institution_id, payment_id, actor_user_id, event_type, details)
       VALUES ($1,$2,$3,'submitted','{}'::jsonb)`,
      [fixtures.foreignInstitution, fixtures.foreignPaymentId, fixtures.staffId]
    ),
    (error) => error.code === '23503',
    'Finance payment event must reject an actor owned by another institution'
  );

  // Staff-account requests must not mix institutions across requester,
  // department, or reviewer relationships.
  await assert.rejects(
    pool.query(
      `INSERT INTO staff_account_requests
        (institution_id, requested_by, department_id, full_name, username)
       VALUES ($1,$2,$3,'Cross Tenant Requester','cross.tenant.requester')`,
      [fixtures.institution, fixtures.foreignUserId, fixtures.finance]
    ),
    (error) => error.code === '23503',
    'Staff request must reject a requester from another institution'
  );
  await assert.rejects(
    pool.query(
      `INSERT INTO staff_account_requests
        (institution_id, requested_by, department_id, full_name, username)
       VALUES ($1,$2,$3,'Cross Tenant Department','cross.tenant.department')`,
      [fixtures.institution, fixtures.staffId, fixtures.foreignFinance]
    ),
    (error) => error.code === '23503',
    'Staff request must reject a department from another institution'
  );
  await assert.rejects(
    pool.query(
      `INSERT INTO staff_account_requests
        (institution_id, requested_by, department_id, full_name, username, reviewed_by)
       VALUES ($1,$2,$3,'Cross Tenant Reviewer','cross.tenant.reviewer',$4)`,
      [fixtures.institution, fixtures.staffId, fixtures.finance, fixtures.foreignUserId]
    ),
    (error) => error.code === '23503',
    'Staff request must reject a reviewer from another institution'
  );

  // Identity and organization relationships must never cross institution boundaries.
  await assert.rejects(
    pool.query('INSERT INTO user_roles (user_id, role_id, institution_id) VALUES ($1,$2,$3)', [fixtures.staffId, (await pool.query("SELECT id FROM roles WHERE institution_id = $1 AND code = 'staff'", [fixtures.foreignInstitution])).rows[0].id, fixtures.institution]),
    (error) => error.code === '23503',
    'User role assignment must reject a role owned by another institution'
  );
  await assert.rejects(
    pool.query('INSERT INTO user_departments (user_id, department_id, institution_id) VALUES ($1,$2,$3)', [fixtures.staffId, fixtures.foreignFinance, fixtures.institution]),
    (error) => error.code === '23503',
    'User department assignment must reject a department owned by another institution'
  );
  await assert.rejects(
    pool.query('INSERT INTO user_roles (user_id, role_id, institution_id, assigned_by) VALUES ($1,$2,$3,$4)', [fixtures.staffId, fixtures.hodRoleId, fixtures.institution, fixtures.foreignUserId]),
    (error) => error.code === '23503',
    'Role assignment must reject an assigner from another institution'
  );
  await assert.rejects(
    pool.query('INSERT INTO user_departments (user_id, department_id, institution_id, assigned_by) VALUES ($1,$2,$3,$4)', [fixtures.staffId, fixtures.ictDepartmentId, fixtures.institution, fixtures.foreignUserId]),
    (error) => error.code === '23503',
    'Department assignment must reject an assigner from another institution'
  );
  await assert.rejects(
    pool.query("INSERT INTO departments (institution_id, code, name, created_by) VALUES ($1,'CROSS-TENANT-CREATOR','Invalid creator',$2)", [fixtures.institution, fixtures.foreignUserId]),
    (error) => error.code === '23503',
    'Department creator must belong to the same institution'
  );
  await assert.rejects(
    pool.query("INSERT INTO users (institution_id, username, full_name, password_hash, created_by) VALUES ($1,'cross.tenant.creator','Invalid creator',$2,$3)", [fixtures.institution, 'not-a-real-hash', fixtures.foreignUserId]),
    (error) => error.code === '23503',
    'User creator must belong to the same institution'
  );
  await assert.rejects(
    pool.query("INSERT INTO users (institution_id, username, full_name, password_hash, approved_by) VALUES ($1,'cross.tenant.approver','Invalid approver',$2,$3)", [fixtures.institution, 'not-a-real-hash', fixtures.foreignUserId]),
    (error) => error.code === '23503',
    'User approver must belong to the same institution'
  );
  await assert.rejects(
    pool.query("INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type) VALUES ($1,$2,'cross_tenant.test','user')", [fixtures.institution, fixtures.foreignUserId]),
    (error) => error.code === '23503',
    'Audit log must reject an actor from another institution'
  );

  const immutableAudit = (await pool.query(
    `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id)
     VALUES ($1,$2,'test.append_only','test','audit-immutability')
     RETURNING id`,
    [fixtures.institution, fixtures.staffId]
  )).rows[0].id;
  await assert.rejects(
    pool.query("UPDATE audit_logs SET details = '{\"tampered\":true}'::jsonb WHERE id = $1", [immutableAudit]),
    (error) => error.code === '55000',
    'Audit log rows must reject UPDATE'
  );
  await assert.rejects(
    pool.query('DELETE FROM audit_logs WHERE id = $1', [immutableAudit]),
    (error) => error.code === '55000',
    'Audit log rows must reject DELETE'
  );

  server = spawn(process.execPath, ['dist/src/server.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PORT: String(port),
      APP_ORIGIN: origin,
      SESSION_SECRET: 'integration-test-session-secret-at-least-32-characters',
      MFA_ENCRYPTION_KEY: process.env.MFA_ENCRYPTION_KEY
    },
    stdio: 'inherit'
  });
  await waitForServer();

  const missingOrigin = await request('/api/auth/login', {
    method: 'POST', body: { username: 'nobody', password: 'invalid' }, omitOrigin: true
  });
  assert.equal(missingOrigin.response.status, 403, 'State-changing requests without Origin must be rejected');
  assert.equal(missingOrigin.data.error, 'ORIGIN_NOT_ALLOWED');


  const unauthenticated = await request('/api/finance/payments');
  assert.equal(unauthenticated.response.status, 401, 'Unauthenticated access must be denied');

  // Newly provisioned staff must change the initial password before accessing protected modules.
  const initialStaffPassword = 'Initial-Staff-Password-2026!';
  const createdStaff = await request('/api/users/staff', {
    method: 'POST', cookie: await login('system.admin.test'),
    body: { username: 'newly.provisioned.staff', fullName: 'Newly Provisioned Staff', password: initialStaffPassword, roleCode: 'staff', departmentId: fixtures.finance }
  });
  assert.equal(createdStaff.response.status, 201, `Admin staff provisioning failed: ${JSON.stringify(createdStaff.data)}`);
  assert.equal(createdStaff.data.user.must_change_password, true, 'New staff account must be flagged for forced password change');
  const newHireCookie = await login('newly.provisioned.staff', initialStaffPassword);
  const newHireMe = await request('/api/auth/me', { cookie: newHireCookie });
  assert.equal(newHireMe.response.status, 200);
  const newHirePasswordChangeOtherDeviceCookie = await login('newly.provisioned.staff', initialStaffPassword);
  assert.equal(newHireMe.data.user.mustChangePassword, true);
  const newHireBlocked = await request('/api/finance/payments', { cookie: newHireCookie });
  assert.equal(newHireBlocked.response.status, 403);
  assert.equal(newHireBlocked.data.error, 'PASSWORD_CHANGE_REQUIRED');
  const samePasswordRejected = await request('/api/auth/change-password', {
    method: 'POST', cookie: newHireCookie,
    body: { currentPassword: initialStaffPassword, newPassword: initialStaffPassword }
  });
  assert.equal(samePasswordRejected.response.status, 400, 'New password must differ from current password');
  const wrongCurrentPassword = await request('/api/auth/change-password', {
    method: 'POST', cookie: newHireCookie,
    body: { currentPassword: 'Wrong-Initial-Password-2026!', newPassword: 'Permanent-Staff-Password-2026!' }
  });
  assert.equal(wrongCurrentPassword.response.status, 400);
  const changedInitialPassword = await request('/api/auth/change-password', {
    method: 'POST', cookie: newHireCookie,
    body: { currentPassword: initialStaffPassword, newPassword: 'Permanent-Staff-Password-2026!' }
  });
  assert.equal(changedInitialPassword.response.status, 200);
  const newHireAccess = await request('/api/finance/payments', { cookie: newHireCookie });
  assert.equal(newHireAccess.response.status, 200, 'Changing initial password must unlock authorised modules');
  const invalidatedOtherDevice = await request('/api/auth/me', { cookie: newHirePasswordChangeOtherDeviceCookie });
  assert.equal(invalidatedOtherDevice.response.status, 401, 'Changing a password must invalidate sessions on other devices');
  const newHireMeAfterChange = await request('/api/auth/me', { cookie: newHireCookie });
  assert.equal(newHireMeAfterChange.data.user.mustChangePassword, false);
  const newHireOtherActiveSessionCookie = await login('newly.provisioned.staff', 'Permanent-Staff-Password-2026!');
  const ownSessions = await request('/api/auth/sessions', { cookie: newHireCookie });
  assert.equal(ownSessions.response.status, 200);
  assert.equal(ownSessions.data.total, 2, 'User should see both active sessions for their own account');
  assert.equal(ownSessions.data.sessions.filter((item) => item.isCurrent).length, 1);
  assert.ok(ownSessions.data.sessions.every((item) => /^[a-f0-9]{64}$/.test(item.sessionKey)), 'Session IDs must be represented by opaque management keys');
  assert.ok(ownSessions.data.sessions.every((item) => typeof item.device === 'string'), 'Session list should include browser/device metadata');
  const otherSessionKey = ownSessions.data.sessions.find((item) => !item.isCurrent).sessionKey;
  const selfRevokesOther = await request('/api/auth/sessions/' + otherSessionKey, { method: 'DELETE', cookie: newHireCookie });
  assert.equal(selfRevokesOther.response.status, 200);
  assert.equal((await request('/api/auth/me', { cookie: newHireOtherActiveSessionCookie })).response.status, 401, 'Self-service revocation must immediately invalidate the selected session');
  const oldInitialLogin = await request('/api/auth/login', { method: 'POST', body: { username: 'newly.provisioned.staff', password: initialStaffPassword } });
  assert.equal(oldInitialLogin.response.status, 401, 'Initial password must stop working after forced change');
  const permanentLogin = await login('newly.provisioned.staff', 'Permanent-Staff-Password-2026!');
  assert.equal((await request('/api/auth/me', { cookie: permanentLogin })).data.user.mustChangePassword, false);
  const previousPasswordReuse = await request('/api/auth/change-password', {
    method: 'POST', cookie: permanentLogin,
    body: { currentPassword: 'Permanent-Staff-Password-2026!', newPassword: initialStaffPassword }
  });
  assert.equal(previousPasswordReuse.response.status, 400);
  assert.equal(previousPasswordReuse.data.error, 'PASSWORD_REUSE_NOT_ALLOWED',
    'A user must not reuse a previously used password');

  const staffCookie = await login('finance.staff.test');
  const adminCookie = await login('system.admin.test');
  const hodCookie = await login('finance.hod.test');
  const otherCookie = await login('ict.staff.test');
  const registryLookup = await request('/api/finance/students?q=NEM-TEST-001', { cookie: staffCookie });
  assert.equal(registryLookup.response.status, 200);
  assert.equal(registryLookup.data.students[0].id, studentId, 'Finance student lookup must return the authoritative Registry record');
  assert.equal(registryLookup.data.students[0].registrationNumber, 'NEM-TEST-001');

  const tuitionScheduleBlocked = await request('/api/finance/fees/schedules', {
    method:'POST',cookie:hodCookie,
    body:{programmeName:'Diploma in Nursing',cohortYear:2026,academicYear:'2026/2027',feeCode:'TUITION',feeName:'Tuition fee',amount:1800000}
  });
  assert.equal(tuitionScheduleBlocked.response.status,409,'Tuition and school fees must be assessed only through the 50-30-20 programme plan');
  const staffFeeScheduleDenied = await request('/api/finance/fees/schedules', {
    method: 'POST', cookie: staffCookie,
    body: { programmeName: 'Diploma in Nursing', cohortYear: 2026, academicYear: '2026/2027',
      feeCode: 'REGISTRATION', feeName: 'Registration fee', amount: 1800000 }
  });
  assert.equal(staffFeeScheduleDenied.response.status, 403, 'Finance staff may read fee data but cannot configure fee schedules');
  const duplicateTuitionScheduleRejected = await request('/api/finance/fees/schedules', {
    method: 'POST', cookie: hodCookie,
    body: { programmeName: 'Diploma in Nursing', cohortYear: 2026, academicYear: '2026/2027',
      feeCode: 'TUITION', feeName: 'Tuition fee', amount: 1800000 }
  });
  assert.equal(duplicateTuitionScheduleRejected.response.status, 409,
    'Tuition must be defined once in the 50/30/20 programme fee plan, not duplicated as an ancillary fee schedule');
  const duplicateSchoolFeeRejected = await request('/api/finance/fees/schedules', {
    method: 'POST', cookie: hodCookie,
    body: { programmeName: 'Diploma in Nursing', cohortYear: 2026, academicYear: '2026/2027',
      feeCode: 'SCHOOL_FEE', feeName: 'School fee', amount: 100000 }
  });
  assert.equal(duplicateSchoolFeeRejected.response.status, 409,
    'Mandatory school fees must use the semester fee plan rather than a separate duplicate schedule');
  const createdFeeSchedule = await request('/api/finance/fees/schedules', {
    method: 'POST', cookie: hodCookie,
    body: { programmeName: 'Diploma in Nursing', cohortYear: 2026, academicYear: '2026/2027',
      feeCode: 'REGISTRATION', feeName: 'Registration fee', amount: 1800000, dueDate: '2027-01-31' }
  });
  assert.equal(createdFeeSchedule.response.status, 201, `HOD fee schedule creation failed: ${JSON.stringify(createdFeeSchedule.data)}`);
  const feeScheduleId = createdFeeSchedule.data.schedule.id;
  const duplicateFeeSchedule = await request('/api/finance/fees/schedules', {
    method: 'POST', cookie: hodCookie,
    body: { programmeName: 'Diploma in Nursing', cohortYear: 2026, academicYear: '2026/2027',
      feeCode: 'REGISTRATION', feeName: 'Registration fee', amount: 1800000 }
  });
  assert.equal(duplicateFeeSchedule.response.status, 409, 'Duplicate fee schedule identity must be rejected');
  const feeAssessment = await request('/api/finance/fees/assessments', {
    method: 'POST', cookie: hodCookie, body: { studentId, feeScheduleId }
  });
  assert.equal(feeAssessment.response.status, 201, `Fee assessment failed: ${JSON.stringify(feeAssessment.data)}`);
  const duplicateAssessment = await request('/api/finance/fees/assessments', {
    method: 'POST', cookie: hodCookie, body: { studentId, feeScheduleId }
  });
  assert.equal(duplicateAssessment.response.status, 409, 'A fee schedule must not be assessed twice to the same student');
  const initialFeeBalance = await request('/api/finance/fees/balances?q=NEM-TEST-001', { cookie: staffCookie });
  assert.equal(initialFeeBalance.response.status, 200);
  assert.equal(initialFeeBalance.data.balances[0].assessedAmount, '1800000.00');
  assert.equal(initialFeeBalance.data.balances[0].verifiedPaidAmount, '0.00',
    'Pending and unreviewed payments must not reduce a student fee balance');

  const missingRegistryStudent = await request('/api/finance/payments', {
    method: 'POST', cookie: staffCookie,
    body: { studentId: '00000000-0000-4000-8000-000000000001', payerName: 'Test payer', amount: 1000, paymentMethod: 'cash', paymentDate: '2026-12-18' }
  });
  assert.equal(missingRegistryStudent.response.status, 404, 'Finance must reject a student ID not present in the institution Registry');

  const submitted = await request('/api/finance/payments', {
    method: 'POST',
    cookie: staffCookie,
    body: {
      studentId,
      payerName: 'Integration Test Payer',
      amount: 250000,
      paymentMethod: 'bank',
      paymentReference: 'BANK-TEST-REF-001',
      paymentDate: '2026-12-18',
      notes: 'Automated integration test'
    }
  });
  assert.equal(submitted.response.status, 201, `Payment submission failed: ${JSON.stringify(submitted.data)}`);
  const paymentId = submitted.data.payment.id;
  assert.equal(submitted.data.payment.status, 'pending');
  assert.equal(submitted.data.payment.payer_name, 'Integration Test Payer', 'Actual payer identity must be retained separately from the staff submitter');

  const invalidPrecision = await request('/api/finance/payments', {
    method: 'POST',
    cookie: staffCookie,
    body: {
      studentId,
      payerName: 'Integration Test Payer',
      amount: 125.678,
      paymentMethod: 'cash',
      paymentDate: '2026-12-18'
    }
  });
  assert.equal(invalidPrecision.response.status, 400, 'Payment amounts with more than two decimal places must be rejected instead of silently rounded by PostgreSQL');

  const duplicate = await request('/api/finance/payments', {
    method: 'POST',
    cookie: staffCookie,
    body: {
      studentId,
      payerName: 'Integration Test Payer',
      amount: 100000,
      paymentMethod: 'bank',
      paymentReference: 'BANK-TEST-REF-001',
      paymentDate: '2026-12-18'
    }
  });
  assert.equal(duplicate.response.status, 409, 'Duplicate bank reference must be rejected');

  const staffReview = await request(`/api/finance/payments/${paymentId}/review`, {
    method: 'POST',
    cookie: staffCookie,
    body: { decision: 'verified', reviewNote: 'Should be forbidden' }
  });
  assert.equal(staffReview.response.status, 403, 'Finance staff must not review payments');

  const otherDepartment = await request('/api/finance/payments', { cookie: otherCookie });
  assert.equal(otherDepartment.response.status, 403, 'Non-Finance department staff must be blocked');

  const pendingList = await request('/api/finance/payments?status=pending', { cookie: hodCookie });
  assert.equal(pendingList.response.status, 200);
  assert.ok(pendingList.data.payments.some((item) => item.id === paymentId), 'Finance HOD should see pending payment');
  assert.ok(!pendingList.data.payments.some((item) => item.id === fixtures.foreignPaymentId), 'Finance HOD must not see another institution payment');

  const foreignHistory = await request(`/api/finance/payments/${fixtures.foreignPaymentId}/events`, { cookie: hodCookie });
  assert.equal(foreignHistory.response.status, 404, 'Finance HOD must not read another institution payment history');

  const foreignReview = await request(`/api/finance/payments/${fixtures.foreignPaymentId}/review`, {
    method: 'POST',
    cookie: hodCookie,
    body: { decision: 'verified', reviewNote: 'Cross-tenant review attempt must fail' }
  });
  assert.equal(foreignReview.response.status, 404, 'Finance HOD must not review another institution payment');

  const verified = await request(`/api/finance/payments/${paymentId}/review`, {
    method: 'POST',
    cookie: hodCookie,
    body: { decision: 'verified', reviewNote: 'Matched against the test bank receipt' }
  });
  assert.equal(verified.response.status, 200, `HOD verification failed: ${JSON.stringify(verified.data)}`);
  assert.equal(verified.data.status, 'verified');
  const balanceAfterVerification = await request('/api/finance/fees/balances?q=NEM-TEST-001', { cookie: hodCookie });
  assert.equal(balanceAfterVerification.response.status, 200);
  assert.equal(balanceAfterVerification.data.balances[0].verifiedPaidAmount, '250000.00',
    'Only verified linked Finance payments must count toward fees');
  assert.equal(balanceAfterVerification.data.balances[0].balance, '1550000.00');
  const creditAdjustment = await request('/api/finance/fees/adjustments', {
    method: 'POST', cookie: hodCookie,
    body: { studentId, adjustmentType: 'credit', amount: 50000, reason: 'Approved scholarship credit' }
  });
  assert.equal(creditAdjustment.response.status, 201);
  const debitAdjustment = await request('/api/finance/fees/adjustments', {
    method: 'POST', cookie: hodCookie,
    body: { studentId, adjustmentType: 'debit', amount: 10000, reason: 'Approved additional fee' }
  });
  assert.equal(debitAdjustment.response.status, 201);
  const adjustedBalance = await request('/api/finance/fees/balances?q=NEM-TEST-001', { cookie: hodCookie });
  assert.equal(adjustedBalance.data.balances[0].creditAdjustments, '50000.00');
  assert.equal(adjustedBalance.data.balances[0].debitAdjustments, '10000.00');
  assert.equal(adjustedBalance.data.balances[0].balance, '1510000.00',
    'Fee balance must include audited debit/credit adjustments');
  const feeLedgerAudit = await pool.query(
    `SELECT action,entity_id FROM audit_logs
     WHERE institution_id=$1 AND entity_id = ANY($2::text[])`,
    [fixtures.institution,[createdFeeSchedule.data.schedule.id,feeAssessment.data.assessment.id,
      creditAdjustment.data.adjustment.id,debitAdjustment.data.adjustment.id]]
  );
  assert.deepEqual(new Set(feeLedgerAudit.rows.map(row=>row.action)),new Set([
    'finance.fee_schedule.created','finance.fee_assessment.created',
    'finance.fee_adjustment.created'
  ]),'Fee schedules, assessments and adjustments must each leave an audit event');

  // Semester fee policy: 50/30/20 tuition, school fee at each semester start,
  // cumulative arrears, finance exceptions and exam-slip print gating.
  const semesterStudentId = (await pool.query(
    `INSERT INTO student_records
       (institution_id,registration_number,first_name,last_name,created_by,updated_by)
     VALUES($1,'NEM-SEM-001','Semester','Student',$2,$2) RETURNING id`,
    [fixtures.institution,fixtures.staffId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO student_placements(institution_id,student_id,campus_name,programme_name,cohort_year,created_by)
     VALUES($1,$2,'Main Campus','Diploma in Nursing',2026,$3)`,
    [fixtures.institution,semesterStudentId,fixtures.staffId]
  );
  const plan = await request('/api/finance/fees/programme-plans',{
    method:'POST',cookie:hodCookie,
    body:{programmeName:'Diploma in Nursing',cohortYear:2026,academicYear:'2026/2027',
      totalTuition:1000000,schoolFeePerSemester:100000}
  });
  assert.equal(plan.response.status,201,`Programme fee plan creation failed: ${JSON.stringify(plan.data)}`);
  const skippedSemesterStudentId = (await pool.query(
    `INSERT INTO student_records(institution_id,registration_number,first_name,last_name,created_by,updated_by)
     VALUES($1,'NEM-SKIP-001','Skipped','Semester',$2,$2) RETURNING id`,
    [fixtures.institution,fixtures.staffId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO student_placements(institution_id,student_id,campus_name,programme_name,cohort_year,created_by)
     VALUES($1,$2,'Main Campus','Diploma in Nursing',2026,$3)`,
    [fixtures.institution,skippedSemesterStudentId,fixtures.staffId]
  );
  const skippedSemester = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:skippedSemesterStudentId,academicYear:'2026/2027',semesterNumber:2,yearOfStudy:1}
  });
  assert.equal(skippedSemester.response.status,409,
    'Students cannot skip Semester 1 and avoid its 50% tuition installment by entering directly in Semester 2');
  const enrollment1 = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:semesterStudentId,academicYear:'2026/2027',semesterNumber:1,yearOfStudy:1,dueDate:'2027-01-15'}
  });
  assert.equal(enrollment1.response.status,201,`Semester 1 enrollment failed: ${JSON.stringify(enrollment1.data)}`);
  assert.equal(enrollment1.data.feeAccount.tuition_due,'500000.00','Semester 1 tuition must be 50%');
  assert.equal(enrollment1.data.feeAccount.school_fee_due,'100000.00','School fee is due each semester');
  assert.equal(enrollment1.data.feeAccount.total_due,'600000.00');
  const initialEligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=1',{cookie:hodCookie});
  assert.equal(initialEligibility.response.status,200);
  assert.equal(initialEligibility.data.eligibility.requiredPaymentLimit,'600000.00');
  assert.equal(initialEligibility.data.eligibility.eligibleToIssueExamNumber,false);
  const blockedExam = await request('/api/academic/exam-numbers',{
    method:'POST',cookie:hodCookie,body:{studentId:semesterStudentId,academicYear:'2026/2027',semesterNumber:1}
  });
  assert.equal(blockedExam.response.status,402);
  assert.equal(blockedExam.data.error,'SCHOOL_FEE_PAYMENT_REQUIRED');
  const schoolPayment = await request('/api/finance/payments',{
    method:'POST',cookie:staffCookie,
    body:{studentId:semesterStudentId,payerName:'Parent One',amount:100000,paymentMethod:'cash',paymentDate:'2026-12-20'}
  });
  assert.equal(schoolPayment.response.status,201);
  const schoolVerified = await request('/api/finance/payments/'+schoolPayment.data.payment.id+'/review',{
    method:'POST',cookie:hodCookie,body:{decision:'verified',reviewNote:'School fee received'}
  });
  assert.equal(schoolVerified.response.status,200);
  const partialEligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=1',{cookie:hodCookie});
  assert.equal(partialEligibility.data.eligibility.schoolFeeSatisfied,true);
  assert.equal(partialEligibility.data.eligibility.paidInFull,false);
  const blockedForTuition = await request('/api/academic/exam-numbers',{
    method:'POST',cookie:hodCookie,body:{studentId:semesterStudentId,academicYear:'2026/2027',semesterNumber:1}
  });
  assert.equal(blockedForTuition.response.status,402);
  assert.equal(blockedForTuition.data.error,'FINANCE_CLEARANCE_REQUIRED');
  const tuitionPayment = await request('/api/finance/payments',{
    method:'POST',cookie:staffCookie,
    body:{studentId:semesterStudentId,payerName:'Parent One',amount:500000,paymentMethod:'cash',paymentDate:'2026-12-20'}
  });
  assert.equal(tuitionPayment.response.status,201);
  const tuitionVerified = await request('/api/finance/payments/'+tuitionPayment.data.payment.id+'/review',{
    method:'POST',cookie:hodCookie,body:{decision:'verified',reviewNote:'Semester 1 tuition received'}
  });
  assert.equal(tuitionVerified.response.status,200);
  const clearedEligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=1',{cookie:hodCookie});
  assert.equal(clearedEligibility.data.eligibility.eligibleToIssueExamNumber,true);
  assert.equal(clearedEligibility.data.eligibility.eligibleToSitExam,false,'Financial clearance alone is not enough to sit an exam before an Exam Number is issued');
  const examNumber = await request('/api/academic/exam-numbers',{
    method:'POST',cookie:hodCookie,body:{studentId:semesterStudentId,academicYear:'2026/2027',semesterNumber:1}
  });
  assert.equal(examNumber.response.status,201,`Exam number issuance failed: ${JSON.stringify(examNumber.data)}`);
  const issuedExamEligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=1',{cookie:hodCookie});
  assert.equal(issuedExamEligibility.data.eligibility.eligibleToSitExam,true,
    'Student may sit only after an Exam Number has been issued and financial eligibility is met');
  const portalAccount = await request('/api/students/'+semesterStudentId+'/portal-account',{
    method:'POST',cookie:adminCookie,body:{}
  });
  assert.equal(portalAccount.response.status,201,`Student portal provisioning failed: ${JSON.stringify(portalAccount.data)}`);
  const studentCookie = await login(portalAccount.data.account.username,portalAccount.data.temporaryPassword);
  const forcedStudentRead = await request('/api/student-portal/me',{cookie:studentCookie});
  assert.equal(forcedStudentRead.response.status,403);
  const changedStudentPassword = await request('/api/auth/change-password',{
    method:'POST',cookie:studentCookie,
    body:{currentPassword:portalAccount.data.temporaryPassword,newPassword:'Student-Portal-Changed-2026!'}
  });
  assert.equal(changedStudentPassword.response.status,200);
  const studentPortalMe = await request('/api/student-portal/me',{cookie:studentCookie});
  assert.equal(studentPortalMe.response.status,200);
  assert.equal(studentPortalMe.data.student.studentId.startsWith('NEM-'),true);
  const studentPortalSemesters = await request('/api/student-portal/semesters',{cookie:studentCookie});
  assert.equal(studentPortalSemesters.response.status,200);
  assert.equal(studentPortalSemesters.data.semesters[0].eligibleToPrintSlip,true);
  const studentPrintedSlip = await request('/api/student-portal/exam-slips/'+examNumber.data.examNumber.id+'/print',{
    method:'POST',cookie:studentCookie,body:{}
  });
  assert.equal(studentPrintedSlip.response.status,200,`Student self-service printing failed: ${JSON.stringify(studentPrintedSlip.data)}`);
  assert.equal(studentPrintedSlip.data.slip.printCount,1,'Student self-print must be recorded as the first print event');
  const studentPrintAudit = await pool.query(
    `SELECT COUNT(*)::int AS count FROM exam_slip_print_events
     WHERE institution_id=$1 AND exam_number_id=$2 AND printed_by=$3`,
    [fixtures.institution,examNumber.data.examNumber.id,portalAccount.data.account.id]
  );
  assert.equal(studentPrintAudit.rows[0].count,1,'Student self-print must record the student account and timestamp');
  const secondPortalAccount = await request('/api/students/'+studentId+'/portal-account',{
    method:'POST',cookie:adminCookie,body:{}
  });
  assert.equal(secondPortalAccount.response.status,201);
  const secondStudentCookie = await login(
    secondPortalAccount.data.account.username,secondPortalAccount.data.temporaryPassword
  );
  const secondStudentPassword = await request('/api/auth/change-password',{
    method:'POST',cookie:secondStudentCookie,
    body:{currentPassword:secondPortalAccount.data.temporaryPassword,newPassword:'Second-Student-Portal-Password-2026!'}
  });
  assert.equal(secondStudentPassword.response.status,200);
  const crossStudentSlip = await request(
    '/api/student-portal/exam-slips/'+examNumber.data.examNumber.id+'/print',
    {method:'POST',cookie:secondStudentCookie,body:{}}
  );
  assert.equal(crossStudentSlip.response.status,404,
    'A student portal account must never view or print another student\'s Exam Slip');
  const printableEligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=1',{cookie:hodCookie});
  assert.equal(printableEligibility.data.eligibility.eligibleToPrintSlip,true,'A fully paid student can print only after the Exam Number has been issued');
  const printedSlip = await request('/api/academic/exam-numbers/'+examNumber.data.examNumber.id+'/print',{
    method:'POST',cookie:hodCookie,body:{}
  });
  assert.equal(printedSlip.response.status,200,`Exam slip printing failed: ${JSON.stringify(printedSlip.data)}`);
  assert.equal(printedSlip.data.slip.printCount,2,'The subsequent staff print must increment the shared print history');
  assert.equal(printedSlip.data.slip.studentId.startsWith('NEM-'),true);
  const printAudit = await pool.query(
    `SELECT COUNT(*)::int AS count FROM exam_slip_print_events
     WHERE institution_id=$1 AND exam_number_id=$2 AND printed_by=$3`,
    [fixtures.institution,examNumber.data.examNumber.id,fixtures.hodId]
  );
  assert.equal(printAudit.rows[0].count,1,'Every exam slip print must record the printer and timestamp');

  const enrollment2 = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:semesterStudentId,academicYear:'2026/2027',semesterNumber:2,yearOfStudy:1}
  });
  assert.equal(enrollment2.response.status,201);
  assert.equal(enrollment2.data.feeAccount.tuition_due,'300000.00','Semester 2 tuition must be 30%');
  assert.equal(enrollment2.data.feeAccount.total_due,'400000.00');
  const enrollment3 = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:semesterStudentId,academicYear:'2026/2027',semesterNumber:3,yearOfStudy:1}
  });
  assert.equal(enrollment3.response.status,201);
  assert.equal(enrollment3.data.feeAccount.tuition_due,'200000.00','Semester 3/final tuition must be the remaining 20%');

  const nextYearPlan = await request('/api/finance/fees/programme-plans',{
    method:'POST',cookie:hodCookie,
    body:{programmeName:'Diploma in Nursing',cohortYear:2026,academicYear:'2027/2028',
      totalTuition:1000000,schoolFeePerSemester:100000}
  });
  assert.equal(nextYearPlan.response.status,201);
  const yearTwoEnrollment = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:semesterStudentId,academicYear:'2027/2028',semesterNumber:1,yearOfStudy:2}
  });
  assert.equal(yearTwoEnrollment.response.status,201);
  const yearThreePlan = await request('/api/finance/fees/programme-plans',{
    method:'POST',cookie:hodCookie,
    body:{programmeName:'Diploma in Nursing',cohortYear:2026,academicYear:'2028/2029',
      totalTuition:1000000,schoolFeePerSemester:100000}
  });
  assert.equal(yearThreePlan.response.status,201);
  const yearThreeEnrollment = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:semesterStudentId,academicYear:'2028/2029',semesterNumber:1,yearOfStudy:3}
  });
  assert.equal(yearThreeEnrollment.response.status,201,'A Year 3 student may be registered while historical debt remains visible');
  const yearThreeEligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2028%2F2029&semesterNumber=1',{cookie:hodCookie});
  assert.equal(yearThreeEligibility.data.eligibility.eligibleToIssueExamNumber,false);
  assert.ok(Number(yearThreeEligibility.data.eligibility.previousDebt)>0,'Prior semester debts must carry into Year 3');

  // Prove cumulative 50/30/20 charges and carried arrears with exact amounts.
  const semester2Eligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=2',{cookie:hodCookie});
  assert.equal(semester2Eligibility.data.eligibility.requiredPaymentLimit,'1000000.00');
  assert.equal(semester2Eligibility.data.eligibility.amountOutstandingToLimit,'400000.00');
  assert.equal(semester2Eligibility.data.eligibility.schoolFeeSatisfied,false,
    'Semester 1 school fee payment must not satisfy the new Semester 2 school fee');
  const semester3Eligibility = await request('/api/academic/eligibility?studentId='+semesterStudentId+'&academicYear=2026%2F2027&semesterNumber=3',{cookie:hodCookie});
  assert.equal(semester3Eligibility.data.eligibility.requiredPaymentLimit,'1300000.00');
  assert.equal(semester3Eligibility.data.eligibility.previousDebt,'400000.00');
  assert.equal(yearThreeEligibility.data.eligibility.previousDebt,'1300000.00',
    'Outstanding Semester 2, Semester 3 and Year 2 charges must be carried forward after applying verified Semester 1 payments');
  assert.equal(yearThreeEligibility.data.eligibility.requiredPaymentLimit,'2500000.00');
  assert.equal(yearThreeEligibility.data.eligibility.amountOutstandingToLimit,'1900000.00');

  // Academic Records: course catalogue, offering, course enrollment, weighted marks,
  // configurable grading scale, immutable publication and student transcript access.
  const course = await request('/api/academic/courses',{
    method:'POST',cookie:hodCookie,
    body:{courseCode:'NUR101',courseName:'Human Anatomy',programmeName:'Diploma in Nursing',
      yearOfStudy:1,semesterNumber:1,creditUnits:3}
  });
  assert.equal(course.response.status,201,JSON.stringify(course.data));
  const offering = await request('/api/academic/offerings',{
    method:'POST',cookie:hodCookie,
    body:{courseId:course.data.course.id,academicYear:'2026/2027',semesterNumber:1,yearOfStudy:1}
  });
  assert.equal(offering.response.status,201,JSON.stringify(offering.data));
  const courseEnrollment = await request('/api/academic/course-enrollments',{
    method:'POST',cookie:hodCookie,
    body:{semesterEnrollmentId:enrollment1.data.enrollment.id,offeringId:offering.data.offering.id}
  });
  assert.equal(courseEnrollment.response.status,201,JSON.stringify(courseEnrollment.data));
  const ca = await request('/api/academic/offerings/'+offering.data.offering.id+'/assessments',{
    method:'POST',cookie:hodCookie,
    body:{componentCode:'CA',componentName:'Continuous Assessment',componentType:'continuous',maxScore:100,weightPercent:40}
  });
  assert.equal(ca.response.status,201,JSON.stringify(ca.data));
  const finalExam = await request('/api/academic/offerings/'+offering.data.offering.id+'/assessments',{
    method:'POST',cookie:hodCookie,
    body:{componentCode:'FINAL',componentName:'Final Examination',componentType:'final_exam',maxScore:100,weightPercent:60}
  });
  assert.equal(finalExam.response.status,201,JSON.stringify(finalExam.data));
  const weightOverflow = await request('/api/academic/offerings/'+offering.data.offering.id+'/assessments',{
    method:'POST',cookie:hodCookie,
    body:{componentCode:'EXTRA',componentName:'Extra Assessment',componentType:'other',maxScore:100,weightPercent:1}
  });
  assert.equal(weightOverflow.response.status,409,'Assessment weights must never exceed 100 percent');
  const caMark = await request('/api/academic/marks',{
    method:'POST',cookie:hodCookie,
    body:{courseEnrollmentId:courseEnrollment.data.courseEnrollment.id,componentId:ca.data.assessment.id,score:80,reason:'Initial continuous assessment entry'}
  });
  assert.equal(caMark.response.status,200,JSON.stringify(caMark.data));
  const caCorrection = await request('/api/academic/marks',{
    method:'POST',cookie:hodCookie,
    body:{courseEnrollmentId:courseEnrollment.data.courseEnrollment.id,componentId:ca.data.assessment.id,score:82,reason:'Corrected mark after script recheck'}
  });
  assert.equal(caCorrection.response.status,200);
  const examMark = await request('/api/academic/marks',{
    method:'POST',cookie:hodCookie,
    body:{courseEnrollmentId:courseEnrollment.data.courseEnrollment.id,componentId:finalExam.data.assessment.id,score:70,reason:'Final examination mark entered'}
  });
  assert.equal(examMark.response.status,200,JSON.stringify(examMark.data));
  const markEvents = await pool.query(
    'SELECT COUNT(*)::int AS count FROM academic_mark_events WHERE institution_id=$1 AND mark_id=$2',
    [fixtures.institution,caMark.data.mark.id]
  );
  assert.equal(markEvents.rows[0].count,2,'Initial mark and correction must both remain in append-only history');
  const gradingBands = [
    ['F',0,39.99,0,'Fail'],['D',40,49.99,1,'Pass'],['C',50,69.99,2,'Credit'],
    ['B',70,79.99,3,'Merit'],['A',80,100,4,'Distinction']
  ];
  for(const [gradeCode,minScore,maxScore,gradePoint,classification] of gradingBands){
    const grade = await request('/api/academic/grading-scale',{
      method:'POST',cookie:hodCookie,
      body:{gradeCode,minScore,maxScore,gradePoint,classification}
    });
    assert.equal(grade.response.status,201,JSON.stringify(grade.data));
  }
  const overlappingGrade = await request('/api/academic/grading-scale',{
    method:'POST',cookie:hodCookie,
    body:{gradeCode:'A1',minScore:80,maxScore:100,gradePoint:4.5,classification:'Overlap'}
  });
  assert.equal(overlappingGrade.response.status,409,'Overlapping grade bands must be rejected');
  const publishedResults = await request('/api/academic/results/publish',{
    method:'POST',cookie:hodCookie,body:{semesterEnrollmentId:enrollment1.data.enrollment.id}
  });
  assert.equal(publishedResults.response.status,201,JSON.stringify(publishedResults.data));
  assert.equal(Number(publishedResults.data.results[0].total_score),74.8);
  assert.equal(publishedResults.data.results[0].grade_code,'B');
  const blockedMarkCorrection = await request('/api/academic/marks',{
    method:'POST',cookie:hodCookie,
    body:{courseEnrollmentId:courseEnrollment.data.courseEnrollment.id,componentId:ca.data.assessment.id,score:90,reason:'Attempt to alter published result'}
  });
  assert.equal(blockedMarkCorrection.response.status,409,'Published results must not be changed by later mark edits');
  const transcript = await request('/api/academic/transcripts/'+semesterStudentId,{cookie:hodCookie});
  assert.equal(transcript.response.status,200);
  assert.equal(transcript.data.transcript.length,1);
  assert.equal(transcript.data.transcript[0].grade,'B');
  const studentTranscript = await request('/api/academic/transcripts/'+semesterStudentId,{cookie:studentCookie});
  assert.equal(studentTranscript.response.status,200,'Student portal account can view its own published transcript');
  const crossStudentTranscript = await request('/api/academic/transcripts/'+studentId,{cookie:studentCookie});
  assert.equal(crossStudentTranscript.response.status,404,'Student must not access another student transcript');

  // Certificate tracking: configured departmental clearance, approval,
  // NACTVET submission, correction loop, verification and immutable event trail.
  const financeTemplate = await request('/api/certificates/templates',{
    method:'POST',cookie:hodCookie,
    body:{certificateType:'certificate',departmentId:fixtures.finance,clearanceName:'Finance debt clearance',sortOrder:1}
  });
  assert.equal(financeTemplate.response.status,201,JSON.stringify(financeTemplate.data));
  const academicTemplate = await request('/api/certificates/templates',{
    method:'POST',cookie:hodCookie,
    body:{certificateType:'certificate',departmentId:fixtures.ict,clearanceName:'Academic records clearance',sortOrder:2}
  });
  assert.equal(academicTemplate.response.status,201,JSON.stringify(academicTemplate.data));
  const certificateRequest = await request('/api/certificates/requests',{
    method:'POST',cookie:hodCookie,
    body:{studentId:semesterStudentId,certificateType:'certificate',requestReason:'Programme completion certificate processing'}
  });
  assert.equal(certificateRequest.response.status,201,JSON.stringify(certificateRequest.data));
  const certificateDetail = await request('/api/certificates/requests/'+certificateRequest.data.request.id,{cookie:hodCookie});
  assert.equal(certificateDetail.response.status,200);
  assert.equal(certificateDetail.data.clearances.length,2,'A request must inherit every configured mandatory office clearance');
  const prematureApproval = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/approve',{
    method:'POST',cookie:hodCookie,body:{}
  });
  assert.equal(prematureApproval.response.status,409,'Certificate approval must be blocked until all required offices clear the student');
  const financeClearance = certificateDetail.data.clearances.find(x=>x.department_id===fixtures.finance);
  const academicClearance = certificateDetail.data.clearances.find(x=>x.department_id===fixtures.ict);
  const financeCleared = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/clearances/'+financeClearance.id+'/review',{
    method:'POST',cookie:hodCookie,body:{decision:'cleared',notes:'Finance account reconciled and no outstanding balance'}
  });
  assert.equal(financeCleared.response.status,200);
  assert.equal(financeCleared.data.requestStatus,'clearance_pending');
  const academicCleared = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/clearances/'+academicClearance.id+'/review',{
    method:'POST',cookie:hodCookie,body:{decision:'cleared',notes:'Academic completion and results verified'}
  });
  assert.equal(academicCleared.response.status,200);
  assert.equal(academicCleared.data.requestStatus,'cleared');
  const certificateApproved = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/approve',{
    method:'POST',cookie:hodCookie,body:{}
  });
  assert.equal(certificateApproved.response.status,200);
  const nactvetSubmitted = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/submit',{
    method:'POST',cookie:hodCookie,
    body:{nactvetReference:'NACTVET-TEST-2026-001',notes:'Submission recorded by the college registry'}
  });
  assert.equal(nactvetSubmitted.response.status,200);
  const correctionRequired = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/external-status',{
    method:'POST',cookie:hodCookie,
    body:{externalStatus:'correction_required',notes:'NACTVET requested a corrected academic record reference'}
  });
  assert.equal(correctionRequired.response.status,200);
  const resubmitted = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/submit',{
    method:'POST',cookie:hodCookie,
    body:{nactvetReference:'NACTVET-TEST-2026-001-R1',notes:'Corrected supporting information resubmitted'}
  });
  assert.equal(resubmitted.response.status,200);
  const externallyVerified = await request('/api/certificates/requests/'+certificateRequest.data.request.id+'/external-status',{
    method:'POST',cookie:hodCookie,
    body:{externalStatus:'verified',notes:'Verification confirmed against NACTVET response'}
  });
  assert.equal(externallyVerified.response.status,200);
  assert.equal(externallyVerified.data.status,'verified');
  const verifiedCertificate = await request('/api/certificates/requests/'+certificateRequest.data.request.id,{cookie:hodCookie});
  assert.equal(verifiedCertificate.data.request.external_status,'verified');
  assert.equal(verifiedCertificate.data.request.nactvet_reference,'NACTVET-TEST-2026-001-R1');
  assert.ok(verifiedCertificate.data.events.length>=8,'Every clearance, approval, submission and external status transition must be retained');
  const certificateAudit = await pool.query(
    `SELECT COUNT(*)::int AS count FROM audit_logs
     WHERE institution_id=$1 AND entity_type='certificate_request' AND entity_id=$2`,
    [fixtures.institution,certificateRequest.data.request.id]
  );
  assert.ok(certificateAudit.rows[0].count>=4,'Certificate request workflow actions must be audited');
  const studentCertificateRequest = await request('/api/certificates/requests',{
    method:'POST',cookie:studentCookie,
    body:{studentId:semesterStudentId,certificateType:'certificate',requestReason:'Student self-service request'}
  });
  assert.equal(studentCertificateRequest.response.status,201);
  const crossStudentCertificateRequest = await request('/api/certificates/requests',{
    method:'POST',cookie:studentCookie,
    body:{studentId,certificateType:'certificate',requestReason:'Attempt to request another student document'}
  });
  assert.equal(crossStudentCertificateRequest.response.status,403);
  const otherCertificateRequest = await request('/api/certificates/requests',{method:'POST',cookie:hodCookie,
    body:{studentId,certificateType:'certificate',requestReason:'Another student certificate request'}});
  assert.equal(otherCertificateRequest.response.status,201);
  const hiddenCertificateRequest = await request('/api/certificates/requests/'+otherCertificateRequest.data.request.id,{cookie:studentCookie});
  assert.equal(hiddenCertificateRequest.response.status,404,'Student must not access another student certificate request');

  // Finance may override exam-number issuance/eligibility for a recorded reason,
  // but the mandatory school fee and full-payment slip-print limit remain enforced.
  const exceptionStudentId = (await pool.query(
    `INSERT INTO student_records(institution_id,registration_number,first_name,last_name,created_by,updated_by)
     VALUES($1,'NEM-EXC-001','Exception','Student',$2,$2) RETURNING id`,
    [fixtures.institution,fixtures.staffId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO student_placements(institution_id,student_id,campus_name,programme_name,cohort_year,created_by)
     VALUES($1,$2,'Main Campus','Diploma in Nursing',2026,$3)`,
    [fixtures.institution,exceptionStudentId,fixtures.staffId]
  );
  const exceptionEnrollment = await request('/api/academic/enrollments',{
    method:'POST',cookie:hodCookie,
    body:{studentId:exceptionStudentId,academicYear:'2026/2027',semesterNumber:1,yearOfStudy:1}
  });
  assert.equal(exceptionEnrollment.response.status,201);
  const exceptionSchoolPayment = await request('/api/finance/payments',{
    method:'POST',cookie:staffCookie,
    body:{studentId:exceptionStudentId,payerName:'Sponsor Two',amount:100000,paymentMethod:'cash',paymentDate:'2026-12-20'}
  });
  assert.equal(exceptionSchoolPayment.response.status,201);
  const exceptionSchoolVerified = await request('/api/finance/payments/'+exceptionSchoolPayment.data.payment.id+'/review',{
    method:'POST',cookie:hodCookie,body:{decision:'verified',reviewNote:'Mandatory school fee received'}
  });
  assert.equal(exceptionSchoolVerified.response.status,200);
  const exceptionCourse = await request('/api/academic/courses',{
    method:'POST',cookie:hodCookie,
    body:{courseCode:'NUR102',courseName:'Clinical Skills',programmeName:'Diploma in Nursing',
      yearOfStudy:1,semesterNumber:1,creditUnits:4}
  });
  assert.equal(exceptionCourse.response.status,201);
  const exceptionOffering = await request('/api/academic/offerings',{
    method:'POST',cookie:hodCookie,
    body:{courseId:exceptionCourse.data.course.id,academicYear:'2026/2027',semesterNumber:1,yearOfStudy:1}
  });
  assert.equal(exceptionOffering.response.status,201);
  const exceptionCourseEnrollment = await request('/api/academic/course-enrollments',{
    method:'POST',cookie:hodCookie,
    body:{semesterEnrollmentId:exceptionEnrollment.data.enrollment.id,offeringId:exceptionOffering.data.offering.id}
  });
  assert.equal(exceptionCourseEnrollment.response.status,201);
  const exceptionFinalExam = await request('/api/academic/offerings/'+exceptionOffering.data.offering.id+'/assessments',{
    method:'POST',cookie:hodCookie,
    body:{componentCode:'FINAL',componentName:'Final Examination',componentType:'final_exam',maxScore:100,weightPercent:100}
  });
  assert.equal(exceptionFinalExam.response.status,201);
  const numberOverride = await request('/api/finance/fees/overrides',{
    method:'POST',cookie:hodCookie,
    body:{studentId:exceptionStudentId,academicYear:'2026/2027',semesterNumber:1,
      overrideScope:'exam_number',reason:'Approved exceptional exam registration case'}
  });
  assert.equal(numberOverride.response.status,201);
  const overrideExamNumber = await request('/api/academic/exam-numbers',{
    method:'POST',cookie:hodCookie,body:{studentId:exceptionStudentId,academicYear:'2026/2027',semesterNumber:1}
  });
  assert.equal(overrideExamNumber.response.status,201,'Finance HOD exception should permit exam number after mandatory school fee is paid');
  const examMarkWithoutOverride = await request('/api/academic/marks',{
    method:'POST',cookie:hodCookie,
    body:{courseEnrollmentId:exceptionCourseEnrollment.data.courseEnrollment.id,
      componentId:exceptionFinalExam.data.assessment.id,score:60,reason:'Attempt before finance exam eligibility approval'}
  });
  assert.equal(examMarkWithoutOverride.response.status,402,
    'Final examination marks must be blocked until full financial clearance or Finance exam-eligibility override');
  const blockedPrint = await request('/api/academic/exam-numbers/'+overrideExamNumber.data.examNumber.id+'/print',{
    method:'POST',cookie:hodCookie,body:{}
  });
  assert.equal(blockedPrint.response.status,402,'Exam slip must not print below the full semester limit even after exam-number override');
  const eligibilityOverride = await request('/api/finance/fees/overrides',{
    method:'POST',cookie:hodCookie,
    body:{studentId:exceptionStudentId,academicYear:'2026/2027',semesterNumber:1,
      overrideScope:'exam_eligibility',reason:'Approved exceptional exam sitting permission'}
  });
  assert.equal(eligibilityOverride.response.status,201);
  const exceptionEligibility = await request('/api/academic/eligibility?studentId='+exceptionStudentId+'&academicYear=2026%2F2027&semesterNumber=1',{cookie:hodCookie});
  assert.equal(exceptionEligibility.data.eligibility.eligibleToSitExam,true);
  assert.equal(exceptionEligibility.data.eligibility.eligibleToPrintSlip,false);
  const examMarkWithOverride = await request('/api/academic/marks',{
    method:'POST',cookie:hodCookie,
    body:{courseEnrollmentId:exceptionCourseEnrollment.data.courseEnrollment.id,
      componentId:exceptionFinalExam.data.assessment.id,score:60,reason:'Finance exam eligibility exception approved'}
  });
  assert.equal(examMarkWithOverride.response.status,200,
    'Finance exam-eligibility override must allow examination mark entry without removing the mandatory school-fee rule');

  const history = await request(`/api/finance/payments/${paymentId}/events`, { cookie: hodCookie });
  assert.equal(history.response.status, 200);
  assert.deepEqual(history.data.events.map((event) => event.event_type), ['submitted', 'verified']);
  assert.equal(history.data.events[0].details.payerName, 'Integration Test Payer', 'Payment event audit must retain the actual payer name');

  const ownSubmission = await request('/api/finance/payments', {
    method: 'POST',
    cookie: hodCookie,
    body: {
      studentId,
      payerName: 'Integration Test Payer',
      amount: 50000,
      paymentMethod: 'cash',
      paymentDate: '2026-12-18'
    }
  });
  assert.equal(ownSubmission.response.status, 201);
  const selfReview = await request(`/api/finance/payments/${ownSubmission.data.payment.id}/review`, {
    method: 'POST',
    cookie: hodCookie,
    body: { decision: 'verified', reviewNote: 'Self review attempt' }
  });
  assert.equal(selfReview.response.status, 403, 'HOD must not review own submission');

  const secondPending = await request('/api/finance/payments', {
    method: 'POST',
    cookie: staffCookie,
    body: {
      studentId,
      payerName: 'Integration Test Payer',
      amount: 75000,
      paymentMethod: 'cash',
      paymentDate: '2026-12-18'
    }
  });
  assert.equal(secondPending.response.status, 201);

  const firstPage = await request('/api/finance/payments?status=pending&limit=1&offset=0', { cookie: hodCookie });
  assert.equal(firstPage.response.status, 200);
  assert.equal(firstPage.data.payments.length, 1, 'Pagination should return only the requested page size');
  assert.equal(firstPage.data.total, 2, 'Pagination total should count all matching tenant records');
  assert.equal(firstPage.data.hasMore, true, 'First page should indicate more matching records');

  const secondPage = await request('/api/finance/payments?status=pending&limit=1&offset=1', { cookie: hodCookie });
  assert.equal(secondPage.response.status, 200);
  assert.equal(secondPage.data.payments.length, 1, 'Second page should return the remaining pending record');
  assert.equal(secondPage.data.hasMore, false, 'Last page should indicate there are no more matching records');

  const searched = await request('/api/finance/payments?q=NEM-TEST-001', { cookie: hodCookie });
  assert.equal(searched.response.status, 200);
  assert.equal(searched.data.total, 3, 'Server-side search should find every payment linked to the same Registry registration number');
  assert.ok(searched.data.payments.every(payment => payment.student_reference === 'NEM-TEST-001' && payment.student_id === studentId),
    'Finance search results must retain the authoritative Registry student ID and registration snapshot');

  const foreignSearch = await request('/api/finance/payments?q=OTHER-COLLEGE-REF', { cookie: hodCookie });
  assert.equal(foreignSearch.response.status, 200);
  assert.equal(foreignSearch.data.total, 0, 'Search must remain institution-scoped');

  const invalidPagination = await request('/api/finance/payments?limit=101', { cookie: hodCookie });
  assert.equal(invalidPagination.response.status, 400, 'API must reject page sizes above the maximum');

  const rejectedSubmission = await request('/api/finance/payments', {
    method: 'POST',
    cookie: staffCookie,
    body: {
      studentId,
      payerName: 'Integration Test Payer',
      amount: 75000,
      paymentMethod: 'mobile_money',
      paymentReference: 'MOBILE-TEST-REF-003',
      paymentDate: '2026-12-18'
    }
  });
  assert.equal(rejectedSubmission.response.status, 201);
  const rejectedId = rejectedSubmission.data.payment.id;
  const missingNote = await request(`/api/finance/payments/${rejectedId}/review`, {
    method: 'POST',
    cookie: hodCookie,
    body: { decision: 'rejected' }
  });
  assert.equal(missingNote.response.status, 400, 'Rejection must require a reason');
  const rejected = await request(`/api/finance/payments/${rejectedId}/review`, {
    method: 'POST',
    cookie: hodCookie,
    body: { decision: 'rejected', reviewNote: 'Test receipt could not be matched' }
  });
  assert.equal(rejected.response.status, 200);
  assert.equal(rejected.data.status, 'rejected');

  const revenueSummary = await request('/api/finance/summary', { cookie: hodCookie });
  assert.equal(revenueSummary.response.status, 200);
  assert.equal(revenueSummary.data.currency, 'TZS');
  assert.equal(revenueSummary.data.totals.recordCount, 7, 'Summary should count all seven institution payments');
  assert.equal(Number(revenueSummary.data.totals.verifiedAmount), 950000, 'Only verified payments count as revenue');
  assert.equal(Number(revenueSummary.data.totals.pendingAmount), 125000, 'Pending value must remain separate from revenue');
  assert.equal(Number(revenueSummary.data.totals.rejectedAmount), 75000, 'Rejected value must remain separate from revenue');
  assert.equal(revenueSummary.data.totals.verifiedCount, 4);
  assert.equal(revenueSummary.data.monthly.length, 1, 'Monthly aggregation should return one month for December-only fixtures');
  assert.equal(revenueSummary.data.monthly[0].month, '2026-12');
  assert.equal(Number(revenueSummary.data.monthly[0].verifiedAmount), 950000, 'Monthly verified revenue must exclude pending and rejected payments');
  assert.equal(Number(revenueSummary.data.monthly[0].pendingAmount), 125000);
  assert.equal(Number(revenueSummary.data.monthly[0].rejectedAmount), 75000);
  assert.equal(Number(revenueSummary.data.monthly[0].totalSubmittedAmount), 1150000);
  const bankSummary = await request('/api/finance/summary?method=bank&dateFrom=2026-12-18&dateTo=2026-12-18', { cookie: hodCookie });
  assert.equal(bankSummary.response.status, 200);
  assert.equal(bankSummary.data.totals.recordCount, 1, 'Method and date filters should apply to the summary');
  assert.equal(Number(bankSummary.data.totals.verifiedAmount), 250000);
  assert.equal(bankSummary.data.byMethod[0].paymentMethod, 'bank');
  const invalidSummary = await request('/api/finance/summary?dateFrom=2026-12-19&dateTo=2026-12-18', { cookie: hodCookie });
  assert.equal(invalidSummary.response.status, 400, 'Summary must reject reversed date ranges');
  const invalidMethodSummary = await request('/api/finance/summary?method=bitcoin', { cookie: hodCookie });
  assert.equal(invalidMethodSummary.response.status, 400, 'Summary must reject unknown payment methods');

  const audit = await pool.query(
    "SELECT action FROM audit_logs WHERE institution_id = $1 AND entity_type = 'finance_payment' ORDER BY created_at",
    [fixtures.institution]
  );
  assert.equal(audit.rows.length, 12, 'Every submission, verification and rejection action should be audited');
  assert.deepEqual(
    audit.rows.map((row) => row.action).sort(),
    ['finance.payment.submitted','finance.payment.submitted','finance.payment.submitted','finance.payment.submitted','finance.payment.submitted','finance.payment.submitted','finance.payment.submitted','finance.payment.verified','finance.payment.verified','finance.payment.verified','finance.payment.verified','finance.payment.rejected'].sort()
  );

  await pool.query(
    `INSERT INTO finance_payments
      (institution_id, department_id, student_reference, student_name, amount, currency, payment_method, payment_reference, payment_date, submitted_by)
     VALUES ($1,$2,'MONTHLY-TEST-001','Monthly Trend Test',90000,'TZS','cash','MONTHLY-NOV-2026','2026-11-20',$3)`,
    [fixtures.institution, fixtures.finance, fixtures.staffId]
  );
  const multiMonthSummary = await request('/api/finance/summary?dateFrom=2026-11-01&dateTo=2026-12-31', { cookie: hodCookie });
  assert.equal(multiMonthSummary.response.status, 200);
  assert.deepEqual(multiMonthSummary.data.monthly.map((row) => row.month), ['2026-11', '2026-12'], 'Monthly rows must be ordered chronologically');
  assert.equal(Number(multiMonthSummary.data.monthly[0].pendingAmount), 90000, 'November pending payment must not be counted as verified revenue');
  assert.equal(Number(multiMonthSummary.data.monthly[0].verifiedAmount), 0);
  assert.equal(Number(multiMonthSummary.data.monthly[1].verifiedAmount), 950000, 'December verified revenue must remain separate');

  await pool.query(
    `INSERT INTO finance_payments
      (institution_id, department_id, student_reference, student_name, amount, currency, payment_method, payment_date, submitted_by)
     VALUES ($1,$2,'DECIMAL-TEST-001','Decimal Test One',0.10,'TZS','other','2026-12-18',$3),
            ($1,$2,'DECIMAL-TEST-002','Decimal Test Two',0.20,'TZS','other','2026-12-18',$3)`,
    [fixtures.institution, fixtures.finance, fixtures.staffId]
  );
  const decimalSummary = await request('/api/finance/summary?method=other&dateFrom=2026-12-18&dateTo=2026-12-18', { cookie: hodCookie });
  assert.equal(decimalSummary.response.status, 200);
  assert.equal(decimalSummary.data.totals.totalSubmittedAmount, '0.30', 'Decimal aggregation must avoid floating-point rounding errors');
  assert.equal(decimalSummary.data.totals.pendingAmount, '0.30');
  assert.equal(decimalSummary.data.byMethod[0].totalSubmittedAmount, '0.30', 'Payment-method totals must preserve exact decimal values');


  // Password reset: staff requests own reset; only Admin can approve it.
  const staffReset = await request('/api/users/password-reset-requests', {
    method: 'POST', cookie: staffCookie, body: { reason: 'I can no longer access my account' }
  });
  assert.equal(staffReset.response.status, 201);
  const ownerCookie = await login('institution.owner.test');
  const adminQueue = await request('/api/users/password-reset-requests', { cookie: adminCookie });
  assert.equal(adminQueue.response.status, 200);
  assert.ok(adminQueue.data.requests.some((item) => item.id === staffReset.data.request.id));
  const ownerQueue = await request('/api/users/password-reset-requests', { cookie: ownerCookie });
  assert.equal(ownerQueue.response.status, 200);
  assert.ok(!ownerQueue.data.requests.some((item) => item.id === staffReset.data.request.id), 'Owner queue must not expose staff reset requests');
  const resetPassword = 'New-Staff-Password-2026!';
  const resetPasswordReuse = await request(`/api/users/password-reset-requests/${staffReset.data.request.id}/review`, {
    method: 'POST', cookie: adminCookie, body: { decision: 'approve', newPassword: password }
  });
  assert.equal(resetPasswordReuse.response.status, 400);
  assert.equal(resetPasswordReuse.data.error, 'PASSWORD_REUSE_NOT_ALLOWED',
    'Password reset approval must reject a recently used password');
  const staffResetApproved = await request(`/api/users/password-reset-requests/${staffReset.data.request.id}/review`, {
    method: 'POST', cookie: adminCookie, body: { decision: 'approve', newPassword: resetPassword }
  });
  assert.equal(staffResetApproved.response.status, 200);
  assert.equal(staffResetApproved.data.status, 'approved');
  const oldStaffSession = await request('/api/finance/payments', { cookie: staffCookie });
  assert.equal(oldStaffSession.response.status, 401, 'Password reset must invalidate all existing sessions');
  const newStaffCookie = await login('finance.staff.test', resetPassword);
  const newStaffSession = await request('/api/auth/me', { cookie: newStaffCookie });
  assert.equal(newStaffSession.response.status, 200, 'Reset password must allow a fresh login');
  assert.equal(newStaffSession.data.user.mustChangePassword, true, 'Reset approval must require the account holder to choose a permanent password');
  const resetStaffBlocked = await request('/api/finance/payments', { cookie: newStaffCookie });
  assert.equal(resetStaffBlocked.response.status, 403);
  const staffPermanentPassword = 'Staff-Permanent-Password-2026!';
  const staffCompletesReset = await request('/api/auth/change-password', {
    method: 'POST', cookie: newStaffCookie,
    body: { currentPassword: resetPassword, newPassword: staffPermanentPassword }
  });
  assert.equal(staffCompletesReset.response.status, 200);
  assert.equal((await request('/api/auth/me', { cookie: newStaffCookie })).data.user.mustChangePassword, false);

  // Lost authenticator recovery: password proves account control, but a second-level human approval is mandatory.
  const staffExtraMfaSession = await login('finance.staff.test', staffPermanentPassword);
  const staffMfaSetup = await request('/api/auth/mfa/setup', {
    method: 'POST', cookie: newStaffCookie, body: { currentPassword: staffPermanentPassword }
  });
  assert.equal(staffMfaSetup.response.status, 200);
  const staffEnrollmentTotpCode = makeTotp(staffMfaSetup.data.secret);
  const staffMfaConfirm = await request('/api/auth/mfa/confirm', {
    method: 'POST', cookie: newStaffCookie,
    body: { currentPassword: staffPermanentPassword, code: staffEnrollmentTotpCode }
  });
  assert.equal(staffMfaConfirm.response.status, 200);
  const staffEnrollmentCodeReplay = await request('/api/auth/login', {
    method: 'POST', body: { username: 'finance.staff.test', password: staffPermanentPassword, mfaCode: staffEnrollmentTotpCode }
  });
  assert.equal(staffEnrollmentCodeReplay.response.status, 401, 'The TOTP used to confirm enrollment must not be reusable for login');
  const staffTotpCode = makeTotp(staffMfaSetup.data.secret, Date.now() + 30000);
  const staffTotpAttempts = await Promise.all([1, 2].map(() => request('/api/auth/login', {
    method: 'POST', body: { username: 'finance.staff.test', password: staffPermanentPassword, mfaCode: staffTotpCode }
  })));
  assert.deepEqual(staffTotpAttempts.map(result => result.response.status).sort(), [200, 401],
    'Concurrent authentication attempts must consume one TOTP time-step only once');
  assert.equal((await request('/api/auth/me', { cookie: staffExtraMfaSession })).response.status, 401,
    'Enabling MFA must revoke other pre-existing sessions');
  const staffRecoveryRequest = await request('/api/auth/mfa/recovery-request', {
    method: 'POST',
    body: { username: 'finance.staff.test', password: staffPermanentPassword, reason: 'Lost authenticator and all saved recovery codes' }
  });
  assert.equal(staffRecoveryRequest.response.status, 202, 'MFA recovery endpoint must return a non-enumerating accepted response');
  const wrongPasswordRecovery = await request('/api/auth/mfa/recovery-request', {
    method: 'POST',
    body: { username: 'finance.staff.test', password: 'incorrect-password', reason: 'Testing invalid recovery credentials' }
  });
  assert.equal(wrongPasswordRecovery.response.status, 202, 'Invalid credentials must not disclose account or MFA state');
  const staffMfaQueue = await request('/api/users/mfa-reset-requests', { cookie: adminCookie });
  assert.equal(staffMfaQueue.response.status, 200);
  assert.equal(staffMfaQueue.data.requests.length, 1);
  assert.equal(staffMfaQueue.data.requests[0].target_username, 'finance.staff.test');
  const ownerStaffMfaQueue = await request('/api/users/mfa-reset-requests', { cookie: ownerCookie });
  assert.equal(ownerStaffMfaQueue.response.status, 200);
  assert.equal(ownerStaffMfaQueue.data.requests.length, 0, 'Owner must not review staff MFA recovery requests');
  const ownerCannotResetStaffMfa = await request('/api/users/mfa-reset-requests/' + staffMfaQueue.data.requests[0].id + '/review', {
    method: 'POST', cookie: ownerCookie, body: { decision: 'approve' }
  });
  assert.equal(ownerCannotResetStaffMfa.response.status, 403, 'Owner cannot bypass the Admin recovery boundary for staff');
  const adminApprovesStaffMfa = await request('/api/users/mfa-reset-requests/' + staffMfaQueue.data.requests[0].id + '/review', {
    method: 'POST', cookie: adminCookie, body: { decision: 'approve' }
  });
  assert.equal(adminApprovesStaffMfa.response.status, 200);
  assert.equal(adminApprovesStaffMfa.data.status, 'approved');
  const adminMfaAudit = await request('/api/users/audit-logs?q=mfa.recovery_approved', { cookie: adminCookie });
  assert.equal(adminMfaAudit.response.status, 200);
  assert.ok(adminMfaAudit.data.logs.some(item => item.action === 'mfa.recovery_approved'), 'Admin audit log must show approved staff MFA recovery');
  const adminTotpAudit = await request('/api/users/audit-logs?q=mfa.totp_used', { cookie: adminCookie });
  assert.ok(adminTotpAudit.data.logs.some(item => item.action === 'mfa.totp_used'), 'Admin audit log must include staff TOTP authentication');
  assert.equal((await request('/api/auth/me', { cookie: newStaffCookie })).response.status, 401,
    'MFA recovery approval must invalidate every existing target session');
  const staffMfaAfterRecovery = await pool.query(
    "SELECT mfa_enabled, mfa_secret_encrypted, mfa_pending_secret_encrypted FROM users WHERE username = 'finance.staff.test'"
  );
  assert.equal(staffMfaAfterRecovery.rows[0].mfa_enabled, false);
  assert.equal(staffMfaAfterRecovery.rows[0].mfa_secret_encrypted, null);
  assert.equal(staffMfaAfterRecovery.rows[0].mfa_pending_secret_encrypted, null);
  const staffCodesAfterRecovery = await pool.query(
    "SELECT COUNT(*)::int AS count FROM user_mfa_recovery_codes WHERE user_id = (SELECT id FROM users WHERE username = 'finance.staff.test')"
  );
  assert.equal(staffCodesAfterRecovery.rows[0].count, 0, 'Approved recovery must delete all previous recovery codes');
  const staffCanSignInAfterMfaRecovery = await request('/api/auth/login', {
    method: 'POST', body: { username: 'finance.staff.test', password: staffPermanentPassword }
  });
  assert.equal(staffCanSignInAfterMfaRecovery.response.status, 200, 'Approved MFA reset must allow a fresh password login');
  const staffAfterMfaRecoveryCookie = await login('finance.staff.test', staffPermanentPassword);
  const staffCannotReadMfaRecoveryQueue = await request('/api/users/mfa-reset-requests', { cookie: staffAfterMfaRecoveryCookie });
  assert.equal(staffCannotReadMfaRecoveryQueue.response.status, 403, 'Staff must not access the MFA recovery approval queue');

  const staffPreviousPasswordReuse = await request('/api/auth/change-password', {
    method: 'POST', cookie: staffAfterMfaRecoveryCookie,
    body: { currentPassword: staffPermanentPassword, newPassword: password }
  });
  assert.equal(staffPreviousPasswordReuse.response.status, 400);
  assert.equal(staffPreviousPasswordReuse.data.error, 'PASSWORD_REUSE_NOT_ALLOWED',
    'Password change must reject passwords used before a password reset');
  const staffPasswordChangeAudit = await request('/api/users/audit-logs?q=password.changed', { cookie: adminCookie });
  assert.equal(staffPasswordChangeAudit.response.status, 200);
  assert.ok(staffPasswordChangeAudit.data.logs.some((item) => item.action === 'password.changed' && item.actor_username === 'finance.staff.test'), 'Admin audit view must include staff password-change events');
  const resetTemporaryLogin = await request('/api/auth/login', { method: 'POST', body: { username: 'finance.staff.test', password: resetPassword } });
  assert.equal(resetTemporaryLogin.response.status, 401, 'Reset temporary password must stop working after the user chooses a permanent password');

  // Admin password reset is reserved to the Owner, not another Admin.
  const adminReset = await request('/api/users/password-reset-requests', {
    method: 'POST', cookie: adminCookie, body: { reason: 'Administrator password recovery' }
  });
  assert.equal(adminReset.response.status, 201);
  const adminCannotReviewOwnLevel = await request(`/api/users/password-reset-requests/${adminReset.data.request.id}/review`, {
    method: 'POST', cookie: adminCookie, body: { decision: 'approve', newPassword: 'New-Admin-Password-2026!' }
  });
  assert.equal(adminCannotReviewOwnLevel.response.status, 403, 'Admin must not approve administrator password resets');
  const ownerApprovesAdmin = await request(`/api/users/password-reset-requests/${adminReset.data.request.id}/review`, {
    method: 'POST', cookie: ownerCookie, body: { decision: 'approve', newPassword: 'New-Admin-Password-2026!' }
  });
  assert.equal(ownerApprovesAdmin.response.status, 200);
  const adminOldSession = await request('/api/auth/me', { cookie: adminCookie });
  assert.equal(adminOldSession.response.status, 401, 'Owner-approved admin reset must invalidate existing admin sessions');
  const refreshedAdminCookie = await login('system.admin.test', 'New-Admin-Password-2026!');
  const adminResetMe = await request('/api/auth/me', { cookie: refreshedAdminCookie });
  assert.equal(adminResetMe.data.user.mustChangePassword, true);
  const adminPermanentPassword = 'Admin-Permanent-Password-2026!';
  const adminCompletesReset = await request('/api/auth/change-password', {
    method: 'POST', cookie: refreshedAdminCookie,
    body: { currentPassword: 'New-Admin-Password-2026!', newPassword: adminPermanentPassword }
  });
  assert.equal(adminCompletesReset.response.status, 200);
  assert.equal((await request('/api/auth/me', { cookie: refreshedAdminCookie })).data.user.mustChangePassword, false);

  // Owner-level MFA recovery: Admin recovery requests require Owner approval.
  const adminMfaSetup = await request('/api/auth/mfa/setup', {
    method: 'POST', cookie: refreshedAdminCookie, body: { currentPassword: adminPermanentPassword }
  });
  assert.equal(adminMfaSetup.response.status, 200);
  const adminMfaConfirm = await request('/api/auth/mfa/confirm', {
    method: 'POST', cookie: refreshedAdminCookie,
    body: { currentPassword: adminPermanentPassword, code: makeTotp(adminMfaSetup.data.secret) }
  });
  assert.equal(adminMfaConfirm.response.status, 200);
  const adminMfaRecovery = await request('/api/auth/mfa/recovery-request', {
    method: 'POST',
    body: { username: 'system.admin.test', password: adminPermanentPassword, reason: 'Lost administrator authenticator and recovery codes' }
  });
  assert.equal(adminMfaRecovery.response.status, 202);
  const ownerAdminMfaQueue = await request('/api/users/mfa-reset-requests', { cookie: ownerCookie });
  assert.equal(ownerAdminMfaQueue.response.status, 200);
  assert.ok(ownerAdminMfaQueue.data.requests.some(item => item.target_username === 'system.admin.test'));
  const adminCannotReviewAdminMfa = await request('/api/users/mfa-reset-requests/' +
    ownerAdminMfaQueue.data.requests.find(item => item.target_username === 'system.admin.test').id + '/review', {
      method: 'POST', cookie: refreshedAdminCookie, body: { decision: 'approve' }
    });
  assert.equal(adminCannotReviewAdminMfa.response.status, 403, 'Admin cannot approve administrator MFA recovery');
  const ownerApprovesAdminMfa = await request('/api/users/mfa-reset-requests/' +
    ownerAdminMfaQueue.data.requests.find(item => item.target_username === 'system.admin.test').id + '/review', {
      method: 'POST', cookie: ownerCookie, body: { decision: 'approve' }
    });
  assert.equal(ownerApprovesAdminMfa.response.status, 200);
  assert.equal((await request('/api/auth/me', { cookie: refreshedAdminCookie })).response.status, 401,
    'Owner-approved Admin MFA recovery must invalidate all Admin sessions');
  const adminAfterMfaRecovery = await request('/api/auth/login', {
    method: 'POST', body: { username: 'system.admin.test', password: adminPermanentPassword }
  });
  assert.equal(adminAfterMfaRecovery.response.status, 200, 'Owner-approved Admin MFA recovery must restore password login');
  const adminPostRecoveryCookie = await login('system.admin.test', adminPermanentPassword);


  const adminResetTemporaryLogin = await request('/api/auth/login', { method: 'POST', body: { username: 'system.admin.test', password: 'New-Admin-Password-2026!' } });
  assert.equal(adminResetTemporaryLogin.response.status, 401);


  // Role-scoped session administration: Admin manages HOD/Staff; Owner manages Admin only.
  const managedHireCookie = await login('newly.provisioned.staff', 'Permanent-Staff-Password-2026!');
  const adminStaffSessions = await request('/api/users/' + createdStaff.data.user.id + '/sessions', { cookie: adminPostRecoveryCookie });
  assert.equal(adminStaffSessions.response.status, 200);
  assert.ok(adminStaffSessions.data.total >= 2, 'Admin should see active sessions for a staff account');
  const adminRevokesStaffSession = await request(
    '/api/users/' + createdStaff.data.user.id + '/sessions/' + adminStaffSessions.data.sessions[0].sessionKey,
    { method: 'DELETE', cookie: adminPostRecoveryCookie }
  );
  assert.equal(adminRevokesStaffSession.response.status, 200);
  const staffSessionsAfterAdminRevoke = await request('/api/users/' + createdStaff.data.user.id + '/sessions', { cookie: adminPostRecoveryCookie });
  assert.equal(staffSessionsAfterAdminRevoke.data.total, adminStaffSessions.data.total - 1);
  const newHirePermissionCheckCookie = await login('newly.provisioned.staff', 'Permanent-Staff-Password-2026!');
  const staffCannotManageAnotherAccount = await request('/api/users/' + fixtures.staffId + '/sessions', { cookie: newHirePermissionCheckCookie });
  assert.equal(staffCannotManageAnotherAccount.response.status, 403);
  const adminCannotManageAdminSessions = await request('/api/users/' + fixtures.adminId + '/sessions', { cookie: adminPostRecoveryCookie });
  assert.equal(adminCannotManageAdminSessions.response.status, 403);
  const ownerCannotManageStaffSessions = await request('/api/users/' + createdStaff.data.user.id + '/sessions', { cookie: ownerCookie });
  assert.equal(ownerCannotManageStaffSessions.response.status, 403);
  const adminOtherSessionCookie = await login('system.admin.test', adminPermanentPassword);
  const ownerAdminSessions = await request('/api/users/' + fixtures.adminId + '/sessions', { cookie: ownerCookie });
  assert.equal(ownerAdminSessions.response.status, 200);
  assert.ok(ownerAdminSessions.data.total >= 2, 'Owner should see active sessions for administrator accounts');
  const ownerRevokesAdminSession = await request(
    '/api/users/' + fixtures.adminId + '/sessions/' + ownerAdminSessions.data.sessions[0].sessionKey,
    { method: 'DELETE', cookie: ownerCookie }
  );
  assert.equal(ownerRevokesAdminSession.response.status, 200);
  const ownerAdminSessionsAfter = await request('/api/users/' + fixtures.adminId + '/sessions', { cookie: ownerCookie });
  assert.equal(ownerAdminSessionsAfter.data.total, ownerAdminSessions.data.total - 1);
  const ownerOwnSessions = await request('/api/auth/sessions', { cookie: ownerCookie });
  assert.equal(ownerOwnSessions.response.status, 200);
  assert.ok(ownerOwnSessions.data.total >= 1, 'Owner can also inspect own active sessions');
  const ownerCannotRevokeOwnCurrent = await request('/api/auth/sessions/' + ownerOwnSessions.data.sessions.find((item) => item.isCurrent).sessionKey, { method: 'DELETE', cookie: ownerCookie });
  assert.equal(ownerCannotRevokeOwnCurrent.response.status, 409, 'Current session must be closed through logout, not remote revocation');

  const adminLifecycleCookie = await login('system.admin.test', adminPermanentPassword);

  // Account lifecycle is role-scoped and audited: Admin manages HOD/Staff; Owner manages Admin.
  const otherStaffCookie = await login('ict.staff.test');
  const adminSuspendsStaff = await request(`/api/users/${fixtures.otherStaffId}/status`, {
    method: 'PATCH', cookie: adminLifecycleCookie, body: { status: 'suspended' }
  });
  assert.equal(adminSuspendsStaff.response.status, 200);
  assert.equal(adminSuspendsStaff.data.user.status, 'suspended');
  const suspendedStaffSession = await request('/api/auth/me', { cookie: otherStaffCookie });
  assert.equal(suspendedStaffSession.response.status, 401, 'Suspension must invalidate existing staff sessions');
  const adminReactivatesStaff = await request(`/api/users/${fixtures.otherStaffId}/status`, {
    method: 'PATCH', cookie: adminLifecycleCookie, body: { status: 'active' }
  });
  assert.equal(adminReactivatesStaff.response.status, 200);
  assert.equal(adminReactivatesStaff.data.user.status, 'active');
  const reactivatedStaffCookie = await login('ict.staff.test');
  assert.equal((await request('/api/auth/me', { cookie: reactivatedStaffCookie })).response.status, 200);

  const adminCannotSuspendAdmin = await request(`/api/users/${fixtures.adminId}/status`, {
    method: 'PATCH', cookie: adminLifecycleCookie, body: { status: 'suspended' }
  });
  assert.equal(adminCannotSuspendAdmin.response.status, 403, 'Admin cannot suspend another Admin');
  const ownerSuspendsAdmin = await request(`/api/users/${fixtures.adminId}/status`, {
    method: 'PATCH', cookie: ownerCookie, body: { status: 'suspended' }
  });
  assert.equal(ownerSuspendsAdmin.response.status, 200);
  assert.equal(ownerSuspendsAdmin.data.user.status, 'suspended');
  const ownerReactivatesAdmin = await request(`/api/users/${fixtures.adminId}/status`, {
    method: 'PATCH', cookie: ownerCookie, body: { status: 'active' }
  });
  assert.equal(ownerReactivatesAdmin.response.status, 200);
  const adminAfterReactivation = await login('system.admin.test', adminPermanentPassword);

  const adminCannotSuspendSelf = await request(`/api/users/${fixtures.adminId}/status`, {
    method: 'PATCH', cookie: adminAfterReactivation, body: { status: 'suspended' }
  });
  assert.equal(adminCannotSuspendSelf.response.status, 403, 'Users cannot change their own account status');

  // Audit viewer: Owner sees institution-wide history; Admin sees HOD/Staff activity only.
  await pool.query(
    `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
     VALUES ($1, $2, 'account.suspended', 'user', $3, $4::jsonb)`,
    [fixtures.foreignInstitution, fixtures.foreignUserId, fixtures.foreignUserId, JSON.stringify({ username: 'foreign.staff', roleCode: 'staff' })]
  );
  const ownerAudit = await request('/api/users/audit-logs?limit=100', { cookie: ownerCookie });
  assert.equal(ownerAudit.response.status, 200);
  assert.ok(ownerAudit.data.logs.some((item) => item.action === 'account.suspended' && item.details?.roleCode === 'admin'),
    'Owner audit view must include Admin account lifecycle events');
  assert.ok(!ownerAudit.data.logs.some((item) => item.actor_username === 'foreign.staff'),
    'Audit viewer must never expose another institution logs');
  const adminAudit = await request('/api/users/audit-logs?limit=100', { cookie: adminAfterReactivation });
  assert.equal(adminAudit.response.status, 200);
  assert.ok(adminAudit.data.logs.some((item) => item.action === 'session.revoked' && item.details?.targetRole === 'staff'),
    'Admin audit view must include staff session revocation events');
  assert.ok(adminAudit.data.logs.some((item) => item.action === 'password_reset.approved' && item.details?.targetRole === 'staff'),
    'Admin audit view must include staff password reset decisions');
  assert.ok(!adminAudit.data.logs.some((item) => item.details?.roleCode === 'admin' || item.details?.targetRole === 'admin'),
    'Admin audit view must hide administrator-level activity');
  const adminAuditSearch = await request('/api/users/audit-logs?q=account.suspended&limit=20', { cookie: adminAfterReactivation });
  assert.equal(adminAuditSearch.response.status, 200);
  assert.ok(adminAuditSearch.data.logs.every((item) => item.action.includes('account.suspended')));
  const adminAuditInvalidRange = await request('/api/users/audit-logs?from=2026-12-20&to=2026-12-01', { cookie: adminAfterReactivation });
  assert.equal(adminAuditInvalidRange.response.status, 400);
  const adminAuditInvalidDate = await request('/api/users/audit-logs?from=2026-99-99', { cookie: adminAfterReactivation });
  assert.equal(adminAuditInvalidDate.response.status, 400, 'Impossible calendar dates must be rejected as invalid filters');
  const staffAuditDenied = await request('/api/users/audit-logs', { cookie: reactivatedStaffCookie });
  assert.equal(staffAuditDenied.response.status, 403, 'Staff must not read audit logs');

  // Existing sessions must pick up permission revocations immediately.
  await pool.query(
    `DELETE FROM role_permissions
     WHERE role_id = $1
       AND permission_id = (SELECT id FROM permissions WHERE code = 'finance.payments.read')`,
    [fixtures.staffRoleId]
  );
  const revokedPermission = await request('/api/finance/payments', { cookie: staffAfterMfaRecoveryCookie });
  assert.equal(revokedPermission.response.status, 403, 'Permission revocation must take effect for an existing session');

  // Account suspension must invalidate an already-authenticated session.
  await pool.query("UPDATE users SET status = 'suspended', is_active = FALSE WHERE id = $1", [fixtures.staffId]);
  const suspendedSession = await request('/api/finance/payments', { cookie: staffAfterMfaRecoveryCookie });
  assert.equal(suspendedSession.response.status, 401, 'Suspending an account must invalidate its existing session');

  // Session security policy: five concurrent sessions, 30-minute idle timeout,
  // and a 12-hour absolute lifetime.
  const securityCookies = [];
  for (let i = 0; i < 6; i++) securityCookies.push(await login('ict.staff.test'));
  const securitySessions = await request('/api/auth/sessions', { cookie: securityCookies[5] });
  assert.equal(securitySessions.response.status, 200);
  assert.equal(securitySessions.data.total, 5, 'An account must never retain more than five active sessions');
  assert.equal((await request('/api/auth/me', { cookie: securityCookies[0] })).response.status, 401,
    'The oldest session must be evicted when the concurrent-session limit is exceeded');
  const securityUserId = (await pool.query("SELECT id FROM users WHERE username = 'ict.staff.test'")).rows[0].id;
  await pool.query(
    `UPDATE user_sessions
     SET sess = jsonb_set(sess::jsonb, '{lastActivityAt}', to_jsonb((EXTRACT(EPOCH FROM NOW()) * 1000 - 31 * 60 * 1000)::bigint))::json
     WHERE sess->'user'->>'id' = $1`,
    [securityUserId]
  );
  assert.equal((await request('/api/auth/me', { cookie: securityCookies[5] })).response.status, 401,
    'A session inactive for more than 30 minutes must expire');
  const absoluteCookie = await login('ict.staff.test');
  await pool.query(
    `UPDATE user_sessions
     SET sess = jsonb_set(sess::jsonb, '{authenticatedAt}', to_jsonb((EXTRACT(EPOCH FROM NOW()) * 1000 - 13 * 60 * 60 * 1000)::bigint))::json
     WHERE sess->'user'->>'id' = $1`,
    [securityUserId]
  );
  assert.equal((await request('/api/auth/me', { cookie: absoluteCookie })).response.status, 401,
    'A session older than 12 hours must expire even when recently active');

  // Parallel login requests must still obey the account-wide session cap.
  const concurrentCookies = await Promise.all(
    Array.from({ length: 8 }, () => login('ict.staff.test'))
  );
  const concurrentChecks = await Promise.all(
    concurrentCookies.map((cookie) => request('/api/auth/me', { cookie }))
  );
  assert.equal(
    concurrentChecks.filter((result) => result.response.status === 200).length,
    5,
    'Concurrent logins must leave exactly five usable sessions'
  );
  const validConcurrentIndex = concurrentChecks.findIndex((result) => result.response.status === 200);
  assert.notEqual(validConcurrentIndex, -1, 'At least one concurrent login must remain active');
  const concurrentSessionList = await request('/api/auth/sessions', { cookie: concurrentCookies[validConcurrentIndex] });
  assert.equal(concurrentSessionList.response.status, 200);
  assert.equal(concurrentSessionList.data.total, 5,
    'Concurrent login transactions must not exceed the five-session limit');

  // MFA enrollment, encrypted TOTP login enforcement, and single-use recovery codes.
  assert.equal(makeTotp('GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ', 59000), '287082', 'TOTP implementation must match RFC 6238 SHA-1 test vector');
  const mfaStatusBefore = await request('/api/auth/mfa/status', { cookie: ownerCookie });
  assert.equal(mfaStatusBefore.response.status, 200);
  assert.equal(mfaStatusBefore.data.enabled, false);
  const mfaSetupWrongPassword = await request('/api/auth/mfa/setup', {
    method: 'POST', cookie: ownerCookie, body: { currentPassword: 'incorrect-password' }
  });
  assert.equal(mfaSetupWrongPassword.response.status, 400, 'MFA enrollment must require the current password');
  const expiredMfaSetup = await request('/api/auth/mfa/setup', {
    method: 'POST', cookie: ownerCookie, body: { currentPassword: password }
  });
  assert.equal(expiredMfaSetup.response.status, 200);
  await pool.query(
    "UPDATE users SET mfa_pending_secret_created_at = NOW() - INTERVAL '11 minutes' WHERE username = 'institution.owner.test'"
  );
  const expiredMfaConfirm = await request('/api/auth/mfa/confirm', {
    method: 'POST', cookie: ownerCookie,
    body: { currentPassword: password, code: makeTotp(expiredMfaSetup.data.secret) }
  });
  assert.equal(expiredMfaConfirm.response.status, 410, 'Pending MFA setup must expire after ten minutes');
  const mfaSetup = await request('/api/auth/mfa/setup', {
    method: 'POST', cookie: ownerCookie, body: { currentPassword: password }
  });
  assert.equal(mfaSetup.response.status, 200, `MFA setup failed: ${JSON.stringify(mfaSetup.data)}`);
  assert.ok(mfaSetup.data.secret && mfaSetup.data.otpauthUri.startsWith('otpauth://totp/'));
  const encryptedPendingSecret = (await pool.query(
    "SELECT mfa_pending_secret_encrypted FROM users WHERE username = 'institution.owner.test'"
  )).rows[0].mfa_pending_secret_encrypted;
  assert.notEqual(encryptedPendingSecret, mfaSetup.data.secret, 'Authenticator secret must not be stored in plaintext');
  assert.equal(decryptMfaSecret(encryptedPendingSecret), mfaSetup.data.secret, 'Encrypted authenticator secret must decrypt correctly with the dedicated key');
  const ownerEnrollmentTotpCode = makeTotp(mfaSetup.data.secret);
  const mfaConfirm = await request('/api/auth/mfa/confirm', {
    method: 'POST', cookie: ownerCookie,
    body: { code: ownerEnrollmentTotpCode, currentPassword: password }
  });
  assert.equal(mfaConfirm.response.status, 200, `MFA confirmation failed: ${JSON.stringify(mfaConfirm.data)}`);
  assert.equal(mfaConfirm.data.enabled, true);
  assert.equal(mfaConfirm.data.recoveryCodes.length, 10);
  const ownerEnrollmentCodeReplay = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password, mfaCode: ownerEnrollmentTotpCode }
  });
  assert.equal(ownerEnrollmentCodeReplay.response.status, 401, 'The TOTP used to confirm enrollment must not be reusable for login');
  const storedRecoveryHashes = (await pool.query(
    "SELECT code_hash FROM user_mfa_recovery_codes WHERE user_id = (SELECT id FROM users WHERE username = 'institution.owner.test') ORDER BY id"
  )).rows.map(row => row.code_hash);
  assert.equal(storedRecoveryHashes.length, 10);
  assert.ok(storedRecoveryHashes.every(hash => !mfaConfirm.data.recoveryCodes.includes(hash)), 'Recovery codes must never be stored in plaintext');
  assert.equal(await bcrypt.compare(mfaConfirm.data.recoveryCodes[0], storedRecoveryHashes[0]), true, 'Recovery code must be stored as a bcrypt hash');
  const mfaStatusAfter = await request('/api/auth/mfa/status', { cookie: ownerCookie });
  assert.equal(mfaStatusAfter.data.enabled, true);
  assert.equal(mfaStatusAfter.data.recoveryCodesRemaining, 10);
  const ownerRecoveryAttempt = await request('/api/auth/mfa/recovery-request', {
    method: 'POST',
    body: { username: 'institution.owner.test', password, reason: 'Owner recovery must use approved out-of-band procedure' }
  });
  assert.equal(ownerRecoveryAttempt.response.status, 202);
  const ownerRecoveryQueue = await request('/api/users/mfa-reset-requests', { cookie: ownerCookie });
  assert.ok(!ownerRecoveryQueue.data.requests.some(item => item.target_username === 'institution.owner.test'),
    'Owner must not create a self-service MFA recovery request');

  const ownerWithoutMfa = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password: password }
  });
  assert.equal(ownerWithoutMfa.response.status, 401);
  assert.equal(ownerWithoutMfa.data.error, 'MFA_REQUIRED', 'Enabled MFA must be required at login');
  const ownerBadMfa = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password: password, mfaCode: makeTotp(mfaSetup.data.secret, Date.now() - 120000) }
  });
  assert.equal(ownerBadMfa.response.status, 401);
  assert.equal(ownerBadMfa.data.error, 'INVALID_MFA_CODE');
  const ownerValidTotpCode = makeTotp(mfaSetup.data.secret, Date.now() + 30000);
  const ownerValidMfa = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password: password, mfaCode: ownerValidTotpCode }
  });
  assert.equal(ownerValidMfa.response.status, 200, 'A fresh authenticator time-step must complete login');
  const ownerTotpReplay = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password, mfaCode: ownerValidTotpCode }
  });
  assert.equal(ownerTotpReplay.response.status, 401, 'A previously accepted TOTP step must be rejected');
  const ownerTotpReplayForDisable = await request('/api/auth/mfa/disable', {
    method: 'POST', cookie: ownerCookie,
    body: { currentPassword: password, code: ownerValidTotpCode }
  });
  assert.equal(ownerTotpReplayForDisable.response.status, 400, 'A TOTP step already used for login cannot be replayed to disable MFA');
  const recoveryLogin = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password: password, mfaCode: mfaConfirm.data.recoveryCodes[0] }
  });
  assert.equal(recoveryLogin.response.status, 200, 'An unused recovery code must allow login');
  const concurrentRecoveryAttempts = await Promise.all([1, 2].map(() => request('/api/auth/login', {
    method: 'POST',
    body: { username: 'institution.owner.test', password, mfaCode: mfaConfirm.data.recoveryCodes[2] }
  })));
  assert.deepEqual(concurrentRecoveryAttempts.map(result => result.response.status).sort(), [200, 401],
    'Concurrent use of the same recovery code must create exactly one successful login');
  const reusedRecoveryLogin = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password: password, mfaCode: mfaConfirm.data.recoveryCodes[0] }
  });
  assert.equal(reusedRecoveryLogin.response.status, 401, 'A recovery code must be single-use');
  const ownerSecondMfaSessionCookie = (await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password, mfaCode: mfaConfirm.data.recoveryCodes[3] }
  })).response.headers.get('set-cookie')?.split(';', 1)[0];
  assert.ok(ownerSecondMfaSessionCookie, 'Second owner MFA session should be created');
  const mfaDisabled = await request('/api/auth/mfa/disable', {
    method: 'POST', cookie: ownerCookie,
    body: { currentPassword: password, code: mfaConfirm.data.recoveryCodes[1] }
  });
  assert.equal(mfaDisabled.response.status, 200, 'MFA can be disabled only with current password and a valid TOTP');
  assert.equal((await request('/api/auth/me', { cookie: ownerSecondMfaSessionCookie })).response.status, 401,
    'Disabling MFA must revoke other pre-existing sessions');
  const ownerRecoveryCodeAudit = await request('/api/users/audit-logs?q=mfa.recovery_code_used', { cookie: ownerCookie });
  assert.equal(ownerRecoveryCodeAudit.response.status, 200);
  assert.ok(ownerRecoveryCodeAudit.data.logs.length >= 3, 'Recovery-code use during login and MFA disable must be audited');

  const ownerAfterMfaDisable = await request('/api/auth/login', {
    method: 'POST', body: { username: 'institution.owner.test', password: password }
  });
  assert.equal(ownerAfterMfaDisable.response.status, 200, 'MFA disable must restore password-only login');

  console.log('Finance API integration tests: PASS');
  console.log('Covered: authentication, Registry-backed Finance student lookup and payment linking, invalid/cross-tenant student rejection, duplicate reference, role/department access, tenant isolation for payment lists/history/reviews, server-side search, pagination, filtered Finance summary, verified-only revenue calculation, HOD verification, self-review prevention, rejection reason, event history and audit log.');
} finally {
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await Promise.race([new Promise((resolve) => server.once('exit', resolve)), delay(3000)]);
    if (server.exitCode === null) server.kill('SIGKILL');
  }
  await pool.end();
}
