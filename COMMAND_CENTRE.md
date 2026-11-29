# AgentDaemon Command Centre — Setup, PWA Install & Multi-Product Guide

**AgentDaemon Command Centre** is the private mobile/desktop PWA support inbox for the two founders, unifying conversations from:
- **AgentDaemon** (`agentdaemon.xyz`)
- **Arbiter** (`arbiter.agentdaemon.xyz`)
- **Incident Agent** (`incidentagent.agentdaemon.xyz`)

---

## 1. Database Migration (Supabase)

In your Supabase project (`agentdaemon-support`) → **SQL Editor**, run:
1. `src/lib/supabase/schema.sql` (if not already applied)
2. `src/lib/supabase/migrations/002_command_centre.sql` (adds `product_source`, `push_subscriptions`, and `notification_preferences`)

---

## 2. Generate VAPID Keys for Web Push

Run once locally:
```bash
npx web-push generate-vapid-keys
```
Add the generated keys to `.env.local` and Vercel Environment Variables:
- `VAPID_PUBLIC_KEY`
- `VAPID_PRIVATE_KEY` (server-only)
- `VAPID_SUBJECT=mailto:contact@agentdaemon.xyz`

---

## 3. Installing Command Centre on Mobile Devices

### Android (Chrome / Edge / Brave)
1. Open `https://agentdaemon.xyz/admin` in Chrome and sign in with your founder account.
2. Tap the browser menu (`⋮`) → **Install app** (or **Add to Home screen**).
3. Open **AgentDaemon Command Centre** from your home screen.
4. Go to **Profile / Settings** → **Notifications & Devices** → tap **Enable Push on This Device** and allow notifications.

### iPhone / iPad (iOS 16.4+ Safari)
1. Open `https://agentdaemon.xyz/admin` in **Safari** (Web Push on iOS requires Safari + Home Screen install).
2. Tap the **Share** button → **Add to Home Screen** → **Add**.
3. Launch **Command Centre** from your iPhone Home Screen and sign in.
4. Go to **Profile / Settings** → **Notifications & Devices** → tap **Enable Push on This Device** and tap **Allow** on the iOS permission prompt.

---

## 4. External Repository Integrations

Both **Arbiter** (`Samuel777822/arbiter`) and **Incident Agent** (`Samuel777822/incident-agent`) load `<SUPPORT_API_BASE>/support-widget.js` with `data-product` set to `arbiter` or `incident-agent`, with CSP headers updated to allow `SUPPORT_API_BASE`.

Set in both external services' environment variables (defaults to `https://agentdaemon.xyz` if omitted):
```env
SUPPORT_API_BASE=https://agentdaemon.xyz
```
And in `agentdaemon-website` (if testing from additional preview domains):
```env
SUPPORT_ALLOWED_ORIGINS=https://arbiter.agentdaemon.xyz,https://incidentagent.agentdaemon.xyz
```
