import type { Metadata } from "next";
import { Suspense } from "react";
import { PostItem } from "@/components/post-card";
import { SearchSkeleton } from "@/components/skeletons";
import { searchPosts } from "@/lib/data";

export const metadata: Metadata = { title: "Search", robots: { index: false } };

export default function SearchPage(props: PageProps<"/search">) {
  return (
    <Suspense fallback={<SearchSkeleton />}>
      <Results {...props} />
    </Suspense>
  );
}

async function Results({ searchParams }: PageProps<"/search">) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw)?.trim().slice(0, 200) ?? "";
  const results = q ? await searchPosts(q) : [];

  return (
    <>
      <form action="/search" className="mb-8 flex max-w-xl gap-2">
        <input name="q" type="search" defaultValue={q} placeholder="Search news…" className="input" aria-label="Search" />
        <button className="btn-primary">Search</button>
      </form>
      {q && (
        <h1 className="section-title">
          {results.length} result{results.length === 1 ? "" : "s"} for “{q}”
        </h1>
      )}
      <div className="max-w-3xl space-y-6">
        {results.map((p) => (
          <PostItem key={p.id} post={p} variant="row" showCategory />
        ))}
      </div>
    </>
  );
}
