import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

export const financeRouter = Router();

// NUMERIC(14,2) values stay as decimal strings throughout aggregation.
function addMoney(left: string, right: string): string {
  const toCents = (value: string): bigint => {
    const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(value);
    if (!match) throw new Error('Invalid TZS decimal amount');
    return BigInt(match[1]) * 100n + BigInt((match[2] ?? '').padEnd(2, '0'));
  };
  const cents = toCents(left) + toCents(right);
  return String(cents / 100n) + '.' + String(cents % 100n).padStart(2, '0');
}

const paymentSchema = z.object({
  studentId: z.string().uuid(),
  payerName: z.string().trim().min(2).max(180),
  amount: z.number().finite().positive().max(999999999999)
    .refine((value) => /^\d+(?:\.\d{1,2})?$/.test(String(value)), 'Amount must have no more than two decimal places'),
  paymentMethod: z.enum(['bank', 'mobile_money', 'cash', 'other']),
  paymentReference: z.string().trim().max(120).optional().nullable(),
  paymentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value),
  evidenceUrl: z.string().url().max(2000).refine((value) => value.startsWith('https://')).optional().nullable(),
  notes: z.string().trim().max(500).optional().nullable()
});

const reviewSchema = z.object({
  decision: z.enum(['verified', 'rejected']),
  reviewNote: z.string().trim().max(500).optional().nullable()
});

async function financeDepartmentIds(userId: string, institutionId: string): Promise<string[]> {
  const result = await pool.query(
    `SELECT d.id
     FROM user_departments ud
     JOIN departments d ON d.id = ud.department_id
     WHERE ud.user_id = $1 AND d.institution_id = $2 AND d.is_active = TRUE
       AND (lower(d.code) = 'finance' OR lower(d.name) = 'finance & accounting')`,
    [userId, institutionId]
  );
  return result.rows.map((row: { id: string }) => row.id);
}

async function requireFinanceDepartment(req: any, res: any): Promise<string[] | null> {
  const actor = req.session.user!;
  const ids = await financeDepartmentIds(actor.id, actor.institutionId);
  if (!ids.length) {
    res.status(403).json({ error: 'FINANCE_DEPARTMENT_ASSIGNMENT_REQUIRED' });
    return null;
  }
  return ids;
}

const paymentSelect = `
  SELECT p.id, p.student_id, p.student_reference, p.student_name, p.payer_name, p.amount::text AS amount,
         p.currency, p.payment_method, p.payment_reference, p.payment_date,
         p.evidence_url, p.notes, p.status, p.review_note, p.created_at,
         p.reviewed_at, submitter.full_name AS submitted_by_name,
         reviewer.full_name AS reviewed_by_name
  FROM finance_payments p
  JOIN users submitter ON submitter.id = p.submitted_by AND submitter.institution_id = p.institution_id
  LEFT JOIN users reviewer ON reviewer.id = p.reviewed_by AND reviewer.institution_id = p.institution_id
`;

financeRouter.get('/students', requireAuth, requirePermission('finance.payments.create'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const departmentIds = await requireFinanceDepartment(req, res);
    if (!departmentIds) return;
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const result = await pool.query(
      `SELECT s.id, s.nemahai_student_id, s.nactvet_number, s.registration_number, s.first_name, s.middle_name, s.last_name,
              p.campus_name, p.programme_name, p.cohort_year
       FROM student_records s
       LEFT JOIN student_placements p
         ON p.student_id = s.id AND p.institution_id = s.institution_id
        AND p.effective_to IS NULL
       WHERE s.institution_id = $1
         AND s.student_status <> 'withdrawn'
         AND ($2::text = '' OR s.registration_number ILIKE '%' || $2 || '%'
              OR s.nemahai_student_id ILIKE '%' || $2 || '%'
              OR COALESCE(s.nactvet_number,'') ILIKE '%' || $2 || '%'
              OR s.first_name ILIKE '%' || $2 || '%'
              OR COALESCE(s.middle_name, '') ILIKE '%' || $2 || '%'
              OR s.last_name ILIKE '%' || $2 || '%')
       ORDER BY s.registration_number
       LIMIT 30`,
      [actor.institutionId, query]
    );
    res.json({ students: result.rows.map((row) => ({
      id: row.id,
      studentId: row.nemahai_student_id,
      nactvetNumber: row.nactvet_number,
      registrationNumber: row.registration_number,
      fullName: [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(' '),
      campusName: row.campus_name,
      programmeName: row.programme_name,
      cohortYear: row.cohort_year === null ? null : Number(row.cohort_year)
    })) });
  } catch (error) { next(error); }
});

