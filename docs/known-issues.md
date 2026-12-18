# Known issues and gotchas

Gotchas and their fixes. Add one short entry when something cost time.

- Never put a CSS `filter` on an SVG element: iPhone Safari clips it.
- Always `await` DB calls (ESLint enforces it); use `tx` inside `db.transaction`; tests use `createDb(":memory:")`.
- Real bank files (`*.pdf`, `*.csv`) and `data/real/` are git-ignored. Never commit or paste them. Tests use invented data only.
- Hosted Supabase: every table needs RLS because `public` is exposed over its REST API.
- Live data changes need a backup first and the owner's explicit yes.
- Next.js here has breaking changes versus older versions: read `node_modules/next/dist/docs/` before writing Next code (see `AGENTS.md`).
