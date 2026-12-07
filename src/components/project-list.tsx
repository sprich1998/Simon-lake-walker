import Link from "next/link";
import type { Project } from "@/content/projects";

export function ProjectList({ projects }: { projects: Project[] }) {
  return (
    <ul className="border-t border-line">
      {projects.map((project) => (
        <li key={project.slug} className="border-b border-line">
          <Link
            href={`/work/${project.slug}`}
            className="group grid gap-2 py-6 sm:grid-cols-[11rem_1fr] sm:gap-8"
          >
            <span className="text-sm text-muted">{project.stack[0]}</span>
            <span>
              <span className="block text-lg tracking-tight transition-colors group-hover:text-accent">
                {project.title}
              </span>
              <span className="mt-2 block text-sm leading-6 text-muted">
                {project.summary}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
