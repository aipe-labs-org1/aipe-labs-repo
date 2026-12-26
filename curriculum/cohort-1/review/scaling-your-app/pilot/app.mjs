// Disposable pilot for reviewing the Scaling your App procedures. Synthetic data only, local only.
// Journey: "save a reminder". A JSON file stands in for a database; confirm() stands in for a slow remote call.
import http from 'node:http'
import fs from 'node:fs'

export function createApp({ dataFile, confirmMs = 60, onAlert = null }) {
  const read = () => (fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : [])
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  return http.createServer(async (req, res) => {
    const t0 = performance.now(), marks = []
    const mark = n => marks.push(`${n};dur=${(performance.now() - t0).toFixed(1)}`)
    const send = (code, body, type = 'application/json') => { res.writeHead(code, { 'content-type': type, 'server-timing': marks.join(', ') }); res.end(typeof body === 'string' ? body : JSON.stringify(body)) }
    if (req.method === 'GET' && req.url === '/') return send(200, '<h1>Reminders</h1><form method="post" action="/reminders"></form>', 'text/html')
    if (req.method === 'GET' && req.url === '/reminders') { mark('read'); return send(200, read()) }
    if (req.method === 'POST' && req.url === '/reminders') {
      let raw = ''; for await (const c of req) raw += c
      const { text } = JSON.parse(raw || '{}')
      if (typeof text !== 'string' || !text.trim()) return send(400, { error: 'text required' })
      mark('validate')
      const list = read(); list.push({ id: list.length + 1, text }); fs.writeFileSync(dataFile, JSON.stringify(list)); mark('write')
      await sleep(confirmMs); mark('confirm')
      return send(201, { id: list.length, text })
    }
    if (req.method === 'POST' && req.url === '/alert-test') { if (onAlert) await onAlert({ event: 'test', at: Date.now() }); return send(204, '') }
    send(404, { error: 'not found' })
  })
}
export const listen = server => new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port)))
