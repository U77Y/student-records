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
  if (['TUITION','SCHOOL_FEE','SCHOOLFEE','SCHOOL FEE'].includes(parsed.data.feeCode)) {
    return res.status(409).json({ error: 'PROGRAMME_FEE_PLAN_REQUIRED_FOR_TUITION_AND_SCHOOL_FEE' });
  }
  if (!await requireFinanceDepartment(req, res)) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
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
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.fee_schedule.created','fee_schedule',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, schedule.id, JSON.stringify({
        programmeName: schedule.programme_name, cohortYear: schedule.cohort_year,
        academicYear: schedule.academic_year, feeCode: schedule.fee_code, amount: schedule.amount
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({ schedule: {
      id: schedule.id, programmeName: schedule.programme_name, cohortYear: Number(schedule.cohort_year),
      academicYear: schedule.academic_year, feeCode: schedule.fee_code, feeName: schedule.fee_name,
      amount: schedule.amount, dueDate: schedule.due_date, status: schedule.status, createdAt: schedule.created_at
    } });
  } catch (error: any) {
    await client.query('ROLLBACK').catch(() => undefined);
    if (error.code === '23505' && error.constraint === 'fee_schedules_identity_unique') {
      return res.status(409).json({ error: 'FEE_SCHEDULE_ALREADY_EXISTS' });
    }
    next(error);
  } finally { client.release(); }
});
financeFeesRouter.post('/assessments', requireAuth, requirePermission('finance.fees.manage'), async (req, res, next) => {
  const parsed = assessmentSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_FEE_ASSESSMENT_INPUT' });
  const actor = req.session.user!;
  if (!await requireFinanceDepartment(req, res)) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const eligible = await client.query(
      `SELECT s.id, fs.id AS fee_schedule_id, fs.amount::text AS amount,
              fs.due_date, fs.programme_name, fs.cohort_year,
              p.programme_name AS student_programme, p.cohort_year AS student_cohort
       FROM student_records s
       JOIN student_placements p ON p.student_id = s.id
         AND p.institution_id = s.institution_id AND p.effective_to IS NULL
       JOIN fee_schedules fs ON fs.id = $2 AND fs.institution_id = s.institution_id
         AND fs.status = 'active'
       WHERE s.id = $1 AND s.institution_id = $3
         AND s.student_status IN ('enrolled', 'deferred')
       FOR UPDATE OF s`,
      [parsed.data.studentId, parsed.data.feeScheduleId, actor.institutionId]
    );
    if (!eligible.rowCount) {
      const student = await client.query(
        'SELECT 1 FROM student_records WHERE id = $1 AND institution_id = $2',
        [parsed.data.studentId, actor.institutionId]
      );
      await client.query('ROLLBACK');
      if (!student.rowCount) return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
      return res.status(404).json({ error: 'ACTIVE_FEE_SCHEDULE_NOT_FOUND' });
    }
    const row = eligible.rows[0];
    if (row.student_programme !== row.programme_name || Number(row.student_cohort) !== Number(row.cohort_year)) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'STUDENT_DOES_NOT_MATCH_FEE_SCHEDULE' });
    }
    const result = await client.query(
      `INSERT INTO student_fee_assessments
         (institution_id, student_id, fee_schedule_id, amount_due, due_date, created_by)
       VALUES ($1,$2,$3,$4,$5,$6)
       RETURNING id, student_id, fee_schedule_id, amount_due::text AS amount_due, due_date, created_at`,
      [actor.institutionId, parsed.data.studentId, parsed.data.feeScheduleId,
       row.amount, row.due_date, actor.id]
    );
    const assessment = result.rows[0];
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.fee_assessment.created','student_fee_assessment',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, assessment.id, JSON.stringify({
        studentId: assessment.student_id, feeScheduleId: assessment.fee_schedule_id, amountDue: assessment.amount_due
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({ assessment: {
      id: assessment.id, studentId: assessment.student_id, feeScheduleId: assessment.fee_schedule_id,
      amountDue: assessment.amount_due, dueDate: assessment.due_date, createdAt: assessment.created_at
    } });
  } catch (error: any) {
    await client.query('ROLLBACK').catch(() => undefined);
    if (error.code === '23505' && error.constraint === 'student_fee_assessments_student_schedule_unique') {
      return res.status(409).json({ error: 'FEE_SCHEDULE_ALREADY_ASSESSED' });
    }
    next(error);
  } finally { client.release(); }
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
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const student = await client.query(
      'SELECT 1 FROM student_records WHERE id = $1 AND institution_id = $2 FOR UPDATE',
      [parsed.data.studentId, actor.institutionId]
    );
    if (!student.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
    }
    const result = await client.query(
      `INSERT INTO student_fee_adjustments
         (institution_id, student_id, adjustment_type, amount, reason, reference, created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id, student_id, adjustment_type, amount::text AS amount, reason, reference, created_at`,
      [actor.institutionId, parsed.data.studentId, parsed.data.adjustmentType,
       parsed.data.amount, parsed.data.reason, parsed.data.reference || null, actor.id]
    );
    const adjustment = result.rows[0];
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'finance.fee_adjustment.created','student_fee_adjustment',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, adjustment.id, JSON.stringify({
        studentId: adjustment.student_id, adjustmentType: adjustment.adjustment_type,
        amount: adjustment.amount, reason: adjustment.reason
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({ adjustment: {
      id: adjustment.id, studentId: adjustment.student_id, adjustmentType: adjustment.adjustment_type,
      amount: adjustment.amount, reason: adjustment.reason, reference: adjustment.reference,
      createdAt: adjustment.created_at
    } });
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    next(error);
  } finally { client.release(); }
});
const programmePlanSchema = z.object({
  programmeName: z.string().trim().min(2).max(180),
  cohortYear: z.number().int().min(2000).max(2200),
  academicYear: z.string().regex(/^\d{4}\/\d{4}$/),
  totalTuition: z.number().finite().positive().max(999999999999)
    .refine(value => /^\d+(?:\.\d{1,2})?$/.test(String(value))),
  schoolFeePerSemester: z.number().finite().positive().max(999999999999)
    .refine(value => /^\d+(?:\.\d{1,2})?$/.test(String(value)))
}).strict();

