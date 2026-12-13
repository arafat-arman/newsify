import Link from "next/link";
import { PostItem } from "@/components/post-card";
import { getHome } from "@/lib/data";

export default async function HomePage() {
  const { top, latest, blocks } = await getHome();

  if (!top.length) {
    return <p className="py-20 text-center text-stone-500">No stories published yet.</p>;
  }

  const [lead, ...secondary] = top;
  return (
    <div className="space-y-12">
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <PostItem post={lead} variant="lead" showCategory />
        </div>
        <div className="space-y-6 lg:col-span-3 lg:border-l lg:border-stone-200 lg:pl-6">
          {secondary.slice(0, 2).map((p) => (
            <PostItem key={p.id} post={p} showCategory />
          ))}
          {secondary.slice(2).map((p) => (
            <PostItem key={p.id} post={p} variant="text" showCategory />
          ))}
        </div>
        <aside className="lg:col-span-3 lg:border-l lg:border-stone-200 lg:pl-6">
          <h2 className="section-title">Latest</h2>
          <ol className="divide-y divide-stone-200">
            {latest.map((p) => (
              <li key={p.id} className="py-3 first:pt-0">
                <PostItem post={p} variant="text" showCategory />
              </li>
            ))}
          </ol>
        </aside>
      </section>

      {blocks.map(({ category, posts }) => {
        const [first, ...rest] = posts;
        return (
          <section key={category.id}>
            <h2 className="section-title flex items-baseline justify-between">
              <Link href={`/${category.slug}`} className="hover:text-accent">{category.name}</Link>
              <Link href={`/${category.slug}`} className="font-sans text-xs font-normal text-stone-500 hover:text-accent">More →</Link>
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <PostItem post={first} />
              <div className="space-y-4">
                {rest.map((p) => (
                  <PostItem key={p.id} post={p} variant="row" />
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
