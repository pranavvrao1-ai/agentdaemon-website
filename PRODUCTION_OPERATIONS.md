# Production Operations — AgentDaemon Command Centre

Production domains:
- `https://agentdaemon.xyz`
- `https://www.agentdaemon.xyz`

Cloudflare Worker: `agentdaemon-website-worker` (configured with `"observability": { "enabled": true }` in `wrangler.jsonc`).

---

## 1. Where to Inspect Worker Logs & Metrics

### Cloudflare Dashboard (Observability & Logs)
1. Open **Cloudflare Dashboard → Workers & Pages → `agentdaemon-website-worker`**.
2. **Metrics / Analytics (`Metrics` tab):**
   - View **Requests**, **Errors / Exceptions**, **HTTP 4xx / 5xx**, and **CPU / Duration (API latency)**.
3. **Workers Logs (`Logs` tab):**
   - Persistent invocations & `console.log` / `console.warn` / `console.error` events enabled via `"observability": { "enabled": true }` in `wrangler.jsonc`.
   - Filter by status (`>= 500`), outcome (`exception`), or text search.

### Live CLI Tail (Real-time Debugging)
```powershell
cd C:\Users\prana\agentdaemon-website
npx.cmd wrangler tail agentdaemon-website-worker
```
Filter for errors or specific status codes:
```powershell
npx.cmd wrangler tail agentdaemon-website-worker --status error
```

---

## 2. How to Identify Specific API Failures in Logs

Search Cloudflare **Workers Logs** or `wrangler tail` output for these structured prefixes/messages:
- **Worker Exceptions / HTTP 5xx:** Filter `outcome: exception` or `status >= 500`, or search `Internal server error`.
- **Gemini API Failures:** Search `aiDegraded`, `Google`, `Gemini`, or `POST /api/chat error`. Check `AI_MODEL` (`gemini-3.5-flash-lite`) and `AI_API_KEY` if 404/401/429 appears.
- **Supabase Connectivity Failures:** Search `Failed to create conversation`, `Failed to save message`, or `supabase`.
- **Rate-Limit Events:**
  - HTTP `429` responses (`Too many requests`).
  - `[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN not set; falling back to in-memory rate limiter.` (expected until Upstash is configured).
  - `[rate-limit] Upstash HTTP ...` or `[rate-limit] Upstash unreachable; using in-memory fallback:` if Redis errors occur.
- **Web Push Delivery Failures:** Search `push` or `VAPID` in `/api/admin/push/*` and `/api/chat` / `/api/conversations` logs.

---

## 3. Upstash Redis Rate-Limiting Setup (Optional Distributed Upgrade)

`POST /api/conversations` and `POST /api/chat` both call `checkDistributedRateLimit` in `src/lib/rate-limit.ts`, which uses Upstash Redis REST API (`fetch`) when configured and automatically falls back to the per-isolate in-memory sliding window (plus Supabase DB message-count check on `/api/chat`) when unset or unreachable.

To enable globally consistent rate limiting across all Cloudflare Worker isolates:
1. Create a free Redis database in **Upstash Console** (`https://console.upstash.com`).
2. Copy the **REST URL** and **REST Token**.
3. Set both as encrypted secrets on `agentdaemon-website-worker` (without committing them):
   ```powershell
   npx.cmd wrangler secret put UPSTASH_REDIS_REST_URL --name agentdaemon-website-worker
   npx.cmd wrangler secret put UPSTASH_REDIS_REST_TOKEN --name agentdaemon-website-worker
   ```
4. Verify with `npx.cmd wrangler secret list --name agentdaemon-website-worker`.

---

## 4. How to Verify Production Health

Run these checks against `https://agentdaemon.xyz` and `https://www.agentdaemon.xyz`:
1. **Public & Admin pages (`200 OK`):** `/`, `/about`, `/admin/login`, `/admin/conversations`, `/manifest.webmanifest`, `/sw.js`, `/support-widget.js`
2. **Legacy redirects (`308`):** `/pricing` → `https://incidentagent.agentdaemon.xyz/pricing`, `/docs` → `https://incidentagent.agentdaemon.xyz/docs`
3. **Auth gate (`401`):** `GET /api/admin/stats` (unauthenticated)
4. **End-to-end chat:** Send a visitor message in the widget on `https://agentdaemon.xyz` and confirm a live Gemini reply (`aiDegraded: false`).

---

## 5. Rollback Procedures

### Option A: Roll Back to a Previous Worker Version (Fastest)
1. List recent deployments:
   ```powershell
   npx.cmd wrangler deployments list --name agentdaemon-website-worker
   ```
2. Roll back to the last known good version ID:
   ```powershell
   npx.cmd wrangler rollback --name agentdaemon-website-worker
   ```
   *(Or use **Cloudflare Dashboard → Workers & Pages → `agentdaemon-website-worker` → Deployments → Rollback**.)*

### Option B: Roll Back to Cloudflare Pages
1. Open **Cloudflare Dashboard → Workers & Pages → `agentdaemon-website-worker` → Settings → Domains & Routes** and remove `agentdaemon.xyz` and `www.agentdaemon.xyz`.
2. Open **Cloudflare Dashboard → Workers & Pages → `agentdaemon-website` (Pages) → Custom domains** and re-add `agentdaemon.xyz` and `www.agentdaemon.xyz`.
