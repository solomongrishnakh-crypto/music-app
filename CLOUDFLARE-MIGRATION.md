# Centaurian Cloudflare Workers migration (test only)

Do not deploy, change DNS, or remove Vercel without the owner's separate approval.

1. npm install (required: lockfile is out of sync), commit package-lock.json to cloudflare.
2. npm run build; record all route symbols/count and inspect rendered size.
3. npm run cf:build; npm run cf:preview; measure CPU via Wrangler logs/Workers metrics on /imperien and /himmelsposition (including per-object pages). Free tier allows 10 ms CPU/request.
4. Create KV namespace in Cloudflare Workers & Pages -> KV. Replace REPLACE_WITH_KV_NAMESPACE_ID in wrangler.jsonc. Never commit secrets.
5. Set YOUTUBE_API_KEY and FEEDBACK_ADMIN_KEY privately in Cloudflare dashboard.
6. Connect only branch cloudflare; do not attach centaurianspace.com until test URL is working and the owner explicitly approves.

Caching: SSG uses read-only Workers Static Assets. Date-dependent sky pages are SSR (dynamic), so no permanently stale date. Do not use KV for Next ISR: free tier permits only 1,000 writes/day. Any other remaining ISR/data fetch routes require validation. Feedback entries cost 1 write each; APK counter uses one sampled entry per ~20 eligible downloads (approximate, never exact). This is an intentional free-tier tradeoff.

Workers Builds: production branch must be `cloudflare` (build `npm run cf:build`, deploy `npx wrangler deploy`). With any other production branch, Cloudflare runs `npx wrangler preview` instead, which fails without a `previews` block.

Warnings: Existing Vercel Blob feedback and download data are not migrated automatically. Static _headers apply to assets only; Next response headers in next.config.ts apply to Worker-generated responses. Test both. A redirect specific to centaurian.vercel.app cannot be relied on after Vercel is paused.
