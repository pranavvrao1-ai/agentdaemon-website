/**
 * Every word shown on agentdaemon.xyz lives in this file.
 *
 * Each block names its source. "verbatim" means copied exactly from the source; "edited" means shortened or
 * joined, with the change described in CONTENT_SOURCE_MAP.md. Do not add claims here that are not in a source
 * (no customers, numbers, awards or testimonials).
 *
 * Sources:
 *   [AD]  agentdaemon.xyz as captured 28 Nov 2026  -> content/source/agentdaemon-original.md
 *   [ARB] Samuel777822/arbiter @ ce1be2d            -> content/source/arbiter-original.md
 *   [IA]  Samuel777822/incident-agent @ fb0e860     -> content/source/incident-agent-original.md
 */

export const site = {
  name: "Agent Daemon",
  url: "https://agentdaemon.xyz",
  email: "contact@agentdaemon.xyz", // [IA] README "Support address"; [AD] footer; [ARB] about
  location: "Bengaluru, India", // [ARB] about.html "Where we are"
  // edited: [AD] meta description + [ARB] meta description, joined. Used for <meta name="description">.
  description:
    "The company behind Agent Daemon, which catches the bug when you push to GitHub, fixes it and pushes the fix back, and Arbiter, which reads every hackathon submission, tests every app and gives judges a clear report on each team.",
  shortDescription:
    "Agent Daemon catches the bug when you push to GitHub, fixes it and pushes the fix back. Arbiter reads every hackathon project and tests every app for the judges.",
} as const;

/**
 * Naming note (see CONTENT_SOURCE_MAP.md, "Unresolved"): the push-guard product is publicly named "Agent Daemon"
 * on agentdaemon.xyz and in its README. Its repository is `incident-agent` and its new address is
 * incidentagent.agentdaemon.xyz. The name is kept as published; change `products.daemon.name` here if the team
 * decides on another one.
 */
export const products = {
  daemon: {
    id: "agent-daemon",
    index: "01",
    name: "Agent Daemon",
    href: "https://incidentagent.agentdaemon.xyz",
    host: "incidentagent.agentdaemon.xyz",
    // verbatim [AD] footer lockup line
    oneLine: "Catches the bug when you push, fixes it, and pushes the fix back. Any language your app is written in.",
    // verbatim [AD] /features: "Built for vibe coders, students and hackathon teams…"
    audience: "For vibe coders, students and hackathon teams",
    // verbatim [IA] README line 3
    statement:
      "Push your code. Agent Daemon catches what broke, fixes it, and pushes the fix back to GitHub, before you deploy.",
    // verbatim [AD] homepage lead (first two sentences)
    body: "Every push to GitHub is installed, built, tested and started in a sandbox. If something broke, the agent writes a fix, proves it with the same check, and pushes it back to GitHub.",
    // verbatim [AD] "The solution" (last sentence)
    aside: "Already deployed? It also watches live errors.",
    // verbatim [AD] homepage "How it works" step titles; text = first sentence(s) of each step, verbatim
    steps: [
      {
        title: "Connect your repo",
        text: "Paste the repository and a GitHub token. We add a webhook, nothing else in your code, and test your latest commit straight away.",
      },
      {
        title: "Push as usual",
        text: "Every push is installed, built, type-checked, tested and started in a sandbox, for each language in the repo. GitHub shows a ✓ or ✗ on the commit.",
      },
      {
        title: "The agent fixes it",
        text: "An AI engineer reads your whole code, reproduces the problem, fixes it and runs your checks. Not a code problem? You get simple step-by-step instructions instead.",
      },
      {
        title: "Fix pushed back",
        text: "The fix is tested on a branch first. Pull request mode gives you a pull request. Auto mode pushes the proven fix to your branch, merged onto your latest code so nothing of yours is overwritten.",
      },
    ],
    // verbatim [AD] core capability 05 + safety list
    modes: {
      names: ["Report Only", "Pull Request", "Auto"],
      text: "You decide the degree of autonomy granted to the agent.",
    },
    image: {
      src: "/images/products/agent-daemon-architecture",
      width: 1124,
      height: 717,
      alt: "Agent Daemon's architecture map: connect once, watch every push and the live app, then sandbox, understand, fix, test and push.",
      // edited caption (new, factual)
      caption: "The architecture map from Agent Daemon's How it works page.",
    },
    links: [
      { label: "How it works", href: "https://incidentagent.agentdaemon.xyz/how-it-works" },
      { label: "Pricing", href: "https://incidentagent.agentdaemon.xyz/pricing" },
    ],
  },
  arbiter: {
    id: "arbiter",
    index: "02",
    name: "Arbiter",
    href: "https://arbiter.agentdaemon.xyz",
    host: "arbiter.agentdaemon.xyz",
    // verbatim [ARB] _footer.html blurb
    oneLine: "Every hackathon project read, tested and explained, so judges can spend their time on the teams.",
    // verbatim [ARB] landing eyebrow
    audience: "For hackathon organizers and judges",
    // verbatim [ARB] footer
    credit: "A TechGates project · part of Agent Daemon",
    // verbatim [ARB] landing H1
    statement: "Every project, read. Every app, tested.",
    // verbatim [ARB] landing lead
    body: "Arbiter reads each team's code, opens the app they built on a computer and a phone, and gives your judges a short, plain report on every team: a ranked shortlist, the reasons, and the questions worth asking.",
    // verbatim [ARB] landing "Fair by design"
    principle: "Arbiter recommends. People decide.",
    fairness: [
      {
        title: "Your criteria, your weights",
        text: "Scores use the criteria you set. The 0–100 total is worked out from your weights, never invented by a model.",
      },
      {
        title: "Evidence for every claim",
        text: "Every point in a report points at what it saw: a file, a commit, a screenshot, a check that passed or failed.",
      },
      {
        title: "Judges have the last word",
        text: "Any judge or organizer can move any team. Each move is saved with who and when, and the final order is the people's.",
      },
    ],
    image: {
      src: "/images/products/arbiter-judging-room",
      width: 1280,
      height: 720,
      alt: "Arbiter's judging room: a judge's ranking of the teams, each with a short brief and a score out of 100.",
      // edited caption (new, factual: the frame is from the demo video on a labelled test event)
      caption: "The judging room, from Arbiter's one-minute demo on a test hackathon.",
    },
    links: [
      { label: "Watch the demo", href: "https://arbiter.agentdaemon.xyz/demo" },
      { label: "How it works", href: "https://arbiter.agentdaemon.xyz/how-it-works" },
    ],
  },
} as const;

