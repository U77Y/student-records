import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { pool } from '../db';
import { findUserSessionByKey, listActiveUserSessions } from '../session-management';
import { requireAuth, requirePermission } from '../middleware/auth';
import { archivePasswordHash, passwordWasRecentlyUsed } from '../password-history';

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
    'INSERT INTO user_roles (user_id, role_id, institution_id, assigned_by) VALUES ($1, $2, $3, $4)',
    [userId, id, institutionId, actorId]
  );
}

async function createAccount(client: any, args: {
  institutionId: string; username: string; fullName: string; password: string;
  roleCode: string; actorId: string; departmentId?: string;
}) {
  const hash = await bcrypt.hash(args.password, 12);
  const created = await client.query(
    `INSERT INTO users
       (institution_id, username, full_name, password_hash, status, is_active, must_change_password, created_by, approved_by, approved_at)
     VALUES ($1, $2, $3, $4, 'active', TRUE, TRUE, $5, $5, NOW())
     RETURNING id, username, full_name, status, must_change_password, created_at`,
    [args.institutionId, args.username, args.fullName, hash, args.actorId]
  );
  const user = created.rows[0];
  await assignRole(client, user.id, args.roleCode, args.institutionId, args.actorId);
  if (args.departmentId) {
    await client.query(
      'INSERT INTO user_departments (user_id, department_id, institution_id, assigned_by) VALUES ($1, $2, $3, $4)',
      [user.id, args.departmentId, args.institutionId, args.actorId]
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
       WHERE id = $3 AND institution_id = $4`,
      [parsed.data.decision === 'approve' ? 'approved' : 'rejected', actor.id, request.id, actor.institutionId]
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


// Password reset requests are self-service requests; the requester cannot set a new password.
const passwordResetRequestSchema = z.object({
  reason: z.string().trim().min(5).max(500)
});
usersRouter.post('/password-reset-requests', requireAuth, requirePermission('password_reset.request'), async (req, res, next) => {
  const parsed = passwordResetRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PASSWORD_RESET_REQUEST' });
  const actor = req.session.user!;
  try {
    const result = await pool.query(
      `INSERT INTO password_reset_requests (institution_id, requested_by, target_user_id, reason)
       VALUES ($1, $2, $2, $3)
       RETURNING id, reason, status, created_at`,
      [actor.institutionId, actor.id, parsed.data.reason]
    );
    await pool.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, 'password_reset.requested', 'password_reset_request', $3, $4::jsonb)`,
      [actor.institutionId, actor.id, result.rows[0].id, JSON.stringify({ targetUserId: actor.id })]
    );
    res.status(201).json({ request: result.rows[0] });
  } catch (error: any) {
    if (error.code === '23505') return res.status(409).json({ error: 'PASSWORD_RESET_ALREADY_PENDING' });
    next(error);
  }
});

// Owner sees admin reset requests; Admin sees HOD/staff requests. No cross-level access.
usersRouter.get('/password-reset-requests', requireAuth, async (req, res, next) => {
  const actor = req.session.user!;
  const allowedRoles: string[] = [];
  if (actor.roleCodes.includes('owner') && actor.permissions.includes('password_reset.review_admin')) {
    allowedRoles.push('admin');
  }
  if (actor.roleCodes.includes('admin') && actor.permissions.includes('password_reset.review_staff')) {
    allowedRoles.push('hod', 'staff');
  }
  if (!allowedRoles.length) return res.status(403).json({ error: 'INSUFFICIENT_PERMISSION' });
  try {
    const result = await pool.query(
      `SELECT pr.id, pr.reason, pr.status, pr.created_at,
              target.id AS target_user_id, target.username AS target_username,
              target.full_name AS target_full_name, target_role.code AS target_role,
              requester.full_name AS requester_name
       FROM password_reset_requests pr
       JOIN users target ON target.id = pr.target_user_id AND target.institution_id = pr.institution_id
       JOIN user_roles target_ur ON target_ur.user_id = target.id
       JOIN roles target_role ON target_role.id = target_ur.role_id
         AND target_role.institution_id = target.institution_id
       JOIN users requester ON requester.id = pr.requested_by
         AND requester.institution_id = pr.institution_id
       WHERE pr.institution_id = $1
         AND pr.status = 'pending'
         AND target_role.code = ANY($2::text[])
       ORDER BY pr.created_at ASC`,
      [actor.institutionId, allowedRoles]
    );
    res.json({ requests: result.rows });
  } catch (error) { next(error); }
});

