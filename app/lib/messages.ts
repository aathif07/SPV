import { desc, eq, sql } from "drizzle-orm";
import { db } from "@/db/client";
import { messages, type NewMessage } from "@/db/schema";

let tableReady: Promise<unknown> | undefined;

/**
 * The live database was filled from an SQL import and has no deploy step for
 * migrations, so the table is created on first use. Mirrors
 * db/migrations/0001_messages.sql.
 */
function ensureTable() {
  tableReady ??= db
    .execute(sql`
      CREATE TABLE IF NOT EXISTS messages (
        id varchar(36) NOT NULL PRIMARY KEY,
        topic varchar(32) NOT NULL,
        name varchar(120) NOT NULL,
        mobile varchar(20) NOT NULL,
        district varchar(80),
        constituency varchar(120),
        message text NOT NULL,
        created_at datetime(3) NOT NULL,
        INDEX messages_created_at_idx (created_at)
      ) DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)
    .catch((error) => {
      tableReady = undefined;
      throw error;
    });
  return tableReady;
}

export async function createMessage(input: NewMessage) {
  await ensureTable();
  await db.insert(messages).values(input);
}

export async function listMessages() {
  await ensureTable();
  return db.select().from(messages).orderBy(desc(messages.createdAt));
}

export async function deleteMessage(id: string) {
  await ensureTable();
  await db.delete(messages).where(eq(messages.id, id));
}
