import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../db';
import { requireAuth, requirePermission } from '../middleware/auth';

export const usersRouter = Router();

const accountSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(100).regex(/^[a-z0-9._-]+$/),
  fullName: z.string().trim().min(2).max(180),
  password: z.string().min(14).max(200),
  departmentId: z.string().uuid().optional(),
  roleCode: z.enum(['hod', 'staff']).default('staff')
});

const adminSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(100).regex(/^[a-z0-9._-]+$/),
  fullName: z.string().trim().min(2).max(180),
  password: z.string().min(14).max(200)
});

async function audit(client: any, institutionId: string, actorId: string, action: string, entityId: string, details: object = {}) {
  await client.query(
    `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, 'user', $4, $5::jsonb)`,
    [institutionId, actorId, action, entityId, JSON.stringify(details)]
  );
}

async function roleId(client: any, institutionId: string, code: string): Promise<string> {
  const result = await client.query(
    'SELECT id FROM roles WHERE institution_id = $1 AND code = $2',
    [institutionId, code]
  );
  if (!result.rows[0]) throw new Error('ROLE_NOT_CONFIGURED');
  return result.rows[0].id;
}

async function assignRole(client: any, userId: string, role: string, institutionId: string, actorId: string) {
  const id = await roleId(client, institutionId, role);
  await client.query(
    'INSERT INTO user_roles (user_id, role_id, assigned_by) VALUES ($1, $2, $3)',
    [userId, id, actorId]
  );
}

async function createAccount(client: any, args: {
  institutionId: string; username: string; fullName: string; password: string;
  roleCode: string; actorId: string; departmentId?: string;
}) {
  const hash = await bcrypt.hash(args.password, 12);
  const created = await client.query(
    `INSERT INTO users
       (institution_id, username, full_name, password_hash, status, is_active, created_by, approved_by, approved_at)
     VALUES ($1, $2, $3, $4, 'active', TRUE, $5, $5, NOW())
     RETURNING id, username, full_name, status, created_at`,
    [args.institutionId, args.username, args.fullName, hash, args.actorId]
  );
  const user = created.rows[0];
  await assignRole(client, user.id, args.roleCode, args.institutionId, args.actorId);
  if (args.departmentId) {
    await client.query(
      'INSERT INTO user_departments (user_id, department_id, assigned_by) VALUES ($1, $2, $3)',
      [user.id, args.departmentId, args.actorId]
    );
  }
  await audit(client, args.institutionId, args.actorId, 'account.created', user.id, {
    username: user.username, roleCode: args.roleCode, departmentId: args.departmentId ?? null
  });
  return user;
}

// Owner-only directory of administrator accounts. Never expose password hashes.
usersRouter.get('/admins', requireAuth, requirePermission('admins.read'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.full_name, u.status, u.created_at,
              creator.full_name AS created_by_name
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id AND r.institution_id = u.institution_id
       LEFT JOIN users creator ON creator.id = u.created_by
       WHERE u.institution_id = $1 AND r.code = 'admin'
       ORDER BY u.created_at DESC`,
      [req.session.user!.institutionId]
    );
    res.json({ admins: result.rows });
  } catch (error) { next(error); }
});

usersRouter.get('/admins/history', requireAuth, requirePermission('admins.read'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT a.id, a.action, a.entity_id, a.details, a.created_at,
              actor.full_name AS actor_name, target.username AS target_username,
              target.full_name AS target_name
       FROM audit_logs a
       LEFT JOIN users actor ON actor.id = a.actor_user_id
       LEFT JOIN users target ON target.id::text = a.entity_id
       WHERE a.institution_id = $1
         AND a.action = 'account.created'
         AND a.details->>'roleCode' = 'admin'
       ORDER BY a.created_at DESC
       LIMIT 100`,
      [req.session.user!.institutionId]
    );
    res.json({ history: result.rows });
  } catch (error) { next(error); }
});

