# Curriculum

Source of truth for the 14-day cohort. Lessons are authored in Notion today (four topics: Claude Code, Codex, Marketing for Founders, Scalable Engineering) and rendered in the LMS from `content/` in `aipe-landing-lms`.

## Classification

Every lesson carries front matter used by the LMS and the `/admin/content` tracker:

| Field | Values |
|---|---|
| `type` | `text`, `video` (Loom: `videoId: "loom:<id>"`, also `youtube:<id>` or a Bunny GUID) |
| `category` | `setup`, `concepts`, `build`, `deploy`, `launch`, `demo` |
| `stack` | `vercel-supabase`, `firebase-gcp`, `any` |
| `status` | `draft`, `ready` |

## Notion to LMS checklist (per topic)

- [ ] Export the Notion pages and split into one lesson per day
- [ ] Add front matter above, one `BuildTask` and one `DoneWhen` per lesson
- [ ] Record Looms for the video lessons and add their ids
- [ ] Mark `status: ready` and check `/admin/content` shows no unclassified lessons

Topics: `claude-code`, `codex`, `marketing`, `scalable-engineering`.
