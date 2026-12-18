# Omega orchestration

Idea from https://www.murphmaxxing.com/vault/omega-agent-orchestration. This is the one place for the rules; CLAUDE.md only points here. It sits next to the ECC milestone pipeline and does not replace the model table or the Opus-only areas.

Opus orchestrates: plans, writes briefs, and re-runs every check itself before accepting work. Workers (`.claude/agents/`): scout (Haiku, low) finds code; builder (Haiku, medium) makes small exact changes; engineer (Sonnet, high) does the harder parts; reviewer (Sonnet, high) reviews read-only.

## Brief

```
Goal: <one sentence>
Read first: <files>
Done when: <a command that passes, or something to see>
```

## Checks (real commands, from package.json)

- `npm run typecheck`, `npm run lint`, `npm run format:check`
- `npm test` (all), `npx vitest run <file>` (one file), `npm run test:e2e` (Playwright)
- Run `npm ci` first in a fresh checkout.

Example: "Done when: `npx vitest run src/lib/forecast/forecast.invariants.test.ts` passes and `npm run typecheck` is clean."

## Rules

- The orchestrator runs the "Done when:" check itself. A failure goes back to the worker with the output attached.
- A Haiku worker that fails the same check twice: hand the job to engineer.
- Money logic, matching, forecast, auth and security review stay on Opus.
- Merge and deploy only on the owner's explicit "merge it and deploy".
- Run `reflect` at the end of a milestone.

## Environment tips (not config)

- `export CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40` before launching Claude Code (60 for long builds). Lower compacts sooner; it cannot delay compaction. Check fullness with `/context`.
- Leave `CLAUDE_CODE_SUBAGENT_MODEL` and `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` unset so each agent keeps its own model.
- `/model` Opus 5.5, then `/effort high` (everyday) or `xhigh` (big builds); `max` rarely.
