import Link from "next/link";
import { site } from "@/content/site";
import { experience } from "@/content/experience";
import { projects } from "@/content/projects";
import type { Chapter } from "./scene";

export function Entry({ chapter }: { chapter: Chapter }) {
  switch (chapter) {
    case "about":
      return (
        <>
          <p className="entry-lead">{site.name}</p>
          <p>{site.role}.</p>
          <p>{site.intro}</p>
          <div className="entry-links">
            <Link href="/cv">Read my CV →</Link>
            {site.contact.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label} ↗
              </a>
            ))}
          </div>
        </>
      );
    case "career":
      return (
        <>
          {experience.map((role) => (
            <article key={role.organization}>
              <p className="entry-stack">
                {[role.start, role.end].filter(Boolean).join(" — ")}
              </p>
              <h3>{role.organization}</h3>
              <p>{role.title}</p>
              <p>{role.summary}</p>
            </article>
          ))}
          <h3>Selected projects</h3>
          {projects.map((project) => (
            <article key={project.slug}>
              {project.screenshot && (
                <picture>
                  <img
                    src={project.screenshot.src}
                    alt={project.screenshot.alt}
                  />
                </picture>
              )}
              <h3>{project.title}</h3>
              <p>{project.summary}</p>
              <p className="entry-stack">{project.stack.join(" · ")}</p>
              <div className="entry-links">
                <Link href={"/work/" + project.slug}>Read case study →</Link>
                {project.links.map((link) => (
                  <a key={link.href} href={link.href}>
                    {link.label} ↗
                  </a>
                ))}
              </div>
            </article>
          ))}
          <div className="entry-links">
            <Link href="/cv">Read my CV →</Link>
          </div>
        </>
      );
    case "postOffice":
      return (
        <>
          <p>Get in touch with Simon.</p>
          <div className="entry-links">
            {site.contact.map((link) => (
              <a key={link.href} href={link.href}>
                {link.label} ↗
              </a>
            ))}
          </div>
        </>
      );
    case "creativity":
      return (
        <>
          <h3>The sky playground</h3>
          <p>
            A playable 3D world built with React Three Fiber and Three.js. Walk
            through the village, then take flight to see it from above.
          </p>
          <div className="entry-links">
            <Link href="/play" prefetch={false}>
              Visit the playground →
            </Link>
          </div>
          <h3>The music workshop</h3>
          <p>
            A guitar, a keyboard and an open sketchbook share a corner of the
            village.
          </p>
        </>
      );
    case "adventure":
      return (
        <>
          <h3>From the fireside</h3>
          <p>
            Follow the stone path past the campfire to the castle on the ridge.
            It leads to an island you can explore on foot or from the sky.
          </p>
          <div className="entry-links">
            <Link href="/play" prefetch={false}>
              Explore the island →
            </Link>
          </div>
        </>
      );
  }
}
