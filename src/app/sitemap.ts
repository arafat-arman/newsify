import type { MetadataRoute } from "next";
import { getCategories, getSitemapPosts } from "@/lib/data";
import { SITE_URL } from "@/lib/format";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cats, posts] = await Promise.all([getCategories(), getSitemapPosts()]);
  return [
    { url: SITE_URL, changeFrequency: "hourly", priority: 1 },
    ...cats.map((c) => ({ url: `${SITE_URL}/${c.slug}`, changeFrequency: "hourly" as const, priority: 0.8 })),
    ...posts.map((p) => ({ url: `${SITE_URL}/${p.categorySlug}/${p.slug}`, lastModified: p.updatedAt })),
  ];
}
