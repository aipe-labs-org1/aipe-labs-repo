// Tests for the Day 7 demo kit. They play a cohort member: build a small repo, apply the kit, run the same
// git commands the runbook gives, fill the templates, and check the verifier goes from red to green.
// Run: node --test curriculum/cohort-1/demos/test/demo-verify.test.mjs   (needs git and Node 18+; no network, no AI)
import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync, spawn, spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const KIT = fileURLToPath(new URL('../kit/', import.meta.url))
const VERIFY = path.join(KIT, 'shared/scripts/demo-verify.mjs')
const G = ['-c', 'user.email=member@example.org', '-c', 'user.name=Cohort Member']
const git = (cwd, ...a) => execFileSync('git', [...G, ...a], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()

function copyDir(src, dest) {
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dest, e.name.replace(/\.template$/, ''))
    if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copyDir(s, d) } else { fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d) }
  }
}
const SAMPLE = { 'path/to/file.ts:12': 'src/app.js:12', 'https://your-pilot-url': 'https://demo.example.org/app', 'hold | restricted pilot | proceed': 'restricted pilot', 'source URL it cited': 'https://code.claude.com/docs/en/mcp', 'link to your merged pull requests': 'https://github.com/example/demo/pulls?q=is%3Apr' }
function fillFile(file) {
  let t = fs.readFileSync(file, 'utf8')
  t = t.replace(/<fill: ([^>]*)>/g, (_, inner) => { const k = Object.keys(SAMPLE).find(k => inner.includes(k)); return k ? SAMPLE[k] : inner.length > 28 ? inner.split(',')[0].replace(/^e\.g\. /, '') : `sample ${inner}` })
  t = t.replace(/^(\s*)- \[ \]/gm, '$1- [x]')
  fs.writeFileSync(file, t)
}
function walk(dir, out = []) { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name); if (e.name === '.git') continue; e.isDirectory() ? walk(p, out) : out.push(p) } return out }

/** A product repo like a cohort member's: a script, a passing test and a package.json with a test script. */
function newProduct(track) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `demo-${track}-`))
  git(dir, 'init', '-q', '-b', 'main')
  fs.mkdirSync(path.join(dir, 'src'))
  fs.writeFileSync(path.join(dir, 'src/app.js'), 'export const add = (a, b) => a + b\n')
  fs.writeFileSync(path.join(dir, 'app.test.js'), "import test from 'node:test'\nimport assert from 'node:assert/strict'\nimport { add } from './src/app.js'\ntest('add', () => assert.equal(add(2, 3), 5))\n")
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify({ name: 'demo', type: 'module', scripts: { test: 'node --test' } }, null, 2))
  fs.writeFileSync(path.join(dir, '.gitignore'), '.env\n.claude/demo-log.txt\n')
  git(dir, 'add', '.'); git(dir, 'commit', '-q', '-m', 'init')
  return dir
}
function applyKit(dir, track) {
  copyDir(path.join(KIT, 'shared'), dir)
  copyDir(path.join(KIT, track === 'claude' ? 'claude-code' : 'codex'), dir)
}
function fillAll(dir) { for (const f of walk(dir)) if (/\.(md|yml)$/.test(f) && !f.includes('node_modules') && !/SKILL\.md$/.test(f) && !f.includes('agent-roles') && !f.includes('agents/')) fillFile(f) }
/** The runbook's Day 6 step: feature and tests in two worktrees, merged with --no-ff. */
function parallelWork(dir) {
  const feat = path.join(dir, '..', path.basename(dir) + '-feature'), tests = path.join(dir, '..', path.basename(dir) + '-tests')
  git(dir, 'worktree', 'add', '-q', '-b', 'worktree-feature-demo', feat)
  git(dir, 'worktree', 'add', '-q', '-b', 'worktree-tests-demo', tests)
  fs.writeFileSync(path.join(feat, 'src/feature.js'), 'export const double = n => n * 2\n'); git(feat, 'add', '.'); git(feat, 'commit', '-q', '-m', 'feature')
  fs.writeFileSync(path.join(tests, 'feature.test.js'), "import test from 'node:test'\nimport assert from 'node:assert/strict'\nimport { double } from './src/feature.js'\ntest('double', () => assert.equal(double(2), 4))\n"); git(tests, 'add', '.'); git(tests, 'commit', '-q', '-m', 'tests')
  git(dir, 'merge', '--no-ff', '-q', '-m', 'merge feature', 'worktree-feature-demo')
  git(dir, 'merge', '--no-ff', '-q', '-m', 'merge tests', 'worktree-tests-demo')
  git(dir, 'worktree', 'remove', '--force', feat); git(dir, 'worktree', 'remove', '--force', tests)
}
// The tests run under `node --test`; a nested `npm test` would inherit this and stop behaving like a normal run.
const cleanEnv = (extra = {}) => { const e = { ...process.env, ...extra }; delete e.NODE_TEST_CONTEXT; return e }
function verify(dir, ...args) {
  const r = spawnSync(process.execPath, [VERIFY, '--json', ...args], { cwd: dir, encoding: 'utf8', env: cleanEnv() })
  const out = JSON.parse(r.stdout || '{}')
  return { status: r.status, by: Object.fromEntries((out.results ?? []).map(x => [x.id, x])), out }
}
const readyRepo = track => { const d = newProduct(track); applyKit(d, track); fillAll(d); parallelWork(d); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'demo docs'); return d }

