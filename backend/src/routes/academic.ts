import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

export const academicRouter = Router();

const yearSchema = z.string().regex(/^\d{4}\/\d{4}$/);
const semesterSchema = z.number().int().min(1).max(3);

export async function semesterFinancialStatus(
  db: { query: (sql: string, values?: unknown[]) => Promise<any> },
  institutionId: string,
  studentId: string,
  academicYear: string,
  semesterNumber: number
) {
  const result = await db.query(
    `WITH current_account AS (
       SELECT e.id AS enrollment_id,e.status AS enrollment_status,e.academic_year,
              e.semester_number,e.year_of_study,e.due_date,
              a.id AS account_id,a.tuition_percentage,a.tuition_due,
              a.school_fee_due,a.total_due
       FROM academic_semester_enrollments e
       JOIN student_semester_accounts a
         ON a.enrollment_id=e.id AND a.institution_id=e.institution_id
       WHERE e.institution_id=$1 AND e.student_id=$2
         AND e.academic_year=$3 AND e.semester_number=$4
     ),
     legacy AS (
       SELECT COALESCE(SUM(amount_due),0)::numeric(14,2) AS amount
       FROM student_fee_assessments WHERE institution_id=$1 AND student_id=$2
     ),
     prior_terms AS (
       SELECT COALESCE(SUM(total_due),0)::numeric(14,2) AS amount
       FROM student_semester_accounts
       WHERE institution_id=$1 AND student_id=$2
         AND (academic_year < $3 OR (academic_year=$3 AND semester_number < $4))
     ),
     current_terms AS (
       SELECT COALESCE(SUM(total_due),0)::numeric(14,2) AS amount
       FROM student_semester_accounts
       WHERE institution_id=$1 AND student_id=$2
         AND (academic_year < $3 OR (academic_year=$3 AND semester_number <= $4))
     ),
     payments AS (
       SELECT COALESCE(SUM(amount),0)::numeric(14,2) AS amount
       FROM finance_payments
       WHERE institution_id=$1 AND student_id=$2 AND status='verified'
     ),
     adjustments AS (
       SELECT COALESCE(SUM(amount) FILTER (WHERE adjustment_type='debit'),0)::numeric(14,2) AS debit,
              COALESCE(SUM(amount) FILTER (WHERE adjustment_type='credit'),0)::numeric(14,2) AS credit
       FROM student_fee_adjustments WHERE institution_id=$1 AND student_id=$2
     )
     SELECT c.*,
       l.amount::text AS legacy_assessed,
       p.amount::text AS prior_semester_assessed,
       t.amount::text AS semester_assessed_to_date,
       pay.amount::text AS verified_paid_amount,
       adj.debit::text AS debit_adjustments,adj.credit::text AS credit_adjustments,
       GREATEST(0,l.amount+p.amount+adj.debit-adj.credit-pay.amount)::numeric(14,2)::text AS prior_debt,
       GREATEST(0,l.amount+t.amount+adj.debit-adj.credit)::numeric(14,2)::text AS required_payment_limit,
       LEAST(c.school_fee_due,GREATEST(0,pay.amount-GREATEST(0,l.amount+p.amount+adj.debit-adj.credit)))::numeric(14,2)::text AS school_fee_paid,
       GREATEST(0,pay.amount-GREATEST(0,l.amount+p.amount+adj.debit-adj.credit)-c.school_fee_due)::numeric(14,2)::text AS tuition_paid_to_date
     FROM current_account c CROSS JOIN legacy l CROSS JOIN prior_terms p
     CROSS JOIN current_terms t CROSS JOIN payments pay CROSS JOIN adjustments adj`,
    [institutionId,studentId,academicYear,semesterNumber]
  );
  if (!result.rowCount) return null;
  const row=result.rows[0];
  const paid=Number(row.verified_paid_amount);
  const required=Number(row.required_payment_limit);
  const schoolDue=Number(row.school_fee_due);
  const schoolPaid=Number(row.school_fee_paid);
  const paidInFull=paid>=required;
  const schoolFeePaid=schoolPaid>=schoolDue;
  return {
    enrollmentId:row.enrollment_id,enrollmentStatus:row.enrollment_status,
    academicYear:row.academic_year,semesterNumber:Number(row.semester_number),
    yearOfStudy:Number(row.year_of_study),dueDate:row.due_date,
    tuitionPercentage:Number(row.tuition_percentage),
    tuitionDue:row.tuition_due,schoolFeeDue:row.school_fee_due,totalDue:row.total_due,
    previousDebt:row.prior_debt,legacyAssessed:row.legacy_assessed,
    semesterAssessedToDate:row.semester_assessed_to_date,
    verifiedPaidAmount:row.verified_paid_amount,
    debitAdjustments:row.debit_adjustments,creditAdjustments:row.credit_adjustments,
    requiredPaymentLimit:row.required_payment_limit,
    amountOutstandingToLimit:(Math.max(0,required-paid)).toFixed(2),
    schoolFeePaid:row.school_fee_paid,
    schoolFeeOutstanding:(Math.max(0,schoolDue-schoolPaid)).toFixed(2),
    tuitionPaidToDate:row.tuition_paid_to_date,
    schoolFeeSatisfied:schoolFeePaid,
    paidInFull
  };
}

