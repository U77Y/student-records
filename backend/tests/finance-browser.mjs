import assert from 'node:assert/strict';
import { createServer } from 'node:http';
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
const webPort = Number(process.env.TEST_WEB_PORT || 5500);
const apiOrigin = `http://127.0.0.1:${apiPort}`;
const webOrigin = `http://127.0.0.1:${webPort}`;
const password = 'Browser-Test-Only-2026!';
const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
let apiProcess;
let webServer;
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
  const grants = await pool.query(
    "SELECT id, code FROM permissions WHERE code IN ('finance.payments.read','finance.payments.create','finance.payments.review','mfa.reset.review_staff')"
  );
  assert.equal(grants.rows.length, 4, 'Finance and MFA recovery permissions must exist after migrations');
  for (const grant of grants.rows) {
    if (grant.code.startsWith('finance.')) {
      await pool.query('INSERT INTO role_permissions (role_id, permission_id) VALUES ($1,$2) ON CONFLICT DO NOTHING', [staffRoleId, grant.id]);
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
  }
  await makeUser('finance.browser.staff', staffRoleId);
  await makeUser('finance.browser.hod', hodRoleId);
  await makeUser('finance.browser.newhire', staffRoleId, true);
  await makeUser('system.admin.browser', adminRoleId);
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
  await seedUsers();
  apiProcess = spawn(process.execPath, ['dist/src/server.js'], {
    cwd: path.join(repoRoot, 'backend'),
    env: {
      ...process.env,
      NODE_ENV: 'test',
      PORT: String(apiPort),
      APP_ORIGIN: webOrigin,
      SESSION_SECRET: 'browser-test-session-secret-at-least-32-characters',
      MFA_ENCRYPTION_KEY: mfaEncryptionKey
    },
    stdio: 'inherit'
  });

  const html = await readFile(path.join(repoRoot, 'index.html'));
  webServer = createServer((_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' });
    res.end(html);
  });
  await new Promise((resolve, reject) => {
    webServer.once('error', reject);
    webServer.listen(webPort, '127.0.0.1', resolve);
  });
  await waitFor(`${apiOrigin}/api/health`);

  browser = await chromium.launch({ headless: true });
  const staffContext = await browser.newContext({ acceptDownloads: true });
  const staffPage = await staffContext.newPage();
  await staffPage.route('**/api/**', async route => {
    const request = route.request();
    const target = apiOrigin + new URL(request.url()).pathname + new URL(request.url()).search;
    const response = await route.fetch({ url: target });
    await route.fulfill({ response });
  });
  await staffPage.goto(webOrigin);
  await staffPage.locator('#loginUsername').fill('finance.browser.staff');
  await staffPage.locator('#loginPassword').fill(password);
  await staffPage.locator('#enterBtn').click();
  await assert.doesNotReject(() => staffPage.locator('#rolePill').filter({ hasText: 'STAFF' }).waitFor());
  await staffPage.locator('[data-page="finance"]').click();
  await staffPage.locator('#financeResultCount').waitFor();

  await staffPage.locator('[data-action="finance-add-payment"]').click();
  await staffPage.locator('input[name="studentReference"]').fill('BROWSER-STUDENT-001');
  await staffPage.locator('input[name="studentName"]').fill('Browser Test Student');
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
  assert.equal(staffReviewAttempt.body.error, 'FINANCE_HOD_REQUIRED');

  const bulkSeed = await staffPage.evaluate(async () => {
    const statuses = [];
    for (let index = 0; index < 51; index++) {
      const response = await fetch('/api/finance/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentReference: 'BROWSER-BULK-' + String(index + 1).padStart(3, '0'),
          studentName: 'Browser Bulk Student ' + (index + 1),
          amount: 50000 + index,
          paymentMethod: 'cash',
          paymentDate: '2026-12-18'
        })
      });
      statuses.push(response.status);
      if (response.status !== 201) break;
    }
    return statuses;
  });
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

  const decimalStatuses = await staffPage.evaluate(async () => {
    const payloads = [
      { studentReference: 'BROWSER-CENTS-001', studentName: 'Browser Cents One', amount: 0.1, paymentMethod: 'other', paymentDate: '2026-12-19' },
      { studentReference: 'BROWSER-CENTS-002', studentName: 'Browser Cents Two', amount: 0.2, paymentMethod: 'other', paymentDate: '2026-12-19' }
    ];
    const statuses = [];
    for (const payload of payloads) {
      const response = await fetch('/api/finance/payments', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      statuses.push(response.status);
    }
    return statuses;
  });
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
  await adminPage.route('**/api/**', async route => {
    const request = route.request();
    const parsed = new URL(request.url());
    const response = await route.fetch({ url: apiOrigin + parsed.pathname + parsed.search });
    await route.fulfill({ response });
  });
  await adminPage.goto(webOrigin);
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
  await hodPage.route('**/api/**', async route => {
    const request = route.request();
    const parsed = new URL(request.url());
    const response = await route.fetch({ url: apiOrigin + parsed.pathname + parsed.search });
    await route.fulfill({ response });
  });
  await hodPage.goto(webOrigin);
  await hodPage.locator('#loginUsername').fill('finance.browser.hod');
  await hodPage.locator('#loginPassword').fill(password);
  await hodPage.locator('#enterBtn').click();
  await hodPage.locator('#rolePill').filter({ hasText: 'HOD' }).waitFor();
  await hodPage.locator('[data-page="finance"]').click();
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
  await hodPage.locator('input[name="studentReference"]').fill('BROWSER-HOD-SELF-001');
  await hodPage.locator('input[name="studentName"]').fill('Browser HOD Self Review');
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
  await newHirePage.route('**/api/**', async route => {
    const request = route.request();
    const parsed = new URL(request.url());
    const response = await route.fetch({ url: apiOrigin + parsed.pathname + parsed.search });
    await route.fulfill({ response });
  });
  await newHirePage.goto(webOrigin);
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

  console.log('Finance browser tests: PASS');
  console.log('Covered: server login, Finance workspace, payment submission, case-insensitive search, payment-date range filter, payment-method filter, verified-only revenue report, separate pending/rejected values, method breakdown, pending status filter, complete 52-row CSV export across pagination, load-more pagination, HOD verification, verified status filter, staff review denial and HOD self-review denial, forced password-change screen and post-rotation module access.');
} finally {
  if (browser) await browser.close();
  if (webServer) await new Promise(resolve => webServer.close(resolve));
  if (apiProcess && apiProcess.exitCode === null) {
    apiProcess.kill('SIGTERM');
    await Promise.race([new Promise(resolve => apiProcess.once('exit', resolve)), delay(3000)]);
    if (apiProcess.exitCode === null) apiProcess.kill('SIGKILL');
  }
  await pool.end();
}
