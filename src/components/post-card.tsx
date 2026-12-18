/* eslint-disable @next/next/no-img-element -- ponytail: plain <img> skips Vercel image-optimization quota; switch to next/image + remotePatterns if LCP matters */
import Link from "next/link";
import type { PostCard } from "@/lib/data";
import { formatDate, postUrl } from "@/lib/format";

type Variant = "lead" | "card" | "row" | "text";

export function PostItem({ post, variant = "card", showCategory = false }: { post: PostCard; variant?: Variant; showCategory?: boolean }) {
  const href = postUrl(post);
  const meta = (
    <p className="mt-1 text-xs text-stone-500">
      {showCategory && <span className="mr-2 font-semibold uppercase text-accent">{post.categoryName}</span>}
      {formatDate(post.publishedAt)}
    </p>
  );

  if (variant === "lead") {
    return (
      <article>
        {post.coverImage && (
          <Link href={href}>
            <img src={post.coverImage} alt="" className="aspect-video w-full rounded bg-stone-200 object-cover" />
          </Link>
        )}
        <h2 className="mt-3 font-serif text-3xl font-bold leading-tight md:text-4xl">
          <Link href={href} className="hover:text-accent">{post.title}</Link>
        </h2>
        {post.excerpt && <p className="mt-2 text-stone-600">{post.excerpt}</p>}
        {meta}
      </article>
    );
  }

  if (variant === "row") {
    return (
      <article className="flex gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="font-serif font-semibold leading-snug">
            <Link href={href} className="hover:text-accent">{post.title}</Link>
          </h3>
          {meta}
        </div>
        {post.coverImage && (
          <Link href={href} className="shrink-0">
            <img src={post.coverImage} alt="" loading="lazy" className="h-16 w-24 rounded bg-stone-200 object-cover" />
          </Link>
        )}
      </article>
    );
  }

  if (variant === "text") {
    return (
      <article>
        <h3 className="font-serif font-semibold leading-snug">
          <Link href={href} className="hover:text-accent">{post.title}</Link>
        </h3>
        {meta}
      </article>
    );
  }

  return (
    <article>
      {post.coverImage && (
        <Link href={href}>
          <img src={post.coverImage} alt="" loading="lazy" className="aspect-video w-full rounded bg-stone-200 object-cover" />
        </Link>
      )}
      <h3 className="mt-2 font-serif text-lg font-bold leading-snug">
        <Link href={href} className="hover:text-accent">{post.title}</Link>
      </h3>
      {post.excerpt && <p className="mt-1 line-clamp-2 text-sm text-stone-600">{post.excerpt}</p>}
      {meta}
    </article>
  );
}
