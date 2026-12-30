import mysql, { type Pool } from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "./schema";

declare global {
  // Reused across HMR reloads in dev so we do not leak connection pools.
  var __spvPool: Pool | undefined;
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL is not set. Add it to .env (see .env.example).");
  }
  return mysql.createPool({
    uri: connectionString,
    connectionLimit: 5,
    idleTimeout: 30_000,
    connectTimeout: 10_000,
    charset: "utf8mb4",
    // Timestamps are stored as UTC.
    timezone: "Z",
  });
}

const pool = globalThis.__spvPool ?? createPool();
if (process.env.NODE_ENV !== "production") globalThis.__spvPool = pool;

export const db = drizzle(pool, { schema, mode: "default" });
export { schema };
