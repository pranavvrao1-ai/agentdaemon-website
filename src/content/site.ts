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
  { label: "Products", href: "/#products" },
  { label: "Demos", href: "/#demos" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;

export const hero = {
  title: "Intelligence that works.",
  titleSecond: "Systems that deliver.",
  lead: "We build tools that help developers and event organisers do more.",
  primary: { label: "Explore our products", href: "#products" },
  secondary: { label: "Meet the team", href: "/about" },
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

/** Demo material: every item is a real recording or a frame of one. */
export const demos = {
  title: "See them at work.",
  text: "Real recordings of both products. No mock-ups.",
  arbiter: {
    title: "Arbiter, start to finish",
    text: "One minute: setting up a hackathon, judging progress, and the judges' room on a test event.",
    video: "/media/arbiter-demo.webm",
    poster: "/media/arbiter-demo-poster.webp",
    fallback: "https://arbiter.agentdaemon.xyz/demo",
    // captions are the demo video's own subtitles at each moment
    // captions are trimmed from the demo video's own subtitles
    screens: [
      { src: "/images/screens/arbiter-setup", title: "Set up", caption: "Organizers set up rounds, what teams submit, and criteria with their weights." },
      { src: "/images/screens/arbiter-teams", title: "Teams", caption: "Every team gets a short, plain report and a score on the organizer's own criteria." },
      { src: "/images/screens/arbiter-score", title: "Scores", caption: "Each score out of 10, its weight, and why. Technical words explained in plain English." },
      { src: "/images/screens/arbiter-brief", title: "Brief", caption: "A five-minute brief: what it is, what works, what doesn't, and the questions worth asking." },
    ],
  },
  daemon: {
    title: "Agent Daemon walkthrough",
    text: "A live Python app hits a real checkout bug. Agent Daemon finds the cause and opens a verified fix pull request.",
    note: "Recorded on an earlier version of Agent Daemon.",
    youtubeId: "Y3neE_B2d-M",
    thumb: "/images/screens/agent-daemon-walkthrough",
  },
};

/**
 * The About page, copied from https://agentdaemon.xyz/about (fetched 28 Nov 2026). Text is verbatim.
 */
export const aboutPage = {
  eyebrow: "Meet the Creators",
  title: "About Us & Co-Founders",
  intro:
    "Agent Daemon is created by systems builders and software engineers dedicated to giving developer teams automated, reliable on-call intelligence without the chaos of 3 AM emergencies.",
  founders: [
    {
      name: "Abhay Samuel H",
      role: "Co-Founder & CTO",
      photo: "/images/people/abhay-about.webp",
      bio: [
        "Abhay is a Computer Science Engineering student at BMSCE, Bangalore, and the technical co-founder of Agent Daemon. He built the core of the product: the monitoring client that reports errors from a customer's app, the incident pipeline, the automated fix pull requests, and the customer and admin portal.",
        "He also owns testing and quality, with more than 90 automated tests covering the flows end to end. His mission with Agent Daemon is to give small teams without a dedicated on-call engineer an AI one that spots problems, finds the cause, and proposes a fix for a human to review.",
      ],
      links: [
        { label: "GitHub", href: "https://github.com/Samuel777822" },
        { label: "Repository", href: "https://github.com/Samuel777822/incident-agent" },
        { label: "Email", href: "mailto:contact@agentdaemon.xyz" },
      ],
    },
    {
      name: "Pranav V Rao",
      role: "Co-Founder & Systems Architect",
      photo: "/images/people/pranav-about.webp",
      bio: [
        "Pranav is an AI & ML Engineering student and the co-founder of Agent Daemon. He plays a key role in designing the system architecture and building the backend infrastructure that powers the platform. His contributions include backend development, architecting the system with Codex, developing the uptime monitoring setup, building and integrating the autonomous worker agent, and establishing deployment and automation workflows using Render.",
        "He also works on backend integrations, system reliability, and connecting the different components that make Agent Daemon function as a unified platform. His mission with Agent Daemon is to build reliable, AI-powered incident response infrastructure that helps smaller development teams monitor applications, investigate failures, and resolve issues more efficiently.",
        "Beyond technology, he is a defence enthusiast with a keen interest in military technology and its real-world applications.",
      ],
      links: [
        { label: "GitHub", href: "https://github.com/pranavvrao1-ai" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/pranav-v-rao-061040393/" },
        { label: "Repository", href: "https://github.com/Samuel777822/incident-agent" },
        { label: "Email", href: "mailto:contact@agentdaemon.xyz" },
      ],
    },
  ],
  mission: {
    title: "Our Mission",
    text: "Agent Daemon was conceived to eliminate the stress of production emergencies for fast-moving engineering teams. By combining continuous telemetry analysis, intelligent diagnosis, and automated pull requests, we make reliable 24/7 on-call engineering accessible to everyone.",
  },
  actions: [
    { label: "Get Started with Agent Daemon", href: "https://incidentagent.agentdaemon.xyz" },
    { label: "How It Works", href: "https://incidentagent.agentdaemon.xyz/how-it-works" },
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
