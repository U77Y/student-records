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
      eligibleToSitExam:Boolean(examNumberIssued.rowCount)&&status.schoolFeeSatisfied&&(status.paidInFull||Boolean(overrides.examEligibility)),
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
    if(parsed.data.semesterNumber>1){
      const previous=await client.query(
        `SELECT 1 FROM academic_semester_enrollments WHERE institution_id=$1 AND student_id=$2
         AND academic_year=$3 AND semester_number=$4 AND status<>'withdrawn'`,
        [actor.institutionId,parsed.data.studentId,parsed.data.academicYear,parsed.data.semesterNumber-1]
      );
      if(!previous.rowCount){await client.query('ROLLBACK');return res.status(409).json({
        error:'PREVIOUS_SEMESTER_REGISTRATION_REQUIRED',
        message:'Register the previous semester first so its tuition installment and any unpaid debt remain on the student account.'
      });}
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
      fullName:row.student_name,programmeName:row.programme_name,campusName:row.campus_name,
      yearOfStudy:Number(row.year_of_study),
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


const courseSchema=z.object({
  courseCode:z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9._-]+$/),
  courseName:z.string().trim().min(3).max(180),
  programmeName:z.string().trim().min(2).max(180),
  yearOfStudy:z.number().int().min(1).max(10),
  semesterNumber:semesterSchema,
  creditUnits:z.number().positive().max(100)
}).strict();

academicRouter.get('/courses',requireAuth,requirePermission('academic.courses.manage'),async(req,res,next)=>{
  try{
    const actor=req.session.user!;
    const result=await pool.query(
      `SELECT id,course_code,course_name,programme_name,year_of_study,semester_number,
              credit_units::text,status,created_at
       FROM academic_courses WHERE institution_id=$1
       ORDER BY programme_name,year_of_study,semester_number,course_code`,
      [actor.institutionId]
    );
    res.json({courses:result.rows.map((r:any)=>({
      id:r.id,courseCode:r.course_code,courseName:r.course_name,programmeName:r.programme_name,
      yearOfStudy:Number(r.year_of_study),semesterNumber:Number(r.semester_number),
      creditUnits:r.credit_units,status:r.status,createdAt:r.created_at
    }))});
  }catch(error){next(error);}
});

academicRouter.post('/courses',requireAuth,requirePermission('academic.courses.manage'),async(req,res,next)=>{
  const parsed=courseSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_ACADEMIC_COURSE'});
  const actor=req.session.user!;
  try{
    const result=await pool.query(
      `INSERT INTO academic_courses
       (institution_id,course_code,course_name,programme_name,year_of_study,semester_number,credit_units,created_by)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id,course_code,course_name,programme_name,year_of_study,semester_number,credit_units::text,status`,
      [actor.institutionId,parsed.data.courseCode.toUpperCase(),parsed.data.courseName,
       parsed.data.programmeName,parsed.data.yearOfStudy,parsed.data.semesterNumber,parsed.data.creditUnits,actor.id]
    );
    const c=result.rows[0];
    await pool.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.course.created','academic_course',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,c.id,JSON.stringify({courseCode:c.course_code,programmeName:c.programme_name})]
    );
    res.status(201).json({course:{id:c.id,courseCode:c.course_code,courseName:c.course_name,
      programmeName:c.programme_name,yearOfStudy:Number(c.year_of_study),semesterNumber:Number(c.semester_number),
      creditUnits:c.credit_units,status:c.status}});
  }catch(error:any){
    if(error.code==='23505')return res.status(409).json({error:'COURSE_CODE_ALREADY_EXISTS'});
    next(error);
  }
});

