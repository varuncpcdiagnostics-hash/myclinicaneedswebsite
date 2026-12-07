import { readFile } from "node:fs/promises";
import pg from "pg";

try {
  process.loadEnvFile(process.env.ENV_FILE || ".env.local");
} catch (error) {
  if (error.code !== "ENOENT" || process.env.ENV_FILE) throw error;
}
if (!process.env.DATABASE_URL) throw new Error("Set DATABASE_URL before running the migration.");
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 8000, query_timeout: 30000 });
try {
  await pool.query(await readFile(new URL("../db/001-inquiries.sql", import.meta.url), "utf8"));
  await pool.query(await readFile(new URL("../db/002-conversion.sql", import.meta.url), "utf8"));
  await pool.query(await readFile(new URL("../db/003-admin.sql", import.meta.url), "utf8"));
  console.log("Inquiry, conversion and admin schemas applied.");
} finally {
  await pool.end();
}


