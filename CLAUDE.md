## Best practices for developing on Vercel

These defaults are optimized for AI coding agents (and humans) working on apps that deploy to Vercel.

- Keep `vercel.json`/`vercel.ts` minimal; rely on framework defaults unless you need an explicit override.
- Sync env + project settings with `vercel env pull` / `vercel pull` when you need local/offline parity.
- Treat Vercel Functions as stateless + ephemeral (no durable RAM/FS, no background daemons).
- Edge Functions (standalone) are deprecated; prefer Vercel Functions (Node.js by default; use Edge only when needed).
- On the Edge runtime, stick to Web APIs (`fetch`, `Request`, `Response`); avoid Node-only modules.
- For streaming (chat/agents), start sending the response quickly (Edge has a 25s “start” window).
- Use `waitUntil` for post-response work; avoid the deprecated Function `context` parameter.
- Set Function regions near your primary data source; avoid cross-region DB/service roundtrips.
- Tune Fluid Compute knobs (e.g., `maxDuration`, memory/CPU) for long I/O-heavy calls (LLMs, APIs).
- Use Runtime Cache for fast **regional** caching + tag invalidation (don’t treat it as global KV).
- Use ISR + caching headers; rely on request collapsing to prevent cache stampedes on revalidation.
- Use Cron Jobs for schedules; cron runs in UTC and triggers your production URL via HTTP GET.
- Use Vercel Blob for uploads/media; choose public vs private stores up-front.
- Use Edge Config for small, globally-read config (feature flags, redirects, IP blocks).
- Don’t start new projects on Vercel KV/Postgres (both discontinued); use Marketplace Redis/Postgres instead.
- Provision Marketplace native integrations with `vercel integration add` (CI/agent-friendly).
- Store secrets in Vercel Environment Variables; never in git or `NEXT_PUBLIC_*`.
- Enable Deployment Protection for Preview/Prod, use a bypass secret to directly access them; treat `*.vercel.app` URLs as public by default.
- Add OpenTelemetry via `@vercel/otel` on Node; don’t expect OTEL support on the Edge runtime.
- Enable Web Analytics + Speed Insights early (Vercel Agent can automate setup via PR).
- Use Rolling Releases for gradual rollouts; keep rollback (`vercel rollback`) in your incident playbook.
- Use AI Gateway + AI SDK for model routing, budgets, usage monitoring, and provider failover.
- For durable agent loops or untrusted code: use Workflow (pause/resume/state) + Sandbox; use Vercel MCP for secure infra access.