financeFeesRouter.get('/programme-plans', requireAuth, requirePermission('finance.fees.read'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    if (!await requireFinanceDepartment(req, res)) return;
    const result = await pool.query(
      `SELECT id,programme_name,cohort_year,academic_year,total_tuition::text,
              school_fee_per_semester::text,status,created_at
       FROM fee_programme_plans WHERE institution_id=$1
       ORDER BY academic_year DESC,programme_name,cohort_year LIMIT 200`,
      [actor.institutionId]
    );
    res.json({ plans: result.rows.map(row => ({
      id: row.id, programmeName: row.programme_name, cohortYear: Number(row.cohort_year),
      academicYear: row.academic_year, totalTuition: row.total_tuition,
      schoolFeePerSemester: row.school_fee_per_semester, status: row.status, createdAt: row.created_at,
      instalments: [{ semester: 1, percentage: 50 }, { semester: 2, percentage: 30 }, { semester: 3, percentage: 20 }]
    })) });
  } catch (error) { next(error); }
});

financeFeesRouter.post('/programme-plans', requireAuth, requirePermission('finance.fees.manage'), async (req, res, next) => {
  const parsed = programmePlanSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PROGRAMME_FEE_PLAN' });
  const actor = req.session.user!;
  if (!await requireFinanceDepartment(req, res)) return;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      `INSERT INTO fee_programme_plans
       (institution_id,programme_name,cohort_year,academic_year,total_tuition,school_fee_per_semester,created_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7)
       RETURNING id,programme_name,cohort_year,academic_year,total_tuition::text,
                 school_fee_per_semester::text,status,created_at`,
      [actor.institutionId,parsed.data.programmeName,parsed.data.cohortYear,parsed.data.academicYear,
       parsed.data.totalTuition,parsed.data.schoolFeePerSemester,actor.id]
    );
    const plan = result.rows[0];
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'finance.programme_fee_plan.created','fee_programme_plan',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,plan.id,JSON.stringify({
        programmeName:plan.programme_name,cohortYear:plan.cohort_year,academicYear:plan.academic_year,
        totalTuition:plan.total_tuition,schoolFeePerSemester:plan.school_fee_per_semester,
        instalmentPercentages:[50,30,20]
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({ plan: {
      id:plan.id,programmeName:plan.programme_name,cohortYear:Number(plan.cohort_year),
      academicYear:plan.academic_year,totalTuition:plan.total_tuition,
      schoolFeePerSemester:plan.school_fee_per_semester,status:plan.status,createdAt:plan.created_at
    }});
  } catch(error:any) {
    await client.query('ROLLBACK').catch(() => undefined);
    if(error.code==='23505'&&error.constraint==='fee_programme_plans_identity_unique')
      return res.status(409).json({error:'PROGRAMME_FEE_PLAN_ALREADY_EXISTS'});
    next(error);
  } finally { client.release(); }
});
financeFeesRouter.patch('/programme-plans/:id', requireAuth, requirePermission('finance.fees.manage'), async (req, res, next) => {
  const id=z.string().uuid().safeParse(req.params.id), parsed=programmePlanSchema.pick({
    totalTuition:true,schoolFeePerSemester:true
  }).strict().safeParse(req.body);
  if(!id.success||!parsed.success)return res.status(400).json({error:'INVALID_PROGRAMME_FEE_PLAN'});
  const actor=req.session.user!;
  if(!await requireFinanceDepartment(req,res))return;
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const before=await client.query(
      'SELECT id,total_tuition::text,school_fee_per_semester::text FROM fee_programme_plans WHERE id=$1 AND institution_id=$2 AND status=\'active\' FOR UPDATE',
      [id.data,actor.institutionId]
    );
    if(!before.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'ACTIVE_PROGRAMME_FEE_PLAN_NOT_FOUND'});}
    const updated=await client.query(
      'UPDATE fee_programme_plans SET total_tuition=$3,school_fee_per_semester=$4 WHERE id=$1 AND institution_id=$2 RETURNING id,total_tuition::text,school_fee_per_semester::text',
      [id.data,actor.institutionId,parsed.data.totalTuition,parsed.data.schoolFeePerSemester]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'finance.programme_fee_plan.updated','fee_programme_plan',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,id.data,JSON.stringify({
        previous:{totalTuition:before.rows[0].total_tuition,schoolFeePerSemester:before.rows[0].school_fee_per_semester},
        next:{totalTuition:updated.rows[0].total_tuition,schoolFeePerSemester:updated.rows[0].school_fee_per_semester},
        existingSemesterAccountsUnaffected:true
      })]
    );
    await client.query('COMMIT');
    res.json({plan:updated.rows[0]});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

