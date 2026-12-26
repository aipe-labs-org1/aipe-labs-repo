---
name: demo-check
description: Runs the project's quality gates and summarises today's changes for a demo. Use when the user says demo check, are we ready to demo, verify before the demo, run the gates, or asks what changed today.
allowed-tools: Read Grep Glob Bash(git status *) Bash(git diff *) Bash(git log *) Bash(npm test) Bash(npm run lint) Bash(npm run build) Bash(node scripts/demo-verify.mjs *)
---

# Demo check

Prove the work with commands, not claims. Do not edit files, install anything, commit, push or deploy.

## Current state
!`git status --short`
!`git diff --stat HEAD`

## Steps
1. Read `CLAUDE.md` and `package.json` to find the real test, lint and build commands.
2. Run each configured gate once. Record the exact command and its exit status. If a script does not exist, write "not configured". If you did not run it, write "not run".
3. Run `node scripts/demo-verify.mjs --run` and include its PASS / ATTESTED / FAIL summary.
4. Reply with this table and nothing decorative:

| Gate | Command | Exit | Note |
| --- | --- | --- | --- |

5. Under the table, list in three bullets: what changed (from the diff above), the single biggest risk, and what you would show first in a 3-minute demo.
6. If any gate failed, stop and say which one. Do not try to fix it unless asked.
