'use client'

import Link from 'next/link'
import EditorSaveBar, { useEditorForm } from './EditorSaveBar'
import { updateGalleryAction } from '@/lib/actions/galleries'
import ImageUploadField from './ImageUploadField'

export default function ProfileEditor({ gallery }) {
  const { formProps, onUploadBusyChange, barProps } = useEditorForm(updateGalleryAction)
  const openingHours = Array.isArray(gallery.opening_hours) ? gallery.opening_hours.join('\n') : ''

  return (
    <form {...formProps} className="dash-form dash-form--settings">
      <input type="hidden" name="galleryId" value={gallery.id} />
      <header className="dash-editor-head">
        <Link className="dash-form__back" href="/dashboard">← Overview</Link>
        <h1 className="dash-form__title">Edit profile</h1>
      </header>
      <nav className="dash-section-links" aria-label="Profile sections">
        {[['identity', 'Identity'], ['location', 'Location'], ['contact', 'Contact'], ['about', 'Hours & about'], ['images', 'Images']].map(([id, label]) => (
          <a key={id} href={`#${id}`}>{label}</a>
        ))}
      </nav>

      <section id="identity" className="dash-section">
        <div className="dash-section__head">
          <h2 className="dash-section__title">Identity</h2>
        </div>
        <div className="dash-section__fields">
          <label className="field">
            <span>Gallery name</span>
            <input name="name" defaultValue={gallery.name || ''} required />
          </label>
          <label className="field">
            <span>Precinct</span>
            <input name="precinct" defaultValue={gallery.precinct || ''} placeholder="e.g. Surry Hills" />
          </label>
        </div>
      </section>

      <section id="location" className="dash-section">
        <div className="dash-section__head">
          <h2 className="dash-section__title">Location</h2>
          <p className="dash-section__hint">
            To find your map coordinates, right-click your gallery in Google Maps.
          </p>
        </div>
        <div className="dash-section__fields">
          <label className="field">
            <span>Address</span>
            <input name="address" defaultValue={gallery.address || ''} />
          </label>
          <div className="form-grid">
            <label className="field">
              <span>Suburb</span>
              <input name="suburb" defaultValue={gallery.suburb || ''} />
            </label>
            <label className="field">
              <span>Postcode</span>
              <input inputMode="numeric" name="postcode" defaultValue={gallery.postcode || ''} />
            </label>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Latitude</span>
              <input name="latitude" inputMode="decimal" defaultValue={gallery.latitude ?? ''} />
            </label>
            <label className="field">
              <span>Longitude</span>
              <input name="longitude" inputMode="decimal" defaultValue={gallery.longitude ?? ''} />
            </label>
          </div>
        </div>
      </section>

      <section id="contact" className="dash-section">
        <div className="dash-section__head">
          <h2 className="dash-section__title">Contact</h2>
        </div>
        <div className="dash-section__fields">
          <div className="form-grid">
            <label className="field">
              <span>Phone</span>
              <input type="tel" name="phone" defaultValue={gallery.phone || ''} />
            </label>
            <label className="field">
              <span>Email</span>
              <input name="email" type="email" defaultValue={gallery.email || ''} />
            </label>
          </div>
          <div className="form-grid">
            <label className="field">
              <span>Website</span>
              <input name="website" defaultValue={gallery.website || ''} placeholder="https://" />
            </label>
            <label className="field">
              <span>Instagram</span>
              <input name="instagram" defaultValue={gallery.instagram || ''} placeholder="https://instagram.com/…" />
            </label>
          </div>
        </div>
      </section>

      <section id="about" className="dash-section">
        <div className="dash-section__head">
          <h2 className="dash-section__title">Hours &amp; about</h2>
        </div>
        <div className="dash-section__fields">
          <label className="field">
            <span>Opening hours (one per line)</span>
            <textarea name="opening_hours" rows={4} defaultValue={openingHours} placeholder={'Tue–Fri 11–6\nSat 11–4'} />
          </label>
          <label className="field">
            <span>About</span>
            <textarea name="about" rows={5} defaultValue={gallery.about || ''} />
          </label>
        </div>
      </section>

      <section id="images" className="dash-section">
        <div className="dash-section__head">
          <h2 className="dash-section__title">Images</h2>
        </div>
        <div className="dash-section__fields">
          <ImageUploadField
            name="cover_url"
            onBusyChange={onUploadBusyChange}
            galleryId={gallery.id}
            initialUrl={gallery.cover_url || ''}
            label="Cover image"
            hint="Shown on your card in the galleries index. Landscape (3:2) works best."
          />
        </div>
      </section>

      <EditorSaveBar {...barProps} label="Save profile" href={`/gallery/${gallery.slug}`} linkText="View public page" />
    </form>
  )
}
