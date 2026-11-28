/**
 * Every word on agentdaemon.xyz lives in this file.
 *
 * Homepage copy (headlines, taglines, product descriptions, principles, about, contact) was supplied by the
 * Agent Daemon team for the November 2026 redesign. Product names, URLs, founder names, roles and links come
 * from the original sources listed in CONTENT_SOURCE_MAP.md. Do not add customers, numbers, awards,
 * testimonials or performance claims.
 */

export const site = {
  name: "Agent Daemon",
  url: "https://agentdaemon.xyz",
  email: "contact@agentdaemon.xyz",
  location: "Bengaluru, India",
  // metadata (kept from the first version of the site)
  description:
    "The company behind Agent Daemon, which catches the bug when you push to GitHub, fixes it and pushes the fix back, and Arbiter, which reads every hackathon submission, tests every app and gives judges a clear report on each team.",
  shortDescription:
    "Agent Daemon catches the bug when you push to GitHub, fixes it and pushes the fix back. Arbiter reads every hackathon project and tests every app for the judges.",
} as const;

export const nav = [
  { label: "Products", href: "#products" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
] as const;

export const hero = {
  title: "Intelligence that works.",
  titleSecond: "Systems that deliver.",
  lead: "We build tools that help developers and event organisers do more.",
  primary: { label: "Explore our products", href: "#products" },
  secondary: { label: "Meet the team", href: "#about" },
};

type Image = { src: string; width: number; height: number; alt: string };

export type Product = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  cta: string;
  href: string;
  host: string;
  accent: "crimson" | "wine";
  image: Image;
  /** one line used in structured data */
  oneLine: string;
};

export const products: Product[] = [
  {
    id: "agent-daemon",
    name: "Agent Daemon",
    tagline: "Find. Fix. Verify.",
    description:
      "An autonomous engineering agent that checks your code, investigates failures and helps push verified fixes back to GitHub.",
    cta: "Explore Agent Daemon",
    href: "https://incidentagent.agentdaemon.xyz",
    host: "incidentagent.agentdaemon.xyz",
    accent: "crimson",
    image: {
      src: "/images/products/agent-daemon-architecture",
      width: 1124,
      height: 717,
      alt: "Agent Daemon's architecture: connect a repository once, watch every push and the live app, then sandbox, understand, fix, test and push.",
    },
    oneLine: "Catches the bug when you push, fixes it, and pushes the fix back. Any language your app is written in.",
  },
  {
    id: "arbiter",
    name: "Arbiter",
    tagline: "Every project. Properly judged.",
    description:
      "Automated hackathon evaluation that helps organisers assess submissions and gives judges evidence-backed insights.",
    cta: "Explore Arbiter",
    href: "https://arbiter.agentdaemon.xyz",
    host: "arbiter.agentdaemon.xyz",
    accent: "wine",
    image: {
      src: "/images/products/arbiter-judging-room",
      width: 1280,
      height: 720,
      alt: "Arbiter's judging room: the teams of a test hackathon ranked for a judge, each with a short brief and a score out of 100.",
    },
    oneLine: "Every hackathon project read, tested and explained, so judges can spend their time on the teams.",
  },
];

export const principles = {
  title: "Technology should make better decisions possible.",
  items: [
    { n: "01", title: "Automation", text: "Let systems handle repetitive engineering and evaluation work." },
    { n: "02", title: "Evidence", text: "Make every important result traceable and understandable." },
    { n: "03", title: "Human control", text: "Keep people in control of important decisions." },
  ],
};

export const about = {
  title: "Built by people who like solving difficult problems.",
  text: "We are a Bengaluru-based team building practical systems for developers, organisers and teams.",
  founders: [
    {
      name: "Pranav V Rao",
      role: "Co-founder & CEO",
      photo: "/images/people/pranav.webp",
      links: [
        { label: "GitHub", href: "https://github.com/pranavvrao1-ai" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/pranav-v-rao-061040393/" },
      ],
    },
    {
      name: "Abhay Samuel H",
      role: "Co-founder & CTO",
      photo: "/images/people/abhay.webp",
      links: [{ label: "GitHub", href: "https://github.com/Samuel777822" }],
    },
  ],
};

export const contact = {
  title: "Have something in mind?",
  text: "We'd like to hear from you.",
};

export const legal = [
  {
    product: "Agent Daemon",
    privacy: "https://incidentagent.agentdaemon.xyz/privacy",
    terms: "https://incidentagent.agentdaemon.xyz/terms",
  },
  {
    product: "Arbiter",
    privacy: "https://arbiter.agentdaemon.xyz/privacy",
    terms: "https://arbiter.agentdaemon.xyz/terms",
  },
] as const;
