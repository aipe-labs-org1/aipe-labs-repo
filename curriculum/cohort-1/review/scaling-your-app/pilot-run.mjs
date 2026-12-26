// Runs the Day 1, 4, 7, 8 and 11 procedures from the Scaling your App lessons against the disposable pilot
// and writes evidence/pilot-run.json. Local simulation: it shows the procedures can be followed and the
// worksheets can hold the result. It does not time a learner, reach a real alert provider or review a real app.
// Run: node curriculum/cohort-1/review/scaling-your-app/pilot-run.mjs
import { spawnSync } from 'node:child_process'
import http from 'node:http'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp, listen } from './pilot/app.mjs'

const here = fileURLToPath(new URL('.', import.meta.url))
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pilot-run-'))
const median = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)]
const ev = { ran_at: new Date().toISOString(), node: process.version, platform: `${process.platform}/${process.arch}`, note: 'local simulation on a disposable app with synthetic data' }

async function journey(port) { // start: open page · finish: reminder is listed
  const t = performance.now()
  await fetch(`http://127.0.0.1:${port}/`)
  const post = await fetch(`http://127.0.0.1:${port}/reminders`, { method: 'POST', body: JSON.stringify({ text: 'Call the supplier' }) })
  await fetch(`http://127.0.0.1:${port}/reminders`)
  return { ms: +(performance.now() - t).toFixed(1), timing: post.headers.get('server-timing') }
}

// Day 1 · baseline: same fixture, three runs, take the middle value
const dataFile = path.join(tmp, 'data.json')
const server = createApp({ dataFile, confirmMs: 60 })
const port = await listen(server)
const runs = []; for (let i = 0; i < 3; i++) { fs.rmSync(dataFile, { force: true }); runs.push(await journey(port)) }
ev.day01_baseline = { runs_ms: runs.map(r => r.ms), median_ms: median(runs.map(r => r.ms)) }

// Day 7 · clinic: the slowest step, from timings the app already exposes (Server-Timing)
const steps = runs[0].timing.split(', ').map(s => ({ step: s.split(';')[0], at: +s.split('dur=')[1] }))
const deltas = steps.map((s, i) => ({ step: s.step, ms: +(s.at - (steps[i - 1]?.at ?? 0)).toFixed(1) }))
const slowest = deltas.reduce((a, b) => (b.ms > a.ms ? b : a))
ev.day07_clinic = { steps: deltas, slowest_step: slowest.step, slowest_ms: slowest.ms, journey_ms: runs[0].ms, share_of_journey: +(slowest.ms / runs[0].ms).toFixed(2), expected_slowest: 'confirm', identified_correctly: slowest.step === 'confirm' }

// Day 4 · negative control: pass, change only the expected value (fail), restore (pass)
const test = env => spawnSync(process.execPath, ['--test', path.join(here, 'pilot/app.test.mjs')], { env: { ...process.env, ...env }, encoding: 'utf8' })
const before = test({}), wrong = test({ EXPECTED_TEXT: 'a different result' }), restored = test({})
ev.day04_negative_control = { passes_before: before.status === 0, fails_on_wrong_expected_value: wrong.status !== 0, passes_after_restore: restored.status === 0 }

// Day 8 · recovery: back up, ship a data-changing release, roll the CODE back, show the data is still wrong, restore, verify a sample record
fs.rmSync(dataFile, { force: true }); await journey(port)
const backup = path.join(tmp, 'backup.json'); fs.copyFileSync(dataFile, backup)
const t8 = performance.now()
const migrated = JSON.parse(fs.readFileSync(dataFile, 'utf8')).map(r => ({ ...r, text: r.text.slice(0, 4) })); fs.writeFileSync(dataFile, JSON.stringify(migrated)) // bad "migration"
const afterCodeRollback = JSON.parse(fs.readFileSync(dataFile, 'utf8'))[0].text // code revert does not touch data
fs.copyFileSync(backup, dataFile)
const restored8 = JSON.parse(fs.readFileSync(dataFile, 'utf8'))[0].text
ev.day08_recovery = { data_still_wrong_after_code_rollback: afterCodeRollback === 'Call', sample_after_restore: restored8, restore_verified: restored8 === 'Call the supplier', elapsed_ms: +(performance.now() - t8).toFixed(1) }
server.close()

// Day 11 · alert: a harmless test event reaches a recipient, timed; then the Day 1 journey is repeated on the "pilot"
const received = []
const sink = http.createServer((req, res) => { let b = ''; req.on('data', c => (b += c)); req.on('end', () => { received.push({ body: JSON.parse(b), receivedAt: Date.now() }); res.writeHead(204).end() }) })
const sinkPort = await new Promise(r => sink.listen(0, '127.0.0.1', () => r(sink.address().port)))
const pilot = createApp({ dataFile: path.join(tmp, 'pilot.json'), confirmMs: 60, onAlert: e => fetch(`http://127.0.0.1:${sinkPort}/`, { method: 'POST', body: JSON.stringify(e) }) })
const pilotPort = await listen(pilot)
const sentAt = Date.now(); await fetch(`http://127.0.0.1:${pilotPort}/alert-test`, { method: 'POST' })
const pr = []; for (let i = 0; i < 3; i++) { fs.rmSync(path.join(tmp, 'pilot.json'), { force: true }); pr.push((await journey(pilotPort)).ms) }
ev.day11_alert = { test_event_received: received.length === 1, receipt_latency_ms: received[0] ? received[0].receivedAt - sentAt : null, pilot_median_ms: median(pr), target_ms: 500, within_target: median(pr) <= 500,
  limit: 'a local webhook sink stands in for the recipient; delivery through a real uptime or error provider is NOT verified here' }
pilot.close(); sink.close()

// Calculator + structure: the deep check evaluates the Day 12 formulas (expects 7 and 19)
const dc = spawnSync(process.execPath, [path.join(here, 'deep-check.mjs')], { encoding: 'utf8' })
ev.deep_check = { passed: dc.status === 0, output: (dc.stdout + dc.stderr).trim() }

fs.mkdirSync(path.join(here, 'evidence'), { recursive: true })
fs.writeFileSync(path.join(here, 'evidence/pilot-run.json'), JSON.stringify(ev, null, 2) + '\n')
console.log(JSON.stringify(ev, null, 2))
const ok = ev.day07_clinic.identified_correctly && Object.values(ev.day04_negative_control).every(Boolean) && ev.day08_recovery.restore_verified && ev.day08_recovery.data_still_wrong_after_code_rollback && ev.day11_alert.test_event_received && ev.deep_check.passed
process.exit(ok ? 0 : 1)
