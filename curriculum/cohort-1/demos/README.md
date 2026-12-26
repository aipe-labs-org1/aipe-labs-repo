# Day 7 demo: "Ship one feature, provably"

One demo for both tracks (Claude Code, Codex). A cohort member ships one small feature on their own product and proves each concept from Days 1-7 with an artifact in their repo and a check they can run.

## Layout
- `lessons/claude-code-demo.mdx`, `lessons/codex-demo.mdx`: the LMS lessons (`day: 7`, `order: 1`, `category: demo`). Copied into the LMS as `content/<course>/7-demo.mdx`.
- `kit/shared/`: `scripts/demo-verify.mjs` (the checker) and the `docs/demo/` templates.
- `kit/claude-code/`, `kit/codex/`: the track files (CLAUDE.md or AGENTS.md template, skill, reviewer subagent or roles, settings or CI, evidence template).
- `build-kits.mjs`: builds `dist/claude-code-demo-kit.zip` and `dist/codex-demo-kit.zip` (deterministic). Copy them to the LMS `content/<course>/assets/`.
- `test/demo-verify.test.mjs`: 18 tests that act as a cohort member (red, fill the kit, green) and cover each defect.

## Spine
| Course day | Concept | Artifact | Proof |
| --- | --- | --- | --- |
| 1-2 | Context, permissions | CLAUDE.md / AGENTS.md, `.env` deny rule | checker + fresh-session question |
| 3 | Skills | skill | skill run |
| 4 | MCP, browser or curl | docs MCP, evidence | evidence (ATTESTED) |
| 5 | Subagent or roles, hook, review | reviewer, `docs/demo/review.md` | checker + triaged review |
| 6 | Worktrees, CI | two branches merged `--no-ff`, ci.yml | git history |
| 7 | Gates, progress, decision | `PROGRESS.md`, walkthrough | `demo-verify --run --online` |

Walkthrough: 0:00 who, 0:20 live, 1:30 how built, 2:10 proof, 2:40 decision.

## Checker statuses
PASS (machine verified), ATTESTED (self-reported evidence, show it live), FAIL. It never changes the repo and never prints secret values.

## Tested vs not tested
Tested here: the checker (18 tests, including real `git worktree add` and `merge --no-ff`, `--online` against a stub server), the zip contents, and that both lessons compile in the LMS (`content:check`).
Not testable here: the interactive steps (Claude Code or Codex sessions, `/chrome`, MCP calls, subagent runs, `$verify-demo`). The lessons give prompts with acceptance checkpoints; they were not executed end to end by an agent.

## Rebuild and test
```
node curriculum/cohort-1/demos/build-kits.mjs
node --test curriculum/cohort-1/demos/test/demo-verify.test.mjs
```
`dist/` is git-ignored build output; the LMS keeps the committed zips.
