'use client'

import { useEffect, useMemo, useState } from 'react'
import { useSavedItems } from '@/lib/utils/saved'
import { SAVED_BATCH_SIZE } from '@/lib/utils/savedLookup'
import ExhibitionCard from './ExhibitionCard'
import GalleryCard from './GalleryCard'

export default function SavedPageClient() {
  const exhibitions = useSavedItems('exhibition')
  const galleries = useSavedItems('gallery')
  const [cache, setCache] = useState(() => new Map())
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  const items = useMemo(() => [
    ...(exhibitions || []).map(slug => ({ kind: 'exhibition', slug })),
    ...(galleries || []).map(slug => ({ kind: 'gallery', slug }))
  ], [exhibitions, galleries])
  const pending = useMemo(() => items.filter(({ kind, slug }) => !cache.has(`${kind}:${slug}`)), [items, cache])

  useEffect(() => {
    setFailed(false)
    if (!pending.length) return
    const batch = pending.slice(0, SAVED_BATCH_SIZE)
    const controller = new AbortController()
    async function load() {
      const response = await fetch('/api/saved', {
        method: 'POST', signal: controller.signal,
        headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(batch)
      })
      if (!response.ok) throw new Error('Saved items could not be loaded.')
      const cards = await response.json()
      if (controller.signal.aborted) return
      setCache(previous => {
        const next = new Map(previous)
        for (const { kind, slug } of batch) next.set(`${kind}:${slug}`, [])
        for (const card of cards) next.get(`${card.kind}:${card.slug}`).push(card)
        return next
      })
    }
    load().catch(() => { if (!controller.signal.aborted) setFailed(true) })
    return () => controller.abort()
  }, [pending, attempt])

  const cards = items.flatMap(({ kind, slug }) => cache.get(`${kind}:${slug}`) || [])
  const byOrder = (first, second) => first.order - second.order
  const exItems = cards.filter(card => card.kind === 'exhibition').sort(byOrder)
  const galItems = cards.filter(card => card.kind === 'gallery').sort(byOrder)
  const loading = exhibitions === null || galleries === null || pending.length > 0

  return (
    <div className="container">
      <h1 className="page-title">Saved</h1>
      {exItems.length > 0 && (
        <section className="saved-section">
          <header className="section-head"><h2>Exhibitions</h2></header>
          <div className="card-grid">
            {exItems.map(({ exhibition, status }) => (
              <ExhibitionCard key={exhibition.id} exhibition={exhibition} status={status} returnHref="/saved" returnLabel="Saved" />
            ))}
          </div>
        </section>
      )}
      {galItems.length > 0 && (
        <section className="saved-section">
          <header className="section-head"><h2>Galleries</h2></header>
          <div className="card-grid">
            {galItems.map(({ gallery, summary }) => <GalleryCard key={gallery.id} gallery={gallery} summary={summary} />)}
          </div>
        </section>
      )}
      {failed && pending.length > 0 ? (
        <div className="empty-state" role="status">
          <p>Saved items could not be loaded.</p>
          <button className="btn btn--outline" onClick={() => setAttempt(value => value + 1)}>Try again</button>
        </div>
      ) : loading ? (
        <p className="empty-state" role="status">Loading saved items…</p>
      ) : !cards.length && (
        <p className="empty-state">Nothing saved yet. Tap the star on any exhibition or gallery to keep it here.</p>
      )}
    </div>
  )
}
