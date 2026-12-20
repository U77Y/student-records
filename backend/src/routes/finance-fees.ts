import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

export const financeFeesRouter = Router();

async function requireFinanceDepartment(req: any, res: any): Promise<boolean> {
  const actor = req.session.user!;
  const result = await pool.query(
    `SELECT 1
     FROM user_departments ud
     JOIN departments d ON d.id = ud.department_id
     WHERE ud.user_id = $1 AND d.institution_id = $2 AND d.is_active = TRUE
       AND (lower(d.code) = 'finance' OR lower(d.name) = 'finance & accounting')
     LIMIT 1`,
    [actor.id, actor.institutionId]
  );
  if (!result.rowCount) {
    res.status(403).json({ error: 'FINANCE_DEPARTMENT_ASSIGNMENT_REQUIRED' });
    return false;
  }
  return true;
}

const validDate = (value: string) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  !Number.isNaN(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

const scheduleSchema = z.object({
  programmeName: z.string().trim().min(2).max(180),
  cohortYear: z.number().int().min(2000).max(2200),
  academicYear: z.string().regex(/^\d{4}\/\d{4}$/),
  feeCode: z.string().trim().min(2).max(60).transform(value => value.toUpperCase()),
  feeName: z.string().trim().min(2).max(180),
  amount: z.number().finite().positive().max(999999999999)
    .refine(value => /^\d+(?:\.\d{1,2})?$/.test(String(value)), 'Amount must have no more than two decimal places'),
  dueDate: z.string().refine(validDate).optional().nullable()
}).strict();

const assessmentSchema = z.object({
  studentId: z.string().uuid(),
  feeScheduleId: z.string().uuid()
}).strict();

const adjustmentSchema = z.object({
  studentId: z.string().uuid(),
  adjustmentType: z.enum(['debit', 'credit']),
  amount: z.number().finite().positive().max(999999999999)
    .refine(value => /^\d+(?:\.\d{1,2})?$/.test(String(value)), 'Amount must have no more than two decimal places'),
  reason: z.string().trim().min(5).max(500),
  reference: z.string().trim().max(120).optional().nullable()
}).strict();

financeFeesRouter.get('/schedules', requireAuth, requirePermission('finance.fees.read'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    if (!await requireFinanceDepartment(req, res)) return;
    const status = typeof req.query.status === 'string' ? req.query.status : '';
    if (status && !['active', 'archived'].includes(status)) {
      return res.status(400).json({ error: 'INVALID_FEE_SCHEDULE_STATUS' });
    }
    const result = await pool.query(
      `SELECT id, programme_name, cohort_year, academic_year, fee_code, fee_name,
              amount::text AS amount, due_date, status, created_at
       FROM fee_schedules
       WHERE institution_id = $1 AND ($2::text = '' OR status = $2)
       ORDER BY academic_year DESC, programme_name, cohort_year, fee_code
       LIMIT 200`,
      [actor.institutionId, status]
    );
    res.json({ schedules: result.rows.map(row => ({
      id: row.id, programmeName: row.programme_name, cohortYear: Number(row.cohort_year),
      academicYear: row.academic_year, feeCode: row.fee_code, feeName: row.fee_name,
      amount: row.amount, dueDate: row.due_date, status: row.status, createdAt: row.created_at
    })) });
  } catch (error) { next(error); }
});

financeFeesRouter.post('/schedules', requireAuth, requirePermission('finance.fees.manage'), async (req, res, next) => {
  const parsed = scheduleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_FEE_SCHEDULE_INPUT' });
  const actor = req.session.user!;
  if (!await requireFinanceDepartment(req, res)) return;
  try {
    const result = await pool.query(
      `INSERT INTO fee_schedules
         (institution_id, programme_name, cohort_year, academic_year, fee_code,
          fee_name, amount, due_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING id, programme_name, cohort_year, academic_year, fee_code, fee_name,
                 amount::text AS amount, due_date, status, created_at`,
      [actor.institutionId, parsed.data.programmeName, parsed.data.cohortYear,
       parsed.data.academicYear, parsed.data.feeCode, parsed.data.feeName,
       parsed.data.amount, parsed.data.dueDate || null, actor.id]
    );
    const schedule = result.rows[0];
    await pool.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.fee_schedule.created','fee_schedule',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, schedule.id, JSON.stringify({
        programmeName: schedule.programme_name, cohortYear: schedule.cohort_year,
        academicYear: schedule.academic_year, feeCode: schedule.fee_code, amount: schedule.amount
      })]
    );
    res.status(201).json({ schedule: {
      id: schedule.id, programmeName: schedule.programme_name, cohortYear: Number(schedule.cohort_year),
      academicYear: schedule.academic_year, feeCode: schedule.fee_code, feeName: schedule.fee_name,
      amount: schedule.amount, dueDate: schedule.due_date, status: schedule.status, createdAt: schedule.created_at
    } });
  } catch (error: any) {
    if (error.code === '23505' && error.constraint === 'fee_schedules_identity_unique') {
      return res.status(409).json({ error: 'FEE_SCHEDULE_ALREADY_EXISTS' });
    }
    next(error);
  }
});

