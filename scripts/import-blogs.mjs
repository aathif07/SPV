/**
 * Imports the blog posts converted from public/Blogs.zip.
 *
 *   npm run blogs:import
 *
 * Each post in db/seed/blogs.json is inserted as published, or updated in
 * place when a post with the same slug already exists, so it is safe to run
 * again. Images are served from public/images/blog and
 * stay there.
 */
import { readFile } from "node:fs/promises";
import mysql from "mysql2/promise";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error("DATABASE_URL is not set.");
  process.exit(1);
}

const posts = JSON.parse(await readFile(new URL("../db/seed/blogs.json", import.meta.url), "utf8"));
const pool = mysql.createPool({ uri: connectionString, connectionLimit: 1, charset: "utf8mb4", timezone: "Z" });
let created = 0;
let updated = 0;

try {
  for (const post of posts) {
    const publishedAt = post.publishedAt ? new Date(post.publishedAt) : null;
    const now = new Date();
    const [result] = await pool.query(
      `INSERT INTO posts (id, slug, title_en, excerpt_en, content_en, cover_image_url, cover_image_alt,
                          category, status, published_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title_en = VALUES(title_en),
         excerpt_en = VALUES(excerpt_en),
         content_en = VALUES(content_en),
         cover_image_url = VALUES(cover_image_url),
         cover_image_alt = VALUES(cover_image_alt),
         category = VALUES(category),
         status = VALUES(status),
         published_at = VALUES(published_at),
         updated_at = VALUES(updated_at)`,
      [
        crypto.randomUUID(),
        post.slug,
        post.titleEn,
        post.excerptEn,
        post.contentEn,
        post.coverImageUrl,
        post.coverImageAlt,
        post.category,
        publishedAt,
        now,
        now,
      ],
    );
    // MySQL reports 1 for an insert and 2 for an update.
    if (result.affectedRows === 1) created += 1;
    else updated += 1;
  }
  console.log(`Blogs imported: ${created} created, ${updated} updated.`);
} catch (error) {
  console.error("Import failed:", error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
