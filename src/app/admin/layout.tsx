import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getUser } from "@/lib/auth";
import { logout } from "../login/actions";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };
// Every admin page reads the session cookie, so nothing here can be instant/prerendered.
export const instant = false;

const nav = [
  { href: "/admin", label: "Posts" },
  { href: "/admin/posts/new", label: "New post" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/users", label: "Users" },
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="flex min-h-screen flex-col bg-stone-50 md:flex-row">
      <aside className="border-b border-stone-200 bg-white md:w-56 md:border-b-0 md:border-r">
        <div className="p-5">
          <Link href="/admin" className="font-serif text-2xl font-black">Newsify</Link>
          <p className="text-xs uppercase tracking-wider text-stone-500">Admin</p>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 text-sm md:flex-col">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="shrink-0 rounded px-3 py-2 hover:bg-stone-100">{n.label}</Link>
          ))}
          <Link href="/" target="_blank" className="shrink-0 rounded px-3 py-2 text-stone-500 hover:bg-stone-100">View site ↗</Link>
        </nav>
        <div className="border-t border-stone-200 p-5 text-sm">
          <Suspense fallback={null}><Me /></Suspense>
          <form action={logout}><button className="mt-2 text-stone-500 underline hover:text-stone-900">Log out</button></form>
        </div>
      </aside>
      <div className="flex-1 p-4 md:p-8">
        <Suspense fallback={<p className="text-stone-500">Loading…</p>}>{children}</Suspense>
      </div>
    </div>
  );
}

async function Me() {
  const user = await getUser();
  return user ? <p className="truncate font-medium" title={user.email}>{user.name}</p> : null;
}
