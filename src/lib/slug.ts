export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

// Top-level paths a category slug must not shadow.
export const RESERVED_SLUGS = new Set(["admin", "api", "login", "search", "sitemap.xml", "robots.txt"]);
