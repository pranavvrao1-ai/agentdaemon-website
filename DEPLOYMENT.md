# Deploying agentdaemon.xyz

The site runs as a standard Next.js 16 application (with `/api/*` route handlers, the AI/live-support chat widget, and the `/admin` support portal).

> **Read section 1 before you touch DNS.** Today `agentdaemon.xyz` *is* the Agent Daemon product (the
> `incident-agent` app): its sign-in, dashboards, GitHub webhooks and in-app monitors all use that hostname.
> Pointing the apex at this new site without moving the product first will break the product for every customer.

## 0. Build and check locally

```bash
cp .env.example .env.local
# Fill in Supabase, AI provider, and (recommended) Upstash Redis credentials
npm ci
npx tsx scripts/seed-knowledge.ts
npm run build          # type-checks and builds .next
npm start              # → http://localhost:3000
```

## 1. Move the product off the apex first (in the incident-agent and arbiter projects — not this repo)

These are changes to the other two services. Nothing in this repository changes them. Do them in this order, and only
after the new hostnames answer:

1. **DNS:** add `incidentagent.agentdaemon.xyz` and `arbiter.agentdaemon.xyz` as custom domains on their hosts
   (Render for both, per their `render.yaml`) and create the CNAME records the host asks for. Both names currently
   return "Could not resolve host" (checked 28 Nov 2026).
2. **Agent Daemon product (`incident-agent`) environment:**
   - `PORTAL_BASE_URL=https://incidentagent.agentdaemon.xyz` — GitHub webhooks, monitor check-ins (`/heartbeat`)
     and error reports (`/ingest`) are sent here.
   - `GOOGLE_REDIRECT_URI=https://incidentagent.agentdaemon.xyz/auth/google/callback`, and add that URI in Google Cloud
     Console → Credentials.
   - `COOKIE_DOMAIN` — currently `agentdaemon.xyz`; set it to `incidentagent.agentdaemon.xyz` (or remove it) so product
     cookies are not sent to the company site.
3. **Existing customers:** every connected repository has a GitHub webhook pointing at the old URL, and every installed
   monitor reports to it. Either re-register webhooks / reinstall monitors from the product (preferred), or rely on the
   308 redirects in section 3 for a transition period. GitHub does **not** follow redirects for webhook deliveries, so
   webhooks must be updated.
4. **Arbiter:** already configured for `https://arbiter.agentdaemon.xyz` (`ARBITER_BASE_URL`, Google redirect URI) —
   only the DNS/custom-domain step is needed.
5. Check `https://incidentagent.agentdaemon.xyz/login`, a push check, and `https://arbiter.agentdaemon.xyz/` before going on.

## 2. Host the Next.js application

Vercel is recommended because `vercel.json` (redirects, security headers) is already configured for it.

### Vercel

1. Import `agentdaemon-website` as a new project. Framework preset: **Next.js**. Build command `npm run build`, default Next.js output (do **not** set output directory to `out`).
2. Add environment variables in Project Settings → Environment Variables:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (server-only)
   - `AI_PROVIDER` (`openai` | `anthropic` | `google`), `AI_API_KEY`, optional `AI_MODEL` (server-only)
   - `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (server-only; used for distributed IP rate limiting on `POST /api/conversations`. Fallback policy: if unconfigured or unreachable, falls back to the in-memory per-instance rate limiter).
3. Run `src/lib/supabase/schema.sql` in the Supabase SQL Editor, disable public signups in Supabase Auth, and run `npx tsx scripts/seed-knowledge.ts`.
4. Deploy. Visit `/admin/setup` once to create both founder accounts, then check the preview URL (`*.vercel.app`) on desktop and phone.
5. **Domains:** add `agentdaemon.xyz` (primary) and `www.agentdaemon.xyz` (redirect to primary). Vercel shows the
   records: an `A` record for the apex and a `CNAME` for `www`. **Do not change DNS until section 1 is done.**

## 3. Redirects shipped with the site

So old links and bookmarks keep working after the switch, the apex sends every product path to the product:

| From `agentdaemon.xyz` | To |
| --- | --- |
| `/how-it-works`, `/features`, `/pricing`, `/docs`, `/help`, `/faq`, `/changelog`, `/privacy`, `/terms`, `/contact` | same path on `incidentagent.agentdaemon.xyz` |
| `/login`, `/signup`, `/logout`, `/auth/*`, `/dashboard*`, `/projects*`, `/usage*`, `/billing*`, `/admin*`, `/profile/*`, `/review*`, `/api/*`, `/assets/*` | same |
| `/ingest`, `/heartbeat`, `/webhooks/*`, `/health` | same, as **308** so POST bodies are kept (clients that do not follow redirects still need section 1.3) |
| `/about` | `/#about` (temporary) |
| `www.agentdaemon.xyz/*` | `agentdaemon.xyz/*` |

## 4. SEO in the build

- `<title>`, description, canonical `https://agentdaemon.xyz/`, Open Graph + Twitter card (`/og.png`, 1200×630).
- `robots.txt` (allow all, sitemap link) and `sitemap.xml` are generated at build time.
- Organization JSON-LD listing both products.
- Favicons: `favicon.ico` (16/32/48), `icon-32.png`, `apple-touch-icon.png` (180), all from the Agent Daemon crest.

After launch: submit `https://agentdaemon.xyz/sitemap.xml` in Google Search Console. The product's pages that used to
be indexed on the apex will move to the subdomain via the 308s above.

## 5. Launch checklist

- [ ] Product moved and verified on `incidentagent.agentdaemon.xyz` (section 1)
- [ ] `arbiter.agentdaemon.xyz` resolves and loads
- [ ] `npm run check-links` passes with no failures
- [ ] Preview deployment checked on a phone (menu opens, Products links work, images load)
- [ ] Apex and `www` pointed at the static host; `https://www.agentdaemon.xyz` redirects to the apex
- [ ] `curl -I https://agentdaemon.xyz/pricing` returns 308 to the product
- [ ] Old product links from emails (e.g. `/dashboard`) land on the product

## 6. Rollback

Point the apex DNS back at the product's Render service (and revert section 1.2 if it was changed). The static site
has no state to clean up.