const offeringSchema=z.object({
  courseId:z.string().uuid(),academicYear:yearSchema,semesterNumber:semesterSchema,yearOfStudy:z.number().int().min(1).max(10)
}).strict();
academicRouter.post('/offerings',requireAuth,requirePermission('academic.courses.manage'),async(req,res,next)=>{
  const parsed=offeringSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_COURSE_OFFERING'});
  const actor=req.session.user!;
  try{
    const course=await pool.query(
      `SELECT id,year_of_study,semester_number FROM academic_courses
       WHERE id=$1 AND institution_id=$2 AND status='active'`,
      [parsed.data.courseId,actor.institutionId]
    );
    if(!course.rowCount)return res.status(404).json({error:'COURSE_NOT_FOUND'});
    if(Number(course.rows[0].year_of_study)!==parsed.data.yearOfStudy||
       Number(course.rows[0].semester_number)!==parsed.data.semesterNumber)
      return res.status(409).json({error:'COURSE_OFFERING_DOES_NOT_MATCH_COURSE_STRUCTURE'});
    const result=await pool.query(
      `INSERT INTO academic_course_offerings(institution_id,course_id,academic_year,semester_number,year_of_study,created_by)
       VALUES($1,$2,$3,$4,$5,$6) RETURNING id,course_id,academic_year,semester_number,year_of_study,status`,
      [actor.institutionId,parsed.data.courseId,parsed.data.academicYear,parsed.data.semesterNumber,parsed.data.yearOfStudy,actor.id]
    );
    await pool.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.course_offering.created','academic_course_offering',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,result.rows[0].id,JSON.stringify(parsed.data)]
    );
    res.status(201).json({offering:result.rows[0]});
  }catch(error:any){
    if(error.code==='23505')return res.status(409).json({error:'COURSE_OFFERING_ALREADY_EXISTS'});
    next(error);
  }
});

const courseEnrollmentSchema=z.object({semesterEnrollmentId:z.string().uuid(),offeringId:z.string().uuid()}).strict();
academicRouter.post('/course-enrollments',requireAuth,requirePermission('academic.courses.manage'),async(req,res,next)=>{
  const parsed=courseEnrollmentSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_COURSE_ENROLLMENT'});
  const actor=req.session.user!;
  try{
    const match=await pool.query(
      `SELECT e.id,e.student_id,e.academic_year,e.semester_number,e.year_of_study,
              o.id AS offering_id,o.academic_year AS offering_year,o.semester_number AS offering_semester,
              o.year_of_study AS offering_study,o.status
       FROM academic_semester_enrollments e
       JOIN academic_course_offerings o ON o.id=$2 AND o.institution_id=e.institution_id
       WHERE e.id=$1 AND e.institution_id=$3`,
      [parsed.data.semesterEnrollmentId,parsed.data.offeringId,actor.institutionId]
    );
    if(!match.rowCount)return res.status(404).json({error:'SEMESTER_OR_OFFERING_NOT_FOUND'});
    const r=match.rows[0];
    if(r.academic_year!==r.offering_year||Number(r.semester_number)!==Number(r.offering_semester)||
       Number(r.year_of_study)!==Number(r.offering_study))
      return res.status(409).json({error:'COURSE_OFFERING_DOES_NOT_MATCH_STUDENT_SEMESTER'});
    if(r.status!=='open')return res.status(409).json({error:'COURSE_OFFERING_CLOSED'});
    const created=await pool.query(
      `INSERT INTO academic_course_enrollments(institution_id,semester_enrollment_id,student_id,offering_id,created_by)
       VALUES($1,$2,$3,$4,$5) RETURNING id,semester_enrollment_id,student_id,offering_id,status`,
      [actor.institutionId,r.id,r.student_id,r.offering_id,actor.id]
    );
    await pool.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.course_enrollment.created','academic_course_enrollment',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,created.rows[0].id,JSON.stringify({
        semesterEnrollmentId:parsed.data.semesterEnrollmentId,offeringId:parsed.data.offeringId
      })]
    );
    res.status(201).json({courseEnrollment:created.rows[0]});
  }catch(error:any){
    if(error.code==='23505')return res.status(409).json({error:'STUDENT_ALREADY_ENROLLED_IN_COURSE'});
    next(error);
  }
});

