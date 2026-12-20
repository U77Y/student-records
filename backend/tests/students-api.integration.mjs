import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import bcrypt from 'bcryptjs';
import pg from 'pg';

if (process.env.NODE_ENV !== 'test') throw new Error('Refusing to run Student Registry tests unless NODE_ENV=test.');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const port = Number(process.env.TEST_STUDENT_API_PORT || 4174);
const origin = `http://127.0.0.1:${port}`;
const password = 'Student-Registry-Test-2026!';
let server;

async function request(path, { method = 'GET', cookie, body } = {}) {
  const response = await fetch(origin + path, {
    method,
    headers: {
      Origin: origin,
      ...(cookie ? { Cookie: cookie } : {}),
      ...(body ? { 'Content-Type': 'application/json' } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  });
  const raw = await response.text();
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = raw; }
  return { response, data };
}

async function createIdentity(institutionId, username, fullName, roleCode, hash) {
  const role = (await pool.query(
    'INSERT INTO roles (institution_id, code, name) VALUES ($1,$2,$3) RETURNING id',
    [institutionId, roleCode, roleCode]
  )).rows[0].id;
  const user = (await pool.query(
    `INSERT INTO users (institution_id, username, full_name, password_hash, status, is_active)
     VALUES ($1,$2,$3,$4,'active',TRUE) RETURNING id`,
    [institutionId, username, fullName, hash]
  )).rows[0].id;
  await pool.query(
    'INSERT INTO user_roles (user_id, role_id, institution_id) VALUES ($1,$2,$3)',
    [user, role, institutionId]
  );
  if (roleCode === 'owner' || roleCode === 'admin') {
    await pool.query(
      `INSERT INTO role_permissions (role_id, permission_id)
       SELECT $1,id FROM permissions
       WHERE code = ANY($2::text[])
       ON CONFLICT DO NOTHING`,
      [role, ['students.read', 'students.create', 'students.update', 'students.portal.manage']]
    );
  }
  return { userId: user, roleId: role };
}

async function login(username, loginPassword = password) {
  const { response, data } = await request('/api/auth/login', {
    method: 'POST', body: { username, password: loginPassword }
  });
  assert.equal(response.status, 200, `Login failed for ${username}: ${JSON.stringify(data)}`);
  return response.headers.get('set-cookie').split(';', 1)[0];
}

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt++) {
    try {
      const response = await fetch(origin + '/api/health');
      if (response.ok) return;
    } catch {}
    await delay(250);
  }
  throw new Error('Student Registry API did not become healthy in time');
}

