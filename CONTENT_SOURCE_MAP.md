# Content source map

Every piece of copy on agentdaemon.xyz, where it came from, and whether it was changed. All copy lives in
[`src/content/site.ts`](src/content/site.ts); the raw extractions are in [`content/source/`](content/source/).

Sources (captured 28 Nov 2026):

| Key | Source |
| --- | --- |
| **AD** | `https://agentdaemon.xyz` and its linked pages — [content/source/agentdaemon-original.md](content/source/agentdaemon-original.md) |
| **ARB** | `Samuel777822/arbiter` @ `ce1be2d` + `https://arbiter-3jz4.onrender.com` — [content/source/arbiter-original.md](content/source/arbiter-original.md) |
| **IA** | `Samuel777822/incident-agent` @ `fb0e860` — [content/source/incident-agent-original.md](content/source/incident-agent-original.md) |

Status: **Exact** = copied word for word. **Trimmed** = exact words, but a sentence or clause left out. **Edited** = reworded or joined (the change is described). **New** = written for this site; only connective or descriptive, no claims.

## StratScope (5 Dec 2026)

StratScope joins as an independent publication, not a software product. Address: `NEXT_PUBLIC_STRATSCOPE_URL`
(default `https://strat-scope-w5cz.vercel.app/`, as supplied by the team); hide it everywhere with
`NEXT_PUBLIC_STRATSCOPE_ENABLED=false`. Outbound links carry `utm_source=agentdaemon`.

| Text | Source |
| --- | --- |
| "Understanding Defence Technology, One Platform at a Time." | StratScope homepage headline |
| "An independent defence technology publication and knowledge base, documenting military systems, aerospace, naval platforms, missile technology and emerging technologies through publicly available information." | StratScope homepage introduction (trimmed) |
| "For students, researchers and defence enthusiasts"; "Founded and maintained by Pranav V Rao" | StratScope About page |
| "StratScope is not affiliated with any government, military organisation or defence company." | StratScope About page |
| Naval Technology / Air Power / Land Systems / Missile Technology and their one-line descriptions | StratScope's categories (seed data) |
| Screens: front page, "BrahMos: The Game Changer" article, categories | Captured from the live site, 5 Dec 2026 |
| "One parent platform. Four ventures." and its line | New, descriptive |
| Globe legend ("routes and sites are illustrative, not real places") | New, describing the 3D honestly |

## Current homepage (field redesign, 4 Dec 2026)

The homepage is now one sequence of chapters over a 3D field (docs/DESIGN.md). Headlines, taglines, product
descriptions, principles and contact lines are the team's copy listed in the next section. New, sourced copy:

| Text | Source | Where |
| --- | --- | --- |
| Incident Agent steps: Push check / Live error watch / Fix / Verify / Pull request | Incident Agent README ("Two ways to catch bugs", fix engine), ARCHITECTURE.md (policy: ≤3 files, ≤40 lines, no tests/CI/secrets) | Incident Agent chapter |
| Arbiter steps: Ingest / Execute / Evaluate / Verdict, "results usually ready about 20 minutes…", "certificates … at arbiter.agentdaemon.xyz/verify" | Founders' brief, Dec 2026 | Arbiter chapter |
| GATE HUB: 3,692 · 15 · 67 · 219 · 1987–2026; features; privacy note; "A Tech Gates project" | GATE HUB README and `data/index.json` (checked by `npm test`) | GATE HUB chapter (replaces the former /gatehub draft page, which now redirects to `/#gatehub`) |
| "One parent platform. Three products." / "AgentDaemon builds and runs each product…" | New, descriptive | Ecosystem |
| Shape legends ("Each point is one real GATE CSE question…", "Block sizes are decorative, not scores") | New, describing the 3D field honestly | Under each product chapter |
| "We build tools that help developers, event organisers and GATE students do more." | Team's line with "and GATE students" added for the third product | Hero |

## Earlier homepage (redesign, 28 Nov 2026)

The homepage was redesigned to carry much less text. Its headlines, taglines, product descriptions, principles and
about/contact lines were **supplied by the Agent Daemon team** in the redesign brief and are used exactly as given.
Names, roles, links, URLs, images and the email address still come from the original sources below.

