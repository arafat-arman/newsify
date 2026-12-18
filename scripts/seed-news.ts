// Fills the site with real, credited news from scripts/news.json. Safe to re-run (skips existing slugs).
// Usage: npm run db:seed && npm run db:seed-news
//
// - The Daily Star: headline, our own short summary and a link to the original. No article text or photos are copied.
// - Wikinews: full text, republished under CC BY 2.5 with credit.
// - Photos: freely licensed files from Wikimedia Commons, credited at the end of each post.
import { config } from "dotenv";
config({ path: ".env.local" });

(async () => {
  const { db, categories, posts } = await import("../src/db");
  const { docToText, sanitizeDoc } = await import("../src/lib/content");
  const { slugify } = await import("../src/lib/slug");
  const { default: news } = await import("./news.json");

  const cats = await db.select().from(categories);
  const categoryIds = new Map(cats.map((c) => [c.slug, c.id]));

  const rows = news.map((n): typeof posts.$inferInsert => {
    const categoryId = categoryIds.get(n.category);
    if (!categoryId) throw new Error(`Category "${n.category}" not found. Run \`npm run db:seed\` first.`);
    const body = sanitizeDoc(n.body);
    const publishedAt = new Date(n.publishedAt);
    return {
      title: n.title,
      slug: slugify(n.title),
      excerpt: n.excerpt,
      body,
      bodyText: docToText(body),
      coverImage: n.coverImage,
      byline: n.byline,
      categoryId,
      published: true,
      featured: n.featured,
      publishedAt,
      createdAt: publishedAt,
      updatedAt: publishedAt,
    };
  });

  const inserted = await db.insert(posts).values(rows).onConflictDoNothing().returning({ id: posts.id });
  console.log(`Inserted ${inserted.length} news posts (${rows.length - inserted.length} already existed).`);
  process.exit(0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