export const nav = [
  { label: "Home", href: "#top" },
  { label: "Products", href: "#products" },
  { label: "About", href: "#about" },
  { label: "Technology", href: "#technology" },
  { label: "Contact", href: "#contact" },
] as const;

export const hero = {
  // edited: [ARB] about "Where we are" + company name
  eyebrow: "Agent Daemon · Bengaluru, India",
  // verbatim [ARB] about.html "What we believe" — the founders' stated belief, shared by both products
  title: "AI should do the reading and checking, and show its evidence.",
  titleSecond: "People should make the decisions, and be able to change any of them.",
  // edited: new connective sentence that only names the two products and paraphrases their verbatim one-liners
  lead: "We make two products. Agent Daemon checks every push to GitHub, fixes what broke and pushes the fix back. Arbiter reads and tests every hackathon project, so judges can spend their time on the teams.",
};

export const about = {
  label: "About",
  // verbatim [ARB] about.html H1
  title: "Built by students who sat on both sides.",
  // verbatim [ARB] about.html first sentence
  intro:
    "We've built projects at hackathons and watched judges try to read a hundred of them in an afternoon.",
  // verbatim [AD] /about intro
  company:
    "Agent Daemon is created by systems builders and software engineers dedicated to giving developer teams automated, reliable on-call intelligence without the chaos of 3 AM emergencies.",
  // Two sides of the same day — both verbatim
  sides: [
    {
      who: "The team that built it",
      product: "Agent Daemon",
      // verbatim [AD] homepage "The problem"
      quote:
        "You built it in a weekend (or with an AI). Then one push breaks the demo an hour before judging, and you have no time to dig through logs.",
    },
    {
      who: "The judges reading it",
      product: "Arbiter",
      // verbatim [ARB] about "Why we built it"
      quote:
        "Judging is the part of a hackathon students care most about and organizers have least time for. We wanted every team to get a real look.",
    },
  ],
  // Founders: names from both sources. Roles: Arbiter's site (28 Nov). agentdaemon.xyz lists Pranav as
  // "Co-Founder & Systems Architect" — see CONTENT_SOURCE_MAP.md "Unresolved".
  founders: [
    {
      name: "Pranav V Rao",
      role: "Co-founder & CEO",
      photo: "/images/people/pranav.webp",
      // edited from [ARB] views/site.py bio and [AD] /about (shortened, both products)
      text: "Designs the system architecture and the backend that powers both products: the AI workers, the infrastructure and deployment, and connecting every part so it runs as one reliable system.",
      links: [
        { label: "GitHub", href: "https://github.com/pranavvrao1-ai" },
        { label: "LinkedIn", href: "https://www.linkedin.com/in/pranav-v-rao-061040393/" },
      ],
    },
    {
      name: "Abhay Samuel H",
      role: "Co-founder & CTO",
      photo: "/images/people/abhay.webp",
      // edited from [AD] /about and [ARB] views/site.py (shortened)
      text: "Computer Science Engineering student at BMS College of Engineering, Bengaluru. Builds the core of the products and owns their testing and quality.",
      links: [{ label: "GitHub", href: "https://github.com/Samuel777822" }],
    },
  ],
};

