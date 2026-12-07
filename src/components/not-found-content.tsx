import Link from "next/link";

export function NotFoundContent() {
  return (
    <main className="mt-8">
      <h1 className="text-4xl tracking-tight">Page not found</h1>
      <p className="mt-4 text-muted">That page is not on this site.</p>
      <Link
        href="/"
        className="mt-8 inline-block text-sm text-accent underline-offset-4 hover:underline"
      >
        Back home
      </Link>
    </main>
  );
}
