DO $$
BEGIN
  IF to_regclass('public.finance_payments') IS NULL THEN
    RAISE EXCEPTION 'finance_payments table was not created';
  END IF;
  IF to_regclass('public.finance_payment_events') IS NULL THEN
    RAISE EXCEPTION 'finance_payment_events table was not created';
  END IF;
  IF to_regclass('public.idx_finance_payments_unique_reference') IS NULL THEN
    RAISE EXCEPTION 'unique payment reference index was not created';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'finance_payment_events_no_update'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'append-only payment event trigger was not created';
  END IF;
  IF (SELECT COUNT(*) FROM pg_constraint
      WHERE conname IN (
        'finance_payments_department_tenant_fk',
        'finance_payments_submitter_tenant_fk',
        'finance_payments_reviewer_tenant_fk',
        'finance_payment_events_payment_tenant_fk',
        'finance_payment_events_actor_tenant_fk'
      )) <> 5 THEN
    RAISE EXCEPTION 'Finance tenant ownership constraints were not created';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_trigger
    WHERE tgname = 'audit_logs_no_update_delete'
      AND NOT tgisinternal
  ) THEN
    RAISE EXCEPTION 'append-only audit log trigger was not created';
  END IF;
  IF (SELECT COUNT(*) FROM pg_constraint
      WHERE conname IN (
        'staff_requests_requester_tenant_fk',
        'staff_requests_department_tenant_fk',
        'staff_requests_reviewer_tenant_fk'
      )) <> 3 THEN
    RAISE EXCEPTION 'Staff request tenant ownership constraints were not created';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users'
      AND column_name = 'must_change_password'
  ) THEN
    RAISE EXCEPTION 'Forced password change account flag was not created';
  END IF;
  IF to_regclass('public.idx_users_must_change_password') IS NULL THEN
    RAISE EXCEPTION 'Forced password change index was not created';
  END IF;
  IF to_regclass('public.password_reset_requests') IS NULL THEN
    RAISE EXCEPTION 'password_reset_requests table was not created';
  END IF;
  IF to_regclass('public.user_password_history') IS NULL THEN
    RAISE EXCEPTION 'user_password_history table was not created';
  END IF;
  IF to_regclass('public.idx_user_password_history_recent') IS NULL THEN
    RAISE EXCEPTION 'user password history lookup index was not created';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_password_history_user_tenant_fk') THEN
    RAISE EXCEPTION 'User password history tenant ownership constraint was not created';
  END IF;
  IF to_regclass('public.idx_password_reset_one_pending_per_target') IS NULL THEN
    RAISE EXCEPTION 'one-pending-reset-per-account index was not created';
  END IF;
  IF (SELECT COUNT(*) FROM pg_constraint
      WHERE conname IN (
        'password_reset_request_requester_tenant_fk',
        'password_reset_request_target_tenant_fk',
        'password_reset_request_reviewer_tenant_fk'
      )) <> 3 THEN
    RAISE EXCEPTION 'Password reset tenant ownership constraints were not created';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('password_reset.request', 'password_reset.review_staff', 'password_reset.review_admin')) <> 3 THEN
    RAISE EXCEPTION 'Password reset permissions were not seeded';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('accounts.status.manage_staff', 'accounts.status.manage_admin')) <> 2 THEN
    RAISE EXCEPTION 'Account lifecycle permissions were not seeded';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('audit.logs.read_staff', 'audit.logs.read_all')) <> 2 THEN
    RAISE EXCEPTION 'Audit viewer permissions were not seeded';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users' AND column_name = 'mfa_enabled'
  ) THEN
    RAISE EXCEPTION 'MFA account flag was not created';
  END IF;
  IF to_regclass('public.user_mfa_recovery_codes') IS NULL THEN
    RAISE EXCEPTION 'MFA recovery code table was not created';
  END IF;
  IF to_regclass('public.idx_user_mfa_recovery_codes_unused') IS NULL THEN
    RAISE EXCEPTION 'MFA recovery code index was not created';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'user_mfa_recovery_codes_user_tenant_fk') THEN
    RAISE EXCEPTION 'MFA recovery code tenant ownership constraint was not created';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users'
      AND column_name = 'mfa_pending_secret_created_at'
  ) THEN
    RAISE EXCEPTION 'MFA pending enrollment expiry column was not created';
  END IF;
  IF to_regclass('public.mfa_reset_requests') IS NULL THEN
    RAISE EXCEPTION 'MFA reset request table was not created';
  END IF;
  IF to_regclass('public.idx_mfa_reset_one_pending_per_target') IS NULL THEN
    RAISE EXCEPTION 'MFA reset pending uniqueness index was not created';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mfa_reset_request_target_tenant_fk') THEN
    RAISE EXCEPTION 'MFA reset target tenant constraint was not created';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'mfa_reset_request_reviewer_tenant_fk') THEN
    RAISE EXCEPTION 'MFA reset reviewer tenant constraint was not created';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM role_permissions rp JOIN roles r ON r.id = rp.role_id
    JOIN permissions p ON p.id = rp.permission_id
    WHERE r.code = 'admin' AND p.code = 'mfa.reset.review_staff'
  ) THEN
    RAISE EXCEPTION 'Admin MFA recovery permission was not assigned';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM role_permissions rp JOIN roles r ON r.id = rp.role_id
    JOIN permissions p ON p.id = rp.permission_id
    WHERE r.code = 'owner' AND p.code = 'mfa.reset.review_admin'
  ) THEN
    RAISE EXCEPTION 'Owner MFA recovery permission was not assigned';
  END IF;
  IF to_regclass('public.user_sessions') IS NULL THEN
    RAISE EXCEPTION 'PostgreSQL user session table was not created';
  END IF;
  IF to_regclass('public.idx_user_sessions_user_id_expire') IS NULL THEN
    RAISE EXCEPTION 'User session lookup index was not created';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('sessions.manage_staff', 'sessions.manage_admin')) <> 2 THEN
    RAISE EXCEPTION 'Session management permissions were not seeded';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('finance.payments.read', 'finance.payments.create', 'finance.payments.review')) <> 3 THEN
    RAISE EXCEPTION 'Finance permissions were not seeded';
  END IF;
END;
$$;
