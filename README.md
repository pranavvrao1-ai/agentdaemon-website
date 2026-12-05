# agentdaemon.xyz

The company website of Agent Daemon: a static homepage (plus an About page) that introduces the two products,
[Agent Daemon](https://incidentagent.agentdaemon.xyz) (push guard and fix engine) and
[Arbiter](https://arbiter.agentdaemon.xyz) (hackathon judging), in a few lines and large product screenshots.

This repository is only the parent site. It does not contain or change either product.

## Run it

```bash
npm ci
npm run dev           # http://localhost:3000
npm run build         # static export to ./out
npm test              # unit, field and GATE HUB contract tests
npm run check-links   # after a build
```

Node 20 or newer. Stack: Next.js (static export), React, TypeScript, hand-written CSS, Lucide icons. No backend.

## Where things are

| Path | What |
| --- | --- |
| `src/content/site.ts` | **All copy**, each block marked with its source |
| `src/components/` | Header, StepFlow, EcosystemSection, ChapterRail, RevealObserver, YouTubeDemo (client); Hero, Products, Demos, Principles, Contact, Footer, Picture |
| `NEXT_PUBLIC_STRATSCOPE_URL`, `NEXT_PUBLIC_STRATSCOPE_ENABLED` | StratScope's address and on/off switch (build time) |
| `src/components/field/` | The 3D field behind the public pages — see `docs/DESIGN.md` |
| `src/app/about/` | The About page, copied from agentdaemon.xyz/about |
| `public/media/` | Arbiter demo video (WebM) and its poster |
| `src/styles/tokens.css` | Colours, type, spacing |
| `src/styles/globals.css` | Shared base rules (also seen by /admin) |
| `src/styles/site.css` | Public visual system, scoped under `.ad-site` |
| `src/app/` | Page, metadata, `robots.txt`, `sitemap.xml`, 404 |
| `public/images/` | Pre-optimised product images (AVIF + WebP, two sizes), portraits, crest |
| `content/source/` | Raw copy extracted from agentdaemon.xyz, Arbiter and the incident-agent repo |
| `CONTENT_SOURCE_MAP.md` | Every line on the site → its source, and whether it was edited |
| `docs/BRAND.md` | Brand audit and design system |
| `docs/HOMEPAGE_PLAN.md` | Wireframe with copy placement |
| `docs/screenshots/` | Desktop, tablet, mobile; product references |
| `DEPLOYMENT.md` | How to launch without breaking the product currently on the apex |
| `vercel.json`, `public/_redirects` | Redirects from old product paths, security headers |

## Changing copy

Edit `src/content/site.ts` and add a row to `CONTENT_SOURCE_MAP.md`. Keep each section to one idea: one headline, one or two sentences. Do not add numbers, customers, quotes or claims
that are not in one of the sources.