financeRouter.get('/summary', requireAuth, requirePermission('finance.payments.read'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const departmentIds = await requireFinanceDepartment(req, res);
    if (!departmentIds) return;
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined;
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined;
    const paymentMethod = typeof req.query.method === 'string' ? req.query.method : undefined;
    const validDate = (value: string | undefined) => value === undefined ||
      (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) &&
       new Date(value).toISOString().slice(0, 10) === value);
    if (!validDate(dateFrom) || !validDate(dateTo) || (dateFrom && dateTo && dateFrom > dateTo)) {
      return res.status(400).json({ error: 'INVALID_PAYMENT_DATE_RANGE' });
    }
    if (paymentMethod && !['bank', 'mobile_money', 'cash', 'other'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'INVALID_PAYMENT_METHOD_FILTER' });
    }
    const result = await pool.query(
      `SELECT p.payment_method, p.status, COUNT(*)::int AS record_count,
              COALESCE(SUM(p.amount), 0)::text AS amount
       FROM finance_payments p
       WHERE p.institution_id = $1 AND p.department_id = ANY($2::uuid[])
         AND ($3::date IS NULL OR p.payment_date >= $3::date)
         AND ($4::date IS NULL OR p.payment_date <= $4::date)
         AND ($5::text IS NULL OR p.payment_method = $5)
       GROUP BY p.payment_method, p.status
       ORDER BY p.payment_method, p.status`,
      [actor.institutionId, departmentIds, dateFrom ?? null, dateTo ?? null, paymentMethod ?? null]
    );
    const totals = {
      recordCount: 0, verifiedCount: 0, pendingCount: 0, rejectedCount: 0,
      totalSubmittedAmount: '0', verifiedAmount: '0', pendingAmount: '0', rejectedAmount: '0'
    };
    const methods = new Map<string, { paymentMethod: string; recordCount: number; verifiedCount: number; pendingCount: number; rejectedCount: number; totalSubmittedAmount: string; verifiedAmount: string; pendingAmount: string; rejectedAmount: string }>();
    for (const row of result.rows) {
      const count = Number(row.record_count);
      const amount = String(row.amount);
      totals.recordCount += count;
      totals.totalSubmittedAmount = addMoney(totals.totalSubmittedAmount, amount);
      if (row.status === 'verified') {
        totals.verifiedCount += count;
        totals.verifiedAmount = addMoney(totals.verifiedAmount, amount);
      } else if (row.status === 'pending') {
        totals.pendingCount += count;
        totals.pendingAmount = addMoney(totals.pendingAmount, amount);
      } else if (row.status === 'rejected') {
        totals.rejectedCount += count;
        totals.rejectedAmount = addMoney(totals.rejectedAmount, amount);
      }
      let method = methods.get(row.payment_method);
      if (!method) {
        method = { paymentMethod: row.payment_method, recordCount: 0, verifiedCount: 0, pendingCount: 0, rejectedCount: 0, totalSubmittedAmount: '0.00', verifiedAmount: '0.00', pendingAmount: '0.00', rejectedAmount: '0.00' };
        methods.set(row.payment_method, method);
      }
      method.recordCount += count;
      method.totalSubmittedAmount = addMoney(method.totalSubmittedAmount, amount);
      if (row.status === 'verified') { method.verifiedCount += count; method.verifiedAmount = addMoney(method.verifiedAmount, amount); }
      else if (row.status === 'pending') { method.pendingCount += count; method.pendingAmount = addMoney(method.pendingAmount, amount); }
      else if (row.status === 'rejected') { method.rejectedCount += count; method.rejectedAmount = addMoney(method.rejectedAmount, amount); }
    }
    const monthlyResult = await pool.query(
      `SELECT to_char(date_trunc('month', p.payment_date), 'YYYY-MM') AS month,
              COUNT(*)::int AS record_count,
              COUNT(*) FILTER (WHERE p.status = 'verified')::int AS verified_count,
              COUNT(*) FILTER (WHERE p.status = 'pending')::int AS pending_count,
              COUNT(*) FILTER (WHERE p.status = 'rejected')::int AS rejected_count,
              COALESCE(SUM(p.amount), 0)::text AS total_submitted_amount,
              COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'verified'), 0)::text AS verified_amount,
              COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'pending'), 0)::text AS pending_amount,
              COALESCE(SUM(p.amount) FILTER (WHERE p.status = 'rejected'), 0)::text AS rejected_amount
       FROM finance_payments p
       WHERE p.institution_id = $1 AND p.department_id = ANY($2::uuid[])
         AND ($3::date IS NULL OR p.payment_date >= $3::date)
         AND ($4::date IS NULL OR p.payment_date <= $4::date)
         AND ($5::text IS NULL OR p.payment_method = $5)
       GROUP BY date_trunc('month', p.payment_date)
       ORDER BY date_trunc('month', p.payment_date) ASC`,
      [actor.institutionId, departmentIds, dateFrom ?? null, dateTo ?? null, paymentMethod ?? null]
    );
    const monthly = monthlyResult.rows.map((row) => ({
      month: row.month,
      recordCount: row.record_count,
      verifiedCount: row.verified_count,
      pendingCount: row.pending_count,
      rejectedCount: row.rejected_count,
      totalSubmittedAmount: row.total_submitted_amount,
      verifiedAmount: row.verified_amount,
      pendingAmount: row.pending_amount,
      rejectedAmount: row.rejected_amount
    }));
    res.json({ currency: 'TZS', filters: { dateFrom: dateFrom ?? null, dateTo: dateTo ?? null, method: paymentMethod ?? null }, totals, byMethod: Array.from(methods.values()), monthly });
  } catch (error) { next(error); }
});