async function getOverrides(db: { query: (sql: string, values?: unknown[]) => Promise<any> },
  institutionId:string,studentId:string,academicYear:string,semesterNumber:number) {
  const result=await db.query(
    `SELECT override_scope,id,reason,approved_at
     FROM finance_fee_overrides
     WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4
     ORDER BY approved_at DESC`,
    [institutionId,studentId,academicYear,semesterNumber]
  );
  return {
    examNumber:result.rows.find((x:any)=>x.override_scope==='exam_number')||null,
    examEligibility:result.rows.find((x:any)=>x.override_scope==='exam_eligibility')||null
  };
}

academicRouter.get('/eligibility',requireAuth,requirePermission('academic.exam.read'),async(req,res,next)=>{
  try{
    const parsed=z.object({studentId:z.string().uuid(),academicYear:yearSchema,semesterNumber:z.coerce.number().int().min(1).max(3)}).safeParse(req.query);
    if(!parsed.success)return res.status(400).json({error:'INVALID_SEMESTER_LOOKUP'});
    const actor=req.session.user!;
    const status=await semesterFinancialStatus(pool,actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber);
    if(!status)return res.status(404).json({error:'SEMESTER_ENROLLMENT_NOT_FOUND'});
    const overrides=await getOverrides(pool,actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber);
    const examNumberIssued=await pool.query(
      `SELECT id,exam_number,issued_at FROM student_exam_numbers
       WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4`,
      [actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber]
    );
    res.json({eligibility:{
      ...status,
      financeOverride:{examNumber:Boolean(overrides.examNumber),examEligibility:Boolean(overrides.examEligibility)},
      eligibleToIssueExamNumber:status.schoolFeeSatisfied&&(status.paidInFull||Boolean(overrides.examNumber)),
      eligibleToPrintSlip:status.schoolFeeSatisfied&&status.paidInFull&&Boolean(examNumberIssued.rowCount),
      eligibleToSitExam:status.schoolFeeSatisfied&&(status.paidInFull||Boolean(overrides.examEligibility)),
      examNumber:examNumberIssued.rows[0]||null,
      financeMessage:status.schoolFeeSatisfied&&status.paidInFull?'Financial clearance met.':
        !status.schoolFeeSatisfied?'School fee must be paid before proceeding. Nenda kwa Mhasibu / Finance.':'Nenda kwa Mhasibu / Finance.'
    }});
  }catch(error){next(error);}
});

const enrollmentSchema=z.object({
  studentId:z.string().uuid(),academicYear:yearSchema,semesterNumber:semesterSchema,
  yearOfStudy:z.number().int().min(1).max(10),dueDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
    .refine(value=>!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value).optional().nullable()
}).strict();

