import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import { pool } from '../db';
import { findUserSessionByKey, listActiveUserSessions } from '../session-management';
import { requireAuth } from '../middleware/auth';
import { archivePasswordHash, passwordWasRecentlyUsed } from '../password-history';
import { decryptMfaSecret, encryptMfaSecret, generateTotpSecret, makeOtpAuthUri, matchingTotpStep } from '../mfa';

export const authRouter = Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'test' ? 200 : 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'TOO_MANY_LOGIN_ATTEMPTS' }
});

const dummyPasswordHash = bcrypt.hashSync(randomBytes(32).toString('hex'), 12);

const mfaSensitiveActionLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: process.env.NODE_ENV === 'test' ? 50 : 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'MFA_ACTION_RATE_LIMITED' }
});

const mfaRecoveryRequestLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: process.env.NODE_ENV === 'test' ? 50 : 3,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'MFA_RECOVERY_REQUEST_RATE_LIMITED' }
});

const mfaRecoveryRequestSchema = z.object({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(200),
  reason: z.string().trim().min(8).max(500)
});

authRouter.post('/mfa/recovery-request', mfaRecoveryRequestLimiter, async (req, res, next) => {
  const parsed = mfaRecoveryRequestSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_MFA_RECOVERY_REQUEST' });
  try {
    const username = parsed.data.username.toLowerCase();
    const found = await pool.query(
      `SELECT u.id, u.institution_id, u.password_hash, u.mfa_enabled, u.status, u.is_active,
              EXISTS (SELECT 1 FROM user_roles ur JOIN roles r ON r.id = ur.role_id AND r.institution_id = u.institution_id
                      WHERE ur.user_id = u.id AND r.code IN ('admin', 'hod', 'staff')) AS recovery_role_supported
       FROM users u WHERE lower(u.username) = $1 LIMIT 1`,
      [username]
    );
    const account = found.rows[0];
    const passwordOk = account
      ? await bcrypt.compare(parsed.data.password, account.password_hash)
      : await bcrypt.compare(parsed.data.password, dummyPasswordHash);
    if (account && passwordOk && account.mfa_enabled && account.status === 'active' && account.is_active && account.recovery_role_supported) {
      const client = await pool.connect();
      try {
        await client.query('BEGIN');
        const created = await client.query(
          `INSERT INTO mfa_reset_requests (institution_id, target_user_id, reason)
           VALUES ($1,$2,$3)
           ON CONFLICT (institution_id, target_user_id) WHERE status = 'pending' DO NOTHING
           RETURNING id`,
          [account.institution_id, account.id, parsed.data.reason]
        );
        if (created.rowCount) {
          await client.query(
            `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
             VALUES ($1,$2,'mfa.recovery_requested','user',$3,'{}'::jsonb)`,
            [account.institution_id, account.id, String(account.id)]
          );
        }
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      } finally { client.release(); }
    }
    // Do not reveal whether a username exists, whether MFA is enabled, or whether a request is already pending.
    res.status(202).json({
      accepted: true,
      message: 'If the account is eligible, its MFA recovery request will be reviewed by the institution administrator.'
    });
  } catch (error) { next(error); }
});

const loginSchema = z.object({
  username: z.string().trim().min(1).max(100),
  password: z.string().min(1).max(200),
  mfaCode: z.string().trim().min(6).max(32).optional()
});

