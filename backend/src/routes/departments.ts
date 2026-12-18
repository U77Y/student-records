import { Router } from 'express';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

export const departmentsRouter = Router();

departmentsRouter.get('/', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, code, name, description, is_active
       FROM departments
       WHERE institution_id = $1 AND is_active = TRUE
       ORDER BY name`,
      [req.session.user!.institutionId]
    );
    res.json({ departments: result.rows });
  } catch (error) { next(error); }
});

// Return only departments assigned to the authenticated user (used by HOD workspace).
departmentsRouter.get('/mine', requireAuth, async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT d.id, d.code, d.name, d.description, d.is_active
       FROM user_departments ud
       JOIN departments d ON d.id = ud.department_id
       WHERE ud.user_id = $1
         AND d.institution_id = $2
         AND d.is_active = TRUE
       ORDER BY d.name`,
      [req.session.user!.id, req.session.user!.institutionId]
    );
    res.json({ departments: result.rows });
  } catch (error) { next(error); }
});

const createSchema = z.object({
  code: z.string().trim().min(2).max(30).regex(/^[A-Za-z0-9_-]+$/),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(500).optional()
});

departmentsRouter.post('/', requireAuth, requirePermission('departments.create'), async (req, res, next) => {
  try {
    const parsed = createSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'INVALID_DEPARTMENT_INPUT' });
    const institutionId = req.session.user!.institutionId;
    const result = await pool.query(
      `INSERT INTO departments (institution_id, code, name, description, created_by)
       VALUES ($1, upper($2), $3, $4, $5)
       RETURNING id, code, name, description, is_active`,
      [institutionId, parsed.data.code, parsed.data.name, parsed.data.description ?? null, req.session.user!.id]
    );
    res.status(201).json({ department: result.rows[0] });
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ error: 'DEPARTMENT_CODE_ALREADY_EXISTS' });
    next(error);
  }
});
