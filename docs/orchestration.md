# Omega orchestration

Source idea: https://www.murphmaxxing.com/vault/omega-agent-orchestration

Opus orchestrates: plans, writes briefs, and re-runs every check itself before accepting work. Workers do the building.

## Workers (`.claude/agents/`)

| Agent    | Model      | Effort | Job                                                |
| -------- | ---------- | ------ | -------------------------------------------------- |
| scout    | Haiku 5.5  | low    | Find files and answer code questions. Never edits. |
| builder  | Haiku 5.5  | medium | Write code to an exact brief.                      |
| engineer | Sonnet 5.5 | high   | Hard parts of a job.                               |
| reviewer | Sonnet 5.5 | high   | Read-only review.                                  |

They sit next to the older ECC agents (planner, tdd-guide, code-reviewer, ...) which still run the milestone pipeline in `orch-pipeline`.

## Brief template

```
Goal: <one sentence>
Read first: <files>
Do not touch: <files or areas>
Done when: <a command to run or something to see, e.g. `npm run typecheck && npm test -- foo` passes>
```

## Rules

- The orchestrator runs the "Done when:" check itself. If it fails, the work goes back with the failure attached.
- A Haiku worker that fails the same check twice: hand the job to engineer.
- Money logic, matching, forecast, auth and security review stay on Opus (CLAUDE.md model table).
- Merge and deploy only on the owner's explicit "merge it and deploy".

## Tips (environment, not config)

- `export CLAUDE_AUTOCOMPACT_PCT_OVERRIDE=40` before launching Claude Code (60 for long builds). Lower compacts sooner; it cannot delay compaction. Applies to subagents too. Check fullness with `/context`.
- Leave `CLAUDE_CODE_SUBAGENT_MODEL` and `CLAUDE_CODE_SUBAGENT_MODEL_FORCE` unset so each agent keeps its own model.
- `/model` Opus 5.5, then `/effort high` for everyday work or `/effort xhigh` for big builds. `/effort max` rarely.
- Run `/reflect` at the end of a milestone.
