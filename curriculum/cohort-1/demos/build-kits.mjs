// Builds the two downloadable kits from kit/. Reproducible: fixed file order and timestamps, so a rebuild with no change gives the same bytes.
// Run: node curriculum/cohort-1/demos/build-kits.mjs   (needs the `zip` command)
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = fileURLToPath(new URL('.', import.meta.url))
const out = path.join(here, 'dist')
fs.mkdirSync(out, { recursive: true })
const copy = (src, dest) => { for (const e of fs.readdirSync(src, { withFileTypes: true })) { const s = path.join(src, e.name), d = path.join(dest, e.name); if (e.isDirectory()) { fs.mkdirSync(d, { recursive: true }); copy(s, d) } else { fs.mkdirSync(path.dirname(d), { recursive: true }); fs.copyFileSync(s, d) } } }
const walk = (d, base = d) => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name), base) : [path.relative(base, path.join(d, e.name))]).sort()

for (const [track, file] of [['claude-code', 'claude-code-demo-kit.zip'], ['codex', 'codex-demo-kit.zip']]) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kit-'))
  const root = path.join(tmp, 'demo-kit'); fs.mkdirSync(root)
  copy(path.join(here, 'kit/shared'), root); copy(path.join(here, 'kit', track), root)
  fs.writeFileSync(path.join(root, 'README.txt'), `AIPE Labs Cohort 1 · Day 7 demo kit (${track === 'codex' ? 'Codex' : 'Claude Code'})\n\nFrom your product repo root:\n  cp -Rn <this folder>/. .\n  node scripts/demo-verify.mjs\n\nFollow the lesson stage by stage. Replace every <fill: ...> with real values.\nThe checker never changes your repo and never prints secret values.\n`)
  const files = walk(root)
  for (const f of files) fs.utimesSync(path.join(root, f), new Date('2026-01-01T00:00:00Z'), new Date('2026-01-01T00:00:00Z'))
  const dest = path.join(out, file); fs.rmSync(dest, { force: true })
  execFileSync('zip', ['-X', '-q', dest, ...files.map(f => path.join('demo-kit', f))], { cwd: tmp })
  fs.rmSync(tmp, { recursive: true })
  console.log(`${file}: ${files.length + 0} files`)
}
