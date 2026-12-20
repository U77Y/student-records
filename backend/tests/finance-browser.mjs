import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { makeTotp } from '../dist/src/mfa.js';

const mfaEncryptionKey = 'abcdef0123456789abcdef0123456789abcdef0123456789abcdef0123456789';
import pg from 'pg';
import { chromium } from 'playwright';

if (process.env.NODE_ENV !== 'test') throw new Error('Refusing browser tests unless NODE_ENV=test.');
if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required.');

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
const apiPort = Number(process.env.TEST_API_PORT || 4173);
const apiOrigin = `http://127.0.0.1:${apiPort}`;
const password = 'Browser-Test-Only-2026!';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let apiProcess;
let browser;

async function seedUsers() {
  const institutionId = (await pool.query(
    "INSERT INTO institutions (code, name) VALUES ('TEST-NEMAHAI-BROWSER', 'NEMAHAI Browser Test') RETURNING id"
  )).rows[0].id;
  const departmentId = (await pool.query(
    "INSERT INTO departments (institution_id, code, name) VALUES ($1, 'FINANCE', 'Finance & Accounting') RETURNING id",
    [institutionId]
  )).rows[0].id;
  const staffRoleId = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'staff', 'Staff') RETURNING id",
    [institutionId]
  )).rows[0].id;
  const hodRoleId = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'hod', 'Head of Department') RETURNING id",
    [institutionId]
  )).rows[0].id;
  const adminRoleId = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'admin', 'System Administrator') RETURNING id",
    [institutionId]
  )).rows[0].id;
  const studentRoleId = (await pool.query(
    "INSERT INTO roles (institution_id, code, name) VALUES ($1, 'student', 'Student') RETURNING id",
    [institutionId]
  )).rows[0].id;
  const grants = await pool.query(
    "SELECT id, code FROM permissions WHERE code IN ('finance.payments.read','finance.payments.create','finance.payments.review','finance.fees.read','finance.fees.manage','finance.fees.adjust','finance.fees.override','academic.enrollment.manage','academic.exam.issue','academic.exam.print','academic.exam.read','mfa.reset.review_staff','students.portal.manage','student.portal.access','students.read','academic.courses.manage','academic.marks.manage','academic.grading.manage','academic.results.read','academic.results.publish','certificates.templates.manage','certificates.requests.create','certificates.requests.read','certificates.clearance.review','certificates.requests.approve','certificates.requests.submit','certificates.external.verify')"
  );
  assert.equal(grants.rows.length, 27, 'Finance, Academic Records, Certificate Tracking, Student Registry, Student Portal and MFA permissions must exist after migrations');
  for (const grant of grants.rows) {
    if (['student.portal.access','academic.results.read','certificates.requests.create','certificates.requests.read'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [studentRoleId, grant.id]);
    } else if (grant.code === 'students.portal.manage') {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [adminRoleId, grant.id]);
    } else if (['finance.payments.read','finance.payments.create','finance.fees.read'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [staffRoleId, grant.id]);
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [hodRoleId, grant.id]);
    } else if (['finance.payments.review','finance.fees.manage','finance.fees.adjust','finance.fees.override','academic.enrollment.manage','academic.exam.issue','academic.exam.print','academic.exam.read','academic.courses.manage','academic.marks.manage','academic.grading.manage','academic.results.read','academic.results.publish','certificates.templates.manage','certificates.requests.create','certificates.requests.read','certificates.clearance.review','certificates.requests.approve','certificates.requests.submit','certificates.external.verify'].includes(grant.code)) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [hodRoleId, grant.id]);
    } else {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [adminRoleId, grant.id]);
    }
  }
  const passwordHash = await bcrypt.hash(password, 4);
  async function makeUser(username, roleId, mustChangePassword = false) {
    const userId = (await pool.query(
      "INSERT INTO users (institution_id, username, full_name, password_hash, status, is_active, must_change_password) VALUES ($1,$2,$3,$4,'active',TRUE,$5) RETURNING id",
      [institutionId, username, username === 'finance.browser.hod' ? 'Browser Finance HOD' : username === 'finance.browser.newhire' ? 'Browser New Hire' : 'Browser Finance Staff', passwordHash, mustChangePassword]
    )).rows[0].id;
    await pool.query('INSERT INTO user_roles (user_id, role_id, institution_id) VALUES ($1,$2,$3)', [userId, roleId, institutionId]);
    await pool.query('INSERT INTO user_departments (user_id, department_id, institution_id) VALUES ($1,$2,$3)', [userId, departmentId, institutionId]);
    return userId;
  }
  const staffId = await makeUser('finance.browser.staff', staffRoleId);
  await makeUser('finance.browser.hod', hodRoleId);
  await makeUser('finance.browser.newhire', staffRoleId, true);
  const adminId = await makeUser('system.admin.browser', adminRoleId);
  const studentId = (await pool.query(
    `INSERT INTO student_records
       (institution_id, registration_number, first_name, last_name, created_by, updated_by)
     VALUES ($1,'BROWSER-STUDENT-001','Browser','Test Student',$2,$2)
     RETURNING id`,
    [institutionId, staffId]
  )).rows[0].id;
  await pool.query(
    `INSERT INTO student_placements
       (institution_id, student_id, campus_name, programme_name, cohort_year, created_by)
     VALUES ($1,$2,'Main Campus','Diploma in Nursing',2026,$3)`,
    [institutionId, studentId, staffId]
  );
  return { studentId, adminId };
}

