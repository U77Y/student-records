import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from './config';

export interface StoredUserSession {
  sid: string;
  expire: Date | string;
  user_agent?: string | null;
}

export function sessionManagementKey(sid: string): string {
  return createHmac('sha256', env.SESSION_SECRET).update(sid).digest('hex');
}

export function matchesSessionManagementKey(sid: string, suppliedKey: string): boolean {
  const expected = Buffer.from(sessionManagementKey(sid), 'hex');
  const supplied = Buffer.from(suppliedKey, 'hex');
  return supplied.length === expected.length && timingSafeEqual(expected, supplied);
}

export async function listActiveUserSessions(db: any, userId: string, currentSessionId: string) {
  const result = await db.query(
    `SELECT sid, expire, sess->'clientInfo'->>'userAgent' AS user_agent
     FROM user_sessions
     WHERE sess->'user'->>'id' = $1 AND expire > NOW()
     ORDER BY expire DESC`,
    [userId]
  );
  return (result.rows as StoredUserSession[]).map((row) => ({
    sessionKey: sessionManagementKey(row.sid),
    isCurrent: row.sid === currentSessionId,
    expiresAt: row.expire,
    device: row.user_agent || 'Device details unavailable'
  }));
}

export async function findUserSessionByKey(db: any, userId: string, sessionKey: string): Promise<StoredUserSession | null> {
  const result = await db.query(
    `SELECT sid, expire
     FROM user_sessions
     WHERE sess->'user'->>'id' = $1 AND expire > NOW()`,
    [userId]
  );
  return (result.rows as StoredUserSession[]).find((row) =>
    matchesSessionManagementKey(row.sid, sessionKey)
  ) ?? null;
}
