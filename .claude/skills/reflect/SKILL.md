---
name: reflect
description: End-of-session review. Lists what went wrong or took too long and proposes the smallest edit to a skill, agent or CLAUDE.md that would have prevented it. Waits for approval.
---

# Reflect

Run at the end of a milestone or long session, or when the owner says "reflect".

1. List what went wrong or took too long this session: failed checks, retries, wrong assumptions, rework, unclear briefs.
2. For each item, name the smallest edit that would have prevented it (one line in CLAUDE.md, an agent file, a skill or `docs/known-issues.md`). No rewrites, no new files unless nothing fits.
3. Show the proposed edits as a short list with the exact text. **Wait for the owner's approval. Do not edit anything before it.**
4. After approval: apply only the approved edits, then add a dated line to `docs/progress.md` (and `docs/decisions.md` or `docs/known-issues.md` if it fits).

Never put secrets, bank data or personal details in these files.
