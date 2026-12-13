import Link from "next/link";
import { Suspense } from "react";
import { getBreaking, getCategories } from "@/lib/data";
import { postUrl } from "@/lib/format";

export default function SiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="border-b border-stone-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 pt-5">
          <span className="hidden text-xs uppercase tracking-widest text-stone-500 sm:block">Independent. Every day.</span>
          <form action="/search" className="ml-auto">
            <input name="q" type="search" placeholder="Search news…" aria-label="Search news" className="input w-44 py-1.5" />
          </form>
        </div>
        <div className="py-4 text-center">
          <Link href="/" className="font-serif text-5xl font-black tracking-tight md:text-6xl">
            Newsify
          </Link>
        </div>
        <CategoryNav />
      </header>
      <Suspense fallback={null}>
        <BreakingTicker />
      </Suspense>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6">{children}</main>
      <footer className="mt-12 bg-stone-900 py-10 text-stone-300">
        <div className="mx-auto max-w-7xl px-4">
          <p className="font-serif text-2xl font-bold text-white">Newsify</p>
          <FooterLinks />
        </div>
      </footer>
    </>
  );
}

async function CategoryNav() {
  const cats = await getCategories();
  return (
    <nav className="sticky top-0 z-10 border-t-2 border-stone-900 bg-white">
      <ul className="mx-auto flex max-w-7xl gap-6 overflow-x-auto [scrollbar-width:none] px-4 py-2.5 text-sm font-semibold uppercase tracking-wide">
        <li><Link href="/" className="hover:text-accent">Home</Link></li>
        {cats.map((c) => (
          <li key={c.id} className="shrink-0">
            <Link href={`/${c.slug}`} className="hover:text-accent">{c.name}</Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

async function FooterLinks() {
  const cats = await getCategories();
  return (
    <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
      {cats.map((c) => (
        <li key={c.id}><Link href={`/${c.slug}`} className="hover:text-white">{c.name}</Link></li>
      ))}
    </ul>
  );
}

async function BreakingTicker() {
  const items = await getBreaking();
  if (!items.length) return null;
  const list = items.map((p) => (
    <Link key={p.id} href={postUrl(p)} className="mx-6 shrink-0 hover:underline">
      {p.title}
    </Link>
  ));
  return (
    <div className="flex items-stretch overflow-hidden bg-accent text-sm text-white">
      <span className="z-10 shrink-0 bg-stone-900 px-4 py-2 font-bold uppercase tracking-wider">Breaking</span>
      {/* list rendered twice so the -50% translate loops seamlessly */}
      <div className="ticker-track flex w-max items-center py-2">
        {list}
        <span inert className="flex">{list}</span>
      </div>
    </div>
  );
}
