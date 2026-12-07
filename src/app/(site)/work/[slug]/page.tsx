import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getProject, projects } from "@/content/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

type ProjectPageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    return { title: "Page not found" };
  }

  return {
    title: project.title,
    description: project.summary,
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  return (
    <Suspense fallback={<ProjectFallback />}>
      <ProjectCaseStudy params={params} />
    </Suspense>
  );
}

function ProjectFallback() {
  return (
    <main className="mt-8" aria-busy="true">
      <p className="text-sm text-muted">Work</p>
      <div className="mt-4 h-10 w-48 bg-line" />
      <div className="mt-6 h-16 max-w-xl bg-line" />
    </main>
  );
}

async function ProjectCaseStudy({ params }: ProjectPageProps) {
  const { slug } = await params;
  const project = getProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <main>
      <p className="mt-8 text-sm text-muted">
        <Link href="/work" className="transition-colors hover:text-foreground">
          Work
        </Link>
      </p>
      <h1 className="mt-4 text-4xl tracking-tight">{project.title}</h1>
      <p className="mt-4 max-w-xl text-lg leading-7">{project.summary}</p>

      <dl className="mt-12 grid gap-10">
        <div>
          <dt className="text-sm tracking-wide text-muted">Problem</dt>
          <dd className="mt-2 max-w-xl leading-7">{project.problem}</dd>
        </div>
        <div>
          <dt className="text-sm tracking-wide text-muted">What I built</dt>
          <dd className="mt-2 max-w-xl leading-7">{project.built}</dd>
        </div>
        <div>
          <dt className="text-sm tracking-wide text-muted">Where it stands</dt>
          <dd className="mt-2 max-w-xl leading-7">{project.outcome}</dd>
        </div>
        <div>
          <dt className="text-sm tracking-wide text-muted">Stack</dt>
          <dd className="mt-2 font-mono text-sm leading-7">
            {project.stack.join(" · ")}
          </dd>
        </div>
        {project.links.length > 0 ? (
          <div>
            <dt className="text-sm tracking-wide text-muted">Links</dt>
            <dd className="mt-2 flex flex-col gap-2 text-sm">
              {project.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-accent underline-offset-4 hover:underline"
                >
                  {link.label}
                </a>
              ))}
            </dd>
          </div>
        ) : null}
      </dl>
    </main>
  );
}
