# Omega orchestration

Idea from https://www.murphmaxxing.com/vault/omega-agent-orchestration. This is the one place for the rules; CLAUDE.md only points here. It sits next to the ECC milestone pipeline and does not replace the model table or the Opus-only areas.

Opus orchestrates multi-agent runs (the CLAUDE.md model table still picks the model for single-session work): plans, writes briefs, and re-runs every check itself before accepting work. Workers (`.claude/agents/`): scout (Haiku, low) finds code; builder (Haiku, medium) makes small exact changes; engineer (Sonnet, high) does the harder parts; reviewer (Sonnet, high) reviews read-only.

## Brief

```
Repo: <absolute path and branch>
Goal: <one sentence>
Read first: <files>
Done when: <a command that exits 0>
```

## Checks (real commands, from package.json)

- `npm run typecheck`, `npm run lint`, `npm run format:check`
- `npm test` (all), `npx vitest run <file>` (one file), `npm run test:e2e` (needs `npx playwright install chromium` first) (Playwright)
- Fresh checkout: run `npm ci`, wait for it, then `npx next typegen` (without it `npm run typecheck` shows 18 false errors). A check run before that proves nothing.

Example: "Done when: `npx vitest run src/lib/forecast/forecast.invariants.test.ts` passes and `npm run typecheck` is clean."

## Rules

- Run the check (after `npm ci`) before briefing. If it already passes it cannot prove the work: tighten it, for example with a new failing test.
- The orchestrator runs the "Done when:" check itself after the worker reports. A failure goes back to the worker with the output attached.
- A Haiku worker that fails the same check twice: hand the job to engineer.
- Money logic, matching, forecast, auth and security review stay on Opus: the orchestrator does them itself or uses the Opus agents (`planner`, `security-reviewer`). Workers stop and say so.
- `reviewer` is for quick diff review. The milestone pipeline still uses `code-reviewer` and `security-reviewer`; BLOCKING means CRITICAL/HIGH.
- Merge and deploy only on the owner's explicit "merge it and deploy".
- Run `reflect` at the end of a milestone. Its edits always need the owner's approval, even during a go-ahead.

## Environment tips (not config)

- `export CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40` before launching Claude Code (60 for long builds). Lower compacts sooner; it cannot delay compaction. Check fullness with `/context`.
- Leave `CLAUDE_CODE_SUBAGENT_MODEL` and `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` unset so each agent keeps its own model.
- `/model` Opus 5.5, then `/effort high` (everyday) or `xhigh` (big builds); `max` rarely.
