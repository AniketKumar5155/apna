USE first_job;

SET @has_subscription_event_created = (
    SELECT COUNT(*) FROM information_schema.columns
    WHERE table_schema = DATABASE() AND table_name = 'employer_subscriptions'
      AND column_name = 'last_stripe_event_created'
);
SET @subscription_event_created_sql = IF(@has_subscription_event_created = 0,
    'ALTER TABLE employer_subscriptions ADD COLUMN last_stripe_event_created BIGINT UNSIGNED NOT NULL DEFAULT 0 AFTER status', 'SELECT 1');
PREPARE subscription_event_created_stmt FROM @subscription_event_created_sql;
EXECUTE subscription_event_created_stmt;
DEALLOCATE PREPARE subscription_event_created_stmt;

CREATE TABLE IF NOT EXISTS stripe_webhook_events (
    event_id VARCHAR(255) NOT NULL PRIMARY KEY,
    event_type VARCHAR(120) NOT NULL,
    event_created BIGINT UNSIGNED NOT NULL,
    processed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
