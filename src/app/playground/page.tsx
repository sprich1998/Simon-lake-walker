import type { Metadata } from "next";
import { Village } from "@/test3d/village/village";

export const metadata: Metadata = {
  title: "Playground",
  description:
    "Walk through Simon’s lantern-lit village and explore its terraces, workshops and observatory in three dimensions.",
};

export default function PlaygroundPage() {
  return <Village />;
}
