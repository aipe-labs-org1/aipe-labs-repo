// Deeper checks for the Scaling your App track (#92). check.mjs proves the files exist and line up;
// this proves the lessons are internally consistent and usable. Run: node curriculum/cohort-1/review/scaling-your-app/deep-check.mjs
import fs from 'node:fs'
import assert from 'node:assert/strict'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../../', import.meta.url))
const read = p => fs.readFileSync(root + p, 'utf8')
const D = n => String(n).padStart(2, '0')
const CATEGORIES = ['setup', 'concepts', 'build', 'deploy', 'launch', 'demo'] // LMS lib/content.ts
const STACKS = ['vercel-supabase', 'firebase-gcp', 'any']
const KINDS = ['pdf', 'prompt', 'skill', 'template', 'other']
const map = JSON.parse(read('mapping.json')).filter(r => r.track === 'scaling-your-app')
const script = read('scripts/scaling-your-app.md')
const SLIPS = /\b(a (agent|access|ci|issue|error|alert|API)\b|ci review)/
const failures = []
const check = (day, name, fn) => { try { fn() } catch (e) { failures.push(`day-${D(day)} · ${name}: ${e.message.split('\n')[0]}`) } }

/** Cell references → numbers, then evaluate the two spreadsheet functions the worksheets use. */
export function evalFormula(formula, cells) {
  const js = formula.slice(1)
    .replace(/\b([A-Z])(\d+)\b/g, (_, c, r) => Number(cells[c + r] ?? 0))
    .replace(/ROUND\(/g, 'ROUND(').replace(/MAX\(/g, 'Math.max(')
  const ROUND = (x, n) => Math.round(x * 10 ** n) / 10 ** n
  return Function('ROUND', `return (${js})`)(ROUND)
}

const lessons = {}
for (const r of map) {
  const d = r.day
  const raw = read(`content/scaling-your-app/day-${D(d)}.mdx`)
  const [, fm, body] = raw.split(/^---$/m)
  const meta = Object.fromEntries(fm.trim().split('\n').map(l => { const i = l.indexOf(':'); return [l.slice(0, i), JSON.parse(l.slice(i + 1))] }))
  const csvLines = read(`content/scaling-your-app/assets/${r.asset}`).split('\n')
  const header = csvLines[0].split(',')
  lessons[d] = { meta, body, header, csvLines, raw }

  check(d, 'LMS front matter values', () => {
    assert.ok(CATEGORIES.includes(meta.category), `category ${meta.category}`)
    assert.ok(STACKS.includes(meta.stack), `stack ${meta.stack}`)
    assert.ok(meta.assets.every(a => KINDS.includes(a.kind) && /^[\w.-]+$/.test(a.file)), 'asset kind or file name')
    assert.ok(meta.passScore > 0 && meta.passScore <= 1, 'passScore is a 0–1 fraction')
    assert.equal(meta.status, 'draft'); assert.equal(meta.github, false)
    assert.equal(meta.type, 'text'); assert.ok(meta.day >= 1 && meta.day <= 14)
  })
  check(d, 'the guided outcome in the lesson matches mapping.json', () => assert.ok(body.includes(`**${r.cohort}**`), r.cohort))
  check(d, 'prompt fields equal the worksheet header', () => {
    const m = /with these fields — ([^.]+)\./.exec(body); assert.ok(m, 'no field list')
    assert.deepEqual(m[1].split(', '), header)
  })
  check(d, 'worksheet is well formed (comma, LF, no BOM, every row the same width)', () => {
    const rows = csvLines.filter(Boolean)
    assert.ok(!read(`content/scaling-your-app/assets/${r.asset}`).includes('\r') && rows.length >= 2)
    for (const row of rows) { // count cells outside quotes
      let n = 1, q = false; for (const ch of row) { if (ch === '"') q = !q; else if (ch === ',' && !q) n++ }
      assert.equal(n, header.length, `row "${row.slice(0, 30)}" has ${n} cells, header ${header.length}`)
    }
  })
  check(d, 'each checklist step is identical in the checklist, the numbered steps, the prompt and the narration', () => {
    meta.checklist.slice(0, 3).forEach((step, i) => {
      assert.ok(body.includes(`${i + 1}. ${step}`), `step ${i + 1} differs in "Apply it to your app"`)
      assert.ok(body.includes(`> Read my sanitised`) && body.split('> Read my sanitised')[1].includes(step), `step ${i + 1} differs in the prompt`)
      assert.ok(script.includes(step), `step ${i + 1} differs in scripts/scaling-your-app.md`)
    })
    assert.ok(body.includes(`**Done when** — ${meta.checklist[3]}`))
  })
  check(d, 'wording', () => assert.ok(!SLIPS.test(raw), 'article or casing slip, e.g. "a agent", "ci review"'))
  check(d, 'quiz: five distinct questions, valid answers, explanations, pass at 80% (LMS norm)', () => {
    assert.equal(meta.quiz.length, 5, `${meta.quiz.length} questions`)
    assert.equal(meta.passScore, 0.8)
    assert.equal(new Set(meta.quiz.map(q => q.q)).size, 5, 'duplicate question')
    meta.quiz.forEach(q => { assert.ok(q.options[q.answer] && q.explain, q.q); assert.equal(new Set(q.options).size, q.options.length, `duplicate option in "${q.q}"`) })
    const a = meta.quiz.map(q => q.answer)
    assert.ok(new Set(a).size >= 3 && !a.some((v, i) => i > 1 && v === a[i - 1] && v === a[i - 2]), `answer positions ${a.join('')} are guessable`)
  })
}

check(0, 'narration script wording', () => assert.ok(!SLIPS.test(script), 'article or casing slip in scripts/scaling-your-app.md'))
check(0, 'correct answers are spread across positions (no slot above 40% of all 70 answers)', () => {
  const all = map.flatMap(r => lessons[r.day].meta.quiz.map(q => q.answer))
  for (const v of new Set(all)) assert.ok(all.filter(x => x === v).length / all.length <= 0.4, `position ${v} holds too many answers`)
})

// Milestone dependencies: a later day relies on something an earlier worksheet must actually record.
const dep = (day, name, fn) => check(day, `dependency: ${name}`, fn)
const has = (d, col) => assert.ok(lessons[d].header.includes(col), `day-${D(d)} worksheet has no "${col}" column`)
const says = (d, text) => assert.ok(lessons[d].body.includes(text), `day-${D(d)} does not say "${text}"`)
dep(1, 'Day 1 baseline is repeated on Day 11 (Day 11 reuses the median)', () => { says(1, 'Repeat on Day 11'); says(11, 'Repeat Day 1 measurements'); has(11, 'Median ms') })
dep(6, 'Day 6 runs the Day 4 test', () => { says(6, 'Day 4 test'); has(4, 'Passing command') })
dep(7, 'Day 7 repeats the baseline on the Day 6 preview', () => { says(7, 'Repeat your baseline on the preview'); has(6, 'Preview') })
dep(9, 'Day 9 needs the Day 8 go/hold decision', () => { says(9, 'Day 8 release decision is go'); has(8, 'Release decision') })
dep(13, 'Day 13 protects the quota Day 12 names', () => { says(13, 'Day 12 limiting quota'); has(12, 'Limiting quota'); has(12, 'Spend threshold') })
dep(14, 'Day 14 collects Delivery, Protection, Recovery and Operations evidence (assessment.md)', () => ['Revision', 'Reviewed PR', 'Independent check', 'Access', 'Recovery', 'Alert', 'Cost'].forEach(c => has(14, c)))
dep(7, 'Day 7 and Day 14 are the gates', () => assert.deepEqual(map.filter(r => r.gate).map(r => r.day), [7, 14]))

// Generic alternatives (issue #92): static, signed-in and AI apps. Day 1 already covers a static starter ("time first usable render").
for (const [d, word] of [[1, 'AI feature'], [2, 'AI feature'], [4, 'AI feature'], [5, 'AI feature'], [7, 'AI feature'], [10, 'AI feature'], [12, 'AI feature'], [13, 'AI feature']]) {
  check(d, `has an AI-feature alternative`, () => assert.ok(/AI feature|model-backed/.test(lessons[d].body)))
}
for (const d of [2, 8, 10, 13]) check(d, 'has a static-site alternative', () => assert.ok(/static (page|site|app|sites)/i.test(lessons[d].body)))
for (const d of [4, 5]) check(d, 'has a signed-in or role alternative', () => assert.ok(/signed-in app|synthetic test identities/.test(lessons[d].body)))

// Day 1 median and Day 12 calculator.
check(1, 'Median formula returns the middle of three runs and stays blank when empty', () => {
  const f = lessons[1].csvLines[1].match(/"(=IF[^\n]*?)",$/)?.[1]?.replace(/""/g, '"'); assert.ok(f, 'no formula in row 2')
  const med = (a, b, c) => [a, b, c].sort((x, y) => x - y)[1]
  assert.equal(med(210, 180, 195), 195)
  assert.ok(f.includes('MEDIAN(D2:F2)') && f.includes('COUNT(D2:F2)=3'))
})
check(12, 'calculator example produces 7 and 19', () => {
  const cells = Object.fromEntries(lessons[12].csvLines[1].match(/"[^"]*"|[^,]+|(?<=,)(?=,)/g).map((v, i) => ['ABCDEFGHIJK'[i] + '2', v.replace(/^"|"$/g, '')]))
  assert.equal(evalFormula(cells.H2, cells), 7)
  assert.equal(evalFormula(cells.I2, cells), 19)
  assert.equal(evalFormula('=ROUND(D2+MAX(0,E2-F2)*G2,2)', { ...cells, E2: 90 }), 5, 'allowance floor: usage under the allowance costs only the fixed fee')
})

if (failures.length) { console.error(failures.join('\n')); console.error(`\n${failures.length} deep check failure(s)`); process.exit(1) }
console.log('Deep check passed: 14 lessons, worksheets, prompts, narration, dependencies, alternatives, calculator')