for (const track of ['claude', 'codex']) {
  test(`${track}: untouched kit is red, finished kit is green (the member journey)`, () => {
    const d = newProduct(track); applyKit(d, track)
    const red = verify(d, '--track', track)
    assert.equal(red.status, 1)
    for (const id of ['instructions', 'review', 'progress', 'walkthrough', 'parallel', 'mcp', 'checked']) assert.equal(red.by[id].status, 'FAIL', `${id} must fail on the raw templates`)
    assert.equal(red.by.skill.status, 'PASS', 'the kit skill is valid as shipped')
    assert.equal(red.by.reviewer.status, 'PASS', 'the kit reviewer is valid as shipped')
    assert.equal(red.by.guardrails.status, 'PASS', 'the kit guardrails are valid as shipped')

    fillAll(d); parallelWork(d); git(d, 'add', '-A'); git(d, 'commit', '-q', '-m', 'demo')
    const green = verify(d, '--track', track, '--run')
    assert.deepEqual(Object.values(green.by).filter(r => r.status === 'FAIL'), [], 'nothing fails once the work is done')
    assert.equal(green.status, 0)
    assert.equal(green.by.gates.status, 'PASS')
    assert.equal(green.by.checked.status, 'ATTESTED', 'self-reported checks are never shown as PASS')
    assert.equal(green.by.parallel.status, 'PASS')
  })
}

test('track is guessed from the instructions file', () => {
  const c = newProduct('claude'); applyKit(c, 'claude'); const x = newProduct('codex'); applyKit(x, 'codex')
  assert.equal(spawnSync(process.execPath, [VERIFY, '--json'], { cwd: c, encoding: 'utf8' }).stdout.includes('"track": "claude"'), true)
  assert.equal(spawnSync(process.execPath, [VERIFY, '--json'], { cwd: x, encoding: 'utf8' }).stdout.includes('"track": "codex"'), true)
})

test('parallel work: one merge or no worktrees is not enough; two --no-ff merges are', () => {
  const d = newProduct('claude'); applyKit(d, 'claude')
  assert.equal(verify(d, '--track', 'claude').by.parallel.status, 'FAIL')
  git(d, 'checkout', '-q', '-b', 'f1'); fs.writeFileSync(path.join(d, 'a.txt'), 'a'); git(d, 'add', '.'); git(d, 'commit', '-q', '-m', 'a'); git(d, 'checkout', '-q', 'main'); git(d, 'merge', '--no-ff', '-q', '-m', 'm1', 'f1')
  assert.equal(verify(d, '--track', 'claude').by.parallel.status, 'FAIL', 'one merge')
  git(d, 'checkout', '-q', '-b', 'f2'); fs.writeFileSync(path.join(d, 'b.txt'), 'b'); git(d, 'add', '.'); git(d, 'commit', '-q', '-m', 'b'); git(d, 'checkout', '-q', 'main'); git(d, 'merge', '--no-ff', '-q', '-m', 'm2', 'f2')
  assert.equal(verify(d, '--track', 'claude').by.parallel.status, 'PASS', 'two merges')
})

