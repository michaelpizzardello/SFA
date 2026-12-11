import ImageUploadField from './ImageUploadField'

function Field({ gallery, name, label, ...props }) {
  return (
    <label className="field">
      <span>{label}</span>
      <input name={name} defaultValue={gallery[name] ?? ''} {...props} />
    </label>
  )
}

export default function ProfileFields({ section, gallery, onUpload }) {
  const field = (name, label, props) => <Field gallery={gallery} name={name} label={label} {...props} />
  switch (section) {
    case 'identity':
      return <>
        {field('name', 'Gallery name', { required: true, autoComplete: 'organization' })}
        {field('precinct', 'Precinct')}
      </>
    case 'location':
      return <>
        {field('address', 'Street address', { autoComplete: 'street-address' })}
        <div className="profile-pair">
          {field('suburb', 'Suburb', { autoComplete: 'address-level2' })}
          {field('postcode', 'Postcode', { inputMode: 'numeric', autoComplete: 'postal-code' })}
        </div>
        <details className="profile-coordinates">
          <summary>Map coordinates</summary>
          <p>Right-click the gallery in Google Maps to find its latitude and longitude.</p>
          <div className="profile-pair">
            {field('latitude', 'Latitude', { inputMode: 'decimal' })}
            {field('longitude', 'Longitude', { inputMode: 'decimal' })}
          </div>
        </details>
      </>
    case 'contact':
      return <>
        {field('email', 'Public email', { type: 'email', autoComplete: 'email' })}
        {field('phone', 'Phone', { type: 'tel', autoComplete: 'tel' })}
        {field('website', 'Website', { inputMode: 'url', autoCapitalize: 'none', placeholder: 'https://' })}
        {field('instagram', 'Instagram', { autoCapitalize: 'none' })}
      </>
    case 'about':
      return <>
        <label className="field"><span>Opening hours</span>
          <textarea name="opening_hours" rows={3} defaultValue={Array.isArray(gallery.opening_hours) ? gallery.opening_hours.join('\n') : gallery.opening_hours || ''} aria-describedby="hours-format" />
          <small id="hours-format" className="field-hint">Enter each day or group of days on its own line.</small>
        </label>
        <label className="field"><span>About the gallery</span>
          <textarea name="about" rows={5} defaultValue={gallery.about || ''} />
        </label>
      </>
    case 'images':
      return <ImageUploadField name="cover_url" galleryId={gallery.id} initialUrl={gallery.cover_url || ''}
        label="Directory cover" hint="Choose a landscape image for the gallery directory." onBusyChange={onUpload} />
  }
}
