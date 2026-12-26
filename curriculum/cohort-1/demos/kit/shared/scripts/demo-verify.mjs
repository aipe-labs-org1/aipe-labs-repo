#!/usr/bin/env node
// AIPE Labs Cohort 1 · Day 7 demo self-check. Zero dependencies, Node 18+.
// Run from the root of YOUR product repo:
//   node scripts/demo-verify.mjs            file checks only
//   node scripts/demo-verify.mjs --run      also runs your `npm test`
//   node scripts/demo-verify.mjs --online   also opens the live URL from docs/demo/walkthrough.md
//   node scripts/demo-verify.mjs --json     machine-readable output
//   node scripts/demo-verify.mjs --track claude|codex   (default: guessed from CLAUDE.md / AGENTS.md)
//
// PASS      verified by this script from your repo
// ATTESTED  you wrote the evidence down; the script can only check that it is filled in
// FAIL      missing or wrong. Each FAIL says what to fix.
// Exit code 1 if anything FAILs. Nothing is changed, installed or sent anywhere (except --online, one GET).
import { execFileSync, spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const argv = process.argv.slice(2)
const flag = n => argv.includes(`--${n}`)
const opt = n => { const i = argv.indexOf(`--${n}`); return i >= 0 ? argv[i + 1] : undefined }
const root = path.resolve(opt('root') ?? process.cwd())
const at = (...p) => path.join(root, ...p)
const exists = (...p) => fs.existsSync(at(...p))
const read = (...p) => (exists(...p) ? fs.readFileSync(at(...p), 'utf8') : '')
const git = (...a) => { try { return execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() } catch { return null } }
const lines = s => s.split('\n').filter(l => l.trim())
const listDir = (...p) => (fs.existsSync(at(...p)) ? fs.readdirSync(at(...p)) : [])
const TODO = /\b(TODO|TBD|FIXME)\b|<fill[^>]*>|\{\{[^}]*\}\}/i

const track = opt('track') ?? (exists('CLAUDE.md') && !exists('AGENTS.md') ? 'claude' : exists('AGENTS.md') && !exists('CLAUDE.md') ? 'codex' : exists('.claude') ? 'claude' : 'codex')
const results = []
const add = (id, day, concept, status, detail, fix = '') => results.push({ id, day, concept, status, detail, fix })

function frontmatter(text) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text)
  if (!m) return null
  const data = {}
  let key = null
  for (const line of m[1].split('\n')) {
    const kv = /^([A-Za-z-]+):\s*(.*)$/.exec(line)
    if (kv) { key = kv[1]; data[key] = kv[2].trim() } else if (key && /^\s+\S/.test(line)) data[key] += ' ' + line.trim() // folded value
  }
  return { data, body: m[2] }
}

// 1 · Git baseline (Day 1)
const commits = git('rev-list', '--count', 'HEAD')
add('git', 1, 'A git repository with history', commits && Number(commits) >= 1 ? 'PASS' : 'FAIL',
  commits ? `${commits} commit(s)` : 'not a git repository, or no commits yet', 'Run `git init`, then commit your work.')

