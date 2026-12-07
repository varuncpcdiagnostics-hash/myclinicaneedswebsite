import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Pool } from "pg";
import type { PGlite } from "@electric-sql/pglite";

const runtime = globalThis as typeof globalThis & {
  myClinicalNeedPool?: Pool;
  myClinicalNeedLocal?: Promise<PGlite>;
};

async function openLocalDatabase() {
  const { PGlite } = await import("@electric-sql/pglite");
  const client = new PGlite(join(process.cwd(), ".local-db"));
  try {
    await client.exec(await readFile(join(process.cwd(), "db", "001-inquiries.sql"), "utf8"));
    await client.exec(await readFile(join(process.cwd(), "db", "002-conversion.sql"), "utf8"));
    await client.exec(await readFile(join(process.cwd(), "db", "003-admin.sql"), "utf8"));
    return client;
  } catch (error) {
    await client.close();
    throw error;
  }
}

export async function database(): Promise<{
  query<Row extends Record<string, unknown>>(sql: string, params?: unknown[]): Promise<{ rows: Row[]; rowCount: number | null }>;
}> {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString && process.env.LOCAL_DATABASE === "1") {
    runtime.myClinicalNeedLocal ??= openLocalDatabase().catch((error) => {
      delete runtime.myClinicalNeedLocal;
      throw error;
    });
    const client = await runtime.myClinicalNeedLocal;
    return {
      async query<Row extends Record<string, unknown>>(sql: string, params?: unknown[]) {
        const result = await client.query<Row>(sql, params);
        return { rows: result.rows, rowCount: result.affectedRows ?? result.rows.length };
      },
    };
  }
  if (!connectionString) throw new Error("DATABASE_URL is missing.");
  if (!runtime.myClinicalNeedPool) {
    const pool = new Pool({
      connectionString,
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 8_000,
      statement_timeout: 10_000,
    });
    pool.on("error", () => console.error("An idle PostgreSQL connection closed unexpectedly."));
    runtime.myClinicalNeedPool = pool;
  }
  return runtime.myClinicalNeedPool;
}



