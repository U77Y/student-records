-- Admin dashboard permissions for institution-scoped staff directory access.
INSERT INTO permissions (code, description) VALUES
  ('staff.read', 'View institution HOD and staff accounts')
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON p.code = 'staff.read'
WHERE r.code = 'admin'
ON CONFLICT DO NOTHING;
