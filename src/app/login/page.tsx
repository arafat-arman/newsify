import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

export default function LoginPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-stone-100 p-6">
      <div className="w-full max-w-sm rounded-lg border border-stone-200 bg-white p-8 shadow-sm">
        <Link href="/" className="font-serif text-3xl font-bold">Newsify</Link>
        <p className="mb-6 mt-1 text-sm text-stone-500">Admin sign in</p>
        <LoginForm />
      </div>
    </main>
  );
}