// Administrator-only directory of staff and HOD accounts, scoped to the signed-in institution.
usersRouter.get('/staff', requireAuth, requirePermission('staff.read'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.username, u.full_name, u.status, u.created_at,
              r.code AS role_code, d.id AS department_id, d.name AS department_name
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id AND r.institution_id = u.institution_id
       LEFT JOIN user_departments ud ON ud.user_id = u.id
       LEFT JOIN departments d ON d.id = ud.department_id AND d.institution_id = u.institution_id
       WHERE u.institution_id = $1 AND r.code IN ('hod', 'staff')
       ORDER BY d.name NULLS LAST, u.full_name`,
      [req.session.user!.institutionId]
    );
    res.json({ staff: result.rows });
  } catch (error) { next(error); }
});

// Only the institution owner can create another administrator.
usersRouter.post('/admins', requireAuth, requirePermission('admins.create'), async (req, res, next) => {
  const parsed = adminSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_ACCOUNT_INPUT' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const user = await createAccount(client, {
      institutionId: actor.institutionId, actorId: actor.id,
      username: parsed.data.username, fullName: parsed.data.fullName,
      password: parsed.data.password, roleCode: 'admin'
    });
    await client.query('COMMIT');
    res.status(201).json({ user });
  } catch (error: any) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(409).json({ error: 'USERNAME_ALREADY_EXISTS' });
    next(error);
  } finally { client.release(); }
});

// Administrators create HOD/staff accounts. A department must belong to this institution.
usersRouter.post('/staff', requireAuth, requirePermission('staff.create'), async (req, res, next) => {
  const parsed = accountSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_ACCOUNT_INPUT' });
  const actor = req.session.user!;
  if (!parsed.data.departmentId) return res.status(400).json({ error: 'DEPARTMENT_REQUIRED' });
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const dept = await client.query(
      'SELECT id FROM departments WHERE id = $1 AND institution_id = $2 AND is_active = TRUE',
      [parsed.data.departmentId, actor.institutionId]
    );
    if (!dept.rowCount) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'INVALID_DEPARTMENT' });
    }
    const user = await createAccount(client, {
      institutionId: actor.institutionId, actorId: actor.id,
      username: parsed.data.username, fullName: parsed.data.fullName,
      password: parsed.data.password, roleCode: parsed.data.roleCode,
      departmentId: parsed.data.departmentId
    });
    await client.query('COMMIT');
    res.status(201).json({ user });
  } catch (error: any) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(409).json({ error: 'USERNAME_ALREADY_EXISTS' });
    next(error);
  } finally { client.release(); }
});

// HODs may request staff only for a department assigned to their own account.
const requestSchema = z.object({
  username: z.string().trim().toLowerCase().min(3).max(100).regex(/^[a-z0-9._-]+$/),
  fullName: z.string().trim().min(2).max(180),
  departmentId: z.string().uuid(),
  roleCode: z.literal('staff').default('staff'),
  reason: z.string().trim().max(500).optional()
});
usersRouter.post('/staff-requests', requireAuth, requirePermission('staff.request'), async (req, res, next) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_REQUEST_INPUT' });
  const actor = req.session.user!;
  if (!actor.departmentIds.includes(parsed.data.departmentId)) {
    return res.status(403).json({ error: 'DEPARTMENT_SCOPE_VIOLATION' });
  }
  try {
    const result = await pool.query(
      `INSERT INTO staff_account_requests
         (institution_id, requested_by, department_id, full_name, username, requested_role_code, reason)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING id, full_name, username, requested_role_code, status, created_at`,
      [actor.institutionId, actor.id, parsed.data.departmentId, parsed.data.fullName,
       parsed.data.username, parsed.data.roleCode, parsed.data.reason ?? null]
    );
    res.status(201).json({ request: result.rows[0] });
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ error: 'USERNAME_REQUEST_ALREADY_EXISTS' });
    next(error);
  }
});

// HODs can view only the staff-account requests they personally submitted.
usersRouter.get('/staff-requests/mine', requireAuth, requirePermission('staff.request'), async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const result = await pool.query(
      `SELECT r.id, r.full_name, r.username, r.requested_role_code, r.reason, r.status,
              r.department_id, d.name AS department_name, r.created_at,
              r.reviewed_at, reviewer.full_name AS reviewer_name
       FROM staff_account_requests r
       JOIN departments d ON d.id = r.department_id AND d.institution_id = r.institution_id
       LEFT JOIN users reviewer ON reviewer.id = r.reviewed_by
       WHERE r.institution_id = $1 AND r.requested_by = $2
       ORDER BY r.created_at DESC`,
      [actor.institutionId, actor.id]
    );
    res.json({ requests: result.rows });
  } catch (error) { next(error); }
});

usersRouter.get('/staff-requests', requireAuth, requirePermission('staff_requests.read'), async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.full_name, r.username, r.requested_role_code, r.reason, r.status,
              r.department_id, d.name AS department_name, r.created_at,
              u.full_name AS requested_by_name
       FROM staff_account_requests r
       JOIN departments d ON d.id = r.department_id AND d.institution_id = r.institution_id
       JOIN users u ON u.id = r.requested_by
       WHERE r.institution_id = $1
       ORDER BY r.created_at DESC`,
      [req.session.user!.institutionId]
    );
    res.json({ requests: result.rows });
  } catch (error) { next(error); }
});

const reviewSchema = z.object({
  decision: z.enum(['approve', 'reject']),
  initialPassword: z.string().min(14).max(200).optional()
});
usersRouter.post('/staff-requests/:requestId/review', requireAuth, requirePermission('staff_requests.review'), async (req, res, next) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success || (parsed.data.decision === 'approve' && !parsed.data.initialPassword)) {
    return res.status(400).json({ error: 'INVALID_REVIEW_INPUT' });
  }
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT * FROM staff_account_requests
       WHERE id = $1 AND institution_id = $2 AND status = 'pending'
       FOR UPDATE`,
      [req.params.requestId, actor.institutionId]
    );
    if (!found.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'PENDING_REQUEST_NOT_FOUND' });
    }
    const request = found.rows[0];
    let createdUser = null;
    if (parsed.data.decision === 'approve') {
      const dept = await client.query(
        'SELECT id FROM departments WHERE id = $1 AND institution_id = $2 AND is_active = TRUE',
        [request.department_id, actor.institutionId]
      );
      if (!dept.rowCount) {
        await client.query('ROLLBACK');
        return res.status(409).json({ error: 'REQUEST_DEPARTMENT_UNAVAILABLE' });
      }
      createdUser = await createAccount(client, {
        institutionId: actor.institutionId, actorId: actor.id,
        username: request.username, fullName: request.full_name,
        password: parsed.data.initialPassword!, roleCode: request.requested_role_code,
        departmentId: request.department_id
      });
    }
    await client.query(
      `UPDATE staff_account_requests SET status = $1, reviewed_by = $2, reviewed_at = NOW()
       WHERE id = $3`,
      [parsed.data.decision === 'approve' ? 'approved' : 'rejected', actor.id, request.id]
    );
    await audit(client, actor.institutionId, actor.id, parsed.data.decision === 'approve' ? 'staff_request.approved' : 'staff_request.rejected', request.id, {
      requestedUsername: request.username
    });
    await client.query('COMMIT');
    res.json({ status: parsed.data.decision === 'approve' ? 'approved' : 'rejected', user: createdUser });
  } catch (error: any) {
    await client.query('ROLLBACK');
    if (error.code === '23505') return res.status(409).json({ error: 'USERNAME_ALREADY_EXISTS' });
    next(error);
  } finally { client.release(); }
});
