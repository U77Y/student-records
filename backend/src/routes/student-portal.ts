import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth } from '../middleware/auth';
import { semesterFinancialStatus } from './academic';

export const studentPortalRouter = Router();
studentPortalRouter.use(requireAuth);

function studentActor(req: Request, res: Response) {
  const actor = req.session.user!;
  if (!actor.roleCodes.includes('student') ||
      !actor.permissions.includes('student.portal.access') ||
      !actor.studentId) {
    res.status(403).json({ error: 'STUDENT_PORTAL_ACCESS_REQUIRED' });
    return null;
  }
  return actor;
}

studentPortalRouter.get('/me', async (req, res, next) => {
  const actor = studentActor(req, res);
  if (!actor) return;
  try {
    const result = await pool.query(
      `SELECT s.id,s.nemahai_student_id,s.nactvet_number,s.registration_number,
              s.first_name,s.middle_name,s.last_name,s.student_status,
              p.campus_name,p.programme_name,p.cohort_year
       FROM student_records s
       LEFT JOIN student_placements p
         ON p.student_id=s.id AND p.institution_id=s.institution_id AND p.effective_to IS NULL
       WHERE s.id=$1 AND s.institution_id=$2`,
      [actor.studentId, actor.institutionId]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'STUDENT_RECORD_NOT_FOUND' });
    const row = result.rows[0];
    res.json({ student: {
      studentRecordId: row.id,
      studentId: row.nemahai_student_id,
      nactvetNumber: row.nactvet_number,
      registrationNumber: row.registration_number,
      fullName: [row.first_name,row.middle_name,row.last_name].filter(Boolean).join(' '),
      studentStatus: row.student_status,
      campusName: row.campus_name,
      programmeName: row.programme_name,
      cohortYear: row.cohort_year === null ? null : Number(row.cohort_year)
    }});
  } catch (error) { next(error); }
});

studentPortalRouter.get('/semesters', async (req, res, next) => {
  const actor = studentActor(req, res);
  if (!actor) return;
  const client = await pool.connect();
  try {
    const enrollments = await client.query(
      `SELECT academic_year,semester_number
       FROM academic_semester_enrollments
       WHERE institution_id=$1 AND student_id=$2
       ORDER BY academic_year DESC,semester_number DESC
       LIMIT 30`,
      [actor.institutionId, actor.studentId]
    );
    const semesters = await Promise.all(enrollments.rows.map(async (enrollment: any) => {
      const academicYear = enrollment.academic_year;
      const semesterNumber = Number(enrollment.semester_number);
      const status = await semesterFinancialStatus(
        client, actor.institutionId, actor.studentId!, academicYear, semesterNumber
      );
      const exam = await client.query(
        `SELECT id,exam_number,issued_at
         FROM student_exam_numbers
         WHERE institution_id=$1 AND student_id=$2 AND academic_year=$3 AND semester_number=$4`,
        [actor.institutionId, actor.studentId, academicYear, semesterNumber]
      );
      const eligibleToPrintSlip = Boolean(status && status.schoolFeeSatisfied && status.paidInFull && exam.rowCount);
      return {
        ...status,
        examNumber: exam.rows[0] || null,
        eligibleToPrintSlip,
        financeMessage: status?.schoolFeeSatisfied && status?.paidInFull
          ? 'Financial clearance met.'
          : !status?.schoolFeeSatisfied
            ? 'School fee must be paid before proceeding. Nenda kwa Mhasibu / Finance.'
            : 'Nenda kwa Mhasibu / Finance.'
      };
    }));
    res.json({ semesters });
  } catch (error) { next(error); }
  finally { client.release(); }
});
studentPortalRouter.post('/exam-slips/:id/print', async (req, res, next) => {
  const actor = studentActor(req, res);
  if (!actor) return;
  const parsedId = z.string().uuid().safeParse(req.params.id);
  if (!parsedId.success) return res.status(400).json({ error: 'INVALID_EXAM_NUMBER_ID' });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const exam = await client.query(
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
       WHERE x.id=$1 AND x.student_id=$2 AND x.institution_id=$3
       FOR UPDATE OF x`,
      [parsedId.data, actor.studentId, actor.institutionId]
    );
    if (!exam.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'EXAM_NUMBER_NOT_FOUND' });
    }
    const row = exam.rows[0];
    const status = await semesterFinancialStatus(
      client, actor.institutionId, actor.studentId!, row.academic_year, Number(row.semester_number)
    );
    if (!status || !status.schoolFeeSatisfied || !status.paidInFull) {
      await client.query('ROLLBACK');
      return res.status(402).json({
        error: 'EXAM_SLIP_PAYMENT_LIMIT_NOT_MET',
        message: 'Nenda kwa Mhasibu / Finance. Exam slip printing requires the full semester payment limit.',
        requiredPaymentLimit: status?.requiredPaymentLimit || null,
        verifiedPaidAmount: status?.verifiedPaidAmount || null
      });
    }
    const event = await client.query(
      `INSERT INTO exam_slip_print_events(institution_id,exam_number_id,student_id,printed_by)
       VALUES($1,$2,$3,$4) RETURNING printed_at`,
      [actor.institutionId,row.id,actor.studentId,actor.id]
    );
    const count = await client.query(
      'SELECT COUNT(*)::int AS print_count FROM exam_slip_print_events WHERE institution_id=$1 AND exam_number_id=$2',
      [actor.institutionId,row.id]
    );
    await client.query(
      `INSERT INTO audit_logs(institution_id,actor_user_id,action,entity_type,entity_id,details)
       VALUES($1,$2,'academic.exam_slip.printed_by_student','student_exam_number',$3,$4::jsonb)`,
      [actor.institutionId,actor.id,row.id,JSON.stringify({
        studentId:actor.studentId,examNumber:row.exam_number,
        academicYear:row.academic_year,semesterNumber:Number(row.semester_number),
        requiredPaymentLimit:status.requiredPaymentLimit,verifiedPaidAmount:status.verifiedPaidAmount,
        printedAt:event.rows[0].printed_at,channel:'student_portal'
      })]
    );
    await client.query('COMMIT');
    res.json({ slip: {
      examNumberId:row.id,examNumber:row.exam_number,issuedAt:row.issued_at,
      printedAt:event.rows[0].printed_at,printCount:count.rows[0].print_count,
      studentId:row.nemahai_student_id,registrationNumber:row.registration_number,
      nactvetNumber:row.nactvet_number,fullName:row.student_name,
      programmeName:row.programme_name,campusName:row.campus_name,
      yearOfStudy:Number(row.year_of_study),
      academicYear:row.academic_year,semesterNumber:Number(row.semester_number),
      requiredPaymentLimit:status.requiredPaymentLimit,verifiedPaidAmount:status.verifiedPaidAmount
    }});
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    next(error);
  } finally { client.release(); }
});
