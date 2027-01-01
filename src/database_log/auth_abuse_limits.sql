USE first_job;

SET @has_user_otps_total_attempts = (
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'user_otps' AND column_name = 'total_attempts'
);
SET @user_otps_total_attempts_sql = IF(@has_user_otps_total_attempts = 0,
    'ALTER TABLE user_otps ADD COLUMN total_attempts SMALLINT UNSIGNED NOT NULL DEFAULT 0 AFTER attempts', 'SELECT 1');
PREPARE user_otps_total_attempts_stmt FROM @user_otps_total_attempts_sql;
EXECUTE user_otps_total_attempts_stmt;
DEALLOCATE PREPARE user_otps_total_attempts_stmt;

SET @has_user_otps_resend_count = (
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'user_otps' AND column_name = 'resend_count'
);
SET @user_otps_resend_count_sql = IF(@has_user_otps_resend_count = 0,
    'ALTER TABLE user_otps ADD COLUMN resend_count TINYINT UNSIGNED NOT NULL DEFAULT 0 AFTER total_attempts', 'SELECT 1');
PREPARE user_otps_resend_count_stmt FROM @user_otps_resend_count_sql;
EXECUTE user_otps_resend_count_stmt;
DEALLOCATE PREPARE user_otps_resend_count_stmt;
