import { and, asc, count, desc, eq, ilike, type SQL } from "drizzle-orm";
import Link from "next/link";
import { categories, db, posts } from "@/db";
import { requireUser } from "@/lib/auth";
import { formatDate } from "@/lib/format";

const PER_PAGE = 30;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function PostsAdmin({ searchParams }: PageProps<"/admin">) {
  await requireUser();
  const sp = await searchParams;
  const q = one(sp.q).trim();
  const status = one(sp.status);
  const cat = Number(one(sp.category)) || 0;
  const page = Math.max(1, Number(one(sp.page)) || 1);

  const filters: SQL[] = [];
  if (q) filters.push(ilike(posts.title, `%${q.replace(/[%_\\]/g, "\\$&")}%`));
  if (status === "published") filters.push(eq(posts.published, true));
  if (status === "draft") filters.push(eq(posts.published, false));
  if (cat) filters.push(eq(posts.categoryId, cat));
  const where = and(...filters);

  const [rows, [{ total }], cats] = await Promise.all([
    db
      .select({
        // Only what the table shows: article bodies are large and not needed here.
        post: {
          id: posts.id,
          title: posts.title,
          slug: posts.slug,
          published: posts.published,
          featured: posts.featured,
          breakingAt: posts.breakingAt,
          updatedAt: posts.updatedAt,
        },
        categoryName: categories.name,
        categorySlug: categories.slug,
      })
      .from(posts)
      .innerJoin(categories, eq(categories.id, posts.categoryId))
      .where(where)
      .orderBy(desc(posts.updatedAt))
      .limit(PER_PAGE)
      .offset((page - 1) * PER_PAGE),
    db.select({ total: count() }).from(posts).where(where),
    db.select().from(categories).orderBy(asc(categories.position)),
  ]);
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const pageHref = (p: number) => `/admin?${new URLSearchParams({ q, status, category: cat ? String(cat) : "", page: String(p) })}`;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Posts <span className="text-base font-normal text-stone-500">({total})</span></h1>
        <Link href="/admin/posts/new" className="btn-primary">+ New post</Link>
      </div>

      <form className="flex flex-wrap gap-2">
        <input name="q" defaultValue={q} placeholder="Search titles…" className="input max-w-xs" />
        <select name="status" defaultValue={status} className="input w-auto">
          <option value="">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
        </select>
        <select name="category" defaultValue={cat || ""} className="input w-auto">
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <button className="btn">Filter</button>
      </form>

      <div className="overflow-x-auto rounded border border-stone-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-stone-100 text-left text-xs uppercase text-stone-500">
            <tr>
              <th className="px-4 py-2">Title</th>
              <th className="px-4 py-2">Category</th>
              <th className="px-4 py-2">Status</th>
              <th className="px-4 py-2">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {rows.map(({ post, categoryName, categorySlug }) => (
              <tr key={post.id} className="hover:bg-stone-50">
                <td className="px-4 py-3">
                  <Link href={`/admin/posts/${post.id}`} className="font-medium hover:underline">{post.title}</Link>
                  <div className="mt-1 flex gap-2 text-xs">
                    {post.featured && <span className="rounded bg-amber-100 px-1.5 text-amber-800">Featured</span>}
                    {post.breakingAt && <span className="rounded bg-red-100 px-1.5 text-red-800">Breaking</span>}
                    {post.published && (
                      <Link href={`/${categorySlug}/${post.slug}`} target="_blank" className="text-stone-500 hover:underline">View ↗</Link>
                    )}
                  </div>
                </td>
                <td className="px-4 py-3">{categoryName}</td>
                <td className="px-4 py-3">
                  {post.published
                    ? <span className="text-green-700">Published</span>
                    : <span className="text-stone-500">Draft</span>}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-stone-500">{formatDate(post.updatedAt, true)}</td>
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={4} className="px-4 py-10 text-center text-stone-500">No posts found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav className="flex items-center gap-3 text-sm">
          {page > 1 && <Link className="btn" href={pageHref(page - 1)}>← Prev</Link>}
          <span>Page {page} of {pages}</span>
          {page < pages && <Link className="btn" href={pageHref(page + 1)}>Next →</Link>}
        </nav>
      )}
    </div>
  );
}