export const technology = {
  label: "Technology",
  // edited: descriptive heading
  title: "How the two products work.",
  // verbatim [AD] /features "Safe by design" (2nd sentence) + [ARB] README prompts note
  intro: "Models only return text; our code applies the patch. Team content is data, never instructions; every verdict needs evidence.",
  daemon: {
    // verbatim [IA] ARCHITECTURE.md
    summary: "Two entry points and one fix engine.",
    lanes: [
      {
        name: "Push guard",
        // verbatim/condensed [IA] README "Push guard"
        text: "Connecting a repository adds a GitHub webhook. Every push to the tracked branch is downloaded into a fresh sandbox.",
        stations: ["Install", "Build & type-check", "Tests", "Start-up"],
        result: "The commit gets an “Agent Daemon / push check” status on GitHub.",
      },
      {
        name: "Live error watch",
        // verbatim/condensed [IA] README "Live error watch"
        text: "A small monitor inside the running app checks in every 30 seconds and reports:",
        stations: ["Crashes", "Unhandled promise rejections", "Console errors", "Failed API calls"],
        result: "Repeated errors are grouped into one incident.",
      },
      {
        name: "Fix engine",
        // condensed [IA] README + ARCHITECTURE.md
        text: "The model returns a small patch as text. A policy check allows at most 3 files and 40 lines, and never tests, CI files, dependencies or secrets.",
        stations: ["Patch", "Policy check", "Same sandbox check", "Branch + pull request"],
        result: "In Auto mode the fix is merged only once it is proven. Otherwise a person reviews the pull request.",
      },
    ],
    // verbatim [IA] README + [AD] homepage capability list
    languages: [
      "Python (Flask, FastAPI, Django)",
      "JavaScript & TypeScript (React, Next.js, Node, Vite)",
      "Java (Maven, Gradle)",
      "Plain HTML/CSS/JS",
      "Mixed repositories",
    ],
    sandbox:
      // verbatim [AD] safety list
      "Builds and tests run in a fresh container per run: non-root, no secrets, resource limits, and no network while tests run.",
  },
  arbiter: {
    // verbatim [ARB] how.html headings + README engine notes, condensed
    summary: "From a join code to published results.",
    phases: [
      {
        when: "During the hackathon",
        text: "Every 30 minutes it notes new commits, so judges can see how the project grew, and whether it was built during the event.",
      },
      {
        when: "At each deadline",
        text: "Every team's code is frozen at its deadline commit. Later commits are shown, not judged.",
      },
      {
        when: "After the deadline",
        text: "For every team, Arbiter reads the code, installs and runs it on a clean computer, and opens the live site on a desktop and a phone.",
      },
      {
        when: "Ranked, then reviewed closely",
        text: "All teams are ranked. The top ones (the organizer chooses how many) get a deeper review: every claim checked again and a five-minute brief with questions to ask.",
      },
      {
        when: "Judges decide and publish",
        text: "Judges read, ask, score and move teams. Organizers publish the results, and every team gets a page to share its project.",
      },
    ],
    // verbatim [ARB] README
    scoring: "The 0–100 score is computed from the organizer's weights, never by a model.",
  },
};

export const contact = {
  label: "Contact",
  // edited: descriptive heading
  title: "Write to us.",
  // edited from [ARB] contact.html "Your message goes straight to both founders."
  text: "Email reaches both founders.",
  // verbatim [ARB] contact.html
  note: "Already using Arbiter? Organizers and judges can also reply to any email Arbiter sends.",
};

export const legal = [
  { label: "Agent Daemon privacy", href: "https://incidentagent.agentdaemon.xyz/privacy" },
  { label: "Agent Daemon terms", href: "https://incidentagent.agentdaemon.xyz/terms" },
  { label: "Arbiter privacy", href: "https://arbiter.agentdaemon.xyz/privacy" },
  { label: "Arbiter terms", href: "https://arbiter.agentdaemon.xyz/terms" },
] as const;
