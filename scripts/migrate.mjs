import "dotenv/config";
import mysql from "mysql2/promise";

const database = process.env.DB_NAME ?? "first_job";
if (!/^[a-zA-Z0-9_]+$/.test(database)) throw new Error("DB_NAME contains unsupported characters");

const migrations = [
  "users.sql",
  "platform.sql",
  "auth_sessions.sql",
  "onboarding.sql",
  "employer_premium.sql",
  "resume_discovery.sql",
  "superadmin_lifecycle.sql",
  "auth_abuse_limits.sql",
  "premium_webhook_events.sql",
];

const connection = await mysql.createConnection({
  host: process.env.DB_HOST ?? "127.0.0.1",
  port: Number(process.env.DB_PORT ?? 3306),
  user: process.env.DB_USER ?? "root",
  password: process.env.DB_PASSWORD ?? "",
  multipleStatements: true,
});

try {
  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${database}\``);
  await connection.query(`USE \`${database}\``);
  await connection.query(`CREATE TABLE IF NOT EXISTS schema_migrations (
    version VARCHAR(160) NOT NULL PRIMARY KEY,
    applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`);
  for (const version of migrations) {
    const [applied] = await connection.execute("SELECT version FROM schema_migrations WHERE version = ?", [version]);
    if (applied.length) continue;
    const sql = (await (await import("node:fs/promises")).readFile(new URL(`../src/database_log/${version}`, import.meta.url), "utf8"))
      .replace(/\bfirst_job\b/g, database);
    await connection.query(sql);
    await connection.execute("INSERT INTO schema_migrations (version) VALUES (?)", [version]);
    process.stdout.write(`Applied ${version}\n`);
  }
} finally {
  await connection.end();
}
