import Link from "next/link";
import { site } from "@/content/site";

export function SiteHeader() {
  return (
    <header className="flex items-baseline justify-between py-8">
      <Link href="/" className="text-sm tracking-wide">
        {site.name}
      </Link>
      <nav className="flex gap-5 text-sm text-muted">
        <Link href="/work" className="transition-colors hover:text-foreground">
          Work
        </Link>
        <Link href="/blog" className="transition-colors hover:text-foreground">
          Blog
        </Link>
        <Link href="/playground" className="transition-colors hover:text-foreground">
          Playground
        </Link>
      </nav>
    </header>
  );
}
