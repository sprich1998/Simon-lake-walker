import type { Metadata } from "next";
import Link from "next/link";
import { PlaygroundLoader } from "@/components/playground/playground-loader";

export const metadata: Metadata = { title: { absolute: "Play" } };

export default function PlayPage() {
  return (
    <main
      aria-label="Sky playground"
      className="fixed inset-0 overflow-hidden bg-linear-to-b from-[#344158] via-[#9290a1] via-[24%] to-[#425269] text-[#233438]"
    >
      <PlaygroundLoader />
      <Link
        href="/"
        className="absolute top-5 left-5 rounded-full bg-white/80 px-4 py-2 text-sm shadow-sm hover:bg-white focus-visible:outline-2 sm:top-8 sm:left-8"
      >
        <span aria-hidden="true">← </span>Back home
      </Link>
    </main>
  );
}