const passwordResetReviewSchema = z.object({
  decision: z.enum(['approve', 'reject']),
  newPassword: z.string().min(14).max(200).optional()
});
usersRouter.post('/password-reset-requests/:requestId/review', requireAuth, async (req, res, next) => {
  const parsed = passwordResetReviewSchema.safeParse(req.body);
  if (!parsed.success || (parsed.data.decision === 'approve' && !parsed.data.newPassword)) {
    return res.status(400).json({ error: 'INVALID_PASSWORD_RESET_REVIEW' });
  }
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT pr.*, target.username, target.password_hash, target_role.code AS target_role
       FROM password_reset_requests pr
       JOIN users target ON target.id = pr.target_user_id AND target.institution_id = pr.institution_id
       JOIN user_roles ur ON ur.user_id = target.id
       JOIN roles target_role ON target_role.id = ur.role_id
         AND target_role.institution_id = target.institution_id
       WHERE pr.id = $1 AND pr.institution_id = $2 AND pr.status = 'pending'
       FOR UPDATE OF pr, target`,
      [req.params.requestId, actor.institutionId]
    );
    if (!found.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'PENDING_PASSWORD_RESET_NOT_FOUND' });
    }
    const reset = found.rows[0];
    if (reset.requested_by === actor.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'CANNOT_APPROVE_OWN_REQUEST' });
    }
    const canReviewAdmin = reset.target_role === 'admin'
      && actor.roleCodes.includes('owner')
      && actor.permissions.includes('password_reset.review_admin');
    const canReviewStaff = ['hod', 'staff'].includes(reset.target_role)
      && actor.roleCodes.includes('admin')
      && actor.permissions.includes('password_reset.review_staff');
    if (!canReviewAdmin && !canReviewStaff) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'PASSWORD_RESET_REVIEW_FORBIDDEN' });
    }

    if (parsed.data.decision === 'approve') {
      if (await passwordWasRecentlyUsed(client, reset.target_user_id, actor.institutionId, parsed.data.newPassword!, reset.password_hash)) {
        await client.query('ROLLBACK');
        return res.status(400).json({ error: 'PASSWORD_REUSE_NOT_ALLOWED' });
      }
      await archivePasswordHash(client, reset.target_user_id, actor.institutionId, reset.password_hash);
      const passwordHash = await bcrypt.hash(parsed.data.newPassword!, 12);
      await client.query(
        'UPDATE users SET password_hash = $1, must_change_password = TRUE, password_changed_at = NOW(), updated_at = NOW() WHERE id = $2 AND institution_id = $3',
        [passwordHash, reset.target_user_id, actor.institutionId]
      );
      // Invalidate every existing session for the account, including other devices.
      await client.query(
        "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1",
        [reset.target_user_id]
      );
    }
    await client.query(
      `UPDATE password_reset_requests
       SET status = $1, reviewed_by = $2, reviewed_at = NOW()
       WHERE id = $3`,
      [parsed.data.decision === 'approve' ? 'approved' : 'rejected', actor.id, reset.id]
    );
    await audit(client, actor.institutionId, actor.id,
      parsed.data.decision === 'approve' ? 'password_reset.approved' : 'password_reset.rejected',
      reset.id, { targetUserId: reset.target_user_id, targetRole: reset.target_role });
    await client.query('COMMIT');
    res.json({ status: parsed.data.decision === 'approve' ? 'approved' : 'rejected' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});


// MFA recovery is a separate approval path; it never reveals or reissues authenticator secrets.
usersRouter.get('/mfa-reset-requests', requireAuth, async (req, res, next) => {
  const actor = req.session.user!;
  const allowedRoles: string[] = [];
  if (actor.roleCodes.includes('owner') && actor.permissions.includes('mfa.reset.review_admin')) {
    allowedRoles.push('admin');
  }
  if (actor.roleCodes.includes('admin') && actor.permissions.includes('mfa.reset.review_staff')) {
    allowedRoles.push('hod', 'staff');
  }
  if (!allowedRoles.length) return res.status(403).json({ error: 'MFA_RECOVERY_REVIEW_FORBIDDEN' });
  try {
    const result = await pool.query(
      `SELECT mr.id, mr.reason, mr.created_at,
              target.id AS target_user_id, target.username AS target_username,
              target.full_name AS target_full_name, target_role.code AS target_role
       FROM mfa_reset_requests mr
       JOIN users target ON target.id = mr.target_user_id AND target.institution_id = mr.institution_id
       JOIN user_roles target_ur ON target_ur.user_id = target.id
       JOIN roles target_role ON target_role.id = target_ur.role_id
         AND target_role.institution_id = target.institution_id
       WHERE mr.institution_id = $1 AND mr.status = 'pending'
         AND target_role.code = ANY($2::text[])
       ORDER BY mr.created_at ASC`,
      [actor.institutionId, allowedRoles]
    );
    res.json({ requests: result.rows });
  } catch (error) { next(error); }
});

const mfaResetReviewSchema = z.object({ decision: z.enum(['approve', 'reject']) });
usersRouter.post('/mfa-reset-requests/:requestId/review', requireAuth, async (req, res, next) => {
  const parsed = mfaResetReviewSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_MFA_RECOVERY_REVIEW' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      `SELECT mr.*, target.username, target_role.code AS target_role
       FROM mfa_reset_requests mr
       JOIN users target ON target.id = mr.target_user_id AND target.institution_id = mr.institution_id
       JOIN user_roles ur ON ur.user_id = target.id
       JOIN roles target_role ON target_role.id = ur.role_id
         AND target_role.institution_id = target.institution_id
       WHERE mr.id = $1 AND mr.institution_id = $2 AND mr.status = 'pending'
       FOR UPDATE OF mr, target`,
      [req.params.requestId, actor.institutionId]
    );
    if (!found.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'PENDING_MFA_RECOVERY_NOT_FOUND' });
    }
    const recovery = found.rows[0];
    if (recovery.target_user_id === actor.id) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'CANNOT_REVIEW_OWN_MFA_RECOVERY' });
    }
    const canReviewAdmin = recovery.target_role === 'admin'
      && actor.roleCodes.includes('owner')
      && actor.permissions.includes('mfa.reset.review_admin');
    const canReviewStaff = ['hod', 'staff'].includes(recovery.target_role)
      && actor.roleCodes.includes('admin')
      && actor.permissions.includes('mfa.reset.review_staff');
    if (!canReviewAdmin && !canReviewStaff) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'MFA_RECOVERY_REVIEW_FORBIDDEN' });
    }

    if (parsed.data.decision === 'approve') {
      await client.query(
        `UPDATE users
         SET mfa_enabled = FALSE, mfa_secret_encrypted = NULL,
             mfa_pending_secret_encrypted = NULL, mfa_pending_secret_created_at = NULL, mfa_enabled_at = NULL, mfa_last_totp_step = NULL,
             updated_at = NOW()
         WHERE id = $1 AND institution_id = $2`,
        [recovery.target_user_id, actor.institutionId]
      );
      await client.query(
        'DELETE FROM user_mfa_recovery_codes WHERE user_id = $1 AND institution_id = $2',
        [recovery.target_user_id, actor.institutionId]
      );
      await client.query(
        "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1",
        [recovery.target_user_id]
      );
    }
    await client.query(
      `UPDATE mfa_reset_requests
       SET status = $1, reviewed_by = $2, reviewed_at = NOW()
       WHERE id = $3`,
      [parsed.data.decision === 'approve' ? 'approved' : 'rejected', actor.id, recovery.id]
    );
    await audit(client, actor.institutionId, actor.id,
      parsed.data.decision === 'approve' ? 'mfa.recovery_approved' : 'mfa.recovery_rejected',
      recovery.id, {
        targetUserId: recovery.target_user_id,
        targetUsername: recovery.username,
        targetRole: recovery.target_role
      });
    await client.query('COMMIT');
    res.json({ status: parsed.data.decision === 'approve' ? 'approved' : 'rejected' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});

// Account lifecycle: Owner controls Admin accounts; Admin controls HOD/Staff accounts.
const accountStatusSchema = z.object({ status: z.enum(['active', 'suspended']) });
usersRouter.patch('/:userId/status', requireAuth, async (req, res, next) => {
  const parsed = accountStatusSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_ACCOUNT_STATUS' });
  const actor = req.session.user!;
  if (req.params.userId === actor.id) {
    return res.status(403).json({ error: 'CANNOT_CHANGE_OWN_ACCOUNT_STATUS' });
  }
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const target = await client.query(
      `SELECT u.id, u.username, u.full_name, u.status, r.code AS role_code
       FROM users u
       JOIN user_roles ur ON ur.user_id = u.id
       JOIN roles r ON r.id = ur.role_id AND r.institution_id = u.institution_id
       WHERE u.id = $1 AND u.institution_id = $2
       FOR UPDATE OF u`,
      [req.params.userId, actor.institutionId]
    );
    if (!target.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
    }
    const account = target.rows[0];
    const canManageAdmin = account.role_code === 'admin'
      && actor.roleCodes.includes('owner')
      && actor.permissions.includes('accounts.status.manage_admin');
    const canManageStaff = ['hod', 'staff'].includes(account.role_code)
      && actor.roleCodes.includes('admin')
      && actor.permissions.includes('accounts.status.manage_staff');
    if (!canManageAdmin && !canManageStaff) {
      await client.query('ROLLBACK');
      return res.status(403).json({ error: 'ACCOUNT_STATUS_CHANGE_FORBIDDEN' });
    }
    const nextStatus = parsed.data.status;
    await client.query(
      'UPDATE users SET status = $1, is_active = $2, updated_at = NOW() WHERE id = $3 AND institution_id = $4',
      [nextStatus, nextStatus === 'active', account.id, actor.institutionId]
    );
    if (nextStatus === 'suspended') {
      await client.query(
        "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1",
        [account.id]
      );
    }
    await audit(client, actor.institutionId, actor.id,
      nextStatus === 'suspended' ? 'account.suspended' : 'account.reactivated',
      account.id, { username: account.username, roleCode: account.role_code });
    await client.query('COMMIT');
    res.json({ user: { id: account.id, username: account.username, fullName: account.full_name, status: nextStatus } });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});



const managedSessionKeySchema = z.string().regex(/^[a-f0-9]{64}$/);

async function findManageableSessionTarget(actor: any, targetUserId: string) {
  if (targetUserId === actor.id) return { forbidden: true as const };
  const result = await pool.query(
    `SELECT u.id, u.username, array_agg(DISTINCT r.code) AS role_codes
     FROM users u
     JOIN user_roles ur ON ur.user_id = u.id
     JOIN roles r ON r.id = ur.role_id AND r.institution_id = u.institution_id
     WHERE u.id = $1 AND u.institution_id = $2
     GROUP BY u.id, u.username`,
    [targetUserId, actor.institutionId]
  );
  if (!result.rowCount) return { missing: true as const };
  const target = result.rows[0];
  const roles: string[] = target.role_codes ?? [];
  const canManageAdmin = roles.length === 1 && roles[0] === 'admin'
    && actor.roleCodes.includes('owner')
    && actor.permissions.includes('sessions.manage_admin');
  const canManageStaff = roles.length === 1 && ['hod', 'staff'].includes(roles[0])
    && actor.roleCodes.includes('admin')
    && actor.permissions.includes('sessions.manage_staff');
  if (!canManageAdmin && !canManageStaff) return { forbidden: true as const };
  return { target: { id: target.id, username: target.username, roleCode: roles[0] } };
}

usersRouter.get('/:userId/sessions', requireAuth, async (req, res, next) => {
  const actor = req.session.user!;
  try {
    const access = await findManageableSessionTarget(actor, String(req.params.userId));
    if ('missing' in access) return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
    if ('forbidden' in access) return res.status(403).json({ error: 'SESSION_MANAGEMENT_FORBIDDEN' });
    const sessions = await listActiveUserSessions(pool, access.target.id, req.sessionID);
    res.json({
      target: { id: access.target.id, username: access.target.username, roleCode: access.target.roleCode },
      sessions,
      total: sessions.length
    });
  } catch (error) { next(error); }
});

usersRouter.delete('/:userId/sessions/:sessionKey', requireAuth, async (req, res, next) => {
  const parsed = managedSessionKeySchema.safeParse(req.params.sessionKey);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_SESSION_KEY' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    const access = await findManageableSessionTarget(actor, String(req.params.userId));
    if ('missing' in access) return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
    if ('forbidden' in access) return res.status(403).json({ error: 'SESSION_MANAGEMENT_FORBIDDEN' });
    await client.query('BEGIN');
    const targetSession = await findUserSessionByKey(client, access.target.id, parsed.data);
    if (!targetSession) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
    }
    const deleted = await client.query(
      "DELETE FROM user_sessions WHERE sid = $1 AND sess->'user'->>'id' = $2",
      [targetSession.sid, access.target.id]
    );
    if (!deleted.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
    }
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, 'session.revoked', 'session', $3, $4::jsonb)`,
      [actor.institutionId, actor.id, access.target.id, JSON.stringify({
        targetUserId: access.target.id, targetUsername: access.target.username,
        targetRole: access.target.roleCode, scope: 'admin_controlled'
      })]
    );
    await client.query('COMMIT');
    res.json({ revoked: true, targetUsername: access.target.username });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});