authRouter.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'INVALID_LOGIN_INPUT' });

    const username = parsed.data.username.toLowerCase();
    const result = await pool.query(
      `SELECT u.id, u.institution_id, u.username, u.full_name, u.password_hash,
              u.status, u.is_active, u.must_change_password, u.student_id,
              u.mfa_enabled, u.mfa_secret_encrypted, u.mfa_last_totp_step
       FROM users u
       WHERE lower(u.username) = $1
       LIMIT 1`,
      [username]
    );
    const account = result.rows[0];

    // Use a generic error so the endpoint does not reveal whether a username exists.
    if (!account || !account.is_active || account.status !== 'active') {
      return res.status(401).json({ error: 'INVALID_USERNAME_OR_PASSWORD' });
    }

    const passwordOk = await bcrypt.compare(parsed.data.password, account.password_hash);
    if (!passwordOk) return res.status(401).json({ error: 'INVALID_USERNAME_OR_PASSWORD' });

    if (account.mfa_enabled) {
      const suppliedCode = parsed.data.mfaCode || '';
      if (!suppliedCode) return res.status(401).json({ error: 'MFA_REQUIRED' });
      let mfaValid = false;
      if (/^\d{6}$/.test(suppliedCode) && account.mfa_secret_encrypted) {
        const matchedStep = matchingTotpStep(decryptMfaSecret(account.mfa_secret_encrypted), suppliedCode);
        if (matchedStep !== null) {
          const consumed = await pool.query(
            `WITH accepted AS (
               UPDATE users SET mfa_last_totp_step = $1
               WHERE id = $2 AND institution_id = $3 AND mfa_enabled = TRUE
                 AND (mfa_last_totp_step IS NULL OR mfa_last_totp_step < $1)
               RETURNING id
             )
             INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
             SELECT $3, $2, 'mfa.totp_used', 'user', $4, '{}'::jsonb FROM accepted
             RETURNING id`,
            [matchedStep, account.id, account.institution_id, String(account.id)]
          );
          mfaValid = consumed.rowCount === 1;
        }
      } else if (account.mfa_secret_encrypted && /^[A-Za-z0-9_-]{12,32}$/.test(suppliedCode)) {
        const recoveryClient = await pool.connect();
        try {
          await recoveryClient.query('BEGIN');
          const recoveryRows = await recoveryClient.query(
            'SELECT id, code_hash FROM user_mfa_recovery_codes WHERE user_id = $1 AND institution_id = $2 AND used_at IS NULL ORDER BY id FOR UPDATE',
            [account.id, account.institution_id]
          );
          for (const recovery of recoveryRows.rows) {
            if (await bcrypt.compare(suppliedCode, recovery.code_hash)) {
              const consumed = await recoveryClient.query(
                'UPDATE user_mfa_recovery_codes SET used_at = NOW() WHERE id = $1 AND user_id = $2 AND institution_id = $3 AND used_at IS NULL',
                [recovery.id, account.id, account.institution_id]
              );
              mfaValid = consumed.rowCount === 1;
              if (mfaValid) {
                await recoveryClient.query(
                  "INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details) VALUES ($1,$2,'mfa.recovery_code_used','user',$3,'{}'::jsonb)",
                  [account.institution_id, account.id, String(account.id)]
                );
              }
              break;
            }
          }
          await recoveryClient.query('COMMIT');
        } catch (error) {
          await recoveryClient.query('ROLLBACK');
          throw error;
        } finally { recoveryClient.release(); }
      }
      if (!mfaValid) return res.status(401).json({ error: 'INVALID_MFA_CODE' });
    }

    const access = await pool.query(
      `SELECT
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
       WHERE u.id = $1
       GROUP BY u.id`,
      [account.id]
    );
    const grants = access.rows[0] ?? { role_codes: [], department_ids: [], permissions: [] };

    // Serialize logins per account so concurrent requests cannot exceed the
    // five-session limit. Hold the advisory lock until the new session is saved.
    const sessionClient = await pool.connect();
    try {
      await sessionClient.query('BEGIN');
      await sessionClient.query('SELECT pg_advisory_xact_lock(hashtext($1))', [String(account.id)]);
      await sessionClient.query(
        "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1 AND expire <= NOW()",
        [account.id]
      );
      const evicted = await sessionClient.query(
        `WITH ranked AS (
           SELECT sid, ROW_NUMBER() OVER (ORDER BY COALESCE(sess->>'authenticatedAt', '0') DESC, sid DESC) AS position
           FROM user_sessions
           WHERE sess->'user'->>'id' = $1 AND expire > NOW()
         ), removed AS (
           DELETE FROM user_sessions s USING ranked r
           WHERE s.sid = r.sid AND r.position > 4
           RETURNING s.sid
         )
         SELECT COUNT(*)::int AS count FROM removed`,
        [account.id]
      );
      if (evicted.rows[0].count > 0) {
        await sessionClient.query(
          `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
           VALUES ($1, $2, 'session.evicted', 'user', $4, $3::jsonb)`,
          [account.institution_id, account.id, JSON.stringify({
            reason: 'concurrent_session_limit', evictedCount: evicted.rows[0].count, maximumSessions: 5
          }), String(account.id)]
        );
      }

      await new Promise<void>((resolve, reject) => {
        req.session.regenerate((error) => error ? reject(error) : resolve());
      });
      req.session.authenticatedAt = Date.now();
      req.session.lastActivityAt = req.session.authenticatedAt;
      req.session.clientInfo = { userAgent: String(req.get('user-agent') || '').slice(0, 250) };
    req.session.user = {
      id: account.id,
      institutionId: account.institution_id,
      username: account.username,
      fullName: account.full_name,
      studentId: account.student_id ?? null,
      roleCodes: grants.role_codes,
      departmentIds: grants.department_ids,
      permissions: grants.permissions,
      mustChangePassword: account.must_change_password
    };

      await new Promise<void>((resolve, reject) => {
        req.session.save((error) => error ? reject(error) : resolve());
      });
      await sessionClient.query('COMMIT');
    } catch (error) {
      await sessionClient.query('ROLLBACK');
      throw error;
    } finally {
      sessionClient.release();
    }

    res.json({ user: req.session.user });
  } catch (error) {
    next(error);
  }
});