const overrideSchema=z.object({
  studentId:z.string().uuid(),academicYear:z.string().regex(/^\d{4}\/\d{4}$/),
  semesterNumber:z.number().int().min(1).max(3),
  overrideScope:z.enum(['exam_number','exam_eligibility']),
  reason:z.string().trim().min(10).max(500)
}).strict();

financeFeesRouter.post('/overrides', requireAuth, requirePermission('finance.fees.override'), async (req,res,next)=>{
  const parsed=overrideSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_FINANCE_OVERRIDE'});
  const actor=req.session.user!;
  if(!actor.roleCodes.includes('hod')&&!actor.roleCodes.includes('admin')&&!actor.roleCodes.includes('owner'))
    return res.status(403).json({error:'FINANCE_HOD_REQUIRED'});
  if(!await requireFinanceDepartment(req,res))return;
  const client=await pool.connect();
  try{
    await client.query('BEGIN');
    const enrollment=await client.query(
      `SELECT 1 FROM academic_semester_enrollments
       WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4
       FOR UPDATE`,
      [actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber]
    );
    if(!enrollment.rowCount){
      await client.query('ROLLBACK');
      return res.status(404).json({error:'SEMESTER_ENROLLMENT_NOT_FOUND'});
    }
    const created=await client.query(
      `INSERT INTO finance_fee_overrides
       (institution_id,student_id,academic_year,semester_number,override_scope,reason,approved_by)
       VALUES($1,$2,$3,$4,$5,$6,$7)
       RETURNING id,student_id,academic_year,semester_number,override_scope,reason,approved_at`,
      [actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber,
       parsed.data.overrideScope,parsed.data.reason,actor.id]
    );
    const override=created.rows[0];
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'finance.exam_fee_override.approved','finance_fee_override',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,override.id,JSON.stringify({
        studentId:override.student_id,academicYear:override.academic_year,
        semesterNumber:override.semester_number,scope:override.override_scope,reason:override.reason
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({override});
  }catch(error){
    await client.query('ROLLBACK').catch(()=>undefined);
    next(error);
  }finally{client.release();}
});
