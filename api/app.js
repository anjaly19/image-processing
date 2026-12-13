const express = require('express')
const multer = require('multer')

const PROCESSOR = process.env.PROCESSOR_URL || 'http://localhost:8000'
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024, files: 1 } })
const app = express()

app.post('/api/process', upload.single('image'), async (req, res) => {
  const file = req.file
  if (!file) return res.status(400).json({ error: 'Choose an image' })
  if (!['image/png', 'image/jpeg'].includes(file.mimetype))
    return res.status(415).json({ error: 'Only PNG or JPEG' })
  const form = new FormData()
  form.append('image', new Blob([file.buffer], { type: file.mimetype }), 'upload')
  try {
    const reply = await fetch(`${PROCESSOR}/process?op=${encodeURIComponent(req.query.op || 'grayscale')}`,
      { method: 'POST', body: form, signal: AbortSignal.timeout(15000) })
    if (!reply.ok) return res.status(reply.status).json({ error: (await reply.json()).detail })
    res.type('png').send(Buffer.from(await reply.arrayBuffer()))
  } catch {
    res.status(502).json({ error: 'Image service unavailable' })
  }
})

app.use((err, req, res, next) => {
  const tooBig = err.code === 'LIMIT_FILE_SIZE'
  res.status(tooBig ? 413 : 400).json({ error: tooBig ? 'Image is over 5 MB' : 'Bad upload' })
})

module.exports = app