financeRouter.get('/payments', requireAuth, requirePermission('finance.payments.read'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const departmentIds = await requireFinanceDepartment(req, res);
    if (!departmentIds) return;
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    if (status && !['pending', 'verified', 'rejected'].includes(status)) {
      return res.status(400).json({ error: 'INVALID_PAYMENT_STATUS_FILTER' });
    }
    const search = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 120) : '';
    const dateFrom = typeof req.query.dateFrom === 'string' ? req.query.dateFrom : undefined;
    const dateTo = typeof req.query.dateTo === 'string' ? req.query.dateTo : undefined;
    const paymentMethod = typeof req.query.method === 'string' ? req.query.method : undefined;
    if (paymentMethod && !['bank', 'mobile_money', 'cash', 'other'].includes(paymentMethod)) {
      return res.status(400).json({ error: 'INVALID_PAYMENT_METHOD_FILTER' });
    }
    const validDate = (value: string | undefined) => value === undefined || (/^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value);
    if (!validDate(dateFrom) || !validDate(dateTo) || (dateFrom && dateTo && dateFrom > dateTo)) {
      return res.status(400).json({ error: 'INVALID_PAYMENT_DATE_RANGE' });
    }
    const parsedLimit = req.query.limit === undefined ? 50 : Number(req.query.limit);
    const parsedOffset = req.query.offset === undefined ? 0 : Number(req.query.offset);
    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100 ||
        !Number.isInteger(parsedOffset) || parsedOffset < 0 || parsedOffset > 10000000) {
      return res.status(400).json({ error: 'INVALID_PAGINATION' });
    }
    const params = [actor.institutionId, departmentIds, status ?? null, search ? `%${search}%` : null, dateFrom ?? null, dateTo ?? null, paymentMethod ?? null];
    const where = `
       WHERE p.institution_id = $1 AND p.department_id = ANY($2::uuid[])
         AND ($3::text IS NULL OR p.status = $3)
         AND ($4::text IS NULL OR p.student_reference ILIKE $4 OR p.student_name ILIKE $4
              OR COALESCE(p.payment_reference, '') ILIKE $4 OR p.id::text ILIKE $4
              OR submitter.full_name ILIKE $4)
         AND ($5::date IS NULL OR p.payment_date >= $5::date)
         AND ($6::date IS NULL OR p.payment_date <= $6::date)
         AND ($7::text IS NULL OR p.payment_method = $7)`;
    const [result, count, stats] = await Promise.all([
      pool.query(paymentSelect + where + ` ORDER BY p.created_at DESC, p.id DESC LIMIT $8 OFFSET $9`,
        [...params, parsedLimit, parsedOffset]),
      pool.query(`SELECT COUNT(*)::int AS total
        FROM finance_payments p JOIN users submitter ON submitter.id = p.submitted_by AND submitter.institution_id = p.institution_id` + where, params),
      pool.query(`SELECT COUNT(*)::int AS total,
          COUNT(*) FILTER (WHERE p.status = 'pending')::int AS pending,
          COUNT(*) FILTER (WHERE p.status = 'verified')::int AS verified,
          COUNT(*) FILTER (WHERE p.status = 'rejected')::int AS rejected
        FROM finance_payments p
        WHERE p.institution_id = $1 AND p.department_id = ANY($2::uuid[])`,
        [actor.institutionId, departmentIds])
    ]);
    const total = count.rows[0].total;
    res.json({
      payments: result.rows,
      total,
      limit: parsedLimit,
      offset: parsedOffset,
      hasMore: parsedOffset + result.rows.length < total,
      stats: stats.rows[0]
    });
  } catch (error) { next(error); }
});

