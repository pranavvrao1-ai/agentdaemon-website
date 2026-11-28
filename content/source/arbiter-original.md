# Source B — Arbiter

- Repository: `https://github.com/Samuel777822/arbiter` (private), branch `main`, commit `ce1be2d` (28 Nov 2026,
  "Balanced judge scores, emails on publish and on announcements, a real certificate, and a leaderboard in gold, silver and bronze.").
  Cloned read-only into a scratch folder; nothing was changed or pushed.
- Live site: `https://arbiter-3jz4.onrender.com/` — HTTP 200, rendered and screenshotted on 28 Nov 2026.
- Planned domain `https://arbiter.agentdaemon.xyz` (set in `render.yaml` as `ARBITER_BASE_URL`) — **does not resolve in DNS yet**
  (`curl: Could not resolve host`, 28 Nov 2026).

## `<head>` (arbiter/templates/base.html)

- Title on the live site: `Arbiter · every hackathon project read, tested and explained`
- meta description: "Arbiter reads every hackathon submission, tests every app and gives judges a calm, clear report on each team."

## README.md (opening, verbatim)

> An AI judging assistant for hackathons, by Agent Daemon (**arbiter.agentdaemon.xyz**). Arbiter watches every team's work during the event,
> freezes each team's code at the deadline, builds, tests and opens every app, and gives judges a calm, simple report on each team: what it
> is, whether it works (with evidence), how it is built, what to ask. It recommends a shortlist; **the judges decide**.

README technical facts used on the parent site (Technology section), verified in code (`arbiter/engine.py`, `worker.py`, `prompts.py`):
- live: every 30 minutes each team's new commits are read;
- each deadline: every team's code is frozen at its deadline commit (later commits are shown, not judged);
- after the last deadline: facts (commits, who built what, code written before the start, stack, AI services really used, committed keys),
  a build/test/screenshot check on GitHub Actions, a model reads the screenshots, every team gets a report, every team is ranked, then the
  organizer's top N get a deep review;
- "the 0-100 score is computed from the organizer's weights, never by a model"; "team content is data, never instructions; every verdict needs evidence".

## templates/landing.html (verbatim)

Eyebrow: For hackathon organizers and judges

**H1: Every project, read. Every app, tested.**

Arbiter reads each team's code, opens the app they built on a computer and a phone, and gives your judges a short, plain report on every
team: a ranked shortlist, the reasons, and the questions worth asking.

**The problem — Two hundred teams. Five judges. One afternoon.**
- Nobody can read it all — Judges get a few minutes a team. The best code often hides behind a weak demo, and a polished slide can hide an app that doesn't run.
- Apps break on the day — Links are dead, sites don't load on a phone, the "AI" is a hard-coded answer. Judges find out too late, or never.
- Fairness is hard to show — Participants ask why they lost. Without notes on every team, organizers can't answer.

**How it works — From the last commit to a calm judging room.** Arbiter does the reading and the checking. Your judges make every decision.
1. Teams join and submit — Participants sign in with Google, join with your code, and add their GitHub repository and live link. Arbiter watches their commits during the event.
2. Arbiter reads and tests every team — At the deadline it reads the code, builds and runs the app, and opens the live site on a computer and a phone, with screenshots.
3. Every team is ranked, with reasons — Each team gets a score on your own criteria, with the reason for every point. The strongest teams get a deeper review and questions to ask.
4. Judges decide — Judges open their room, read a five-minute brief on each team, move any team up or down, and score. Results go out when you publish them.

**Who it's for — One place, three kinds of people.** Organizers (sign up) · Judges (no sign-up) · Participants (join code).

**Fair by design — Arbiter recommends. People decide.**
- Your criteria, your weights — Scores use the criteria you set. The 0–100 total is worked out from your weights, never invented by a model.
- Evidence for every claim — Every point in a report points at what it saw: a file, a commit, a screenshot, a check that passed or failed.
- Judges have the last word — Any judge or organizer can move any team. Each move is saved with who and when, and the final order is the people's.

Closing: Running a hackathon soon? Free for organizers: each team pays a small fee when it joins.

## templates/site/about.html (verbatim)

Eyebrow: About us · TechGates lockup (`art/techgates-lockup.svg`)

**Built by students who sat on both sides**