test('secrets: a tracked .env or a key-shaped string fails; values are never printed', () => {
  const d = readyRepo('claude')
  assert.equal(verify(d).by.secrets.status, 'PASS')
  fs.writeFileSync(path.join(d, '.env'), 'API_KEY=hunter2\n'); git(d, 'add', '-f', '.env'); git(d, 'commit', '-q', '-m', 'oops')
  let r = verify(d); assert.equal(r.by.secrets.status, 'FAIL'); assert.match(r.by.secrets.detail, /\.env is tracked/); assert.ok(!JSON.stringify(r.out).includes('hunter2'))
  git(d, 'rm', '-q', '--cached', '.env'); fs.writeFileSync(path.join(d, 'src/config.js'), 'export const k = "sk-' + 'a'.repeat(30) + '"\n'); git(d, 'add', '.'); git(d, 'commit', '-q', '-m', 'key')
  r = verify(d); assert.equal(r.by.secrets.status, 'FAIL'); assert.match(r.by.secrets.detail, /src\/config\.js/); assert.ok(!JSON.stringify(r.out).includes('a'.repeat(30)))
})

test('claude guardrails: no .env deny rule, no hook, or broken JSON each fail', () => {
  const d = readyRepo('claude'); const f = path.join(d, '.claude/settings.json'); const good = JSON.parse(fs.readFileSync(f, 'utf8'))
  const check = (obj, re) => { fs.writeFileSync(f, typeof obj === 'string' ? obj : JSON.stringify(obj)); const g = verify(d).by.guardrails; assert.equal(g.status, 'FAIL'); assert.match(g.detail, re) }
  check({ ...good, permissions: { deny: ['Read(./notes.txt)'] } }, /deny rule/)
  check({ permissions: good.permissions }, /no hook/)
  check('{ not json', /not valid JSON/)
  fs.writeFileSync(f, JSON.stringify(good)); assert.equal(verify(d).by.guardrails.status, 'PASS')
})

test('claude subagent must be a read-only reviewer with an allowlist', () => {
  const d = readyRepo('claude'); const f = path.join(d, '.claude/agents/demo-reviewer.md'); const good = fs.readFileSync(f, 'utf8')
  for (const bad of [good.replace('tools: Read, Grep, Glob', 'tools: Read, Grep, Glob, Bash'), good.replace('tools: Read, Grep, Glob', 'tools: Read, Edit'), good.replace(/^tools:.*\n/m, '')]) {
    fs.writeFileSync(f, bad); assert.equal(verify(d).by.reviewer.status, 'FAIL')
  }
  fs.writeFileSync(f, good); assert.equal(verify(d).by.reviewer.status, 'PASS')
})

test('skills: folder name must match, description must be useful, body must be real', () => {
  const d = readyRepo('codex'); const dir = path.join(d, '.agents/skills/verify-demo'); const f = path.join(dir, 'SKILL.md'); const good = fs.readFileSync(f, 'utf8')
  fs.writeFileSync(f, good.replace('name: verify-demo', 'name: something-else')); assert.match(verify(d).by.skill.detail, /must equal the folder name/)
  fs.writeFileSync(f, good.replace(/description: .*/, 'description: does stuff')); assert.match(verify(d).by.skill.detail, /description is too short/)
  fs.writeFileSync(f, '---\nname: verify-demo\ndescription: ' + 'x'.repeat(70) + '\n---\n'); assert.match(verify(d).by.skill.detail, /empty body/)
  fs.writeFileSync(f, good); assert.equal(verify(d).by.skill.status, 'PASS')
})

