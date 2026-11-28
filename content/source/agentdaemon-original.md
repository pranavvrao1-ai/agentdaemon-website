# Source A — agentdaemon.xyz (original website)

Captured 28 November 2026 from `https://agentdaemon.xyz` (and `https://www.agentdaemon.xyz`, which serves the same page).

## How it was captured

| Step | Result |
| --- | --- |
| `curl https://agentdaemon.xyz` (and every internal link in the nav and footer) | HTTP 200 for `/`, `/about`, `/faq`, `/features`, `/how-it-works`, `/pricing`, `/docs`, `/help`, `/changelog`, `/privacy`, `/terms`, `/login`. **`/contact` returned HTTP 503** but still served a "Support Tickets Paused" page (text below). |
| In-app browser (Chromium) at `https://agentdaemon.xyz` | Repeatedly showed the hosting provider's cold-start screen ("Starting your app… Voroa"). Never reached the page in the browser during this session. |
| Rendering | The fetched HTML was served locally with the real brand assets from the `incident-agent` repository (`assets/daemon-*`) and screenshotted in headless Chrome, so the visual audit is of the real markup and CSS. |
| Claude in Chrome | Not connected in this session. |

Important finding: **agentdaemon.xyz is not currently a company page.** It is the customer site of the push-guard product
(the code in `Samuel777822/incident-agent`), and that product is publicly called **"Agent Daemon"**. There is no separate
"Incident Agent" name anywhere on the public site. See "Conflicts" at the end.

## Page `<head>`

- `<title>`: `Agent Daemon · Agent Daemon`
- meta description: "Agent Daemon catches the bug when you push to GitHub, fixes it and pushes the fix back. Python, JavaScript, TypeScript, Java and HTML."
- Fonts: Cinzel 500/700 and Cinzel Decorative 700 (Google Fonts); self-hosted Gloock (`daemon-gloock.woff`) and Instrument Sans 400/700 (`daemon-sans-*.woff`).
- Imagery: `daemon-crest.webp` (logo crest, 144×144), `daemon-bg.webp` (winged armoured figure, red→violet).

## Navigation (header)

Product ▾ (How it works, Features, Pricing, Documentation, Changelog) · Company ▾ (About Us, Contact Us) ·
Resources ▾ (FAQ, Help Center) · Legal ▾ (Privacy Policy, Terms of Service) · **Sign in with Google**

Brand lockup in the header: crest + `AGENT DAEMON` set in Cinzel caps.

## Homepage — visible text (verbatim, in order)

**Eyebrow:** CATCH IT ON PUSH · FIX IT · PUSH IT BACK

**H1:** Push your code. Your AI engineer fixes what broke before you deploy.

**Lead:** Every push to GitHub is installed, built, tested and started in a sandbox. If something broke, the agent writes a fix,
proves it with the same check, and pushes it back to GitHub. Python, JavaScript, TypeScript, Java and HTML/CSS, even mixed in one
repo. Made for vibe coders and hackathon teams.

Buttons: Get Started · See How It Works — "One-click developer onboarding: Continue with Google · No password required."

Trust line: Checks every push · Isolated sandbox · Every fix proven before it is pushed · 1-Day Free Trial Available

**THE ARCHITECTURE — How Agent Daemon looks after your code**
Connect a GitHub repository once. Every push is tested in a sandbox; when something breaks, an AI engineer reads your code, fixes
the cause and proves it, starting with the low-cost Engineer. Not a code problem? You get simple step-by-step instructions. Press
play, or tap any box.

**Demo panel** ("agent-daemon :: push guard // shop-app (main)") — a scripted illustration of a KeyError in `shop/api/checkout.py`.
It is labelled on the page itself as **"Frontend Demonstration · Zero Fabricated Claims"**. It contains illustrative numbers
(Occurrences: 14, Peak Frequency 4.2 errors/sec, 48 Cart Conversions, Confidence 98%, "Root Cause Hypothesized in 1.8s",
CI 42/42, "Total Autonomous MTTR: 2m 14s"). **These are demo values, not measured product statistics — not reused.**

**THE PROBLEM — Debugging Shouldn't Be Your Second Full-Time Job.**
You built it in a weekend (or with an AI). Then one push breaks the demo an hour before judging, and you have no time to dig through logs.
- Endless Error Logs — Thousands of duplicate tracebacks flood monitoring channels, burying genuine outages under deafening noise and triggering alert fatigue across on-call rotations.
- Time-Consuming Investigations — Engineers spend hours context-switching, manually inspecting git blame, reproducing edge cases locally, and diagnosing dependencies instead of shipping roadmap features.
- Repetitive Debugging & Manual Fixes — High-frequency regressions (missing dict keys, unhandled NoneTypes, schema mismatches) require the same tedious patch, branch, PR, and review overhead every week.

