# Cloudflare Workers Deployment Guide — AgentDaemon Command Centre

This application runs on **Cloudflare Workers** using **@opennextjs/cloudflare** (`wrangler.jsonc` + `open-next.config.ts`).

---

## 1. Scripts

- `npm run dev` — Local Next.js dev server
- `npm run build` — Standard Next.js production build
- `npm run cf:build` — Build OpenNext Cloudflare Worker bundle (`.open-next/`)
- `npm run cf:preview` — Build and run local Cloudflare Workers preview (`workerd`)
- `npm run cf:deploy` — Build and deploy to Cloudflare Workers

---

## 2. Environment Variables & Encrypted Secrets

**Never** place real secrets in `wrangler.jsonc`. Configure them via the Cloudflare Dashboard (**Workers & Pages → agentdaemon-website-worker → Settings → Variables and Secrets**) or via Wrangler CLI:

### Public / Plaintext Variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_SITE_URL=https://agentdaemon.xyz`
- `AI_PROVIDER=google`
- `AI_MODEL=gemini-3.5-flash-lite`
- `VAPID_PUBLIC_KEY`
- `VAPID_SUBJECT=mailto:contact@agentdaemon.xyz`
- `SUPPORT_ALLOWED_ORIGINS` *(optional extra comma-separated origins)*

### Server-Only Encrypted Secrets (`npx wrangler secret put <NAME>`)
```bash
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
npx wrangler secret put AI_API_KEY
npx wrangler secret put VAPID_PRIVATE_KEY
npx wrangler secret put UPSTASH_REDIS_REST_URL
npx wrangler secret put UPSTASH_REDIS_REST_TOKEN
# Only needed before initial founder accounts exist:
npx wrangler secret put ADMIN_SETUP_SECRET
```

For local `npm run cf:preview`, Wrangler reads secrets from `.dev.vars` (ignored by Git via `.gitignore`).

---

## 3. Temporary `workers.dev` Preview Deployment (No Production Impact)

1. Authenticate Wrangler if needed: `npx wrangler login`
2. Upload secrets using `npx wrangler secret put ...` above.
3. Deploy to your `*.workers.dev` URL:
   ```bash
   npm run cf:deploy
   ```
4. Verify `/`, `/about`, `/admin/login`, `/admin/conversations`, `/api/conversations`, `/api/chat`, and `/api/admin/push/test` on the `*.workers.dev` URL before attaching `agentdaemon.xyz`.

---

## 4. Production Cutover & Rollback

1. **Cutover:** In Cloudflare Dashboard, add `agentdaemon.xyz` as a Custom Domain on the `agentdaemon-website-worker` Worker (and ensure `www.agentdaemon.xyz` redirects to `agentdaemon.xyz` via Cloudflare Redirect Rule).
2. **Rollback:** Re-attach `agentdaemon.xyz` to the previous Cloudflare Pages project (or revert the DNS/Custom Domain assignment in Cloudflare Dashboard). The previous Pages deployment remains untouched.
