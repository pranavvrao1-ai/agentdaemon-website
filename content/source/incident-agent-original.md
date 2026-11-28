# Source C — Incident Agent repository (public name: "Agent Daemon")

- Repository: `https://github.com/Samuel777822/incident-agent`, branch `main`, commit `fb0e860` (24 Nov 2026). Fresh read-only clone in a
  scratch folder. (The local checkout at `C:\Users\prana\incident-agent` is on another branch with an unfinished merge; it was not touched.)
- Planned domain `https://incidentagent.agentdaemon.xyz` — **does not resolve in DNS yet** (28 Nov 2026). Today the product is served
  at `https://agentdaemon.xyz` (Source A).

## README.md (verbatim opening)

> # Agent Daemon
>
> **Push your code. Agent Daemon catches what broke, fixes it, and pushes the fix back to GitHub, before you deploy.**
>
> Built for vibe coders, students and hackathon teams. Works with Python, JavaScript, TypeScript (React, Next.js, Node, Vite),
> Java (Maven, Gradle, plain `javac`) and plain HTML/CSS/JS sites, including repositories that mix several of them.

### "Two ways to catch bugs (a project can use one or both)" — verbatim

1. **Push guard (new, recommended).** Connecting a repository adds a GitHub webhook. Every push to the tracked branch is downloaded into a
   fresh sandbox; every project inside the repo is installed, built (and type-checked), tested and started. The commit gets an
   `Agent Daemon / push check` status on GitHub. If it is red, an incident opens and the fix engine starts. If the webhook cannot be added,
   the worker polls the branch every few minutes instead.
2. **Live error watch.** A small monitor inside the running app, installed automatically for every part of the repo (Python,
   Node.js/TypeScript, web pages; mixed repos get one per part). It checks in every 30 seconds and reports crashes, unhandled promise
   rejections, console errors and failed API calls (e.g. a retired AI model) to `/ingest`…

**Public-repo gate.** Nothing is ever committed to a public repository…

The fix engine: free first look → cost-aware router … → the model returns a small patch as text → policy check → **the same sandbox check
must pass** → branch `agent-daemon/fix-…` + pull request → in Auto mode it is merged once proven, so the fixed version is on GitHub.

Support: `contact@agentdaemon.xyz` (`SUPPORT_EMAIL` default; also in `render.yaml`).

## ARCHITECTURE.md (v3, November 2026) — key lines

"Agent Daemon has **two entry points and one fix engine**."

```
PUSH GUARD: git push → GitHub → signed webhook → push_checks queue → download THAT commit → detect every stack →
            sandbox per stack (install → build/type-check → tests → start-up) → green ✓ / red ✗ + incident
LIVE ERROR WATCH: live app crash → reporter → /ingest → dedupe into an incident
FIX ENGINE: baseline in sandbox → router → guard (quota, budget, kill switch) → adapter (text in, text out)
            → policy (≤3 files, ≤40 lines, no tests/CI/deps/secrets) → SAME sandbox check on patched code
            → branch agent-daemon/fix-… + PR → Auto mode: merged when all checks are green
            stopped → human-review report + email
```

Mixed-language repos: `fixengine/sandbox.detect_profiles()` finds every project by its marker file (`package.json`, `pom.xml`/`build.gradle`,
`requirements.txt`/`pyproject.toml`/`setup.py`/`.py`, loose `.html`) and runs each in its own fresh container; "the repo is green only when all are green".

Verification levels: `tests_fixed` and `check_fixed` may auto-merge; `tests_pass_not_reproduced`, `smoke_only`, `build_only` are "not proven — PR only".

## CHANGELOG.md — recent headings

- The on-call engineer (plan v3.1, 10 November 2026) — "the agent opens the client's live site in a real browser … checks the live site after the push ("Verified" / "Still failing") and undoes a fix that makes it worse."
- Monitoring v2 (7 November 2026) — "Monitors for every language with 30-second check-ins…, the public-repo gate, a first scan right after connecting, automatic fixes for retired AI models…"
- v3.1 (6 November 2026) — explanations for customers.

## Feature verification against `main` (fb0e860)

| Claimed capability (brief) | Evidence in code | Status on parent site |
| --- | --- | --- |
| Automated GitHub push checks | `push_watch.py` (webhook + polling), `fixengine/github_checks.py`, commit status "Agent Daemon / push check" | Presented |
| Fresh sandbox analysis | `fixengine/sandbox.py`, `sandbox/Dockerfile.{python,node,java,browser}`, `sandbox_service.py` | Presented |
| Install, build, type checking | `fixengine/sandbox.py` (`tsc --noEmit` when TypeScript is a dependency) | Presented |
| Automated tests and start-up checks | `sandbox/smoke.py`, sandbox profiles | Presented |
| Live error monitoring | `monitors/node_monitor.cjs`, `monitors/browser_monitor.js`, `monitoring_installer.py` | Presented |
| Crash detection | browser monitor `window.onerror`; node monitor | Presented |
| Unhandled promise rejections | `browser_monitor.js` line ~105 `unhandledrejection` | Presented |
| Console errors | `browser_monitor.js` (`console.error(...)` calls) | Presented |
| Failed API calls | `browser_monitor.js` (fetch / XMLHttpRequest 4xx/5xx) | Presented |
| AI-assisted fix generation | `fixengine/orchestrator.py`, `adapters.py`, `agent.py` | Presented |
| Policy checks | `fixengine/validator.py`, `orchestrator._push_policy` | Presented |
| Sandbox verification | orchestrator: same check must pass on patched code | Presented |
| Pull request creation | `create_pr.py`, `fixengine/git_ops.py` | Presented |
| Optional automatic merge (Auto mode) | `push_watch.py` modes `pr` / `auto`; README + live site | Presented, always as optional and "only once proven" |
| Languages: Python, JS, TS, React, Next.js, Node, Vite, Java, HTML/CSS/JS | `detect_profiles()`; live site lists the same | Presented |

Note: an older local branch contains a commit "keep automated fixes review-only" (f6b846d, 7 Nov). `main` and the live site both still
describe Auto mode, so the parent site follows `main` and the live site, and always calls Auto mode optional.

## Assets in the repository

- `assets/daemon-crest.webp` — the Agent Daemon crest used in the site header (144×144). **Reused as the parent brand mark.**
- `assets/daemon-bg.webp` — full-bleed winged figure. Not reused (see brand audit).
- `assets/daemon-gloock.woff`, `daemon-sans-400.woff`, `daemon-sans-700.woff` — Gloock and Instrument Sans (SIL OFL licences included as
  `FONTS-LICENSE-*.txt`). **Reused, licences copied.**

## Genuine product imagery

- The interactive architecture diagram from `/how-it-works` (real product page), rendered from the fetched HTML in headless Chrome and
  cropped. Used on the parent site as the Agent Daemon product visual.
- The customer dashboard requires a Google sign-in; no screenshot of it was taken and none was fabricated.
