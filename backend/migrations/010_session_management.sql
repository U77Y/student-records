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
