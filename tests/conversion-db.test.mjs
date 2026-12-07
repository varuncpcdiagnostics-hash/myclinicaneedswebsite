import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { randomUUID } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";

const initialSchema = await readFile(new URL("../db/001-inquiries.sql", import.meta.url), "utf8");
const conversionSchema = await readFile(new URL("../db/002-conversion.sql", import.meta.url), "utf8");

test("the conversion migration preserves existing enquiries and submission idempotency", async () => {
  const db = new PGlite();
  try {
    await db.exec(initialSchema);
    const id = randomUUID();
    const original = [id, "Sample contact", "demo@example.invalid", "Example", "lis", "Original enquiry"];
    await db.query("INSERT INTO inquiries (submission_id, name, email, organization, service, message) VALUES ($1, $2, $3, $4, $5, $6)", original);
    await db.exec(conversionSchema);
    await db.exec(conversionSchema);
    const existing = await db.query("SELECT kind, source, message FROM inquiries WHERE submission_id = $1", [id]);
    assert.deepEqual(existing.rows, [{ kind: "enquiry", source: null, message: "Original enquiry" }]);

    const demo = [randomUUID(), ...original.slice(1, 5), ""];
    const insert = `INSERT INTO inquiries (submission_id, name, email, organization, service, message, kind, source, phone, preferred_date)
      VALUES ($1, $2, $3, $4, $5, $6, 'demo', 'live-demo', '+91 99900 00000', '2030-01-01')
      ON CONFLICT (submission_id) DO NOTHING`;
    await db.query(insert, demo);
    await db.query(insert, demo);
    const result = await db.query("SELECT kind, source, preferred_date::text FROM inquiries WHERE submission_id = $1", [demo[0]]);
    assert.deepEqual(result.rows, [{ kind: "demo", source: "live-demo", preferred_date: "2030-01-01" }]);
  } finally {
    await db.close();
  }
});
