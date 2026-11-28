# Brand audit and design system

> **Redesign, 28 Nov 2026.** The site moved from an editorial, text-led layout to a minimal product-led one:
> sans-serif headlines (Instrument Sans 600, tight tracking), Gloock only for the two product taglines, Cinzel only for
> the wordmark, pill buttons, framed screenshots with a thin accent light (crimson for Agent Daemon, gold for Arbiter),
> one faint warm light behind the hero, and fade-in on scroll. Arbiter is now shown on the dark ground with wine and
> gold accents rather than on paper. Tokens are in `src/styles/tokens.css`; the audit below still explains where the
> colours come from.

## 1. What exists today

| | agentdaemon.xyz (the push-guard product) | Arbiter |
| --- | --- | --- |
| Mark | `daemon-crest.webp`: a round crest, armoured figure in red→violet light | Winged emblem + "ARBITER by TECH GATES" wordmark |
| Ground | Obsidian `#07050b`, panels `#120a1b` | Paper `#F4EAE2` |
| Accent | Crimson `#e11d2a` → violet `#9a4dff` gradient; links `#ff7d6e` | Wine `#6E2B2E` |
| Ornament | "a thin gold line" `#c9a15a` | Gold `#C9A043`, brass `#A8823F` |
| Display type | Cinzel (Roman capitals), Gloock | Arbiter Display (Reggae One), TechGates Display (Roman capitals) |
| Text type | Instrument Sans | Inter-like sans |
| Imagery | Full-bleed winged armoured figure (dark) | Marble-relief winged figure with sword over waves (light) |
| Voice | Plain, second person, short sentences ("Push your code.") with a few generic SaaS headings ("Everything High-Velocity Teams Need") | Plain, calm, explanatory ("Arbiter recommends. People decide.") |

The two products already share a lot without having been designed together: **a winged guardian motif, Roman capitals,
a gold hairline, a dark-red accent, and the same plain voice.** One is night, the other is day.

## 2. Direction for the parent site

**Keep:** the crest as the company mark, `AGENT DAEMON` in Cinzel capitals (exactly as in the current header), obsidian
ground, the thin gold line, Gloock + Instrument Sans, and the plain voice.

**Drop:** the red→violet gradient glow, the full-bleed fantasy illustrations, glass panels, pill badges, emoji icons,
fake-terminal demo panels and visitor counter. They belong to the product site's sales page, and the brief asks for none of them.

**Add:** an editorial structure — a 3 / 9 column grid with small-capital section labels on the left, real product images
in plain frames with captions, and gold hairlines doing the work that glows and cards did before.

**Each product appears in its own colours.** The company frame is obsidian and gold. The Agent Daemon plate keeps the
obsidian ground with a crimson edge. The Arbiter plate turns to Arbiter's paper and wine. A visitor sees two different
products made by the same people, and both product sites will feel familiar after the click.

### Why not the blue palette in the brief

The brief offered `#071525 / #2585ED / #4ACBFF` "as a starting point, if a more consistent palette is required". The
existing identity is consistent already (obsidian, crimson, gold), and Arbiter's wine and gold sit next to it naturally,
whereas blue would match neither product. The blue values are kept below as an alternative; swapping them in is a change
to `src/styles/tokens.css` only.

## 3. Tokens (`src/styles/tokens.css`)

| Token | Value | Use | Contrast (WCAG, computed) |
| --- | --- | --- | --- |
| `--bg` | `#0a080d` | page ground | — |
| `--bg-raised` | `#110d15` | Agent Daemon plate | — |
| `--bg-sunk` | `#07060a` | Technology section | — |
| `--text` | `#f3eef6` | headings, primary text | 17.4 : 1 |
| `--text-2` | `#c3b9cc` | body text | 10.6 : 1 |
| `--text-3` | `#958aa2` | captions, secondary | 6.1 : 1 (5.9 on `--bg-raised`) |
| `--gold` | `#c9a15a` | labels, hairlines, focus ring | 8.3 : 1 |
| `--crimson` | `#d9252f` | Agent Daemon edge + button fill (white text 4.9 : 1) | decorative |
| `--crimson-text` | `#ff7d6e` | Agent Daemon small text | 8.0 : 1 |
| `--paper` / `--ink` | `#f4eae2` / `#1e1917` | Arbiter plate | 14.7 : 1 |
| `--ink-2` / `--ink-3` | `#4a3f3a` / `#6b5d55` | Arbiter body / captions | 8.6 : 1 / 5.3 : 1 |
| `--wine` | `#6e2b2e` | Arbiter accent, button fill (white text 10.3 : 1) | 8.6 : 1 on paper |
| `--line` / `--line-strong` | gold at 16 % / 34 % | hairlines | — |

Alternative (from the brief, not used): `--bg #071525`, `--bg-raised #10243A`, accent `#2585ED`, `#4ACBFF`, text `#F4F8FF`, `#A9BCD3`.

## 4. Type

| Role | Face | Size | Notes |
| --- | --- | --- | --- |
| Wordmark, section labels, product names | Cinzel 600, capitals, tracking .16–.2em | 12–16 px | Only small sizes; never for sentences |
| Headings, statements, pull quotes | Gloock 400 | `--step-2`…`--step-4` (22–60 px, fluid) | `text-wrap: balance`, tight leading |
| Body, UI | Instrument Sans 400/600 | 14–19 px, line-height 1.6–1.65 | |
| Technical lists (stations, hosts, modes) | system monospace | 12–13 px | Used only where the text is literally technical |

Fonts are loaded with `next/font/google`, which downloads them at build time and serves them from the site itself
(no request to Google from visitors) with metric-matched fallbacks, so text does not jump when the font arrives.
All three are under the SIL Open Font License.

## 5. Layout and components

- Container 76 rem (1216 px) + fluid gutter (16 → 40 px). Sections are separated by a single gold hairline.
- **Section head:** label in the 3-column rail, heading in the 9-column body. Repeated in every section so the page has one rhythm.
- **Product index** (hero): numbered list, name, one line, host in monospace. Replaces a hero illustration.
- **Product plate:** one per product, in the product's own colours, text + real image + caption. The Agent Daemon plate
  puts text first, the Arbiter plate image first, so the two do not read as a repeated card.
- **Station track** (Technology): the real order of steps in each pipeline, drawn as small diamonds on a hairline. It
  is a diagram only because the sequence matters (webhook → sandbox → check → status).
- **Diptych** (About): two verbatim quotes side by side, split by a gold rule — the builder and the judge.
- Buttons: one per plate, filled in the product colour, square-ish (4 px radius). Everything else is a text link.
- Icons: Lucide, only three (chevron, menu/close, arrow-up-right for links that leave the site).

## 6. Motion

Only state changes move: the Products menu fades in 140 ms, the chevron turns, link colours ease. Smooth scrolling and
all transitions are switched off under `prefers-reduced-motion: reduce`. Nothing animates on scroll.

## 7. Voice rules for future copy

- Use the products' own sentences first (see CONTENT_SOURCE_MAP.md). Short, second person, concrete.
- No numbers that are not measured and sourced. No "revolutionising", "next-generation", "AI-powered" as a headline.
- Say what is checked and who decides.
