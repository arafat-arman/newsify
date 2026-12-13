import { asc } from "drizzle-orm";
import { categories, db } from "@/db";
import { requireUser } from "@/lib/auth";
import { PostForm } from "../post-form";

export default async function NewPost() {
  const user = await requireUser();
  const cats = await db.select().from(categories).orderBy(asc(categories.position));
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">New post</h1>
      <PostForm categories={cats} defaultByline={user.name} />
    </>
  );
}
