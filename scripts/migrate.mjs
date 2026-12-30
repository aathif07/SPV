/** Applies pending Drizzle migrations. Run on deploy: `npm run db:migrate`. */
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const pool = mysql.createPool({ uri: connectionString, connectionLimit: 1, charset: "utf8mb4", timezone: "Z" });
try {
  await migrate(drizzle(pool), { migrationsFolder: "./db/migrations" });
  console.log("Migrations applied.");
} catch (error) {
  console.error("Migration failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
