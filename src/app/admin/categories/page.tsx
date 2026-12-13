import { asc, count, eq } from "drizzle-orm";
import { ActionForm } from "@/components/action-form";
import { categories, db, posts } from "@/db";
import { requireUser } from "@/lib/auth";
import { createCategory, deleteCategory, moveCategory, updateCategory } from "../actions";

export default async function CategoriesAdmin() {
  await requireUser();
  const rows = await db
    .select({ c: categories, n: count(posts.id) })
    .from(categories)
    .leftJoin(posts, eq(posts.categoryId, categories.id))
    .groupBy(categories.id)
    .orderBy(asc(categories.position), asc(categories.name));

  return (
    <div className="max-w-4xl space-y-8">
      <h1 className="text-2xl font-bold">Categories</h1>
      <p className="text-sm text-stone-500">Order here = order in the site menu and homepage blocks.</p>

      <div className="divide-y divide-stone-200 rounded border border-stone-200 bg-white">
        {rows.map(({ c, n }, i) => (
          <div key={c.id} className="flex flex-wrap items-center gap-2 p-3">
            <form action={moveCategory} className="flex flex-col">
              <input type="hidden" name="id" value={c.id} />
              <button name="dir" value="up" disabled={i === 0} className="px-1 text-xs disabled:opacity-20" aria-label={`Move ${c.name} up`}>▲</button>
              <button name="dir" value="down" disabled={i === rows.length - 1} className="px-1 text-xs disabled:opacity-20" aria-label={`Move ${c.name} down`}>▼</button>
            </form>
            <ActionForm action={updateCategory} className="flex flex-1 flex-wrap items-center gap-2">
              <input type="hidden" name="id" value={c.id} />
              <input name="name" defaultValue={c.name} required aria-label="Name" className="input w-40" />
              <input name="slug" defaultValue={c.slug} aria-label="Slug" className="input w-40" />
              <label className="flex items-center gap-1 text-sm">
                <input type="checkbox" name="showOnHome" defaultChecked={c.showOnHome} /> On home
              </label>
              <button className="btn">Save</button>
              <span className="text-xs text-stone-500">{n} posts</span>
            </ActionForm>
            <ActionForm action={deleteCategory} confirm={`Delete category "${c.name}"?`}>
              <input type="hidden" name="id" value={c.id} />
              <button className="btn-danger">Delete</button>
            </ActionForm>
          </div>
        ))}
      </div>

      <section className="rounded border border-stone-200 bg-white p-4">
        <h2 className="mb-3 font-semibold">Add category</h2>
        <ActionForm action={createCategory} className="flex flex-wrap items-center gap-2">
          <input name="name" required placeholder="Name" aria-label="Name" className="input w-48" />
          <input name="slug" placeholder="slug (optional)" aria-label="Slug" className="input w-48" />
          <label className="flex items-center gap-1 text-sm">
            <input type="checkbox" name="showOnHome" defaultChecked /> On home
          </label>
          <button className="btn-primary">Add</button>
        </ActionForm>
      </section>
    </div>
  );
}
