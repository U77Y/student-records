import { Router } from 'express';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { pool } from '../db';
import { archivePasswordHash } from '../password-history';
import { requireAuth, requirePermission } from '../middleware/auth';

export const studentsRouter = Router();

const statusSchema = z.enum(['enrolled', 'deferred', 'withdrawn', 'completed']);
const createSchema = z.object({
  registrationNumber: z.string().trim().min(2).max(100).transform((value) => value.toUpperCase()),
  nactvetNumber: z.string().trim().min(1).max(100).transform(value => value.toUpperCase()).optional().nullable(),
  firstName: z.string().trim().min(1).max(100),
  middleName: z.string().trim().max(100).optional().nullable(),
  lastName: z.string().trim().min(1).max(100),
  campusName: z.string().trim().min(2).max(180),
  programmeName: z.string().trim().min(2).max(180),
  cohortYear: z.number().int().min(2000).max(2200),
  studentStatus: statusSchema.default('enrolled')
}).strict();

const updateSchema = createSchema;

const studentSelect = `
  SELECT s.id, s.nemahai_student_id, s.nactvet_number, s.registration_number, s.first_name, s.middle_name, s.last_name,
         s.student_status, s.created_at, s.updated_at,
         p.campus_name, p.programme_name, p.cohort_year,
         p.effective_from AS placement_effective_from,
         portal_user.id AS portal_account_id, portal_user.username AS portal_username
  FROM student_records s
  LEFT JOIN student_placements p
    ON p.student_id = s.id AND p.institution_id = s.institution_id
   AND p.effective_to IS NULL
  LEFT JOIN users portal_user
    ON portal_user.student_id = s.id AND portal_user.institution_id = s.institution_id
`;

