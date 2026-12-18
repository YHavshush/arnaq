# Decisions

What is settled, with the date and why. Add new lines at the top. Details of older choices are in `progress-log.md` and `CLAUDE.md`.

- 2026-12-18: Omega orchestration (Opus orchestrates, Haiku/Sonnet workers, "Done when:" in every brief). Why: cheaper building, checks stay with the orchestrator. Opus still owns money logic, matching, forecast and security review.
- 2026-12-18: Owner keeps red where it is now; the audit item on red was a mockup only.
- 2026-12-13: BTW and income tax pots stay counted inside savings (one typed savings balance, arnaq splits it).
- 2026-12-13: Superpowers plugin evaluated and skipped; current workflow already covers it.
- 2026-10-12: Accounts via Supabase Auth, many users, RLS on every table.
- 2026-10-12: English default, Dutch second; all text through `src/i18n/messages/` catalogs.
- 2026-10-11: Database is Postgres (PGlite locally and in tests, Supabase hosted). Money is integer cents.
- 2026-10-16: Light-mode ring glow: none (see `progress-log.md`).