// Institution audit viewer. Owners can inspect all events; Admins see only HOD/Staff activity.
const auditDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const parsed = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
});
const auditQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  from: auditDateSchema.optional(),
  to: auditDateSchema.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
  offset: z.coerce.number().int().min(0).max(10000).default(0)
});
usersRouter.get('/audit-logs', requireAuth, async (req, res, next) => {
  const actor = req.session.user!;
  const isOwner = actor.roleCodes.includes('owner') && actor.permissions.includes('audit.logs.read_all');
  const isAdmin = actor.roleCodes.includes('admin') && actor.permissions.includes('audit.logs.read_staff');
  if (!isOwner && !isAdmin) return res.status(403).json({ error: 'AUDIT_LOG_ACCESS_FORBIDDEN' });
  const parsed = auditQuerySchema.safeParse(req.query);
  if (!parsed.success || (parsed.data.from && parsed.data.to && parsed.data.from > parsed.data.to)) {
    return res.status(400).json({ error: 'INVALID_AUDIT_FILTERS' });
  }
  try {
    const { q, from, to, limit, offset } = parsed.data;
    const result = await pool.query(
      `SELECT a.id, a.action, a.entity_type, a.entity_id, a.details, a.created_at,
              actor.id AS actor_user_id, actor.username AS actor_username,
              actor.full_name AS actor_name,
              target.username AS target_username, target.full_name AS target_name,
              COUNT(*) OVER()::int AS total_count
       FROM audit_logs a
       LEFT JOIN users actor ON actor.id = a.actor_user_id
         AND actor.institution_id = a.institution_id
       LEFT JOIN users target ON target.id::text = COALESCE(a.details->>'targetUserId', a.entity_id)
         AND target.institution_id = a.institution_id
       WHERE a.institution_id = $1
         AND ($2::date IS NULL OR a.created_at::date >= $2::date)
         AND ($3::date IS NULL OR a.created_at::date <= $3::date)
         AND ($4::text IS NULL OR (
           a.action ILIKE '%' || $4 || '%'
           OR a.entity_type ILIKE '%' || $4 || '%'
           OR a.entity_id::text ILIKE '%' || $4 || '%'
           OR COALESCE(actor.username, '') ILIKE '%' || $4 || '%'
           OR COALESCE(actor.full_name, '') ILIKE '%' || $4 || '%'
           OR COALESCE(target.username, '') ILIKE '%' || $4 || '%'
           OR COALESCE(target.full_name, '') ILIKE '%' || $4 || '%'
         ))
         AND ($5::boolean = TRUE OR (
           a.action LIKE 'staff_request.%'
           OR (a.action = 'session.revoked' AND a.details->>'targetRole' IN ('hod', 'staff'))
           OR (a.action = 'account.created' AND a.details->>'roleCode' IN ('hod', 'staff'))
           OR (a.action IN ('account.suspended', 'account.reactivated') AND a.details->>'roleCode' IN ('hod', 'staff'))
           OR (a.action IN ('password_reset.approved', 'password_reset.rejected', 'mfa.recovery_approved', 'mfa.recovery_rejected') AND a.details->>'targetRole' IN ('hod', 'staff'))
           OR (a.action IN ('mfa.enabled', 'mfa.disabled', 'mfa.recovery_requested', 'mfa.recovery_code_used', 'mfa.totp_used') AND EXISTS (
             SELECT 1 FROM user_roles mfa_ur
             JOIN roles mfa_role ON mfa_role.id = mfa_ur.role_id
               AND mfa_role.institution_id = a.institution_id
             WHERE mfa_ur.user_id = a.actor_user_id
               AND mfa_role.code IN ('hod', 'staff')
           ))
           OR (a.action = 'password.changed' AND EXISTS (
             SELECT 1 FROM user_roles changed_ur
             JOIN roles changed_role ON changed_role.id = changed_ur.role_id
               AND changed_role.institution_id = a.institution_id
             WHERE changed_ur.user_id = a.actor_user_id
               AND changed_role.code IN ('hod', 'staff')
           ))
           OR (a.action = 'password_reset.requested' AND EXISTS (
             SELECT 1 FROM users reset_target
             JOIN user_roles reset_ur ON reset_ur.user_id = reset_target.id
             JOIN roles reset_role ON reset_role.id = reset_ur.role_id
               AND reset_role.institution_id = reset_target.institution_id
             WHERE reset_target.id::text = a.details->>'targetUserId'
               AND reset_target.institution_id = a.institution_id
               AND reset_role.code IN ('hod', 'staff')
           ))
         ))
       ORDER BY a.created_at DESC, a.id DESC
       LIMIT $6 OFFSET $7`,
      [actor.institutionId, from ?? null, to ?? null, q || null, isOwner, limit, offset]
    );
    res.json({
      logs: result.rows.map(({ total_count, ...row }) => row),
      total: result.rows[0]?.total_count ?? 0,
      limit,
      offset
    });
  } catch (error) { next(error); }
});