try {
  const requiredPermissions = await pool.query(
    "SELECT code FROM permissions WHERE code = ANY($1::text[])",
    [['students.read', 'students.create', 'students.update', 'students.portal.manage', 'student.portal.access']]
  );
  assert.equal(requiredPermissions.rows.length, 5, 'Student Registry and portal permissions must be installed by migrations 017 and 022');

  const hash = await bcrypt.hash(password, 4);
  const institutionId = (await pool.query(
    "INSERT INTO institutions (code, name) VALUES ('TEST-STUDENT-REGISTRY','Student Registry Integration Test') RETURNING id"
  )).rows[0].id;
  const admin = await createIdentity(institutionId, 'student.registry.admin', 'Registry Admin', 'admin', hash);
  await createIdentity(institutionId, 'student.registry.staff', 'Registry Staff', 'staff', hash);

  const foreignInstitutionId = (await pool.query(
    "INSERT INTO institutions (code, name) VALUES ('TEST-OTHER-STUDENT-REGISTRY','Other Institution Student Registry Test') RETURNING id"
  )).rows[0].id;
  const foreignOwner = await createIdentity(foreignInstitutionId, 'foreign.registry.owner', 'Foreign Registry Owner', 'owner', hash);

  server = spawn(process.execPath, ['dist/src/server.js'], {
    cwd: process.cwd(),
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PORT: String(port),
      APP_ORIGIN: origin,
      SESSION_SECRET: 'student-registry-test-session-secret-at-least-32-characters',
      MFA_ENCRYPTION_KEY: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef'
    },
    stdio: 'inherit'
  });
  await waitForServer();

  const unauthenticated = await request('/api/students');
  assert.equal(unauthenticated.response.status, 401, 'Registry must require authentication');

  const adminCookie = await login('student.registry.admin');
  const studentRoleId = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1,'student','Student') RETURNING id",
    [institutionId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO role_permissions (role_id, permission_id)
     SELECT $1,id FROM permissions WHERE code='student.portal.access' ON CONFLICT DO NOTHING`,
    [studentRoleId]
  );
  const staffCookie = await login('student.registry.staff');

  const denied = await request('/api/students', { cookie: staffCookie });
  assert.equal(denied.response.status, 403, 'Staff without registry permission must not read student records');

  const emptyList = await request('/api/students', { cookie: adminCookie });
  assert.equal(emptyList.response.status, 200);
  assert.equal(emptyList.data.total, 0);

  const sensitiveField = await request('/api/students', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      registrationNumber: 'NEM-REG-001',
      firstName: 'Asha',
      lastName: 'Mushi',
      campusName: 'Main Campus',
      programmeName: 'Diploma in Nursing',
      cohortYear: 2026,
      nida: 'NOT-TO-BE-COLLECTED'
    }
  });
  assert.equal(sensitiveField.response.status, 400, 'Unapproved sensitive fields must be rejected');

  const invalid = await request('/api/students', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      registrationNumber: 'NEM-REG-001',
      firstName: 'Asha',
      lastName: 'Mushi',
      campusName: 'Main Campus',
      programmeName: 'Diploma in Nursing',
      cohortYear: 1890
    }
  });
  assert.equal(invalid.response.status, 400, 'Invalid cohort years must be rejected');

  const created = await request('/api/students', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      registrationNumber: 'NEM-REG-001',
      firstName: 'Asha',
      middleName: 'Neema',
      lastName: 'Mushi',
      campusName: 'Main Campus',
      programmeName: 'Diploma in Nursing',
      cohortYear: 2026,
      studentStatus: 'enrolled'
    }
  });
  assert.equal(created.response.status, 201, `Student registration failed: ${JSON.stringify(created.data)}`);
  const studentId = created.data.student.id;
  const portalAccount = await request('/api/students/'+studentId+'/portal-account', {
    method:'POST',cookie:adminCookie,body:{}
  });
  assert.equal(portalAccount.response.status,201,`Student portal account creation failed: ${JSON.stringify(portalAccount.data)}`);
  assert.equal(portalAccount.data.account.username,created.data.student.studentId,
    'Student portal username must be the permanent NEMAHAI Student ID');
  assert.equal(portalAccount.data.account.mustChangePassword,true);
  assert.ok(portalAccount.data.temporaryPassword.length>=14);
  const duplicatePortalAccount = await request('/api/students/'+studentId+'/portal-account', {
    method:'POST',cookie:adminCookie,body:{}
  });
  assert.equal(duplicatePortalAccount.response.status,409,'A student must have only one linked portal account');
  let studentCookie = await login(portalAccount.data.account.username,portalAccount.data.temporaryPassword);
  const forcedPortalRead = await request('/api/student-portal/me',{cookie:studentCookie});
  assert.equal(forcedPortalRead.response.status,403,'Temporary credentials must force a password change before portal access');
  assert.equal(forcedPortalRead.data.error,'PASSWORD_CHANGE_REQUIRED');
  const studentPasswordChange = await request('/api/auth/change-password',{
    method:'POST',cookie:studentCookie,
    body:{currentPassword:portalAccount.data.temporaryPassword,newPassword:'Portal-Student-Changed-2026!'}
  });
  assert.equal(studentPasswordChange.response.status,200);
  const studentPortalMe = await request('/api/student-portal/me',{cookie:studentCookie});
  assert.equal(studentPortalMe.response.status,200);
  assert.equal(studentPortalMe.data.student.studentId,created.data.student.studentId);
  const studentPortalSemesters = await request('/api/student-portal/semesters',{cookie:studentCookie});
  assert.equal(studentPortalSemesters.response.status,200);
  assert.deepEqual(studentPortalSemesters.data.semesters,[]);
  const portalReset = await request('/api/students/'+studentId+'/portal-account/reset',{
    method:'POST',cookie:adminCookie,body:{}
  });
  assert.equal(portalReset.response.status,200);
  const revokedStudentSession = await request('/api/student-portal/me',{cookie:studentCookie});
  assert.equal(revokedStudentSession.response.status,401,'Portal password reset must revoke existing student sessions');
  studentCookie = await login(portalReset.data.account.username,portalReset.data.temporaryPassword);
  const resetForcedRead = await request('/api/student-portal/me',{cookie:studentCookie});
  assert.equal(resetForcedRead.response.status,403,'Reset credentials must force a new student password');
  const portalAudit = await pool.query(
    `SELECT action FROM audit_logs WHERE institution_id=$1 AND entity_type='student_portal_account'
     AND entity_id=$2 ORDER BY id`,
    [institutionId,portalAccount.data.account.id]
  );
  assert.deepEqual(portalAudit.rows.map(row=>row.action),[
    'student.portal_account.created','student.portal_account.password_reset'
  ]);
  assert.equal(created.data.student.registrationNumber, 'NEM-REG-001');
  assert.match(created.data.student.studentId, /^NEM-\d{4}-\d{6}$/);
  assert.equal(created.data.student.nactvetNumber, null, 'NACTVET number must be optional at admission');
  assert.equal(created.data.student.campusName, 'Main Campus');

  const duplicate = await request('/api/students', {
    method: 'POST',
    cookie: adminCookie,
    body: {
      registrationNumber: 'NEM-REG-001',
      firstName: 'Other',
      lastName: 'Person',
      campusName: 'Second Campus',
      programmeName: 'Diploma in Radiology',
      cohortYear: 2026
    }
  });
  assert.equal(duplicate.response.status, 409, 'Duplicate registration numbers must be rejected within an institution');

  const searched = await request('/api/students?q=Asha', { cookie: adminCookie });
  assert.equal(searched.response.status, 200);
  assert.equal(searched.data.total, 1);
  assert.equal(searched.data.students[0].id, studentId);

  const detail = await request(`/api/students/${studentId}`, { cookie: adminCookie });
  assert.equal(detail.response.status, 200);
  assert.equal(detail.data.student.lastName, 'Mushi');

  const updated = await request(`/api/students/${studentId}`, {
    method: 'PATCH',
    cookie: adminCookie,
    body: {
      registrationNumber: 'NEM-REG-001',
      nactvetNumber: 'NACTVET-TEST-001',
      firstName: 'Asha',
      middleName: 'Neema',
      lastName: 'Mushi',
      campusName: 'Second Campus',
      programmeName: 'Diploma in Medical Imaging',
      cohortYear: 2027,
      studentStatus: 'deferred'
    }
  });
  assert.equal(updated.response.status, 200, `Student update failed: ${JSON.stringify(updated.data)}`);
  assert.equal(updated.data.student.campusName, 'Second Campus');
  assert.equal(updated.data.student.studentStatus, 'deferred');
  assert.equal(updated.data.student.nactvetNumber, 'NACTVET-TEST-001');
  const byNactvet = await request('/api/students?q=NACTVET-TEST-001', { cookie: adminCookie });
  assert.equal(byNactvet.data.students[0].studentId, created.data.student.studentId, 'NACTVET number must link to the existing permanent NEMAHAI Student ID');
  const duplicateNactvet = await request('/api/students', {
    method: 'POST', cookie: adminCookie,
    body: { registrationNumber: 'NEM-REG-002', nactvetNumber: 'NACTVET-TEST-001',
      firstName: 'Different', lastName: 'Person', campusName: 'Main Campus',
      programmeName: 'Diploma in Nursing', cohortYear: 2026 }
  });
  assert.equal(duplicateNactvet.response.status, 409, 'A NACTVET number cannot be linked to two NEMAHAI student records');
  const attemptedStudentIdChange = await request('/api/students/'+studentId, {
    method: 'PATCH', cookie: adminCookie,
    body: { registrationNumber: 'NEM-REG-001', studentId: 'NEM-2026-999999',
      nactvetNumber: 'NACTVET-TEST-001', firstName: 'Asha', middleName: 'Neema',
      lastName: 'Mushi', campusName: 'Second Campus',
      programmeName: 'Diploma in Medical Imaging', cohortYear: 2027, studentStatus: 'deferred' }
  });
  assert.equal(attemptedStudentIdChange.response.status, 400, 'Permanent NEMAHAI Student ID cannot be edited through the API');

  const placements = await pool.query(
    'SELECT campus_name, programme_name, effective_from, effective_to FROM student_placements WHERE student_id = $1 ORDER BY effective_from',
    [studentId]
  );
  assert.equal(placements.rows.length, 2, 'Placement changes must preserve previous placement history');
  assert.ok(placements.rows[0].effective_to, 'Previous placement must be closed, not overwritten');
  assert.equal(placements.rows[1].effective_to, null, 'Exactly one current placement must remain');

  const invalidId = await request('/api/students/not-a-uuid', { cookie: adminCookie });
  assert.equal(invalidId.response.status, 400);
  const missing = await request('/api/students/00000000-0000-4000-8000-000000000001', { cookie: adminCookie });
  assert.equal(missing.response.status, 404);

  const foreignStudentId = (await pool.query(
    `INSERT INTO student_records
       (institution_id, registration_number, first_name, last_name, created_by, updated_by)
     VALUES ($1,'OTHER-REG-001','Foreign','Student',$2,$2) RETURNING id`,
    [foreignInstitutionId, foreignOwner.userId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO student_placements
       (institution_id, student_id, campus_name, programme_name, cohort_year, created_by)
     VALUES ($1,$2,'Foreign Campus','Foreign Programme',2026,$3)`,
    [foreignInstitutionId, foreignStudentId, foreignOwner.userId]
  );
  const crossTenant = await request(`/api/students/${foreignStudentId}`, { cookie: adminCookie });
  assert.equal(crossTenant.response.status, 404, 'One institution must not read another institution student');

  await assert.rejects(
    pool.query(
      `INSERT INTO student_records
         (institution_id, registration_number, first_name, last_name, created_by, updated_by)
       VALUES ($1,'CROSS-TENANT-REG','Invalid','Actor',$2,$2)`,
      [institutionId, foreignOwner.userId]
    ),
    (error) => error.code === '23503',
    'Database must reject a student record whose creator belongs to another institution'
  );

  const audit = await pool.query(
    "SELECT action, details FROM audit_logs WHERE institution_id = $1 AND entity_type = 'student' AND entity_id = $2 ORDER BY id",
    [institutionId, studentId]
  );
  assert.deepEqual(audit.rows.map(row => row.action), ['student.registered', 'student.updated']);
  assert.equal(audit.rows[0].details.registrationNumber, 'NEM-REG-001');

  console.log('Student Registry API integration tests: PASS');
  console.log('Covered: permission enforcement, strict input validation, PostgreSQL persistence, duplicate registration protection, search/list/detail, update, placement history, audit events and institution tenant isolation.');
} finally {
  if (server && server.exitCode === null) {
    server.kill('SIGTERM');
    await Promise.race([new Promise(resolve => server.once('exit', resolve)), delay(3000)]);
    if (server.exitCode === null) server.kill('SIGKILL');
  }
  await pool.end();
}
