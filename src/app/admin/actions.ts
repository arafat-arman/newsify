"use server";

import type { JSONContent } from "@tiptap/core";
import { and, asc, count, eq, ne, sql } from "drizzle-orm";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { categories, db, posts, sessions, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { docToText, sanitizeDoc } from "@/lib/content";
import { NEWS_TAG } from "@/lib/data";
import { hashPassword } from "@/lib/password";
import { RESERVED_SLUGS, slugify } from "@/lib/slug";

export type ActionResult = { ok: boolean; message: string } | null;
const fail = (message: string): ActionResult => ({ ok: false, message });
const done = (message: string): ActionResult => ({ ok: true, message });

const str = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const isHttpUrl = (u: string) => /^https?:\/\/\S+$/i.test(u);

/* ---------- posts ---------- */

export async function savePost(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const user = await requireUser();
  const id = Number(form.get("id")) || null;
  const title = str(form, "title");
  const categoryId = Number(form.get("categoryId"));
  const coverImage = str(form, "coverImage");
  if (!title) return fail("Title is required.");
  if (!categoryId) return fail("Pick a category.");
  if (coverImage && !isHttpUrl(coverImage)) return fail("Cover image must be an http(s) URL.");

  let body: JSONContent;
  try {
    body = sanitizeDoc(JSON.parse(String(form.get("body") || '{"type":"doc","content":[]}')));
    if (body.type !== "doc") throw new Error();
  } catch {
    return fail("Article body is invalid.");
  }

  let slug = slugify(str(form, "slug") || title);
  if (!slug) return fail("Slug is empty — use letters or numbers in the title.");
  const [taken] = await db
    .select({ id: posts.id })
    .from(posts)
    .where(and(eq(posts.slug, slug), id ? ne(posts.id, id) : undefined));
  if (taken) {
    if (str(form, "slug")) return fail(`Slug "${slug}" is already used by another post.`);
    slug = `${slug}-${Date.now().toString(36)}`;
  }

  const published = form.get("published") === "on";
  const breaking = form.get("breaking") === "on";
  const existing = id ? (await db.select().from(posts).where(eq(posts.id, id)))[0] : undefined;
  if (id && !existing) return fail("Post not found.");

  const values = {
    title,
    slug,
    excerpt: str(form, "excerpt"),
    byline: str(form, "byline") || user.name,
    categoryId,
    coverImage: coverImage || null,
    body,
    bodyText: docToText(body).slice(0, 100_000),
    published,
    featured: form.get("featured") === "on",
    // First publish stamps the date; republishing keeps the original.
    publishedAt: published ? (existing?.publishedAt ?? new Date()) : (existing?.publishedAt ?? null),
    // Keep the original breaking time while it stays ticked, so the 24h window doesn't reset on every save.
    breakingAt: breaking ? (existing?.breakingAt ?? new Date()) : null,
    updatedAt: new Date(),
  };

  let postId = id;
  if (existing) {
    await db.update(posts).set(values).where(eq(posts.id, existing.id));
  } else {
    [{ id: postId }] = await db.insert(posts).values(values).returning({ id: posts.id });
  }
  updateTag(NEWS_TAG);
  if (!existing) redirect(`/admin/posts/${postId}?created=1`);
  return done(published ? "Saved and published." : "Draft saved.");
}

export async function deletePost(form: FormData) {
  await requireUser();
  await db.delete(posts).where(eq(posts.id, Number(form.get("id"))));
  updateTag(NEWS_TAG);
  redirect("/admin");
}

/* ---------- categories ---------- */

function categoryFields(form: FormData) {
  const name = str(form, "name");
  const slug = slugify(str(form, "slug") || name);
  if (!name || !slug) return { error: "Name is required." };
  if (RESERVED_SLUGS.has(slug)) return { error: `"${slug}" is reserved, pick another slug.` };
  return { name, slug, showOnHome: form.get("showOnHome") === "on" };
}

const isUniqueViolation = (e: unknown) => (e as { cause?: { code?: string } })?.cause?.code === "23505" || (e as { code?: string })?.code === "23505";

export async function createCategory(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireUser();
  const f = categoryFields(form);
  if ("error" in f) return fail(f.error!);
  const [{ max }] = await db.select({ max: sql<number>`coalesce(max(${categories.position}), -1)` }).from(categories);
  try {
    await db.insert(categories).values({ ...f, position: Number(max) + 1 });
  } catch (e) {
    if (isUniqueViolation(e)) return fail(`Slug "${f.slug}" already exists.`);
    throw e;
  }
  updateTag(NEWS_TAG);
  return done(`Added ${f.name}.`);
}

export async function updateCategory(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireUser();
  const f = categoryFields(form);
  if ("error" in f) return fail(f.error!);
  try {
    await db.update(categories).set(f).where(eq(categories.id, Number(form.get("id"))));
  } catch (e) {
    if (isUniqueViolation(e)) return fail(`Slug "${f.slug}" already exists.`);
    throw e;
  }
  updateTag(NEWS_TAG);
  return done("Saved.");
}

export async function moveCategory(form: FormData) {
  await requireUser();
  const id = Number(form.get("id"));
  const dir = form.get("dir") === "up" ? -1 : 1;
  const list = await db.select().from(categories).orderBy(asc(categories.position), asc(categories.name));
  const i = list.findIndex((c) => c.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return;
  [list[i], list[j]] = [list[j], list[i]];
  // Rewrite all positions so gaps/duplicates from older data get normalised.
  await db.transaction(async (tx) => {
    for (const [pos, c] of list.entries()) {
      await tx.update(categories).set({ position: pos }).where(eq(categories.id, c.id));
    }
  });
  updateTag(NEWS_TAG);
}

export async function deleteCategory(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireUser();
  const id = Number(form.get("id"));
  const [{ n }] = await db.select({ n: count() }).from(posts).where(eq(posts.categoryId, id));
  if (n > 0) return fail(`Can't delete: ${n} post(s) still use this category. Move them first.`);
  await db.delete(categories).where(eq(categories.id, id));
  updateTag(NEWS_TAG);
  return done("Deleted.");
}

/* ---------- users ---------- */

const MIN_PASSWORD = 8;

export async function createUser(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  await requireUser();
  const name = str(form, "name");
  const email = str(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!name || !email.includes("@")) return fail("Name and a valid email are required.");
  if (password.length < MIN_PASSWORD) return fail(`Password must be at least ${MIN_PASSWORD} characters.`);
  try {
    await db.insert(users).values({ name, email, passwordHash: await hashPassword(password) });
  } catch (e) {
    if (isUniqueViolation(e)) return fail("That email already has an account.");
    throw e;
  }
  return done(`Created ${email}. Share the password with them securely.`);
}

export async function resetPassword(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const id = String(form.get("id"));
  const password = String(form.get("password") ?? "");
  if (password.length < MIN_PASSWORD) return fail(`Password must be at least ${MIN_PASSWORD} characters.`);
  await db
    .update(users)
    .set({ passwordHash: await hashPassword(password), failedLogins: 0, lockedUntil: null })
    .where(eq(users.id, id));
  // Sign the user out everywhere (unless it's you, so you keep this session).
  if (id !== me.id) await db.delete(sessions).where(eq(sessions.userId, id));
  return done("Password updated.");
}

export async function deleteUser(_prev: ActionResult, form: FormData): Promise<ActionResult> {
  const me = await requireUser();
  const id = String(form.get("id"));
  if (id === me.id) return fail("You can't delete your own account.");
  await db.delete(users).where(eq(users.id, id));
  return done("User deleted.");
}
