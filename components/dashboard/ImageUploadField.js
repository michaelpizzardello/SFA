'use client'

import { useEffect, useRef, useState } from 'react'
import { ACCEPTED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from '@/lib/media/limits.mjs'
import { getImageProps } from '@/lib/media/images'

export default function ImageUploadField({ name, galleryId, initialUrl = '', label, hint, onBusyChange }) {
  const [url, setUrl] = useState(initialUrl)
  const [localPreview, setLocalPreview] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const active = useRef(null)
  const fileInput = useRef(null)
  const inputId = 'upload-' + name

  useEffect(() => () => active.current?.abort(), [])
  useEffect(() => () => {
    if (localPreview) URL.revokeObjectURL(localPreview)
  }, [localPreview])

  async function handleChange(event) {
    const file = event.target.files?.[0]
    if (!file || active.current) return
    event.target.value = ''
    if (!file.size || file.size > MAX_UPLOAD_BYTES) {
      setError('Choose an image of 4 MB or less.')
      return
    }
    if (file.type && !ACCEPTED_IMAGE_TYPES.includes(file.type)) {
      setError('Choose a JPEG, PNG, WebP or GIF.')
      return
    }
    const controller = new AbortController()
    active.current = controller
    setLocalPreview(URL.createObjectURL(file))
    setBusy(true)
    onBusyChange?.(true)
    setError('')
    try {
      const body = new FormData()
      body.append('file', file)
      body.append('galleryId', galleryId)
      const res = await fetch('/api/uploads', { method: 'POST', body, signal: controller.signal })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data.url) throw new Error(data.error || 'Upload failed. Choose the image to try again.')
      setUrl(data.url)
    } catch (err) {
      if (!controller.signal.aborted) setError(err.message)
    } finally {
      active.current = null
      if (!controller.signal.aborted) {
        setLocalPreview('')
        setBusy(false)
        onBusyChange?.(false)
      }
    }
  }

  const preview = localPreview ? { src: localPreview } : getImageProps(url, 'preview')
  return (
    <div className="dash-upload">
      <label className="field-label" htmlFor={inputId}>{label}</label>
      <input type="hidden" name={name} value={url} />
      {preview.src ? <img {...preview} alt="" className="dash-upload__preview" decoding="async" /> : null}
      <div className="dash-upload__actions">
        <label className={`dash-upload__choose${busy ? ' is-disabled' : ''}`}>
          <input ref={fileInput} id={inputId} className="visually-hidden" type="file"
            accept={ACCEPTED_IMAGE_TYPES.join(',')} aria-label={label} aria-describedby={inputId + '-hint'}
            onChange={handleChange} disabled={busy} />
          <span>{url ? 'Replace image' : 'Choose image'}</span>
        </label>
        {url && !busy && (
          <button type="button" className="btn btn--danger-text" onClick={() => {
            setUrl('')
            setError('')
            fileInput.current?.focus()
          }}>Remove image</button>
        )}
      </div>
      <p className="field-hint" id={inputId + '-hint'}>{hint ? hint + ' ' : ''}Up to 4 MB and 32 megapixels.</p>
      <div role="status" aria-live="polite">
        {busy ? <p className="u-mono">Uploading…</p> : null}
        {error ? <p className="field-error">{error}</p> : null}
      </div>
    </div>
  )
}
