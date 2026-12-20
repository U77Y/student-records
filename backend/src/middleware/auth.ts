import { NextFunction, Request, Response } from 'express';
import { pool } from '../db';

export async function requireAuth(req: Request, res: Response, next: NextFunction) {
  const sessionUser = req.session.user;
  if (!sessionUser) {
    return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
  }

  const now = Date.now();
  const authenticatedAt = req.session.authenticatedAt;
  const lastActivityAt = req.session.lastActivityAt;
  const absoluteLifetimeMs = 12 * 60 * 60 * 1000;
  const idleLifetimeMs = 30 * 60 * 1000;
  if (!authenticatedAt || !lastActivityAt || now - authenticatedAt >= absoluteLifetimeMs || now - lastActivityAt >= idleLifetimeMs) {
    req.session.destroy(() => undefined);
    res.clearCookie(process.env.SESSION_COOKIE_NAME || 'nemahai.sid');
    return res.status(401).json({ error: 'SESSION_EXPIRED' });
  }
  req.session.lastActivityAt = now;

  try {
    // Re-read account state and grants on every protected request. This makes
    // suspension, deactivation, and permission changes effective immediately,
    // rather than leaving an old session authorized for up to eight hours.
    const result = await pool.query(
      `SELECT u.id, u.institution_id, u.username, u.full_name,
              u.status, u.is_active, u.must_change_password, u.student_id,
              COALESCE(array_agg(DISTINCT r.code) FILTER (WHERE r.code IS NOT NULL), '{}') AS role_codes,
              COALESCE(array_agg(DISTINCT d.id) FILTER (WHERE d.id IS NOT NULL), '{}') AS department_ids,
              COALESCE(array_agg(DISTINCT p.code) FILTER (WHERE p.code IS NOT NULL), '{}') AS permissions
       FROM users u
       LEFT JOIN user_roles ur ON ur.user_id = u.id
       LEFT JOIN roles r ON r.id = ur.role_id AND r.institution_id = u.institution_id
       LEFT JOIN user_departments ud ON ud.user_id = u.id
       LEFT JOIN departments d ON d.id = ud.department_id AND d.institution_id = u.institution_id
       LEFT JOIN role_permissions rp ON rp.role_id = r.id
       LEFT JOIN permissions p ON p.id = rp.permission_id
       WHERE u.id = $1 AND u.institution_id = $2
       GROUP BY u.id`,
      [sessionUser.id, sessionUser.institutionId]
    );
    const account = result.rows[0];
    if (!account || !account.is_active || account.status !== 'active') {
      req.session.destroy(() => undefined);
      res.clearCookie(process.env.SESSION_COOKIE_NAME || 'nemahai.sid');
      return res.status(401).json({ error: 'ACCOUNT_INACTIVE' });
    }

    req.session.user = {
      id: account.id,
      institutionId: account.institution_id,
      username: account.username,
      fullName: account.full_name,
      studentId: account.student_id ?? null,
      roleCodes: account.role_codes,
      departmentIds: account.department_ids,
      permissions: account.permissions,
      mustChangePassword: account.must_change_password
    };
    const passwordChangeAllowed = req.baseUrl === '/api/auth'
      && ['/me', '/logout', '/change-password'].includes(req.path);
    if (account.must_change_password && !passwordChangeAllowed) {
      return res.status(403).json({ error: 'PASSWORD_CHANGE_REQUIRED' });
    }
    next();
  } catch (error) {
    next(error);
  }
}

export function requirePermission(permissionCode: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = req.session.user;
    if (!user) return res.status(401).json({ error: 'AUTHENTICATION_REQUIRED' });
    if (!user.permissions.includes(permissionCode)) {
      return res.status(403).json({ error: 'INSUFFICIENT_PERMISSION' });
    }
    next();
  };
}
