import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 p-10 text-center">
      <p className="font-serif text-6xl font-black">404</p>
      <p className="text-stone-600">This story could not be found.</p>
      <Link href="/" className="btn-primary">Back to homepage</Link>
    </main>
  );
}
