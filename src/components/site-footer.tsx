import { cacheLife } from "next/cache";
import Link from "next/link";
import { getCategories, getHome } from "@/lib/data";
import { formatDate, postUrl, SITE_TIMEZONE } from "@/lib/format";

const SOURCES = [
  { name: "The Daily Star", href: "https://www.thedailystar.net/" },
  { name: "Wikinews", href: "https://en.wikinews.org/" },
  { name: "Wikimedia Commons", href: "https://commons.wikimedia.org/" },
];

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().toLocaleString("en-US", { timeZone: SITE_TIMEZONE, year: "numeric" });
}

function Heading({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-4 border-b border-stone-700 pb-2 text-xs font-bold uppercase tracking-widest text-white">{children}</h2>;
}

export async function SiteFooter() {
  const [cats, { top, latest }, year] = await Promise.all([getCategories(), getHome(), currentYear()]);
  const stories = [...latest, ...top].slice(0, 4);

  return (
    <footer className="mt-16 border-t-4 border-accent bg-stone-900 text-sm text-stone-300">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-col gap-6 border-b border-stone-700 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <Link href="/" className="font-serif text-4xl font-black tracking-tight text-white md:text-5xl">Newsify</Link>
            <p className="mt-3 max-w-md leading-6 text-stone-400">
              News from Bangladesh and around the world: politics, business, sports, culture and technology in one place.
            </p>
          </div>
          <form action="/search" role="search" className="flex w-full gap-2 md:max-w-sm">
            <input name="q" type="search" required placeholder="Search all stories…" aria-label="Search all stories"
              className="min-w-0 flex-1 rounded border border-stone-600 bg-stone-800 px-3 py-2 text-white outline-none placeholder:text-stone-400 focus:border-white" />
            <button className="rounded bg-accent px-4 py-2 font-medium text-white hover:bg-red-800">Search</button>
          </form>
        </div>

        <div className="grid gap-10 py-10 sm:grid-cols-2 lg:grid-cols-12">
          <nav aria-label="Footer sections" className="lg:col-span-4">
            <Heading>Sections</Heading>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-3">
              <li><Link href="/" className="hover:text-white hover:underline">Home</Link></li>
              {cats.map((c) => (
                <li key={c.id}><Link href={`/${c.slug}`} className="hover:text-white hover:underline">{c.name}</Link></li>
              ))}
            </ul>
          </nav>

          {stories.length > 0 && (
            <div className="sm:order-last sm:col-span-2 lg:order-none lg:col-span-5">
              <Heading>Latest stories</Heading>
              <ul className="grid gap-x-6 gap-y-5 sm:grid-cols-2">
                {stories.map((p) => (
                  <li key={p.id}>
                    <Link href={postUrl(p)} className="line-clamp-2 font-serif text-base font-semibold leading-snug text-white hover:underline">{p.title}</Link>
                    <p className="mt-1 text-xs text-stone-400">{p.categoryName} · {formatDate(p.publishedAt)}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="lg:col-span-3">
            <Heading>Sources &amp; credits</Heading>
            <ul className="space-y-3">
              {SOURCES.map((s) => (
                <li key={s.href}><a href={s.href} target="_blank" rel="noreferrer" className="hover:text-white hover:underline">{s.name} ↗</a></li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-5 text-stone-400">
              Credits and licences are listed on each story. Newsify is not affiliated with these publishers.
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-stone-700 py-6 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Newsify. A university project for educational use.</p>
          <a href="#top" className="font-medium text-stone-300 hover:text-white hover:underline">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
