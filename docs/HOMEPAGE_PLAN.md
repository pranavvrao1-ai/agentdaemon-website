> **Superseded (4 Dec 2026).** The homepage is now a sequence of chapters over a 3D field; see `docs/DESIGN.md`.
> The plan below describes the November 2026 layout and is kept for reference.

# Homepage plan (redesign, November 2026)

> Update: founders moved to their own page, `/about` (copied from agentdaemon.xyz/about). In their place the homepage
> has a **Demos** section after Products: the Arbiter one-minute recording (plays muted while on screen), four real
> Arbiter screens in a sideways-scrolling row, and the Agent Daemon walkthrough video (YouTube, loaded on click).
> Nav: Products · Demos · About (page) · Contact.

One idea per section, readable in 15–20 seconds. Anchors: `#top`, `#products` (`#agent-daemon`, `#arbiter`), `#about`, `#contact`.

```
┌──────────────────────────────────────────────────────────────────────────────┐
│ (crest) AGENT DAEMON                 Products  About  Contact  (Explore products)│ sticky; gains a blurred
├──────────────────────────────────────────────────────────────────────────────┤ background after scrolling
│                       Intelligence that works.                                │ one faint warm light
│                       Systems that deliver.        (muted)                    │ behind the headline
│        We build tools that help developers and event organisers do more.      │
│               [Explore our products]   (Meet the team)                        │
│ ┌───────────────────────────────┐ ┌───────────────────────────────┐           │
│ │• Agent Daemon              ↘  │ │• Arbiter                   ↘  │  ← first viewport
│ │Find. Fix. Verify.             │ │Every project. Properly judged.│    shows both
│ │ ┌ architecture screenshot ──┐ │ │ ┌ judging room screenshot ──┐ │    products
├──────────────────────────────────────────────────────────────────────────────┤
│ • Agent Daemon                      ┌──────────────────────────────────────┐ │
│ Find. Fix. Verify.   (serif, large) │  architecture screenshot (framed,    │ │ crimson
│ one-sentence description            │  crimson edge light)                 │ │
│ [Explore Agent Daemon ↗] host       └──────────────────────────────────────┘ │
│ ┌──────────────────────────────────────┐   • Arbiter                          │
│ │  judging-room screenshot (framed,    │   Every project. Properly judged.    │ wine + gold
│ │  gold edge light)                    │   one-sentence description           │
│ └──────────────────────────────────────┘   [Explore Arbiter ↗] host           │
├──────────────────────────────────────────────────────────────────────────────┤
│ — How we think                                                                │
│ Technology should make better decisions possible.                             │
│ 01 Automation        │ 02 Evidence           │ 03 Human control               │
├──────────────────────────────────────────────────────────────────────────────┤
│ — About                                       ┌ (photo) Pranav V Rao  ───────┐│
│ Built by people who like solving              │ Co-founder & CEO  GitHub ↗ … ││
│ difficult problems.                           └──────────────────────────────┘│
│ We are a Bengaluru-based team…                ┌ (photo) Abhay Samuel H ──────┐│
├──────────────────────────────────────────────────────────────────────────────┤
│                         Have something in mind?                               │
│                         We'd like to hear from you.                           │
│                      ( contact@agentdaemon.xyz ↗ )                            │
├──────────────────────────────────────────────────────────────────────────────┤
│ AGENT DAEMON / Bengaluru, India │ Products │ Company │ Legal: Privacy · Terms  │
│ © 2026 Agent Daemon                                                           │
└──────────────────────────────────────────────────────────────────────────────┘
```

Mobile (< 768 px): the nav collapses to a menu button; the menu lists Products, About and Contact, plus an
"Explore products" button, and closes with Escape. Everything stacks into one column; the tiles sit under the hero buttons.

Motion: sections fade and rise 18 px the first time they enter the viewport; screenshots zoom 1.5–3 % on hover;
smooth scrolling for anchor links. With `prefers-reduced-motion: reduce`, nothing moves and everything is visible at once.
Without JavaScript, everything is visible (the hidden start state only applies when the `js` class is set).
