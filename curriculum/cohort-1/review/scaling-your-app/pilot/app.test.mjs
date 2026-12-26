// Day 4 test: asserts the promised outcome (the saved reminder comes back), not just a 200.
import test from 'node:test'
import assert from 'node:assert/strict'
import os from 'node:os'
import path from 'node:path'
import fs from 'node:fs'
import { createApp, listen } from './app.mjs'

test('saving a reminder returns it in the list', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pilot-test-'))
  const server = createApp({ dataFile: path.join(dir, 'data.json'), confirmMs: 0 })
  const port = await listen(server)
  const expected = process.env.EXPECTED_TEXT ?? 'Call the supplier' // the one value the negative control changes
  await fetch(`http://127.0.0.1:${port}/reminders`, { method: 'POST', body: JSON.stringify({ text: 'Call the supplier' }) })
  const list = await (await fetch(`http://127.0.0.1:${port}/reminders`)).json()
  server.close()
  assert.equal(list[0].text, expected)
})
