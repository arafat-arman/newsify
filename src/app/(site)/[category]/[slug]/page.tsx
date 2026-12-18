/* eslint-disable @next/next/no-img-element */
import { renderToHTMLString } from "@tiptap/static-renderer/pm/html-string";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Suspense } from "react";
import { PostItem } from "@/components/post-card";
import { ArticleSkeleton } from "@/components/skeletons";
import { extensions } from "@/lib/content";
import { getPost } from "@/lib/data";
import { formatDate, postUrl } from "@/lib/format";

type Props = PageProps<"/[category]/[slug]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await getPost((await params).slug);
  if (!data) return {};
  const { post } = data;
  const description = post.excerpt || post.bodyText.slice(0, 160);
  return {
    title: post.title,
    description,
    alternates: { canonical: postUrl({ categorySlug: data.categorySlug, slug: data.post.slug }) },
    openGraph: {
      type: "article",
      title: post.title,
      description,
      publishedTime: post.publishedAt?.toISOString(),
      images: post.coverImage ? [post.coverImage] : undefined,
    },
    twitter: { card: post.coverImage ? "summary_large_image" : "summary" },
  };
}

export default function ArticlePage(props: Props) {
  return (
    <Suspense fallback={<ArticleSkeleton />}>
      <Article {...props} />
    </Suspense>
  );
}

async function Article({ params }: Props) {
  const { category, slug } = await params;
  const data = await getPost(slug);
  if (!data) notFound();
  // Post moved to another category → send old links to the new URL.
  if (data.categorySlug !== category) permanentRedirect(postUrl({ categorySlug: data.categorySlug, slug: data.post.slug }));

  const { post, related } = data;
  const html = renderToHTMLString({ extensions, content: post.body as object });

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <article className="lg:col-span-8">
        <Link href={`/${data.categorySlug}`} className="text-sm font-bold uppercase tracking-wide text-accent">
          {data.categoryName}
        </Link>
        <h1 className="mt-2 font-serif text-3xl font-black leading-tight md:text-5xl">{post.title}</h1>
        {post.excerpt && <p className="mt-4 text-xl text-stone-600">{post.excerpt}</p>}
        <div className="mt-5 border-y border-stone-200 py-3 text-sm text-stone-600">
          {post.byline && <p className="font-semibold text-stone-900">{post.byline}</p>}
          <p>
            Published {formatDate(post.publishedAt, true)}
            {post.updatedAt > (post.publishedAt ?? post.updatedAt) && <> · Updated {formatDate(post.updatedAt, true)}</>}
          </p>
        </div>
        {post.coverImage && <img src={post.coverImage} alt="" className="mt-6 w-full rounded" />}
        <div className="article-body mt-8" dangerouslySetInnerHTML={{ __html: html }} />
      </article>
      {related.length > 0 && (
        <aside className="lg:col-span-4">
          <h2 className="section-title">More in {data.categoryName}</h2>
          <div className="space-y-5">
            {related.map((p) => (
              <PostItem key={p.id} post={p} variant="row" />
            ))}
          </div>
        </aside>
      )}
    </div>
  );
}
