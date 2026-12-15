-- Additive migration for existing Turso databases.
-- Take and verify a database backup before running this statement.
-- Run once; it preserves every existing reward row and only adds nullable revocation metadata.
ALTER TABLE event_attendance_rewards ADD COLUMN revoked_at TEXT;
