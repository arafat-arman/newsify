import "server-only";
import { and, asc, count, desc, eq, gt, sql } from "drizzle-orm";
import { cacheLife, cacheTag } from "next/cache";
import { categories, db, posts } from "@/db";

// One tag for all public content: any admin write calls updateTag(NEWS_TAG).
// ponytail: single global tag, split per category/post if write volume grows
export const NEWS_TAG = "news";

const card = {
  id: posts.id,
  title: posts.title,
  slug: posts.slug,
  excerpt: posts.excerpt,
  coverImage: posts.coverImage,
  byline: posts.byline,
  publishedAt: posts.publishedAt,
  categoryName: categories.name,
  categorySlug: categories.slug,
};
export type PostCard = {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImage: string | null;
  byline: string;
  publishedAt: Date | null;
  categoryName: string;
  categorySlug: string;
};

const live = eq(posts.published, true);
const cards = () => db.select(card).from(posts).innerJoin(categories, eq(categories.id, posts.categoryId));

export async function getCategories() {
  "use cache";
  cacheLife("days");
  cacheTag(NEWS_TAG);
  return db.select().from(categories).orderBy(asc(categories.position), asc(categories.name));
}

export async function getHome() {
  "use cache";
  cacheLife("hours");
  cacheTag(NEWS_TAG);

  const featured = await cards().where(and(live, eq(posts.featured, true))).orderBy(desc(posts.publishedAt)).limit(5);
  const recent = await cards().where(live).orderBy(desc(posts.publishedAt)).limit(15);
  // No featured posts yet → fall back to latest so the homepage is never empty.
  const top = featured.length ? featured : recent.slice(0, 5);
  const topIds = new Set(top.map((p) => p.id));
  const latest = recent.filter((p) => !topIds.has(p.id)).slice(0, 8);

  const homeCats = (await getCategories()).filter((c) => c.showOnHome);
  // ponytail: one query per home category; fine for ~10 categories, swap for a window-function query if it grows
  const blocks = await Promise.all(
    homeCats.map(async (c) => ({
      category: c,
      posts: await cards().where(and(live, eq(posts.categoryId, c.id))).orderBy(desc(posts.publishedAt)).limit(5),
    })),
  );

  return { top, latest, blocks: blocks.filter((b) => b.posts.length) };
}

export async function getBreaking() {
  "use cache";
  cacheLife("minutes"); // the 24h window must roll forward even without writes
  cacheTag(NEWS_TAG);
  return cards()
    .where(and(live, gt(posts.breakingAt, sql`now() - interval '24 hours'`)))
    .orderBy(desc(posts.breakingAt))
    .limit(10);
}

export const PAGE_SIZE = 20;

export async function getCategoryPage(slug: string, page: number) {
  "use cache";
  cacheLife("hours");
  cacheTag(NEWS_TAG);
  const [category] = await db.select().from(categories).where(eq(categories.slug, slug));
  if (!category) return null;
  const where = and(live, eq(posts.categoryId, category.id));
  const [items, [{ total }]] = await Promise.all([
    cards().where(where).orderBy(desc(posts.publishedAt)).limit(PAGE_SIZE).offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(posts).where(where),
  ]);
  return { category, items, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getPost(slug: string) {
  "use cache";
  cacheLife("days");
  cacheTag(NEWS_TAG);
  const [row] = await db
    .select({ post: posts, categoryName: categories.name, categorySlug: categories.slug })
    .from(posts)
    .innerJoin(categories, eq(categories.id, posts.categoryId))
    .where(and(live, eq(posts.slug, slug)));
  if (!row) return null;
  const related = await cards()
    .where(and(live, eq(posts.categoryId, row.post.categoryId), sql`${posts.id} <> ${row.post.id}`))
    .orderBy(desc(posts.publishedAt))
    .limit(4);
  return { ...row, related };
}

export async function searchPosts(q: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag(NEWS_TAG);
  const doc = sql`to_tsvector('english', ${posts.title} || ' ' || ${posts.excerpt} || ' ' || ${posts.bodyText})`;
  const query = sql`websearch_to_tsquery('english', ${q})`;
  return cards()
    .where(and(live, sql`${doc} @@ ${query}`))
    .orderBy(sql`ts_rank(${doc}, ${query}) desc`, desc(posts.publishedAt))
    .limit(30);
}

export async function getSitemapPosts() {
  "use cache";
  cacheLife("hours");
  cacheTag(NEWS_TAG);
  return db
    .select({ slug: posts.slug, categorySlug: categories.slug, updatedAt: posts.updatedAt })
    .from(posts)
    .innerJoin(categories, eq(categories.id, posts.categoryId))
    .where(live)
    .orderBy(desc(posts.publishedAt))
    .limit(5000);
}