test('codex CI must be read-only, run tests and avoid pull_request_target', () => {
  const d = readyRepo('codex'); const f = path.join(d, '.github/workflows/ci.yml'); const good = fs.readFileSync(f, 'utf8')
  for (const bad of [good.replace(/permissions:\n  contents: read\n/, ''), good.replace('pull_request:', 'pull_request_target:'), good.replace(/ *- run: npm ci\n/, '').replace(/ *- run: npm test\n/, '')]) { fs.writeFileSync(f, bad); assert.equal(verify(d).by.guardrails.status, 'FAIL') }
  fs.writeFileSync(f, good); assert.equal(verify(d).by.guardrails.status, 'PASS')
})

test('codex needs a pull request link; AGENTS.md needs all six sections', () => {
  const d = readyRepo('codex')
  const p = path.join(d, 'docs/demo/PROGRESS.md'); const pt = fs.readFileSync(p, 'utf8')
  fs.writeFileSync(p, pt.replace(/https:\/\/github\.com\S+/, 'soon')); assert.equal(verify(d).by.prs.status, 'FAIL'); fs.writeFileSync(p, pt)
  const a = path.join(d, 'AGENTS.md'); const at = fs.readFileSync(a, 'utf8')
  fs.writeFileSync(a, at.replace(/^## Security and safety[\s\S]*?(?=^## Git)/m, '')); assert.match(verify(d).by.instructions.detail, /missing section\(s\): Security/)
})

test('instructions file: too long, no command, no boundary, leftover placeholder all fail', () => {
  const d = readyRepo('claude'); const f = path.join(d, 'CLAUDE.md'); const good = fs.readFileSync(f, 'utf8')
  const fail = (text, re) => { fs.writeFileSync(f, text); const r = verify(d).by.instructions; assert.equal(r.status, 'FAIL'); assert.match(r.detail, re) }
  fail(good + '\n- filler\n'.repeat(150), /lines; keep it under 150/)
  fail('# X\n## Commands\n- do things\n## Conventions\n- Never leak keys\n', /no runnable command/)
  fail('# X\n## Commands\n- `npm test`\n## Conventions\n- be nice\n', /no boundary/)
  fail(good + '\n- TODO fill this\n', /placeholder/)
  fs.writeFileSync(f, good); assert.equal(verify(d).by.instructions.status, 'PASS')
})

test('walkthrough: missing timings, localhost URL, too many words, placeholders all fail', () => {
  const d = readyRepo('claude'); const f = path.join(d, 'docs/demo/walkthrough.md'); const good = fs.readFileSync(f, 'utf8')
  const fail = (text, re) => { fs.writeFileSync(f, text); const r = verify(d).by.walkthrough; assert.equal(r.status, 'FAIL'); assert.match(r.detail, re) }
  fail(good.replace('**2:10', '**x'), /4 of 5 timed segments/)
  fail(good.replace(/https:\/\/demo\.example\.org\/app/, 'http://localhost:3000'), /no public URL/)
  fail(good + ' word'.repeat(600), /more than fits in 3 minutes/)
  fail(good + '\n<fill: more>', /placeholder/)
  fs.writeFileSync(f, good); assert.equal(verify(d).by.walkthrough.status, 'PASS')
})

test('progress: needs sections and an explicit release decision; hold is valid', () => {
  const d = readyRepo('claude'); const f = path.join(d, 'docs/demo/PROGRESS.md'); const good = fs.readFileSync(f, 'utf8')
  fs.writeFileSync(f, good.replace(/Release decision:.*/, 'Release decision: maybe')); assert.match(verify(d).by.progress.detail, /no "Release decision/)
  fs.writeFileSync(f, good.replace(/^## Risks[\s\S]*?(?=^## Pull)/m, '')); assert.match(verify(d).by.progress.detail, /missing section\(s\): Risks/)
  fs.writeFileSync(f, good.replace(/Release decision:.*/, 'Release decision: hold')); assert.equal(verify(d).by.progress.status, 'PASS')
})

test('review: needs a file reference and a triage', () => {
  const d = readyRepo('claude'); const f = path.join(d, 'docs/demo/review.md')
  fs.writeFileSync(f, '# Review\nLooks fine to me.\n'); assert.equal(verify(d).by.review.status, 'FAIL')
  fs.writeFileSync(f, '# Review\n| 1 | high | src/app.js:3 | no validation | fixed | added check |\n'); assert.equal(verify(d).by.review.status, 'PASS')
})

test('evidence: unticked or placeholder lines are not accepted', () => {
  const d = readyRepo('claude'); const f = path.join(d, 'docs/demo/evidence.md')
  fs.writeFileSync(f, '- [ ] MCP: docs | answer | https://code.claude.com/docs\n- [ ] Page check: https://x.org | clean\n'); const r = verify(d); assert.equal(r.by.mcp.status, 'FAIL'); assert.equal(r.by.checked.status, 'FAIL')
  fs.writeFileSync(f, '- [x] MCP: docs | <fill: answer> | https://code.claude.com/docs\n- [x] Page check: <fill: url>\n'); const r2 = verify(d); assert.equal(r2.by.mcp.status, 'FAIL'); assert.equal(r2.by.checked.status, 'FAIL')
  fs.writeFileSync(path.join(d, '.mcp.json'), JSON.stringify({ mcpServers: { docs: { type: 'http', url: 'https://code.claude.com/docs/mcp' } } })); assert.equal(verify(d).by.mcp.status, 'PASS', 'a real .mcp.json is machine-verifiable')
})

test('gates: a failing test script fails --run; without --run nothing is executed', () => {
  const d = readyRepo('claude'); fs.writeFileSync(path.join(d, 'app.test.js'), "import test from 'node:test'\nimport assert from 'node:assert/strict'\ntest('broken', () => assert.equal(1, 2))\n")
  assert.equal(verify(d, '--run').by.gates.status, 'FAIL')
  assert.match(verify(d).by.gates.detail, /not executed/)
})

test('--online: 200 passes, 404 and unreachable fail', async () => {
  const d = readyRepo('claude'); const f = path.join(d, 'docs/demo/walkthrough.md'); const t = fs.readFileSync(f, 'utf8')
  // spawnSync blocks this process's event loop, so the stub server runs in its own process.
  const stub = spawn(process.execPath, ['-e', "require('http').createServer((q,s)=>{s.statusCode=q.url==='/missing'?404:200;s.end('ok')}).listen(0,'127.0.0.1',function(){console.log(this.address().port)})"], { stdio: ['ignore', 'pipe', 'ignore'] })
  const port = await new Promise(r => stub.stdout.once('data', b => r(String(b).trim())))
  const online = url => {
    fs.writeFileSync(f, t.replace(/https:\/\/demo\.example\.org\/app/, url))
    const p = spawnSync(process.execPath, [VERIFY, '--json', '--online'], { cwd: d, encoding: 'utf8', env: cleanEnv({ DEMO_VERIFY_ALLOW_LOCAL: '1' }) })
    return JSON.parse(p.stdout).results.find(x => x.id === 'online')
  }
  try {
    assert.equal(online(`http://127.0.0.1:${port}/`).status, 'PASS')
    assert.equal(online(`http://127.0.0.1:${port}/missing`).status, 'FAIL')
    assert.equal(online('http://127.0.0.1:1/').status, 'FAIL')
  } finally { stub.kill() }
})

test('the verifier changes nothing in the repo it checks', () => {
  const d = readyRepo('codex'); const before = git(d, 'status', '--porcelain'); const head = git(d, 'rev-parse', 'HEAD')
  verify(d, '--run'); assert.equal(git(d, 'status', '--porcelain'), before); assert.equal(git(d, 'rev-parse', 'HEAD'), head)
})
