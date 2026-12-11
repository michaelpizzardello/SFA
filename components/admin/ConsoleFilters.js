'use client'

import { useEffect, useRef, useTransition } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import SearchField from '@/components/SearchField'

export default function ConsoleFilters({ filters, galleries, statuses, searchLabel }) {
  const formRef = useRef(null)
  const timerRef = useRef(null)
  const detailsRef = useRef(null)
  const router = useRouter()
  const pathname = usePathname()
  const [pending, startTransition] = useTransition()

  useEffect(() => {
    function restore() {
      clearTimeout(timerRef.current)
      const params = new URLSearchParams(window.location.search)
      for (const name of ['q', 'status', 'gallery']) {
        const input = formRef.current?.elements.namedItem(name)
        if (input) input.value = params.get(name) || ''
      }
    }
    function dismiss(event) {
      const details = detailsRef.current
      if (details?.open && !details.contains(event.target)) details.open = false
    }
    window.addEventListener('popstate', restore)
    document.addEventListener('pointerdown', dismiss)
    return () => {
      window.removeEventListener('popstate', restore)
      document.removeEventListener('pointerdown', dismiss)
      clearTimeout(timerRef.current)
    }
  }, [])

  useEffect(() => {
    const fields = formRef.current.elements
    // Keep typing uninterrupted while an earlier server result arrives.
    if (!timerRef.current) fields.q.value = filters.q
    fields.status.value = filters.status
    if (fields.gallery) fields.gallery.value = filters.gallery
  }, [filters.q, filters.status, filters.gallery])

  function apply() {
    clearTimeout(timerRef.current)
    timerRef.current = null
    const params = new URLSearchParams()
    for (const [key, value] of new FormData(formRef.current)) {
      if (value.trim()) params.set(key, value.trim())
    }
    const url = params.size ? pathname + '?' + params : pathname
    startTransition(() => router.replace(url, { scroll: false }))
  }

  const activeCount = Number(Boolean(filters.status)) + Number(Boolean(filters.gallery))

  return (
    <form className="con-tools" action={pathname} method="get" ref={formRef} role="search"
      onSubmit={(event) => { event.preventDefault(); apply() }}>
      <div className="con-tools__search" aria-busy={pending}>
        <svg className="con-tools__glass" width="17" height="17" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="m12.5 12.5 4 4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <SearchField name="q" defaultValue={filters.q} maxLength={200} placeholder={searchLabel}
          aria-label={searchLabel} onChange={() => {
            clearTimeout(timerRef.current)
            timerRef.current = setTimeout(apply, 250)
          }} />
      </div>
      <details className="con-tools__filters" ref={detailsRef} onKeyDown={(event) => {
        if (event.key === 'Escape') {
          detailsRef.current.open = false
          detailsRef.current.querySelector('summary').focus()
        }
      }}>
        <summary>Filters{activeCount ? ' (' + activeCount + ')' : ''}</summary>
        <div className="con-tools__fields">
          <label className="field">
            <span>Status</span>
            <select name="status" defaultValue={filters.status} onChange={apply}>
              <option value="">All statuses</option>
              {statuses.map((status) => <option key={status} value={status.toLowerCase()}>{status}</option>)}
            </select>
          </label>
          {galleries ? (
            <label className="field">
              <span>Gallery</span>
              <select name="gallery" defaultValue={filters.gallery} onChange={apply}>
                <option value="">All galleries</option>
                {galleries.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
              </select>
            </label>
          ) : null}
        </div>
      </details>
      {filters.q || activeCount ? (
        <button className="btn btn--text con-tools__reset" type="button" onClick={() => {
          for (const input of formRef.current.elements) {
            if (input.name) input.value = ''
          }
          apply()
        }}>Reset</button>
      ) : null}
      <noscript><button className="btn btn--outline" type="submit">Apply</button></noscript>
      <span className="visually-hidden" role="status">{pending ? 'Updating results…' : ''}</span>
    </form>
  )
}
