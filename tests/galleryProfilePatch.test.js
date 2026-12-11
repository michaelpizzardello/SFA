import { describe, expect, it } from 'vitest'
import { buildGalleryProfilePatch } from '../lib/utils/galleryProfilePatch'

function patch(fields) {
  const form = new FormData()
  for (const [field, value] of Object.entries(fields)) form.set(field, value)
  return buildGalleryProfilePatch(form)
}

describe('profile section updates', () => {
  it('updates a single section without requiring or writing fields from another section', () => {
    expect(patch({ galleryId: '1', website: '  https://example.test  ', email: '' }))
      .toEqual({ changes: { website: 'https://example.test', email: '' } })
    expect(patch({ cover_url: '' })).toEqual({ changes: { cover_url: '' } })
  })

  it('normalises submitted hours and coordinates while distinguishing omitted and explicitly cleared fields', () => {
    expect(patch({ opening_hours: 'Wed 10–5\n\n Sat 12–4 \n' }))
      .toEqual({ changes: { opening_hours: ['Wed 10–5', 'Sat 12–4'] } })
    expect(patch({ opening_hours: ' ', latitude: '0', longitude: '' }))
      .toEqual({ changes: { opening_hours: [], latitude: 0, longitude: null } })
    expect(patch({ latitude: '-33.88' })).toEqual({ changes: { latitude: -33.88 } })
  })

  it('rejects invalid names or coordinates without writing a partial result', () => {
    expect(patch({ name: '  ', about: 'new' })).toMatchObject({ error: 'Gallery name is required.' })
    expect(patch({ latitude: '-91', longitude: '151' })).not.toHaveProperty('changes')
    expect(patch({ longitude: 'not a number' })).not.toHaveProperty('changes')
  })

  it('excludes protected columns and rejects empty updates', () => {
    expect(patch({ name: ' Gallery ', slug: 'other', owner_id: 'other', hidden_by_admin: 'true' }))
      .toEqual({ changes: { name: 'Gallery' } })
    expect(patch({ galleryId: '1', is_claimed: 'true' })).toHaveProperty('error')
  })
})