| Text | Source | Where |
| --- | --- | --- |
| "Intelligence that works. Systems that deliver." | Team (redesign brief) | Hero `<h1>` |
| "We build tools that help developers and event organisers do more." | Team | Hero |
| "Explore our products" / "Meet the team" / "Explore products" | Team | Hero buttons, header CTA |
| "Find. Fix. Verify." | Team | Agent Daemon tile + showcase |
| "An autonomous engineering agent that checks your code, investigates failures and helps push verified fixes back to GitHub." | Team | Agent Daemon showcase |
| "Every project. Properly judged." | Team | Arbiter tile + showcase |
| "Automated hackathon evaluation that helps organisers assess submissions and gives judges evidence-backed insights." | Team | Arbiter showcase |
| "Explore Agent Daemon ↗" / "Explore Arbiter ↗" | Team | Showcase buttons |
| "Technology should make better decisions possible." + Automation / Evidence / Human control lines | Team | How we think |
| "Have something in mind?" / "We'd like to hear from you." | Team | Contact |
| contact@agentdaemon.xyz | IA, AD, ARB | Contact |
| Product images | AD `/how-it-works` (rendered); ARB demo poster | Tiles, showcases |
| "See them at work." / "Real recordings of both products. No mock-ups." | New (descriptive; true: every item is a recording or a frame of one) | Demos |
| Arbiter demo video | ARB `static/demo/arbiter-demo.webm`, first 2.6 s of blank frames trimmed | Demos |
| Arbiter screen captions (Set up / Teams / Scores / Brief) | Trimmed from the demo video's own subtitles | Demos |
| Arbiter screens | Frames at 17 s, 29 s, 41 s and 49 s of the same video, subtitle band cropped off | Demos |
| Agent Daemon walkthrough (YouTube `Y3neE_B2d-M`) and its thumbnail | Linked from AD `/help` ("Full Video Walkthrough & Live Demo") | Demos; loads YouTube only after a click |
| "A live Python app hits a real checkout bug. Agent Daemon finds the cause and opens a verified fix pull request." | Edited from AD `/help` video description | Demos |
| "Recorded on an earlier version of Agent Daemon." | New; the video shows the Python-only version of the product | Demos |
| `<title>`, meta description, Open Graph, JSON-LD | Unchanged from the first version (tables below) | `<head>` |

### About page (`/about`)

Copied **verbatim** from `https://agentdaemon.xyz/about` (fetched again 28 Nov 2026, HTTP 200), at the team's request:
eyebrow "Meet the Creators", title "About Us & Co-Founders", the intro sentence, both founders' full bios, roles
(**Abhay Samuel H — Co-Founder & CTO**, **Pranav V Rao — Co-Founder & Systems Architect**), their links (GitHub,
LinkedIn, Repository → `github.com/Samuel777822/incident-agent`, Email → contact@agentdaemon.xyz), "Our Mission" and
the two buttons ("Get Started with Agent Daemon", "How It Works", now pointing at `incidentagent.agentdaemon.xyz`).
Portraits are the live page's `/assets/daemon-founder-*.webp`, resized. Founders no longer appear on the homepage.

The tables below describe the **first version** of the site (commit `c9c4c2b`). Their copy is no longer on the
homepage but stays documented as verified source material.

## Metadata

| Original text | Source | Where on the new site | Status |
| --- | --- | --- | --- |
| "Agent Daemon catches the bug when you push to GitHub, fixes it and pushes the fix back. Python, JavaScript, TypeScript, Java and HTML." | AD `<meta name="description">` | `<meta description>`, OG/Twitter description | Edited: joined with ARB description below; language list dropped |
| "Arbiter reads every hackathon submission, tests every app and gives judges a calm, clear report on each team." | ARB `templates/base.html` meta | same | Edited: "calm, clear" → "clear" in the long description; shortened in OG description |
| "Agent Daemon — makers of Agent Daemon and Arbiter" | — | `<title>` | New |

## Navigation and footer

