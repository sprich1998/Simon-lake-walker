import type { Metadata } from "next";
import { ProjectList } from "@/components/project-list";
import { projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Work",
  description: "Projects Simon has built.",
};

export default function WorkPage() {
  return (
    <main>
      <h1 className="mt-8 text-4xl tracking-tight">Work</h1>
      <p className="mt-4 max-w-xl text-base leading-7 text-muted">
        Case notes for the projects in this site. Each one is a short record of
        the problem, what got built, and what it runs on.
      </p>
      <div className="mt-12">
        <ProjectList projects={projects} />
      </div>
    </main>
  );
}
