# Homepage plan (wireframe → copy)

One page, five anchors (`#top`, `#products`, `#about`, `#technology`, `#contact`). Labels in [brackets] are the source keys from
CONTENT_SOURCE_MAP.md.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ (crest) AGENT DAEMON            Home  Products▾  About  Technology  Contact  │  sticky, 64px, gold hairline
│                                  └ 01 Agent Daemon  [AD footer lockup]       │
│                                    02 Arbiter       [ARB footer blurb]       │
├──────────────────────────────────────────────────────────────────────────────┤
│ AGENT DAEMON · BENGALURU, INDIA                                    │         │
│ AI should do the reading and checking,         [ARB about,         │PRODUCTS │
│ and show its evidence.                          "What we believe"] │01 Agent │
│ People should make the decisions, and be able                      │  Daemon │
│ to change any of them.                          (muted)            │  line   │
│ We make two products. …                         [new connective]   │  host   │
│                                                                    │02 Arbiter│
├──────────── 3 col ───────┬──────────────────── 9 col ───────────────────────────┤
│ PRODUCTS                 │ Two products, each with its own job.  [new]      │
│ ┃01 AGENT DAEMON  For vibe coders…                 ┌──────────────────────┐ │
│ ┃Push your code. Agent Daemon catches…  [IA README]│ architecture map     │ │  obsidian plate,
│ ┃Every push to GitHub is installed…     [AD lead]  │ (real, /how-it-works)│ │  crimson edge
│ ┃Already deployed? …                               └──────────────────────┘ │
│ ┃Report Only / Pull Request / Auto      [AD]       01 Connect  02 Push      │
│ ┃[Visit Agent Daemon ↗] How it works  Pricing      03 Fixes    04 Pushed    │
│ ┌──────────────────────┐  02 ARBITER  For hackathon organizers and judges    │  paper plate,
│ │ judging room (real,  │  A TechGates project · part of Agent Daemon         │  wine accent
│ │ demo poster)         │  Every project, read. Every app, tested. [ARB H1]   │
│ └──────────────────────┘  Arbiter reads each team's code…        [ARB lead]  │
│  Arbiter recommends. People decide.                    [ARB]                  │
│  Your criteria… │ Evidence for every claim │ Judges have the last word        │
├──────────────────────────┬───────────────────────────────────────────────────┤
│ ABOUT                    │ Built by students who sat on both sides.  [ARB]   │
│                          │ We've built projects at hackathons…       [ARB]   │
│                          │ Agent Daemon is created by systems builders… [AD] │
│ AGENT DAEMON — the team that built it ┃ ARBITER — the judges reading it        │
│ "You built it in a weekend…"   [AD]   ┃ "Judging is the part…"        [ARB]    │
│ (photo) Pranav V Rao  CO-FOUNDER & CEO   (photo) Abhay Samuel H  CO-FOUNDER & CTO│
├──────────────────────────┬───────────────────────────────────────────────────┤
│ TECHNOLOGY               │ How the two products work.  [new]                 │
│                          │ Models only return text… [AD]; Team content… [ARB]│
│ Agent Daemon — Two entry points and one fix engine.          [IA ARCHITECTURE]│
│ Push guard        │ webhook → sandbox  ◇Install ◇Build ◇Tests ◇Start-up → status│
│ Live error watch  │ monitor, 30 s      ◇Crashes ◇Rejections ◇Console ◇API     │
│ Fix engine        │ patch as text      ◇Patch ◇Policy ◇Same check ◇Branch+PR  │
│ LANGUAGES         │ Python · JS & TS · Java · HTML/CSS/JS · mixed; sandbox line│
│ Arbiter — From a join code to published results.             [ARB how.html]   │
│ 1 During the hackathon … 5 Judges decide and publish                          │
│ SCORING  The 0–100 score is computed from the organizer's weights…  [ARB]     │
├──────────────────────────┬───────────────────────────────────────────────────┤
│ CONTACT                  │ contact@agentdaemon.xyz   (large, mailto)         │
│                          │ Email reaches both founders. Bengaluru, India.    │
├──────────────────────────────────────────────────────────────────────────────┤
│ (crest) AGENT DAEMON  │ PRODUCTS      │ COMPANY        │ LEGAL               │
│ short description     │ Agent Daemon  │ About … email  │ product policies    │
│ © 2026 Agent Daemon · Bengaluru, India      Arbiter: A TechGates project · …  │
└──────────────────────────────────────────────────────────────────────────────┘
```

Mobile (< 832 px): header collapses to crest + "Menu"; the menu panel lists the five anchors in Gloock and the two
products with their one-liners. All grids stack to one column; the product index follows the hero text; plates put
text first, then image, then steps.
