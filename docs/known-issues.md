# Known issues and gotchas

Add one short entry when something cost time. Core gotchas (SVG filter, awaited DB calls, real bank files, RLS) are in `CLAUDE.md`.

- Next.js here has breaking changes: read `node_modules/next/dist/docs/` before writing Next code (see `AGENTS.md`).
- `npm run format:check` needs `npm ci` first (the Prettier config loads `prettier-plugin-tailwindcss`).
- Live data changes need a backup and the owner's explicit yes.
- Vercel cold start: after a few minutes idle, the proxy (sign-in check) alone takes ~1 s and the page function wakes up as well. The DB is not the cost (Today: 34 queries, ~0.1 s server time locally). Every `(app)` screen shows `AppFrame` from the static shell meanwhile; keep the `(app)` layout fallback non-null.
