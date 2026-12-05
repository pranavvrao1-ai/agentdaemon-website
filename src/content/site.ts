/**
 * Every word on agentdaemon.xyz lives in this file.
 *
 * Homepage copy (headlines, taglines, product descriptions, principles, about, contact) was supplied by the
 * Agent Daemon team for the November 2026 redesign. Product names, URLs, founder names, roles and links come
 * from the original sources listed in CONTENT_SOURCE_MAP.md. Do not add customers, numbers, awards,
 * testimonials or performance claims.
 */

export const site = {
  name: "AgentDaemon",
  url: "https://agentdaemon.xyz",
  email: "contact@agentdaemon.xyz",
  location: "Bengaluru, India",
  description:
    "AgentDaemon is the parent company behind Incident Agent for verified software fixes, Arbiter for evidence-backed hackathon judging and GATE HUB for GATE CSE preparation, and home to StratScope, an independent defence technology publication.",
  shortDescription:
    "Incident Agent, Arbiter, GATE HUB and StratScope: one ecosystem for software reliability, hackathon judging, GATE CSE study and independent defence technology writing.",
} as const;

export const nav = [
  { label: "Demos", href: "/#demos" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/#contact" },
] as const;

export const hero = {
  title: "Intelligence that works.",
  titleSecond: "Systems that deliver.",
  lead: "We build tools that help developers, event organisers and GATE students do more.",
  primary: { label: "Explore our products", href: "#ecosystem" },
  secondary: { label: "Meet the team", href: "/about" },
};

type Image = { src: string; width: number; height: number; alt: string };

/** StratScope's address. Set NEXT_PUBLIC_STRATSCOPE_URL to move it (for example to its own domain); read at build time. */
export const STRATSCOPE_URL = process.env.NEXT_PUBLIC_STRATSCOPE_URL || "https://strat-scope-w5cz.vercel.app/";

/** Adds AgentDaemon's referral tags so the destination's own analytics can attribute the visit. */
export function withReferral(url: string) {
  const u = new URL(url);
  u.searchParams.set("utm_source", "agentdaemon");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", "ecosystem");
  return u.toString();
}

/** The link a visitor follows: the product address, with referral tags where the product asks for them. */
export function productLink(p: Pick<Product, "href" | "referral">) {
  return p.referral ? withReferral(p.href) : p.href;
}

export type Product = {
  id: string;
  name: string;
  /** "product" for the software products, "publication" for StratScope */
  kind: "product" | "publication";
  /** hidden everywhere on the site when false */
  enabled: boolean;
  /** add AgentDaemon referral tags to outbound links */
  referral?: boolean;
  tagline: string;
  description: string;
  cta: string;
  href: string;
  host: string;
  accent: "crimson" | "wine" | "gold" | "steel";
  image: Image;
  /** one line used in structured data */
  oneLine: string;
};

const allProducts: Product[] = [
  {
    id: "incident-agent",
    kind: "product",
    enabled: true,
    name: "Incident Agent",
    tagline: "Find. Fix. Verify.",
    description:
      "An autonomous engineering agent that checks your code, investigates failures and helps push verified fixes back to GitHub.",
    cta: "Explore Incident Agent",
    href: "https://incidentagent.agentdaemon.xyz",
    host: "incidentagent.agentdaemon.xyz",
    accent: "crimson",
    image: {
      src: "/images/products/agent-daemon-architecture",
      width: 1124,
      height: 717,
      alt: "Incident Agent's architecture: connect a repository once, watch every push and the live app, then sandbox, understand, fix, test and push.",
    },
    oneLine: "Catches the bug when you push, fixes it, and pushes the fix back. Any language your app is written in.",
  },
  {
    id: "arbiter",
    kind: "product",
    enabled: true,
    name: "Arbiter",
    tagline: "Every project. Properly judged.",
    description:
      "Evidence-led hackathon evaluation that gathers and tests submissions, then gives organisers clear reports and a recommended ranking. Judges make the final decision.",
    cta: "Explore Arbiter",
    href: "https://arbiter.agentdaemon.xyz",
    host: "arbiter.agentdaemon.xyz",
    accent: "wine",
    image: {
      src: "/images/products/arbiter-judging-room",
      width: 1440,
      height: 900,
      alt: "Arbiter's judging room on a test hackathon: two projects read and run, the judge's scores, and the note that the judges' order decides.",
    },
    oneLine: "Every hackathon project read, tested and explained, so judges can spend their time on the teams. Judges decide; Arbiter recommends.",
  },
  {
    id: "gatehub",
    kind: "product",
    enabled: true,
    name: "GATE HUB",
    tagline: "Practise. Measure. Clear the gate.",
    description:
      "A free study platform for the GATE Computer Science exam: every past question with a worked answer, timed mock tests, notes and lectures, on a phone or a laptop.",
    cta: "Open GATE HUB",
    href: "https://samuel777822.github.io/GateHub/",
    host: "samuel777822.github.io/GateHub",
    accent: "gold",
    image: {
      src: "/images/products/gatehub-home",
      width: 1440,
      height: 900,
      alt: "GATE HUB's parchment and mahogany study hall with the GATE examination countdown and subject list.",
    },
    oneLine: "A free, installable GATE CSE study platform with questions, worked answers, tests, and local progress.",
  },
  {
    id: "stratscope",
    kind: "publication",
    enabled: process.env.NEXT_PUBLIC_STRATSCOPE_ENABLED !== "false",
    referral: true,
    name: "StratScope",
    // StratScope's own homepage headline
    tagline: "Understanding Defence Technology, One Platform at a Time.",
    // from StratScope's homepage introduction
    description:
      "An independent defence technology publication and knowledge base, documenting military systems, aerospace, naval platforms, missile technology and emerging technologies through publicly available information.",
    cta: "Read StratScope",
    href: STRATSCOPE_URL,
    host: new URL(STRATSCOPE_URL).host,
    accent: "steel",
    image: {
      src: "/images/screens/stratscope-home",
      width: 1440,
      height: 900,
      alt: "StratScope's homepage: Understanding Defence Technology, One Platform at a Time, over a missile launch at sea.",
    },
    oneLine: "An independent defence technology publication, built on publicly available information.",
  },
];

/** Every enabled product and publication, in the order the site presents them. */
export const products: Product[] = allProducts.filter((p) => p.enabled);

export const principles = {
  title: "Technology should make better decisions possible.",
  items: [
    { n: "01", title: "Automation", text: "Let systems handle repetitive engineering and evaluation work." },
    { n: "02", title: "Evidence", text: "Make every important result traceable and understandable." },
    { n: "03", title: "Human control", text: "Keep people in control of important decisions." },
  ],
};

export const demos = {
  title: "See the products at work.",
  text: "Current product previews, screenshots, and walkthroughs across Incident Agent, Arbiter, and GATE HUB.",
  arbiter: {
    title: "A current look at Arbiter",
    text: "Explore the dark Crimson interface, from the judging room to the live progress board. Demo names and scores are illustrative.",
    fallback: "https://arbiter.agentdaemon.xyz/demo",
    screens: [
      { src: "/images/screens/arbiter-start-current", width: 1110, height: 2048, title: "Start judging", caption: "Illustrative demo data: organizers choose when judging starts and which code is reviewed." },
      { src: "/images/screens/arbiter-progress-current", width: 1098, height: 2048, title: "Live progress", caption: "Illustrative demo data: organizers can follow each team's review steps." },
      { src: "/images/screens/arbiter-team-report-current", width: 1440, height: 900, title: "Team report", caption: "Illustrative demo data: reports summarize project execution and evidence." },
      { src: "/images/screens/arbiter-scoring-current", width: 1440, height: 900, title: "Judge scoring", caption: "Illustrative demo data: judges record their assessment against the event rubric." },
      { src: "/images/screens/arbiter-verification-current", width: 1440, height: 1538, title: "Certificate check", caption: "Illustrative demo data: a certificate check shows the event and award details." },
    ],
  },
  gatehub: {
    title: "GATE HUB study hall",
    text: "A look inside the standalone GATE CSE study app: browse the curriculum, practise questions, take timed tests, and review local progress.",
    fallback: "https://samuel777822.github.io/GateHub/",
    screens: [
      { src: "/images/screens/gatehub-curriculum", width: 1440, height: 900, title: "Curriculum", caption: "Subjects, chapters, topics, and question counts from the current study app." },
      { src: "/images/screens/gatehub-practice", width: 1440, height: 900, title: "PYQ practice", caption: "Practise previous-year questions and review worked answers by topic." },
      { src: "/images/screens/gatehub-tests", width: 1440, height: 900, title: "Timed tests", caption: "Choose a timed test and use the question palette to move through it." },
      { src: "/images/screens/gatehub-records", width: 1440, height: 900, title: "Records", caption: "Review study records and progress stored in this browser." },
    ],
  },
  daemon: {
    title: "Incident Agent walkthrough",
    text: "A recorded walkthrough follows an app failure through diagnosis and a verified fix proposal.",
    note: "Recorded on an earlier version of Incident Agent.",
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
    "AgentDaemon is the parent company behind Incident Agent, Arbiter, and GATE HUB. The team builds software for incident response, evidence-led hackathon judging, and GATE CSE study.",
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
    title: "What We Build",
    text: "AgentDaemon brings together tools for software reliability, hackathon evaluation and GATE CSE preparation, and StratScope, an independent defence technology publication. Each has a distinct job and its own site.",
  },
  actions: [
    { label: "Get started with Incident Agent", href: "https://incidentagent.agentdaemon.xyz" },
    { label: "How It Works", href: "https://incidentagent.agentdaemon.xyz/how-it-works" },
  ],
};

export const contact = {
  title: "Have something in mind?",
  text: "We'd like to hear from you.",
};

export const legal = [
  {
    product: "Incident Agent",
    privacy: "https://incidentagent.agentdaemon.xyz/privacy",
    terms: "https://incidentagent.agentdaemon.xyz/terms",
  },
  {
    product: "Arbiter",
    privacy: "https://arbiter.agentdaemon.xyz/privacy",
    terms: "https://arbiter.agentdaemon.xyz/terms",
  },
] as const;

/**
 * Homepage chapters, one per product. Every line comes from the product's own sources:
 *   Incident Agent — its README and How it works page; Arbiter — its How it works page and the founders' brief
 *   (Dec 2026); GATE HUB — its README and question bank (data/index.json). See CONTENT_SOURCE_MAP.md.
 */
export const chapterContent = {
  ecosystem: {
    title: "One parent platform. Four ventures.",
    text: "Three products AgentDaemon builds and runs, and StratScope, an independent publication. Each has its own job, its own audience and its own site.",
  },
  incident: {
    audience: "For developers and small teams",
    steps: [
      { title: "Push check", text: "Every push is installed, built, type-checked, tested and started in a sandbox. GitHub shows a ✓ or ✗ on the commit." },
      { title: "Live error watch", text: "A small monitor in the running app reports crashes, unhandled promise rejections, console errors and failed API calls." },
      { title: "Fix", text: "The model returns a small patch as text. A policy check allows at most 3 files and 40 lines, and never tests, CI files or secrets." },
      { title: "Verify", text: "The same sandbox check that failed must now pass before anything reaches your branch." },
      { title: "Pull request", text: "The fix goes to an agent-daemon/fix branch and a pull request. In Auto mode it merges only once it is proven." },
    ],
    legend: "A fault on main sends a fix branch through three sandbox checks before it merges back.",
  },
  arbiter: {
    audience: "For hackathon organisers and judges",
    steps: [
      { title: "Ingest", text: "Collects each team's repository, live site and submission for the event." },
      { title: "Execute", text: "Builds and tests each project on a clean computer, then opens the live site on a laptop and a phone." },
      { title: "Evaluate", text: "Writes a plain report for each team against the organiser's criteria, with findings and evidence." },
      { title: "Verdict", text: "Recommends a ranking for judges to review. Judges make the final decision." },
    ],
    notes: [
      "Results are usually ready about 20 minutes after the organiser starts judging.",
      "Official certificates can be checked by anyone at arbiter.agentdaemon.xyz/verify.",
    ],
    legend: "Projects are read one by one as an evaluation sweep passes over them. Block sizes are decorative, not scores.",
    demoHref: "https://arbiter.agentdaemon.xyz/demo",
  },
  gatehub: {
    audience: "For GATE Computer Science aspirants",
    by: "A Tech Gates project",
    stats: [
      { value: "3,692", label: "past questions" },
      { value: "15", label: "subjects" },
      { value: "67", label: "chapters" },
      { value: "219", label: "topics" },
      { value: "1987–2026", label: "years" },
    ],
    steps: [
      { title: "Learn", text: "Follow the curriculum, notes and university lecture plans by subject." },
      { title: "Practise", text: "Solve previous-year questions by topic, each with a worked explanation." },
      { title: "Test", text: "Take timed GATE-style tests with a question palette and negative marking for MCQs." },
      { title: "Review", text: "Check records, accuracy and the topics that need more practice." },
    ],
    features: [
      "Learn with Claude: five guided steps for any topic",
      "A lecture plan for every subject",
      "Searchable notebook and study timer",
      "Countdown to your GATE year",
      "Installs as an app and works offline",
      "Progress export and import",
    ],
    privacy:
      "Study progress stays in your browser: no account, no cloud sync. Optional analytics stays off until you allow it and never records questions, answers, notes or results.",
    legend: "Each point is one real GATE CSE question: its slice is its subject and topic, its distance from the centre its year (1987 inside, 2026 outside), its height its difficulty.",
    guideHref: "https://samuel777822.github.io/GateHub/#/guide",
  },
  stratscope: {
    // StratScope's About page: "a reliable knowledge base for students, researchers, and defence enthusiasts"
    audience: "For students, researchers and defence enthusiasts",
    by: "Founded and maintained by Pranav V Rao",
    independence: "StratScope is not affiliated with any government, military organisation or defence company.",
    // StratScope's four categories, with its own descriptions
    steps: [
      { title: "Naval Technology", text: "Sub-surface, surface action groups, and maritime projection." },
      { title: "Air Power", text: "Combat aircraft, strategic bombers, and aerial dominance systems." },
      { title: "Land Systems", text: "Armoured vehicles, artillery, and ground combat platforms." },
      { title: "Missile Technology", text: "Cruise, ballistic, and hypersonic precision strike systems." },
    ],
    legend: "A globe with routes at four altitudes, one for each domain, and orbital rings for space systems. The routes and sites are illustrative, not real places.",
    aboutPath: "about",
  },
};
