import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PostItem } from "@/components/post-card";
import { CategorySkeleton } from "@/components/skeletons";
import { getCategoryPage } from "@/lib/data";

const pageNum = (v: unknown) => Math.max(1, Number.parseInt(String(v ?? "1"), 10) || 1);

export async function generateMetadata({ params }: PageProps<"/[category]">): Promise<Metadata> {
  const data = await getCategoryPage((await params).category, 1);
  return data ? { title: data.category.name, alternates: { canonical: `/${data.category.slug}` } } : {};
}

export default function CategoryPage(props: PageProps<"/[category]">) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryContent {...props} />
    </Suspense>
  );
}

async function CategoryContent({ params, searchParams }: PageProps<"/[category]">) {
  const { category: slug } = await params;
  const page = pageNum((await searchParams).page);
  const data = await getCategoryPage(slug, page);
  if (!data) notFound();
  const { category, items, pages } = data;

  return (
    <>
      <h1 className="section-title text-3xl">{category.name}</h1>
      {items.length ? (
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((p) => (
            <PostItem key={p.id} post={p} />
          ))}
        </div>
      ) : (
        <p className="text-stone-500">No stories in this section yet.</p>
      )}
      {pages > 1 && (
        <nav className="mt-10 flex items-center justify-center gap-4 text-sm" aria-label="Pagination">
          {page > 1 && <Link className="btn" href={`/${slug}?page=${page - 1}`}>← Newer</Link>}
          <span className="text-stone-500">Page {page} of {pages}</span>
          {page < pages && <Link className="btn" href={`/${slug}?page=${page + 1}`}>Older →</Link>}
        </nav>
      )}
    </>
  );
}
