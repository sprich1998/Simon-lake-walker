export type ProjectLink = {
  label: string;
  href: string;
};

export type Project = {
  slug: string;
  title: string;
  summary: string;
  featured: boolean;
  stack: string[];
  problem: string;
  built: string;
  outcome: string;
  screenshot?: { src: string; alt: string };
  links: ProjectLink[];
};

export const projects: Project[] = [
  {
    slug: "obsclair",
    title: "Obsclair",
    summary:
      "A pre-launch service-booking platform for multi-party booking, payment flows, and provider operations.",
    featured: true,
    stack: ["Backend", "Admin", "Jobs", "iOS"],
    problem:
      "Service booking was split across tools, with multi-party states, payments, and provider operations still to pull into one pre-launch product.",
    built:
      "A booking system in one repo: admin, backend, background jobs, and an iOS app.",
    outcome:
      "Obsclair is in pre-launch at obsclair.com, aimed at one booking flow for customers and providers.",
    links: [{ label: "obsclair.com", href: "https://obsclair.com" }],
  },
];

export function getProject(slug: string) {
  return projects.find((project) => project.slug === slug);
}
