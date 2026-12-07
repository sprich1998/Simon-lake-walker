export type Experience = {
  organization: string;
  title: string;
  start: string;
  end: string;
  summary: string;
};

export const experience: Experience[] = [
  {
    organization: "Oncall Language Services",
    title: "System Analyst / Full Stack Developer",
    start: "July 2023",
    end: "July 2026",
    summary:
      "Owned a workforce platform and a real-time interpreter allocation system used by operations teams and more than 3,000 interpreters. It processed more than 150 interpreter jobs a day, made key operational processes about 70 percent faster, and supported an estimated 2 million dollar annual revenue increase.",
  },
  {
    organization: "Mediora",
    title: "Contract Full Stack Engineer",
    start: "July 2025",
    end: "October 2025",
    summary:
      "Helped launch a locum platform that connects hospitals with doctors, with primary ownership of the backend, REST APIs, and PostgreSQL. Two hospitals adopted the platform.",
  },
  {
    organization: "Obsclair",
    title: "Founder",
    start: "Pre-launch",
    end: "",
    summary:
      "Building a pre-launch service-booking platform, working through multi-party booking, payment flows, and provider operations.",
  },
];
