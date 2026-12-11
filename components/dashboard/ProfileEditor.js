'use client'

import Link from 'next/link'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { getImageProps } from '@/lib/media/images'
import { updateGalleryAction } from '@/lib/actions/galleries'
import { useEditorForm } from './EditorSaveBar'
import ProfileFields from './ProfileFields'

const sections = [
  { id: 'identity', title: 'Gallery details', path: 'M3 20h18M5 20V8l7-4 7 4v12M9 20v-6h6v6M8 10h1m6 0h1' },
  { id: 'location', title: 'Address & map', path: 'M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0ZM14.5 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z' },
  { id: 'contact', title: 'Contact & links', path: 'm10 14 4-4m-5 2-2 2a3.5 3.5 0 0 0 5 5l3-3m0-4 2-2a3.5 3.5 0 0 0-5-5L9 8' },
  { id: 'about', title: 'Hours & about', path: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3.5 2' },
  { id: 'images', title: 'Cover image', path: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M16.5 9h.01' }
]

function Icon({ path, size = 21 }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={path} /></svg>
}

function summaries(gallery) {
  return {
    identity: [gallery.name, gallery.precinct].filter(Boolean).join(' · '),
    location: gallery.address || gallery.suburb || 'Add a street address',
    contact: gallery.website?.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '') || gallery.email || gallery.phone || gallery.instagram || 'Add contact details',
    about: (Array.isArray(gallery.opening_hours) ? gallery.opening_hours[0] : gallery.opening_hours) || gallery.about || 'Add hours and a description',
    images: gallery.cover_url ? 'Change directory photograph' : 'Add a directory photograph'
  }
}

function subscribeToHash(notify) {
  window.addEventListener('hashchange', notify)
  return () => window.removeEventListener('hashchange', notify)
}
const currentSection = () => window.location.hash.slice(1)
const initialSection = () => ''

function SectionEditor({ section, gallery, close, onSave }) {
  const dialog = useRef(null)
  const { formProps, onUploadBusyChange, barProps } = useEditorForm(updateGalleryAction)
  const { state, pending, uploading } = barProps
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    const oldOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      element.close()
      document.body.style.overflow = oldOverflow
    }
  }, [])
  useEffect(() => {
    if (state.ok) onSave(state.changes)
  }, [state.ok, state.changes, onSave])

  return <dialog ref={dialog} className="profile-dialog" aria-labelledby="profile-section-title"
    onCancel={event => { event.preventDefault(); if (!pending) close() }}>
    <form {...formProps}>
      <input type="hidden" name="galleryId" value={gallery.id} />
      <header>
        <div><p>{gallery.name}</p><h2 id="profile-section-title">{section.title}</h2></div>
        <button type="button" aria-label="Close editor" className="profile-close" onClick={close} disabled={pending}>
          <Icon path="m6 6 12 12M18 6 6 18" size={18} />
        </button>
      </header>
      <div className="profile-fields"><ProfileFields section={section.id} gallery={gallery} onUpload={onUploadBusyChange} /></div>
      <footer>
        {state.error && <p className="field-error" role="alert">{state.error}</p>}
        <button type="button" className="profile-cancel" onClick={close} disabled={pending}>Cancel</button>
        <button type="submit" className="profile-save" disabled={pending || uploading}>{pending ? 'Saving…' : 'Save changes'}</button>
      </footer>
    </form>
  </dialog>
}

export default function ProfileEditor({ gallery }) {
  const [changes, setChanges] = useState({})
  const [notice, setNotice] = useState('')
  const profile = { ...gallery, ...changes }
  const details = summaries(profile)
  const hash = useSyncExternalStore(subscribeToHash, currentSection, initialSection)
  const section = sections.find(item => item.id === hash)
  const fromOverview = useRef(false)
  const lastTrigger = useRef(null)
  const close = useCallback(() => {
    if (fromOverview.current) {
      fromOverview.current = false
      window.history.back()
    } else {
      window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
      window.dispatchEvent(new Event('hashchange'))
    }
  }, [])
  useEffect(() => {
    if (!section && lastTrigger.current) {
      lastTrigger.current.focus({ preventScroll: true })
      fromOverview.current = false
    }
  }, [section])
  const onSave = useCallback(patch => {
    setChanges(previous => ({ ...previous, ...patch }))
    setNotice('Changes saved.')
    close()
  }, [close])
  function openSection(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    fromOverview.current = true
    lastTrigger.current = event.currentTarget
    setNotice('')
  }
  const cover = getImageProps(profile.cover_url, 'card')
  const logo = getImageProps(profile.logo_url, 'preview')
  const imageSizes = '(max-width: 700px) 88px, (min-width: 1280px) 370px, 32vw'
  const initials = (profile.name || '').split(/\s+/).filter(Boolean).slice(0, 2).map(word => /^\d+$/.test(word) ? word : word[0]).join('')
  const place = profile.precinct || profile.suburb
  return <div className="gallery-profile">
    <header className="profile-head">
      <h1>Gallery profile</h1>
      <Link className="profile-public" href={'/gallery/' + profile.slug}>View public page <Icon path="M6 18 18 6M7 6h11v11" size={15} /></Link>
    </header>
    <div className="profile-layout">
      <aside className="profile-identity" aria-label="Gallery identity">
        <div className={'profile-art' + (cover.src ? ' has-cover' : '')}>
          {cover.src ? <img {...cover} sizes={imageSizes} alt={profile.name + ' directory cover'} /> :
            logo.src ? <img className="profile-logo" {...logo} sizes={imageSizes} alt={profile.name + ' logo'} /> :
              <span className="profile-monogram" aria-hidden="true">{initials}</span>}
          <a href="#images" className="profile-art-edit" aria-label="Edit cover image" onClick={openSection}>
            <Icon path="m5 16-1 4 4-1L19 8l-3-3L5 16Zm9-9 3 3" size={16} />
          </a>
        </div>
        <div className="profile-caption"><h2>{profile.name}</h2>{place && <p>{place}</p>}</div>
      </aside>
      <section className="profile-sections" aria-labelledby="profile-list-title">
        <h2 id="profile-list-title">Profile settings</h2>
        <ul>{sections.map(item => <li key={item.id}>
          <a href={'#' + item.id} onClick={openSection} aria-haspopup="dialog">
            <span className="profile-symbol"><Icon path={item.path} /></span>
            <span className="profile-row-text"><strong>{item.title}</strong><span>{details[item.id]}</span></span>
            <Icon path="m9 6 6 6-6 6" size={16} />
          </a>
        </li>)}</ul>
      </section>
    </div>
    <p className="profile-saved" role="status">{notice}</p>
    {section && <SectionEditor key={section.id} section={section} gallery={profile} close={close} onSave={onSave} />}
  </div>
}
