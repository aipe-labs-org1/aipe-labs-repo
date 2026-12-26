# Video production plan (VF-01, #77): DRAFT for Hitesh go/no-go

Source: `aipe-landing-lms` @ `d87ef96` (path JSON + lesson front matter). Regenerate with
`python3 content/video-factory/build_inventory.py <lms-dir> content/video-factory/inventory.csv`.
Format, priority and owner columns are **proposals**; nothing here changes course mapping or lesson status.

## Findings
- 45 unique lessons appear in the 14-day path; shared lessons are counted once (a lesson listed on two path days shows both, e.g. `4;10`).
- **19 required** (P1), 14 optional (P3), 12 elective (P4). All 45 are `status: ready`; **0 have a real video** (all show the placeholder), so every row is a gap, not a re-edit.
- **No draft is scheduled**: the six "Lesson in progress" stubs (Claude Code and Codex Day 7 Demo, Marketing 2, 4, 5, 7) are not in the path. Not produced.
- **Path days with no lesson: 7, 9, 14** (activity-only days; nothing to produce unless the team adds teaching content).
- **Route coverage is uneven.** Claude has route-specific required lessons on Days 1, 3, 6 only; Codex on Days 1, 3, 4, 5, 6, 8. Days 2, 10-13 are shared. Claude learners on Days 4, 5, 8 rely on shared lessons.
- Scalable Engineering lessons are ScaleFlow-specific (Next.js/FastAPI/Terraform), not Vercel + Supabase, and their quizzes and checklists are Claude-written and unreviewed. Marketing 1/3/6 likewise. **Reviewed-source check is still open**: a video should not lock in content that human review may change. Suggest producing these last.

## Formats (from the issue)
Conceptual 5-8 min; verified practical walkthrough 5-15 min; public explainer 30-60 s; course intro 1-2 min. The CSV proposes practical walkthrough for `claude-code`/`codex` lessons and conceptual for the rest.

## Proposed priority order
1. Pilot: `codex/1-install-codex-vs-code-onboarding-and-run-your-first-app` (Day 1, a Notion-imported lesson, reviewed in the Codex Days 1-6 set). Fallback: `claude-code/1-foundations-the-agentic-loop-and-cli-basics`.
2. Remaining Day 1-6 route lessons (Claude + Codex), highest drop-off risk early.
3. Shared engineering lessons Days 4-6, 8, 10, 11.
4. Marketing Days 2, 12, 13 after human review of the Claude-written quizzes.
5. Optional and electives only after launch priorities.

## Pilot brief (proposed, needs approval)
- Lesson: Codex Day 1 at LMS `d87ef96`; target 5-8 min video summarising install, onboarding and first run, with a **real screen recording** of the install/run (no invented UI).
- The lesson itself is ~120 min of work; the video is the guided intro, not a replacement.
- Public derivative (30-60 s) only if approved; public-only clips, no paid lesson content.

## Decisions needed from Hitesh (go/no-go)
1. Approve pilot lesson (Codex Day 1) or choose the fallback.
2. Budget/cost ceiling and any paid-credit approval (Google Flow credits are not assumed to equal API access).
3. Voice: Hitesh's own narration vs synthetic (requires voice licence and consent).
4. Confirm the 19 P1 set, and whether Claude-route gaps on Days 4, 5, 8 need route-specific lessons first.
5. Owner per item (column left as `TBD`).
6. Hosting: existing signed Bunny Stream, as the epic assumes.