async function waitFor(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const response = await fetch(url);
      if (response.ok) return;
    } catch {}
    await delay(250);
  }
  throw new Error(`Service did not become healthy: ${url}`);
}

try {
  const { studentId, adminId } = await seedUsers();
  apiProcess = spawn(process.execPath, ['dist/src/server.js'], {
    cwd: path.join(repoRoot, 'backend'),
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PORT: String(apiPort),
      APP_ORIGIN: apiOrigin,
      SESSION_SECRET: 'browser-test-session-secret-at-least-32-characters',
      MFA_ENCRYPTION_KEY: mfaEncryptionKey
    },
    stdio: 'inherit'
  });

  await waitFor(`${apiOrigin}/api/health`);
  const uiResponse = await fetch(apiOrigin);
  assert.equal(uiResponse.status, 200, 'The API server must also serve the frontend entry point');
  assert.match(uiResponse.headers.get('content-type') || '', /text\/html/i);
  const uiHtml = await uiResponse.text();
  assert.match(uiHtml, /const API_BASE='\/api'/, 'The frontend must use the same-origin API path');
  assert.match(uiResponse.headers.get('content-security-policy') || '', /script-src/);

  browser = await chromium.launch({ headless: true });
  const staffContext = await browser.newContext({ acceptDownloads: true });
  const staffPage = await staffContext.newPage();
  await staffPage.goto(apiOrigin);
  await staffPage.locator('#loginUsername').fill('finance.browser.staff');
  await staffPage.locator('#loginPassword').fill(password);
  await staffPage.locator('#enterBtn').click();
  await assert.doesNotReject(() => staffPage.locator('#rolePill').filter({ hasText: 'STAFF' }).waitFor());
  await staffPage.locator('[data-page="finance"]').click();
  await staffPage.locator('#financeResultCount').waitFor();

  await staffPage.locator('[data-action="finance-add-payment"]').click();
  await staffPage.locator('#financeStudentSelect').selectOption(studentId);
  await staffPage.locator('input[name="payerName"]').fill('Browser Test Payer');
  await staffPage.locator('input[name="amount"]').fill('125000');
  await staffPage.locator('select[name="paymentMethod"]').selectOption('bank');
  await staffPage.locator('input[name="paymentReference"]').fill('BROWSER-REF-001');
  await staffPage.locator('input[name="paymentDate"]').fill('2026-12-17');
  await staffPage.locator('.modal button[type="submit"], .modal form button').click();
  await staffPage.getByText('BROWSER-REF-001').waitFor();
  assert.equal(await staffPage.locator('[data-finance-review]').count(), 0, 'Finance staff must not see HOD review controls');
  const staffPaymentId = await staffPage.evaluate(async () => {
    const response = await fetch('/api/finance/payments');
    const payload = await response.json();
    return payload.payments.find(payment => payment.payment_reference === 'BROWSER-REF-001')?.id;
  });
  assert.ok(staffPaymentId, 'Submitted payment should be available to the Finance staff account');
  const staffReviewAttempt = await staffPage.evaluate(async paymentId => {
    const response = await fetch('/api/finance/payments/' + encodeURIComponent(paymentId) + '/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: 'verified', reviewNote: 'Must be denied for staff' })
    });
    return { status: response.status, body: await response.json() };
  }, staffPaymentId);
  assert.equal(staffReviewAttempt.status, 403, 'Finance staff must not verify payments');
  assert.equal(staffReviewAttempt.body.error, 'INSUFFICIENT_PERMISSION');

  const bulkSeed = await staffPage.evaluate(async studentId => {
    const statuses = [];
    for (let index = 0; index < 51; index++) {
      const response = await fetch('/api/finance/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId,
          payerName: 'Bulk Test Payer',
          amount: 50000 + index,
          paymentMethod: 'cash',
          paymentDate: '2026-12-18'
        })
      });
      statuses.push(response.status);
      if (response.status !== 201) break;
    }
    return statuses;
  }, studentId);
  assert.equal(bulkSeed.length, 51);
  assert.ok(bulkSeed.every(status => status === 201), 'All bulk test payments should be accepted');

  await staffPage.locator('#financeSearch').fill('browser-ref-001');
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 1 of 1' }).waitFor();
  await staffPage.locator('#financeSearch').fill('');
  await staffPage.locator('#financeStatus').selectOption('pending');
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 50 of 52' }).waitFor();
  const downloadPromise = staffPage.waitForEvent('download');
  await staffPage.locator('#financeExport').click();
  const download = await downloadPromise;
  const csvPath = await download.path();
  const csv = await readFile(csvPath, 'utf8');
  assert.ok(csv.includes('BROWSER-REF-001'), 'CSV export should contain the filtered transaction');
  assert.ok(csv.includes('BROWSER-STUDENT-001'), 'CSV export should contain the student reference');
  assert.equal(csv.trimEnd().split('\r\n').length, 53, 'CSV export must include all 52 matching records, not only the first 50');
  await staffPage.locator('#financeLoadMore').click();
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 52 of 52' }).waitFor();
  await staffPage.locator('#financeMethod').selectOption('bank');
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 1 of 1' }).waitFor();
  assert.equal(await staffPage.locator('#financePayments tbody tr').count(), 1, 'Bank method filter should return only the bank payment');
  await staffPage.locator('#financeMethod').selectOption('cash');
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 50 of 51' }).waitFor();
  await staffPage.locator('#financeMethod').selectOption('');
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 50 of 52' }).waitFor();
  await staffPage.locator('#financeMethod').selectOption('bank');
  await staffPage.locator('#financeDateFrom').fill('2026-12-17');
  await staffPage.locator('#financeDateTo').fill('2026-12-17');
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 1 of 1' }).waitFor();
  assert.equal(await staffPage.locator('#financePayments tbody tr').count(), 1, 'Date and method filters should return only the matching payment');
  assert.ok((await staffPage.locator('#financePayments').innerText()).includes('BROWSER-REF-001'));

  const decimalStatuses = await staffPage.evaluate(async studentId => {
    const payloads = [
      { studentId, payerName: 'Decimal Test Payer', amount: 0.1, paymentMethod: 'other', paymentDate: '2026-12-19' },
      { studentId, payerName: 'Decimal Test Payer', amount: 0.2, paymentMethod: 'other', paymentDate: '2026-12-19' }
    ];
    const statuses = [];
    for (const payload of payloads) {
      const response = await fetch('/api/finance/payments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      statuses.push(response.status);
    }
    return statuses;
  }, studentId);
  assert.deepEqual(decimalStatuses, [201, 201], 'Small decimal payments should be accepted');
  await staffPage.locator('#financeDateFrom').fill('2026-12-19');
  await staffPage.locator('#financeDateTo').fill('2026-12-19');
  await staffPage.locator('#financeMethod').selectOption('other');
  await staffPage.waitForFunction(() => document.querySelector('#financeReportPendingAmount')?.textContent.includes('0.30'));
  assert.equal(await staffPage.locator('#financeReportPendingAmount').innerText(), 'TZS 0.30', 'Finance UI must display exact cents without floating-point rounding');
  await staffPage.locator('#financeDateFrom').fill('2026-12-17');
  await staffPage.locator('#financeDateTo').fill('2026-12-17');
  await staffPage.locator('#financeMethod').selectOption('bank');
  await staffPage.waitForFunction(() => document.querySelector('#financeReportPendingAmount')?.textContent.includes('125,000'));
  await staffPage.waitForFunction(() => document.querySelector('#financeReportVerifiedRevenue')?.textContent.includes('0'));
  assert.ok((await staffPage.locator('#financeReportMethods').innerText()).toLowerCase().includes('bank'), 'Revenue report should show the selected payment method');
  const monthlyReport=staffPage.locator('#financeReportMonthly');
  await monthlyReport.getByText('2026-12',{exact:true}).waitFor();
  assert.ok((await monthlyReport.innerText()).includes('125,000'), 'Monthly report should keep pending value separate from verified revenue');
  const reportDownloadPromise=staffPage.waitForEvent('download');
  await staffPage.locator('#financeReportExport').click();
  const reportDownload=await reportDownloadPromise;
  const reportCsv=await readFile(await reportDownload.path(),'utf8');
  assert.ok(reportCsv.includes('Verified revenue (TZS)'), 'Monthly CSV should label verified revenue explicitly');
  assert.ok(reportCsv.includes('Pending amount (TZS)'), 'Monthly CSV should label pending value separately');
  assert.ok(reportCsv.includes('2026-12'), 'Monthly CSV should contain the selected month');
  await staffPage.locator('#financeDateFrom').fill('');
  await staffPage.locator('#financeDateTo').fill('');
  await staffPage.locator('#financeMethod').selectOption('');
  // The two decimal-precision regression payments are also pending, so the unfiltered pending count is now 54.
  await staffPage.locator('#financeResultCount').filter({ hasText: 'Showing 50 of 54' }).waitFor();

  // Exercise the real account-security UI: re-authenticated enrollment, recovery codes and MFA login challenge.
  await staffPage.locator('#securityBtn').click();
  await staffPage.locator('.modal input[name="currentPassword"]').fill(password);
  await staffPage.locator('.modal form button').click();
  const mfaSecret = await staffPage.locator('.modal .notice b').innerText();
  assert.match(mfaSecret, /^[A-Z2-7]{32}$/);
  await staffPage.locator('.modal input[name="currentPassword"]').fill(password);
  await staffPage.locator('.modal input[name="code"]').fill(makeTotp(mfaSecret));
  await staffPage.locator('.modal form button').click();
  await staffPage.locator('.modal ol li').first().waitFor();
  assert.equal(await staffPage.locator('.modal ol li').count(), 10, 'MFA UI must display all ten one-time recovery codes');
  await staffPage.locator('#mfaFinish').click();
  const waitForFreshTotpStep = 30000 - (Date.now() % 30000) + 250;
  await staffPage.waitForTimeout(waitForFreshTotpStep);
  await staffPage.locator('#logoutBtn').click();
  await staffPage.locator('#loginUsername').fill('finance.browser.staff');
  await staffPage.locator('#loginPassword').fill(password);
  await staffPage.locator('#enterBtn').click();
  await staffPage.locator('#mfaLoginField').waitFor({ state: 'visible' });
  await staffPage.locator('#loginMfaCode').fill(makeTotp(mfaSecret));
  await staffPage.locator('#enterBtn').click();
  await staffPage.locator('#rolePill').filter({ hasText: 'STAFF' }).waitFor();
  await staffPage.locator('#logoutBtn').click();
  await staffPage.locator('#mfaRecoveryBtn').click();
  await staffPage.locator('.modal input[name="username"]').fill('finance.browser.staff');
  await staffPage.locator('.modal input[name="password"]').fill(password);
  await staffPage.locator('.modal textarea[name="reason"]').fill('Lost authenticator and all recovery codes');
  await staffPage.locator('.modal form button').click();
  await staffPage.locator('.modal').waitFor({ state: 'detached' });
  await staffContext.close();

  const adminContext = await browser.newContext();
  const adminPage = await adminContext.newPage();
  await adminPage.goto(apiOrigin);
  await adminPage.locator('#loginUsername').fill('system.admin.browser');
  await adminPage.locator('#loginPassword').fill(password);
  await adminPage.locator('#enterBtn').click();
  await adminPage.locator('#rolePill').filter({ hasText: 'ADMIN' }).waitFor();
  await adminPage.locator('#mfaQueueBtn').waitFor({ state: 'visible' });
  await adminPage.locator('#mfaQueueBtn').click();
  await adminPage.locator('.modal').filter({ hasText: 'finance.browser.staff' }).waitFor();
  adminPage.on('dialog', dialog => dialog.accept());
  await adminPage.locator('[data-mfa-approve]').click();
  await adminPage.locator('.modal').filter({ hasText: 'No pending MFA recovery requests' }).waitFor();
  await adminContext.close();

  const hodContext = await browser.newContext();
  const hodPage = await hodContext.newPage();
  await hodPage.goto(apiOrigin);
  await hodPage.locator('#loginUsername').fill('finance.browser.hod');
  await hodPage.locator('#loginPassword').fill(password);
  await hodPage.locator('#enterBtn').click();
  await hodPage.locator('#rolePill').filter({ hasText: 'HOD' }).waitFor();
  await hodPage.locator('[data-page="finance"]').click();
  await hodPage.locator('#financeFeeSchedules').waitFor();
  await hodPage.locator('#feeScheduleAdd').click();
  await hodPage.locator('input[name="programmeName"]').fill('Diploma in Nursing');
  await hodPage.locator('input[name="cohortYear"]').fill('2026');
  await hodPage.locator('input[name="academicYear"]').fill('2026/2027');
  await hodPage.locator('input[name="feeCode"]').fill('REGISTRATION');
  await hodPage.locator('input[name="feeName"]').fill('Registration fee');
  await hodPage.locator('input[name="amount"]').fill('1800000');
  await hodPage.locator('input[name="dueDate"]').fill('2027-01-31');
  await hodPage.locator('.modal form button').click();
  await hodPage.locator('#financeFeeSchedules').getByText('Registration fee').waitFor();
  await hodPage.locator('#feeAssessStudent').click();
  await hodPage.locator('.modal select[name="studentId"]').selectOption(studentId);
  await hodPage.locator('.modal form button').click();
  await hodPage.locator('.modal select[name="feeScheduleId"]').selectOption({ index: 0 });
  await hodPage.locator('.modal form button').click();
  await hodPage.locator('#financeFeeBalances').getByText('BROWSER-STUDENT-001').waitFor();
  assert.ok((await hodPage.locator('#financeFeeBalances').innerText()).includes('1,800,000'),
    'Fee assessment should appear in the student balance workspace');
  await hodPage.locator('#feeProgrammePlanAdd').click();
  await hodPage.locator('input[name="programmeName"]').fill('Diploma in Nursing');
  await hodPage.locator('input[name="cohortYear"]').fill('2026');
  await hodPage.locator('input[name="academicYear"]').fill('2026/2027');
  await hodPage.locator('input[name="totalTuition"]').fill('1800000');
  await hodPage.locator('input[name="schoolFeePerSemester"]').fill('100000');
  await hodPage.locator('.modal form button').click();
  await hodPage.locator('#financeProgrammePlans').getByText('1,800,000').waitFor();
  await hodPage.locator('[data-page="academics"]').click();
  await hodPage.locator('#academicStudentSelect').waitFor();
  await hodPage.locator('#academicStudentSelect').selectOption(studentId);
  await hodPage.locator('#academicYear').fill('2026/2027');
  await hodPage.locator('#academicSemester').selectOption('1');
  await hodPage.locator('#academicYearOfStudy').fill('1');
  await hodPage.locator('#academicRegister').click();
  await hodPage.locator('#academicEligibility').getByText('Cumulative payment limit').waitFor();
  const academicStatus = await hodPage.locator('#academicEligibility').innerText();
  assert.ok(academicStatus.includes('900,000'), 'First-semester tuition must be 50% of TZS 1,800,000 (TZS 900,000). UI: '+academicStatus);
  assert.ok(academicStatus.includes('1,800,000'), 'Pending payments must not reduce carried debt until Finance verifies them');
  assert.ok(academicStatus.includes('BLOCKED'), 'Unpaid cumulative fees must block Exam Number and Exam Slip eligibility');
  await hodPage.locator('[data-page="finance"]').click();
  await hodPage.locator('#financeSearch').waitFor();
  await hodPage.locator('#financeSearch').fill('BROWSER-REF-001');
  await hodPage.locator('#financeResultCount').filter({ hasText: 'Showing 1 of 1' }).waitFor();
  await hodPage.locator('tr').filter({ hasText: 'BROWSER-REF-001' }).locator('[data-finance-review]').click();
  await hodPage.locator('select[name="decision"]').selectOption('verified');
  await hodPage.locator('textarea[name="reviewNote"]').fill('Browser test receipt matched');
  await hodPage.locator('.modal form button').click();
  await hodPage.locator('#financeStatus').selectOption('verified');
  await hodPage.locator('#financeResultCount').filter({ hasText: 'Showing 1 of 1' }).waitFor();
  await hodPage.getByText('verified', { exact: true }).waitFor();
  await hodPage.waitForFunction(() => document.querySelector('#financeReportVerifiedRevenue')?.textContent.includes('125,000'));
  assert.ok((await hodPage.locator('#financeReportMethods').innerText()).toLowerCase().includes('bank'), 'Verified revenue report should include the verified bank payment');

  await hodPage.locator('#financeStatus').selectOption('');
  await hodPage.locator('#financeSearch').fill('');
  await hodPage.locator('[data-action="finance-add-payment"]').click();
  await hodPage.locator('#financeStudentSelect').selectOption(studentId);
  await hodPage.locator('input[name="payerName"]').fill('HOD Test Payer');
  await hodPage.locator('input[name="amount"]').fill('99000');
  await hodPage.locator('select[name="paymentMethod"]').selectOption('bank');
  await hodPage.locator('input[name="paymentReference"]').fill('BROWSER-HOD-SELF-REF');
  await hodPage.locator('input[name="paymentDate"]').fill('2026-12-18');
  await hodPage.locator('.modal button[type="submit"], .modal form button').click();
  await hodPage.getByText('BROWSER-HOD-SELF-REF').waitFor();
  const hodSelfPaymentId = await hodPage.evaluate(async () => {
    const response = await fetch('/api/finance/payments');
    const payload = await response.json();
    return payload.payments.find(payment => payment.payment_reference === 'BROWSER-HOD-SELF-REF')?.id;
  });
  assert.ok(hodSelfPaymentId, 'HOD own payment should be recorded');
  const selfReviewAttempt = await hodPage.evaluate(async paymentId => {
    const response = await fetch('/api/finance/payments/' + encodeURIComponent(paymentId) + '/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ decision: 'verified', reviewNote: 'Self-review must be blocked' })
    });
    return { status: response.status, body: await response.json() };
  }, hodSelfPaymentId);
  assert.equal(selfReviewAttempt.status, 403, 'HOD must not review their own payment submission');
  assert.equal(selfReviewAttempt.body.error, 'SELF_REVIEW_NOT_ALLOWED');
  const selfPayment = await hodPage.evaluate(async paymentId => {
    const response = await fetch('/api/finance/payments');
    const payload = await response.json();
    return payload.payments.find(payment => payment.id === paymentId);
  }, hodSelfPaymentId);
  assert.equal(selfPayment.status, 'pending', 'Blocked self-review must leave payment pending');
  await hodContext.close();


  // Browser-level forced password rotation: the new hire cannot access modules until changing the temporary password.
  const newHireContext = await browser.newContext();
  const newHirePage = await newHireContext.newPage();
  await newHirePage.goto(apiOrigin);
  await newHirePage.locator('#loginUsername').fill('finance.browser.newhire');
  await newHirePage.locator('#loginPassword').fill(password);
  await newHirePage.locator('#enterBtn').click();
  await newHirePage.locator('#forcedPasswordForm').waitFor();
  assert.equal(await newHirePage.locator('[data-page="finance"]').count(), 0, 'New hire must not see module navigation before password rotation');
  await newHirePage.locator('input[name="currentPassword"]').fill(password);
  await newHirePage.locator('input[name="newPassword"]').fill('Browser-Permanent-Password-2026!');
  await newHirePage.locator('input[name="confirmPassword"]').fill('Browser-Permanent-Password-2026!');
  await newHirePage.locator('#forcedPasswordForm button[type="submit"]').click();
  await newHirePage.locator('#forcedPasswordForm').waitFor({ state: 'detached' });
  await newHirePage.locator('#rolePill').filter({ hasText: 'STAFF' }).waitFor();
  const newHireMe = await newHirePage.evaluate(async () => {
    const response = await fetch('/api/auth/me');
    return response.json();
  });
  assert.equal(newHireMe.user.mustChangePassword, false, 'Successful browser password rotation must clear the forced-change flag');
  await newHirePage.locator('[data-page="finance"]').click();
  await newHirePage.locator('#financeResultCount').waitFor();
  await newHirePage.waitForLoadState('networkidle');
  await newHirePage.unrouteAll({ behavior: 'wait' });
  await newHireContext.close();

  const studentAdminPage = await browser.newPage();
  await studentAdminPage.goto(apiOrigin);
  await studentAdminPage.locator('#loginUsername').fill('system.admin.browser');
  await studentAdminPage.locator('#loginPassword').fill(password);
  await studentAdminPage.locator('#enterBtn').click();
  await studentAdminPage.locator('#rolePill').filter({ hasText: 'ADMIN' }).waitFor();
  await studentAdminPage.locator('[data-page="students"]').click();
  await studentAdminPage.locator('#studentSearch').fill('BROWSER-STUDENT-001');
  await studentAdminPage.locator('#studentRows').getByText('BROWSER-STUDENT-001').waitFor();
  await studentAdminPage.locator('[data-student="'+studentId+'"]').click();
  await studentAdminPage.locator('#studentPortalAccountBtn').click();
  await studentAdminPage.locator('#modalRoot code').nth(1).waitFor();
  const portalUsername = await studentAdminPage.locator('#modalRoot code').nth(0).innerText();
  const portalTemporaryPassword = await studentAdminPage.locator('#modalRoot code').nth(1).innerText();
  assert.ok(portalUsername.startsWith('NEM-'), 'Student portal username must be the permanent NEMAHAI Student ID');
  assert.ok(portalTemporaryPassword.length >= 14, 'A strong one-time temporary password must be generated');
  await studentAdminPage.locator('#closePortalCredentials').click();

  const studentPage = await browser.newPage();
  await studentPage.goto(apiOrigin);
  await studentPage.locator('#loginUsername').fill(portalUsername);
  await studentPage.locator('#loginPassword').fill(portalTemporaryPassword);
  await studentPage.locator('#enterBtn').click();
  await studentPage.locator('#forcedPasswordForm').waitFor();
  await studentPage.locator('input[name="currentPassword"]').fill(portalTemporaryPassword);
  await studentPage.locator('input[name="newPassword"]').fill('Browser-Student-Portal-Password-2026!');
  await studentPage.locator('input[name="confirmPassword"]').fill('Browser-Student-Portal-Password-2026!');
  await studentPage.locator('#forcedPasswordForm button[type="submit"]').click();
  await studentPage.locator('#forcedPasswordForm').waitFor({ state: 'detached' });
  await studentPage.locator('#studentPortalProfile').getByText(portalUsername).waitFor();
  await studentPage.locator('#studentPortalSemesters').getByText('No semester registrations are linked to your Student ID yet.').waitFor();
  await studentPage.locator('#studentPortalTranscript').getByText('No published results are available yet.').waitFor();
  await studentPage.locator('#studentPortalCertificates').getByText('No document requests yet.').waitFor();
  const studentPortalMe = await studentPage.evaluate(async () => {
    const response = await fetch('/api/auth/me');
    return response.json();
  });
  assert.ok(studentPortalMe.user.roleCodes.includes('student'), 'Student login must be isolated to the Student role');
  assert.equal(studentPortalMe.user.studentId, studentId, 'Student session must be linked to its own Student Registry record');
  await studentPage.close();
  await adminPage.close();

  console.log('Finance browser tests: PASS');
  console.log('Covered: server login, Finance workspace, payment submission, case-insensitive search, payment-date range filter, payment-method filter, verified-only revenue report, separate pending/rejected values, method breakdown, pending status filter, complete 52-row CSV export across pagination, load-more pagination, HOD verification, verified status filter, staff review denial and HOD self-review denial, forced password-change screen and post-rotation module access.');
} finally {
  if (browser) await browser.close();
  if (apiProcess && apiProcess.exitCode === null) {
    apiProcess.kill('SIGTERM');
    await Promise.race([new Promise(resolve => apiProcess.once('exit', resolve)), delay(3000)]);
    if (apiProcess.exitCode === null) apiProcess.kill('SIGKILL');
  }
  await pool.end();
}