**THE SOLUTION — Meet Agent Daemon: your bug fixer on every push**
Agent Daemon tests every push in a sandbox, catches what broke before you deploy, writes a fix, proves it with the same check and
pushes it back to your repo. Already deployed? It also watches live errors.

THE AGENT DAEMON ADVANTAGE:
- Before you deploy: every push tested automatically
- Any language: Python, JS/TS, Java, HTML/CSS, mixed repos
- Proven fixes: the failing check must pass before we push
- Isolated sandbox: your code runs only in a throw-away container

**ENGINEERED WORKFLOW — How it works** (Four steps from a broken push to a fixed branch.)
1. Connect your repo — Paste the repository and a GitHub token. We add a webhook, nothing else in your code, and test your latest commit straight away.
2. Push as usual — Every push is installed, built, type-checked, tested and started in a sandbox, for each language in the repo. GitHub shows a ✓ or ✗ on the commit.
3. The agent fixes it — An AI engineer reads your whole code, reproduces the problem, fixes it and runs your checks. It starts with the low-cost Engineer and asks before the Lead engineer steps in. Not a code problem? You get simple step-by-step instructions instead. Watch every step live on your dashboard.
4. Fix pushed back — The fix is tested on a branch first: your GitHub tests, plus a real browser at phone and desktop size for anything on the screen. Pull request mode gives you a pull request. Auto mode pushes the proven fix to your branch, merged onto your latest code so nothing of yours is overwritten.

**CORE CAPABILITIES — Everything High-Velocity Teams Need**
Python (Flask, FastAPI, Django), JavaScript and TypeScript (React, Next.js, Node, Vite), Java (Maven, Gradle) and plain HTML/CSS sites.
1. Push guard — Every commit is tested in a sandbox before you deploy, with the result shown right on GitHub.
2. Mixed-language repos — Backend, frontend and static pages in one repo are each found and checked on their own.
3. An engineer, not a guesser — Reads your whole code base, runs your build and tests, opens your live site and checks git history before it changes anything. The low-cost Engineer first; the Lead engineer only when needed, after asking.
4. Fixes pushed to GitHub — Proven fixes tested on a fix branch (tests, plus a real browser for visual changes); in Auto mode pushed to your branch, never over your newer edits.
5. Multiple Automation Modes — Support Report Only, Pull Request, and Auto modes. You decide the degree of autonomy granted to the agent.
6. Developer Control — Pause a project, choose the mode yourself at warning points, or send a bug to human review. Live errors from deployed apps are covered too.

**ENTERPRISE SAFETY GATES — AI-Powered. Developer-Controlled.**
Your code runs only inside a throw-away sandbox, models only ever return text, and nothing reaches your branch until the sandbox and
your GitHub tests pass (in Pull request mode, nothing reaches it without your review).
Strict Boundaries by Design — Agent Daemon was architected from day one so that automated remediation never creates secondary outages or unvetted regressions.
- Developers Retain Total Control: Every proposed change remains fully reviewable on GitHub before merging.
- Graduated Autonomy Modes: Select between Report Only, Pull Request, or Auto mode per repository.
- Proof required: Auto mode pushes only when the check that failed now passes in the sandbox and every GitHub check is green. If it fails, the error goes back to the AI (3 rounds), then a human reviews a pull request.
- Instant Pause & Deletion: Monitoring can be paused instantly. Projects and their stored telemetry can be removed at any time.
- Sandboxed execution: builds and tests run in a fresh container per run: non-root, no secrets, resource limits, and no network while tests run.

Security & Policy Matrix: GitHub Token Encryption — AES-128 Fernet · Ingest Key Authentication — SHA-256 Unique Digest ·
Untrusted Code Execution — Sandbox only · Proof Before Push (tests + real browser) — Mandatory Green Check

**WALKTHROUGH — See Agent Daemon in Action.** (Four stages: Error Detected → Incident Created → Root Cause Identified → Fix
Proposed, again using the illustrative `KeyError: 'price'` demo with "INC-8492", "PR #42", "98%" — illustrative only.)

**Before you connect a repository** — classic personal access token (scopes `repo` and `workflow`), make the repository private.

**Closing CTA:** Stop Chasing Errors. Start Shipping. — Let Agent Daemon handle the investigation while you focus on building your product.
"Instant setup · 1-day free trial · Cancel or pause anytime"

## Footer (verbatim)

