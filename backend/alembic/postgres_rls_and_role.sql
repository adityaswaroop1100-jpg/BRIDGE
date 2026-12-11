-- Managed PostgreSQL Least-Privilege App Role & Row-Level Security (RLS) Setup
-- Run as DBA / admin outside the runtime application user.
-- App connects as `bridge_app` (never superuser or table owner in prod).

-- 1. Create least-privilege role (set strong password in secret manager)
-- CREATE ROLE bridge_app WITH LOGIN PASSWORD 'REPLACE_ME_IN_SECRETS_MANAGER';
-- GRANT USAGE ON SCHEMA public TO bridge_app;
-- GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO bridge_app;
-- ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO bridge_app;

-- 2. Enable PostgreSQL Row-Level Security using transaction-local session context:
--    SET LOCAL app.current_user_id = '<user_uuid>';
--    SET LOCAL app.current_user_role = 'student|teacher|guardian|admin';

ALTER TABLE attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY attempts_owner_or_staff ON attempts
  USING (
    current_setting('app.current_user_role', true) = 'admin'
    OR student_id = current_setting('app.current_user_id', true)
    OR (
      current_setting('app.current_user_role', true) = 'teacher'
      AND EXISTS (
        SELECT 1 FROM enrollments e
        JOIN schools_classes c ON c.id = e.class_id
        WHERE e.student_id = attempts.student_id
          AND c.teacher_id = current_setting('app.current_user_id', true)
      )
    )
    OR (
      current_setting('app.current_user_role', true) = 'guardian'
      AND EXISTS (
        SELECT 1 FROM guardians g
        WHERE g.student_user_id = attempts.student_id
          AND g.guardian_user_id = current_setting('app.current_user_id', true)
      )
    )
  );

ALTER TABLE bug_records ENABLE ROW LEVEL SECURITY;
CREATE POLICY bug_records_owner_or_staff ON bug_records
  USING (
    current_setting('app.current_user_role', true) = 'admin'
    OR student_id = current_setting('app.current_user_id', true)
    OR EXISTS (
      SELECT 1 FROM enrollments e
      JOIN schools_classes c ON c.id = e.class_id
      WHERE e.student_id = bug_records.student_id
        AND c.teacher_id = current_setting('app.current_user_id', true)
    )
  );

ALTER TABLE schools_classes ENABLE ROW LEVEL SECURITY;
CREATE POLICY classes_teacher_owner ON schools_classes
  USING (
    current_setting('app.current_user_role', true) = 'admin'
    OR teacher_id = current_setting('app.current_user_id', true)
  );
