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
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'users'
      AND column_name = 'mfa_last_totp_step'
  ) THEN
    RAISE EXCEPTION 'TOTP replay protection counter was not created';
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
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('mfa.reset.review_staff', 'mfa.reset.review_admin')) <> 2 THEN
    RAISE EXCEPTION 'MFA recovery permissions were not created';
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
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'finance_payments'
      AND column_name = 'student_id' AND is_nullable = 'YES'
  ) THEN
    RAISE EXCEPTION 'Finance payment Registry link must be nullable for historical records';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'finance_payments_student_tenant_fk'
      AND contype = 'f'
  ) THEN
    RAISE EXCEPTION 'Finance payment must enforce institution-scoped Student Registry ownership';
  END IF;
  IF to_regclass('public.idx_finance_payments_student_id') IS NULL THEN
    RAISE EXCEPTION 'Finance Student Registry lookup index was not created';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='users' AND column_name='student_id'
  ) OR to_regclass('public.users_student_portal_account_unique') IS NULL THEN
    RAISE EXCEPTION 'Student portal account link or one-account-per-student index is missing';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='student_exam_numbers'
      AND column_name='student_name_snapshot'
  ) OR NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema='public' AND table_name='student_exam_numbers'
      AND column_name='nactvet_number_snapshot'
  ) THEN
    RAISE EXCEPTION 'Exam Number identity snapshots are missing';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('students.portal.manage','student.portal.access')) <> 2 THEN
    RAISE EXCEPTION 'Student Portal permissions were not seeded';
  END IF;
  IF to_regclass('public.fee_schedules') IS NULL
     OR to_regclass('public.student_fee_assessments') IS NULL
     OR to_regclass('public.student_fee_adjustments') IS NULL
     OR to_regclass('public.student_fee_balances') IS NULL THEN
    RAISE EXCEPTION 'Fee schedule, assessment, adjustment or balance view is missing';
  END IF;
  IF (SELECT COUNT(*) FROM pg_trigger
      WHERE tgname IN ('student_fee_assessments_no_update_delete','student_fee_adjustments_no_update_delete')
        AND NOT tgisinternal) <> 2 THEN
    RAISE EXCEPTION 'Student fee assessments and adjustments must be append-only';
  END IF;
  IF (SELECT COUNT(*) FROM permissions
      WHERE code IN ('finance.fees.read','finance.fees.manage','finance.fees.adjust')) <> 3 THEN
    RAISE EXCEPTION 'Finance fee permissions were not seeded';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
      WHERE table_name='student_records' AND column_name='nemahai_student_id' AND is_nullable='NO')
     OR NOT EXISTS (SELECT 1 FROM information_schema.columns
      WHERE table_name='student_records' AND column_name='nactvet_number') THEN
    RAISE EXCEPTION 'Separate NEMAHAI Student ID and optional NACTVET number are required';
  END IF;
  IF to_regclass('public.student_records_nactvet_number_unique') IS NULL THEN
    RAISE EXCEPTION 'NACTVET number must be unique within the institution';
  END IF;
  IF to_regclass('public.fee_programme_plans') IS NULL
     OR to_regclass('public.academic_semester_enrollments') IS NULL
     OR to_regclass('public.student_semester_accounts') IS NULL
     OR to_regclass('public.finance_fee_overrides') IS NULL
     OR to_regclass('public.student_exam_numbers') IS NULL
     OR to_regclass('public.exam_slip_print_events') IS NULL THEN
    RAISE EXCEPTION 'NEMAHAI semester fee, override, exam or print audit schema is incomplete';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns
      WHERE table_name='finance_payments' AND column_name='payer_name') THEN
    RAISE EXCEPTION 'Finance payment must capture the actual payer identity';
  END IF;
  IF (SELECT COUNT(*) FROM permissions WHERE code IN
      ('academic.enrollment.manage','academic.exam.issue','academic.exam.print',
       'academic.exam.read','finance.fees.override')) <> 5 THEN
    RAISE EXCEPTION 'Academic and finance exam-control permissions were not seeded';
  END IF;
  IF (SELECT COUNT(*) FROM pg_trigger WHERE tgname IN
      ('student_semester_accounts_no_update_delete','finance_fee_overrides_no_update_delete',
       'student_exam_numbers_no_update_delete','exam_slip_print_events_no_update_delete')
      AND NOT tgisinternal) <> 4 THEN
    RAISE EXCEPTION 'Semester charges, finance overrides, exam numbers and print events must be append-only';
  END IF;
  IF (SELECT COUNT(*) FROM pg_constraint
      WHERE conname IN (
        'roles_id_institution_unique',
        'user_roles_user_tenant_fk',
        'user_roles_role_tenant_fk',
        'user_roles_assigner_tenant_fk',
        'user_departments_user_tenant_fk',
        'user_departments_department_tenant_fk',
        'user_departments_assigner_tenant_fk',
        'departments_creator_tenant_fk',
        'users_creator_tenant_fk',
        'users_approver_tenant_fk',
        'audit_logs_actor_tenant_fk'
      )) <> 11 THEN
    RAISE EXCEPTION 'Identity and organization tenant ownership constraints were not created';
  END IF;
  IF (SELECT COUNT(*) FROM information_schema.tables
      WHERE table_schema='public' AND table_name IN
       ('academic_courses','academic_course_offerings','academic_course_enrollments',
        'academic_assessment_components','academic_marks','academic_mark_events',
        'academic_grading_scales','academic_course_results')) <> 8 THEN
    RAISE EXCEPTION 'Academic course, assessment, marks and result tables are incomplete';
  END IF;
  IF (SELECT COUNT(*) FROM information_schema.tables
      WHERE table_schema='public' AND table_name IN
       ('certificate_clearance_templates','certificate_requests','certificate_clearances','certificate_request_events')) <> 4 THEN
    RAISE EXCEPTION 'Certificate clearance and NACTVET tracking tables are incomplete';
  END IF;
  IF (SELECT COUNT(*) FROM pg_trigger
      WHERE tgname IN ('academic_mark_events_no_update_delete','academic_course_results_no_update_delete',
                       'certificate_request_events_no_update_delete') AND NOT tgisinternal) <> 3 THEN
    RAISE EXCEPTION 'Academic history, published results and certificate events must be append-only';
  END IF;
  IF (SELECT COUNT(*) FROM permissions WHERE code IN
      ('academic.courses.manage','academic.marks.manage','academic.grading.manage',
       'academic.results.read','academic.results.publish','certificates.templates.manage',
       'certificates.requests.create','certificates.requests.read','certificates.clearance.review',
       'certificates.requests.approve','certificates.requests.submit','certificates.external.verify')) <> 12 THEN
    RAISE EXCEPTION 'Academic Records and Certificate Tracking permissions are incomplete';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_roles'
      AND column_name = 'institution_id' AND is_nullable = 'NO'
  ) OR NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'user_departments'
      AND column_name = 'institution_id' AND is_nullable = 'NO'
  ) THEN
    RAISE EXCEPTION 'User role and department relationships must carry institution ownership';
  END IF;
END;
$$;