const assessmentSchema=z.object({
  componentCode:z.string().trim().min(2).max(40).regex(/^[A-Za-z0-9._-]+$/),
  componentName:z.string().trim().min(2).max(120),
  componentType:z.enum(['continuous','practical','final_exam','other']),
  maxScore:z.number().positive().max(1000),
  weightPercent:z.number().positive().max(100)
}).strict();
academicRouter.post('/offerings/:id/assessments',requireAuth,requirePermission('academic.courses.manage'),async(req,res,next)=>{
  const id=z.string().uuid().safeParse(req.params.id),parsed=assessmentSchema.safeParse(req.body);
  if(!id.success||!parsed.success)return res.status(400).json({error:'INVALID_ASSESSMENT_COMPONENT'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const offering=await client.query(
      'SELECT id,status FROM academic_course_offerings WHERE id=$1 AND institution_id=$2 FOR UPDATE',
      [id.data,actor.institutionId]
    );
    if(!offering.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'COURSE_OFFERING_NOT_FOUND'});}
    if(offering.rows[0].status!=='open'){await client.query('ROLLBACK');return res.status(409).json({error:'COURSE_OFFERING_CLOSED'});}
    const total=await client.query(
      'SELECT COALESCE(SUM(weight_percent),0)::numeric AS weight FROM academic_assessment_components WHERE institution_id=$1 AND offering_id=$2',
      [actor.institutionId,id.data]
    );
    if(Number(total.rows[0].weight)+parsed.data.weightPercent>100.0001){
      await client.query('ROLLBACK');return res.status(409).json({error:'ASSESSMENT_WEIGHTS_EXCEED_100'});
    }
    const created=await client.query(
      `INSERT INTO academic_assessment_components
       (institution_id,offering_id,component_code,component_name,component_type,max_score,weight_percent,created_by)
       VALUES($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id,component_code,component_name,component_type,max_score::text,weight_percent::text`,
      [actor.institutionId,id.data,parsed.data.componentCode.toUpperCase(),parsed.data.componentName,
       parsed.data.componentType,parsed.data.maxScore,parsed.data.weightPercent,actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.assessment_component.created','academic_assessment_component',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,created.rows[0].id,JSON.stringify({
        offeringId:id.data,componentCode:parsed.data.componentCode,weightPercent:parsed.data.weightPercent,
        componentType:parsed.data.componentType
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({assessment:created.rows[0]});
  }catch(error:any){await client.query('ROLLBACK').catch(()=>undefined);if(error.code==='23505')return res.status(409).json({error:'ASSESSMENT_CODE_ALREADY_EXISTS'});next(error);}
  finally{client.release();}
});

const markSchema=z.object({
  courseEnrollmentId:z.string().uuid(),componentId:z.string().uuid(),
  score:z.number().min(0).max(1000),reason:z.string().trim().min(5).max(500)
}).strict();
academicRouter.post('/marks',requireAuth,requirePermission('academic.marks.manage'),async(req,res,next)=>{
  const parsed=markSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_ASSESSMENT_MARK'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const target=await client.query(
      `SELECT ce.id,ce.student_id,ce.semester_enrollment_id,ce.offering_id,o.academic_year,o.semester_number,
              ac.id AS component_id,ac.component_type,ac.max_score,ac.weight_percent,o.status AS offering_status
       FROM academic_course_enrollments ce
       JOIN academic_course_offerings o ON o.id=ce.offering_id AND o.institution_id=ce.institution_id
       JOIN academic_assessment_components ac ON ac.id=$2 AND ac.offering_id=o.id AND ac.institution_id=o.institution_id
       WHERE ce.id=$1 AND ce.institution_id=$3
       FOR UPDATE OF ce,o`,
      [parsed.data.courseEnrollmentId,parsed.data.componentId,actor.institutionId]
    );
    if(!target.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'COURSE_ENROLLMENT_OR_ASSESSMENT_NOT_FOUND'});}
    const t=target.rows[0];
    if(t.offering_status!=='open'){await client.query('ROLLBACK');return res.status(409).json({error:'COURSE_OFFERING_CLOSED'});}
    if(parsed.data.score>Number(t.max_score)){await client.query('ROLLBACK');return res.status(400).json({error:'MARK_EXCEEDS_MAX_SCORE'});}
    if(t.component_type==='final_exam'){
      const issuedExam=await client.query(
        'SELECT 1 FROM student_exam_numbers WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4',
        [actor.institutionId,t.student_id,t.academic_year,t.semester_number]
      );
      if(!issuedExam.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'EXAM_NUMBER_REQUIRED_BEFORE_FINAL_EXAM_MARKS'});}
      const status=await semesterFinancialStatus(client,actor.institutionId,t.student_id,t.academic_year,Number(t.semester_number));
      const override=await client.query(
        `SELECT 1 FROM finance_fee_overrides WHERE institution_id=$1 AND student_id=$2
         AND academic_year=$3 AND semester_number=$4 AND override_scope='exam_eligibility' LIMIT 1`,
        [actor.institutionId,t.student_id,t.academic_year,t.semester_number]
      );
      if(!status||!status.schoolFeeSatisfied||(!status.paidInFull&&!override.rowCount)){
        await client.query('ROLLBACK');return res.status(402).json({error:'EXAM_ELIGIBILITY_REQUIRED',message:'Student is not financially eligible to sit the examination. Nenda kwa Mhasibu / Finance.'});
      }
    }
    const published=await client.query(
      'SELECT 1 FROM academic_course_results WHERE institution_id=$1 AND course_enrollment_id=$2',
      [actor.institutionId,t.id]
    );
    if(published.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'PUBLISHED_RESULT_IS_IMMUTABLE'});}
    const existing=await client.query(
      'SELECT id,score::text FROM academic_marks WHERE institution_id=$1 AND course_enrollment_id=$2 AND component_id=$3 FOR UPDATE',
      [actor.institutionId,t.id,parsed.data.componentId]
    );
    const oldScore=existing.rows[0]?.score??null;
    let mark;
    if(existing.rowCount){
      mark=(await client.query(
        'UPDATE academic_marks SET score=$1,entered_by=$2,updated_at=NOW() WHERE id=$3 RETURNING id,score::text,updated_at',
        [parsed.data.score,actor.id,existing.rows[0].id]
      )).rows[0];
    }else{
      mark=(await client.query(
        `INSERT INTO academic_marks(institution_id,course_enrollment_id,component_id,offering_id,score,entered_by)
         VALUES($1,$2,$3,$4,$5,$6) RETURNING id,score::text,updated_at`,
        [actor.institutionId,t.id,parsed.data.componentId,t.offering_id,parsed.data.score,actor.id]
      )).rows[0];
    }
    await client.query(
      `INSERT INTO academic_mark_events(institution_id,mark_id,old_score,new_score,reason,actor_user_id)
       VALUES($1,$2,$3,$4,$5,$6)`,
      [actor.institutionId,mark.id,oldScore,parsed.data.score,parsed.data.reason,actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.mark.recorded','academic_mark',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,mark.id,JSON.stringify({courseEnrollmentId:t.id,componentId:parsed.data.componentId,
        oldScore,newScore:parsed.data.score,reason:parsed.data.reason})]
    );
    await client.query('COMMIT');
    res.status(200).json({mark:{id:mark.id,score:mark.score,updatedAt:mark.updated_at}});
  }catch(error){await client.query('ROLLBACK').catch(()=>undefined);next(error);}
  finally{client.release();}
});

