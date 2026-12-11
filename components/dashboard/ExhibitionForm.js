'use client'

import Link from 'next/link'
import { saveExhibitionAction } from '@/lib/actions/exhibitions'
import EditorSaveBar, { useEditorForm } from './EditorSaveBar'
import ImageUploadField from './ImageUploadField'

export default function ExhibitionForm({ gallery, exhibition }) {
  const { formProps, onUploadBusyChange, barProps } = useEditorForm(saveExhibitionAction)
  const e = exhibition || {}

  return (
    <form {...formProps} className="dash-form dash-form--exhibition">
      <input type="hidden" name="galleryId" value={gallery.id} />
      <input type="hidden" name="gallerySlug" value={gallery.slug} />
      {exhibition && <input type="hidden" name="id" value={exhibition.id} />}
      <header className="dash-editor-head">
        <Link className="dash-form__back" href="/dashboard/exhibitions">← Exhibitions</Link>
        <h1 className="dash-form__title">{exhibition ? 'Edit exhibition' : 'New exhibition'}</h1>
      </header>

      <div className="dash-editor-columns">
        <div className="dash-editor-fields">
          <label className="field">
            <span>Title</span>
            <input name="exhibition_name" defaultValue={e.exhibition_name || ''} required />
          </label>
          <label className="field">
            <span>Artist(s)</span>
            <input name="artist" defaultValue={e.artist || ''} />
          </label>
          <div className="form-grid dash-date-pair">
            <label className="field">
              <span>Start date</span>
              <input name="start_date" type="date" defaultValue={e.start_date || ''} required />
            </label>
            <label className="field">
              <span>End date</span>
              <input name="end_date" type="date" defaultValue={e.end_date || ''} />
            </label>
          </div>
          <label className="field">
            <span>Opening information</span>
            <input name="opening_information" defaultValue={e.opening_information || ''} placeholder="Opening Thu 24 June 6–8 PM" />
          </label>
          <div className="form-grid">
            <label className="field">
              <span>Cost</span>
              <input name="cost" defaultValue={e.cost || 'Free'} />
            </label>
            <label className="field">
              <span>Location (if different from gallery)</span>
              <input name="location" defaultValue={e.location || ''} />
            </label>
          </div>
          <label className="field">
            <span>Summary</span>
            <textarea name="summary" rows={5} defaultValue={e.summary || ''} />
          </label>
        </div>
        <div className="dash-editor-media">
          <ImageUploadField name="image_url" galleryId={gallery.id} initialUrl={e.image_url || ''}
            label="Exhibition image" hint="A landscape image works best (3:2)." onBusyChange={onUploadBusyChange} />
          <label className="checkbox-row dash-visibility">
            <input type="checkbox" name="published" defaultChecked={exhibition ? Boolean(e.published) : true} />
            <span>Published on Sydney Art Finder</span>
          </label>
        </div>
      </div>
      <EditorSaveBar {...barProps} label="Save exhibition" href="/dashboard/exhibitions" linkText="Cancel" />
    </form>
  )
}