function toStudent(row: any) {
  return {
    id: row.id,
    studentId: row.nemahai_student_id,
    nactvetNumber: row.nactvet_number,
    registrationNumber: row.registration_number,
    firstName: row.first_name,
    middleName: row.middle_name,
    lastName: row.last_name,
    studentStatus: row.student_status,
    campusName: row.campus_name,
    programmeName: row.programme_name,
    cohortYear: row.cohort_year === null ? null : Number(row.cohort_year),
    placementEffectiveFrom: row.placement_effective_from,
    portalAccountExists: Boolean(row.portal_account_id),
    portalUsername: row.portal_username || null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

studentsRouter.get('/', requireAuth, requirePermission('students.read'), async (req, res, next) => {
  try {
    const query = typeof req.query.q === 'string' ? req.query.q.trim().slice(0, 100) : '';
    const limitRaw = Number(req.query.limit ?? 50);
    const offsetRaw = Number(req.query.offset ?? 0);
    const limit = Number.isInteger(limitRaw) ? Math.min(Math.max(limitRaw, 1), 100) : 50;
    const offset = Number.isInteger(offsetRaw) ? Math.max(offsetRaw, 0) : 0;
    const institutionId = req.session.user!.institutionId;
    const result = await pool.query(
      `${studentSelect}
       WHERE s.institution_id = $1
         AND ($2::text = '' OR
              s.registration_number ILIKE '%' || $2 || '%' OR
              s.nemahai_student_id ILIKE '%' || $2 || '%' OR
              COALESCE(s.nactvet_number, '') ILIKE '%' || $2 || '%' OR
              s.first_name ILIKE '%' || $2 || '%' OR
              COALESCE(s.middle_name, '') ILIKE '%' || $2 || '%' OR
              s.last_name ILIKE '%' || $2 || '%' OR
              p.campus_name ILIKE '%' || $2 || '%' OR
              p.programme_name ILIKE '%' || $2 || '%')
       ORDER BY s.created_at DESC, s.registration_number
       LIMIT $3 OFFSET $4`,
      [institutionId, query, limit, offset]
    );
    const count = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM student_records s
       LEFT JOIN student_placements p
         ON p.student_id = s.id AND p.institution_id = s.institution_id AND p.effective_to IS NULL
       WHERE s.institution_id = $1
         AND ($2::text = '' OR
              s.registration_number ILIKE '%' || $2 || '%' OR
              s.nemahai_student_id ILIKE '%' || $2 || '%' OR
              COALESCE(s.nactvet_number, '') ILIKE '%' || $2 || '%' OR
              s.first_name ILIKE '%' || $2 || '%' OR
              COALESCE(s.middle_name, '') ILIKE '%' || $2 || '%' OR
              s.last_name ILIKE '%' || $2 || '%' OR
              p.campus_name ILIKE '%' || $2 || '%' OR
              p.programme_name ILIKE '%' || $2 || '%')`,
      [institutionId, query]
    );
    res.json({ students: result.rows.map(toStudent), total: count.rows[0].total, limit, offset });
  } catch (error) { next(error); }
});

studentsRouter.get('/:id', requireAuth, requirePermission('students.read'), async (req, res, next) => {
  try {
    const id = z.string().uuid().safeParse(req.params.id);
    if (!id.success) return res.status(400).json({ error: 'INVALID_STUDENT_ID' });
    const result = await pool.query(
      `${studentSelect}
       WHERE s.id = $1 AND s.institution_id = $2`,
      [id.data, req.session.user!.institutionId]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
    res.json({ student: toStudent(result.rows[0]) });
  } catch (error) { next(error); }
});

studentsRouter.post('/', requireAuth, requirePermission('students.create'), async (req, res, next) => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_STUDENT_INPUT' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const inserted = await client.query(
      `INSERT INTO student_records
         (institution_id, registration_number, nactvet_number, first_name, middle_name, last_name,
          student_status, created_by, updated_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$8)
       RETURNING id,nemahai_student_id`,
      [actor.institutionId, parsed.data.registrationNumber, parsed.data.nactvetNumber || null,
       parsed.data.firstName, parsed.data.middleName || null, parsed.data.lastName, parsed.data.studentStatus, actor.id]
    );
    const studentId = inserted.rows[0].id;
    await client.query(
      `INSERT INTO student_placements
         (institution_id, student_id, campus_name, programme_name, cohort_year, created_by)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [actor.institutionId, studentId, parsed.data.campusName, parsed.data.programmeName,
       parsed.data.cohortYear, actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'student.registered','student',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, studentId, JSON.stringify({ registrationNumber: parsed.data.registrationNumber, nemahaiStudentId: inserted.rows[0].nemahai_student_id, nactvetNumber: parsed.data.nactvetNumber || null })]
    );
    const result = await client.query(
      `${studentSelect} WHERE s.id = $1 AND s.institution_id = $2`,
      [studentId, actor.institutionId]
    );
    await client.query('COMMIT');
    res.status(201).json({ student: toStudent(result.rows[0]) });
  } catch (error: any) {
    try { await client.query('ROLLBACK'); } catch {}
    if (error.code === '23505' && error.constraint === 'student_records_registration_unique') {
      return res.status(409).json({ error: 'REGISTRATION_NUMBER_ALREADY_EXISTS' });
    }
    if (error.code === '23505' && error.constraint === 'student_records_nactvet_number_unique') {
      return res.status(409).json({ error: 'NACTVET_NUMBER_ALREADY_LINKED' });
    }
    next(error);
  } finally { client.release(); }
});

studentsRouter.patch('/:id', requireAuth, requirePermission('students.update'), async (req, res, next) => {
  const id = z.string().uuid().safeParse(req.params.id);
  if (!id.success) return res.status(400).json({ error: 'INVALID_STUDENT_ID' });
  const parsed = updateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_STUDENT_INPUT' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query(
      `SELECT s.id, s.registration_number, s.nactvet_number, s.first_name, s.middle_name, s.last_name,
              s.student_status, p.campus_name, p.programme_name, p.cohort_year
       FROM student_records s
       JOIN student_placements p ON p.student_id = s.id AND p.institution_id = s.institution_id
         AND p.effective_to IS NULL
       WHERE s.id = $1 AND s.institution_id = $2
       FOR UPDATE OF s, p`,
      [id.data, actor.institutionId]
    );
    if (!existing.rows[0]) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
    }
    const before = existing.rows[0];
    await client.query(
      `UPDATE student_records
       SET registration_number = $3, nactvet_number = $4, first_name = $5, middle_name = $6, last_name = $7,
           student_status = $8, updated_by = $9, updated_at = NOW()
       WHERE id = $1 AND institution_id = $2`,
      [id.data, actor.institutionId, parsed.data.registrationNumber, parsed.data.nactvetNumber || null,
       parsed.data.firstName, parsed.data.middleName || null, parsed.data.lastName, parsed.data.studentStatus, actor.id]
    );
    const placementChanged = before.campus_name !== parsed.data.campusName ||
      before.programme_name !== parsed.data.programmeName ||
      Number(before.cohort_year) !== parsed.data.cohortYear;
    if (placementChanged) {
      await client.query(
        `UPDATE student_placements SET effective_to = clock_timestamp()
         WHERE student_id = $1 AND institution_id = $2 AND effective_to IS NULL`,
        [id.data, actor.institutionId]
      );
      await client.query(
        `INSERT INTO student_placements
           (institution_id, student_id, campus_name, programme_name, cohort_year, effective_from, created_by)
         VALUES ($1,$2,$3,$4,$5,clock_timestamp(),$6)`,
        [actor.institutionId, id.data, parsed.data.campusName, parsed.data.programmeName,
         parsed.data.cohortYear, actor.id]
      );
    }
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'student.updated','student',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, id.data, JSON.stringify({
        registrationNumberChanged: before.registration_number !== parsed.data.registrationNumber,
        nactvetNumberChanged: before.nactvet_number !== (parsed.data.nactvetNumber || null),
        placementChanged,
        statusChanged: before.student_status !== parsed.data.studentStatus
      })]
    );
    const result = await client.query(
      `${studentSelect} WHERE s.id = $1 AND s.institution_id = $2`,
      [id.data, actor.institutionId]
    );
    await client.query('COMMIT');
    res.json({ student: toStudent(result.rows[0]) });
  } catch (error: any) {
    try { await client.query('ROLLBACK'); } catch {}
    if (error.code === '23505' && error.constraint === 'student_records_registration_unique') {
      return res.status(409).json({ error: 'REGISTRATION_NUMBER_ALREADY_EXISTS' });
    }
    if (error.code === '23505' && error.constraint === 'student_records_nactvet_number_unique') {
      return res.status(409).json({ error: 'NACTVET_NUMBER_ALREADY_LINKED' });
    }
    next(error);
  } finally { client.release(); }
});

