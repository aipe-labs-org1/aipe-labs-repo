# Clone and run locally

`aipe-labs-repo` is mostly Markdown (strategy, curriculum, ideas, templates). The one runnable app in it is the **free tools** site in `tools/free-leadmagnets/`. The main product (landing page, applications, payments, LMS) is a separate repo, `aipe-landing-lms`, which has its own database setup.

## Clone both repos side by side

```bash
mkdir aipe && cd aipe
git clone https://github.com/aipe-labs-org1/aipe-labs-repo.git
git clone https://github.com/aipe-labs-org1/aipe-landing-lms.git
```

You need access to both on GitHub. Work in `aipe-labs-repo` for content and strategy, and in `aipe-landing-lms` for the website and LMS.

## Run the main app (landing page + LMS)

Full guide: `aipe-landing-lms/docs/local-setup.md`. Short version (Node 22.18+, PostgreSQL 15+ such as `brew install postgresql@17`):

```bash
cd aipe-landing-lms
npm install
npm run db:start      # local Postgres on port 54322, runs migrations, writes .env.local
npm run db:seed       # test applicants, members and an admin
npm run local:start   # http://localhost:3000
```

Log in at `/login` with `admin@seed.test`, `meera@seed.test` or `dev@seed.test`. The login link is printed in the server log (`npm run local -- logs`).

## Run the free tools (this repo)

Idea Validator and Founder Launch Checklist. No database, login or payments; answers stay in the browser.

```bash
cd aipe-labs-repo/tools/free-leadmagnets
nvm use                  # Node 22, from .nvmrc
npm ci
npm run dev -- -p 3001   # http://localhost:3001 (3001 so it doesn't clash with the main app on 3000)
```

| URL | Tool |
|---|---|
| `/tools/idea-validator` | AI Idea Validator |
| `/tools/launch-checklist` | Founder Launch Checklist |

Checks: `npm test` (Vitest), `npm run typecheck`, `npm run lint`, `npm run build`.

## Working on content

Docs, curriculum, ideas, skills, prompts and agents are plain Markdown: edit in your editor, no build step. Follow the branch and PR rules in the root `README.md` and `CONTRIBUTING.md`. Lessons that members see are published into `aipe-landing-lms/content/`, and downloads into `aipe-landing-lms/toolkit/` (see `curriculum/README.md`).
