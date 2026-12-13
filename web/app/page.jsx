'use client'
import { useState } from 'react'

export default function Page() {
  const [file, setFile] = useState(null)
  const [op, setOp] = useState('grayscale')
  const [images, setImages] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true); setError(''); setImages(null)
    try {
      const body = new FormData()
      body.append('image', file)
      const res = await fetch(`/api/process?op=${op}`, { method: 'POST', body })
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || 'Processing failed')
      setImages({ before: URL.createObjectURL(file), after: URL.createObjectURL(await res.blob()) })
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }

  return (
    <main>
      <h1>Image processor</h1>
      <form onSubmit={submit}>
        <label>Image (PNG or JPEG, up to 5 MB){' '}
          <input type="file" accept="image/png,image/jpeg" required onChange={e => setFile(e.target.files[0])} /></label>
        <p><label>Operation{' '}
          <select value={op} onChange={e => setOp(e.target.value)}>
            <option value="grayscale">Grayscale</option>
            <option value="edges">Edge detection</option>
            <option value="thumbnail">Thumbnail</option>
          </select></label></p>
        <button disabled={busy}>{busy ? 'Processing…' : 'Process image'}</button>
      </form>
      {error && <p role="alert" style={{ color: '#a5231b' }}>{error}</p>}
      {images && <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 16 }}>
        <figure style={{ margin: 0 }}><img src={images.before} alt="Original upload" width="360" /><figcaption>Original</figcaption></figure>
        <figure style={{ margin: 0 }}><img src={images.after} alt={`Result of ${op}`} style={{ maxWidth: 360 }} /><figcaption>Result</figcaption></figure>
      </div>}
    </main>
  )
}
