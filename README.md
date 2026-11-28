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
npm run check-links   # after a build
```

Node 20 or newer. Stack: Next.js (static export), React, TypeScript, hand-written CSS, Lucide icons. No backend.

## Where things are

| Path | What |
| --- | --- |
| `src/content/site.ts` | **All copy**, each block marked with its source |
| `src/components/` | Header, Reveal, DemoVideo, YouTubeDemo (client); Hero, Products, Demos, Principles, Contact, Footer, Picture |
| `src/app/about/` | The About page, copied from agentdaemon.xyz/about |
| `public/media/` | Arbiter demo video (WebM) and its poster |
| `src/styles/tokens.css` | Colours, type, spacing |
| `src/styles/globals.css` | Layout and components |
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