financeRouter.post('/payments', requireAuth, requirePermission('finance.payments.create'), async (req, res, next) => {
  const parsed = paymentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PAYMENT_INPUT' });
  if (['bank', 'mobile_money'].includes(parsed.data.paymentMethod) && !parsed.data.paymentReference?.trim()) {
    return res.status(400).json({ error: 'PAYMENT_REFERENCE_REQUIRED' });
  }
  const actor = req.session.user!;
  let client: import('pg').PoolClient | undefined;
  try {
    client = await pool.connect();
    const departmentIds = await financeDepartmentIds(actor.id, actor.institutionId);
    if (!departmentIds.length) return res.status(403).json({ error: 'FINANCE_DEPARTMENT_ASSIGNMENT_REQUIRED' });
    await client.query('BEGIN');
    const studentResult = await client.query(
      `SELECT registration_number, first_name, middle_name, last_name
       FROM student_records
       WHERE id = $1 AND institution_id = $2 AND student_status <> 'withdrawn'`,
      [parsed.data.studentId, actor.institutionId]
    );
    if (!studentResult.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
    }
    const student = studentResult.rows[0];
    const studentName = [student.first_name, student.middle_name, student.last_name].filter(Boolean).join(' ');
    const created = await client.query(
      `INSERT INTO finance_payments
       (institution_id, department_id, student_id, student_reference, student_name, payer_name, amount, currency, payment_method,
        payment_reference, payment_date, evidence_url, notes, submitted_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,'TZS',$8,$9,$10,$11,$12,$13)
       RETURNING id, student_id, student_reference, student_name, payer_name, amount::text AS amount, currency,
                 payment_method, payment_reference, payment_date, evidence_url, notes, status, created_at`,
      [actor.institutionId, departmentIds[0], parsed.data.studentId, student.registration_number, studentName,
       parsed.data.payerName, parsed.data.amount, parsed.data.paymentMethod, parsed.data.paymentReference?.trim() || null,
       parsed.data.paymentDate, parsed.data.evidenceUrl || null, parsed.data.notes || null, actor.id]
    );
    const payment = created.rows[0];
    await client.query(
      `INSERT INTO finance_payment_events (institution_id, payment_id, actor_user_id, event_type, details)
       VALUES ($1,$2,$3,'submitted',$4::jsonb)`,
      [actor.institutionId, payment.id, actor.id, JSON.stringify({ status: 'pending', payerName: payment.payer_name })]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.payment.submitted','finance_payment',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, payment.id, JSON.stringify({ studentReference: payment.student_reference, payerName: payment.payer_name, amount: payment.amount, currency: 'TZS' })]
    );
    await client.query('COMMIT');
    res.status(201).json({ payment });
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => undefined);
    if ((error as { code?: string })?.code === '23505') return res.status(409).json({ error: 'DUPLICATE_PAYMENT_REFERENCE' });
    next(error);
  } finally { client?.release(); }
});


