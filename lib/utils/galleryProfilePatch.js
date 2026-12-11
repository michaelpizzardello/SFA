const TEXT_FIELDS = [
  'name', 'precinct', 'suburb', 'postcode', 'address',
  'website', 'instagram', 'phone', 'email', 'about', 'logo_url', 'cover_url'
]

// Only submitted fields change. An explicit empty field clears its old value.
export function buildGalleryProfilePatch(formData) {
  const changes = {}

  for (const field of TEXT_FIELDS) {
    if (!formData.has(field)) continue
    const value = formData.get(field)
    if (typeof value !== 'string') return { error: 'Use text for the gallery profile fields.' }
    changes[field] = value.trim()
  }
  if (changes.name === '') return { error: 'Gallery name is required.' }

  for (const [field, max] of [['latitude', 90], ['longitude', 180]]) {
    if (!formData.has(field)) continue
    const value = formData.get(field)
    if (typeof value !== 'string') return { error: `Enter a valid ${field}.` }
    const coordinate = value.trim() === '' ? null : Number(value)
    if (coordinate !== null && (!Number.isFinite(coordinate) || Math.abs(coordinate) > max)) {
      return { error: `Enter a ${field} between ${-max} and ${max}.` }
    }
    changes[field] = coordinate
  }

  if (formData.has('opening_hours')) {
    const value = formData.get('opening_hours')
    if (typeof value !== 'string') return { error: 'Enter one opening time per line.' }
    changes.opening_hours = value.split('\n').map(line => line.trim()).filter(Boolean)
  }

  if (!Object.keys(changes).length) return { error: 'No gallery details were submitted.' }
  return { changes }
}
