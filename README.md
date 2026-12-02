# AI Product Engineering Labs (AIPE Labs)

**Tagline:** Build and ship your product in 14 days with Claude and Codex.
**Repository:** `aipe-labs-org1/aipe-labs-repo`: the strategy and delivery repo. The site and LMS live in [`aipe-landing-lms`](https://github.com/aipe-labs-org1/aipe-landing-lms) (formerly `aipe-labs-landing-page`).

## What we do

AIPE Labs helps people building a product, startup or business, whoever they are, ship what they wanted to build in **14 days**, using AI coding agents (**Claude Code** and **Codex**). We are launching in **India only** for now.

We provide:

- Architecture, guidance, deployment models, testing and launch help
- A GitHub-issues workflow: write the plan as issues, call them from Claude or Codex to work through them, merge and deploy
- Deployment on **Vercel + Supabase** or **Firebase + GCP**
- A custom set of **skills, prompts and agents**, shared with members after onboarding
- A small LMS (text, UI-based lessons and Loom recordings, with a progress tracker)

A product can be any software product: a SaaS, an AI product or an agentic SaaS. See `ideas/` for 15 examples.

## Purpose of this repo

The strategy and delivery source of truth: what we teach (curriculum), who it is for (company docs), what members can build (ideas), and the assets we give them (skills, prompts, agents, templates). It also holds two small free tools used for marketing. It is mostly Markdown; the only runnable code is `tools/free-leadmagnets`.

## Architecture

```text
 aipe-labs-repo (this repo)                          aipe-landing-lms
 ┌─────────────────────────────────┐   publish    ┌──────────────────────────────────┐
 │ curriculum/  ──────────────────────────────────►│ content/   (MDX lessons, LMS)    │
 │ skills/ prompts/ agents/ ──────────────────────►│ toolkit/   (member downloads)    │
 │ ideas/, company/, templates/    │              │ landing page, apply, pay, admin  │
 │ tools/free-leadmagnets (Next.js)│              └──────────────────────────────────┘
 └─────────────────────────────────┘   Notion: lessons are drafted there, then rendered in the LMS
```

| Part | What it is |
|---|---|
| `curriculum/`, `ideas/`, `company/`, `docs/`, `templates/`, `content/` | Markdown, edited by PR |
| `skills/`, `prompts/`, `agents/` | The toolkit we share with members after onboarding |
| `tools/free-leadmagnets/` | Next.js 15 + Tailwind app with the Idea Validator and Founder Launch Checklist. Client-side only: no database, auth or payments |
| `.github/` | Issue and PR templates |

Content flows one way: authored here (and in Notion), then published into `aipe-landing-lms`.

## How to interact with it

| You want to | Do this |
|---|---|
| Understand the business | Read this README, `Idea.md` and `company/` |
| Work on the curriculum or ideas | Edit `curriculum/` or `ideas/` on a branch and open a PR |
| Add a skill, prompt or agent | Add it under `skills/`, `prompts/` or `agents/`, then publish it via the LMS toolkit |
| Run the free tools or the main app | Follow **[docs/local-setup.md](docs/local-setup.md)** |
| Track work | GitHub issues in this repo and in `aipe-landing-lms` |

## Structure

```text
company/        audience and positioning
curriculum/     14-day curriculum, lesson classification, Notion-to-LMS checklist
ideas/          15 product ideas with architecture options
skills/         Claude/Codex skills shared with members
prompts/        reusable prompts shared with members
agents/         custom agents shared with members
templates/      idea-validation canvas and other templates
tools/          free tools (idea validator, launch checklist)
content/        X posts and launch copy
docs/           engineering notes, sprint plans
.github/        issue and PR templates
```

## Team

| Person | GitHub | Role |
|---|---|---|
| Hitesh | [`@hiteshiat1`](https://github.com/hiteshiat1) | Founder, architecture, product direction, review |
| Sujay | [`@Sujay0908`](https://github.com/Sujay0908) | Cloud, automation, growth engineering |
| Ruthwik | [`@ruthwiklee`](https://github.com/ruthwiklee) | Product engineering, documentation, onboarding |

## Channels

X is the discovery channel. The cohort (live sessions, Slack, the LMS) is the product. There is no separate community platform.

## GitHub operating model

GitHub is the company operating system. Every important piece of work is an issue that states: the outcome, owner, reviewer, what is in and out of scope, the evidence that proves it is done, and what X, Notion or playbook output it creates.

**Definition of Ready:** outcome clear, owner and reviewer assigned, acceptance criteria present, outputs and dependencies known, small enough to execute.

**Definition of Done:** deliverable exists, evidence attached, review completed where required, documentation updated, learning notes added, next action clear.

**Branches:** `feature/<name>`, `content/<name>`, `docs/<name>`, `fix/<name>`, `experiment/<name>`. `main` is protected; all merges go through a pull request.

**Hitesh reviews:** architecture and production deployment decisions, public positioning, security/privacy/compliance changes, anything involving payments or user data, and major changes to audience, offer or pricing.

## Working principles

1. Build publicly.
2. Every task should create reusable IP (a skill, prompt, lesson or template).
3. Teach production discipline, not just prompting.
4. Review AI-generated work like production work.
5. The first real proof is a shipped product, not a content calendar.

## Status

Preparing Cohort 1 (₹4,999, 20 seats, starting Jan 2027). Current focus: the 14-day curriculum in the LMS, the onboarding flow, and the skills/prompts/agents toolkit. See the open GitHub issues in both repos.
