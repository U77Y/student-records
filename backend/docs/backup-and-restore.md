# NEMAHAI PostgreSQL Backup and Restore Runbook

**Status:** Operational procedure draft. No production backup or restore drill is claimed by this document.

## 1. Purpose and boundaries

This runbook describes how an authorised operator should back up and restore the NEMAHAI PostgreSQL database. It is not an automated backup service and does not create backups by itself.

The current CI workflow proves that the numbered schema migrations can be applied to a fresh PostgreSQL 16 database. It does **not** prove that a real institutional backup can be restored, that files/evidence are backed up, or that the institution has met a recovery-time objective.

Before real student or staff data is entered, NEMAHAI must approve:
- Backup owner and authorised restore operators.
- Backup frequency and retention period.
- Recovery Point Objective (RPO) and Recovery Time Objective (RTO).
- Approved encrypted storage locations and access list.
- Incident escalation and restore approval process.

## 2. Secrets and access controls

- Use a dedicated PostgreSQL backup account with only the privileges needed to read the database and required metadata.
- Never put database passwords, DATABASE_URL, SESSION_SECRET, MFA_ENCRYPTION_KEY, bootstrap passwords or recovery codes in Git, shell history, tickets or backup filenames.
- Keep production secrets in an approved secret manager or restricted environment variables.
- The MFA_ENCRYPTION_KEY is essential: losing it makes enrolled authenticator secrets undecryptable. Back it up separately in an approved secrets-recovery process, with access restricted to designated custodians. Do not put it inside the database dump or store it beside the dump in plaintext.
- Database dumps contain personal and institutional data. Treat them as confidential, encrypt before off-site transfer, restrict access, and record access/restore events.

## 3. Create an encrypted logical backup

Run from a secured administration host with PostgreSQL client tools installed. Use an encrypted temporary filesystem or encrypted volume for BACKUP_DIR; do not stage plaintext dumps on an unencrypted disk. Set PGHOST, PGPORT, PGDATABASE and PGUSER, and obtain the password through the approved secret mechanism (prefer PGPASSFILE with restrictive permissions; do not type the password into the command).

Example using a custom-format dump and age public-key encryption:

~~~bash
umask 077
BACKUP_DIR="/secure-backup-staging"
STAMP="$(date -u +%Y%m%dT%H%M%SZ)"
DUMP="$BACKUP_DIR/nemahai-$STAMP.dump"
ENCRYPTED="$DUMP.age"

mkdir -p "$BACKUP_DIR"
pg_dump --format=custom --no-owner --no-acl \
  --file="$DUMP" "$PGDATABASE"

# Encrypt to the institution's approved age recipient public key.
age --recipient "$BACKUP_AGE_RECIPIENT" \
  --output "$ENCRYPTED" "$DUMP"

test -s "$ENCRYPTED"
sha256sum "$ENCRYPTED" > "$ENCRYPTED.sha256"

# Remove the unencrypted temporary dump after encryption succeeds.
shred -u "$DUMP"
~~~

The example assumes age and an approved recipient key are already configured. Protect the corresponding private identity separately. The rm command removes the temporary file but is not guaranteed secure erasure on SSDs, snapshots or copy-on-write filesystems; that is why the staging volume must be encrypted and its lifecycle controlled. If the institution selects another encryption tool, document and test that tool before use.

Record the timestamp, database identifier, operator, dump size, checksum, encryption-key identifier (not the key), and backup outcome in a restricted backup log. Do not record secrets or student information in the log.

## 4. Off-site storage and retention

- Transfer only the encrypted .age artifact and its checksum to an institution-approved restricted storage location.
- Google Drive may be used only if NEMAHAI approves the account, sharing policy, account recovery, MFA, access list and retention controls. Uploading a dump to Drive is not a substitute for encryption.
- Do not use public links or personal shared folders. Verify access is limited to named custodians.
- Keep at least one encrypted copy separate from the primary hosting environment. Consider immutable/versioned storage where available.
- The institution must approve retention (for example, daily, weekly and monthly tiers) based on legal, regulatory and operational requirements. Do not delete older backups until the retention policy is approved and verified.
- After successful upload, verify the remote file size and checksum where the storage platform supports it. Record the verification result.

## 5. Restore to an isolated database (drill)

A restore drill must target a new, isolated PostgreSQL database or isolated test server, never the live production database.

1. Obtain written approval and identify the exact backup artifact.
2. Download the encrypted artifact and verify its SHA-256 checksum.
3. Decrypt it using the approved private identity into a directory accessible only to the restore operator.
4. Create an empty isolated database on a compatible PostgreSQL major version (the CI baseline currently uses PostgreSQL 16).
5. Restore the custom-format dump:

~~~bash
age --decrypt --identity "$BACKUP_AGE_IDENTITY" \
  --output /secure-restore/nemahai.dump \
  /secure-restore/nemahai.dump.age

createdb --maintenance-db="$RESTORE_ADMIN_DATABASE_URL" nemahai_restore_drill

pg_restore --exit-on-error --no-owner --no-acl \
  --dbname="$RESTORE_DATABASE_URL" \
  /secure-restore/nemahai.dump
~~~

6. Recreate database roles/grants and application connection permissions from the institution's approved infrastructure configuration. A normal pg_dump does not include cluster-wide roles.
7. Keep the restored system isolated from email, SMS, payment gateways and production users. Do not send real notifications from a drill.
8. Validate:
   - PostgreSQL starts and accepts the expected application connection.
   - Expected tables, indexes, constraints and migration state are present.
   - Row counts and key financial totals are reconciled against the backup log or approved source-of-truth report.
   - A controlled read-only application smoke test succeeds.
   - MFA configuration is available through the separate secrets-recovery process; never weaken MFA to make the drill pass.
9. Record start/end times, operator, artifact/checksum, PostgreSQL version, errors, validation evidence and measured recovery duration.
10. Securely remove temporary plaintext dumps and destroy the isolated drill database after approval, retaining only the approved drill evidence.

## 6. Recovery and incident handling

- Declare the incident and obtain approval from the designated institutional authority before restoring production.
- Preserve the affected database and relevant logs for investigation where safe and legally appropriate.
- Select the newest verified backup that meets the approved RPO; document any expected data loss.
- Restore first to an isolated environment and validate it. Production cutover requires explicit approval.
- Rotate credentials if compromise is suspected. Do not rotate or discard the MFA encryption key without a tested key-recovery/rotation plan.
- After cutover, verify authentication, tenant boundaries, Finance records and audit history. Monitor errors and reconcile transactions entered after the selected backup.
- Record the incident, decisions, recovery point, actual downtime and follow-up actions.

## 7. Release gate

Do not describe backup/restore as operational or production-ready until:
- A scheduled backup process is configured and monitored.
- Encrypted off-site storage and access controls are verified.
- Secret recovery, including the MFA encryption key, is tested.
- A restore drill has completed successfully on an isolated environment.
- RPO/RTO and retention are approved by NEMAHAI.
- The drill evidence and operational ownership are documented.

**Current project status:** CI migration smoke tests pass on a fresh PostgreSQL 16 database. No live NEMAHAI database backup, off-site upload, production restore or restore drill has been performed by this project work.