const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(200),
  newPassword: z.string().min(14).max(200)
}).refine((value) => value.currentPassword !== value.newPassword, {
  message: 'NEW_PASSWORD_MUST_DIFFER',
  path: ['newPassword']
});

authRouter.post('/change-password', requireAuth, async (req, res, next) => {
  const parsed = changePasswordSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_PASSWORD_CHANGE' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const found = await client.query(
      "SELECT password_hash, must_change_password FROM users WHERE id = $1 AND institution_id = $2 AND status = 'active' AND is_active = TRUE FOR UPDATE",
      [actor.id, actor.institutionId]
    );
    if (!found.rowCount) {
      await client.query('ROLLBACK');
      return res.status(401).json({ error: 'ACCOUNT_INACTIVE' });
    }
    const account = found.rows[0];
    const currentOk = await bcrypt.compare(parsed.data.currentPassword, account.password_hash);
    if (!currentOk) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'CURRENT_PASSWORD_INCORRECT' });
    }
    if (await passwordWasRecentlyUsed(client, actor.id, actor.institutionId, parsed.data.newPassword, account.password_hash)) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'PASSWORD_REUSE_NOT_ALLOWED' });
    }
    await archivePasswordHash(client, actor.id, actor.institutionId, account.password_hash);
    const passwordHash = await bcrypt.hash(parsed.data.newPassword, 12);
    await client.query(
      'UPDATE users SET password_hash = $1, must_change_password = FALSE, password_changed_at = NOW(), updated_at = NOW() WHERE id = $2 AND institution_id = $3',
      [passwordHash, actor.id, actor.institutionId]
    );
    await client.query(
      "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1 AND sid <> $2",
      [actor.id, req.sessionID]
    );
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, 'password.changed', 'user', $3, $4::jsonb)`,
      [actor.institutionId, actor.id, actor.id, JSON.stringify({ forced: account.must_change_password })]
    );
    await client.query('COMMIT');
    req.session.user!.mustChangePassword = false;
    await new Promise<void>((resolve, reject) => {
      req.session.save((error) => error ? reject(error) : resolve());
    });
    res.json({ changed: true, mustChangePassword: false });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
});



authRouter.get('/mfa/status', requireAuth, async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const result = await pool.query(
      'SELECT mfa_enabled, mfa_enabled_at, (SELECT COUNT(*)::int FROM user_mfa_recovery_codes rc WHERE rc.user_id = users.id AND rc.institution_id = users.institution_id AND rc.used_at IS NULL) AS recovery_codes_remaining FROM users WHERE id = $1 AND institution_id = $2',
      [actor.id, actor.institutionId]
    );
    if (!result.rowCount) return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
    res.json({
      enabled: result.rows[0].mfa_enabled,
      enabledAt: result.rows[0].mfa_enabled_at,
      recoveryCodesRemaining: result.rows[0].recovery_codes_remaining
    });
  } catch (error) { next(error); }
});

const mfaCodeSchema = z.object({ code: z.string().regex(/^\d{6}$/), currentPassword: z.string().min(1).max(200) });

authRouter.post('/mfa/setup', mfaSensitiveActionLimiter, requireAuth, async (req, res, next) => {
  const parsed = z.object({ currentPassword: z.string().min(1).max(200) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'CURRENT_PASSWORD_REQUIRED' });
  try {
    const actor = req.session.user!;
    const account = await pool.query(
      'SELECT password_hash, mfa_enabled FROM users WHERE id = $1 AND institution_id = $2',
      [actor.id, actor.institutionId]
    );
    if (!account.rowCount) return res.status(404).json({ error: 'ACCOUNT_NOT_FOUND' });
    if (!(await bcrypt.compare(parsed.data.currentPassword, account.rows[0].password_hash))) {
      return res.status(400).json({ error: 'CURRENT_PASSWORD_INCORRECT' });
    }
    if (account.rows[0].mfa_enabled) return res.status(409).json({ error: 'MFA_ALREADY_ENABLED' });
    const secret = generateTotpSecret();
    await pool.query(
      'UPDATE users SET mfa_pending_secret_encrypted = $1, mfa_pending_secret_created_at = NOW() WHERE id = $2 AND institution_id = $3',
      [encryptMfaSecret(secret), actor.id, actor.institutionId]
    );
    res.json({
      secret,
      otpauthUri: makeOtpAuthUri(secret, actor.username),
      instructions: 'Add this account to an authenticator app, then confirm with its current six-digit code. The secret is shown once; store it securely.'
    });
  } catch (error) { next(error); }
});

authRouter.post('/mfa/confirm', mfaSensitiveActionLimiter, requireAuth, async (req, res, next) => {
  const parsed = mfaCodeSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_MFA_CODE' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      'SELECT mfa_pending_secret_encrypted, mfa_pending_secret_created_at, mfa_enabled, password_hash FROM users WHERE id = $1 AND institution_id = $2 FOR UPDATE',
      [actor.id, actor.institutionId]
    );
    if (!result.rowCount || !result.rows[0].mfa_pending_secret_encrypted) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'MFA_SETUP_NOT_STARTED' });
    }
    if (result.rows[0].mfa_enabled) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'MFA_ALREADY_ENABLED' });
    }
    const pendingCreatedAt = result.rows[0].mfa_pending_secret_created_at
      ? new Date(result.rows[0].mfa_pending_secret_created_at).getTime() : 0;
    if (!pendingCreatedAt || Date.now() - pendingCreatedAt > 10 * 60 * 1000 || pendingCreatedAt > Date.now() + 60 * 1000) {
      await client.query(
        'UPDATE users SET mfa_pending_secret_encrypted = NULL, mfa_pending_secret_created_at = NULL WHERE id = $1 AND institution_id = $2',
        [actor.id, actor.institutionId]
      );
      await client.query('COMMIT');
      return res.status(410).json({ error: 'MFA_SETUP_EXPIRED' });
    }
    if (!(await bcrypt.compare(parsed.data.currentPassword, result.rows[0].password_hash))) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'CURRENT_PASSWORD_INCORRECT' });
    }
    const secret = decryptMfaSecret(result.rows[0].mfa_pending_secret_encrypted);
    const matchedStep = matchingTotpStep(secret, parsed.data.code);
    if (matchedStep === null) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'INVALID_MFA_CODE' });
    }
    const recoveryCodes = Array.from({ length: 10 }, () => randomBytes(9).toString('base64url'));
    await client.query(
      'UPDATE users SET mfa_enabled = TRUE, mfa_secret_encrypted = mfa_pending_secret_encrypted, mfa_pending_secret_encrypted = NULL, mfa_pending_secret_created_at = NULL, mfa_enabled_at = NOW(), mfa_last_totp_step = $3 WHERE id = $1 AND institution_id = $2',
      [actor.id, actor.institutionId, matchedStep]
    );
    for (const code of recoveryCodes) {
      await client.query(
        'INSERT INTO user_mfa_recovery_codes (user_id, institution_id, code_hash) VALUES ($1,$2,$3)',
        [actor.id, actor.institutionId, await bcrypt.hash(code, 12)]
      );
    }
    await client.query(
      "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1 AND sid <> $2",
      [actor.id, req.sessionID]
    );
    await client.query(
      "INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details) VALUES ($1,$2,'mfa.enabled','user',$3,'{}'::jsonb)",
      [actor.institutionId, actor.id, String(actor.id)]
    );
    await client.query('COMMIT');
    res.json({ enabled: true, recoveryCodes, warning: 'Save these recovery codes now. They are displayed once and cannot be retrieved again.' });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});

authRouter.post('/mfa/disable', mfaSensitiveActionLimiter, requireAuth, async (req, res, next) => {
  const parsed = z.object({
    currentPassword: z.string().min(1).max(200),
    code: z.string().min(6).max(32)
  }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_MFA_DISABLE_INPUT' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      'SELECT password_hash, mfa_secret_encrypted, mfa_enabled, mfa_last_totp_step FROM users WHERE id = $1 AND institution_id = $2 FOR UPDATE',
      [actor.id, actor.institutionId]
    );
    if (!result.rowCount || !result.rows[0].mfa_enabled) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'MFA_NOT_ENABLED' });
    }
    if (!(await bcrypt.compare(parsed.data.currentPassword, result.rows[0].password_hash))) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'CURRENT_PASSWORD_INCORRECT' });
    }
    let factorValid = false;
    if (/^\d{6}$/.test(parsed.data.code)) {
      const matchedStep = matchingTotpStep(decryptMfaSecret(result.rows[0].mfa_secret_encrypted), parsed.data.code);
      factorValid = matchedStep !== null && (result.rows[0].mfa_last_totp_step === null || matchedStep > Number(result.rows[0].mfa_last_totp_step));
    } else if (/^[A-Za-z0-9_-]{12,32}$/.test(parsed.data.code)) {
      const recoveryRows = await client.query(
        'SELECT id, code_hash FROM user_mfa_recovery_codes WHERE user_id = $1 AND institution_id = $2 AND used_at IS NULL ORDER BY id FOR UPDATE',
        [actor.id, actor.institutionId]
      );
      for (const recovery of recoveryRows.rows) {
        if (await bcrypt.compare(parsed.data.code, recovery.code_hash)) {
          const consumed = await client.query(
            'UPDATE user_mfa_recovery_codes SET used_at = NOW() WHERE id = $1 AND user_id = $2 AND institution_id = $3 AND used_at IS NULL',
            [recovery.id, actor.id, actor.institutionId]
          );
          factorValid = consumed.rowCount === 1;
          if (factorValid) {
            await client.query(
              "INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details) VALUES ($1,$2,'mfa.recovery_code_used','user',$3,'{}'::jsonb)",
              [actor.institutionId, actor.id, String(actor.id)]
            );
          }
          break;
        }
      }
    }
    if (!factorValid) {
      await client.query('ROLLBACK');
      return res.status(400).json({ error: 'INVALID_MFA_CODE' });
    }
    await client.query(
      'UPDATE users SET mfa_enabled = FALSE, mfa_secret_encrypted = NULL, mfa_pending_secret_encrypted = NULL, mfa_pending_secret_created_at = NULL, mfa_enabled_at = NULL, mfa_last_totp_step = NULL, updated_at = NOW() WHERE id = $1 AND institution_id = $2',
      [actor.id, actor.institutionId]
    );
    await client.query('DELETE FROM user_mfa_recovery_codes WHERE user_id = $1 AND institution_id = $2', [actor.id, actor.institutionId]);
    await client.query(
      "DELETE FROM user_sessions WHERE sess->'user'->>'id' = $1 AND sid <> $2",
      [actor.id, req.sessionID]
    );
    await client.query(
      "INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details) VALUES ($1,$2,'mfa.disabled','user',$3,'{}'::jsonb)",
      [actor.institutionId, actor.id, String(actor.id)]
    );
    await client.query('COMMIT');
    res.json({ disabled: true, otherSessionsRevoked: true });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});



const sessionKeySchema = z.string().regex(/^[a-f0-9]{64}$/);
authRouter.get('/sessions', requireAuth, async (req, res, next) => {
  try {
    const actor = req.session.user!;
    const sessions = await listActiveUserSessions(pool, actor.id, req.sessionID);
    res.json({ sessions, total: sessions.length });
  } catch (error) { next(error); }
});

authRouter.delete('/sessions/:sessionKey', requireAuth, async (req, res, next) => {
  const parsed = sessionKeySchema.safeParse(req.params.sessionKey);
  if (!parsed.success) return res.status(400).json({ error: 'INVALID_SESSION_KEY' });
  const actor = req.session.user!;
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const target = await findUserSessionByKey(client, actor.id, parsed.data);
    if (!target) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
    }
    if (target.sid === req.sessionID) {
      await client.query('ROLLBACK');
      return res.status(409).json({ error: 'CANNOT_REVOKE_CURRENT_SESSION_USE_LOGOUT' });
    }
    const deleted = await client.query(
      "DELETE FROM user_sessions WHERE sid = $1 AND sess->'user'->>'id' = $2",
      [target.sid, actor.id]
    );
    if (!deleted.rowCount) {
      await client.query('ROLLBACK');
      return res.status(404).json({ error: 'SESSION_NOT_FOUND' });
    }
    await client.query(
      `INSERT INTO audit_logs (institution_id, actor_user_id, action, entity_type, entity_id, details)
       VALUES ($1, $2, 'session.revoked', 'session', $3, $4::jsonb)`,
      [actor.institutionId, actor.id, actor.id, JSON.stringify({
        targetUserId: actor.id, targetRole: actor.roleCodes[0] ?? 'unknown', scope: 'self'
      })]
    );
    await client.query('COMMIT');
    res.json({ revoked: true });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally { client.release(); }
});

authRouter.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.session.user });
});

authRouter.post('/logout', requireAuth, (req, res, next) => {
  req.session.destroy((error) => {
    if (error) return next(error);
    res.clearCookie(process.env.SESSION_COOKIE_NAME || 'nemahai.sid');
    res.status(204).end();
  });
});