academicRouter.post('/enrollments',requireAuth,requirePermission('academic.enrollment.manage'),async(req,res,next)=>{
  const parsed=enrollmentSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_SEMESTER_ENROLLMENT'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const student=await client.query(
      `SELECT s.id,s.student_status,p.programme_name,p.cohort_year
       FROM student_records s JOIN student_placements p
         ON p.student_id=s.id AND p.institution_id=s.institution_id AND p.effective_to IS NULL
       WHERE s.id=$1 AND s.institution_id=$2 FOR UPDATE OF s`,
      [parsed.data.studentId,actor.institutionId]
    );
    if(!student.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'STUDENT_NOT_FOUND'});}
    if(student.rows[0].student_status!=='enrolled'){
      await client.query('ROLLBACK');return res.status(409).json({error:'STUDENT_NOT_ACTIVE'});
    }
    const plan=await client.query(
      `SELECT id,total_tuition::text,school_fee_per_semester::text
       FROM fee_programme_plans
       WHERE institution_id=$1 AND programme_name=$2 AND cohort_year=$3 AND academic_year=$4 AND status='active'`,
      [actor.institutionId,student.rows[0].programme_name,student.rows[0].cohort_year,parsed.data.academicYear]
    );
    if(!plan.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'FEE_PLAN_NOT_CONFIGURED'});}
    const enrollment=await client.query(
      `INSERT INTO academic_semester_enrollments
       (institution_id,student_id,academic_year,semester_number,year_of_study,due_date,created_by)
       VALUES($1,$2,$3,$4,$5,$6,$7)
       RETURNING id,academic_year,semester_number,year_of_study,status,due_date,created_at`,
      [actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber,
       parsed.data.yearOfStudy,parsed.data.dueDate||null,actor.id]
    );
    const rate=[50,30,20][parsed.data.semesterNumber-1];
    const account=await client.query(
      `INSERT INTO student_semester_accounts
       (institution_id,enrollment_id,student_id,fee_plan_id,academic_year,semester_number,year_of_study,
        tuition_percentage,tuition_due,school_fee_due,due_date,created_by)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8,
         CASE WHEN $6::smallint=1::smallint THEN ROUND($9::numeric*0.50,2)
              WHEN $6::smallint=2::smallint THEN ROUND($9::numeric*0.30,2)
              ELSE $9::numeric-ROUND($9::numeric*0.50,2)-ROUND($9::numeric*0.30,2) END,
         $10,$11,$12)
       RETURNING id,tuition_percentage,tuition_due::text,school_fee_due::text,total_due::text,due_date`,
      [actor.institutionId,enrollment.rows[0].id,parsed.data.studentId,plan.rows[0].id,
       parsed.data.academicYear,parsed.data.semesterNumber,parsed.data.yearOfStudy,rate,
       plan.rows[0].total_tuition,plan.rows[0].school_fee_per_semester,parsed.data.dueDate||null,actor.id]
    );
    const current=account.rows[0];
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.semester_enrollment.created','academic_semester_enrollment',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,enrollment.rows[0].id,JSON.stringify({
        studentId:parsed.data.studentId,academicYear:parsed.data.academicYear,
        semesterNumber:parsed.data.semesterNumber,yearOfStudy:parsed.data.yearOfStudy,
        tuitionPercentage:rate,tuitionDue:current.tuition_due,schoolFeeDue:current.school_fee_due,
        previousDebtRetained:true
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({enrollment:enrollment.rows[0],feeAccount:current});
  }catch(error:any){
    await client.query('ROLLBACK').catch(()=>undefined);
    if(error.code==='23505'&&error.constraint==='academic_semester_enrollments_identity_unique')
      return res.status(409).json({error:'SEMESTER_ALREADY_REGISTERED'});
    next(error);
  }finally{client.release();}
});

const examIssueSchema=z.object({
  studentId:z.string().uuid(),academicYear:yearSchema,semesterNumber:semesterSchema
}).strict();