We've built projects at hackathons and watched judges try to read a hundred of them in an afternoon. Arbiter is made by [TechGates
wordmark], part of [Agent Daemon → https://agentdaemon.xyz], so that every team is read properly and every result can be explained.

- **Why we built it** — Judging is the part of a hackathon students care most about and organizers have least time for. We wanted every team to get a real look.
- **What we believe** — AI should do the reading and checking, and show its evidence. People should make the decisions, and be able to change any of them.
- **Where we are** — Bengaluru, India. Write to us at contact@agentdaemon.xyz.

Founders (from `arbiter/views/site.py`, comment: "28 Nov: as on TechGates' GateHub About page"):
- **Pranav V Rao — Co-founder & CEO.** "Pranav designs Arbiter's system architecture and the backend that powers it: the AI workers, the
  infrastructure and deployment, and connecting every part so it runs as one reliable system, from the first commit a team pushes to the
  judges' final decision." Links: GitHub, LinkedIn.
- **Abhay Samuel H — Co-founder & CTO.** Computer Science engineering student at BMS College of Engineering, Bengaluru. "Abhay builds the core
  of Arbiter and owns its testing and quality: every flow is covered by automated tests that run end to end before anything reaches you."
  Link: GitHub.
(Personal lines on that page — hobbies, faith — are not reused on the company site.)

## templates/site/how.html (verbatim headings)

**From a join code to published results** — What happens, who does it, and when. Arbiter does the reading and checking; people make every decision.
Before the hackathon: The organizer registers · Set up the hackathon · Get a price, then open it.
During the hackathon: Teams join and submit · Arbiter watches the work ("Every 30 minutes it notes new commits…") · Deadlines close on time.
After the deadline: Read, build, open · A report on every team ("Technical words are explained in plain English.") · Ranked, then reviewed closely · Judges decide and publish.

## templates/site/faq.html (selected, verbatim)

- Does the AI decide who wins? — No. Arbiter recommends an order and explains it. Judges and organizers can move any team, every move is recorded, and the published results are the people's decision.
- What does Arbiter look at? — The team's GitHub repository (code, commits and when they were made), the app itself built and run on a clean computer, the live site on a computer and a phone, and what the team wrote in their submission.
- Is it fair to teams whose app didn't run? — A failed check is reported as a fact with the reason (for example, a missing file), not as a verdict.
- How many teams can it handle? — Hundreds. In our tests, 200 teams were read, tested and ranked in about 34 minutes after the deadline.
  *(This is a load test with simulated GitHub and models — `scale_demo.py` — not a customer statistic. Not used on the parent site.)*

## templates/site/pricing.html (summary)

Free for organizers. A small fee per team (₹40–₹70 once, per team). Stays on the Arbiter site.

## templates/site/contact.html

"Talk to the founders" — form posts to Arbiter's own backend (`/contact`) and emails both founders; email: contact@agentdaemon.xyz.
The parent site does **not** reuse this form (it belongs to Arbiter's backend).

## Header, nav, footer (`_site_header.html`, `_site_nav.html`, `_footer.html`)

- Header comment: "The public top bar, like Agent Daemon's: logo, Product and Company menus, then sign in / your account."
- Brand: Arbiter wordmark + "by TechGates".
- Nav: Product ▾ (How it works — From submission to a ranked, explained shortlist; Watch the demo — One minute, start to finish; Pricing — Per team, quoted before you pay; Questions — Fairness, privacy, AI, judges) · Company ▾ (About us — The founders and why we built Arbiter; Contact — Questions, partnerships, press).
- Footer blurb: **"Every hackathon project read, tested and explained, so judges can spend their time on the teams."**
- Footer: **"A [TechGates] project · part of Agent Daemon"** (the TechGates name is an inline SVG wordmark).
- Footer legal line: **"© 2026 [TechGates], an Agent Daemon company · Made in Bengaluru · Arbiter recommends; people decide."**

## Visual identity

Paper and wine: `--paper #F4EAE2`, `--ink #1E1917`, `--wine #6E2B2E`, `--gold #C9A043`, `--brass #A8823F`; "Arbiter Display" (Reggae One, OFL)
and "TechGates Display" (GateHub Display, "custom Roman-inscription capitals drawn by Tech Gates"). Imagery: a marble-relief winged
figure with a sword over waves (`arbiter-relief.webp`), `emblem.webp`, `seal.webp`.

## Genuine product imagery available

- `static/demo/poster.webp` (1280×720) — a frame of the real judging room from Arbiter's demo video, running on a labelled test event
  ("Arbiter test hackathon", "Judge One", two teams). Used on the parent site with that context in the caption.
- `static/demo/arbiter-demo.webm` — the one-minute demo (2.4 MB). Linked from the parent site to Arbiter's own `/demo` page, not re-hosted.
- Live landing page screenshot (headless Chrome, 1440×900) kept in `docs/screenshots/reference/`.

## Conflicts

- Brand spelled **"TechGates"** (alt text, about page, cards) and **"Tech Gates"** (wordmark rendering, fonts README). Parent site uses "TechGates" as in the alt text.
- "TechGates … an Agent Daemon company" vs. "Arbiter, by Agent Daemon" (README). Both say Arbiter belongs to Agent Daemon; the parent site says "A TechGates project · part of Agent Daemon".