Product: How It Works, Features, Security, Pricing, Documentation, Changelog · Company: About Us, Contact Us, contact@agentdaemon.xyz ·
Resources: FAQ, Help Center · Legal: Privacy Policy, Terms of Service · Account: Sign In, Get Started

"TOTAL VISITORS SINCE LAUNCH 004631" · "WEBSITE LAST UPDATED 04-11-2026" (live counter — **not reused**)

Lockup line: **Agent Daemon · Catches the bug when you push, fixes it, and pushes the fix back. Any language your app is written in.**

© 2026 Agent Daemon · By Agent Daemon team of engineers · Built for resilient engineering teams.

## /about — "Meet the Creators · About Us & Co-Founders" (verbatim)

Agent Daemon is created by systems builders and software engineers dedicated to giving developer teams automated, reliable on-call
intelligence without the chaos of 3 AM emergencies.

**Abhay Samuel H — Co-Founder & CTO.** Abhay is a Computer Science Engineering student at BMSCE, Bangalore, and the technical co-founder of
Agent Daemon. He built the core of the product: the monitoring client that reports errors from a customer's app, the incident pipeline,
the automated fix pull requests, and the customer and admin portal. He also owns testing and quality, with more than 90 automated tests
covering the flows end to end. His mission with Agent Daemon is to give small teams without a dedicated on-call engineer an AI one that
spots problems, finds the cause, and proposes a fix for a human to review.
Links: GitHub (github.com/Samuel777822), Repository (github.com/Samuel777822/incident-agent), Email.

**Pranav V Rao — Co-Founder & Systems Architect.** Pranav is an AI & ML Engineering student and the co-founder of Agent Daemon. He plays a
key role in designing the system architecture and building the backend infrastructure that powers the platform. His contributions include
backend development, architecting the system with Codex, developing the uptime monitoring setup, building and integrating the autonomous
worker agent, and establishing deployment and automation workflows using Render. He also works on backend integrations, system reliability,
and connecting the different components that make Agent Daemon function as a unified platform. His mission with Agent Daemon is to build
reliable, AI-powered incident response infrastructure that helps smaller development teams monitor applications, investigate failures, and
resolve issues more efficiently. Beyond technology, he is a defence enthusiast with a keen interest in military technology and its
real-world applications.
Links: GitHub (github.com/pranavvrao1-ai), LinkedIn (linkedin.com/in/pranav-v-rao-061040393), Repository, Email.

**Our Mission.** Agent Daemon was conceived to eliminate the stress of production emergencies for fast-moving engineering teams. By combining
continuous telemetry analysis, intelligent diagnosis, and automated pull requests, we make reliable 24/7 on-call engineering accessible to everyone.

## /contact (HTTP 503) — verbatim

Security Maintenance · **Support Tickets Paused** · Our team is performing scheduled maintenance on the support ticketing system.
We'll be right back — Support ticket submissions are temporarily unavailable due to scheduled security maintenance…
Need urgent assistance? If you have an active production incident, you can reach the Agent Daemon team of engineers directly via email:
**contact@agentdaemon.xyz**

(The repository's latest commit, fb0e860 on 24 Nov 2026, is "Emergency Security Patch: Shut down public ticket creation…". So there is
currently **no working form backend** to reuse on the parent site.)

## /features (verbatim headline and items)

"What Agent Daemon does" — **Push your code. The agent catches what broke, fixes it, and pushes the fix back.**
Built for vibe coders, students and hackathon teams who have no time to debug. Works with Python, JavaScript, TypeScript, Java and plain
HTML/CSS sites, including repos that mix them.

- Push guard (catches bugs before you deploy) — Every push to your branch is installed, built, type-checked, tested and started in a throw-away sandbox within minutes. Green means safe to deploy; red means the agent is already fixing it. You see the result as a status dot on the commit in GitHub.
- Every language in the repo — A Python API in backend/, a React or Next.js app in frontend/ and a static landing page at the root? Each one is found and checked on its own, and a fix may touch whichever part is broken.
- Fix pushed back to GitHub — The fix goes to a test branch agent-daemon/fix-… first. Your GitHub tests run there and, for anything on the screen, a real Chrome checks it at phone and desktop size. In Auto mode a proven fix then goes to your branch by itself; when the agent is not sure, you get a pull request and the reason. Your own newer edits are never overwritten.
- Live error watch (classic) — Already deployed? Keep the classic mode on as well: a tiny client reports crashes from the running app, and the same fix pipeline takes over.
- An AI engineer, cheapest first — The low-cost Engineer reads your whole code, reproduces the problem and fixes it. Only when it cannot finish, on Pro and after asking you, does the Lead engineer guide it, starting from what it found.
- It checks with real eyes — A fix that changes the screen is opened in a real Chrome at phone and desktop size before it goes live. Show the agent your own screenshot, or just speak: and if a fix did not work, press Still broken.
- Safe by design — Your code only runs inside an isolated container with no secrets and no network during tests. Models only return text; our code applies the patch. Tests, CI files, build configs and secrets can never be edited by a model. Tokens are encrypted at rest.