academicRouter.post('/exam-numbers',requireAuth,requirePermission('academic.exam.issue'),async(req,res,next)=>{
  const parsed=examIssueSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_EXAM_NUMBER_REQUEST'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const status=await semesterFinancialStatus(client,actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber);
    if(!status){await client.query('ROLLBACK');return res.status(404).json({error:'SEMESTER_ENROLLMENT_NOT_FOUND'});}
    const overrides=await getOverrides(client,actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber);
    if(!status.schoolFeeSatisfied){
      await client.query('ROLLBACK');return res.status(402).json({error:'SCHOOL_FEE_PAYMENT_REQUIRED',message:'School fee must be paid before proceeding. Nenda kwa Mhasibu / Finance.'});
    }
    if(!status.paidInFull&&!overrides.examNumber){
      await client.query('ROLLBACK');return res.status(402).json({error:'FINANCE_CLEARANCE_REQUIRED',message:'Nenda kwa Mhasibu / Finance.'});
    }
    const existing=await client.query(
      `SELECT id,exam_number,issued_at FROM student_exam_numbers
       WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4`,
      [actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber]
    );
    if(existing.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'EXAM_NUMBER_ALREADY_ISSUED',examNumber:existing.rows[0]});}
    const snapshot=await client.query(
      `SELECT s.nemahai_student_id,s.nactvet_number,s.registration_number,
              concat_ws(' ',s.first_name,s.middle_name,s.last_name) AS student_name,
              p.programme_name,p.campus_name,e.year_of_study
       FROM student_records s
       JOIN student_placements p ON p.student_id=s.id AND p.institution_id=s.institution_id AND p.effective_to IS NULL
       JOIN academic_semester_enrollments e ON e.id=$3 AND e.institution_id=s.institution_id AND e.student_id=s.id
       WHERE s.id=$1 AND s.institution_id=$2
       FOR UPDATE OF s`,
      [parsed.data.studentId,actor.institutionId,status.enrollmentId]
    );
    if(!snapshot.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'STUDENT_PLACEMENT_NOT_FOUND'});}
    const snap=snapshot.rows[0];
    const inserted=await client.query(
      `INSERT INTO student_exam_numbers
       (institution_id,student_id,enrollment_id,academic_year,semester_number,exam_number,issued_by,override_id,
        student_name_snapshot,nemahai_student_id_snapshot,nactvet_number_snapshot,registration_number_snapshot,
        programme_name_snapshot,campus_name_snapshot,year_of_study_snapshot)
       VALUES($1,$2,$3,$4,$5,'NEM-EXAM-'||to_char(CURRENT_DATE,'YYYY')||'-'||lpad(nextval('nemahai_exam_number_seq')::text,6,'0'),$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING id,exam_number,academic_year,semester_number,issued_at`,
      [actor.institutionId,parsed.data.studentId,status.enrollmentId,parsed.data.academicYear,
       parsed.data.semesterNumber,actor.id,overrides.examNumber?.id||null,snap.student_name,
       snap.nemahai_student_id,snap.nactvet_number,snap.registration_number,snap.programme_name,
       snap.campus_name,snap.year_of_study]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.exam_number.issued','student_exam_number',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,inserted.rows[0].id,JSON.stringify({
        studentId:parsed.data.studentId,examNumber:inserted.rows[0].exam_number,
        academicYear:parsed.data.academicYear,semesterNumber:parsed.data.semesterNumber,
        financeOverrideId:overrides.examNumber?.id||null,requiredPaymentLimit:status.requiredPaymentLimit,
        verifiedPaidAmount:status.verifiedPaidAmount
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({examNumber:inserted.rows[0]});
  }catch(error:any){
    await client.query('ROLLBACK').catch(()=>undefined);
    if(error.code==='23505')return res.status(409).json({error:'EXAM_NUMBER_ALREADY_ISSUED'});
    next(error);
  }finally{client.release();}
});

