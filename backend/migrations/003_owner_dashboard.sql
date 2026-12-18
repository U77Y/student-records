-- Owner dashboard read permission. The owner can view admins and their registration audit history.
INSERT INTO permissions (code, description) VALUES
  ('admins.read', 'View institution administrator accounts and registration history')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'admins.read'
WHERE r.code = 'owner'
ON CONFLICT DO NOTHING;