// 2 · Instructions file (Days 1–2)
const instrFile = track === 'claude' ? 'CLAUDE.md' : 'AGENTS.md'
{
  const t = read(instrFile)
  const n = lines(t).length
  const needHeads = track === 'codex' ? ['Scope', 'Architecture', 'Working agreement', 'Quality gates', 'Security', 'Git'] : ['Commands', 'Conventions']
  const missing = needHeads.filter(h => !new RegExp(`^#{1,3}\\s+.*${h}`, 'im').test(t))
  const hasCmd = /\b(npm (run )?\w+|pnpm \w+|yarn \w+|make \w+|pytest|node --test|go test|cargo test)\b/.test(t)
  const hasBoundary = /\b(never|do not|don't|must not|ask before)\b/i.test(t)
  const problems = []
  if (!t) problems.push(`${instrFile} is missing`)
  else {
    if (n > 150) problems.push(`${n} lines; keep it under 150 so it stays high-signal`)
    if (missing.length) problems.push(`missing section(s): ${missing.join(', ')}`)
    if (!hasCmd) problems.push('no runnable command (install, test, lint, build)')
    if (!hasBoundary) problems.push('no boundary (what the agent must never do or must ask about)')
    if (TODO.test(t)) problems.push('still has TODO / placeholder text')
  }
  add('instructions', '1–2', `${instrFile}: lean, with commands and boundaries`, problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join('; ') : `${n} lines`,
    `Start from the kit's ${instrFile}.template and replace every placeholder with a real value from your repo.`)
}

// 3 · Skill (Day 3)
{
  const base = track === 'claude' ? ['.claude', 'skills'] : ['.agents', 'skills']
  const found = listDir(...base).filter(d => exists(...base, d, 'SKILL.md'))
  const bad = []
  const good = []
  for (const d of found) {
    const fm = frontmatter(read(...base, d, 'SKILL.md'))
    if (!fm) { bad.push(`${d}: no frontmatter`); continue }
    if (fm.data.name !== d) bad.push(`${d}: name "${fm.data.name}" must equal the folder name`)
    else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(d)) bad.push(`${d}: use lowercase-hyphenated names`)
    else if ((fm.data.description ?? '').length < 60) bad.push(`${d}: description is too short for the agent to know when to use it (60+ characters)`)
    else if (!fm.body.trim() || TODO.test(fm.body)) bad.push(`${d}: empty body or placeholder text`)
    else good.push(d)
  }
  add('skill', 3, `A valid reusable skill in ${base.join('/')}/`, good.length ? 'PASS' : 'FAIL',
    good.length ? `${good.join(', ')}${bad.length ? ` (also invalid: ${bad.join('; ')})` : ''}` : bad.join('; ') || 'no skill folders found',
    `Copy the kit skill into ${base.join('/')}/<name>/SKILL.md. Folder name = name in frontmatter.`)
}

// 4 · Tools (Day 4): MCP, plus a checked page or route
{
  const evidence = read('docs', 'demo', 'evidence.md')
  const mcpFile = exists('.mcp.json') ? (() => { try { return Object.keys(JSON.parse(read('.mcp.json')).mcpServers ?? {}) } catch { return null } })() : []
  const mcpLine = (evidence.match(/^- \[x\] MCP:.*$/im) ?? [''])[0]
  const attested = /\S/.test(mcpLine) && /https?:\/\//.test(mcpLine) && !TODO.test(mcpLine)
  const mcpFix = track === 'claude'
    ? 'Run `claude mcp add --transport http claude-code-docs https://code.claude.com/docs/mcp --scope project`, use it once, then tick the line in docs/demo/evidence.md.'
    : 'Run `codex mcp add openaiDeveloperDocs --url https://developers.openai.com/mcp`, use it once, then tick the line in docs/demo/evidence.md.'
  if (mcpFile === null) add('mcp', 4, 'An MCP server connected and used', 'FAIL', '.mcp.json is not valid JSON', 'Fix the JSON, or re-run `claude mcp add ... --scope project`.')
  else if (mcpFile.length) add('mcp', 4, 'An MCP server connected and used', 'PASS', `.mcp.json lists: ${mcpFile.join(', ')}`)
  else if (attested) add('mcp', 4, 'An MCP server connected and used', 'ATTESTED', 'evidence.md names the server and a source URL it returned')
  else add('mcp', 4, 'An MCP server connected and used', 'FAIL', 'no .mcp.json and no ticked "- [x] MCP: <server> | <what it returned> | <source URL>" line in docs/demo/evidence.md', mcpFix)
  const checkLine = (evidence.match(/^- \[x\] (Page|Route|Console)( check)?:.*$/im) ?? [''])[0]
  const checked = /\S/.test(checkLine) && !TODO.test(checkLine)
  add('checked', 4, track === 'claude' ? 'Live page checked with /chrome (console clean)' : 'New page or route checked with curl (status codes recorded)', checked ? 'ATTESTED' : 'FAIL',
    checked ? 'evidence.md records the check' : 'no ticked "- [x] Page check:" (or Route check:) line in docs/demo/evidence.md', 'Do the check, then tick and complete the line in docs/demo/evidence.md.')
}

