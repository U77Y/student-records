import bcrypt from 'bcryptjs';

const PASSWORD_HISTORY_LIMIT = 5;

export async function passwordWasRecentlyUsed(
  db: any,
  userId: string,
  institutionId: string,
  candidatePassword: string,
  currentPasswordHash: string
): Promise<boolean> {
  if (await bcrypt.compare(candidatePassword, currentPasswordHash)) return true;

  const result = await db.query(
    `SELECT password_hash
     FROM user_password_history
     WHERE user_id = $1 AND institution_id = $2
     ORDER BY created_at DESC, id DESC
     LIMIT $3`,
    [userId, institutionId, PASSWORD_HISTORY_LIMIT]
  );

  for (const row of result.rows) {
    if (await bcrypt.compare(candidatePassword, row.password_hash)) return true;
  }
  return false;
}

export async function archivePasswordHash(
  db: any,
  userId: string,
  institutionId: string,
  passwordHash: string
): Promise<void> {
  await db.query(
    `INSERT INTO user_password_history (user_id, institution_id, password_hash)
     VALUES ($1, $2, $3)`,
    [userId, institutionId, passwordHash]
  );
  await db.query(
    `DELETE FROM user_password_history
     WHERE user_id = $1 AND institution_id = $2
       AND id NOT IN (
         SELECT id FROM user_password_history
         WHERE user_id = $1 AND institution_id = $2
         ORDER BY created_at DESC, id DESC
         LIMIT $3
       )`,
    [userId, institutionId, PASSWORD_HISTORY_LIMIT]
  );
}
