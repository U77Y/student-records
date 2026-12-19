-- PostgreSQL-backed session store. This matches connect-pg-simple's default table contract.
CREATE TABLE IF NOT EXISTS user_sessions (
  sid VARCHAR NOT NULL COLLATE "default",
  sess JSON NOT NULL,
  expire TIMESTAMP(6) NOT NULL,
  CONSTRAINT user_sessions_pkey PRIMARY KEY (sid)
);

CREATE INDEX IF NOT EXISTS idx_user_sessions_expire
  ON user_sessions (expire);

CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id_expire
  ON user_sessions ((sess->'user'->>'id'), expire DESC);

-- Session visibility and revocation authority follows the Owner/Admin account hierarchy.
INSERT INTO permissions (code, description) VALUES
  ('sessions.manage_staff', 'View and revoke sessions belonging to HOD and staff accounts'),
  ('sessions.manage_admin', 'View and revoke sessions belonging to administrator accounts')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'sessions.manage_staff'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'sessions.manage_admin'
WHERE r.code = 'owner'
ON CONFLICT DO NOTHING;