| Original text | Source | Where | Status |
| --- | --- | --- | --- |
| "Catches the bug when you push, fixes it, and pushes the fix back. Any language your app is written in." | AD footer lockup | Products menu, hero product index (Agent Daemon) | Exact |
| "Every hackathon project read, tested and explained, so judges can spend their time on the teams." | ARB `_footer.html` | Products menu, hero product index (Arbiter) | Exact |
| Home · Products · About · Technology · Contact | Brief | Header nav | As specified in the brief (AD's own nav was Product / Company / Resources / Legal) |
| "A [TechGates] project · part of Agent Daemon" | ARB `_footer.html` | Arbiter plate; footer base line | Exact (TechGates wordmark rendered as text) |
| contact@agentdaemon.xyz | IA README, `render.yaml`; AD footer; ARB about/contact | Contact section, footer | Exact |
| "Made in Bengaluru" / "Bengaluru, India" | ARB footer / about | Hero eyebrow, contact, footer | Exact |
| Privacy / Terms links | AD `/privacy`, `/terms`; ARB `/privacy`, `/terms` | Footer "Legal" — links to each product's own pages | Links only; no policy text copied |

## Hero

| Original text | Source | Where | Status |
| --- | --- | --- | --- |
| "AI should do the reading and checking, and show its evidence. People should make the decisions, and be able to change any of them." | ARB `site/about.html` "What we believe" | Hero `<h1>` (second sentence in muted colour) | Exact. Chosen because it is the founders' stated belief and describes both products (Agent Daemon: "Models only return text… proof required"; Arbiter: "recommends; people decide") |
| "Agent Daemon · Bengaluru, India" | ARB about "Where we are" | Hero eyebrow | Edited (company name + location) |
| "We make two products. Agent Daemon checks every push to GitHub, fixes what broke and pushes the fix back. Arbiter reads and tests every hackathon project, so judges can spend their time on the teams." | Paraphrase of AD lockup + ARB footer blurb | Hero lead | New connective sentence; every claim in it is in the sources |

## Products

| Original text | Source | Where | Status |
| --- | --- | --- | --- |
| "Two products, each with its own job." | — | Products `<h2>` | New, descriptive heading |
| "Built for vibe coders, students and hackathon teams" | AD `/features`, IA README | Agent Daemon plate audience line ("For vibe coders, students and hackathon teams") | Edited ("Built for" → "For") |
| "Push your code. Agent Daemon catches what broke, fixes it, and pushes the fix back to GitHub, before you deploy." | IA README line 3 | Agent Daemon plate statement | Exact |
| "Every push to GitHub is installed, built, tested and started in a sandbox. If something broke, the agent writes a fix, proves it with the same check, and pushes it back to GitHub." | AD homepage lead | Agent Daemon plate body | Trimmed (language sentence and "Made for…" moved/dropped) |
| "Already deployed? It also watches live errors." | AD homepage "The solution" | Agent Daemon plate | Exact |
| Connect your repo / Push as usual / The agent fixes it / Fix pushed back + texts | AD homepage "How it works" | Agent Daemon plate, four steps | Titles exact; texts trimmed (step 3 drops "It starts with the low-cost Engineer…" and "Watch every step live…"; step 4 drops "your GitHub tests, plus a real browser…") |
| "Support Report Only, Pull Request, and Auto modes. You decide the degree of autonomy granted to the agent." | AD capability 05 | Agent Daemon plate "modes" | Trimmed (mode names shown as a list) |
| Architecture diagram image | AD `/how-it-works` (real product page), rendered from captured HTML | Agent Daemon plate image | Genuine screenshot, cropped; caption New |
| "For hackathon organizers and judges" | ARB landing eyebrow | Arbiter plate audience | Exact |
| "Every project, read. Every app, tested." | ARB landing H1 | Arbiter plate statement | Exact |
| "Arbiter reads each team's code, opens the app they built on a computer and a phone, and gives your judges a short, plain report on every team: a ranked shortlist, the reasons, and the questions worth asking." | ARB landing lead | Arbiter plate body | Exact |
| "Arbiter recommends. People decide." | ARB landing "Fair by design" H2 | Arbiter plate pull quote | Exact |
| Your criteria, your weights / Evidence for every claim / Judges have the last word + texts | ARB landing "Fair by design" | Arbiter plate, three definitions | Exact |
| Judging-room image | ARB `static/demo/poster.webp` (frame of the real demo video, labelled test event) | Arbiter plate image | Genuine product frame; caption New and says it is a test hackathon |

## About

| Original text | Source | Where | Status |
| --- | --- | --- | --- |
| "Built by students who sat on both sides" | ARB `site/about.html` H1 | About `<h2>` | Exact (full stop added) |
| "We've built projects at hackathons and watched judges try to read a hundred of them in an afternoon." | ARB about | About intro | Exact |
| "Agent Daemon is created by systems builders and software engineers dedicated to giving developer teams automated, reliable on-call intelligence without the chaos of 3 AM emergencies." | AD `/about` | About intro | Exact |
| "You built it in a weekend (or with an AI). Then one push breaks the demo an hour before judging, and you have no time to dig through logs." | AD homepage "The problem" | About, left quote ("The team that built it — Agent Daemon") | Exact |
| "Judging is the part of a hackathon students care most about and organizers have least time for. We wanted every team to get a real look." | ARB about "Why we built it" | About, right quote ("The judges reading it — Arbiter") | Exact. Labels "The team that built it" / "The judges reading it" are New |
| Pranav V Rao — "Co-founder & CEO" | ARB `views/site.py` (28 Nov) | Founders | Exact — **conflicts with AD /about** ("Co-Founder & Systems Architect") |
| "Designs the system architecture and the backend that powers both products: the AI workers, the infrastructure and deployment, and connecting every part so it runs as one reliable system." | ARB `views/site.py` bio ("Pranav designs Arbiter's system architecture…") + AD /about | Founders | Edited ("Arbiter's" → "both products"; trailing clause dropped) |
| Abhay Samuel H — "Co-founder & CTO" | ARB `views/site.py`; AD /about | Founders | Exact (same in both) |
| "Computer Science Engineering student at BMS College of Engineering, Bengaluru. Builds the core of the products and owns their testing and quality." | AD /about ("…BMSCE, Bangalore… built the core of the product… owns testing and quality") + ARB `views/site.py` | Founders | Edited (joined, shortened; test count omitted because sources disagree: 90+ vs 378) |
| GitHub / LinkedIn links | AD /about, ARB `views/site.py` | Founders | Exact URLs |
| Portraits | ARB `static/people/*.webp` (also on AD /about) | Founders | Genuine photos, resized |

Left out on purpose: AD's "Our Mission" paragraph ("…make reliable 24/7 on-call engineering accessible to everyone") — it is about one product and reads as a slogan; personal lines (hobbies, faith, "defence enthusiast") from both about pages.

## Technology

| Original text | Source | Where | Status |
| --- | --- | --- | --- |
| "How the two products work." | — | Technology `<h2>` | New, descriptive |
| "Models only return text; our code applies the patch." | AD `/features` "Safe by design" | Technology intro | Exact |
| "team content is data, never instructions; every verdict needs evidence" | ARB README "The models" | Technology intro | Exact (capitalised) |
| "Agent Daemon has two entry points and one fix engine." | IA `ARCHITECTURE.md` | Agent Daemon block summary | Trimmed |
| Push guard: "Connecting a repository adds a GitHub webhook. Every push to the tracked branch is downloaded into a fresh sandbox" + install → build/type-check → tests → start-up + "The commit gets an `Agent Daemon / push check` status on GitHub." | IA README "Two ways to catch bugs" | Push guard lane | Trimmed; station track drawn from the same sentence |
| Live error watch: "checks in every 30 seconds and reports crashes, unhandled promise rejections, console errors and failed API calls" | IA README | Live error watch lane | Edited (split into lead sentence + station track); verified in `monitors/browser_monitor.js` |
| "Repeated errors are grouped into one incident." | IA ARCHITECTURE "dedupe into an incident" | Live error watch result | Edited (plain-English) |
| Fix engine: "the model returns a small patch as text → policy check → the same sandbox check must pass → branch agent-daemon/fix-… + pull request → in Auto mode it is merged once proven"; policy "≤3 files, ≤40 lines, no tests/CI/deps/secrets" | IA README + ARCHITECTURE | Fix engine lane | Edited into sentences; numbers exact |
| Languages list | AD homepage "Core capabilities"; IA README | Languages | Exact names ("Mixed repositories" from "including repositories that mix several of them") |
| "Builds and tests run in a fresh container per run: non-root, no secrets, resource limits, and no network while tests run." | AD homepage safety list ("Sandboxed execution") | Under languages | Exact |
| "From a join code to published results." | ARB `site/how.html` H1 | Arbiter block summary | Exact |
| During the hackathon / At each deadline / After the deadline / Ranked, then reviewed closely / Judges decide and publish | ARB `site/how.html` + README engine notes | Arbiter phases | Phase 1, 3, 4, 5 texts exact or trimmed from how.html (4: "you choose" → "the organizer chooses"); phase 2 from README ("frozen at its deadline commit (later commits are shown, not judged)") |
| "the 0-100 score is computed from the organizer's weights, never by a model" | ARB README | "Scoring" line | Exact |

## Contact

| Original text | Source | Where | Status |
| --- | --- | --- | --- |
| "Email reaches both founders." | ARB contact: "Your message goes straight to both founders." | Contact | Edited |
| "Already using Arbiter? Organizers and judges can also reply to any email Arbiter sends." | ARB `site/contact.html` | Contact | Exact (two lines joined) |

No form: AD's ticket form is switched off (HTTP 503, "Support Tickets Paused"; commit fb0e860) and ARB's form posts to Arbiter's own backend. The parent site has no backend, so it shows the email address only.

## Not used (and why)

| Text | Source | Reason |
| --- | --- | --- |
| Demo numbers: "Occurrences: 14", "4.2 errors/sec", "48 Cart Conversions", "Confidence: 98%", "1.8s", "CI 42/42", "MTTR 2m 14s", "INC-8492", "PR #42" | AD homepage demo panels | Labelled on AD itself as a "Frontend Demonstration"; not measured statistics |
| "TOTAL VISITORS SINCE LAUNCH 004631" | AD footer | Live counter; a statistic |
| "Endless Error Logs… alert fatigue across on-call rotations", "Everything High-Velocity Teams Need", "Enterprise Safety Gates", "Built for resilient engineering teams" | AD homepage/footer | Generic marketing phrasing the brief asks to avoid; the same facts are covered by the plain lines above |
| "In our tests, 200 teams were read, tested and ranked in about 34 minutes" | ARB FAQ, README | A load test with simulated GitHub and models (`scale_demo.py`), not usage data |
| Prices (₹200/₹500 plans, ₹40–₹70 per team) | AD `/pricing`, ARB `/pricing` | Product-specific; linked to each product's pricing instead |
| "more than 90 automated tests" / "378 tests" | AD /about, IA README | The two sources disagree |
| AI model names and per-call costs | ARB README, AD /how-it-works | Internal and likely to change |

## Unresolved / conflicting branding

1. **Name of the push-guard product.** It is publicly "Agent Daemon" (site, README, commit statuses "Agent Daemon / push check", branch prefix `agent-daemon/fix-…`). The repository is `incident-agent` and the new address is `incidentagent.agentdaemon.xyz`. The new site keeps the published name "Agent Daemon" for both the company and the product, as the brief says not to rename it. If the product is to be called "Incident Agent" (or anything else), change `products.daemon.name` in `src/content/site.ts` and the two sentences in `hero.lead` and `site.description`.
2. **Pranav V Rao's title.** "Co-founder & CEO" (Arbiter, 28 Nov) vs "Co-Founder & Systems Architect" (agentdaemon.xyz/about). The newer one is used.
3. **TechGates vs Tech Gates.** Alt text and about page say "TechGates"; the font README says "Tech Gates". "TechGates" is used. Arbiter's footer also says TechGates is "an Agent Daemon company" while its README says Arbiter is "by Agent Daemon".
4. **Subdomains do not resolve yet.** `arbiter.agentdaemon.xyz` and `incidentagent.agentdaemon.xyz` returned "Could not resolve host" on 28 Nov 2026. Every product link on the new site points at them, as specified, so they will 404 at DNS level until both are set up. See DEPLOYMENT.md.
5. **Legal pages.** The parent site collects no data and sets no cookies, so it has no policy of its own; the footer links to each product's policy. AD's terms still name `https://incident-agent-portal.onrender.com` as the service URL.
6. **Auto mode.** `main` and the live site describe optional Auto mode; an older branch has a commit "keep automated fixes review-only" (7 Nov). The site follows `main` and calls Auto mode optional.