financeRouter.get('/payments/:paymentId/events', requireAuth, requirePermission('finance.payments.read'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const departmentIds = await requireFinanceDepartment(req, res);
    if (!departmentIds) return;
    const payment = await pool.query(
      `SELECT id FROM finance_payments
       WHERE id = $1 AND institution_id = $2 AND department_id = ANY($3::uuid[])`,
      [req.params.paymentId, actor.institutionId, departmentIds]
    );
    if (!payment.rowCount) return res.status(404).json({ error: 'PAYMENT_NOT_FOUND' });
    const events = await pool.query(
      `SELECT e.id, e.event_type, e.details, e.created_at, u.full_name AS actor_name
       FROM finance_payment_events e
       LEFT JOIN users u ON u.id = e.actor_user_id
       WHERE e.institution_id = $1 AND e.payment_id = $2
       ORDER BY e.created_at ASC`,
      [actor.institutionId, req.params.paymentId]
    );
    res.json({ events: events.rows });
  } catch (error) { next(error); }
});

financeRouter.post('/payments/:paymentId/review', requireAuth, requirePermission('finance.payments.review'), async (req, res, next) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success || (parsed.data.decision === 'rejected' && !parsed.data.reviewNote?.trim())) return res.status(400).json({ error: 'INVALID_REVIEW_INPUT' });
  const actor = req.session.user!;
  if (!actor.roleCodes.includes('hod')) return res.status(403).json({ error: 'FINANCE_HOD_REQUIRED' });
  let client: import('pg').PoolClient | undefined;
  try {
    client = await pool.connect();
    const departmentIds = await financeDepartmentIds(actor.id, actor.institutionId);
    if (!departmentIds.length) return res.status(403).json({ error: 'FINANCE_DEPARTMENT_ASSIGNMENT_REQUIRED' });
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT id, status, submitted_by, student_reference, amount::text AS amount
       FROM finance_payments
       WHERE id = $1 AND institution_id = $2 AND department_id = ANY($3::uuid[])
       FOR UPDATE`,
      [req.params.paymentId, actor.institutionId, departmentIds]
    );
    if (!found.rowCount || found.rows[0].status !== 'pending') {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'PENDING_PAYMENT_NOT_FOUND' });
    }
    const payment = found.rows[0];
    if (payment.submitted_by === actor.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'SELF_REVIEW_NOT_ALLOWED' });
    }
    await client.query(
      `UPDATE finance_payments
       SET status = $1, reviewed_by = $2, reviewed_at = NOW(), review_note = $3
       WHERE id = $4`,
      [parsed.data.decision, actor.id, parsed.data.reviewNote || null, payment.id]
    );
    await client.query(
      `INSERT INTO finance_payment_events (institution_id, payment_id, actor_user_id, event_type, details)
       VALUES ($1,$2,$3,$4,$5::jsonb)`,
      [actor.institutionId, payment.id, actor.id, parsed.data.decision,
       JSON.stringify({ previousStatus: 'pending', status: parsed.data.decision, note: parsed.data.reviewNote || null })]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,$3,'finance_payment',$4,$5::jsonb)`,
      [actor.institutionId, actor.id, 'finance.payment.' + parsed.data.decision, payment.id,
       JSON.stringify({ studentReference: payment.student_reference, amount: payment.amount, note: parsed.data.reviewNote || null })]
    );
    await client.query('COMMIT');
    res.json({ status: parsed.data.decision, paymentId: payment.id });
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => undefined);
    next(error);
  } finally { client?.release(); }
});
