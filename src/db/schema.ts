import { sql } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const users = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  email: text().notNull().unique(),
  name: text().notNull(),
  passwordHash: text().notNull(),
  failedLogins: integer().notNull().default(0),
  lockedUntil: timestamp({ withTimezone: true }),
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
});

export const sessions = pgTable("sessions", {
  // sha256 of the cookie token; the raw token never touches the DB
  id: text().primaryKey(),
  userId: uuid()
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp({ withTimezone: true }).notNull(),
});

export const categories = pgTable("categories", {
  id: serial().primaryKey(),
  name: text().notNull(),
  slug: text().notNull().unique(),
  position: integer().notNull().default(0),
  showOnHome: boolean().notNull().default(true),
});

export const posts = pgTable(
  "posts",
  {
    id: serial().primaryKey(),
    title: text().notNull(),
    slug: text().notNull().unique(),
    excerpt: text().notNull().default(""),
    body: jsonb().notNull(),
    bodyText: text().notNull().default(""),
    coverImage: text(),
    byline: text().notNull().default(""),
    categoryId: integer()
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    published: boolean().notNull().default(false),
    featured: boolean().notNull().default(false),
    breakingAt: timestamp({ withTimezone: true }),
    publishedAt: timestamp({ withTimezone: true }),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    index("posts_published_idx").on(t.published, t.publishedAt),
    index("posts_category_idx").on(t.categoryId, t.publishedAt),
    index("posts_search_idx").using(
      "gin",
      sql`to_tsvector('english', ${t.title} || ' ' || ${t.excerpt} || ' ' || ${t.bodyText})`,
    ),
  ],
);

export type Category = typeof categories.$inferSelect;
export type Post = typeof posts.$inferSelect;
