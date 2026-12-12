import type { Metadata } from "next";
import { Atlas } from "@/features/world-2d/atlas";
import { Entry } from "@/features/world-2d/entries";
import { chapters, type Chapter } from "@/features/world-2d/scene";
import "@/features/world-2d/atlas.css";

export const metadata: Metadata = {
  title: "Simon’s Atlas",
  description:
    "Explore the illustrated portfolio of Simon (Cheuk Hei Li), a Melbourne product engineer. Discover projects, experience, creative work and a walkable 3D village.",
};

export default function Home() {
  return (
    <Atlas
      entries={
        Object.fromEntries(
          (Object.keys(chapters) as Chapter[]).map((key) => [
            key,
            <Entry key={key} chapter={key} />,
          ]),
        ) as Record<Chapter, React.ReactNode>
      }
    />
  );
}