// 5 · Delegation (Day 5): reviewer + a triaged report
{
  let ok = false, detail = ''
  if (track === 'claude') {
    const agents = listDir('.claude', 'agents').filter(f => f.endsWith('.md'))
    const p = agents.map(f => ({ f, fm: frontmatter(read('.claude', 'agents', f)) })).filter(a => a.fm)
    const readonly = p.filter(a => a.fm.data.name && (a.fm.data.description ?? '').length >= 40 && a.fm.data.tools && !/\b(Edit|Write|MultiEdit|NotebookEdit|Bash)\b/.test(a.fm.data.tools))
    ok = readonly.length > 0
    detail = ok ? `read-only subagent(s): ${readonly.map(a => a.fm.data.name).join(', ')}` : p.length ? 'a subagent exists but it has no `tools:` allowlist, or it can edit or run shell commands' : 'no .claude/agents/*.md'
  } else {
    const roles = listDir('docs', 'agent-roles').filter(f => f.endsWith('.md'))
    const ro = roles.filter(f => /do not edit/i.test(read('docs', 'agent-roles', f)))
    ok = ro.length >= 2
    detail = ok ? `read-only roles: ${ro.join(', ')}` : `${ro.length} read-only role file(s) in docs/agent-roles (need security and QA, each saying "Do not edit files")`
  }
  add('reviewer', 5, track === 'claude' ? 'A read-only subagent' : 'Read-only security and QA roles', ok ? 'PASS' : 'FAIL', detail, 'Copy the kit files for this stage.')
  const rev = read('docs', 'demo', 'review.md')
  const refs = (rev.match(/[\w./-]+\.\w{1,5}(:\d+)?/g) ?? []).filter(x => x.includes('/') || x.includes(':')).length
  const triage = /triage|decision|accepted|fixed|deferred/i.test(rev)
  const revProblems = []
  if (!rev) revProblems.push('docs/demo/review.md is missing')
  else { if (refs < 1) revProblems.push('no finding cites a file (path or path:line)'); if (!triage) revProblems.push('no triage (fixed / accepted / deferred)'); if (TODO.test(rev)) revProblems.push('placeholder text left in') }
  add('review', 5, 'An independent review, triaged by you', revProblems.length ? 'FAIL' : 'PASS', revProblems.length ? revProblems.join('; ') : `${refs} file reference(s) and a triage`, 'Run the reviewer on your diff, paste its findings, mark each fixed / accepted / deferred.')
}

