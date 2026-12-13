const { test } = require('node:test')
const assert = require('node:assert')
process.env.PROCESSOR_URL = 'http://127.0.0.1:1' // nothing listens here
const app = require('./app')

async function post(type) {
  const server = app.listen(0)
  const form = new FormData()
  if (type) form.append('image', new Blob(['x'], { type }), 'f')
  const res = await fetch(`http://127.0.0.1:${server.address().port}/api/process`, { method: 'POST', body: form })
  server.close()
  return res.status
}

test('requires a file', async () => assert.equal(await post(), 400))
test('rejects other file types', async () => assert.equal(await post('text/plain'), 415))
test('reports a processor outage', async () => assert.equal(await post('image/png'), 502))
