/**
 * Single source of truth for portfolio content.
 * Update links, projects, tools and experience here; components only render.
 */

export const EMAIL = "justmaazkhan@gmail.com";
export const EMAIL_HREF = `mailto:${EMAIL}`;
export const RESUME_HREF = "/resume.pdf";
// TODO(domain): set the production domain here and in app/layout.tsx metadataBase.
export const SITE_URL = "https://maaz-n.vercel.app";

export const links = {
  github: "https://github.com/maaz-n",
  linkedin: "https://www.linkedin.com/in/maaz-n/",
  x: "https://x.com/maaz_nm",
  email: EMAIL_HREF,
  resume: RESUME_HREF,
};

export type Project = {
  name: string;
  when: string;
  live: string;
  liveLabel: string;
  repo: string | null; // null renders a non-link label (private repo)
  repoLabel: string;
  description: string;
  tech: string[];
  logo: string;
  screenshot: string;
  screenshotAlt: string;
};

export const projects: Project[] = [
  {
    name: "SmilePerks",
    when: "Apr – Jun 2026",
    live: "https://smileperkscanada.ca",
    liveLabel: "smileperkscanada.ca",
    repo: null,
    repoLabel: "Private",
    description:
      "One platform for many clinics. Dashboards, appointments, messaging, and a reward-claims engine.",
    tech: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "Zustand", "Zod"],
    logo: "/images/logo-smileperks.png",
    screenshot: "/images/shot-smileperks.jpg",
    screenshotAlt:
      "Screenshot of the SmilePerks homepage, find trusted healthcare professionals and get rewarded",
  },
  {
    name: "Huddle",
    when: "Jan – Feb 2026",
    live: "https://teamhuddle.vercel.app",
    liveLabel: "teamhuddle.vercel.app",
    repo: "https://github.com/maaz-n/huddle",
    repoLabel: "GitHub",
    description:
      "A team task manager with multiple workspaces, role-based access, and a live activity log.",
    tech: ["Next.js", "TypeScript", "Neon", "Drizzle ORM", "Better Auth"],
    logo: "/images/logo-huddle.jpg",
    screenshot: "/images/shot-huddle.jpg",
    screenshotAlt: "Screenshot of the Huddle demo workspace",
  },
  {
    name: "Scribly",
    when: "June - July 2025",
    live: "https://project-scribly.vercel.app",
    liveLabel: "project-scribly.vercel.app",
    repo: "https://github.com/maaz-n/scribly",
    repoLabel: "GitHub",
    description:
      "A blogging platform with an editor that stays out of your way, served from the edge so it's fast.",
    tech: ["Next.js", "TypeScript", "Zod", "Neon", "Drizzle ORM", "Motion"],
    logo: "/images/logo-scribly.jpg",
    screenshot: "/images/shot-scribly.jpg",
    screenshotAlt:
      "Screenshot of the Scribly homepage, share your ideas, inspire the world",
  },
];

export const experience = [
  {
    group: "Client work",
    items: [
      {
        name: "SmilePerks",
        logo: "/images/logo-smileperks.png",
        role: "Sole Developer",
        when: "Apr – Jun 2026",
        outcome:
          "Live in production. 5+ clinics have signed up already.",
        live: "https://smileperkscanada.ca",
      },
    ],
  },
  {
    group: "Independent work",
    items: [
      {
        name: "Huddle",
        logo: "/images/logo-huddle.jpg",
        role: "Independent Full-Stack Developer",
        when: "Jan – Feb 2026",
        outcome:
          "Finished and working, with 100+ automated tests. There's a public demo so try it out.",
        live: "https://teamhuddle.vercel.app",
      },
      {
        name: "Scribly",
        logo: "/images/logo-scribly.jpg",
        role: "Independent Full-Stack Developer",
        when: "June - July 2025",
        outcome:
          "Finished and live. Writing, publishing and reading all work end to end.",
        live: "https://project-scribly.vercel.app",
      },
    ],
  },
];

export const tools: { label: string; items: string[] }[] = [
  {
    label: "Frontend",
    items: ["Next.js", "React", "TypeScript", "Tailwind CSS", "shadcn/ui", "Zustand"],
  },
  {
    label: "Backend & Data",
    items: ["Supabase", "Neon", "Drizzle ORM", "Zod", "Better Auth", "Appwrite", "Xata"],
  },
  {
    label: "AI Tooling",
    items: ["Vercel AI SDK", "LLM APIs", "OpenCode", "T3 Code", "Antigravity"],
  },
  { label: "Ship it", items: ["Git", "GitHub", "Vercel"] },
];

export const cycleWords = ["developer", "student", "philomath"];