studentsRouter.post('/:id/portal-account', requireAuth, requirePermission('students.portal.manage'), async (req, res, next) => {
  const studentId = z.string().uuid().safeParse(req.params.id);
  if (!studentId.success) return res.status(400).json({ error: 'INVALID_STUDENT_ID' });
  const actor = req.session.user!;
  const temporaryPassword = randomBytes(18).toString('base64url');
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const student = await client.query(
      `SELECT id, nemahai_student_id, first_name, middle_name, last_name
       FROM student_records
       WHERE id = $1 AND institution_id = $2
       FOR UPDATE`,
      [studentId.data, actor.institutionId]
    );
    if (!student.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'STUDENT_NOT_FOUND' });
    }
    const existing = await client.query(
      'SELECT id FROM users WHERE institution_id = $1 AND student_id = $2 FOR UPDATE',
      [actor.institutionId, studentId.data]
    );
    if (existing.rowCount) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'STUDENT_PORTAL_ACCOUNT_ALREADY_EXISTS' });
    }
    const role = await client.query(
      "SELECT id FROM roles WHERE institution_id = $1 AND code = 'student'",
      [actor.institutionId]
    );
    if (!role.rowCount) {
      await client.query('ROLLBACK');
      return res.status(503).json({ error: 'STUDENT_PORTAL_ROLE_NOT_CONFIGURED' });
    }
    const row = student.rows[0];
    const fullName = [row.first_name, row.middle_name, row.last_name].filter(Boolean).join(' ');
    const account = await client.query(
      `INSERT INTO users
         (institution_id, username, full_name, password_hash, status, is_active,
          must_change_password, created_by, student_id)
       VALUES ($1,$2,$3,$4,'active',TRUE,TRUE,$5,$6)
       RETURNING id, username`,
      [actor.institutionId, row.nemahai_student_id, fullName, passwordHash, actor.id, studentId.data]
    );
    await client.query(
      `INSERT INTO user_roles (user_id, role_id, institution_id, assigned_by)
       VALUES ($1,$2,$3,$4)`,
      [account.rows[0].id, role.rows[0].id, actor.institutionId, actor.id]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'student.portal_account.created','student_portal_account',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, account.rows[0].id, JSON.stringify({
        studentId: studentId.data, nemahaiStudentId: row.nemahai_student_id,
        username: account.rows[0].username, mustChangePassword: true
      })]
    );
    await client.query('COMMIT');
    res.status(201).json({
      account: {
        id: account.rows[0].id,
        username: account.rows[0].username,
        studentId: row.nemahai_student_id,
        mustChangePassword: true
      },
      temporaryPassword
    });
  } catch (error: any) {
    await client.query('ROLLBACK');
    if (error.code === '23505' && error.constraint === 'users_student_portal_account_unique') {
      return res.status(409).json({ error: 'STUDENT_PORTAL_ACCOUNT_ALREADY_EXISTS' });
    }
    next(error);
  } finally {
    client.release();
  }
});

studentsRouter.post('/:id/portal-account/reset', requireAuth, requirePermission('students.portal.manage'), async (req, res, next) => {
  const studentId = z.string().uuid().safeParse(req.params.id);
  if (!studentId.success) return res.status(400).json({ error: 'INVALID_STUDENT_ID' });
  const actor = req.session.user!;
  const temporaryPassword = randomBytes(18).toString('base64url');
  const passwordHash = await bcrypt.hash(temporaryPassword, 12);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const account = await client.query(
      `SELECT u.id, u.username, u.password_hash, s.nemahai_student_id
       FROM users u
       JOIN student_records s ON s.id = u.student_id AND s.institution_id = u.institution_id
       WHERE u.institution_id = $1 AND u.student_id = $2
       FOR UPDATE OF u`,
      [actor.institutionId, studentId.data]
    );
    if (!account.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'STUDENT_PORTAL_ACCOUNT_NOT_FOUND' });
    }
    const row = account.rows[0];
    await archivePasswordHash(client, row.id, actor.institutionId, row.password_hash);
    await client.query(
      `UPDATE users SET password_hash = $1, must_change_password = TRUE,
         password_changed_at = NOW(), updated_at = NOW()
       WHERE id = $2 AND institution_id = $3`,
      [passwordHash, row.id, actor.institutionId]
    );
    await client.query(
      "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1",
      [row.id]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1,$2,'student.portal_account.password_reset','student_portal_account',$3,$4::jsonb)`,
      [actor.institutionId, actor.id, row.id, JSON.stringify({
        studentId: studentId.data, username: row.username, mustChangePassword: true
      })]
    );
    await client.query('COMMIT');
    res.json({
      account: { id: row.id, username: row.username, studentId: row.nemahai_student_id, mustChangePassword: true },
      temporaryPassword
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});
