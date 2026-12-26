---
name: verify-demo
description: Use when asked to verify the change before a demo, run the quality gates and report evidence, or check whether the project is ready to show. Do not use for design suggestions or to fix failures.
---

1. Read the applicable `AGENTS.md` and `package.json`. List the configured scripts.
2. Inspect `git status` and the diff against `main`. Summarise what changed in three lines.
3. Run each configured gate once (lint, test, build) if permitted. Record the exact command and its exit status. Mark scripts that do not exist "not configured" and anything you did not run "not run".
4. Run `node scripts/demo-verify.mjs --run` and include its PASS / ATTESTED / FAIL summary.
5. Report a table: `Gate | Command | Exit | Note`. Then list manual checks the human must do (open the page, try the failing case, check keyboard and mobile).
6. Report findings with severity, file references, evidence, blockers and next actions. Separate what you observed from what you assume.
7. Do not edit code, install dependencies, commit, push or deploy unless separately authorised.
