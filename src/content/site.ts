export type ContactLink = {
  label: string;
  href: string;
};

export type Education = {
  credential: string;
  school: string;
  graduated: string;
};

export const site = {
  name: "Cheuk Hei Li",
  role: "Product engineer in Melbourne",
  description:
    "Cheuk Hei Li is a product engineer. This site lists his experience and the Obsclair case study.",
  intro:
    "Product engineer with three years owning products from problem discovery through production. I work in Python and back-end engineering, and I build JavaScript, React, TypeScript, and Next.js interfaces, REST APIs, and PostgreSQL data layers.",
  contact: [
    {
      label: "Email",
      href: "mailto:cheukheili.simon@gmail.com",
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/cheuk-hei-li-613916192",
    },
    {
      label: "GitHub",
      href: "https://github.com/sprich1998",
    },
  ] satisfies ContactLink[],
  skills: [
    "JavaScript",
    "HTML/CSS",
    "React",
    "TypeScript",
    "Next.js",
    "Node.js",
    "Express",
    "REST APIs",
    "n8n",
    "AWS (EC2, Lambda)",
    "PostHog",
    "FullStory",
    "GTM",
    "GA4",
    "Cursor",
    "Codex",
    "MCP",
    "Python",
    "API design",
    "PostgreSQL",
    "Redis",
    "WebSockets",
    "GCP",
    "Terraform",
    "Docker",
    "GitLab CI/CD",
    "Cloudflare",
  ],
  education: {
    credential: "Bachelor of Computer Science",
    school: "Monash University, Clayton",
    graduated: "May 2023",
  } satisfies Education,
};
