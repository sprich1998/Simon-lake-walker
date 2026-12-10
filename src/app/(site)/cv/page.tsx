import { ProjectList } from "@/components/project-list";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import { site } from "@/content/site";

function period(start: string, end: string) {
  if (start && end) {
    return `${start} — ${end}`;
  }

  return start || end;
}

export default function Home() {
  const featured = projects.filter((project) => project.featured);

  return (
    <main>
      <h1 className="mt-8 text-5xl tracking-tight sm:text-6xl">{site.name}</h1>
      <p className="mt-4 text-lg text-muted">{site.role}</p>
      <p className="mt-8 max-w-xl text-base leading-7">{site.intro}</p>

      <section className="mt-8">
        <h2 className="sr-only">Contact</h2>
        <ul className="flex flex-col gap-2 text-sm">
          {site.contact.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                className="text-accent underline-offset-4 hover:underline"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-16">
        <h2 className="mb-4 text-sm tracking-wide text-muted">Selected work</h2>
        <ProjectList projects={featured} />
      </section>

      {experience.length > 0 ? (
        <section className="mt-16">
          <h2 className="mb-4 text-sm tracking-wide text-muted">Experience</h2>
          <ul className="border-t border-line">
            {experience.map((role) => (
              <li
                key={`${role.organization}-${role.start}`}
                className="grid gap-2 border-b border-line py-6 sm:grid-cols-[11rem_1fr] sm:gap-8"
              >
                <p className="text-sm text-muted">
                  {period(role.start, role.end)}
                </p>
                <div>
                  <p className="text-lg tracking-tight">{role.title}</p>
                  <p className="mt-1 text-sm text-muted">{role.organization}</p>
                  <p className="mt-3 text-sm leading-6">{role.summary}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="mt-16">
        <h2 className="mb-4 text-sm tracking-wide text-muted">Skills</h2>
        <p className="max-w-xl text-sm leading-6">{site.skills.join(" · ")}</p>
      </section>

      <section className="mt-16">
        <h2 className="mb-4 text-sm tracking-wide text-muted">Education</h2>
        <p className="text-lg tracking-tight">{site.education.credential}</p>
        <p className="mt-1 text-sm text-muted">{site.education.school}</p>
        <p className="mt-3 text-sm leading-6">
          Graduated {site.education.graduated}
        </p>
      </section>
    </main>
  );
}
