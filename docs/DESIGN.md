# The AgentDaemon field — design and architecture (December 2026)

## Direction

One continuous 3D field sits behind the whole homepage and reshapes itself for each chapter. It is a single
point cloud drawn in one WebGL draw call; a custom shader blends five shapes, so moving through the page feels like
travelling through one world rather than jumping between separate scenes.

| Chapter | Shape | What it says |
| --- | --- | --- |
| 00 Hero — AgentDaemon | a golden ring standing over a contour landscape | the parent platform: an opening onto open ground |
| 01 Ecosystem | the parent ring with three product clusters around it, joined by spokes | one parent, three products; hovering a product lights its cluster |
| 02 Incident Agent | a commit graph: a fault on main sends a fix branch through three sandbox checks and back | push check → live error → fix → verify → pull request; each step lights its part |
| 03 Arbiter | a grid of project blocks swept by an evaluation scan | ingest → execute → evaluate → verdict; block sizes are decorative, not scores |
| 05 StratScope | a wireframe globe with routes at four altitudes (sea, air, land, missile) and two orbital rings | its four domains; choosing a domain lights its layer; the routes are seeded at random, not real places |
| 04 GATE HUB | every real GATE CSE past question as one point: slice = subject and topic, distance = year (1987 inside, 2026 outside), height = difficulty | built from GATE HUB's own `data/index.json` (3,692 questions, 15 subjects, 67 chapters, 219 topics) |
| 05–07 Demos, principles, contact | the landscape from far above, dimmed | quiet ground for reading |

Directions considered and set aside: a refractive crystal splitting light into three beams (expensive on phones,
over-used metaphor); an architectural monolith with three wings (needs heavy models, says little about the products);
the previous metallic gyroscope (decorative, unrelated to what the products do). The field won because each shape is
drawn from what the product actually does, GATE HUB's from its real data, and it runs as one light-weight scene.

Visual system: near-black ground, bone text, one accent per product (Incident Agent signal orange-red, Arbiter
crimson-rose, GATE HUB gold with its own emblem and GateHub Display capitals), Instrument Sans at large tight sizes,
mono labels, 3 px corners, no glass, no gradients except the soft scrim that keeps text readable over the field.

## Code

| Path | Role |
| --- | --- |
| `src/components/field/forms.ts` | Pure, seeded generators for the five shapes (unit-tested) |
| `src/components/field/chapters.ts` | Chapter → shape, camera, sideways offset, narrow-screen distance |
| `src/components/field/shaders.ts` | Vertex/fragment shaders: blending, per-shape motion, step highlights |
| `src/components/field/FieldScene.tsx` | React Three Fiber canvas, geometry, camera rig (loaded on demand) |
| `src/components/field/FieldStage.tsx` | Device tiers, WebGL check, error boundary, fallback, chapter sync, pause when hidden |
| `src/components/field/fieldStore.ts` | Tiny shared state (chapter, hovered product, selected step, pointer); no React re-renders |
| `src/content/gatehub-bank.json` | GATE HUB question structure (no question text), built by `scripts/build-gatehub-field.mjs` |
| `src/styles/site.css` | Public visual system, scoped under `.ad-site` so `/admin` and the chat widget are untouched |

Sections opt in with `data-chapter="…"`; the chapter whose section holds the middle of the viewport drives the field.

## Performance and fallbacks

- The 3D code (three.js + R3F + shaders + data, ~260 KB gzip) is a separate chunk loaded after the page; the page is
  complete and usable before it arrives. Initial JavaScript for `/` is ~261 KB gzip (mostly Next/React and the chat widget).
- Device tiers: 14,000 points on desktop, 9,000 on tablets, 6,000 on phones and low-power touch devices; pixel ratio
  capped at 1.75 / 1.5 / 1.5.
- Rendering pauses when the tab is hidden. No post-processing, no depth buffer, additive points only.
- Reduced motion: one still frame, no idle motion, transitions snap, no smooth scrolling; content visible at once.
- No WebGL (or a WebGL error): a static gradient takes the canvas's place; nothing else changes.

## Tests

- `npm test` — 39 tests: the original 23 unit tests, 11 field tests (bank numbers, finite and deterministic shapes,
  every GATE HUB subject present at phone density, chapters wired to sections) and GATE HUB's contract tests.
- Browser QA (Playwright on installed Chrome, 1440, 1920, 820 and 390 wide): navigation panel and Escape, phone menu,
  step tabs with arrow keys, ecosystem highlight, chapter sync, `/gatehub` redirect, YouTube only after click,
  `rel=noopener` on new-tab links, no broken images, one h1, no horizontal scroll, reduced motion, no-WebGL fallback.
- Local Cloudflare staging: `opennextjs-cloudflare build` then `wrangler dev --local`; all pages, redirects, CORS and
  admin auth checked against the built Worker.