academicRouter.post('/exam-numbers/:id/print',requireAuth,requirePermission('academic.exam.print'),async(req,res,next)=>{
  const id=z.string().uuid().safeParse(req.params.id);
  if(!id.success)return res.status(400).json({error:'INVALID_EXAM_NUMBER_ID'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const exam=await client.query(
      `SELECT x.id,x.student_id,x.academic_year,x.semester_number,x.exam_number,x.issued_at,
              COALESCE(x.nemahai_student_id_snapshot,s.nemahai_student_id) AS nemahai_student_id,
              COALESCE(x.registration_number_snapshot,s.registration_number) AS registration_number,
              COALESCE(x.student_name_snapshot,concat_ws(' ',s.first_name,s.middle_name,s.last_name)) AS student_name,
              COALESCE(x.nactvet_number_snapshot,s.nactvet_number) AS nactvet_number,
              COALESCE(x.programme_name_snapshot,p.programme_name) AS programme_name,
              COALESCE(x.campus_name_snapshot,p.campus_name) AS campus_name,
              COALESCE(x.year_of_study_snapshot,e.year_of_study) AS year_of_study
       FROM student_exam_numbers x
       JOIN student_records s ON s.id=x.student_id AND s.institution_id=x.institution_id
       JOIN academic_semester_enrollments e ON e.id=x.enrollment_id AND e.institution_id=x.institution_id
       LEFT JOIN student_placements p ON p.student_id=s.id AND p.institution_id=s.institution_id AND p.effective_to IS NULL
       WHERE x.id=$1 AND x.institution_id=$2 FOR UPDATE OF x`,
      [id.data,actor.institutionId]
    );
    if(!exam.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'EXAM_NUMBER_NOT_FOUND'});}
    const row=exam.rows[0];
    const status=await semesterFinancialStatus(client,actor.institutionId,row.student_id,row.academic_year,row.semester_number);
    if(!status||!status.schoolFeeSatisfied||!status.paidInFull){
      await client.query('ROLLBACK');return res.status(402).json({
        error:'EXAM_SLIP_PAYMENT_LIMIT_NOT_MET',
        message:'Nenda kwa Mhasibu / Finance. Exam slip printing requires the full semester payment limit.',
        requiredPaymentLimit:status?.requiredPaymentLimit||null,
        verifiedPaidAmount:status?.verifiedPaidAmount||null
      });
    }
    const event=await client.query(
      `INSERT INTO exam_slip_print_events(institution_id,exam_number_id,student_id,printed_by)
       VALUES($1,$2,$3,$4) RETURNING printed_at`,
      [actor.institutionId,row.id,row.student_id,actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.exam_slip.printed','student_exam_number',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,row.id,JSON.stringify({
        studentId:row.student_id,examNumber:row.exam_number,
        academicYear:row.academic_year,semesterNumber:row.semester_number,
        requiredPaymentLimit:status.requiredPaymentLimit,verifiedPaidAmount:status.verifiedPaidAmount,
        printedAt:event.rows[0].printed_at
      })]
    );
    const count=await client.query(
      'SELECT COUNT(*)::int AS print_count FROM exam_slip_print_events WHERE institution_id=$1 AND exam_number_id=$2',
      [actor.institutionId,row.id]
    );
    await client.query('COMMIT');
    res.json({slip:{
      examNumberId:row.id,examNumber:row.exam_number,issuedAt:row.issued_at,
      printedAt:event.rows[0].printed_at,printCount:count.rows[0].print_count,
      studentId:row.nemahai_student_id,registrationNumber:row.registration_number,
      nactvetNumber:row.nactvet_number,
      fullName:[row.first_name,row.middle_name,row.last_name].filter(Boolean).join(' '),
      programmeName:row.programme_name,campusName:row.campus_name,
      academicYear:row.academic_year,semesterNumber:Number(row.semester_number),
      requiredPaymentLimit:status.requiredPaymentLimit,verifiedPaidAmount:status.verifiedPaidAmount
    }});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

academicRouter.get('/students',requireAuth,requirePermission('academic.exam.read'),async(req,res,next)=>{
  try{
    const actor=req.session.user!;
    const query=typeof req.query.q==='string'?req.query.q.trim().slice(0,100):'';
    const result=await pool.query(
      `SELECT s.id,s.nemahai_student_id,s.registration_number,s.nactvet_number,
              s.first_name,s.middle_name,s.last_name,p.programme_name,p.cohort_year,p.campus_name
       FROM student_records s
       LEFT JOIN student_placements p ON p.student_id=s.id AND p.institution_id=s.institution_id AND p.effective_to IS NULL
       WHERE s.institution_id=$1 AND s.student_status='enrolled'
         AND ($2::text='' OR s.nemahai_student_id ILIKE '%'||$2||'%'
           OR s.registration_number ILIKE '%'||$2||'%'
           OR COALESCE(s.nactvet_number,'') ILIKE '%'||$2||'%'
           OR s.first_name ILIKE '%'||$2||'%' OR s.last_name ILIKE '%'||$2||'%')
       ORDER BY s.registration_number LIMIT 100`,
      [actor.institutionId,query]
    );
    res.json({students:result.rows.map((row:any)=>({
      id:row.id,studentId:row.nemahai_student_id,registrationNumber:row.registration_number,
      nactvetNumber:row.nactvet_number,fullName:[row.first_name,row.middle_name,row.last_name].filter(Boolean).join(' '),
      programmeName:row.programme_name,cohortYear:row.cohort_year===null?null:Number(row.cohort_year),
      campusName:row.campus_name
    }))});
  }catch(error){next(error);}
});
