export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

// All dates render in one fixed timezone so server output is deterministic.
export const SITE_TIMEZONE = "Asia/Dhaka";

export function formatDate(d: Date | string | null, withTime = false) {
  if (!d) return "";
  return new Date(d).toLocaleString("en-US", {
    timeZone: SITE_TIMEZONE,
    month: "short",
    day: "numeric",
    year: "numeric",
    ...(withTime && { hour: "numeric", minute: "2-digit" }),
  });
}

export const postUrl = (p: { categorySlug: string; slug: string }) => `/${p.categorySlug}/${p.slug}`;