const gradeSchema=z.object({
  gradeCode:z.string().trim().min(1).max(8),minScore:z.number().min(0).max(100),
  maxScore:z.number().min(0).max(100),gradePoint:z.number().min(0).max(10),
  classification:z.string().trim().min(2).max(80)
}).strict();
academicRouter.post('/grading-scale',requireAuth,requirePermission('academic.grading.manage'),async(req,res,next)=>{
  const parsed=gradeSchema.safeParse(req.body);
  if(!parsed.success||parsed.data?.maxScore<parsed.data?.minScore)return res.status(400).json({error:'INVALID_GRADING_BAND'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const overlap=await client.query(
      `SELECT 1 FROM academic_grading_scales WHERE institution_id=$1
       AND NOT(max_score<$2 OR min_score>$3) FOR UPDATE`,
      [actor.institutionId,parsed.data.minScore,parsed.data.maxScore]
    );
    if(overlap.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'GRADING_BAND_OVERLAPS_EXISTING_BAND'});}
    const created=await client.query(
      `INSERT INTO academic_grading_scales(institution_id,grade_code,min_score,max_score,grade_point,classification,created_by)
       VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,grade_code,min_score,max_score,grade_point,classification`,
      [actor.institutionId,parsed.data.gradeCode.toUpperCase(),parsed.data.minScore,parsed.data.maxScore,
       parsed.data.gradePoint,parsed.data.classification,actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.grading_scale.created','academic_grading_scale',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,created.rows[0].id,JSON.stringify(parsed.data)]
    );
    await client.query('COMMIT');res.status(201).json({grade:created.rows[0]});
  }catch(error:any){await client.query('ROLLBACK').catch(()=>undefined);if(error.code==='23505')return res.status(409).json({error:'GRADE_CODE_ALREADY_EXISTS'});next(error);}
  finally{client.release();}
});