financeFeesRouter.post('/assessments', requireAuth, requirePermission('finance.fees.manage'), async (req, res, next) => {
  const parsed = assessmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_FEE_ASSESSMENT_INPUT' });
  const actor = req.session.user!;
  if (!await requireFinanceDepartment(req, res)) return;
  try {
    const eligible = await pool.query(
      `SELECT s.id, fs.id AS fee_schedule_id, fs.amount::text AS amount,
              fs.due_date, fs.programme_name, fs.cohort_year,
              p.programme_name AS student_programme, p.cohort_year AS student_cohort
       FROM student_records s
       JOIN student_placements p ON p.student_id = s.id
         AND p.institution_id = s.institution_id AND p.effective_to IS NULL
       JOIN fee_schedules fs ON fs.id = $2 AND fs.institution_id = s.institution_id
         AND fs.status = 'active'
       WHERE s.id = $1 AND s.institution_id = $3
         AND s.student_status IN ('enrolled', 'deferred')`,
      [parsed.data.studentId, parsed.data.feeScheduleId, actor.institutionId]
    );
    if (!eligible.rowCount) {
      const student = await pool.query(
        'SELECT 1 FROM student_records WHERE id = $1 AND institution_id = $2',
        [parsed.data.studentId, actor.institutionId]
      );
      if (!student.rowCount) return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
      return res.status(404).json({ error: 'ACTIVE_FEE_SCHEDULE_NOT_FOUND' });
    }
    const row = eligible.rows[0];
    if (row.student_programme !== row.programme_name || Number(row.student_cohort) !== Number(row.cohort_year)) {
      return res.status(409).json({ error: 'STUDENT_DOES_NOT_MATCH_FEE_SCHEDULE' });
    }
    const result = await pool.query(
      `INSERT INTO student_fee_assessments
         (institution_id, student_id, fee_schedule_id, amount_due, due_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, student_id, fee_schedule_id, amount_due::text AS amount_due, due_date, created_at`,
      [actor.institutionId, parsed.data.studentId, parsed.data.feeScheduleId,
       row.amount, row.due_date, actor.id]
    );
    const assessment = result.rows[0];
    await pool.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.fee_assessment.created','student_fee_assessment',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, assessment.id, JSON.stringify({
        studentId: assessment.student_id, feeScheduleId: assessment.fee_schedule_id, amountDue: assessment.amount_due
      })]
    );
    res.status(201).json({ assessment: {
      id: assessment.id, studentId: assessment.student_id, feeScheduleId: assessment.fee_schedule_id,
      amountDue: assessment.amount_due, dueDate: assessment.due_date, createdAt: assessment.created_at
    } });
  } catch (error: any) {
    if (error.code === '23505' && error.constraint === 'student_fee_assessments_student_schedule_unique') {
      return res.status(409).json({ error: 'FEE_SCHEDULE_ALREADY_ASSESSED' });
    }
    next(error);
  }
});

financeFeesRouter.get('/balances', requireAuth, requirePermission('finance.fees.read'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    if (!await requireFinanceDepartment(req, res)) return;
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const result = await pool.query(
      `SELECT s.id AS student_id, s.registration_number, s.first_name, s.middle_name, s.last_name,
              p.programme_name, p.campus_name, p.cohort_year,
              b.assessed_amount::text, b.verified_paid_amount::text,
              b.debit_adjustments::text, b.credit_adjustments::text, b.balance::text
       FROM student_fee_balances b
       JOIN student_records s ON s.id = b.student_id AND s.institution_id = b.institution_id
       LEFT JOIN student_placements p ON p.student_id = s.id
         AND p.institution_id = s.institution_id AND p.effective_to IS NULL
       WHERE b.institution_id = $1
         AND ($2::text = '' OR s.registration_number ILIKE '%' || $2 || '%'
              OR s.first_name ILIKE '%' || $2 || '%'
              OR s.last_name ILIKE '%' || $2 || '%')
       ORDER BY s.registration_number
       LIMIT 200`,
      [actor.institutionId, query]
    );
    res.json({ balances: result.rows.map(row => ({
      studentId: row.student_id, registrationNumber: row.registration_number,
      fullName: [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(' '),
      programmeName: row.programme_name, campusName: row.campus_name,
      cohortYear: row.cohort_year === null ? null : Number(row.cohort_year),
      assessedAmount: row.assessed_amount, verifiedPaidAmount: row.verified_paid_amount,
      debitAdjustments: row.debit_adjustments, creditAdjustments: row.credit_adjustments,
      balance: row.balance
    })) });
  } catch (error) { next(error); }
});

financeFeesRouter.post('/adjustments', requireAuth, requirePermission('finance.fees.adjust'), async (req, res, next) => {
  const parsed = adjustmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_FEE_ADJUSTMENT_INPUT' });
  const actor = req.session.user!;
  if (!await requireFinanceDepartment(req, res)) return;
  try {
    const student = await pool.query(
      'SELECT 1 FROM student_records WHERE id = $1 AND institution_id = $2',
      [parsed.data.studentId, actor.institutionId]
    );
    if (!student.rowCount) return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
    const result = await pool.query(
      `INSERT INTO student_fee_adjustments
         (institution_id, student_id, adjustment_type, amount, reason, reference, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, student_id, adjustment_type, amount::text AS amount, reason, reference, created_at`,
      [actor.institutionId, parsed.data.studentId, parsed.data.adjustmentType,
       parsed.data.amount, parsed.data.reason, parsed.data.reference || null, actor.id]
    );
    const adjustment = result.rows[0];
    await pool.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.fee_adjustment.created','student_fee_adjustment',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, adjustment.id, JSON.stringify({
        studentId: adjustment.student_id, adjustmentType: adjustment.adjustment_type,
        amount: adjustment.amount, reason: adjustment.reason
      })]
    );
    res.status(201).json({ adjustment: {
      id: adjustment.id, studentId: adjustment.student_id, adjustmentType: adjustment.adjustment_type,
      amount: adjustment.amount, reason: adjustment.reason, reference: adjustment.reference,
      createdAt: adjustment.created_at
    } });
  } catch (error) { next(error); }
});