CTA: Ready to stop debugging at 3 AM? Connect a repository in about a minute. Your first push check starts right away.

## /how-it-works (verbatim excerpt)

**Push your code. The agent catches what broke, fixes it, and pushes the fix back.**
Connect once. Then two ways in, one fix engine: the Push guard tests every push (and scans your code once right away), and the Live error
watch (a small monitor inside your app) reports errors and checks in every 30 seconds.
Interactive diagram with three lanes: 1 · Connect (once) · 2 · Watch (always on) · 3 · Fix (when something breaks).
Languages strip: Python · JavaScript · TypeScript · React · Next.js · Node · Java · Maven · Gradle · HTML · CSS · mixed repos.
"How the agent fixes a problem": The Engineer goes first → Is it a code problem? → Fix and prove → The Lead engineer only if needed → Sure or not sure.
"An AI engineer works on a copy of your code the way a developer would: it reads everything, reproduces the problem, fixes the cause and runs
your checks."

## /pricing (summary; prices are product-specific and stay on the product site)

"Simple, honest plans — An AI engineer on call for your app, from ₹200 a month." 1-day free trial (₹0), Basic ₹200 / 30 days, Pro ₹500 / 30 days,
add-ons, UPI payment. Also: "Custom jobs by the founders" (an app built for you, ₹2,000 then ₹600 a month; fixes from ₹200).
"You are paying for the engineer's time, not a guaranteed fix: no automated system fixes every bug."

## /changelog (titles)

v6 — Engineer and Lead engineer (Latest release · Nov 2026) · v5 — An engineer that shows its work (Nov 2026) ·
v2.0 — Push guard: catch it before you deploy (Nov 2026) · v1.3 — Help Centre & Troubleshooting Knowledge Base (Nov 2026) ·
v1.2 — Direct Support & Incident Alerts (Oct 2026)

## /privacy and /terms

Both are written for the push-guard product (Google OAuth, GitHub PAT, telemetry, AI providers: Anthropic Claude via OpenRouter, Groq for the
help chat). /terms names the service URL as `https://incident-agent-portal.onrender.com`. They are **product** policies, not company-site
policies; the parent site links to them rather than copying them.

## /help (excerpt)

"Agent Daemon Help Centre" with a demo video description: "Watch how Agent Daemon monitors a live Python app (Coffee Shop API), catches a
real-world checkout bug deployed to Render, diagnoses the root cause, generates a verified fix PR, and auto-merges it…" (links to YouTube).

## Visual identity (observed in the rendered page and `theme.py`, "Agent Daemon look, version 5")

- "the mystic palette: obsidian background, crimson to violet light, a thin gold line for ornament."
- Tokens: `--bg #07050b`, `--panel #120a1b`, `--ink #f4eefb`, `--soft #cfc4de`, `--muted #a79bb9`, `--edge #372440`, `--gold #c9a15a`,
  `--crimson #e11d2a`, `--violet #9a4dff`, gradient `#d1121f → #a3162b → #5b1fa8`, links `#ff7d6e`.
- "Cinzel only for page and section titles, the readable sans for card titles and all running text."
- Gold hairline dividers (`linear-gradient(90deg, transparent, #c9a15a55, transparent)`).
- An older blue palette (`--bg #0b1020`, `--blue #75a7ff`, `--green #55d6a1`) is still in the base CSS underneath the v5 theme.

## Conflicts and uncertainties

1. **Product vs company name.** The public product at agentdaemon.xyz is named "Agent Daemon". The repository is `incident-agent`,
   and the planned subdomain is `incidentagent.agentdaemon.xyz`. Arbiter calls Agent Daemon the parent ("part of Agent Daemon",
   "an Agent Daemon company").
2. **Founder titles differ.** agentdaemon.xyz/about: Pranav "Co-Founder & Systems Architect", Abhay "Co-Founder & CTO". Arbiter's
   about page (dated 28 Nov in code): Pranav "Co-founder & CEO", Abhay "Co-founder & CTO".
3. Footer says "By Agent Daemon team of engineers"; /about calls them "the Creators" and "Co-Founders".
4. Test count: /about says "more than 90 automated tests"; the repository README says "378 tests" (and the code now has ~640 test functions). Not used on the parent site.
