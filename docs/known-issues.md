# Known issues and gotchas

Add one short entry when something cost time. Core gotchas (SVG filter, awaited DB calls, real bank files, RLS) are in `CLAUDE.md`.

- Next.js here has breaking changes: read `node_modules/next/dist/docs/` before writing Next code (see `AGENTS.md`).
- `npm run format:check` needs `npm ci` first (the Prettier config loads `prettier-plugin-tailwindcss`).
- Live data changes need a backup and the owner's explicit yes.