const publishSchema=z.object({semesterEnrollmentId:z.string().uuid()}).strict();
academicRouter.post('/results/publish',requireAuth,requirePermission('academic.results.publish'),async(req,res,next)=>{
  const parsed=publishSchema.safeParse(req.body);
  if(!parsed.success)return res.status(400).json({error:'INVALID_RESULT_PUBLICATION'});
  const actor=req.session.user!,client=await pool.connect();
  try{
    await client.query('BEGIN');
    const semester=await client.query(
      `SELECT id,student_id,academic_year,semester_number FROM academic_semester_enrollments
       WHERE id=$1 AND institution_id=$2 FOR UPDATE`,
      [parsed.data.semesterEnrollmentId,actor.institutionId]
    );
    if(!semester.rowCount){await client.query('ROLLBACK');return res.status(404).json({error:'SEMESTER_ENROLLMENT_NOT_FOUND'});}
    const st=semester.rows[0];
    const already=await client.query(
      'SELECT 1 FROM academic_course_enrollments ce JOIN academic_course_results cr ON cr.course_enrollment_id=ce.id WHERE ce.institution_id=$1 AND ce.semester_enrollment_id=$2 LIMIT 1',
      [actor.institutionId,st.id]
    );
    if(already.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'ACADEMIC_RESULTS_ALREADY_PUBLISHED'});}
    const courses=await client.query(
      `SELECT ce.id AS enrollment_id,ce.offering_id,c.course_code,c.course_name,c.credit_units::text
       FROM academic_course_enrollments ce
       JOIN academic_course_offerings o ON o.id=ce.offering_id AND o.institution_id=ce.institution_id
       JOIN academic_courses c ON c.id=o.course_id AND c.institution_id=o.institution_id
       WHERE ce.institution_id=$1 AND ce.semester_enrollment_id=$2 AND ce.status='enrolled'
       ORDER BY c.course_code FOR UPDATE OF ce`,
      [actor.institutionId,st.id]
    );
    if(!courses.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'NO_ENROLLED_COURSES'});}
    const grades=await client.query(
      'SELECT grade_code,min_score,max_score,grade_point,classification FROM academic_grading_scales WHERE institution_id=$1 ORDER BY min_score',
      [actor.institutionId]
    );
    if(!grades.rowCount||Number(grades.rows[0].min_score)!==0||
       Number(grades.rows[grades.rows.length-1].max_score)!==100||
       grades.rows.some((g:any,i:number)=>i>0&&Number(g.min_score)>Number(grades.rows[i-1].max_score)+0.01)){
      await client.query('ROLLBACK');return res.status(409).json({error:'GRADING_SCALE_MUST_COVER_0_TO_100_WITHOUT_GAPS'});
    }
    const published=[];
    for(const course of courses.rows){
      const components=await client.query(
        'SELECT id,component_type,max_score,weight_percent FROM academic_assessment_components WHERE institution_id=$1 AND offering_id=$2 ORDER BY created_at',
        [actor.institutionId,course.offering_id]
      );
      if(!components.rowCount||Math.abs(components.rows.reduce((sum:number,c:any)=>sum+Number(c.weight_percent),0)-100)>0.01){
        await client.query('ROLLBACK');return res.status(409).json({error:'ASSESSMENT_WEIGHTS_MUST_TOTAL_100',courseCode:course.course_code});
      }
      const marks=await client.query(
        `SELECT m.component_id,m.score,ac.max_score,ac.weight_percent,ac.component_type
         FROM academic_marks m JOIN academic_assessment_components ac
          ON ac.id=m.component_id AND ac.offering_id=m.offering_id AND ac.institution_id=m.institution_id
         WHERE m.institution_id=$1 AND m.course_enrollment_id=$2`,
        [actor.institutionId,course.enrollment_id]
      );
      if(marks.rowCount!==components.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'ALL_ASSESSMENT_MARKS_REQUIRED',courseCode:course.course_code});}
      if(marks.rows.some((m:any)=>m.component_type==='final_exam')){
        const issuedExam=await client.query(
          'SELECT 1 FROM student_exam_numbers WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4',
          [actor.institutionId,st.student_id,st.academic_year,st.semester_number]
        );
        if(!issuedExam.rowCount){await client.query('ROLLBACK');return res.status(409).json({error:'EXAM_NUMBER_REQUIRED_BEFORE_RESULT_PUBLICATION',courseCode:course.course_code});}
        const status=await semesterFinancialStatus(client,actor.institutionId,st.student_id,st.academic_year,Number(st.semester_number));
        const override=await client.query(
          `SELECT 1 FROM finance_fee_overrides WHERE institution_id=$1 AND student_id=$2
           AND academic_year=$3 AND semester_number=$4 AND override_scope='exam_eligibility' LIMIT 1`,
          [actor.institutionId,st.student_id,st.academic_year,st.semester_number]
        );
        if(!status||!status.schoolFeeSatisfied||(!status.paidInFull&&!override.rowCount)){
          await client.query('ROLLBACK');return res.status(402).json({error:'EXAM_ELIGIBILITY_REQUIRED',courseCode:course.course_code});
        }
      }
      const total=marks.rows.reduce((sum:number,m:any)=>sum+(Number(m.score)/Number(m.max_score))*Number(m.weight_percent),0);
      const grade=grades.rows.find((g:any)=>total>=Number(g.min_score)&&total<=Number(g.max_score));
      if(!grade){await client.query('ROLLBACK');return res.status(409).json({error:'GRADE_NOT_CONFIGURED_FOR_RESULT',courseCode:course.course_code,totalScore:total});}
      const saved=await client.query(
        `INSERT INTO academic_course_results(institution_id,course_enrollment_id,total_score,grade_code,grade_point,classification,published_by)
         VALUES($1,$2,$3,$4,$5,$6,$7)
         RETURNING id,total_score::text,grade_code,grade_point::text,classification,published_at`,
        [actor.institutionId,course.enrollment_id,Number(total.toFixed(2)),grade.grade_code,grade.grade_point,grade.classification,actor.id]
      );
      published.push({courseCode:course.course_code,courseName:course.course_name,...saved.rows[0]});
    }
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.results.published','academic_semester_enrollment',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,st.id,JSON.stringify({studentId:st.student_id,academicYear:st.academic_year,
        semesterNumber:st.semester_number,courses:published.map((x:any)=>({courseCode:x.courseCode,totalScore:x.total_score,grade:x.grade_code}))})]
    );
    await client.query('COMMIT');
    res.status(201).json({results:published});
  }catch(error:any){await client.query('ROLLBACK').catch(()=>undefined);if(error.code==='23505')return res.status(409).json({error:'ACADEMIC_RESULTS_ALREADY_PUBLISHED'});next(error);}
  finally{client.release();}
});

