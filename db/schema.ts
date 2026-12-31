import {
  mysqlTable,
  text,
  mediumtext,
  varchar,
  datetime,
  index,
  int,
  boolean,
} from "drizzle-orm/mysql-core";

/*
 * MySQL / MariaDB (Hostinger). Ids and timestamps are filled in by the app, so
 * a new row is complete before it is written. Bodies are `mediumtext` because
 * `text` stops at 64 KB, which long Tamil articles can reach.
 */
const id = () =>
  varchar("id", { length: 36 }).primaryKey().$defaultFn(() => crypto.randomUUID());

const timestamp = (name: string) => datetime(name, { fsp: 3 });
const createdNow = (name: string) => timestamp(name).notNull().$defaultFn(() => new Date());

/** People who can sign in to /admin. */
export const adminUsers = mysqlTable("admin_users", {
  id: id(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: varchar("name", { length: 120 }).notNull(),
  createdAt: createdNow("created_at"),
});

/** Server-side sessions. Only the hash of the cookie token is stored. */
export const sessions = mysqlTable(
  "sessions",
  {
    id: id(),
    tokenHash: varchar("token_hash", { length: 64 }).notNull().unique(),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at").notNull(),
    createdAt: createdNow("created_at"),
  },
  (table) => [index("sessions_user_id_idx").on(table.userId)],
);

/**
 * Blog posts. Every reader-facing string exists in English and Tamil; the
 * Tamil columns are optional so a post can go out in one language first.
 */
export const posts = mysqlTable(
  "posts",
  {
    id: id(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),

    titleEn: varchar("title_en", { length: 300 }).notNull(),
    titleTa: varchar("title_ta", { length: 300 }),

    // Short description shown on the blog listing card.
    excerptEn: text("excerpt_en").notNull().$defaultFn(() => ""),
    excerptTa: text("excerpt_ta"),

    // Full article body, stored as HTML from the rich text editor.
    contentEn: mediumtext("content_en").notNull().$defaultFn(() => ""),
    contentTa: mediumtext("content_ta"),

    coverImageUrl: text("cover_image_url"),
    coverImageAlt: varchar("cover_image_alt", { length: 300 }),

    category: varchar("category", { length: 80 }),
    status: varchar("status", { length: 16 }).notNull().default("draft"),

    publishedAt: timestamp("published_at"),
    authorId: varchar("author_id", { length: 36 }).references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    createdAt: createdNow("created_at"),
    updatedAt: createdNow("updated_at"),
  },
  (table) => [
    index("posts_status_published_at_idx").on(table.status, table.publishedAt),
  ],
);

/**
 * Achievements shown as cards on the homepage and on /achievements. Ordered
 * by `sortOrder`; Tamil columns are optional, as with posts.
 */
export const achievements = mysqlTable(
  "achievements",
  {
    id: id(),
    slug: varchar("slug", { length: 255 }).notNull().unique(),

    titleEn: varchar("title_en", { length: 300 }).notNull(),
    titleTa: varchar("title_ta", { length: 300 }),

    // One or two sentences for the card.
    summaryEn: text("summary_en").notNull().$defaultFn(() => ""),
    summaryTa: text("summary_ta"),

    // Full write-up for the detail page, stored as HTML.
    contentEn: mediumtext("content_en").notNull().$defaultFn(() => ""),
    contentTa: mediumtext("content_ta"),

    imageUrl: text("image_url"),
    imageAlt: varchar("image_alt", { length: 300 }),
    // Key into the icon set in app/components/achievement-icon.tsx.
    icon: varchar("icon", { length: 32 }).notNull().default("award"),
    // Renders the card in solid red.
    highlight: boolean("highlight").notNull().default(false),

    sortOrder: int("sort_order").notNull().default(0),
    status: varchar("status", { length: 16 }).notNull().default("published"),

    createdAt: createdNow("created_at"),
    updatedAt: createdNow("updated_at"),
  },
  (table) => [index("achievements_status_sort_idx").on(table.status, table.sortOrder)],
);

/** Submissions from the "Share your voice" form on the homepage. */
export const messages = mysqlTable(
  "messages",
  {
    id: id(),
    topic: varchar("topic", { length: 32 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    mobile: varchar("mobile", { length: 20 }).notNull(),
    district: varchar("district", { length: 80 }),
    constituency: varchar("constituency", { length: 120 }),
    message: text("message").notNull(),
    createdAt: createdNow("created_at"),
  },
  (table) => [index("messages_created_at_idx").on(table.createdAt)],
);

export type Message = typeof messages.$inferSelect;
export type NewMessage = typeof messages.$inferInsert;
export type AdminUser = typeof adminUsers.$inferSelect;
export type Post = typeof posts.$inferSelect;
export type NewPost = typeof posts.$inferInsert;
export type Achievement = typeof achievements.$inferSelect;
