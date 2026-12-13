import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ConfirmButton } from "@/components/action-form";
import { categories, db, posts } from "@/db";
import { requireUser } from "@/lib/auth";
import { deletePost } from "../../actions";
import { PostForm } from "../post-form";

export default async function EditPost({ params, searchParams }: PageProps<"/admin/posts/[id]">) {
  const user = await requireUser();
  const id = Number((await params).id);
  const [[post], cats] = await Promise.all([
    id ? db.select().from(posts).where(eq(posts.id, id)) : Promise.resolve([]),
    db.select().from(categories).orderBy(asc(categories.position)),
  ]);
  if (!post) notFound();
  const category = cats.find((c) => c.id === post.categoryId);
  const created = (await searchParams).created;
  // eslint-disable-next-line react-hooks/purity -- request-time page, reading the clock is intended
  const breakingActive = !!post.breakingAt && Date.now() - post.breakingAt.getTime() < 864e5;

  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Edit post</h1>
        <div className="flex gap-2">
          {post.published && category && (
            <Link href={`/${category.slug}/${post.slug}`} target="_blank" className="btn">View ↗</Link>
          )}
          <form action={deletePost}>
            <input type="hidden" name="id" value={post.id} />
            <ConfirmButton message="Delete this post permanently?">Delete</ConfirmButton>
          </form>
        </div>
      </div>
      <PostForm breakingActive={breakingActive} post={post} categories={cats} defaultByline={user.name}
        notice={created ? "Post created." : undefined} />
    </>
  );
}