// 6 · Guardrails: Claude settings + hook, Codex CI (Days 1, 5, 6)
if (track === 'claude') {
  let s = null, err = ''
  try { s = JSON.parse(read('.claude', 'settings.json') || 'null') } catch (e) { err = e.message }
  const deny = (s?.permissions?.deny ?? []).some(r => /^Read\(.*\.env/.test(r))
  const hooks = Object.keys(s?.hooks ?? {})
  const problems = []
  if (!s) problems.push(err ? `settings.json is not valid JSON (${err})` : '.claude/settings.json is missing')
  else { if (!deny) problems.push('no deny rule for reading .env (e.g. "Read(./.env)")'); if (!hooks.some(h => ['SubagentStop', 'Stop', 'PreToolUse', 'PostToolUse'].includes(h))) problems.push('no hook defined (e.g. SubagentStop)') }
  add('guardrails', '1, 5', 'Deny rule for secrets + at least one hook', problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join('; ') : `deny .env · hooks: ${hooks.join(', ')}`, 'Copy the kit .claude/settings.json.')
} else {
  const wf = listDir('.github', 'workflows').filter(f => /\.ya?ml$/.test(f)).map(f => ({ f, t: read('.github', 'workflows', f) }))
  const good = wf.find(w => /permissions:\s*\n\s+contents:\s*read/.test(w.t) && /npm (run )?test|npm ci|pnpm|yarn/.test(w.t) && !/pull_request_target/.test(w.t))
  add('guardrails', 6, 'CI with read-only permissions that runs your tests', good ? 'PASS' : 'FAIL', good ? good.f : wf.length ? 'a workflow exists but lacks `permissions: contents: read`, a test step, or uses pull_request_target' : 'no .github/workflows/*.yml', 'Copy the kit .github/workflows/ci.yml and match your Node version and scripts.')
}

// 7 · Parallel work (Day 6): two worktree branches merged (or still checked out)
{
  const wt = (git('worktree', 'list') ?? '').split('\n').filter(Boolean).length
  const merges = Number(git('rev-list', '--merges', '--count', 'HEAD') ?? 0)
  const ok = merges >= 2 || wt >= 3
  add('parallel', 6, 'Two parallel worktree branches merged', ok ? 'PASS' : 'FAIL', `${merges} merge commit(s), ${wt} worktree(s)`,
    'Build the feature and its tests in two worktrees, then from the main checkout run `git merge --no-ff <branch>` for each (--no-ff keeps the merge visible).')
}

// 8 · Gates (Day 7)
{
  let pkg = null; try { pkg = JSON.parse(read('package.json') || 'null') } catch { /* reported below */ }
  const hasTest = !!pkg?.scripts?.test
  if (flag('run')) {
    if (!hasTest) add('gates', 7, 'Your test script passes', 'FAIL', 'package.json has no "test" script', 'Add one (Day 4), then re-run with --run.')
    else {
      const r = spawnSync('npm', ['test', '--silent'], { cwd: root, encoding: 'utf8', shell: process.platform === 'win32', timeout: 10 * 60 * 1000 })
      add('gates', 7, 'Your test script passes', r.status === 0 ? 'PASS' : 'FAIL', `npm test exited ${r.status}`, r.status === 0 ? '' : (r.stdout + r.stderr).trim().split('\n').slice(-5).join(' | '))
    }
  } else add('gates', 7, 'A test script exists (run it with --run)', hasTest ? 'PASS' : 'FAIL', hasTest ? `"${pkg.scripts.test}" (not executed: add --run)` : 'package.json has no "test" script', 'Add a test script (Day 4).')
}

// 9 · Harness and decision (Day 7)
{
  const p = read('docs', 'demo', 'PROGRESS.md')
  const decision = /release decision:\s*(hold|restricted pilot|proceed)\b/i.exec(p)
  const sect = ['Done', 'Next', 'Risks'].filter(h => !new RegExp(`^#{1,3}\\s+${h}`, 'im').test(p))
  const problems = []
  if (!p) problems.push('docs/demo/PROGRESS.md is missing')
  else { if (sect.length) problems.push(`missing section(s): ${sect.join(', ')}`); if (!decision) problems.push('no "Release decision: hold | restricted pilot | proceed" line'); if (TODO.test(p)) problems.push('placeholder text left in') }
  add('progress', 7, 'A progress file with a release decision', problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join('; ') : `Release decision: ${decision[1].toLowerCase()}`, 'Fill in docs/demo/PROGRESS.md from the kit. A hold is a valid decision; a blank is not.')
}

// 10 · Walkthrough (Day 7): five timed segments, a live URL, fits in three minutes
let liveUrl = null
{
  const w = read('docs', 'demo', 'walkthrough.md')
  const segs = ['0:00', '0:20', '1:30', '2:10', '2:40'].filter(t => w.includes(t))
  const url = (process.env.DEMO_VERIFY_ALLOW_LOCAL === '1' ? /https?:\/\/[^\s)>"']+/ : /https?:\/\/(?!localhost|127\.|0\.0\.0\.0)[^\s)>"']+/).exec(w) // the env var is for this kit's own tests
  liveUrl = url ? url[0] : null
  const words = (w.replace(/<!--[\s\S]*?-->/g, '').match(/\b[\w'’-]+\b/g) ?? []).length
  const problems = []
  if (!w) problems.push('docs/demo/walkthrough.md is missing')
  else { if (segs.length < 5) problems.push(`only ${segs.length} of 5 timed segments (0:00, 0:20, 1:30, 2:10, 2:40)`); if (!url) problems.push('no public URL (localhost does not count)'); if (words > 520) problems.push(`${words} words is more than fits in 3 minutes of speech`); if (TODO.test(w)) problems.push('placeholder text left in') }
  add('walkthrough', 7, '3-minute walkthrough script with a live URL', problems.length ? 'FAIL' : 'PASS', problems.length ? problems.join('; ') : `${words} words, ${liveUrl}`, 'Use docs/demo/walkthrough.md from the kit; read it aloud once with a timer.')
}
if (track === 'codex') {
  const t = read('docs', 'demo', 'PROGRESS.md') + read('docs', 'demo', 'walkthrough.md')
  add('prs', 6, 'Pull requests that show the agent work', /github\.com\/[\w.-]+\/[\w.-]+\/pull(s|\/\d+)/.test(t) ? 'PASS' : 'FAIL', 'looks for a GitHub pull request or pull-request-list link', 'Add the link to your PR list (or the merged PRs) in PROGRESS.md or the walkthrough.')
}

// 11 · No secrets in git (Days 1, 5)
{
  const tracked = (git('ls-files') ?? '').split('\n').filter(Boolean)
  const envs = tracked.filter(f => /(^|\/)\.env(\.|$)/.test(f) && !/\.(example|sample|template)$/.test(f))
  const patterns = /(sk-[A-Za-z0-9_-]{20,}|AKIA[0-9A-Z]{16}|gh[pousr]_[A-Za-z0-9]{30,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|xox[abp]-[A-Za-z0-9-]{10,})/
  const hits = []
  for (const f of tracked) {
    if (/\.(png|jpe?g|gif|ico|pdf|zip|woff2?|lock)$/.test(f) || /package-lock\.json$/.test(f)) continue
    let t = ''; try { t = fs.readFileSync(at(f), 'utf8') } catch { continue }
    if (t.length > 400_000) continue
    if (patterns.test(t)) hits.push(f)
  }
  const bad = [...envs.map(f => `${f} is tracked`), ...hits.map(f => `possible secret in ${f}`)]
  add('secrets', '1, 5', 'No secrets in git', bad.length ? 'FAIL' : 'PASS', bad.length ? bad.join('; ') : `${tracked.length} tracked file(s) scanned`, 'Remove the file from git, rotate the credential (assume it leaked), and add it to .gitignore. Values are never printed here.')
}

// 12 · Live URL answers (--online only)
if (flag('online')) {
  if (!liveUrl) add('online', 7, 'The live URL answers', 'FAIL', 'no URL found in docs/demo/walkthrough.md')
  else {
    try {
      const res = await fetch(liveUrl, { redirect: 'follow', signal: AbortSignal.timeout(15000) })
      add('online', 7, 'The live URL answers', res.ok ? 'PASS' : 'FAIL', `GET ${new URL(liveUrl).host} → ${res.status}`, 'Open the URL in a private window and fix the first step that fails.')
    } catch (e) { add('online', 7, 'The live URL answers', 'FAIL', `${new URL(liveUrl).host}: ${e.cause?.code ?? e.message}`, 'Check the deployment, then re-run.') }
  }
}

if (flag('json')) console.log(JSON.stringify({ track, root: path.basename(root), results }, null, 2))
else {
  const mark = { PASS: '✓ PASS    ', ATTESTED: '~ ATTESTED', FAIL: '✗ FAIL    ' }
  console.log(`\nAIPE Labs · Day 7 demo check · ${track === 'claude' ? 'Claude Code' : 'Codex'} track · ${path.basename(root)}\n`)
  for (const r of results) {
    console.log(`${mark[r.status]} Day ${String(r.day).padEnd(4)} ${r.concept}`)
    console.log(`            ${r.detail}`)
    if (r.status === 'FAIL' && r.fix) console.log(`            → ${r.fix}`)
  }
  const n = s => results.filter(r => r.status === s).length
  console.log(`\n${n('PASS')} passed · ${n('ATTESTED')} attested · ${n('FAIL')} failed${flag('run') ? '' : ' · tests not run (add --run)'}${flag('online') ? '' : ' · URL not opened (add --online)'}`)
  if (n('ATTESTED')) console.log('ATTESTED means you wrote the evidence down. Be ready to show it live in the demo.')
}
process.exit(results.some(r => r.status === 'FAIL') ? 1 : 0)