academicRouter.get('/transcripts/:studentId',requireAuth,requirePermission('academic.results.read'),async(req,res,next)=>{
  const id=z.string().uuid().safeParse(req.params.studentId);
  if(!id.success)return res.status(400).json({error:'INVALID_STUDENT_ID'});
  const actor=req.session.user!;
  if(actor.roleCodes.includes('student')&&actor.studentId!==id.data)return res.status(404).json({error:'STUDENT_NOT_FOUND'});
  try{
    const result=await pool.query(
      `SELECT s.nemahai_student_id,s.registration_number,s.nactvet_number,
              concat_ws(' ',s.first_name,s.middle_name,s.last_name) AS student_name,
              e.academic_year,e.semester_number,e.year_of_study,c.course_code,c.course_name,c.credit_units,
              r.total_score::text,r.grade_code,r.grade_point::text,r.classification,r.published_at
       FROM student_records s
       JOIN academic_semester_enrollments e ON e.student_id=s.id AND e.institution_id=s.institution_id
       JOIN academic_course_enrollments ce ON ce.semester_enrollment_id=e.id AND ce.institution_id=e.institution_id
       JOIN academic_course_offerings o ON o.id=ce.offering_id AND o.institution_id=ce.institution_id
       JOIN academic_courses c ON c.id=o.course_id AND c.institution_id=o.institution_id
       JOIN academic_course_results r ON r.course_enrollment_id=ce.id AND r.institution_id=ce.institution_id
       WHERE s.id=$1 AND s.institution_id=$2
       ORDER BY e.academic_year,e.semester_number,c.course_code`,
      [id.data,actor.institutionId]
    );
    if(!result.rowCount)return res.json({transcript:[],student:null});
    const rows=result.rows;
    res.json({student:{studentId:rows[0].nemahai_student_id,registrationNumber:rows[0].registration_number,
      nactvetNumber:rows[0].nactvet_number,fullName:rows[0].student_name},
      transcript:rows.map((r:any)=>({academicYear:r.academic_year,semesterNumber:Number(r.semester_number),
        yearOfStudy:Number(r.year_of_study),courseCode:r.course_code,courseName:r.course_name,
        creditUnits:r.credit_units,totalScore:r.total_score,grade:r.grade_code,gradePoint:r.grade_point,
        classification:r.classification,publishedAt:r.published_at}))});
  }catch(error){next(error);}
});
