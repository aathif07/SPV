/**
 * One-time copy of the PostgreSQL data into an empty MySQL database that
 * already has the tables (`npm run db:migrate`). Sessions are not copied.
 *
 *   PG_URL=postgresql://… DATABASE_URL=mysql://… node scripts/pg-to-mysql.mjs
 *
 * Images held in the old S3 storage are saved under public/images/uploads and
 * their links are rewritten, so the new site does not depend on the old server.
 */
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import mysql from "mysql2/promise";
import pg from "pg";

const { PG_URL, DATABASE_URL, S3_PUBLIC_BASE_URL } = process.env;
if (!PG_URL || !DATABASE_URL) {
  console.error("Set PG_URL (source) and DATABASE_URL (MySQL target).");
  process.exit(1);
}

const oldBase = S3_PUBLIC_BASE_URL?.replace(/\/$/, "");
const copied = new Map();
const missing = new Set();

async function moveMedia(value) {
  if (typeof value !== "string" || !oldBase) return value;
  const pattern = new RegExp(`${oldBase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}/[^"'\\s<>)]+`, "g");

  let result = value;
  for (const url of new Set(value.match(pattern) ?? [])) {
    if (!copied.has(url)) {
      const key = url.slice(oldBase.length + 1);
      const root = path.resolve("public/images/uploads");
      const target = path.resolve(root, key);
      if (!target.startsWith(root + path.sep)) throw new Error(`Unsafe image path: ${key}`);
      try {
        const response = await fetch(url, { signal: AbortSignal.timeout(15_000) });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        await mkdir(path.dirname(target), { recursive: true });
        await writeFile(target, new Uint8Array(await response.arrayBuffer()));
        copied.set(url, `/images/uploads/${key}`);
      } catch (error) {
        missing.add(url);
        console.warn(`Could not download ${url} (${error.message}); link left as it was.`);
        copied.set(url, url);
      }
    }
    result = result.replaceAll(url, copied.get(url));
  }
  return result;
}

const source = new pg.Pool({ connectionString: PG_URL, max: 1 });
const target = await mysql.createConnection({ uri: DATABASE_URL, charset: "utf8mb4", timezone: "Z" });

try {
  await target.beginTransaction();
  // Parents first, because of the foreign keys.
  for (const table of ["admin_users", "posts", "achievements"]) {
    const [[{ n }]] = await target.query(`select count(*) as n from ${table}`);
    if (Number(n) > 0) throw new Error(`${table} in MySQL is not empty.`);

    const { rows } = await source.query(`select * from ${table}`);
    for (const row of rows) {
      const columns = Object.keys(row);
      const values = [];
      for (const column of columns) values.push(await moveMedia(row[column]));
      await target.query(
        `insert into ${table} (${columns.map((c) => `\`${c}\``).join(", ")}) values (?)`,
        [values],
      );
    }
    console.log(`${table}: ${rows.length} rows copied`);
  }
  await target.commit();
  console.log(`Images copied from old storage: ${copied.size - missing.size}, not reachable: ${missing.size}`);
} catch (error) {
  await target.rollback();
  console.error("Copy failed:", error.message);
  process.exitCode = 1;
} finally {
  await target.end();
  await source.end();
}
